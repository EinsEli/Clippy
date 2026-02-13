"use client";

import {
	isUploadingAtom,
	selectedFileAtom,
	uploadProgressAtom,
	uploadResultAtom,
} from "@/atoms/upload";
import { Button } from "@/components/ui/button";
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { ClipWithGame } from "@/types/clips";
import { GameWithoutClips } from "@/types/games";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAtom, useSetAtom } from "jotai";
import { Loader2 } from "lucide-react";
import { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { LuUpload } from "react-icons/lu";
import { z } from "zod";
import { GameSearch } from "./game-search";
import { HelpInfo } from "./help-info";

const MAX_FILE_SIZE_MB = 512;
const ACCEPTED_VIDEO_TYPES = ["video/mp4", "video/quicktime", "video/avi"];

const clipUploadFormSchema = z.object({
	title: z.string().min(1, "Please enter a title."),
	game: z.custom<GameWithoutClips>((val) => !!val, "Please select a game."),
	file: z
		.custom<File>((file) => file instanceof File, {
			message: "Invalid file",
		})
		.refine(
			(file) => file.size <= MAX_FILE_SIZE_MB * 1024 * 1024,
			`Max file size is ${MAX_FILE_SIZE_MB}MB`,
		)
		.refine(
			(file) => ACCEPTED_VIDEO_TYPES.includes(file.type),
			`Only ${ACCEPTED_VIDEO_TYPES.map((type) => type.split("/")[1]).join(", ")} formats are supported.`,
		),
});
type ClipUploadFormValues = z.infer<typeof clipUploadFormSchema>;

interface InitiateUploadResponse {
	uploadUrl: string;
	gameFolderId: string;
	error?: string;
}

/**
 * Erstellt einen Dateinamen im Stil: YYYY-MM-DD_HH-MM-TITLE.EXT
 */
function generateFileName(title: string, originalFileName: string): string {
	const now = new Date();
	const year = now.getFullYear();
	const month = String(now.getMonth() + 1).padStart(2, "0");
	const day = String(now.getDate()).padStart(2, "0");
	const hours = String(now.getHours()).padStart(2, "0");
	const minutes = String(now.getMinutes()).padStart(2, "0");

	const dateStr = `${year}-${month}-${day}_${hours}-${minutes}`;

	const extension = originalFileName.split(".").pop() || "mp4";

	const sanitizedTitle = title
		.trim()
		.replace(/\s+/g, "_")
		.replace(/[^a-zA-Z0-9_\-äöüÄÖÜß]/g, "");

	return `${dateStr}_${sanitizedTitle}.${extension}`;
}

/**
 * Uploads a file directly to Google Drive using a resumable upload session.
 * This bypasses Vercel's 4.5MB body limit by uploading directly from the client.
 *
 * Note: Due to CORS restrictions, we can't read the response from Google Drive,
 * but the upload still succeeds. We'll find the file by name in the finalize step.
 */
async function uploadDirectToGoogleDrive(
	file: File,
	fileName: string,
	gameName: string,
	onProgress?: (progress: number) => void,
): Promise<{ gameFolderId: string }> {
	// Step 1: Initiate the upload session
	const initiateResponse = await fetch("/api/upload/initiate", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({
			fileName: fileName,
			fileSize: file.size,
			mimeType: file.type,
			gameName: gameName,
		}),
	});

	if (!initiateResponse.ok) {
		const error = await initiateResponse.json();
		throw new Error(error.error || "Failed to initiate upload");
	}

	const { uploadUrl, gameFolderId }: InitiateUploadResponse =
		await initiateResponse.json();

	// Step 2: Upload directly to Google Drive using XMLHttpRequest for progress tracking
	// Note: Due to CORS, we can't read the response, but the upload will succeed
	return new Promise((resolve, reject) => {
		const xhr = new XMLHttpRequest();

		xhr.upload.addEventListener("progress", (event) => {
			if (event.lengthComputable && onProgress) {
				const progress = Math.round((event.loaded / event.total) * 100);
				onProgress(progress);
			}
		});

		xhr.addEventListener("load", () => {
			// Even with CORS blocking the response, status 200 means success
			// We resolve with the gameFolderId so we can find the file later
			resolve({ gameFolderId });
		});

		xhr.addEventListener("error", () => {
			// CORS error also triggers this, but the upload might have succeeded
			// We'll optimistically resolve and let the finalize step verify
			resolve({ gameFolderId });
		});

		xhr.addEventListener("abort", () => {
			reject(new Error("Upload aborted"));
		});

		xhr.open("PUT", uploadUrl);
		xhr.setRequestHeader("Content-Type", file.type);
		xhr.send(file);
	});
}

