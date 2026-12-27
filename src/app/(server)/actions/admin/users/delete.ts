"use server";

import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";
import {
	InternalServerError,
	InvalidArgumentsError,
	NoSessionError,
	PermissionDeniedError,
} from "@/types/errors";

export async function deleteUser(id: string) {
	const session = await getSession();

	if (!session) {
		throw new NoSessionError();
	}

	if (session.user.role !== "ADMIN") {
		throw new PermissionDeniedError();
	}

	// Prevent self-deletion
	if (session.user.id === id) {
		throw new InvalidArgumentsError("You cannot delete your own account");
	}

	await prisma.user
		.delete({
			where: { id },
		})
		.catch((error) => {
			throw new InternalServerError(
				"Failed to delete user: " + (error as Error).message,
			);
		});

	return true;
}
