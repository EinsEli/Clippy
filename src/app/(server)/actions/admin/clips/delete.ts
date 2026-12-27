"use server";

import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";
import {
	InternalServerError,
	NoSessionError,
	PermissionDeniedError,
} from "@/types/errors";

export async function deleteClip(id: string) {
	const session = await getSession();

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
