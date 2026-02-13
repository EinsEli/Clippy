"use server";

import { auth, signIn } from "@/auth";
import { prisma } from "@/lib/db";
import { generateImpersonationToken } from "@/lib/impersonation";
import {
	InternalServerError,
	NoSessionError,
	NotFoundError,
	PermissionDeniedError,
} from "@/types/errors";

export async function impersonateUser(userId: string) {
	const session = await auth();

	if (!session) {
		throw new NoSessionError();
	}

	if (session.user.role !== "ADMIN") {
		throw new PermissionDeniedError();
	}

	// Cannot impersonate yourself
	if (session.user.id === userId) {
		throw new PermissionDeniedError("Cannot impersonate yourself");
	}

	// Cannot impersonate while already impersonating
	if (session.impersonatedBy) {
		throw new PermissionDeniedError(
			"Cannot start a new impersonation while already impersonating",
		);
	}

	const targetUser = await prisma.user
		.findUnique({
			where: { id: userId },
			omit: { password: true },
		})
		.catch((error) => {
			throw new InternalServerError(
				"Failed to find user: " + (error as Error).message,
			);
		});

	if (!targetUser) {
		throw new NotFoundError("User not found");
	}

	const impersonationToken = await generateImpersonationToken(
		session.user.id,
		userId,
	);

	await signIn("impersonate", {
		impersonationToken,
		redirect: false,
	});

	return { success: true, targetUser };
}
