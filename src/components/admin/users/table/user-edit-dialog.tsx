"use client";

import {
	editUser,
	EditUserData,
} from "@/app/(server)/actions/admin/users/edit";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { UserWithClips } from "@/types/users";
import { Role } from "@prisma/client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LuLoader } from "react-icons/lu";
import { toast } from "sonner";

interface UserEditDialogProps {
	user: UserWithClips;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

export function UserEditDialog({
	user,
	open,
	onOpenChange,
}: UserEditDialogProps) {
	const router = useRouter();
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [formData, setFormData] = useState<EditUserData>({
		name: user.name,
		email: user.email,
		role: user.role,
	});

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (isSubmitting) return;

		setIsSubmitting(true);
		try {
			await editUser(user.id, formData);
			toast.success("User updated successfully");
			router.refresh();
			onOpenChange(false);
		} catch (error) {
			console.error("Failed to update user:", error);
			toast.error("Failed to update user: " + (error as Error).message);
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent>
				<form onSubmit={handleSubmit}>
					<DialogHeader>
						<DialogTitle>Edit user</DialogTitle>
						<DialogDescription>
							Update the user&apos;s information.
						</DialogDescription>
					</DialogHeader>
					<div className="grid gap-4 py-4">
						<div className="grid gap-2">
							<Label htmlFor="name">Name</Label>
							<Input
								id="name"
								value={formData.name || ""}
								onChange={(e) =>
									setFormData((prev) => ({
										...prev,
										name: e.target.value || null,
									}))
								}
								placeholder="Enter name..."
							/>
						</div>
						<div className="grid gap-2">
							<Label htmlFor="email">Email</Label>
							<Input
								id="email"
								type="email"
								value={formData.email || ""}
								onChange={(e) =>
									setFormData((prev) => ({
										...prev,
										email: e.target.value,
									}))
								}
								placeholder="Enter email..."
								required
							/>
						</div>
						<div className="grid gap-2">
							<Label htmlFor="role">Role</Label>
							<Select
								value={formData.role}
								onValueChange={(value: Role) =>
									setFormData((prev) => ({
										...prev,
										role: value,
									}))
								}
							>
								<SelectTrigger>
									<SelectValue placeholder="Select role" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="USER">User</SelectItem>
									<SelectItem value="ADMIN">Admin</SelectItem>
								</SelectContent>
							</Select>
						</div>
					</div>
					<DialogFooter>
						<Button
							type="button"
							variant="outline"
							onClick={() => onOpenChange(false)}
							disabled={isSubmitting}
						>
							Cancel
						</Button>
						<Button type="submit" disabled={isSubmitting}>
							{isSubmitting ? (
								<>
									<LuLoader className="mr-2 h-4 w-4 animate-spin" />
									Saving...
								</>
							) : (
								"Save changes"
							)}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
