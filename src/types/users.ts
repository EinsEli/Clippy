import { Clip, User } from "@prisma/client";

export type UserWithClips = User & {
	clips: Clip[];
	_count: {
		clips: number;
	};
};
