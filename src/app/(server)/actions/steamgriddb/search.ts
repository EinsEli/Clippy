"use server";

import SGDB, { SGDBGame } from "steamgriddb";

const sgdb = new SGDB({
	key: process.env.STEAMGRIDDB_API_KEY,
	baseURL: "https://www.steamgriddb.com/api/v2",
});

export async function steamgriddbSearch(query: string): Promise<SGDBGame[]> {
	return await sgdb.searchGame(query);
}
