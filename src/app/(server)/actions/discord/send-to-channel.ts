"use server";

import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";
import {
	InternalServerError,
	NoSessionError,
	NotFoundError,
} from "@/types/errors";
import { getClippyDirectUrl } from "../clips/get-public-url";

const DISCORD_BOT_TOKEN = process.env.DISCORD_BOT_TOKEN;
const DISCORD_CLIPS_CHANNEL_ID = process.env.DISCORD_CLIPS_CHANNEL_ID;
const DISCORD_API_BASE = "https://discord.com/api/v10";

interface DiscordEmbed {
	title?: string;
	url?: string;
	color?: number;
	author?: {
		name: string;
		icon_url?: string;
	};
	fields?: Array<{
		name: string;
		value: string;
		inline?: boolean;
	}>;
	thumbnail?: {
		url: string;
	};
	timestamp?: string;
}

interface DiscordThread {
	id: string;
	name: string;
	parent_id: string;
	type: number;
}

interface DiscordChannel {
	id: string;
	guild_id: string;
}

interface DiscordActiveThreadsResponse {
	threads: DiscordThread[];
}

interface DiscordArchivedThreadsResponse {
	threads: DiscordThread[];
}

async function findExistingThread(
	channelId: string,
	threadName: string,
): Promise<string | null> {
	// Get channel info to retrieve guild_id
	const channelResponse = await fetch(
		`${DISCORD_API_BASE}/channels/${channelId}`,
		{
			headers: {
				Authorization: `Bot ${DISCORD_BOT_TOKEN}`,
			},
		},
	);

	if (!channelResponse.ok) {
		return null;
	}

	const channel: DiscordChannel = await channelResponse.json();
	const guildId = channel.guild_id;

	// Get active threads from guild
	const activeThreadsResponse = await fetch(
		`${DISCORD_API_BASE}/guilds/${guildId}/threads/active`,
		{
			headers: {
				Authorization: `Bot ${DISCORD_BOT_TOKEN}`,
			},
		},
	);

	if (activeThreadsResponse.ok) {
		const activeThreadsData: DiscordActiveThreadsResponse =
			await activeThreadsResponse.json();
		const matchingThread = activeThreadsData.threads?.find(
			(thread) =>
				thread.parent_id === channelId &&
				thread.name.toLowerCase() === threadName.toLowerCase(),
		);
		if (matchingThread) {
			return matchingThread.id;
		}
	}

	// Check archived public threads
	const archivedThreadsResponse = await fetch(
		`${DISCORD_API_BASE}/channels/${channelId}/threads/archived/public`,
		{
			headers: {
				Authorization: `Bot ${DISCORD_BOT_TOKEN}`,
			},
		},
	);

	if (archivedThreadsResponse.ok) {
		const archivedThreadsData: DiscordArchivedThreadsResponse =
			await archivedThreadsResponse.json();
		const matchingThread = archivedThreadsData.threads?.find(
			(thread) => thread.name.toLowerCase() === threadName.toLowerCase(),
		);
		if (matchingThread) {
			return matchingThread.id;
		}
	}

	return null;
}

export async function sendClipToDiscord(clipId: string) {
	const session = await getSession();

	if (!session) {
		throw new NoSessionError();
	}

	if (!DISCORD_BOT_TOKEN) {
		throw new InternalServerError("DISCORD_BOT_TOKEN is not configured");
	}

	if (!DISCORD_CLIPS_CHANNEL_ID) {
		throw new InternalServerError(
			"DISCORD_CLIPS_CHANNEL_ID is not configured",
		);
	}

	// Never trust clip data from the client, users can only send their own clips
	const clip = await prisma.clip
		.findUnique({
			where: {
				id: clipId,
				...(session.user.role !== "ADMIN" && {
					userId: session.user.id,
				}),
			},
			include: { game: true, user: true },
		})
		.catch((error) => {
			throw new InternalServerError(
				"Error finding clip: " + (error as Error).message,
			);
		});

	if (!clip) {
		throw new NotFoundError();
	}

	const clipUrl = await getClippyDirectUrl(clip.id);

	const clipDate = new Date(clip.createdAt).toLocaleDateString("de-DE", {
		day: "2-digit",
		month: "2-digit",
		year: "numeric",
	});

	const embed: DiscordEmbed = {
		title: clip.title,
		url: clipUrl,
		color: 0x5865f2,
		author: {
			name: clip.user.name ?? "Unknown",
			icon_url: clip.user.image ?? undefined,
		},
		fields: [
			{ name: "Game", value: clip.game.name, inline: true },
			{ name: "Date", value: clipDate, inline: true },
		],
		timestamp: new Date().toISOString(),
	};

	if (clip.game.thumbnailUrl) {
		embed.thumbnail = { url: clip.game.thumbnailUrl };
	}

	const threadName = clip.game.name;

	// Check if a thread with the game name already exists
	const existingThreadId = await findExistingThread(
		DISCORD_CLIPS_CHANNEL_ID,
		threadName,
	);

	let threadId: string;

	if (existingThreadId) {
		// Post to existing thread
		threadId = existingThreadId;

		// Send embed to existing thread
		const embedResponse = await fetch(
			`${DISCORD_API_BASE}/channels/${threadId}/messages`,
			{
				method: "POST",
				headers: {
					Authorization: `Bot ${DISCORD_BOT_TOKEN}`,
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					embeds: [embed],
				}),
			},
		);

		if (!embedResponse.ok) {
			const error = await embedResponse.text();
			throw new InternalServerError(
				`Failed to send embed to Discord thread: ${embedResponse.status} ${error}`,
			);
		}
	} else {
		// Create a new forum post/thread
		const forumPostResponse = await fetch(
			`${DISCORD_API_BASE}/channels/${DISCORD_CLIPS_CHANNEL_ID}/threads`,
			{
				method: "POST",
				headers: {
					Authorization: `Bot ${DISCORD_BOT_TOKEN}`,
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					name: threadName,
					message: {
						embeds: [embed],
					},
				}),
			},
		);

		if (!forumPostResponse.ok) {
			const error = await forumPostResponse.text();
			throw new InternalServerError(
				`Failed to create forum post on Discord: ${forumPostResponse.status} ${error}`,
			);
		}

		const forumPost: DiscordThread = await forumPostResponse.json();
		threadId = forumPost.id;
	}

	// Send direct link as second message in the thread
	const linkResponse = await fetch(
		`${DISCORD_API_BASE}/channels/${threadId}/messages`,
		{
			method: "POST",
			headers: {
				Authorization: `Bot ${DISCORD_BOT_TOKEN}`,
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				content: clipUrl,
			}),
		},
	);

	if (!linkResponse.ok) {
		const error = await linkResponse.text();
		throw new InternalServerError(
			`Failed to send link to Discord thread: ${linkResponse.status} ${error}`,
		);
	}

	return true;
}
