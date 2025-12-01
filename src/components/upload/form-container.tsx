"use client";

import { uploadToGoogleDrive } from "@/app/(server)/actions/google-drive/upload";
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

export default function ClipFormContainer() {
	const [selectedFile, setSelectedFile] = useState<File | null>(null);
	const [isUploading, setIsUploading] = useState(false);

	const handleFileSelect = (file: File | null) => {
		if (!file) return;

		setSelectedFile(file);
	};

	const onSubmit = async (data: ClipUploadFormValues) => {
		setIsUploading(true);

		try {
			const result = await uploadToGoogleDrive(data);

			if (result.success) {
				console.log("Upload successful!");
				console.log("Direct Link:", result.directLink);
				console.log("View Link:", result.webViewLink);
			} else {
				console.error("Upload failed:", result.error);
			}
		} catch (error) {
			console.error("Upload error:", error);
		} finally {
			setIsUploading(false);
		}
	};

	const handleCancel = () => {
		setSelectedFile(null);
	};

	return (
		<div className="flex h-full w-full flex-col gap-6 md:flex-row">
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
						isUploading={isUploading}
					/>
				</CardContent>
			</Card>

			{selectedFile && <UploadedFileInfo file={selectedFile} />}
		</div>
	);
}
