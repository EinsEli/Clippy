"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { LuRefreshCw, LuVideoOff } from "react-icons/lu";

import { Button } from "@/components/ui/button";
import ErrorPage from "@/components/ui/error-page";

interface ErrorProps {
	error: Error & { digest?: string };
	reset: () => void;
}

export default function ClipErrorPage({ error, reset }: ErrorProps) {
	const router = useRouter();

	useEffect(() => {
		console.error("Clip error:", error);
	}, [error]);

	return (
		<ErrorPage
			title="Something went wrong"
			description={
				<>
					An error occurred while loading the clip.
					<br />
					Please try again or go back.
				</>
			}
			icon={<LuVideoOff />}
			actions={
				<>
					<Button
						variant="secondary"
						onClick={() => router.back()}
						className="w-32"
					>
						Go back
					</Button>
					<Button
						variant="default"
						onClick={reset}
						className="w-32 gap-2"
					>
						<LuRefreshCw className="size-4" />
						Try again
					</Button>
				</>
			}
		/>
	);
}
