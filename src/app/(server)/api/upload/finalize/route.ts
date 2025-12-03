import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { ClipWithGame } from "@/types/clips";
import { google } from "googleapis";
import { NextResponse } from "next/server";

/**
 * Gets the Google OAuth2 client with a valid access token using system credentials.
 */
async function getGoogleAuthClient() {
	const systemRefreshToken = process.env.GOOGLE_REFRESH_TOKEN;

	if (!systemRefreshToken) {
		throw new Error(
			"GOOGLE_REFRESH_TOKEN is not set in environment variables.",
		);
	}

	const oauth2Client = new google.auth.OAuth2(
		process.env.GOOGLE_CLIENT_ID,
		process.env.GOOGLE_CLIENT_SECRET,
	);

	oauth2Client.setCredentials({
		refresh_token: systemRefreshToken,
	});

	try {
		await oauth2Client.getAccessToken();
		return oauth2Client;
	} catch (error) {
		console.error("Failed to refresh system Google access token:", error);
		throw new Error(
			"Failed to authenticate with system Google Drive account.",
		);
	}
}

export interface FinalizeUploadRequest {
	fileName: string;
	gameFolderId: string;
	title: string;
	game: {
		id: number;
		name: string;
		thumbnailUrl: string | null;
	};
}

/**
 * POST /api/upload/finalize
 * After the client has uploaded the file directly to Google Drive,
 * this endpoint finds the file, sets permissions and creates the database entry.
 */
export async function POST(request: Request) {
	try {
		const session = await auth();

		if (!session?.user) {
			return NextResponse.json(
				{ error: "Unauthorized" },
				{ status: 401 },
			);
		}

		const body: FinalizeUploadRequest = await request.json();
		const { fileName, gameFolderId, title, game } = body;

		if (!fileName || !gameFolderId || !title || !game) {
			return NextResponse.json(
				{ error: "Missing required fields" },
				{ status: 400 },
			);
		}

		// Get authenticated Google client
		const oauth2Client = await getGoogleAuthClient();
		const drive = google.drive({ version: "v3", auth: oauth2Client });

		// Find the uploaded file by name in the game folder
		// We search for the most recently created file with this name
		const searchResponse = await drive.files.list({
			q: `name='${fileName}' and '${gameFolderId}' in parents and trashed=false`,
			fields: "files(id, name, createdTime)",
			orderBy: "createdTime desc",
			pageSize: 1,
		});

		const uploadedFile = searchResponse.data.files?.[0];

		if (!uploadedFile?.id) {
			return NextResponse.json(
				{ error: "Uploaded file not found. Please try again." },
				{ status: 404 },
			);
		}

		const fileId = uploadedFile.id;

		// Make the file accessible via link (anyone with the link can view)
		await drive.permissions.create({
			fileId: fileId,
			requestBody: {
				role: "reader",
				type: "anyone",
			},
		});

		// Get the file info with sharing links
		const fileInfo = await drive.files.get({
			fileId: fileId,
			fields: "id, webViewLink, webContentLink",
		});

		const webViewLink = fileInfo.data.webViewLink;

		if (!webViewLink) {
			throw new Error("Failed to get file sharing link");
		}

		// Upsert the game
		const dbGame = await prisma.game.upsert({
			where: { id: game.id },
			update: {
				name: game.name,
				thumbnailUrl: game.thumbnailUrl,
			},
			create: {
				id: game.id,
				name: game.name,
				thumbnailUrl: game.thumbnailUrl,
			},
		});

		// Create the clip
		const clip = await prisma.clip.create({
			data: {
				title: title,
				gameId: dbGame.id,
				userId: session.user.id,
				url: webViewLink,
				rawUrl: `https://drive.usercontent.google.com/download?id=${fileId}`,
			},
		});

		const result: ClipWithGame = {
			...clip,
			game: dbGame,
		};

		return NextResponse.json(result);
	} catch (error) {
		console.error("Error finalizing upload:", error);
		return NextResponse.json(
			{ error: (error as Error).message || "Failed to finalize upload" },
			{ status: 500 },
		);
	}
}
