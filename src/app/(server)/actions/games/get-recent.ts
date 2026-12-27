"use server";

import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";
import { InternalServerError, NoSessionError } from "@/types/errors";
import { GameWithoutClips } from "@/types/games";

export async function getRecentGames(): Promise<GameWithoutClips[]> {
	const session = await getSession();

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
