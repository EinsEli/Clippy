"use client";

import { useRouter } from "next/navigation";
import { LuVideoOff } from "react-icons/lu";

import { Button } from "@/components/ui/button";
import ErrorPage from "@/components/ui/error-page";

export default function ClipNotFoundPage() {
	const router = useRouter();

	return (
		<ErrorPage
			title="Clip not found"
			description={
				<>
					The requested clip has been deleted or does not exist.
					<br />
					Please check the URL and try again.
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
						onClick={() => router.push("/")}
						className="w-32"
					>
						Go to home
					</Button>
				</>
			}
		/>
	);
}
