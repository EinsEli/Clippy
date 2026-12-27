"use server";

import { prisma } from "@/lib/db";
import { deleteFile, getDriveClient } from "@/lib/google-drive";
import { getSession } from "@/lib/session";
import {
	InternalServerError,
	NoSessionError,
	NotFoundError,
} from "@/types/errors";

export async function removeClip(id: string) {
	const session = await getSession();

	// Block unauthenticated users
	if (!session) {
		throw new NoSessionError();
	}

	const clip = await prisma.clip
		.findUnique({
			where: { id, userId: session.user.id },
		})
		.catch((error) => {
			throw new InternalServerError(
				"Error finding clip: " + (error as Error).message,
			);
		});

	if (!clip) {
		throw new NotFoundError();
	}

	await prisma.clip
		.delete({
			where: { id, userId: session.user.id },
		})
		.catch((error) => {
			throw new InternalServerError(
				"Failed to remove clip: " + (error as Error).message,
			);
		});

	// Delete the file from Google Drive
	const drive = await getDriveClient();
	await deleteFile(drive, clip.driveFileId).catch((error) => {
		throw new InternalServerError(
			"Failed to delete Google Drive file: " + (error as Error).message,
		);
	});

	return true;
}
