/*
 * ZOD SCHEMAS
 * -----------------
 * This file contains all the reusable Zod schemas used in the application.
 */
import { z } from "zod";

export const EMAIL_SCHEMA = z.string().trim().email({
	message: "Please enter a valid email address.",
});

export const USERNAME_SCHEMA = z.string().min(2, {
	message: "Please enter your username.",
});

export const PASSWORD_SCHEMA = z.string().min(6, {
	message: "Password must be at least 6 characters long.",
});
