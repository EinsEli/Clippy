import { getAllClips } from "@/app/(server)/actions/clips/get-all";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "../ui/card";
import { ClipCard } from "./clip-card";

export default async function ClipsGallery() {
	const clips = await getAllClips();

	return (
		<Card className="bg-background flex h-full w-full flex-col rounded-lg p-0 pt-6">
			<CardHeader>
				<CardTitle className="text-lg font-medium">
					Your clips
				</CardTitle>
				<CardDescription className="text-sm">
					All your clips are listed here.
				</CardDescription>
			</CardHeader>
			<CardContent className="flex h-full flex-col overflow-y-auto">
				<div className="flex flex-col gap-4">
					{clips.map((clip) => (
						<ClipCard key={clip.id} clip={clip} />
					))}
				</div>
			</CardContent>
		</Card>
	);
}
