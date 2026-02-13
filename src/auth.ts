import { prisma } from "@/lib/db";
import { authorizeImpersonation } from "@/lib/impersonation";
import { PrismaAdapter } from "@auth/prisma-adapter";
import argon2 from "argon2";
import NextAuth, { CredentialsSignin, NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Discord from "next-auth/providers/discord";

export class InvalidCredentialsError extends CredentialsSignin {
	code = "InvalidCredentialsError";
}

export class UserNotFoundError extends CredentialsSignin {
	code = "UserNotFoundError";
}

export class NoPasswordSetError extends CredentialsSignin {
	code = "NoPasswordSetError";
}

const authOptions: NextAuthConfig = {
	adapter: PrismaAdapter(prisma),
	secret: process.env.AUTH_SECRET,
	experimental: { enableWebAuthn: true },
	providers: [
		Discord({
			clientId: process.env.DISCORD_CLIENT_ID,
			clientSecret: process.env.DISCORD_CLIENT_SECRET,
			allowDangerousEmailAccountLinking: true,
		}),
		Credentials({
			id: "credentials",
			name: "Credentials",
			credentials: {
				email: {},
				password: {},
			},
			async authorize(credentials) {
				const { email, password } = credentials;
				if (!email || !password) return null;

				const user = await prisma.user.findUnique({
					where: { email: email as string },
				});

				if (!user) {
					throw new UserNotFoundError();
				}

				if (!user.password) {
					throw new NoPasswordSetError();
				}

				const isValid = await argon2.verify(
					user.password,
					password as string,
				);
				if (!isValid) {
					throw new InvalidCredentialsError();
				}
				return user ?? null;
			},
		}),
		Credentials({
			id: "impersonate",
			name: "Impersonate",
			credentials: {
				impersonationToken: { type: "text" },
			},
			authorize: (credentials) =>
				authorizeImpersonation(
					credentials.impersonationToken as string,
				),
		}),
	],
	session: {
		strategy: "jwt",
	},
	callbacks: {
		jwt({ token, user }) {
			if (user) {
				token.id = user.id;
				if ("impersonatedBy" in user && user.impersonatedBy) {
					token.impersonatedBy = user.impersonatedBy as string;
				}
			}
			return token;
		},
		async session({ session, token }) {
			if (token?.sub) {
				const user = await prisma.user.findUnique({
					where: { id: token.sub },
					omit: { password: true },
				});
				if (user) {
					session.user = user;
				}
			}

			if (token?.impersonatedBy) {
				session.impersonatedBy = token.impersonatedBy as string;
			}
			return session;
		},
	},
};

const providers = authOptions.providers
	.filter(
		(provider) =>
			provider.options?.clientId && provider.options?.clientSecret,
	)
	.map((provider) => provider.name.toLowerCase());

export const { auth, signIn, signOut, handlers } = NextAuth(authOptions);
export { providers };
