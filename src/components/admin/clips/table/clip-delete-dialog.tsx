"use client";

import { deleteClip } from "@/app/(server)/actions/admin/clips/delete";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { ClipWithGameAndUser } from "@/types/clips";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LuLoader } from "react-icons/lu";
import { toast } from "sonner";

interface ClipDeleteDialogProps {
	clip: ClipWithGameAndUser;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

export function ClipDeleteDialog({
	clip,
	open,
	onOpenChange,
}: ClipDeleteDialogProps) {
	const router = useRouter();
	const [isDeleting, setIsDeleting] = useState(false);

	const handleDelete = async () => {
		if (isDeleting) return;

		setIsDeleting(true);
		try {
			await deleteClip(clip.id);
			toast.success("Clip deleted successfully");
			router.refresh();
		} catch (error) {
			console.error("Failed to delete clip:", error);
			toast.error("Failed to delete clip: " + (error as Error).message);
		} finally {
			setIsDeleting(false);
			onOpenChange(false);
		}
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent showCloseButton={false}>
				<DialogHeader>
					<DialogTitle>Delete clip?</DialogTitle>
					<DialogDescription>
						Are you sure you want to delete <b>{clip.title}</b> by{" "}
						<b>{clip.user.name || clip.user.email}</b>? This action
						cannot be undone.
					</DialogDescription>
				</DialogHeader>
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
