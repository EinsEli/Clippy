"use server";

import SGDB from "steamgriddb";

const sgdb = new SGDB({
	key: process.env.STEAMGRIDDB_API_KEY,
	baseURL: "https://www.steamgriddb.com/api/v2",
});

export interface GameSearchResult {
	id: number;
	name: string;
	thumbnailUrl: string | null;
}

export async function steamgriddbSearchWithThumbnails(
	query: string,
): Promise<GameSearchResult[]> {
	if (!query.trim()) {
		return [];
	}

	const games = await sgdb.searchGame(query);

	const results = await Promise.all(
		games.slice(0, 10).map(async (game) => {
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
