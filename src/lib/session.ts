import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { cache } from "react";

/**
 * Returns the session of the current request, or null if the user is not signed in.
 */
export const getSession = cache(async () =>
	auth.api.getSession({ headers: await headers() }),
);
