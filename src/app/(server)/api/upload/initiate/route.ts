import { auth } from "@/auth";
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

/**
 * Finds an existing folder by name or creates a new one.
 */
async function findOrCreateFolder(
	drive: ReturnType<typeof google.drive>,
	folderName: string,
	parentId?: string,
): Promise<string> {
	let query = `name='${folderName}' and mimeType='application/vnd.google-apps.folder' and trashed=false`;

	if (parentId) {
		query += ` and '${parentId}' in parents`;
	}

	const searchResponse = await drive.files.list({
		q: query,
		fields: "files(id, name)",
		spaces: "drive",
	});

	if (searchResponse.data.files && searchResponse.data.files.length > 0) {
		return searchResponse.data.files[0].id!;
	}

	const folderMetadata: {
		name: string;
		mimeType: string;
		parents?: string[];
	} = {
		name: folderName,
		mimeType: "application/vnd.google-apps.folder",
	};

	if (parentId) {
		folderMetadata.parents = [parentId];
	}

	const createResponse = await drive.files.create({
		requestBody: folderMetadata,
		fields: "id",
	});

	if (!createResponse.data.id) {
		throw new Error(`Failed to create folder: ${folderName}`);
	}

	return createResponse.data.id;
}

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

		// Get authenticated Google client
		const oauth2Client = await getGoogleAuthClient();
		const drive = google.drive({ version: "v3", auth: oauth2Client });

		// Find or create folder structure: Clips/{gameName}
		const clipsFolderId = await findOrCreateFolder(drive, "Clips");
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
