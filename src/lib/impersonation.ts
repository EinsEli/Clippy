import { prisma } from "@/lib/db";
import { CredentialsSignin } from "next-auth";
import { decode, encode } from "next-auth/jwt";

export class ImpersonationNotAllowedError extends CredentialsSignin {
	code = "ImpersonationNotAllowedError";
}

export class InvalidImpersonationTokenError extends CredentialsSignin {
	code = "InvalidImpersonationTokenError";
}

export class ImpersonationUserNotFoundError extends CredentialsSignin {
	code = "ImpersonationUserNotFoundError";
}

const IMPERSONATION_TOKEN_MAX_AGE = 30; // seconds

interface ImpersonationTokenPayload {
	adminUserId: string;
	targetUserId: string;
	purpose: "impersonation";
}

export async function generateImpersonationToken(
	adminUserId: string,
	targetUserId: string,
): Promise<string> {
	return encode({
		token: {
			adminUserId,
			targetUserId,
			purpose: "impersonation",
		} as ImpersonationTokenPayload,
		secret: process.env.AUTH_SECRET!,
		maxAge: IMPERSONATION_TOKEN_MAX_AGE,
		salt: "impersonation-token",
	});
}

export async function verifyImpersonationToken(
	token: string,
): Promise<{ adminUserId: string; targetUserId: string } | null> {
	try {
		const decoded = await decode({
			token,
			secret: process.env.AUTH_SECRET!,
			salt: "impersonation-token",
		});

		if (!decoded) return null;

		const payload = decoded as unknown as ImpersonationTokenPayload;

		if (
			payload.purpose !== "impersonation" ||
			!payload.adminUserId ||
			!payload.targetUserId
		) {
			return null;
		}

		return {
			adminUserId: payload.adminUserId,
			targetUserId: payload.targetUserId,
		};
	} catch {
		return null;
	}
}

export async function authorizeImpersonation(impersonationToken: string) {
	if (!impersonationToken) {
		throw new InvalidImpersonationTokenError();
	}

	const tokenData = await verifyImpersonationToken(impersonationToken);
	if (!tokenData) {
		throw new InvalidImpersonationTokenError();
	}

	const { adminUserId, targetUserId } = tokenData;

	const adminUser = await prisma.user.findUnique({
		where: { id: adminUserId },
		select: { id: true, role: true },
	});

	if (!adminUser || adminUser.role !== "ADMIN") {
		throw new ImpersonationNotAllowedError();
	}

	const targetUser = await prisma.user.findUnique({
		where: { id: targetUserId },
	});

	if (!targetUser) {
		throw new ImpersonationUserNotFoundError();
	}

	return {
		...targetUser,
		impersonatedBy: adminUserId,
	};
}
