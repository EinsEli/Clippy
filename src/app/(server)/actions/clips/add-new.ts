"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { ClipWithGame } from "@/types/clips";
import { InternalServerError, NoSessionError } from "@/types/errors";
import { GameWithoutClips } from "@/types/games";
import { uploadToGoogleDrive } from "./upload";

export interface CreateClipData {
	title: string;
	game: GameWithoutClips;
}

export async function uploadClip(
	formData: FormData,
	clipData: CreateClipData,
): Promise<ClipWithGame> {
	const session = await auth();

	// Block unauthenticated users
	if (!session) {
		throw new NoSessionError();
	}

	// Upload file to Google Drive
	const uploadResult = await uploadToGoogleDrive(formData).catch((error) => {
		throw new InternalServerError(
			"Failed to upload to Google Drive: " + (error as Error).message,
		);
	});

	const game = await prisma.game
		.upsert({
			where: { id: clipData.game.id },
			update: {
				name: clipData.game.name,
				thumbnailUrl: clipData.game.thumbnailUrl,
			},
			create: {
				id: clipData.game.id,
				name: clipData.game.name,
				thumbnailUrl: clipData.game.thumbnailUrl,
			},
		})
		.catch((error) => {
			throw new InternalServerError(
				"Failed to find or create game: " + (error as Error).message,
			);
		});

	const clip = await prisma.clip
		.create({
			data: {
				title: clipData.title,
				gameId: game.id,
				userId: session.user.id,
				url: uploadResult.webViewLink,
				rawUrl: `https://drive.usercontent.google.com/download?id=${uploadResult.fileId}`,
			},
		})
		.catch((error) => {
			throw new InternalServerError(
				"Failed to create clip: " + (error as Error).message,
			);
		});

	return {
		...clip,
		game: game,
	};
}
