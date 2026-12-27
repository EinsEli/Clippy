"use client";

import { Check, ChevronsUpDown, Gamepad2, Loader2 } from "lucide-react";
import Image from "next/image";

import { getRecentGames } from "@/app/(server)/actions/games/get-recent";
import { searchGames } from "@/app/(server)/actions/steamgriddb/search";
import { Button } from "@/components/ui/button";
import {
	Command,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
} from "@/components/ui/command";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { GameWithoutClips } from "@/types/games";
import { useEffect, useRef, useState } from "react";

export function GameSearch({
	value,
	onChange,
	placeholder = "Search for a game...",
}: {
	value: GameWithoutClips | undefined;
	onChange: (game: GameWithoutClips | undefined) => void;
	placeholder?: string;
}) {
	const [open, setOpen] = useState(false);
	const [search, setSearch] = useState("");
	const [searchResults, setSearchResults] = useState<GameWithoutClips[]>([]);
	const [isLoading, setIsLoading] = useState(false);
	const [isLoadingRecent, setIsLoadingRecent] = useState(true);
	const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
	const hasValue = value?.id !== undefined;
	const [recentGames, setRecentGames] = useState<GameWithoutClips[]>([]);

	// Filter recent games based on search query
	const filteredRecentGames = search.trim()
		? recentGames.filter((game) =>
				game.name.toLowerCase().includes(search.toLowerCase()),
			)
		: recentGames;

	// Merge results without duplicates (filtered recent games first, then search results)
	const results = search.trim()
		? [
				...filteredRecentGames,
				...searchResults.filter(
					(searchGame) =>
						!filteredRecentGames.some(
							(recentGame) => recentGame.id === searchGame.id,
						),
				),
			]
		: recentGames;

	useEffect(() => {
		getRecentGames()
			.then((games) => {
				setRecentGames(games);
			})
			.catch((error) => {
				console.error("Error loading recent games:", error);
			})
			.finally(() => {
				setIsLoadingRecent(false);
			});
	}, []);

	// Debounced search
	useEffect(() => {
		if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);

		debounceTimerRef.current = setTimeout(async () => {
			try {
				const games = await searchGames(search);
				setSearchResults(games);
			} catch (error) {
				console.error("Error searching games:", error);
				setSearchResults([]);
			} finally {
				setIsLoading(false);
			}
		}, 400);

		return () => {
			if (debounceTimerRef.current)
				clearTimeout(debounceTimerRef.current);
		};
	}, [search]);

	const handleSearchChange = (value: string) => {
		setSearch(value);
		setIsLoading(true);
	};

	const handleSelect = (game: GameWithoutClips) => {
		console.log("Selecting game:", game);
		onChange(game.id === value?.id ? undefined : game);
		setOpen(false);
	};

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger asChild>
				<Button
					variant="outline"
					role="combobox"
					aria-expanded={open}
					className="w-full justify-between ps-2"
				>
					{hasValue ? (
						<div className="flex items-center gap-2 truncate">
							{value.thumbnailUrl ? (
								<Image
									src={value.thumbnailUrl}
									alt={value.name}
									width={20}
									height={30}
									className="h-6 w-4 rounded object-cover"
								/>
							) : (
								<div className="bg-muted flex h-6 w-4 items-center justify-center rounded">
									<Gamepad2 className="text-muted-foreground size-3" />
								</div>
							)}
							<span className="truncate">{value.name}</span>
						</div>
					) : (
						<span className="text-muted-foreground">
							Select game...
						</span>
					)}
					<ChevronsUpDown className="ml-auto size-4 shrink-0 opacity-50" />
				</Button>
			</PopoverTrigger>
			<PopoverContent className="w-(--radix-popover-trigger-width) p-0">
				<Command shouldFilter={false}>
					<CommandInput
						placeholder={placeholder}
						value={search}
						onValueChange={handleSearchChange}
						className="h-10"
					/>
					<CommandList>
						{isLoading || isLoadingRecent ? (
							<div className="flex items-center justify-center py-6">
								<Loader2 className="text-muted-foreground size-5 animate-spin" />
							</div>
						) : results.length > 0 ? (
							<>
								{filteredRecentGames.length > 0 && (
									<CommandGroup heading="Recent">
										{filteredRecentGames.map((game) => (
											<CommandItem
												key={game.id}
												value={game.id.toString()}
												onSelect={() =>
													handleSelect(game)
												}
												className="flex cursor-pointer items-center gap-3 px-2 py-2"
											>
												{game.thumbnailUrl ? (
													<Image
														src={game.thumbnailUrl}
														alt={game.name}
														width={40}
														height={60}
														className="h-12 w-8 rounded object-cover"
													/>
												) : (
													<div className="bg-muted flex h-12 w-8 items-center justify-center rounded">
														<Gamepad2 className="text-muted-foreground size-4" />
													</div>
												)}
												<span className="flex-1 truncate">
													{game.name}
												</span>
												<Check
													className={cn(
														"ml-auto size-4",
														value?.id === game.id
															? "opacity-100"
															: "opacity-0",
													)}
												/>
											</CommandItem>
										))}
									</CommandGroup>
								)}
								{search.trim() &&
									searchResults.filter(
										(searchGame) =>
											!filteredRecentGames.some(
												(recentGame) =>
													recentGame.id ===
													searchGame.id,
											),
									).length > 0 && (
										<CommandGroup heading="Search Results">
											{searchResults
												.filter(
													(searchGame) =>
														!filteredRecentGames.some(
															(recentGame) =>
																recentGame.id ===
																searchGame.id,
														),
												)
												.map((game) => (
													<CommandItem
														key={game.id}
														value={game.id.toString()}
														onSelect={() =>
															handleSelect(game)
														}
														className="flex cursor-pointer items-center gap-3 px-2 py-2"
													>
														{game.thumbnailUrl ? (
															<Image
																src={
																	game.thumbnailUrl
																}
																alt={game.name}
																width={40}
																height={60}
																className="h-12 w-8 rounded object-cover"
															/>
														) : (
															<div className="bg-muted flex h-12 w-8 items-center justify-center rounded">
																<Gamepad2 className="text-muted-foreground size-4" />
															</div>
														)}
														<span className="flex-1 truncate">
															{game.name}
														</span>
														<Check
															className={cn(
																"ml-auto size-4",
																value?.id ===
																	game.id
																	? "opacity-100"
																	: "opacity-0",
															)}
														/>
													</CommandItem>
												))}
										</CommandGroup>
									)}
							</>
						) : search.trim() ? (
							<CommandEmpty>No games found.</CommandEmpty>
						) : (
							<div className="text-muted-foreground py-6 text-center text-sm">
								{recentGames.length === 0
									? "Start typing to search..."
									: "No recent games yet. Start typing to search..."}
							</div>
						)}
					</CommandList>
				</Command>
			</PopoverContent>
		</Popover>
	);
}
