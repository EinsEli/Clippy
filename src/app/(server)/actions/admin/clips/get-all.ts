"use server";

import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";
import { ClipWithGameAndUser } from "@/types/clips";
import {
	InternalServerError,
	NoSessionError,
	PermissionDeniedError,
} from "@/types/errors";

export async function getAllClips(): Promise<ClipWithGameAndUser[]> {
	const session = await getSession();

	if (!session) {
		throw new NoSessionError();
	}

	if (session.user.role !== "ADMIN") {
		throw new PermissionDeniedError();
	}

	const clips = await prisma.clip
		.findMany({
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

	return clips;
}
