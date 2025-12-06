"use client";

import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LuPaperclip } from "react-icons/lu";
import { Button } from "../ui/button";
import { ModeToggle } from "../ui/theme-mode-toggle";
import { NavigationEntry } from "./types";
import UserProfile from "./user-profile";

export default function NavigationHeader({
	entries,
}: {
	entries: NavigationEntry[];
}) {
	const pathname = usePathname();
	const isActive = (href: string) => pathname === href;

	return (
		<header className="bg-background/80 border-border absolute top-6 left-1/2 z-50 flex w-full max-w-[90vw] lg:max-w-4xl xl:max-w-6xl 2xl:max-w-400 -translate-x-1/2 items-center justify-between rounded-xl border p-3 backdrop-blur-sm">
			<div className="flex items-center gap-3">
				<Link
					className="bg-primary/5 border-primary/10 flex items-center rounded-md border p-2"
					href="/dashboard/upload"
				>
					<LuPaperclip className="size-6" strokeWidth={2} />
				</Link>
				<span className="text-lg font-semibold flex items-center gap-2">
					Clippy
					{pathname.startsWith("/admin") && (
						<span className="text-xs text-destructive">Admin</span>
					)}
				</span>
			</div>
			<div className="flex items-center gap-2 overflow-x-auto px-4">
				{entries.map((entry) => (
					<Link key={entry.href} href={entry.href}>
						<Button
							variant="ghost"
							className={cn(
								"text-muted-foreground text-sm",
								isActive(entry.href) &&
									"bg-primary/10 text-primary",
							)}
						>
							{entry.label}
						</Button>
					</Link>
				))}
			</div>
			<div className="flex items-center gap-4">
				<ModeToggle />
				<UserProfile />
			</div>
		</header>
	);
}
