import NavigationHeader from "@/components/navigation/header";

export default function Layout({ children }: { children: React.ReactNode }) {
	return (
		<div className="bg-grid h-max min-h-screen">
			<div className="bg-glow pointer-events-none absolute inset-0 z-0" />
			<NavigationHeader />
			<div className="mx-auto h-screen w-full lg:max-w-4xl xl:max-w-6xl 2xl:max-w-400 pt-32 pb-16 z-20 relative">
				{children}
			</div>
		</div>
	);
}
