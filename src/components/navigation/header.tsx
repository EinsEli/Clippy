"use client";

import { cn } from "@/lib/utils";
import { useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { TbCameraSelfie } from "react-icons/tb";
import { Button } from "../ui/button";
import { ModeToggle } from "../ui/theme-mode-toggle";
import { navigationEntries } from "./entries";

export default function NavigationHeader() {
	const pathname = usePathname();
	const isActive = (href: string) => pathname === href;
	const { data: session } = useSession();

	return (
		<header className="bg-background/80 border-border absolute top-6 left-1/2 z-50 flex w-full max-w-[90vw] lg:max-w-4xl xl:max-w-6xl 2xl:max-w-400 -translate-x-1/2 items-center justify-between rounded-xl border p-3 backdrop-blur-sm">
			<div className="flex items-center gap-3">
				<Link
					className="bg-primary/5 border-primary/10 flex items-center rounded-md border p-2"
					href="/dashboard/upload"
				>
					<TbCameraSelfie className="size-6" strokeWidth={2} />
				</Link>
				<span className="text-lg font-semibold">Clippy</span>
			</div>
			<div className="flex items-center gap-2">
				{navigationEntries.map((entry) => (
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
			<div className="flex items-center gap-2">
				<Image
					src={session?.user?.image || ""}
					alt="User"
					width={32}
					height={32}
				/>
				<ModeToggle />
			</div>
		</header>
	);
}
