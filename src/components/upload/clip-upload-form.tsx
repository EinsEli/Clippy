"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { HelpCircle, Trash2, Upload } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const MAX_FILE_SIZE = 500 * 1024 * 1024; // 4MB
const ACCEPTED_IMAGE_TYPES = [
	"image/jpeg",
	"image/jpg",
	"image/png",
	"image/svg+xml",
];

const clipUploadFormSchema = z.object({
	game: z.string().min(1, "Please select a game."),
	files: z
		.array(
			z.custom<File>((file) => file instanceof File, {
				message: "Invalid file",
			}),
		)
		.min(1, "Please upload at least one image")
		.refine(
			(files) => files.every((file) => file.size <= MAX_FILE_SIZE),
			"Max file size is 500MB.",
		)
		.refine(
			(files) =>
				files.every((file) => ACCEPTED_IMAGE_TYPES.includes(file.type)),
			"Only .jpg, .jpeg, .png and .svg formats are supported.",
		),
});

type ClipUploadFormValues = z.infer<typeof clipUploadFormSchema>;

export default function ClipUploadForm() {
	const fileInputRef = useRef<HTMLInputElement>(null);
	const [fileProgresses, setFileProgresses] = useState<
		Record<string, number>
	>({});

	const form = useForm<ClipUploadFormValues>({
		resolver: zodResolver(clipUploadFormSchema),
		defaultValues: {
			game: "1",
			files: [],
		},
	});

	const uploadedFiles = form.watch("files");

	const handleFileSelect = (files: FileList | null) => {
		if (!files) return;

		const newFiles = Array.from(files);
		const currentFiles = form.getValues("files");
		const allFiles = [...currentFiles, ...newFiles];

		form.setValue("files", allFiles, { shouldValidate: true });

		// Simulate upload progress for each file
		newFiles.forEach((file) => {
			let progress = 0;
			const interval = setInterval(() => {
				progress += Math.random() * 10;
				if (progress >= 100) {
					progress = 100;
					clearInterval(interval);
				}
				setFileProgresses((prev) => ({
					...prev,
					[file.name]: Math.min(progress, 100),
				}));
			}, 300);
		});
	};

	const handleBoxClick = () => {
		fileInputRef.current?.click();
	};

	const handleDragOver = (e: React.DragEvent) => {
		e.preventDefault();
	};

	const handleDrop = (e: React.DragEvent) => {
		e.preventDefault();
		handleFileSelect(e.dataTransfer.files);
	};

	const removeFile = (filename: string) => {
		const currentFiles = form.getValues("files");
		const updatedFiles = currentFiles.filter(
			(file) => file.name !== filename,
		);
		form.setValue("files", updatedFiles, { shouldValidate: true });

		setFileProgresses((prev) => {
			const newProgresses = { ...prev };
			delete newProgresses[filename];
			return newProgresses;
		});
	};

	const onSubmit = (data: ClipUploadFormValues) => {
		console.log("Form submitted:", data);
		// Handle form submission here
		alert(
			`Clip uploaded with game: ${data.game} and ${data.files.length} file(s)`,
		);
	};

	const handleCancel = () => {
		form.reset();
		setFileProgresses({});
	};

	return (
		<Card className="bg-background w-full rounded-lg p-0 shadow-md">
			<CardContent className="p-0">
				<Form {...form}>
					<form onSubmit={form.handleSubmit(onSubmit)}>
						<div className="p-6 pb-4">
							<div className="flex items-start justify-between">
								<div>
									<h2 className="text-foreground text-lg font-medium">
										Upload a new clip
									</h2>
									<p className="text-muted-foreground mt-1 text-sm">
										Drag and drop files to upload a new
										clip.
									</p>
								</div>
							</div>
						</div>

						<div className="mt-2 px-6 pb-4">
							<FormField
								control={form.control}
								name="game"
								render={({ field }) => (
									<FormItem>
										<FormLabel>Game</FormLabel>
										<Select
											onValueChange={field.onChange}
											defaultValue={field.value}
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
															alt="League of Legends"
															width={20}
															height={20}
														/>
														<span className="truncate">
															League of Legends
														</span>
													</SelectItem>
													<SelectItem value="2">
														<Image
															className="size-5 rounded"
															src="https://link.einseli.me/logo-pride"
															alt="Valorant"
															width={20}
															height={20}
														/>
														<span className="truncate">
															Valorant
														</span>
													</SelectItem>
													<SelectItem value="3">
														<Image
															className="size-5 rounded"
															src="https://link.einseli.me/logo-pride"
															alt="Apex Legends"
															width={20}
															height={20}
														/>
														<span className="truncate">
															Apex Legends
														</span>
													</SelectItem>
												</SelectGroup>
											</SelectContent>
										</Select>
										<FormMessage />
									</FormItem>
								)}
							/>
						</div>

						<div className="px-6 pb-4">
							<FormField
								control={form.control}
								name="files"
								render={() => (
									<FormItem>
										<FormControl>
											<div
												className={cn(
													"border-border flex cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed p-8 text-center",
													form.formState.errors
														.files &&
														"border-destructive",
												)}
												onClick={handleBoxClick}
												onDragOver={handleDragOver}
												onDrop={handleDrop}
											>
												<div className="bg-muted mb-2 rounded-full p-3">
													<Upload className="text-muted-foreground h-5 w-5" />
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
													className="hidden"
													accept="image/*"
													multiple
													onChange={(e) =>
														handleFileSelect(
															e.target.files,
														)
													}
												/>
											</div>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						</div>

						<div
							className={cn(
								"space-y-3 px-6 pb-5",
								uploadedFiles.length > 0 ? "mt-4" : "",
							)}
						>
							{uploadedFiles.map((file, index) => {
								const imageUrl = URL.createObjectURL(file);

								return (
									<div
										className="border-border flex flex-col rounded-lg border p-2"
										key={file.name + index}
										onLoad={() => {
											return () =>
												URL.revokeObjectURL(imageUrl);
										}}
									>
										<div className="flex items-center gap-2">
											<div className="bg-muted row-span-2 flex h-14 w-18 items-center justify-center self-start overflow-hidden rounded-sm">
												<Image
													src={imageUrl}
													alt={file.name}
													className="h-full w-full object-cover"
													width={64}
													height={64}
												/>
											</div>

											<div className="flex-1 pr-1">
												<div className="flex items-center justify-between">
													<div className="flex items-center gap-2">
														<span className="text-foreground max-w-[250px] truncate text-sm">
															{file.name}
														</span>
														<span className="text-muted-foreground text-sm whitespace-nowrap">
															{Math.round(
																file.size /
																	1024,
															)}{" "}
															KB
														</span>
													</div>
													<Button
														type="button"
														variant="ghost"
														size="sm"
														className="h-8 w-8 bg-transparent! hover:text-red-500"
														onClick={() =>
															removeFile(
																file.name,
															)
														}
													>
														<Trash2 className="h-4 w-4" />
													</Button>
												</div>

												<div className="flex items-center gap-2">
													<div className="bg-muted h-2 flex-1 overflow-hidden rounded-full">
														<div
															className="bg-primary h-full"
															style={{
																width: `${fileProgresses[file.name] || 0}%`,
															}}
														></div>
													</div>
													<span className="text-muted-foreground text-xs whitespace-nowrap">
														{Math.round(
															fileProgresses[
																file.name
															] || 0,
														)}
														%
													</span>
												</div>
											</div>
										</div>
									</div>
								);
							})}
						</div>

						<div className="border-border bg-muted flex items-center justify-between rounded-b-lg border-t px-6 py-3">
							<TooltipProvider delayDuration={0}>
								<Tooltip>
									<TooltipTrigger asChild>
										<Button
											type="button"
											variant="ghost"
											size="sm"
											className="text-muted-foreground hover:text-foreground flex items-center"
										>
											<HelpCircle className="mr-1 h-4 w-4" />
											Need help?
										</Button>
									</TooltipTrigger>
									<TooltipContent className="bg-background text-foreground border py-3">
										<div className="space-y-1">
											<p className="text-[13px] font-medium">
												Need assistance?
											</p>
											<p className="text-muted-foreground dark:text-muted-background max-w-[200px] text-xs">
												Upload clips by dragging and
												dropping files or using the file
												browser. Supported formats: JPG,
												PNG, SVG. Maximum file size:
												500MB.
											</p>
										</div>
									</TooltipContent>
								</Tooltip>
							</TooltipProvider>

							<div className="flex gap-2">
								<Button
									type="button"
									variant="outline"
									className="h-9 px-4 text-sm font-medium"
									onClick={handleCancel}
								>
									Cancel
								</Button>
								<Button
									type="submit"
									className="h-9 px-4 text-sm font-medium"
								>
									Continue
								</Button>
							</div>
						</div>
					</form>
				</Form>
			</CardContent>
		</Card>
	);
}
