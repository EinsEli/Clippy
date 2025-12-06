"use client";

import { UserWithoutPassword } from "@/types/next-auth";
import { signOut } from "next-auth/react";
import { FaMask } from "react-icons/fa";
import { LuLogOut } from "react-icons/lu";
import { Button } from "../ui/button";

export function ImpersonationBanner({
	impersonatedUser,
}: {
	impersonatedUser: UserWithoutPassword;
}) {
	return (
		<div className="fixed bottom-0 left-0 right-0 z-100 bg-amber-500 text-amber-950 py-2 px-6 flex items-center justify-between gap-3 shadow-lg">
			<div className="flex items-center gap-2">
				<FaMask className="h-4 w-4 shrink-0" />
				<span className="text-sm font-medium">
					You are impersonating{" "}
					<span className="font-bold">
						{impersonatedUser.name} ({impersonatedUser.email})
					</span>
				</span>
			</div>
			<Button size="sm" variant="ghost" onClick={() => signOut()}>
				<LuLogOut className="mr-1 h-3 w-3" />
				End Impersonation
			</Button>
		</div>
	);
}
