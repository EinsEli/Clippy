"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import {
	InternalServerError,
	NoSessionError,
	PermissionDeniedError,
} from "@/types/errors";
import { Clip } from "@prisma/client";

export async function editClip(id: string, data: Partial<Clip>) {
	const session = await auth();

	if (!session) {
		throw new NoSessionError();
	}

	if (session.user.role !== "ADMIN") {
		throw new PermissionDeniedError();
	}

	const clip = await prisma.clip
		.update({
			where: { id },
			data,
		})
		.catch((error) => {
			throw new InternalServerError(
				"Failed to edit clip: " + (error as Error).message,
			);
		});

	return clip;
}
