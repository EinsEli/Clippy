"use client";

import { deleteUser } from "@/app/(server)/actions/admin/users/delete";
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
import { LuLoader, LuTriangleAlert } from "react-icons/lu";
import { toast } from "sonner";
import { UserSummary } from "./user-summary";

interface UserDeleteDialogProps {
	user: UserWithClips;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

export function UserDeleteDialog({
	user,
	open,
	onOpenChange,
}: UserDeleteDialogProps) {
	const router = useRouter();
	const [isDeleting, setIsDeleting] = useState(false);

	const handleDelete = async () => {
		if (isDeleting) return;

		setIsDeleting(true);
		try {
			await deleteUser(user.id);
			toast.success("User deleted successfully");
			router.refresh();
		} catch (error) {
			console.error("Failed to delete user:", error);
			toast.error("Failed to delete user: " + (error as Error).message);
		} finally {
			setIsDeleting(false);
			onOpenChange(false);
		}
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent showCloseButton={false}>
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2 text-destructive">
						<LuTriangleAlert className="h-5 w-5" />
						Delete user?
					</DialogTitle>
					<DialogDescription>
						This action cannot be undone and will permanently delete
						the user account and all associated data.
					</DialogDescription>
				</DialogHeader>
				<UserSummary user={user} />
				<DialogFooter>
					<Button
						variant="outline"
						onClick={() => onOpenChange(false)}
						disabled={isDeleting}
					>
						Cancel
					</Button>
					<Button
						variant="destructive"
						onClick={handleDelete}
						disabled={isDeleting}
					>
						{isDeleting ? (
							<>
								<LuLoader className="mr-2 h-4 w-4 animate-spin" />
								Deleting...
							</>
						) : (
							"Delete"
						)}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
