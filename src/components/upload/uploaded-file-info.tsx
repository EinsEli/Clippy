"use client";

import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Trash2 } from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";

export function UploadedFileInfo({
	file,
	fileProgress,
}: {
	file: File;
	fileProgress: number;
}) {
	const imageUrl = URL.createObjectURL(file);
	return (
		<Card className="bg-background h-full w-full md:w-[420px] rounded-lg shadow-md">
			<CardHeader>
				<CardTitle className="text-lg font-medium">
					File Information
				</CardTitle>
				<CardDescription className="text-sm">
					Information about the uploaded file.
				</CardDescription>
			</CardHeader>
			<CardContent className="flex h-full flex-col gap-2">
				<div className="bg-muted relative aspect-video h-auto w-full rounded-md overflow-hidden">
					<Image
						src={imageUrl}
						alt={file.name}
						className="h-full w-full object-cover"
						fill
					/>
				</div>
				<div className="flex-1 pr-1">
					<div className="flex items-center justify-between">
						<div className="flex items-center gap-2">
							<span className="text-foreground max-w-[150px] truncate text-sm">
								{file.name}
							</span>
							<span className="text-muted-foreground text-sm whitespace-nowrap">
								{Math.round(file.size / 1024)} KB
							</span>
						</div>
						<Button
							type="button"
							variant="ghost"
							size="sm"
							className="h-8 w-8 bg-transparent! hover:text-red-500"
						>
							<Trash2 className="h-4 w-4" />
						</Button>
					</div>

					<div className="flex items-center gap-2">
						<div className="bg-muted h-2 flex-1 overflow-hidden rounded-full">
							<motion.div
								className="bg-primary h-full"
								initial={{
									width: "0%",
								}}
								animate={{
									width: `${fileProgress || 0}%`,
								}}
								transition={{
									duration: 0.3,
								}}
							/>
						</div>
						<span className="text-muted-foreground text-xs whitespace-nowrap">
							{Math.round(fileProgress || 0)}%
						</span>
					</div>
				</div>
			</CardContent>
		</Card>
	);
}
