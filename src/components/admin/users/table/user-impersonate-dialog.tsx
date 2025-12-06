"use client";

import { impersonateUser } from "@/app/(server)/actions/admin/users/impersonate";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { UserWithClips } from "@/types/users";
import { useState } from "react";
import { LuTriangleAlert, LuUserCheck } from "react-icons/lu";
import { toast } from "sonner";
import { UserSummary } from "./user-summary";

interface UserImpersonateDialogProps {
	user: UserWithClips;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

export function UserImpersonateDialog({
	user,
	open,
	onOpenChange,
}: UserImpersonateDialogProps) {
	const [isImpersonating, setIsImpersonating] = useState(false);

	const handleImpersonate = async () => {
		if (isImpersonating) return;

		setIsImpersonating(true);
		try {
			await impersonateUser(user.id);
			toast.success(`Now viewing as ${user.name || user.email}`);
			onOpenChange(false);
			// Force a full page refresh to update the session
			window.location.href = "/";
		} catch (error) {
			console.error("Failed to impersonate user:", error);
			toast.error(
				"Failed to impersonate user: " + (error as Error).message,
			);
			setIsImpersonating(false);
		}
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent showCloseButton={false}>
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2">
						Impersonate user
					</DialogTitle>
					<DialogDescription>
						You will be redirected to the dashboard and will be
						impersonating this user.
					</DialogDescription>
				</DialogHeader>
				<UserSummary user={user} />
				<div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-3 flex items-start gap-2">
					<LuTriangleAlert className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
					<p className="text-sm text-amber-500">
						To end impersonation, simply log out. You will be
						redirected to the login page where you can sign in with
						your admin account.
					</p>
				</div>
				<DialogFooter>
					<Button
						variant="outline"
						onClick={() => onOpenChange(false)}
						disabled={isImpersonating}
					>
						Cancel
					</Button>
					<Button
						onClick={handleImpersonate}
						disabled={isImpersonating}
					>
						<LuUserCheck className="mr-2 h-4 w-4" />
						Impersonate
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
