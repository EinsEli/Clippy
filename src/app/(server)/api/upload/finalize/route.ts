import { prisma } from "@/lib/db";
import { escapeDriveQueryValue, getDriveClient } from "@/lib/google-drive";
import { getSession } from "@/lib/session";
import { ClipWithGame } from "@/types/clips";
import { FINALIZE_UPLOAD_SCHEMA } from "@/types/upload";
import { NextResponse } from "next/server";

/**
 * POST /api/upload/finalize
 * After the client has uploaded the file directly to Google Drive,
 * this endpoint finds the file, sets permissions and creates the database entry.
 */
export async function POST(request: Request) {
	try {
		const session = await getSession();

		if (!session?.user) {
			return NextResponse.json(
				{ error: "Unauthorized" },
				{ status: 401 },
			);
		}

		const body = FINALIZE_UPLOAD_SCHEMA.safeParse(await request.json());

		if (!body.success) {
			return NextResponse.json(
				{ error: "Missing or invalid fields" },
				{ status: 400 },
			);
		}

		const { fileName, gameFolderId, title, game } = body.data;

		// Get authenticated Google client
		const drive = await getDriveClient();

		// Find the uploaded file by name in the game folder
		// We search for the most recently created file with this name
		const searchResponse = await drive.files.list({
			q: `name='${escapeDriveQueryValue(fileName)}' and '${gameFolderId}' in parents and trashed=false`,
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

		// Prevent users from claiming (and later deleting) files of existing clips
		const existingClip = await prisma.clip.findFirst({
			where: { driveFileId: fileId },
		});

		if (existingClip) {
			return NextResponse.json(
				{ error: "This file already belongs to a clip." },
				{ status: 409 },
			);
		}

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
				driveFileId: fileId,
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
