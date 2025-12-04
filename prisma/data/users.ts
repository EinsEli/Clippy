import { type User } from "@prisma/client";

type UserSeedingData = Omit<User, "createdAt" | "updatedAt">;

export const userSeedingData: UserSeedingData[] = [
	{
		id: "1",
		name: "Example User",
		email: process.env.CLIPPY_ADMIN_EMAIL || "example@clippy.einseli.me",
		emailVerified: new Date(),
		password:
			process.env.CLIPPY_ADMIN_HASH ||
			"$argon2id$v=19$m=65536,t=3,p=4$bSzeG9MHupS9Bhg7Nb2jNg$lNSfTZ9wnMfiQ9DjiX+5ko0RZ/GVceK3GHKQ+gMpiKU",
		image: "https://link.einseli.me/logo",
	},
];
