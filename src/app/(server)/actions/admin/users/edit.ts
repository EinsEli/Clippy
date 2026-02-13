"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import {
	InternalServerError,
	NoSessionError,
	PermissionDeniedError,
} from "@/types/errors";
import { Role } from "@prisma/client";

export type EditUserData = {
	name?: string | null;
	email?: string;
	role?: Role;
};

export async function editUser(id: string, data: EditUserData) {
	const session = await auth();

	if (!session) {
		throw new NoSessionError();
	}

	if (session.user.role !== "ADMIN") {
		throw new PermissionDeniedError();
	}

	const user = await prisma.user
		.update({
			where: { id },
			data,
			omit: { password: true },
		})
		.catch((error) => {
			throw new InternalServerError(
				"Failed to edit user: " + (error as Error).message,
			);
		});

	return user;
}
