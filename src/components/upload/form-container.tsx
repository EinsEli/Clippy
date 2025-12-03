"use client";

import { selectedFileAtom, uploadResultAtom } from "@/atoms/upload";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { useAtomValue } from "jotai";
import { Completed } from "./completed";
import { UploadForm } from "./upload-form";
import { UploadedFileInfo } from "./uploaded-file-info";

export default function ClipFormContainer() {
	const selectedFile = useAtomValue(selectedFileAtom);
	const uploadResult = useAtomValue(uploadResultAtom);

	return (
		<div className="flex h-full w-full flex-col gap-6 md:flex-row">
			{!uploadResult && (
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
						<UploadForm />
					</CardContent>
				</Card>
			)}
			{selectedFile && <UploadedFileInfo file={selectedFile} />}
			{uploadResult && <Completed clip={uploadResult} />}
		</div>
	);
}
