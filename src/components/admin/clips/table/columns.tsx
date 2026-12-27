"use client";

import { ClipPreview } from "@/components/dashboard/clips/table/clip-preview";
import ClipStatus from "@/components/dashboard/clips/table/clip-status";
import { ClipWithGameAndUser, ClipWithStatus } from "@/types/clips";
import { ColumnDef } from "@tanstack/react-table";
import Image from "next/image";
import { ClipActions } from "./clip-actions";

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
		size: 300,
		cell: ({ row }) => {
			return (
				<div className="font-medium max-w-[250px] truncate">
					{row.getValue("title")}
				</div>
			);
		},
	},
	{
		id: "user",
		accessorFn: (row) => row.user.name || row.user.email,
		header: "User",
		size: 150,
		cell: ({ row }) => {
			const clip = row.original as ClipWithGameAndUser;
			return (
				<div className="flex items-center gap-2">
					{clip.user.image ? (
						<div className="relative h-6 w-6 overflow-hidden rounded-full">
							<Image
								src={clip.user.image}
								unoptimized
								alt={clip.user.name || "User"}
								fill
								className="object-cover"
							/>
						</div>
					) : (
						<div className="flex h-6 w-6 items-center justify-center rounded-full bg-muted text-xs font-medium">
							{(clip.user.name || clip.user.email).charAt(0)}
						</div>
					)}
					<span className="max-w-[100px] truncate text-sm text-muted-foreground">
						{clip.user.name || clip.user.email}
					</span>
				</div>
			);
		},
	},
	{
		id: "game",
		accessorFn: (row) => row.game.name,
		header: "Game",
		size: 350,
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
					<span className="truncate">{clip.game.name}</span>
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
