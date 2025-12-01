"use server";

import SGDB, { SGDBImage } from "steamgriddb";

const sgdb = new SGDB({
	key: process.env.STEAMGRIDDB_API_KEY,
	baseURL: "https://www.steamgriddb.com/api/v2",
});

export async function steamgriddbGetGrid(id: number): Promise<SGDBImage[]> {
	return sgdb.getGrids({ id, type: "game" });
}
