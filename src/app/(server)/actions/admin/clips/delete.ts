"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import {
	InternalServerError,
	NoSessionError,
	PermissionDeniedError,
} from "@/types/errors";

export async function deleteClip(id: string) {
	const session = await auth();

	if (!session) {
		throw new NoSessionError();
	}

	if (session.user.role !== "ADMIN") {
		throw new PermissionDeniedError();
	}

	await prisma.clip
		.delete({
			where: { id },
		})
		.catch((error) => {
			throw new InternalServerError(
				"Failed to delete clip: " + (error as Error).message,
			);
		});

	return true;
}
