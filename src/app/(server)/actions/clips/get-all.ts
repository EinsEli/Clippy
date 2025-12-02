"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { ClipWithGame } from "@/types/clips";
import { InternalServerError, NoSessionError } from "@/types/errors";

export async function getAllClips(): Promise<ClipWithGame[]> {
	const session = await auth();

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
			},
		})
		.catch((error) => {
			throw new InternalServerError(
				"Failed to fetch clips: " + (error as Error).message,
			);
		});

	return clips;
}
