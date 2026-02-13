import { Badge } from "@/components/ui/badge";
import { ClipStatus as ClipStatusType } from "@/types/clips";
import { LuLoader, LuX } from "react-icons/lu";

interface ClipStatusProps {
	status: ClipStatusType;
}

export default function ClipStatus({ status }: ClipStatusProps) {
	if (status === "ready") {
		return (
			<Badge
				variant="outline"
				className="flex w-fit shrink-0 items-center justify-center gap-1 rounded-full border border-emerald-600/10 px-2 py-0.5 text-xs font-medium bg-emerald-600/10 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-400"
			>
				<span className="size-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
				Ready
			</Badge>
		);
	}

	if (status === "processing") {
		return (
			<Badge
				variant="outline"
				className="flex w-fit shrink-0 items-center justify-center gap-1 rounded-full border border-sky-600/10 px-2 py-0.5 text-xs font-medium bg-sky-600/10 text-sky-600 dark:bg-sky-400/10 dark:text-sky-400"
			>
				<LuLoader className="h-3 w-3 animate-spin" />
				Processing
			</Badge>
		);
	}

	return (
		<Badge
			variant="outline"
			className="flex w-fit shrink-0 items-center justify-center gap-1 rounded-full border border-red-600/10 px-2 py-0.5 text-xs font-medium bg-red-600/10 text-red-600 dark:bg-red-400/10 dark:text-red-400"
		>
			<LuX className="h-3 w-3" />
			Error
		</Badge>
	);
}
