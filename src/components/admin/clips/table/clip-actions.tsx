"use client";

import { getClippyDirectUrl } from "@/app/(server)/actions/clips/get-public-url";
import { sendClipToDiscord } from "@/app/(server)/actions/discord/send-to-channel";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getGoogleDriveDirectUrl, getGoogleDriveViewUrl } from "@/lib/url";
import { ClipWithGameAndUser } from "@/types/clips";
import { useState } from "react";
import {
	LuCopy,
	LuEllipsis,
	LuExternalLink,
	LuLoader,
	LuPaperclip,
	LuPencil,
	LuSend,
	LuTrash,
} from "react-icons/lu";
import { toast } from "sonner";
import { ClipDeleteDialog } from "./clip-delete-dialog";
import { ClipEditDialog } from "./clip-edit-dialog";

interface ClipActionsProps {
	clip: ClipWithGameAndUser;
}

export function ClipActions({ clip }: ClipActionsProps) {
	const [showDeleteDialog, setShowDeleteDialog] = useState(false);
	const [showEditDialog, setShowEditDialog] = useState(false);
	const [isSendingToDiscord, setIsSendingToDiscord] = useState(false);

	const handleSendToDiscord = async () => {
		if (isSendingToDiscord) return;

		setIsSendingToDiscord(true);
		try {
			await sendClipToDiscord(clip.id);
			toast.success("Clip sent to Discord");
		} catch (error) {
			console.error("Failed to send to Discord:", error);
			toast.error(
				"Failed to send to Discord: " + (error as Error).message,
			);
		} finally {
			setIsSendingToDiscord(false);
		}
	};

	const handleCopyDriveLink = async () => {
		try {
			await navigator.clipboard.writeText(
				getGoogleDriveDirectUrl(clip.driveFileId),
			);
			toast.success("Link copied to clipboard");
		} catch (error) {
			console.error("Failed to copy link:", error);
			toast.error("Failed to copy link");
		}
	};

	const handleCopyClippyLink = async () => {
		getClippyDirectUrl(clip.id)
			.then((url) => {
				navigator.clipboard
					.writeText(url)
					.then(() => {
						toast.success("Link copied to clipboard");
					})
					.catch((error) => {
						console.error("Failed to copy link:", error);
						toast.error("Failed to copy link");
					});
			})
			.catch((error) => {
				console.error("Failed to copy link:", error);
				toast.error("Failed to copy link");
			});
	};

	const handleOpenInDrive = () => {
		window.open(getGoogleDriveViewUrl(clip.driveFileId), "_blank");
	};

	return (
		<>
			<DropdownMenu>
				<DropdownMenuTrigger asChild>
					<Button variant="ghost" size="icon-sm" className="h-8 w-8">
						{isSendingToDiscord ? (
							<LuLoader className="h-4 w-4 animate-spin" />
						) : (
							<LuEllipsis className="h-4 w-4" />
						)}
						<span className="sr-only">Open menu</span>
					</Button>
				</DropdownMenuTrigger>
				<DropdownMenuContent align="end" className="w-48">
					<DropdownMenuItem onClick={() => setShowEditDialog(true)}>
						<LuPencil className="mr-2 h-4 w-4" />
						Edit
					</DropdownMenuItem>
					<DropdownMenuSeparator />
					<DropdownMenuItem onClick={handleCopyClippyLink}>
						<LuPaperclip className="mr-2 h-4 w-4" />
						Copy Clippy link
					</DropdownMenuItem>
					<DropdownMenuItem onClick={handleCopyDriveLink}>
						<LuCopy className="mr-2 h-4 w-4" />
						Copy direct link
					</DropdownMenuItem>
					<DropdownMenuSeparator />
					<DropdownMenuItem onClick={handleOpenInDrive}>
						<LuExternalLink className="mr-2 h-4 w-4" />
						Open in Drive
					</DropdownMenuItem>
					<DropdownMenuSeparator />
					<DropdownMenuItem
						onClick={handleSendToDiscord}
						disabled={isSendingToDiscord}
					>
						{isSendingToDiscord ? (
							<LuLoader className="mr-2 h-4 w-4 animate-spin" />
						) : (
							<LuSend className="mr-2 h-4 w-4" />
						)}
						Send to Discord
					</DropdownMenuItem>
					<DropdownMenuSeparator />
					<DropdownMenuItem
						onClick={() => setShowDeleteDialog(true)}
						className="text-destructive focus:text-destructive"
					>
						<LuTrash className="mr-2 h-4 w-4 text-destructive" />
						Delete
					</DropdownMenuItem>
				</DropdownMenuContent>
			</DropdownMenu>

			<ClipDeleteDialog
				clip={clip}
				open={showDeleteDialog}
				onOpenChange={setShowDeleteDialog}
			/>

			<ClipEditDialog
				clip={clip}
				open={showEditDialog}
				onOpenChange={setShowEditDialog}
			/>
		</>
	);
}
