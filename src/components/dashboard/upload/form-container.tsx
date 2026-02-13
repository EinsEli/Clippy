"use client";

import { selectedFileAtom, uploadResultAtom } from "@/atoms/upload";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { useAtomValue, useSetAtom } from "jotai";
import { AnimatePresence, cubicBezier, motion } from "motion/react";
import { useEffect } from "react";
import { Completed } from "./completed";
import { UploadForm } from "./upload-form";
import { UploadedFileInfo } from "./uploaded-file-info";

const MotionCard = motion.create(Card);

export default function ClipFormContainer() {
	const selectedFile = useAtomValue(selectedFileAtom);
	const uploadResult = useAtomValue(uploadResultAtom);
	const setSelectedFile = useSetAtom(selectedFileAtom);

	useEffect(() => {
		setSelectedFile(undefined);
	}, [setSelectedFile]);

	return (
		<motion.div
			className="flex h-full w-full flex-col gap-6 md:flex-row"
			layout
			transition={{ duration: 0.3, ease: "easeInOut" }}
		>
			<AnimatePresence mode="popLayout">
				{!uploadResult && (
					<MotionCard
						key="upload-form"
						className="bg-background flex h-full w-full flex-col p-0 pt-6 z-10"
						layout
						initial={{ opacity: 0, scale: 0.95 }}
						animate={{ opacity: 1, scale: 1 }}
						exit={{ opacity: 0, scale: 0.95 }}
						transition={{
							duration: 0.3,
							ease: cubicBezier(0.25, 1, 0.5, 1),
						}}
					>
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
					</MotionCard>
				)}
				{selectedFile && (
					<motion.div
						key="file-info"
						layout
						initial={{ opacity: 0, x: 20, scale: 0.95 }}
						animate={{ opacity: 1, x: 0, scale: 1 }}
						exit={{ opacity: 0, x: 20, scale: 0.95 }}
						transition={{
							duration: 0.3,
							ease: cubicBezier(0.25, 1, 0.5, 1),
						}}
						className="shrink-0"
					>
						<UploadedFileInfo file={selectedFile} />
					</motion.div>
				)}
				{uploadResult && (
					<motion.div
						key="completed"
						layout
						initial={{ opacity: 0, scale: 0.9 }}
						animate={{ opacity: 1, scale: 1 }}
						exit={{ opacity: 0, scale: 0.9 }}
						transition={{
							duration: 0.3,
							ease: cubicBezier(0.25, 1, 0.5, 1),
						}}
						className="w-full h-full"
					>
						<Completed clip={uploadResult} />
					</motion.div>
				)}
			</AnimatePresence>
		</motion.div>
	);
}
