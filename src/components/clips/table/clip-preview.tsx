"use client";

import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { getGoogleDriveDirectUrl, getGoogleDriveThumbnailUrl } from "@/lib/url";
import { ClipWithGame } from "@/types/clips";
import Image from "next/image";
import { useState } from "react";
import { LuClapperboard, LuPlay } from "react-icons/lu";

interface ClipPreviewProps {
	clip: ClipWithGame;
}

export function ClipPreview({ clip }: ClipPreviewProps) {
	const [isOpen, setIsOpen] = useState(false);
	const [errorLoadingImage, setErrorLoadingImage] = useState(false);

	return (
		<Dialog open={isOpen} onOpenChange={setIsOpen}>
			<DialogTrigger asChild>
				<button
					className="group relative aspect-video h-10 overflow-hidden rounded-md bg-muted transition-all hover:ring-2 hover:ring-primary focus:outline-none focus:ring-2 focus:ring-primary"
					aria-label={`Play ${clip.title}`}
				>
					{/* Video thumbnail - we use a frame from the video */}
					{!errorLoadingImage && (
						<div className="relative aspect-video h-10 rounded-md overflow-hidden">
							<Image
								src={getGoogleDriveThumbnailUrl(
									clip.driveFileId,
								)}
								alt={clip.title}
								fill
								className="object-cover"
								onError={() => setErrorLoadingImage(true)}
							/>
						</div>
					)}
					{errorLoadingImage && (
						<div className="h-10 aspect-video w-full bg-muted rounded-md flex items-center justify-center">
							<LuClapperboard className="text-muted-foreground size-5" />
						</div>
					)}
					{/* Play overlay */}
					<div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition-all group-hover:opacity-100 scale-110 group-hover:scale-100">
						<div className="rounded-full bg-white/90 p-1.5">
							<LuPlay className="h-3 w-3 fill-current text-black" />
						</div>
					</div>
				</button>
			</DialogTrigger>
			<DialogContent className="max-w-4xl p-0 overflow-hidden">
				<DialogHeader className="p-4 pb-0">
					<DialogTitle>{clip.title}</DialogTitle>
				</DialogHeader>
				<div className="p-4 pt-2">
					<video
						src={getGoogleDriveDirectUrl(clip.driveFileId)}
						controls
						autoPlay
						className="w-full rounded-lg"
						controlsList="nodownload"
					>
						Your browser does not support the video tag.
					</video>
					<div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
						<span>{clip.game.name}</span>
						<span>•</span>
						<span>
							{new Date(clip.createdAt).toLocaleDateString(
								"de-DE",
								{
									day: "2-digit",
									month: "long",
									year: "numeric",
								},
							)}
						</span>
					</div>
				</div>
			</DialogContent>
		</Dialog>
	);
}
