"use client";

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
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { LuUpload } from "react-icons/lu";
import { z } from "zod";
import { Input } from "../ui/input";
import { EMPTY_GAME, GameSearch } from "./game-search";
import { ClipHelpInfo } from "./help-info";

const MAX_FILE_SIZE = 500 * 1024 * 1024; // 500MB
const ACCEPTED_VIDEO_TYPES = ["video/mp4", "video/mov", "video/avi"];

const gameSchema = z.object({
	id: z.number(),
	name: z.string(),
	thumbnailUrl: z.string().nullable(),
});

const clipUploadFormSchema = z.object({
	game: gameSchema.refine((game) => game.id > 0, "Please select a game."),
	title: z.string().min(1, "Please enter a title."),
	file: z
		.custom<File>((file) => file instanceof File, {
			message: "Invalid file",
		})
		.refine((file) => file.size <= MAX_FILE_SIZE, "Max file size is 500MB.")
		.refine(
			(file) => ACCEPTED_VIDEO_TYPES.includes(file.type),
			`Only ${ACCEPTED_VIDEO_TYPES.map((type) => type.split("/")[1]).join(", ")} formats are supported.`,
		),
});

export type ClipUploadFormValues = z.infer<typeof clipUploadFormSchema>;

export function UploadForm({
	onSelectedFileChange,
	onCancel,
	onSubmit,
	selectedFile,
	isUploading = false,
}: {
	selectedFile: File | null;
	onSelectedFileChange: (file: File | null) => void;
	onCancel: () => void;
	onSubmit: (data: ClipUploadFormValues) => void;
	isUploading?: boolean;
}) {
	const fileInputRef = useRef<HTMLInputElement>(null);

	const form = useForm<ClipUploadFormValues>({
		resolver: zodResolver(clipUploadFormSchema),
		defaultValues: {
			game: EMPTY_GAME,
			title: "",
			file: undefined,
		},
	});

	// Sync external selectedFile state with form state
	useEffect(() => {
		if (selectedFile) {
			form.setValue("file", selectedFile, { shouldValidate: true });
		}
	}, [selectedFile, form]);

	const handleBoxClick = () => {
		fileInputRef.current?.click();
	};

	const handleDragOver = (e: React.DragEvent) => {
		e.preventDefault();
	};

	const handleDrop = (e: React.DragEvent) => {
		e.preventDefault();
		onSelectedFileChange(e.dataTransfer.files[0]);
	};

	const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (!e.target.files?.[0]) return;
		form.setValue("title", e.target.files?.[0]?.name.split(".")[0] || "");
		onSelectedFileChange(e.target.files?.[0] || null);
		e.target.value = "";
	};

	const handleCancel = () => {
		form.reset();
		onCancel();
	};

	return (
		<Form {...form}>
			<form
				onSubmit={form.handleSubmit(onSubmit)}
				className="flex h-full flex-col"
			>
				<div className="flex h-full flex-col gap-4 px-6 pb-4">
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
					<FormField
						control={form.control}
						name="game"
						render={({ field }) => (
							<FormItem>
								<FormLabel>Game</FormLabel>
								<FormControl>
									<GameSearch
										value={field.value ?? EMPTY_GAME}
										onChange={field.onChange}
										placeholder="Search for a game..."
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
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
										onClick={handleBoxClick}
										onDragOver={handleDragOver}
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
											(500MB max per file)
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
						<ClipHelpInfo />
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
