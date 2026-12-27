import { prisma } from "@/lib/db";
import { Role } from "@prisma/client";
import argon2 from "argon2";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { admin } from "better-auth/plugins";
import { adminAc, userAc } from "better-auth/plugins/admin/access";

const discordClientId = process.env.DISCORD_CLIENT_ID;
const discordClientSecret = process.env.DISCORD_CLIENT_SECRET;
const isDiscordEnabled = !!discordClientId && !!discordClientSecret;

export const providers = isDiscordEnabled ? ["discord"] : [];

export const auth = betterAuth({
	appName: "Clippy",
	baseURL: process.env.AUTH_URL,
	secret: process.env.AUTH_SECRET,
	database: prismaAdapter(prisma, { provider: "postgresql" }),
	emailAndPassword: {
		enabled: true,
		// Accounts are only created through seeding or single sign-on
		disableSignUp: true,
		password: {
			hash: (password) => argon2.hash(password),
			verify: ({ hash, password }) => argon2.verify(hash, password),
		},
	},
	socialProviders: isDiscordEnabled
		? {
				discord: {
					clientId: discordClientId,
					clientSecret: discordClientSecret,
				},
			}
		: {},
	// Profiles are managed by admins and must not be editable by the users themselves
	disabledPaths: ["/update-user"],
	plugins: [
		admin({
			defaultRole: Role.USER,
			adminRoles: [Role.ADMIN],
			roles: { [Role.USER]: userAc, [Role.ADMIN]: adminAc },
		}),
		nextCookies(), // Has to be the last plugin
	],
});
