import { getAllClipsForLoggedInUser } from "@/app/(server)/actions/clips/get-all";
import { columns } from "@/components/dashboard/clips/table/columns";
import { DataTable } from "@/components/dashboard/clips/table/data-table";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "@/components/ui/empty";
import Link from "next/link";
import { LuVideo } from "react-icons/lu";
import { AnimatedGalleryCard } from "./animated-gallery-card";

export default async function ClipsGallery() {
	const clips = await getAllClipsForLoggedInUser();

	return (
		<AnimatedGalleryCard>
			{clips.length === 0 && (
				<Empty>
					<EmptyMedia variant="icon">
						<LuVideo />
					</EmptyMedia>
					<EmptyHeader>
						<EmptyTitle>No clips found</EmptyTitle>
						<EmptyDescription>
							You don&apos;t have any clips yet.
							<br />
							<Link
								href="/dashboard/upload"
								className="text-primary"
							>
								Upload a clip
							</Link>
						</EmptyDescription>
					</EmptyHeader>
				</Empty>
			)}
			{clips.length > 0 && <DataTable columns={columns} data={clips} />}
		</AnimatedGalleryCard>
	);
}
