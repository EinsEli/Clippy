import { Game } from "@prisma/client";

export type GameWithoutClips = Omit<Game, "clips" | "createdAt" | "updatedAt">;
