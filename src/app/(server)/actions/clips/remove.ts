"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import {
	InternalServerError,
	NoSessionError,
	NotFoundError,
} from "@/types/errors";

export async function removeClip(id: string) {
	const session = await auth();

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

	return true;
}
