"use server";

import { prisma } from "@/lib/db";
import { InternalServerError, NotFoundError } from "@/types/errors";
import { Clip } from "@prisma/client";

export async function getClipById(id: string): Promise<Clip> {
	const clip = await prisma.clip
		.findUnique({
			where: { id },
		})
		.catch((error) => {
			throw new InternalServerError(
				"Failed to get clip by id: " + (error as Error).message,
			);
		});

	if (!clip) {
		throw new NotFoundError();
	}

	return clip;
}
