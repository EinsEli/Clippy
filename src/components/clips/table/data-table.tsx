"use client";

import {
	ColumnDef,
	flexRender,
	getCoreRowModel,
	useReactTable,
} from "@tanstack/react-table";
import { AnimatePresence, motion } from "motion/react";

import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";

interface DataTableProps<TData extends { id: string }, TValue> {
	columns: ColumnDef<TData, TValue>[];
	data: TData[];
}

const MotionTableRow = motion.create(TableRow);

export function DataTable<TData extends { id: string }, TValue>({
	columns,
	data,
}: DataTableProps<TData, TValue>) {
	const table = useReactTable({
		data,
		columns,
		getCoreRowModel: getCoreRowModel(),
		getRowId: (row) => row.id,
	});

	return (
		<Table>
			<TableHeader>
				{table.getHeaderGroups().map((headerGroup) => (
					<TableRow key={headerGroup.id}>
						{headerGroup.headers.map((header) => {
							return (
								<TableHead
									key={header.id}
									className="px-4 py-3 text-left align-top"
									style={{
										width:
											header.getSize() !== 150
												? header.getSize()
												: undefined,
									}}
								>
									{header.isPlaceholder
										? null
										: flexRender(
												header.column.columnDef.header,
												header.getContext(),
											)}
								</TableHead>
							);
						})}
					</TableRow>
				))}
			</TableHeader>
			<TableBody>
				<AnimatePresence mode="popLayout">
					{table.getRowModel().rows?.length ? (
						table.getRowModel().rows.map((row) => (
							<MotionTableRow
								key={row.id}
								data-state={row.getIsSelected() && "selected"}
								layout
							>
								{row.getVisibleCells().map((cell) => (
									<TableCell
										key={cell.id}
										className="px-4 py-3 text-left align-center"
										style={{
											width:
												cell.column.getSize() !== 150
													? cell.column.getSize()
													: undefined,
										}}
									>
										{flexRender(
											cell.column.columnDef.cell,
											cell.getContext(),
										)}
									</TableCell>
								))}
							</MotionTableRow>
						))
					) : (
						<MotionTableRow
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							transition={{ duration: 0.3 }}
						>
							<TableCell
								colSpan={columns.length}
								className="h-24 px-6 py-4 text-center"
							>
								No clips yet.
							</TableCell>
						</MotionTableRow>
					)}
				</AnimatePresence>
			</TableBody>
		</Table>
	);
}
