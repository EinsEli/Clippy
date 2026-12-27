"use server";

import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";
import {
	InternalServerError,
	NoSessionError,
	PermissionDeniedError,
} from "@/types/errors";
import { EDIT_CLIP_SCHEMA } from "@/types/zod";
import { z } from "zod";

export async function editClip(
	id: string,
	data: z.infer<typeof EDIT_CLIP_SCHEMA>,
) {
	const session = await getSession();

	if (!session) {
		throw new NoSessionError();
	}

	if (session.user.role !== "ADMIN") {
		throw new PermissionDeniedError();
	}

	const clip = await prisma.clip
		.update({
			where: { id },
			data: EDIT_CLIP_SCHEMA.parse(data),
		})
		.catch((error) => {
			throw new InternalServerError(
				"Failed to edit clip: " + (error as Error).message,
			);
		});

	return clip;
}
