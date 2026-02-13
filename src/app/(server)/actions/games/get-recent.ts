"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { InternalServerError, NoSessionError } from "@/types/errors";
import { GameWithoutClips } from "@/types/games";

export async function getRecentGames(): Promise<GameWithoutClips[]> {
	const session = await auth();

	// Block unauthenticated users
	if (!session) {
		throw new NoSessionError();
	}

	const games = await prisma.game
		.findMany({
			where: { clips: { some: { userId: session.user.id } } },
			orderBy: { updatedAt: "desc" },
		})
		.catch((error) => {
			throw new InternalServerError(
				"Failed to fetch recent: " + (error as Error).message,
			);
		});

	return games;
}
