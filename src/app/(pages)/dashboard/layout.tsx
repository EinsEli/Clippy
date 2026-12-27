import { navigationEntries } from "@/components/navigation/entries";
import NavigationHeader from "@/components/navigation/header";
import { ImpersonationBanner } from "@/components/navigation/impersonation-banner";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";

export default async function Layout({
	children,
}: {
	children: React.ReactNode;
}) {
	const session = await getSession();

	if (!session) {
		return redirect("/");
	}

	const isImpersonating = !!session.session.impersonatedBy;

	return (
		<div className="bg-grid h-max min-h-screen">
			<div className="bg-glow pointer-events-none absolute inset-0 z-0" />
			{isImpersonating && (
				<ImpersonationBanner impersonatedUser={session.user} />
			)}
			<NavigationHeader entries={navigationEntries} />
			<div
				className={`relative z-20 mx-auto h-screen w-full max-w-[90vw] pb-16 lg:max-w-4xl xl:max-w-6xl 2xl:max-w-400 ${isImpersonating ? "pt-40" : "pt-32"}`}
			>
				{children}
			</div>
		</div>
	);
}
