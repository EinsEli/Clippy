"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { InternalServerError, NoSessionError } from "@/types/errors";

export async function getClipsCount(): Promise<number> {
	const session = await auth();

	// Block unauthenticated users
	if (!session) {
		throw new NoSessionError();
	}

	const count = await prisma.clip
		.count({
			where: { userId: session.user.id },
		})
		.catch((error) => {
			throw new InternalServerError(
				"Failed to fetch clips: " + (error as Error).message,
			);
		});

	return count;
}
