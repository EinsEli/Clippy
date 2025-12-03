"use client";

import { uploadClip } from "@/app/(server)/actions/clips/add-new";
import {
	isUploadingAtom,
	selectedFileAtom,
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
import { cn } from "@/lib/utils";
import { GameWithoutClips } from "@/types/games";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAtom, useSetAtom } from "jotai";
import { Loader2 } from "lucide-react";
import { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { LuUpload } from "react-icons/lu";
import { z } from "zod";
import { Input } from "../ui/input";
import { GameSearch } from "./game-search";
import { HelpInfo } from "./help-info";

const MAX_FILE_SIZE_MB = 512;
const ACCEPTED_VIDEO_TYPES = ["video/mp4", "video/mov", "video/avi"];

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

export function UploadForm() {
	const [selectedFile, setSelectedFile] = useAtom(selectedFileAtom);
	const [isUploading, setIsUploading] = useAtom(isUploadingAtom);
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

		// Create FormData for file upload
		const formData = new FormData();
		formData.append("file", data.file);
		formData.append("gameName", data.game.name);

		uploadClip(formData, {
			title: data.title,
			game: data.game,
		})
			.then((clip) => {
				console.log(clip);
				// Reset form after successful upload
				form.reset();
				setSelectedFile(undefined);
				setUploadResult(clip);
			})
			.catch((error) => {
				console.error(error);
			})
			.finally(() => {
				setIsUploading(false);
			});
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
				<div className="border-border bg-muted flex items-center justify-between rounded-b-lg border-t px-6 py-3">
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
							disabled={!form.formState.isValid || isUploading}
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
			</form>
		</Form>
	);
}
