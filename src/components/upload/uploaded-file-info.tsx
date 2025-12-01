"use client";

import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { useEffect, useRef, useState } from "react";
import {
	LuCalendar,
	LuClock,
	LuFile,
	LuFileType,
	LuGrid3X3,
	LuProportions,
	LuSignal,
} from "react-icons/lu";

export function UploadedFileInfo({ file }: { file: File }) {
	const videoRef = useRef<HTMLVideoElement>(null);
	const [videoDuration, setVideoDuration] = useState<number | null>(null);
	const [videoResolution, setVideoResolution] = useState<{
		width: number;
		height: number;
	} | null>(null);
	const [videoUrl, setVideoUrl] = useState<string | null>(null);

	useEffect(() => {
		if (!file) return;
		const url = URL.createObjectURL(file);

		const frameId = requestAnimationFrame(() => {
			setVideoUrl(url);
		});

		return () => {
			cancelAnimationFrame(frameId);
			URL.revokeObjectURL(url);
			setVideoUrl(null);
		};
	}, [file]);

	useEffect(() => {
		const video = videoRef.current;
		if (!video) return;

		const handleLoadedMetadata = () => {
			if (
				video.duration &&
				!isNaN(video.duration) &&
				isFinite(video.duration)
			) {
				setVideoDuration(video.duration);
			}
			if (video.videoWidth && video.videoHeight) {
				setVideoResolution({
					width: video.videoWidth,
					height: video.videoHeight,
				});
			}
		};

		video.addEventListener("loadedmetadata", handleLoadedMetadata);
		return () => {
			video.removeEventListener("loadedmetadata", handleLoadedMetadata);
		};
	}, [videoUrl]);

	const formatDuration = (seconds: number) => {
		const mins = Math.floor(seconds / 60);
		const secs = Math.floor(seconds % 60);
		return `${mins}:${secs.toString().padStart(2, "0")}`;
	};

	const formatFileSize = (bytes: number) => {
		if (bytes < 1024 * 1024) {
			return `${Math.round(bytes / 1024)} KB`;
		}
		return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
	};

	const gcd = (a: number, b: number): number => {
		return b === 0 ? a : gcd(b, a % b);
	};

	const bitrate = videoDuration
		? Math.round((file.size * 8) / videoDuration / 1000)
		: null;

	const aspectRatio = videoResolution
		? `${videoResolution.width / gcd(videoResolution.width, videoResolution.height)}:${videoResolution.height / gcd(videoResolution.width, videoResolution.height)}`
		: null;

	const lastModified = new Date(file.lastModified).toLocaleDateString(
		Intl.DateTimeFormat().resolvedOptions().locale,
		{
			year: "numeric",
			month: "short",
			day: "numeric",
			hour: "2-digit",
			minute: "2-digit",
		},
	);

	return (
		<Card className="bg-background h-full w-full rounded-lg shadow-md md:w-96 shrink-0">
			<CardHeader>
				<CardTitle className="text-lg font-medium">
					Video Information
				</CardTitle>
				<CardDescription className="text-sm">
					Information about the uploaded video file.
				</CardDescription>
			</CardHeader>
			<CardContent className="flex h-full flex-col gap-3">
				<div className="bg-muted aspect-video w-full overflow-hidden rounded-md">
					{videoUrl && (
						<video
							ref={videoRef}
							src={videoUrl}
							className="h-full w-full"
							preload="metadata"
							controls
							muted
							autoPlay
							playsInline
						/>
					)}
				</div>
				<div className="flex-1 space-y-3 pr-1">
					<div className="flex min-w-0 flex-1 items-center gap-2">
						<span className="text-foreground truncate text-sm font-medium">
							{file.name}
						</span>
					</div>

					<div className="grid grid-cols-2 gap-2 text-sm">
						<div className="flex items-center gap-2">
							<div className="flex w-4 items-center justify-center">
								<LuFile className="text-muted-foreground h-4 w-4" />
							</div>
							<span className="text-muted-foreground">Size:</span>
							<span className="text-foreground truncate font-medium">
								{formatFileSize(file.size)}
							</span>
						</div>
						<div className="col-span-2 flex items-center gap-2">
							<div className="flex w-4 items-center justify-center">
								<LuCalendar className="text-muted-foreground h-4 w-4" />
							</div>
							<span className="text-muted-foreground">Date:</span>
							<span className="text-foreground truncate font-medium">
								{lastModified}
							</span>
						</div>
						{videoDuration && (
							<div className="flex items-center gap-2">
								<div className="flex w-4 items-center justify-center">
									<LuClock className="text-muted-foreground h-4 w-4" />
								</div>
								<span className="text-muted-foreground">
									Duration:
								</span>
								<span className="text-foreground truncate font-medium">
									{formatDuration(videoDuration)}
								</span>
							</div>
						)}
						{videoResolution && (
							<div className="col-span-2 flex items-center gap-2">
								<div className="flex w-4 items-center justify-center">
									<LuGrid3X3 className="text-muted-foreground h-4 w-4" />
								</div>
								<span className="text-muted-foreground">
									Resolution:
								</span>
								<span className="text-foreground truncate font-medium">
									{videoResolution.width} ×{" "}
									{videoResolution.height}
								</span>
							</div>
						)}
						{aspectRatio && (
							<div className="col-span-2 flex items-center gap-2">
								<div className="flex w-4 items-center justify-center">
									<LuProportions className="text-muted-foreground h-4 w-4" />
								</div>
								<span className="text-muted-foreground">
									Format:
								</span>
								<span className="text-foreground truncate font-medium">
									{aspectRatio}
								</span>
							</div>
						)}
						{file.type && (
							<div className="col-span-2 flex items-center gap-2">
								<div className="flex w-4 items-center justify-center">
									<LuFileType className="text-muted-foreground h-4 w-4" />
								</div>
								<span className="text-muted-foreground">
									Type:
								</span>
								<span className="text-foreground truncate font-medium">
									{file.type}
								</span>
							</div>
						)}
						{bitrate && (
							<div className="col-span-2 flex items-center gap-2">
								<div className="flex w-4 items-center justify-center">
									<LuSignal className="text-muted-foreground h-4 w-4" />
								</div>
								<span className="text-muted-foreground">
									Bitrate:
								</span>
								<span className="text-foreground truncate font-medium">
									{bitrate > 1000
										? `${(bitrate / 1000).toFixed(1)} Mbps`
										: `${bitrate} kbps`}
								</span>
							</div>
						)}
					</div>
				</div>
			</CardContent>
		</Card>
	);
}
