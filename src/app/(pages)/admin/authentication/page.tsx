import AuthorizationPageContent from "@/components/admin/authorize/authorization";
import { AnimatedCard } from "@/components/ui/animated-card";
import { Separator } from "@/components/ui/separator";
import { getSession } from "@/lib/session";
import {
	GOOGLE_EMAIL_COOKIE,
	GOOGLE_REFRESH_TOKEN_COOKIE,
} from "@/types/google";
import { cookies } from "next/headers";

export default async function SessionPage() {
	const session = await getSession();
	const cookieStore = await cookies();

	return (
		<AnimatedCard className="p-6">
			<div className="flex flex-row gap-4 h-full">
				<pre className="flex justify-center items-center w-full">
					{/* Only show the user, the session itself contains the secret session token */}
					{JSON.stringify(
						{
							user: session?.user,
							expiresAt: session?.session.expiresAt,
						},
						null,
						2,
					)}
				</pre>
				<Separator orientation="vertical" />
				<AuthorizationPageContent
					email={cookieStore.get(GOOGLE_EMAIL_COOKIE)?.value}
					refreshToken={
						cookieStore.get(GOOGLE_REFRESH_TOKEN_COOKIE)?.value
					}
				/>
			</div>
		</AnimatedCard>
	);
}
