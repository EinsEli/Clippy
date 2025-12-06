"use client";

import { Card } from "@/components/ui/card";
import { cubicBezier, motion } from "motion/react";

const MotionCard = motion.create(Card);

export function AnimatedGalleryCard({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<MotionCard
			className="h-full w-full bg-background p-0 overflow-clip"
			initial={{ opacity: 0, scale: 0.95 }}
			animate={{ opacity: 1, scale: 1 }}
			transition={{ duration: 0.3, ease: cubicBezier(0.25, 1, 0.5, 1) }}
		>
			{children}
		</MotionCard>
	);
}
