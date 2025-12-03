"use server";

import { auth } from "@/auth";
import { NoSessionError } from "@/types/errors";
import { google } from "googleapis";
import { Readable } from "stream";

export interface UploadToGoogleDriveResult {
	fileId: string;
	webViewLink: string;
	webContentLink: string;
}

/**
 * Gets the Google OAuth2 client with a valid access token using system credentials.
 * Automatically refreshes the token if it has expired.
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

	// Use system-level credentials
	oauth2Client.setCredentials({
		refresh_token: systemRefreshToken,
	});

	// If the refresh token is valid, we can use it directly without explicitly calling refreshAccessToken()
	// The client will automatically refresh the access token when making requests if a refresh token is present.
	// However, calling getAccessToken() explicitly can verify the credentials early.
	try {
		// Attempt to get an access token to verify the refresh token is valid
		await oauth2Client.getAccessToken();
		return oauth2Client;
	} catch (error) {
		console.error("Failed to refresh system Google access token:", error);
		throw new Error(
			"Failed to authenticate with system Google Drive account. Please check server logs.",
		);
	}
}

/**
 * Uploads a file to Google Drive using the user's linked Google account.
 * The file will be organized in a folder structure: Clips/{gameName}/{fileName}
 */
export async function uploadToGoogleDrive(
	formData: FormData,
): Promise<UploadToGoogleDriveResult> {
	const session = await auth();

	if (!session) {
		throw new NoSessionError();
	}

	const file = formData.get("file") as File | null;
	const gameName = formData.get("gameName") as string | null;

	if (!file) {
		throw new Error("No file provided");
	}

	if (!gameName) {
		throw new Error("No game name provided");
	}

	// Get authenticated Google client
	const oauth2Client = await getGoogleAuthClient();
	const drive = google.drive({ version: "v3", auth: oauth2Client });

	// Find or create the root "Clips" folder
	const clipsFolderId = await findOrCreateFolder(drive, "Clips");

	// Find or create the game-specific folder inside "Clips"
	const gameFolderId = await findOrCreateFolder(
		drive,
		gameName,
		clipsFolderId,
	);

	// Convert File to Buffer for upload
	const arrayBuffer = await file.arrayBuffer();
	const buffer = Buffer.from(arrayBuffer);

	// Create a readable stream from the buffer
	const stream = new Readable();
	stream.push(buffer);
	stream.push(null);

	// Upload the file to the game folder
	const response = await drive.files.create({
		requestBody: {
			name: file.name,
			mimeType: file.type,
			parents: [gameFolderId],
		},
		media: {
			mimeType: file.type,
			body: stream,
		},
		fields: "id, webViewLink, webContentLink",
	});

	if (!response.data.id) {
		throw new Error("Failed to upload file to Google Drive");
	}

	// Make the file accessible via link (anyone with the link can view)
	await drive.permissions.create({
		fileId: response.data.id,
		requestBody: {
			role: "reader",
			type: "anyone",
		},
	});

	// Get the updated file info with sharing links
	const fileInfo = await drive.files.get({
		fileId: response.data.id,
		fields: "id, webViewLink, webContentLink",
	});

	return {
		fileId: fileInfo.data.id!,
		webViewLink: fileInfo.data.webViewLink!,
		webContentLink:
			fileInfo.data.webContentLink || fileInfo.data.webViewLink!,
	};
}

/**
 * Finds an existing folder by name or creates a new one.
 * @param drive - Google Drive API instance
 * @param folderName - Name of the folder to find or create
 * @param parentId - Optional parent folder ID
 * @returns The folder ID
 */
async function findOrCreateFolder(
	drive: ReturnType<typeof google.drive>,
	folderName: string,
	parentId?: string,
): Promise<string> {
	// Search for existing folder
	let query = `name='${folderName}' and mimeType='application/vnd.google-apps.folder' and trashed=false`;

	if (parentId) {
		query += ` and '${parentId}' in parents`;
	}

	const searchResponse = await drive.files.list({
		q: query,
		fields: "files(id, name)",
		spaces: "drive",
	});

	// Return existing folder if found
	if (searchResponse.data.files && searchResponse.data.files.length > 0) {
		return searchResponse.data.files[0].id!;
	}

	// Create new folder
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
