"use server";

import { auth } from "@/auth";
import { ClipUploadFormValues } from "@/components/upload/upload-form";
import { prisma } from "@/lib/db";
import { InternalServerError, NoSessionError } from "@/types/errors";
import { Clip } from "@prisma/client";

export async function uploadClip(data: ClipUploadFormValues): Promise<Clip> {
	const session = await auth();

	// Block unauthenticated users
	if (!session) {
		throw new NoSessionError();
	}

	const game = await prisma.game
		.upsert({
			where: { id: data.game.id },
			update: {
				name: data.game.name,
				thumbnailUrl: data.game.thumbnailUrl,
			},
			create: {
				id: data.game.id,
				name: data.game.name,
				thumbnailUrl: data.game.thumbnailUrl,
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
				title: data.title,
				gameId: game.id,
				userId: session.user.id,
				url: "https://link.einseli.me/logo",
				rawUrl: "https://link.einseli.me/logo",
			},
		})
		.catch((error) => {
			throw new InternalServerError(
				"Failed to create clip: " + (error as Error).message,
			);
		});

	return clip;
}
