"use client";

import { UserDeleteDialog } from "@/components/admin/users/table/user-delete-dialog";
import { UserEditDialog } from "@/components/admin/users/table/user-edit-dialog";
import { UserImpersonateDialog } from "@/components/admin/users/table/user-impersonate-dialog";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { UserWithClips } from "@/types/users";
import { useState } from "react";
import { LuEllipsis, LuPencil, LuTrash, LuUserCheck } from "react-icons/lu";

interface UserActionsProps {
	user: UserWithClips;
}

export function UserActions({ user }: UserActionsProps) {
	const [showDeleteDialog, setShowDeleteDialog] = useState(false);
	const [showEditDialog, setShowEditDialog] = useState(false);
	const [showImpersonateDialog, setShowImpersonateDialog] = useState(false);

	return (
		<>
			<DropdownMenu>
				<DropdownMenuTrigger asChild>
					<Button variant="ghost" size="icon-sm" className="h-8 w-8">
						<LuEllipsis className="h-4 w-4" />
						<span className="sr-only">Open menu</span>
					</Button>
				</DropdownMenuTrigger>
				<DropdownMenuContent align="end" className="w-48">
					<DropdownMenuItem onClick={() => setShowEditDialog(true)}>
						<LuPencil className="mr-2 h-4 w-4" />
						Edit
					</DropdownMenuItem>
					<DropdownMenuItem
						onClick={() => setShowImpersonateDialog(true)}
						disabled={user.role === "ADMIN"}
					>
						<LuUserCheck className="mr-2 h-4 w-4" />
						Impersonate
					</DropdownMenuItem>
					<DropdownMenuSeparator />
					<DropdownMenuItem
						onClick={() => setShowDeleteDialog(true)}
						className="text-destructive focus:text-destructive"
						disabled={user.role === "ADMIN"}
					>
						<LuTrash className="mr-2 h-4 w-4 text-destructive" />
						Delete
					</DropdownMenuItem>
				</DropdownMenuContent>
			</DropdownMenu>

			<UserDeleteDialog
				user={user}
				open={showDeleteDialog}
				onOpenChange={setShowDeleteDialog}
			/>

			<UserEditDialog
				user={user}
				open={showEditDialog}
				onOpenChange={setShowEditDialog}
			/>
			<UserImpersonateDialog
				user={user}
				open={showImpersonateDialog}
				onOpenChange={setShowImpersonateDialog}
			/>
		</>
	);
}
