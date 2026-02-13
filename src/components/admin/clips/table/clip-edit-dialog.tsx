"use client";

import { editClip } from "@/app/(server)/actions/admin/clips/edit";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { ClipWithGameAndUser } from "@/types/clips";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { LuLoader } from "react-icons/lu";
import { toast } from "sonner";
import { z } from "zod";

const editClipSchema = z.object({
	title: z.string().min(1, "Title is required").max(100, "Title is too long"),
});

type EditClipFormData = z.infer<typeof editClipSchema>;

interface ClipEditDialogProps {
	clip: ClipWithGameAndUser;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

export function ClipEditDialog({
	clip,
	open,
	onOpenChange,
}: ClipEditDialogProps) {
	const router = useRouter();
	const [isSubmitting, setIsSubmitting] = useState(false);

	const form = useForm<EditClipFormData>({
		resolver: zodResolver(editClipSchema),
		defaultValues: {
			title: clip.title,
		},
	});

	useEffect(() => {
		if (open) {
			form.reset({ title: clip.title });
		}
	}, [open, clip.title, form]);

	const onSubmit = async (data: EditClipFormData) => {
		if (isSubmitting) return;

		setIsSubmitting(true);
		try {
			await editClip(clip.id, { title: data.title });
			toast.success("Clip updated successfully");
			router.refresh();
			onOpenChange(false);
		} catch (error) {
			console.error("Failed to update clip:", error);
			toast.error("Failed to update clip: " + (error as Error).message);
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Edit clip</DialogTitle>
					<DialogDescription>
						Edit the details of this clip.
					</DialogDescription>
				</DialogHeader>
				<Form {...form}>
					<form
						onSubmit={form.handleSubmit(onSubmit)}
						className="space-y-4"
					>
						<FormField
							control={form.control}
							name="title"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Title</FormLabel>
									<FormControl>
										<Input
											placeholder="Clip title"
											{...field}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						<DialogFooter>
							<Button
								type="button"
								variant="outline"
								onClick={() => onOpenChange(false)}
								disabled={isSubmitting}
							>
								Cancel
							</Button>
							<Button type="submit" disabled={isSubmitting}>
								{isSubmitting ? (
									<>
										<LuLoader className="mr-2 h-4 w-4 animate-spin" />
										Saving...
									</>
								) : (
									"Save changes"
								)}
							</Button>
						</DialogFooter>
					</form>
				</Form>
			</DialogContent>
		</Dialog>
	);
}
