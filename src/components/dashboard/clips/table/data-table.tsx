"use client";

import { DataTable as SharedDataTable } from "@/components/shared/data-table";
import { ColumnDef } from "@tanstack/react-table";

interface DataTableProps<TData extends { id: string }, TValue> {
	columns: ColumnDef<TData, TValue>[];
	data: TData[];
}

export function DataTable<TData extends { id: string }, TValue>({
	columns,
	data,
}: DataTableProps<TData, TValue>) {
	return (
		<SharedDataTable
			columns={columns}
			data={data}
			searchColumn="title"
			searchPlaceholder="Search by title..."
			emptyMessage="No clips yet."
		/>
	);
}
