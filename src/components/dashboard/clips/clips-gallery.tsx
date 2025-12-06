import { getAllClipsForLoggedInUser } from "@/app/(server)/actions/clips/get-all";
import { columns } from "@/components/clips/table/columns";
import { DataTable } from "@/components/clips/table/data-table";
import Link from "next/link";
import { LuVideo } from "react-icons/lu";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "../ui/empty";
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
