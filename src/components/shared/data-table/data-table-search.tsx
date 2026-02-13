"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table } from "@tanstack/react-table";
import { LuSearch, LuX } from "react-icons/lu";

interface DataTableSearchProps<TData> {
	table: Table<TData>;
	column: string;
	placeholder?: string;
}

export function DataTableSearch<TData>({
	table,
	column,
	placeholder = "Search...",
}: DataTableSearchProps<TData>) {
	const filterValue =
		(table.getColumn(column)?.getFilterValue() as string) ?? "";

	return (
		<div className="relative flex-1 max-w-sm">
			<LuSearch className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
			<Input
				placeholder={placeholder}
				value={filterValue}
				onChange={(e) =>
					table.getColumn(column)?.setFilterValue(e.target.value)
				}
				className="pl-9 pr-9"
			/>
			{filterValue && (
				<Button
					variant="ghost"
					size="icon"
					className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2"
					onClick={() => table.getColumn(column)?.setFilterValue("")}
				>
					<LuX className="h-4 w-4" />
				</Button>
			)}
		</div>
	);
}
