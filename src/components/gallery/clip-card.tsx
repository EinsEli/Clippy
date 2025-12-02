"use client";

import { removeClip } from "@/app/(server)/actions/clips/remove";
import { ClipWithGame } from "@/types/clips";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { LuTrash } from "react-icons/lu";
import { Button } from "../ui/button";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "../ui/item";
import { Separator } from "../ui/separator";

export function ClipCard({ clip }: { clip: ClipWithGame }) {
	const router = useRouter();

	function handleRemoveClip() {
		removeClip(clip.id);
		router.refresh();
	}

	return (
		<Item variant="outline">
			<ItemMedia>
				<div className="relative aspect-4/3 h-10 rounded-md overflow-hidden">
					<Image
						src={clip.rawUrl}
						alt={clip.title}
						fill
						className="object-cover"
					/>
				</div>
				<Separator orientation="vertical" className="h-full w-3" />
				<div className="relative aspect-2/3 h-10 rounded-md overflow-hidden">
					<Image
						src={clip.game.thumbnailUrl!}
						alt={clip.game.name}
						fill
						className="object-cover rounded-md"
					/>
				</div>
			</ItemMedia>
			<ItemContent>
				<ItemTitle>{clip.title}</ItemTitle>
				<ItemDescription>
					{clip.game.name} |{" "}
					{new Date(clip.createdAt).toLocaleDateString()}
				</ItemDescription>
			</ItemContent>
			<ItemActions>
				<Button
					size="icon-sm"
					variant="destructive"
					aria-label="Remove clip"
					onClick={handleRemoveClip}
				>
					<LuTrash />
				</Button>
			</ItemActions>
		</Item>
	);
}
