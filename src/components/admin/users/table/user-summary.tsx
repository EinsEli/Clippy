"use client";

import { Badge } from "@/components/ui/badge";
import { UserWithClips } from "@/types/users";
import Image from "next/image";
import { LuCalendar, LuFilm, LuMail } from "react-icons/lu";

interface UserSummaryProps {
	user: UserWithClips;
}

export function UserSummary({ user }: UserSummaryProps) {
	return (
		<div className="flex items-start gap-4 rounded-lg border bg-muted/50 p-4">
			{user.image ? (
				<div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full">
					<Image
						src={user.image}
						unoptimized
						alt={user.name || "User"}
						fill
						className="object-cover"
					/>
				</div>
			) : (
				<div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-muted text-lg font-medium">
					{user.name?.charAt(0) || user.email.charAt(0)}
				</div>
			)}
			<div className="flex flex-col gap-1.5 min-w-0">
				<div className="flex items-center gap-2">
					<span className="font-semibold truncate">
						{user.name || "Unnamed User"}
					</span>
					<Badge
						variant={
							user.role === "ADMIN" ? "destructive" : "default"
						}
						className="capitalize text-xs"
					>
						{user.role.toLowerCase()}
					</Badge>
				</div>
				<div className="flex items-center gap-1.5 text-sm text-muted-foreground">
					<LuMail className="h-3.5 w-3.5 shrink-0" />
					<span className="truncate">{user.email}</span>
				</div>
				<div className="flex items-center gap-4 text-xs text-muted-foreground">
					<div className="flex items-center gap-1">
						<LuFilm className="h-3 w-3" />
						<span>{user._count.clips} Clip(s)</span>
					</div>
					<div className="flex items-center gap-1">
						<LuCalendar className="h-3 w-3" />
						<span>
							{new Date(user.createdAt).toLocaleDateString(
								"de-DE",
								{
									day: "2-digit",
									month: "2-digit",
									year: "numeric",
								},
							)}
						</span>
					</div>
				</div>
			</div>
		</div>
	);
}
