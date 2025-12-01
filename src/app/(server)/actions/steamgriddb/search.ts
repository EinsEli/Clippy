"use server";

import { Game } from "@prisma/client";
import SGDB from "steamgriddb";

const sgdb = new SGDB({
	key: process.env.STEAMGRIDDB_API_KEY,
	baseURL: "https://www.steamgriddb.com/api/v2",
});

export type GameSearchResult = Omit<Game, "clips" | "createdAt" | "updatedAt">;

export async function searchGames(query: string): Promise<GameSearchResult[]> {
	// If no query, return empty array
	if (!query.trim()) {
		return [];
	}

	// Search for games
	const games = await sgdb.searchGame(query);

	// Get thumbnails for each game
	const results = await Promise.all(
		games.map(async (game) => {
			try {
				const grids = await sgdb.getGrids({
					id: game.id,
					type: "game",
				});
				const thumbnail = grids[0]?.thumb;
				return {
					id: game.id,
					name: game.name,
					thumbnailUrl: thumbnail ? thumbnail.toString() : null,
				};
			} catch {
				return {
					id: game.id,
					name: game.name,
					thumbnailUrl: null,
				};
			}
		}),
	);

	return results;
}
