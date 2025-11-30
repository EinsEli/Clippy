import NavigationHeader from "@/components/navigation/header";

export default function Layout({ children }: { children: React.ReactNode }) {
	return (
		<div className="bg-grid h-max min-h-screen">
			<div className="bg-glow pointer-events-none absolute inset-0" />
			<NavigationHeader />
			<div className="mx-auto h-full w-full max-w-6xl pt-32">
				{children}
			</div>
		</div>
	);
}
