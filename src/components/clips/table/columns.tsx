"use client";

import { ClipWithStatus } from "@/types/clips";
import { ColumnDef } from "@tanstack/react-table";
import Image from "next/image";
import { ClipActions } from "./clip-actions";
import { ClipPreview } from "./clip-preview";
import ClipStatus from "./clip-status";

export const columns: ColumnDef<ClipWithStatus>[] = [
	{
		id: "preview",
		header: "Preview",
		size: 60,
		enableSorting: false,
		cell: ({ row }) => {
			const clip = row.original;
			return <ClipPreview clip={clip} />;
		},
	},
	{
		accessorKey: "status",
		id: "status",
		header: "Status",
		size: 100,
		cell: ({ row }) => {
			const clip = row.original;
			return <ClipStatus status={clip.status} />;
		},
	},
	{
		accessorKey: "title",
		header: "Title",
		size: 256,
		cell: ({ row }) => {
			return (
				<div className="font-medium max-w-[200px] truncate">
					{row.getValue("title")}
				</div>
			);
		},
	},
	{
		id: "game",
		accessorFn: (row) => row.game.name,
		header: "Game",
		cell: ({ row }) => {
			const clip = row.original;
			return (
				<div className="flex items-center gap-2">
					{clip.game.thumbnailUrl && (
						<div className="relative h-8 w-6 overflow-hidden rounded">
							<Image
								src={clip.game.thumbnailUrl}
								alt={clip.game.name}
								fill
								className="object-cover"
							/>
						</div>
					)}
					<span className="max-w-[150px] truncate">
						{clip.game.name}
					</span>
				</div>
			);
		},
	},
	{
		accessorKey: "createdAt",
		header: "Clip date",
		size: 100,
		cell: ({ row }) => {
			const date = new Date(row.getValue("createdAt"));
			return (
				<div className="text-muted-foreground whitespace-nowrap">
					{date.toLocaleDateString("de-DE", {
						day: "2-digit",
						month: "2-digit",
						year: "numeric",
						hour: "2-digit",
						minute: "2-digit",
					})}
				</div>
			);
		},
	},
	{
		id: "actions",
		header: "",
		size: 50,
		enableSorting: false,
		cell: ({ row }) => {
			const clip = row.original;
			return (
				<div className="flex justify-end">
					<ClipActions clip={clip} />
				</div>
			);
		},
	},
];
