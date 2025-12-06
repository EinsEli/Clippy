import { getAllClips } from "@/app/(server)/actions/admin/clips/get-all";
import { ClipsTable } from "@/components/admin/clips/table/clips-table";
import { columns } from "@/components/admin/clips/table/columns";
import { InfoCard } from "@/components/admin/info-card";
import { AnimatedCard } from "@/components/ui/animated-card";
import { ClipWithStatus } from "@/types/clips";
import { LuClapperboard } from "react-icons/lu";

function getClipStatus(clip: {
	driveFileId: string | null;
}): "ready" | "processing" | "error" {
	if (clip.driveFileId) return "ready";
	return "processing";
}

export default async function ClipsPageContent() {
	const clips = await getAllClips();

	const clipsWithStatus: ClipWithStatus[] = clips.map((clip) => ({
		...clip,
		status: getClipStatus(clip),
	}));

	// Calculate statistics
	const totalClips = clips.length;
	const uniqueUsers = new Set(clips.map((clip) => clip.userId)).size;
	const uniqueGames = new Set(clips.map((clip) => clip.gameId)).size;

	return (
		<div className="flex flex-col gap-6 h-full">
			<div className="flex items-center gap-3">
				<div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 backdrop-blur-sm">
					<LuClapperboard className="h-5 w-5 text-primary" />
				</div>
				<div>
					<h1 className="text-2xl font-bold">Clips</h1>
					<p className="text-sm text-muted-foreground">
						Manage all uploaded clips across users
					</p>
				</div>
			</div>

			<div className="grid gap-4 md:grid-cols-3">
				<InfoCard title="Total Clips" value={totalClips} />
				<InfoCard title="Games Covered" value={uniqueGames} />
				<InfoCard title="Uploading Users" value={uniqueUsers} />
			</div>

			<AnimatedCard>
				<ClipsTable columns={columns} data={clipsWithStatus} />
			</AnimatedCard>
		</div>
	);
}
