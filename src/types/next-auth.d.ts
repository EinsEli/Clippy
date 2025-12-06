import { User as PrismaUser } from "@prisma/client";

export type UserWithoutPassword = Omit<PrismaUser, "password">;

declare module "next-auth" {
	interface Session {
		user: UserWithoutPassword;
		impersonatedBy?: string;
	}
}

declare module "next-auth/jwt" {
	interface JWT {
		impersonatedBy?: string;
	}
}
