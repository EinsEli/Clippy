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
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { LuUpload } from "react-icons/lu";
import { z } from "zod";
import { Input } from "../ui/input";
import { ClipHelpInfo } from "./help-info";

const MAX_FILE_SIZE = 500 * 1024 * 1024; // 500MB
const ACCEPTED_IMAGE_TYPES = ["video/mp4", "video/mov", "video/avi"];

const clipUploadFormSchema = z.object({
	game: z.string().min(1, "Please select a game."),
	title: z.string().min(1, "Please enter a title."),
	file: z
		.custom<File>((file) => file instanceof File, {
			message: "Invalid file",
		})
		.refine((file) => file.size <= MAX_FILE_SIZE, "Max file size is 500MB.")
		.refine(
			(file) => ACCEPTED_IMAGE_TYPES.includes(file.type),
			`Only ${ACCEPTED_IMAGE_TYPES.map((type) => type.split("/")[1]).join(", ")} formats are supported.`,
		),
});

export type ClipUploadFormValues = z.infer<typeof clipUploadFormSchema>;

export function UploadForm({
	onSelectedFileChange,
	onCancel,
	onSubmit,
	selectedFile,
}: {
	selectedFile: File | null;
	onSelectedFileChange: (file: File | null) => void;
	onCancel: () => void;
	onSubmit: (data: ClipUploadFormValues) => void;
}) {
	const fileInputRef = useRef<HTMLInputElement>(null);

	const form = useForm<ClipUploadFormValues>({
		resolver: zodResolver(clipUploadFormSchema),
		defaultValues: {
			game: "",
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
		form.reset({
			game: "",
			title: "",
			file: undefined,
		});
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
								<Select
									{...field}
									onValueChange={field.onChange}
								>
									<FormControl>
										<SelectTrigger className="w-full ps-2">
											<SelectValue placeholder="Select game" />
										</SelectTrigger>
									</FormControl>
									<SelectContent>
										<SelectGroup>
											<SelectItem value="1">
												<Image
													className="size-5 rounded"
													src="https://link.einseli.me/logo-pride"
													alt="R.E.P.O."
													width={20}
													height={20}
												/>
												<span className="truncate">
													R.E.P.O.
												</span>
											</SelectItem>
										</SelectGroup>
									</SelectContent>
								</Select>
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
											accept={ACCEPTED_IMAGE_TYPES.join(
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
							disabled={!selectedFile}
							type="button"
							variant="outline"
							className="h-9 px-4 text-sm font-medium"
							onClick={handleCancel}
						>
							Cancel
						</Button>
						<Button
							disabled={!form.formState.isValid}
							type="submit"
							className="h-9 px-4 text-sm font-medium"
						>
							Continue
						</Button>
					</div>
				</div>
			</form>
		</Form>
	);
}
