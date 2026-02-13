import { Clip, Game, User } from "@prisma/client";

export type ClipStatus = "ready" | "processing" | "error";

export type ClipWithGame = Clip & {
	game: Game;
};

export type ClipWithGameAndUser = ClipWithGame & {
	user: Omit<User, "password">;
};

export type ClipWithStatus = ClipWithGameAndUser & {
	status: ClipStatus;
};
