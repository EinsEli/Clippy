"use client";

import { Button } from "@/components/ui/button";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@/components/ui/tooltip";
import { HelpCircle } from "lucide-react";

export function ClipHelpInfo() {
	return (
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
				<TooltipContent>
					<div className="flex flex-col gap-1 p-2">
						<p className="text-md font-medium">Need assistance?</p>
						<p className="text-muted max-w-[200px] text-xs">
							Upload a clip by dragging and dropping a file or
							using the file browser. Supported formats:{" "}
							<b>MP4, MOV, AVI</b>. Maximum file size:{" "}
							<b>500MB</b>.
						</p>
					</div>
				</TooltipContent>
			</Tooltip>
		</TooltipProvider>
	);
}
