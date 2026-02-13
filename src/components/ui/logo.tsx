"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { LuPaperclip } from "react-icons/lu";

export default function Logo({
	size,
	animated,
}: {
	size: number;
	animated?: boolean;
}) {
	const [isAnimating, setIsAnimating] = useState(false);

	useEffect(() => {
		if (animated) {
			// Start animation after component mounts
			const timer = setTimeout(() => {
				setIsAnimating(true);
			}, 500);

			return () => clearTimeout(timer);
		}
	}, [animated]);

	return (
		<motion.div
			className="relative flex items-center gap-4"
			initial={{ scale: 1 }}
			animate={
				animated && isAnimating ? { scale: [1, 1.1, 1] } : { scale: 1 }
			}
			transition={{
				duration: 2,
				ease: "easeInOut",
				onComplete: () => setIsAnimating(false),
			}}
		>
			{/* Main logo */}
			<Icon size={size} className="relative z-10" />
			{/* Glow effect */}
			<motion.div
				className="absolute inset-0 -z-10 flex items-center gap-4"
				initial={{ opacity: 0, scale: 1 }}
				animate={
					animated && isAnimating
						? {
								opacity: [0, 0.8, 0.4, 0],
							}
						: { opacity: 0 }
				}
				transition={{
					duration: 3,
					ease: "linear",
				}}
			>
				<Icon size={size} className="blur-md" />
			</motion.div>
		</motion.div>
	);
}

function Icon({ size, className }: { size: number; className?: string }) {
	return <LuPaperclip size={size} className={className} color="#B19EEF" />;
}
