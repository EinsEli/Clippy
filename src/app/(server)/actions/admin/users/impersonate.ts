"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import {
	InternalServerError,
	NoSessionError,
	NotFoundError,
	PermissionDeniedError,
} from "@/types/errors";
import { cookies } from "next/headers";

export async function impersonateUser(userId: string) {
	const session = await auth();

	if (!session) {
		throw new NoSessionError();
	}

	if (session.user.role !== "ADMIN") {
		throw new PermissionDeniedError();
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

	// Store the original admin user ID in a cookie for later restoration
	const cookieStore = await cookies();
	cookieStore.set("impersonating_from", session.user.id, {
		httpOnly: true,
		secure: process.env.NODE_ENV === "production",
		sameSite: "lax",
		maxAge: 60 * 60 * 24, // 24 hours
	});

	return { success: true, targetUser };
}

export async function stopImpersonation() {
	const cookieStore = await cookies();
	const originalUserId = cookieStore.get("impersonating_from")?.value;

	if (!originalUserId) {
		throw new NotFoundError("No impersonation session found");
	}

	cookieStore.delete("impersonating_from");

	return { success: true, originalUserId };
}

export async function getImpersonationStatus() {
	const cookieStore = await cookies();
	const impersonatingFrom = cookieStore.get("impersonating_from")?.value;

	return {
		isImpersonating: !!impersonatingFrom,
		originalUserId: impersonatingFrom,
	};
}
