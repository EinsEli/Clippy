import { auth } from "@/auth";
import {
	findOrCreateFolder,
	getDriveClient,
	getSystemDriveClient,
} from "@/lib/google-drive";
import { NextResponse } from "next/server";

export interface InitiateUploadRequest {
	fileName: string;
	fileSize: number;
	mimeType: string;
	gameName: string;
}

export interface InitiateUploadResponse {
	uploadUrl: string;
	gameFolderId: string;
}

/**
 * POST /api/upload/initiate
 * Creates a resumable upload session with Google Drive.
 * The client can then upload directly to the returned URL.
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

		const body: InitiateUploadRequest = await request.json();
		const { fileName, fileSize, mimeType, gameName } = body;

		if (!fileName || !fileSize || !mimeType || !gameName) {
			return NextResponse.json(
				{ error: "Missing required fields" },
				{ status: 400 },
			);
		}

		// Get authenticated Google clients
		const oauth2Client = await getSystemDriveClient();
		const drive = await getDriveClient();

		// Find or create folder structure: Clips/{gameName}
		const clipsFolderId = await findOrCreateFolder(
			drive,
			process.env.CLIPPY_FOLDER_NAME || "Clips",
		);
		const gameFolderId = await findOrCreateFolder(
			drive,
			gameName,
			clipsFolderId,
		);

		// Get fresh access token for the resumable upload
		const tokenResponse = await oauth2Client.getAccessToken();
		const accessToken = tokenResponse.token;

		if (!accessToken) {
			throw new Error("Failed to get access token");
		}

		// Create resumable upload session
		// This returns a URL that the client can upload to directly
		const initiateResponse = await fetch(
			"https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable",
			{
				method: "POST",
				headers: {
					Authorization: `Bearer ${accessToken}`,
					"Content-Type": "application/json",
					"X-Upload-Content-Type": mimeType,
					"X-Upload-Content-Length": fileSize.toString(),
				},
				body: JSON.stringify({
					name: fileName,
					mimeType: mimeType,
					parents: [gameFolderId],
				}),
			},
		);

		if (!initiateResponse.ok) {
			const errorText = await initiateResponse.text();
			console.error("Failed to initiate upload:", errorText);
			throw new Error("Failed to initiate upload session");
		}

		// The resumable upload URL is in the Location header
		const uploadUrl = initiateResponse.headers.get("Location");

		if (!uploadUrl) {
			throw new Error("No upload URL returned from Google Drive");
		}

		return NextResponse.json({
			uploadUrl,
			gameFolderId,
		} satisfies InitiateUploadResponse);
	} catch (error) {
		console.error("Error initiating upload:", error);
		return NextResponse.json(
			{ error: (error as Error).message || "Failed to initiate upload" },
			{ status: 500 },
		);
	}
}
