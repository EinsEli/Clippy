"use server";

import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";
import {
	InternalServerError,
	NoSessionError,
	PermissionDeniedError,
} from "@/types/errors";
import { EDIT_USER_SCHEMA } from "@/types/zod";
import { z } from "zod";

export type EditUserData = z.infer<typeof EDIT_USER_SCHEMA>;

export async function editUser(id: string, data: EditUserData) {
	const session = await getSession();

	if (!session) {
		throw new NoSessionError();
	}

	if (session.user.role !== "ADMIN") {
		throw new PermissionDeniedError();
	}

	const user = await prisma.user
		.update({
			where: { id },
			data: EDIT_USER_SCHEMA.parse(data),
		})
		.catch((error) => {
			throw new InternalServerError(
				"Failed to edit user: " + (error as Error).message,
			);
		});

	return user;
}
