/*
 * ZOD SCHEMAS
 * -----------------
 * This file contains all the reusable Zod schemas used in the application.
 */
import { Role } from "@prisma/client";
import { z } from "zod";

export const EMAIL_SCHEMA = z.string().trim().email({
	message: "Please enter a valid email address.",
});

export const PASSWORD_SCHEMA = z.string().min(6, {
	message: "Password must be at least 6 characters long.",
});

export const EDIT_USER_SCHEMA = z.object({
	name: z.string().trim().max(255).nullish(),
	email: EMAIL_SCHEMA.toLowerCase().optional(),
	role: z.enum(Role).optional(),
});

export const EDIT_CLIP_SCHEMA = z.object({
	title: z.string().min(1, "Title is required").max(100, "Title is too long"),
});
