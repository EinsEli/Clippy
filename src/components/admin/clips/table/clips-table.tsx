"use client";

import { DataTable } from "@/components/shared/data-table";
import { ColumnDef } from "@tanstack/react-table";

interface ClipsTableProps<TData extends { id: string }, TValue> {
	columns: ColumnDef<TData, TValue>[];
	data: TData[];
}

export function ClipsTable<TData extends { id: string }, TValue>({
	columns,
	data,
}: ClipsTableProps<TData, TValue>) {
	return (
		<DataTable
			columns={columns}
			data={data}
			searchColumn="title"
			searchPlaceholder="Search by title..."
			emptyMessage="No clips found."
		/>
	);
}
