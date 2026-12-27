import type { auth } from "@/lib/auth";
import { adminClient, inferAdditionalFields } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
	plugins: [inferAdditionalFields<typeof auth>(), adminClient()],
});

/**
 * Signs the user out, or returns to the admin account when impersonating.
 */
export async function endSession(isImpersonating: boolean) {
	const { error } = isImpersonating
		? await authClient.admin.stopImpersonating()
		: await authClient.signOut();

	// The admin session may have expired in the meantime
	if (isImpersonating && error) {
		await authClient.signOut();
	}

	// Force a full page refresh to update the session
	window.location.reload();
}
