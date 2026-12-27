"use client";

import { UserActions } from "@/components/admin/users/table/user-actions";
import { Badge } from "@/components/ui/badge";
import { UserWithClips } from "@/types/users";
import { ColumnDef } from "@tanstack/react-table";
import Image from "next/image";

export const columns: ColumnDef<UserWithClips>[] = [
	{
		id: "avatar",
		header: "",
		size: 50,
		enableSorting: false,
		cell: ({ row }) => {
			const user = row.original;
			return (
				<div className="flex items-center justify-center">
					{user.image ? (
						<div className="relative h-8 w-8 overflow-hidden rounded-full">
							<Image
								src={user.image}
								unoptimized
								alt={user.name || "User"}
								fill
								className="object-cover"
							/>
						</div>
					) : (
						<div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-sm font-medium">
							{user.name?.charAt(0) || user.email.charAt(0)}
						</div>
					)}
				</div>
			);
		},
	},
	{
		accessorKey: "name",
		header: "Name",
		size: 150,
		cell: ({ row }) => {
			return (
				<div className="font-medium max-w-[150px] truncate">
					{row.getValue("name") || "-"}
				</div>
			);
		},
	},
	{
		accessorKey: "email",
		header: "Email",
		size: 200,
		cell: ({ row }) => {
			return (
				<div className="max-w-[200px] truncate text-muted-foreground">
					{row.getValue("email")}
				</div>
			);
		},
	},
	{
		accessorKey: "role",
		header: "Role",
		size: 100,
		cell: ({ row }) => {
			const role = row.getValue("role") as string;
			return (
				<Badge
					variant={role === "ADMIN" ? "destructive" : "default"}
					className="capitalize"
				>
					{role.toLowerCase()}
				</Badge>
			);
		},
	},
	{
		id: "clips",
		accessorFn: (row) => row._count.clips,
		header: "Clips",
		size: 80,
		cell: ({ row }) => {
			const count = row.original._count.clips;
			return (
				<div className="text-center text-muted-foreground">{count}</div>
			);
		},
	},
	{
		accessorKey: "createdAt",
		header: "Created",
		size: 120,
		cell: ({ row }) => {
			const date = new Date(row.getValue("createdAt"));
			return (
				<div className="text-muted-foreground whitespace-nowrap">
					{date.toLocaleDateString("de-DE", {
						day: "2-digit",
						month: "2-digit",
						year: "numeric",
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
			const user = row.original;
			return (
				<div className="flex justify-end">
					<UserActions user={user} />
				</div>
			);
		},
	},
];
