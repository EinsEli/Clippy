import { prisma } from "@/lib/db";
import { PrismaAdapter } from "@auth/prisma-adapter";
import argon2 from "argon2";
import NextAuth, { CredentialsSignin, NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Discord from "next-auth/providers/discord";
import Google from "next-auth/providers/google";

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
		Google({
			allowDangerousEmailAccountLinking: true,
			clientId: process.env.GOOGLE_CLIENT_ID,
			clientSecret: process.env.GOOGLE_CLIENT_SECRET,
			authorization: {
				params: {
					scope: "openid email profile https://www.googleapis.com/auth/drive.file",
					access_type: "offline",
					prompt: "consent",
				},
			},
		}),
		Discord({
			clientId: process.env.DISCORD_CLIENT_ID,
			clientSecret: process.env.DISCORD_CLIENT_SECRET,
		}),
		Credentials({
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
	],
	session: {
		strategy: "jwt",
	},
	callbacks: {
		jwt({ token, user }) {
			if (user) {
				token.id = user.id;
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
