import ProvidersHydrator from "@/components/auth/sso/providers-hydrator";
import PixelBlast from "@/components/ui/background";
import { providers } from "@/lib/auth";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";

export default async function Layout({
	children,
}: {
	children: React.ReactNode;
}) {
	const session = await getSession();

	if (session) {
		return redirect("/");
	}

	return (
		<main className="flex h-dvh w-full overflow-hidden bg-primary-foreground">
			<ProvidersHydrator providers={providers}>
				<div className="md:w-fit w-full h-full p-2.5 md:p-8 transition-all z-50">
					<div className="flex h-full w-full flex-col items-center bg-primary-foreground justify-center md:rounded-none rounded-2xl transition-all backdrop-blur-sm md:min-w-[512px] 2xl:min-w-[640px] overflow-y-auto">
						{children}
					</div>
				</div>
				<div className="h-full w-full md:py-8 md:pr-8 absolute md:relative top-0 left-0 transition-all bg-primary-foreground">
					<div className="w-full h-full md:rounded-4xl overflow-clip relative flex flex-col items-center justify-center bg-primary dark:bg-[#3e375a]">
						<PixelBlast
							variant="square"
							pixelSize={3}
							color="#B19EEF"
							patternScale={3}
							patternDensity={1.2}
							pixelSizeJitter={0.5}
							enableRipples
							rippleSpeed={0.4}
							rippleThickness={0.12}
							rippleIntensityScale={1.5}
							liquid
							liquidStrength={0}
							liquidRadius={1.2}
							liquidWobbleSpeed={5}
							speed={0.6}
							edgeFade={0}
							transparent
						/>
					</div>
				</div>
			</ProvidersHydrator>
		</main>
	);
}
