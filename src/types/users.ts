import { Clip } from "@prisma/client";
import { UserWithoutPassword } from "./next-auth";

export type UserWithClips = UserWithoutPassword & {
	clips: Clip[];
	_count: {
		clips: number;
	};
};