export function UploadForm() {
	const [selectedFile, setSelectedFile] = useAtom(selectedFileAtom);
	const [isUploading, setIsUploading] = useAtom(isUploadingAtom);
	const [uploadProgress, setUploadProgress] = useAtom(uploadProgressAtom);
	const setUploadResult = useSetAtom(uploadResultAtom);
	const fileInputRef = useRef<HTMLInputElement>(null);

	const form = useForm<ClipUploadFormValues>({
		resolver: zodResolver(clipUploadFormSchema),
		defaultValues: {
			title: "",
		},
	});

	// Sync atom state with form state
	useEffect(() => {
		if (selectedFile) {
			form.setValue("file", selectedFile, { shouldValidate: true });
		}
	}, [selectedFile, form]);

	const onSubmit = async (data: ClipUploadFormValues) => {
		setIsUploading(true);
		setUploadProgress(0);

		// Generate filename with date prefix: DATUM_ClipTitle.extension
		const fileName = generateFileName(data.title, data.file.name);

		try {
			// Step 1: Upload directly to Google Drive (bypasses Vercel's 4.5MB limit)
			const { gameFolderId } = await uploadDirectToGoogleDrive(
				data.file,
				fileName,
				data.game.name,
				(progress) => setUploadProgress(progress),
			);

			// Small delay to ensure Google Drive has indexed the file
			await new Promise((resolve) => setTimeout(resolve, 1000));

			// Step 2: Finalize the upload (find file, set permissions, create DB entry)
			const finalizeResponse = await fetch("/api/upload/finalize", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					fileName: fileName,
					gameFolderId,
					title: data.title,
					game: data.game,
				}),
			});

			if (!finalizeResponse.ok) {
				const error = await finalizeResponse.json();
				throw new Error(error.error || "Failed to finalize upload");
			}

			const clip: ClipWithGame = await finalizeResponse.json();

			// Reset form after successful upload
			form.reset();
			setSelectedFile(undefined);
			setUploadResult(clip);
		} catch (error) {
			console.error("Upload error:", error);
		} finally {
			setIsUploading(false);
			setUploadProgress(0);
		}
	};

	const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) return;
		form.setValue("title", file.name.split(".")[0]);
		setSelectedFile(file);
		e.target.value = "";
	};

	const handleCancel = () => {
		form.reset();
		setSelectedFile(undefined);
	};

	const handleDrop = (e: React.DragEvent) => {
		e.preventDefault();
		setSelectedFile(e.dataTransfer.files[0]);
	};

	return (
		<Form {...form}>
			<form
				onSubmit={form.handleSubmit(onSubmit)}
				className="flex h-full flex-col"
			>
				<div className="flex h-full flex-col gap-4 px-6 pb-4">
					{/* Title */}
					<FormField
						control={form.control}
						name="title"
						render={({ field }) => (
							<FormItem>
								<FormLabel>Title</FormLabel>
								<FormControl>
									<Input
										{...field}
										placeholder="Enter a title"
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
					{/* Game Search */}
					<FormField
						control={form.control}
						name="game"
						render={({ field }) => (
							<FormItem>
								<FormLabel>Game</FormLabel>
								<FormControl>
									<GameSearch
										value={field.value}
										onChange={(game) => {
											field.onChange(game);
											form.trigger("game");
										}}
										placeholder="Search for a game..."
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
					{/* File Input */}
					<FormField
						control={form.control}
						name="file"
						render={() => (
							<FormItem className="flex h-full flex-col">
								<FormControl className="h-full">
									<div
										className={cn(
											"border-border flex cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed p-8 text-center",
											form.formState.errors.file &&
												"border-destructive",
										)}
										onClick={() =>
											fileInputRef.current?.click()
										}
										onDragOver={(e) => e.preventDefault()}
										onDrop={handleDrop}
									>
										<div className="bg-muted mb-2 rounded-full p-3">
											<LuUpload className="text-muted-foreground h-5 w-5" />
										</div>
										<p className="text-foreground text-sm font-medium">
											Upload a clip
										</p>
										<p className="text-muted-foreground mt-1 text-sm">
											or,{" "}
											<label
												htmlFor="fileUpload"
												className="text-primary hover:text-primary/90 cursor-pointer font-medium"
												onClick={(e) =>
													e.stopPropagation()
												}
											>
												click to browse
											</label>{" "}
											({MAX_FILE_SIZE_MB}MB max per file)
										</p>
										<input
											type="file"
											id="fileUpload"
											ref={fileInputRef}
											multiple={false}
											className="hidden"
											accept={ACCEPTED_VIDEO_TYPES.join(
												",",
											)}
											onChange={handleFileChange}
										/>
									</div>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
				</div>
				<div className="border-border bg-muted flex flex-col gap-3 rounded-b-lg border-t px-6 py-3">
					{/* Upload Progress */}
					{isUploading && (
						<div className="flex flex-col gap-1.5">
							<div className="flex items-center justify-between text-sm">
								<span className="text-muted-foreground">
									Uploading...
								</span>
								<span className="text-foreground font-medium">
									{uploadProgress}%
								</span>
							</div>
							<Progress value={uploadProgress} className="h-2" />
						</div>
					)}
					<div className="flex items-center justify-between">
						<div className="flex-1">
							<HelpInfo />
						</div>
						<div className="flex gap-2">
							<Button
								disabled={!selectedFile || isUploading}
								type="button"
								variant="outline"
								className="h-9 px-4 text-sm font-medium"
								onClick={handleCancel}
							>
								Cancel
							</Button>
							<Button
								disabled={
									!form.formState.isValid || isUploading
								}
								type="submit"
								className="h-9 px-4 text-sm font-medium"
							>
								{isUploading ? (
									<>
										<Loader2 className="mr-2 size-4 animate-spin" />
										Uploading...
									</>
								) : (
									"Upload"
								)}
							</Button>
						</div>
					</div>
				</div>
			</form>
		</Form>
	);
}
