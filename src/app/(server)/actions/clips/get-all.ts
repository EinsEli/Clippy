"use server";

import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";
import { getGoogleDriveThumbnailUrl } from "@/lib/url";
import { ClipStatus, ClipWithGameAndUser, ClipWithStatus } from "@/types/clips";
import { InternalServerError, NoSessionError } from "@/types/errors";

/**
 * Checks if a clip is ready by checking if the thumbnail is available.
 */
async function checkClipStatus(driveFileId: string): Promise<ClipStatus> {
	const thumbnailUrl = getGoogleDriveThumbnailUrl(driveFileId);

	try {
		const response = await fetch(thumbnailUrl, {
			method: "HEAD",
			redirect: "follow",
		});

		if (response.ok) {
			return "ready";
		}

		if (response.status === 404) {
			return "processing";
		}

		return "error";
	} catch {
		return "processing";
	}
}

export async function getAllClipsForLoggedInUser(): Promise<ClipWithStatus[]> {
	const session = await getSession();

	// Block unauthenticated users
	if (!session) {
		throw new NoSessionError();
	}

	const clips = await prisma.clip
		.findMany({
			where: { userId: session.user.id },
			orderBy: { updatedAt: "desc" },
			include: {
				game: true,
				user: true,
			},
		})
		.catch((error) => {
			throw new InternalServerError(
				"Failed to fetch clips: " + (error as Error).message,
			);
		});

	// Check status for all clips in parallel
	const clipsWithStatus = await Promise.all(
		clips.map(async (clip: ClipWithGameAndUser) => ({
			...clip,
			status: await checkClipStatus(clip.driveFileId),
		})),
	);

	return clipsWithStatus;
}
