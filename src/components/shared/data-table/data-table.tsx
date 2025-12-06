"use client";

import {
	ColumnDef,
	ColumnFiltersState,
	flexRender,
	getCoreRowModel,
	getFilteredRowModel,
	getSortedRowModel,
	SortingState,
	useReactTable,
} from "@tanstack/react-table";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { LuArrowDown, LuArrowUp, LuArrowUpDown } from "react-icons/lu";

import { Button } from "@/components/ui/button";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { DataTableSearch } from "./data-table-search";

interface DataTableProps<TData extends { id: string }, TValue> {
	columns: ColumnDef<TData, TValue>[];
	data: TData[];
	searchColumn?: string;
	searchPlaceholder?: string;
	emptyMessage?: string;
}

const MotionTableRow = motion.create(TableRow);

export function DataTable<TData extends { id: string }, TValue>({
	columns,
	data,
	searchColumn = "title",
	searchPlaceholder = "Search...",
	emptyMessage = "No results found.",
}: DataTableProps<TData, TValue>) {
	const [sorting, setSorting] = useState<SortingState>([]);
	const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

	const table = useReactTable({
		data,
		columns,
		getCoreRowModel: getCoreRowModel(),
		getSortedRowModel: getSortedRowModel(),
		getFilteredRowModel: getFilteredRowModel(),
		onSortingChange: setSorting,
		onColumnFiltersChange: setColumnFilters,
		state: {
			sorting,
			columnFilters,
		},
		getRowId: (row) => row.id,
	});

	return (
		<div className="flex h-full flex-col">
			<div className="flex items-center gap-2 border-b px-4 py-3">
				<DataTableSearch
					table={table}
					column={searchColumn}
					placeholder={searchPlaceholder}
				/>
			</div>
			<Table>
				<TableHeader>
					{table.getHeaderGroups().map((headerGroup) => (
						<TableRow key={headerGroup.id}>
							{headerGroup.headers.map((header) => {
								const canSort = header.column.getCanSort();
								const sorted = header.column.getIsSorted();

								return (
									<TableHead
										key={header.id}
										className="px-4 py-3 text-left align-center"
										style={{
											width:
												header.getSize() !== 150
													? header.getSize()
													: undefined,
										}}
									>
										{header.isPlaceholder ? null : canSort ? (
											<Button
												variant="ghost"
												size="sm"
												className={cn(
													"-ml-3 h-8 gap-1",
													sorted && "text-foreground",
												)}
												onClick={() =>
													header.column.toggleSorting(
														sorted === "asc",
													)
												}
											>
												{flexRender(
													header.column.columnDef
														.header,
													header.getContext(),
												)}
												{sorted === "asc" ? (
													<LuArrowUp className="h-4 w-4" />
												) : sorted === "desc" ? (
													<LuArrowDown className="h-4 w-4" />
												) : (
													<LuArrowUpDown className="h-4 w-4 text-muted-foreground" />
												)}
											</Button>
										) : (
											flexRender(
												header.column.columnDef.header,
												header.getContext(),
											)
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
									data-state={
										row.getIsSelected() && "selected"
									}
									layout
								>
									{row.getVisibleCells().map((cell) => (
										<TableCell
											key={cell.id}
											className="px-4 py-3 text-left align-center"
											style={{
												width:
													cell.column.getSize() !==
													150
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
									{emptyMessage}
								</TableCell>
							</MotionTableRow>
						)}
					</AnimatePresence>
				</TableBody>
			</Table>
		</div>
	);
}
