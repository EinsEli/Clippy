"use client";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { cubicBezier, motion } from "motion/react";

const MotionCard = motion.create(Card);

export function AnimatedCard({
	children,
	className,
}: {
	children: React.ReactNode;
	className?: string;
}) {
	return (
		<MotionCard
			className={cn(
				"h-full w-full bg-background p-0 overflow-clip",
				className,
			)}
			initial={{ opacity: 0, scale: 0.95 }}
			animate={{ opacity: 1, scale: 1 }}
			transition={{ duration: 0.3, ease: cubicBezier(0.25, 1, 0.5, 1) }}
		>
			{children}
		</MotionCard>
	);
}
