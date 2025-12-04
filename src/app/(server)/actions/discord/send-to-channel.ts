"use server";

import { auth } from "@/auth";
import { getGoogleDriveDirectUrl } from "@/lib/url";
import { ClipWithGameAndUser } from "@/types/clips";
import { InternalServerError, NoSessionError } from "@/types/errors";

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

export async function sendClipToDiscord(clip: ClipWithGameAndUser) {
	const session = await auth();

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

	const clipUrl = getGoogleDriveDirectUrl(clip.driveFileId);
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

	// Send embed first
	const embedResponse = await fetch(
		`${DISCORD_API_BASE}/channels/${DISCORD_CLIPS_CHANNEL_ID}/messages`,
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
			`Failed to send embed to Discord: ${embedResponse.status} ${error}`,
		);
	}

	// Send direct link as second message
	const linkResponse = await fetch(
		`${DISCORD_API_BASE}/channels/${DISCORD_CLIPS_CHANNEL_ID}/messages`,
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
			`Failed to send link to Discord: ${linkResponse.status} ${error}`,
		);
	}

	return true;
}
