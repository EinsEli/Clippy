"use client";

import { removeClip } from "@/app/(server)/actions/clips/remove";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getGoogleDriveDirectUrl, getGoogleDriveViewUrl } from "@/lib/url";
import { ClipWithGame } from "@/types/clips";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
	LuCopy,
	LuEllipsis,
	LuExternalLink,
	LuLoader,
	LuSend,
	LuTrash,
} from "react-icons/lu";
import { toast } from "sonner";

interface ClipActionsProps {
	clip: ClipWithGame;
}

export function ClipActions({ clip }: ClipActionsProps) {
	const router = useRouter();
	const [isDeleting, setIsDeleting] = useState(false);

	const handleDelete = async () => {
		if (isDeleting) return;

		setIsDeleting(true);
		try {
			await removeClip(clip.id);
			toast.success("Clip deleted successfully");
			router.refresh();
		} catch (error) {
			console.error("Failed to delete clip:", error);
			toast.error("Failed to delete clip");
		} finally {
			setIsDeleting(false);
		}
	};

	const handleSendToDiscord = () => {
		console.log("Sending to Discord:", {
			clipId: clip.id,
			title: clip.title,
			driveFileId: clip.driveFileId,
			game: clip.game.name,
		});
	};

	const handleCopyLink = async () => {
		try {
			await navigator.clipboard.writeText(
				getGoogleDriveDirectUrl(clip.driveFileId),
			);
		} catch (error) {
			console.error("Failed to copy link:", error);
		}
	};

	const handleOpenInDrive = () => {
		window.open(getGoogleDriveViewUrl(clip.driveFileId), "_blank");
	};

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button
					variant="ghost"
					size="icon-sm"
					className="h-8 w-8"
					disabled={isDeleting}
				>
					{isDeleting ? (
						<LuLoader className="h-4 w-4 animate-spin" />
					) : (
						<LuEllipsis className="h-4 w-4" />
					)}
					<span className="sr-only">Open menu</span>
				</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end" className="w-48">
				<DropdownMenuItem onClick={handleCopyLink}>
					<LuCopy className="mr-2 h-4 w-4" />
					Copy direct link
				</DropdownMenuItem>
				<DropdownMenuItem onClick={handleOpenInDrive}>
					<LuExternalLink className="mr-2 h-4 w-4" />
					Open in Drive
				</DropdownMenuItem>
				<DropdownMenuSeparator />
				<DropdownMenuItem onClick={handleSendToDiscord}>
					<LuSend className="mr-2 h-4 w-4" />
					Send to Discord
				</DropdownMenuItem>
				<DropdownMenuSeparator />
				<DropdownMenuItem
					onClick={handleDelete}
					className="text-destructive focus:text-destructive"
					disabled={isDeleting}
				>
					<LuTrash className="mr-2 h-4 w-4 text-destructive" />
					Delete
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
