import { auth } from "@/auth";
import AuthorizationPageContent from "@/components/admin/authorize/authorization";
import { AnimatedCard } from "@/components/ui/animated-card";
import { Separator } from "@/components/ui/separator";

export default async function SessionPage() {
	const session = await auth();

	return (
		<AnimatedCard className="p-6">
			<div className="flex flex-row gap-4 h-full">
				<pre className="flex justify-center items-center w-full">
					{JSON.stringify(session, null, 2)}
				</pre>
				<Separator orientation="vertical" />
				<AuthorizationPageContent />
			</div>
		</AnimatedCard>
	);
}
