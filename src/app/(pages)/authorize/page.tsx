"use client";

import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { CheckCircle2, Copy, ExternalLink, XCircle } from "lucide-react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

function AuthorizeContent() {
	const searchParams = useSearchParams();
	const success = searchParams.get("success") === "true";
	const error = searchParams.get("error");
	const email = searchParams.get("email");
	const refreshToken = searchParams.get("refresh_token");
	const [copied, setCopied] = useState(false);

	const handleCopy = async () => {
		if (refreshToken) {
			await navigator.clipboard.writeText(
				`GOOGLE_REFRESH_TOKEN="${refreshToken}"`,
			);
			setCopied(true);
			setTimeout(() => setCopied(false), 2000);
		}
	};

	const handleAuthorize = () => {
		window.location.href = "/api/auth/google";
	};

	return (
		<div className="flex flex-col items-center justify-center gap-6">
			<div className="border-border rounded-full border-2 px-4 py-2">
				🔐 <span>Authorization</span>
			</div>
			<div className="flex flex-col items-center justify-center gap-2 text-center">
				<h1 className="text-4xl font-bold">Storage Providers</h1>
				<p className="text-muted-foreground text-lg">
					Choose a cloud storage provider to authorize with Clippy.
					<br />
					This allows Clippy to upload files to your cloud storage.
				</p>
			</div>

			{error && (
				<Card className="border-destructive bg-destructive/10 w-full max-w-md">
					<CardHeader className="pb-2">
						<CardTitle className="text-destructive flex items-center gap-2 text-lg">
							<XCircle className="size-5" />
							Authorization Failed
						</CardTitle>
					</CardHeader>
					<CardContent>
						<p className="text-muted-foreground text-sm">
							{error === "no_code" &&
								"No authorization code received."}
							{error === "token_exchange_failed" &&
								"Failed to exchange authorization code for tokens."}
							{error === "access_denied" &&
								"Access was denied. Please try again."}
							{![
								"no_code",
								"token_exchange_failed",
								"access_denied",
							].includes(error) && `Error: ${error}`}
						</p>
					</CardContent>
				</Card>
			)}

			{success && refreshToken && (
				<Card className="w-full max-w-2xl border-green-500 bg-green-500/10">
					<CardHeader className="pb-2">
						<CardTitle className="flex items-center gap-2 text-lg text-green-600 dark:text-green-400">
							<CheckCircle2 className="size-5" />
							Authorization Successful
						</CardTitle>
						<CardDescription>Connected as {email}</CardDescription>
					</CardHeader>
					<CardContent className="space-y-4">
						<div>
							<p className="text-muted-foreground mb-2 text-sm">
								Copy this refresh token and add it to your{" "}
								<code className="bg-muted rounded px-1 py-0.5">
									.env.local
								</code>{" "}
								file:
							</p>
							<div className="bg-muted flex items-center gap-2 rounded-lg p-3">
								<code className="flex-1 overflow-x-auto text-xs break-all">
									GOOGLE_REFRESH_TOKEN=&quot;{refreshToken}
									&quot;
								</code>
								<Button
									size="sm"
									variant="ghost"
									onClick={handleCopy}
									className="shrink-0"
								>
									{copied ? (
										<CheckCircle2 className="size-4 text-green-500" />
									) : (
										<Copy className="size-4" />
									)}
								</Button>
							</div>
						</div>
						<div className="text-muted-foreground text-sm">
							<p className="font-medium text-foreground">
								Your complete .env.local should look like:
							</p>
							<pre className="bg-muted mt-2 overflow-x-auto rounded-lg p-3 text-xs">
								{`GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_REFRESH_TOKEN=${refreshToken}`}
							</pre>
						</div>
					</CardContent>
				</Card>
			)}

			{success && !refreshToken && (
				<Card className="w-full max-w-md border-yellow-500 bg-yellow-500/10">
					<CardHeader className="pb-2">
						<CardTitle className="flex items-center gap-2 text-lg text-yellow-600 dark:text-yellow-400">
							<CheckCircle2 className="size-5" />
							Already Authorized
						</CardTitle>
						<CardDescription>Connected as {email}</CardDescription>
					</CardHeader>
					<CardContent>
						<p className="text-muted-foreground text-sm">
							No new refresh token was issued. If you need a new
							token, revoke access in your{" "}
							<a
								href="https://myaccount.google.com/permissions"
								target="_blank"
								rel="noopener noreferrer"
								className="text-primary inline-flex items-center gap-1 underline"
							>
								Google Account Settings
								<ExternalLink className="size-3" />
							</a>{" "}
							and try again.
						</p>
					</CardContent>
				</Card>
			)}

			<div className="flex flex-col items-center justify-center gap-2">
				<Button
					className="w-full justify-start"
					variant="outline"
					onClick={handleAuthorize}
				>
					<Image
						src="https://cdn.jsdelivr.net/gh/selfhst/icons@master/svg/google-drive.svg"
						alt="Google Drive"
						width={16}
						height={16}
						className="mr-1"
					/>
					{success
						? "Re-authorize Google Drive"
						: "Link Google Drive"}
				</Button>
			</div>
		</div>
	);
}

export default function AuthorizePage() {
	return (
		<Suspense
			fallback={
				<div className="flex flex-col items-center justify-center gap-6">
					<div className="border-border rounded-full border-2 px-4 py-2">
						🔐 <span>Authorization</span>
					</div>
					<p className="text-muted-foreground">Loading...</p>
				</div>
			}
		>
			<AuthorizeContent />
		</Suspense>
	);
}
