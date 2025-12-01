"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { InternalServerError, NoSessionError } from "@/types/errors";
import { Game } from "@prisma/client";

export async function getRecentGames(): Promise<Game[]> {
	const session = await auth();

	// Block unauthenticated users
	if (!session) {
		throw new NoSessionError();
	}

	const games = await prisma.game
		.findMany({
			where: { clips: { some: { userId: session.user.id } } },
			orderBy: { name: "asc" },
			select: {
				id: true,
				name: true,
				thumbnailUrl: true,
			},
		})
		.catch((error) => {
			throw new InternalServerError(
				"Failed to fetch recent: " + (error as Error).message,
			);
		});

	return games;
}
