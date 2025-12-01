"use client";

import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Trash2 } from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import { ScrollArea } from "../ui/scroll-area";

interface UploadedFilesProps {
	files: File[];
	fileProgresses: Record<string, number>;
	onRemoveFile: (filename: string) => void;
}

export function UploadedFiles({
	files,
	fileProgresses,
	onRemoveFile,
}: UploadedFilesProps) {
	if (files.length === 0) return null;

	return (
		<Card className="bg-background h-full w-[420px] rounded-lg shadow-md">
			<CardHeader>
				<CardTitle className="text-lg font-medium">
					Uploaded Files
				</CardTitle>
				<CardDescription className="text-sm">
					These are the files that you have uploaded.
				</CardDescription>
			</CardHeader>
			<CardContent className="h-full px-6 pb-6">
				<ScrollArea className="h-full overflow-y-auto pb-8">
					<div className="flex flex-col gap-2 pb-6">
						{files.map((file, index) => {
							const imageUrl = URL.createObjectURL(file);

							return (
								<div
									key={file.name + index}
									className="border-border flex flex-col rounded-lg border p-2"
								>
									<div className="flex items-center gap-2">
										<div className="bg-muted relative row-span-2 flex aspect-video h-14 w-18 items-center justify-center self-start overflow-hidden rounded-sm">
											<Image
												src={imageUrl}
												alt={file.name}
												className="h-full w-full object-cover"
												fill
											/>
										</div>

										<div className="flex-1 pr-1">
											<div className="flex items-center justify-between">
												<div className="flex items-center gap-2">
													<span className="text-foreground max-w-[150px] truncate text-sm">
														{file.name}
													</span>
													<span className="text-muted-foreground text-sm whitespace-nowrap">
														{Math.round(
															file.size / 1024,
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
														onRemoveFile(file.name)
													}
												>
													<Trash2 className="h-4 w-4" />
												</Button>
											</div>

											<div className="flex items-center gap-2">
												<div className="bg-muted h-2 flex-1 overflow-hidden rounded-full">
													<motion.div
														className="bg-primary h-full"
														initial={{
															width: "0%",
														}}
														animate={{
															width: `${fileProgresses[file.name] || 0}%`,
														}}
														transition={{
															duration: 0.3,
														}}
													/>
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
				</ScrollArea>
			</CardContent>
		</Card>
	);
}
