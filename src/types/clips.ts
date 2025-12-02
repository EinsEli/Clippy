import { Clip, Game } from "@prisma/client";

export type ClipWithGame = Clip & {
	game: Game;
};
