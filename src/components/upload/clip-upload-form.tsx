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
import { UploadedFileInfo } from "./uploaded-file-info";

export default function ClipUploadForm() {
	const [selectedFile, setSelectedFile] = useState<File | null>(null);
	const [fileProgress, setFileProgress] = useState<number>(0);

	const handleFileSelect = (file: File | null) => {
		if (!file) return;

		setSelectedFile(file);

		// Simulate upload progress for each file
		let progress = 0;
		const interval = setInterval(() => {
			progress += Math.random() * 10;
			if (progress >= 100) {
				progress = 100;
				clearInterval(interval);
			}
			setFileProgress(Math.min(progress, 100));
		}, 100);
	};

	const onSubmit = (data: ClipUploadFormValues) => {
		console.log("Form submitted:", data);
	};

	const handleCancel = () => {
		setSelectedFile(null);
		setFileProgress(0);
	};

	return (
		<div className="flex h-full w-full md:flex-row flex-col gap-6">
			<Card className="bg-background flex h-full w-full flex-col rounded-lg p-0 pt-6">
				<CardHeader>
					<CardTitle className="text-lg font-medium">
						Upload a new clip
					</CardTitle>
					<CardDescription className="text-sm">
						Drag and drop a file to upload a new clip.
					</CardDescription>
				</CardHeader>
				<CardContent className="flex h-full flex-col p-0">
					<UploadForm
						selectedFile={selectedFile}
						onSelectedFileChange={handleFileSelect}
						onCancel={handleCancel}
						onSubmit={onSubmit}
					/>
				</CardContent>
			</Card>

			{selectedFile && (
				<UploadedFileInfo
					file={selectedFile}
					fileProgress={fileProgress}
				/>
			)}
		</div>
	);
}
