"use client";

import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { useState } from "react";
import type { ClipUploadFormValues } from "./upload-form";
import { UploadForm } from "./upload-form";
import { UploadedFiles } from "./uploaded-files";

export default function ClipUploadForm() {
	const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
	const [fileProgresses, setFileProgresses] = useState<
		Record<string, number>
	>({});

	const handleFileSelect = (files: FileList | null) => {
		if (!files) return;

		const newFiles = Array.from(files);
		const allFiles = [...uploadedFiles, ...newFiles];

		setUploadedFiles(allFiles);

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
			}, 100);
		});
	};

	const removeFile = (filename: string) => {
		const updatedFiles = uploadedFiles.filter(
			(file) => file.name !== filename,
		);
		setUploadedFiles(updatedFiles);

		setFileProgresses((prev) => {
			const newProgresses = { ...prev };
			delete newProgresses[filename];
			return newProgresses;
		});
	};

	const onSubmit = (data: ClipUploadFormValues) => {
		console.log("Form submitted:", data);
	};

	const handleCancel = () => {
		setUploadedFiles([]);
		setFileProgresses({});
	};

	return (
		<div className="flex h-full w-full flex-row gap-6">
			<Card className="bg-background flex h-full w-full flex-col rounded-lg p-0 pt-6">
				<CardHeader>
					<CardTitle className="text-lg font-medium">
						Upload a new clip
					</CardTitle>
					<CardDescription className="text-sm">
						Drag and drop files to upload a new clip.
					</CardDescription>
				</CardHeader>
				<CardContent className="flex h-full flex-col p-0">
					<UploadForm
						uploadedFiles={uploadedFiles}
						onFileSelect={handleFileSelect}
						onCancel={handleCancel}
						onSubmit={onSubmit}
					/>
				</CardContent>
			</Card>

			<UploadedFiles
				files={uploadedFiles}
				fileProgresses={fileProgresses}
				onRemoveFile={removeFile}
			/>
		</div>
	);
}
