"use server";

import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";
import {
	InternalServerError,
	NoSessionError,
	PermissionDeniedError,
} from "@/types/errors";
import { UserWithClips } from "@/types/users";

export async function getAllUsers(): Promise<UserWithClips[]> {
	const session = await getSession();

	if (!session) {
		throw new NoSessionError();
	}

	if (session.user.role !== "ADMIN") {
		throw new PermissionDeniedError();
	}

	const users = await prisma.user
		.findMany({
			orderBy: { createdAt: "desc" },
			include: {
				clips: true,
				_count: {
					select: { clips: true },
				},
			},
		})
		.catch((error) => {
			throw new InternalServerError(
				"Failed to fetch users: " + (error as Error).message,
			);
		});

	return users;
}
