"use client";

import PixelBlast from "@/components/ui/background";
import { Card } from "@/components/ui/card";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "@/components/ui/empty";

interface ErrorPageProps {
	title: string;
	description: React.ReactNode;
	actions: React.ReactNode;
	icon: React.ReactNode;
}

export default function ErrorPage({
	title,
	description,
	actions,
	icon,
}: ErrorPageProps) {
	return (
		<div className="h-screen flex items-center justify-center">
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
				className="absolute! inset-0"
			/>
			<Card className="w-full max-w-xl p-6 z-10 bg-background">
				<Empty>
					<EmptyHeader>
						<EmptyMedia variant="icon">{icon}</EmptyMedia>
						<EmptyTitle>{title}</EmptyTitle>
						<EmptyDescription>{description}</EmptyDescription>
					</EmptyHeader>
					<EmptyContent className="flex-row justify-center gap-4">
						{actions}
					</EmptyContent>
				</Empty>
			</Card>
		</div>
	);
}
