"use client";

import { DataTable } from "@/components/shared/data-table";
import { ColumnDef } from "@tanstack/react-table";

interface UsersTableProps<TData extends { id: string }, TValue> {
	columns: ColumnDef<TData, TValue>[];
	data: TData[];
}

export function UsersTable<TData extends { id: string }, TValue>({
	columns,
	data,
}: UsersTableProps<TData, TValue>) {
	return (
		<DataTable
			columns={columns}
			data={data}
			searchColumn="email"
			searchPlaceholder="Search by email..."
			emptyMessage="No users found."
		/>
	);
}
