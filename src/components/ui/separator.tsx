"use client";

import * as SeparatorPrimitive from "@radix-ui/react-separator";
import * as React from "react";

import { cn } from "@/lib/utils";

interface SeparatorProps extends React.ComponentProps<
	typeof SeparatorPrimitive.Root
> {
	text?: string;
}

function Separator({
	className,
	orientation = "horizontal",
	decorative = true,
	text,
	...props
}: SeparatorProps) {
	const separatorClasses =
		"bg-border shrink-0 data-[orientation=horizontal]:h-px data-[orientation=vertical]:w-px";

	if (text) {
		return (
			<div className={cn("flex items-center gap-4", className)}>
				<SeparatorPrimitive.Root
					decorative={decorative}
					orientation={orientation}
					className={cn(separatorClasses, "flex-1")}
					{...props}
				/>
				<span className="text-muted-foreground text-sm">{text}</span>
				<SeparatorPrimitive.Root
					decorative={decorative}
					orientation={orientation}
					className={cn(separatorClasses, "flex-1")}
					{...props}
				/>
			</div>
		);
	}

	return (
		<SeparatorPrimitive.Root
			decorative={decorative}
			orientation={orientation}
			className={cn(
				separatorClasses,
				"data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full",
				className,
			)}
			{...props}
		/>
	);
}

export { Separator };
