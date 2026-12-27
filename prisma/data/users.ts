import { type User } from "@prisma/client";

type UserSeedingData = Pick<
	User,
	"id" | "name" | "email" | "emailVerified" | "image" | "role"
> & {
	/** Argon2 hash, users without a hash cannot sign in with a password */
	passwordHash?: string;
};

export const userSeedingData: UserSeedingData[] = [
	{
		id: "1",
		name: process.env.CLIPPY_ADMIN_NAME || "Admin",
		email: (
			process.env.CLIPPY_ADMIN_EMAIL || "example@clippy.einseli.me"
		).toLowerCase(),
		emailVerified: true,
		passwordHash: process.env.CLIPPY_ADMIN_HASH,
		image: process.env.CLIPPY_ADMIN_IMAGE || "https://link.einseli.me/logo",
		role: "ADMIN",
	},
];
