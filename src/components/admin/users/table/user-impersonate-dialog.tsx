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
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LuLoader, LuUserCheck } from "react-icons/lu";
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
	const router = useRouter();
	const [isImpersonating, setIsImpersonating] = useState(false);

	const handleImpersonate = async () => {
		if (isImpersonating) return;

		setIsImpersonating(true);
		try {
			await impersonateUser(user.id);
			toast.success(
				`Now viewing as ${user.name || user.email}. Refresh the page to see changes.`,
			);
			onOpenChange(false);
			router.push("/dashboard");
			router.refresh();
		} catch (error) {
			console.error("Failed to impersonate user:", error);
			toast.error(
				"Failed to impersonate user: " + (error as Error).message,
			);
		} finally {
			setIsImpersonating(false);
		}
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent showCloseButton={false}>
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2">
						<LuUserCheck className="h-5 w-5" />
						Impersonate user?
					</DialogTitle>
					<DialogDescription>
						View the application as this user. A cookie will be set
						to remember your admin session.
					</DialogDescription>
				</DialogHeader>
				<UserSummary user={user} />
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
						{isImpersonating ? (
							<>
								<LuLoader className="mr-2 h-4 w-4 animate-spin" />
								Impersonating...
							</>
						) : (
							<>
								<LuUserCheck className="mr-2 h-4 w-4" />
								Impersonate
							</>
						)}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
