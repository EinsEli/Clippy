"use client";
import { Button } from "@/components/ui/button";
import { signIn } from "next-auth/react";

export default function AuthPage() {
	return (
		<div>
			AuthPage
			<Button onClick={() => signIn("google")}>
				Sign in with Google
			</Button>
			<Button onClick={() => signIn("credentials")}>
				Sign in with Email
			</Button>
			<Button onClick={() => signIn("discord")}>
				Sign in with Discord
			</Button>
		</div>
	);
}
