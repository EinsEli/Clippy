"use client";

import { authProvidersAtom } from "@/atoms/auth";
import { Button } from "@/components/ui/button";
import { useAtomValue } from "jotai";
import { signIn } from "next-auth/react";
import Image from "next/image";

export default function SingleSignOnButtons() {
	const providers = useAtomValue(authProvidersAtom);

	return (
		<div className="grid gap-4">
			{providers.map((provider) => (
				<Button
					key={provider}
					variant="outline"
					className="w-full"
					onClick={() => signIn(provider)}
				>
					<Image
						src={`https://authjs.dev/img/providers/${provider}.svg`}
						alt={provider}
						width={16}
						height={16}
					/>
					Sign in with{" "}
					{provider.charAt(0).toUpperCase() + provider.slice(1)}
				</Button>
			))}
		</div>
	);
}
