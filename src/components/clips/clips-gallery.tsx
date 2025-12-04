import { getAllClips } from "@/app/(server)/actions/clips/get-all";
import { columns } from "@/components/clips/table/columns";
import { DataTable } from "@/components/clips/table/data-table";
import Link from "next/link";
import { LuVideo } from "react-icons/lu";
import { Card } from "../ui/card";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "../ui/empty";

export default async function ClipsGallery() {
	const clips = await getAllClips();

	return (
		<Card className="h-full w-full bg-background p-0">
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
		</Card>
	);
}
