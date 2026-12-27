import { z } from "zod";

export const MAX_FILE_SIZE_MB = 512;
export const ACCEPTED_VIDEO_TYPES = [
	"video/mp4",
	"video/quicktime",
	"video/avi",
];

const FILE_NAME_SCHEMA = z.string().min(1).max(255);
const GAME_NAME_SCHEMA = z.string().trim().min(1).max(255);

export const INITIATE_UPLOAD_SCHEMA = z.object({
	fileName: FILE_NAME_SCHEMA,
	fileSize: z
		.number()
		.int()
		.positive()
		.max(MAX_FILE_SIZE_MB * 1024 * 1024),
	mimeType: z.enum(ACCEPTED_VIDEO_TYPES),
	gameName: GAME_NAME_SCHEMA,
});

export const FINALIZE_UPLOAD_SCHEMA = z.object({
	fileName: FILE_NAME_SCHEMA,
	gameFolderId: z.string().regex(/^[\w-]+$/),
	title: z.string().trim().min(1).max(255),
	game: z.object({
		id: z.number().int().positive(),
		name: GAME_NAME_SCHEMA,
		thumbnailUrl: z
			.url({ protocol: /^https$/, hostname: /(^|\.)steamgriddb\.com$/ })
			.nullable(),
	}),
});
