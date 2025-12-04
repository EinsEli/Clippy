"use client";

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
import { useState } from "react";
import {
	LuCopy,
	LuEllipsis,
	LuExternalLink,
	LuSend,
	LuTrash,
} from "react-icons/lu";
import { ClipDeleteDialog } from "./clip-delete-dialog";

interface ClipActionsProps {
	clip: ClipWithGame;
}

export function ClipActions({ clip }: ClipActionsProps) {
	const [showDeleteDialog, setShowDeleteDialog] = useState(false);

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
		<>
			<DropdownMenu>
				<DropdownMenuTrigger asChild>
					<Button variant="ghost" size="icon-sm" className="h-8 w-8">
						<LuEllipsis className="h-4 w-4" />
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
					<DropdownMenuItem onClick={handleSendToDiscord} disabled>
						<LuSend className="mr-2 h-4 w-4" />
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
		</>
	);
}
