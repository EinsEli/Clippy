import { User as PrismaUser } from "@prisma/client";

type UserWithoutPassword = Omit<PrismaUser, "password">;

declare module "next-auth" {
	interface Session {
		user: UserWithoutPassword;
	}
}
