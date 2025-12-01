import NavigationHeader from "@/components/navigation/header";

export default function Layout({ children }: { children: React.ReactNode }) {
	return (
		<div className="bg-grid h-max min-h-screen">
			<div className="bg-glow pointer-events-none absolute inset-0 z-0" />
			<NavigationHeader />
			<div className="relative z-20 mx-auto h-screen w-full max-w-[90vw] pt-32 pb-16 lg:max-w-4xl xl:max-w-6xl 2xl:max-w-400">
				{children}
			</div>
		</div>
	);
}
