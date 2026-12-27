"use client";

import { authProvidersAtom } from "@/atoms/auth";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { useAtomValue } from "jotai";
import { FaDiscord } from "react-icons/fa";

export default function SingleSignOnButtons() {
	const providers = useAtomValue(authProvidersAtom);

	return (
		<div className="grid gap-4">
			{providers.map((provider) => (
				<Button
					key={provider}
					variant="outline"
					className="w-full"
					onClick={() =>
						authClient.signIn.social({
							provider,
							callbackURL: "/",
							errorCallbackURL: "/auth/sign-in",
						})
					}
				>
					{provider === "discord" && <FaDiscord className="size-4" />}
					Sign in with{" "}
					{provider.charAt(0).toUpperCase() + provider.slice(1)}
				</Button>
			))}
		</div>
	);
}
