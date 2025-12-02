"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { NoSessionError } from "@/types/errors";
import { google } from "googleapis";
import { Readable } from "stream";

export interface UploadToGoogleDriveResult {
	fileId: string;
	webViewLink: string;
	webContentLink: string;
}

/**
 * Gets the Google OAuth2 client with a valid access token.
 * Automatically refreshes the token if it has expired.
 */
async function getGoogleAuthClient(userId: string) {
	// Get the Google account from the database
	const account = await prisma.account.findFirst({
		where: {
			userId: userId,
			provider: "google",
		},
	});

	if (!account) {
		throw new Error(
			"No Google account linked. Please sign in with Google first.",
		);
	}

	if (!account.access_token) {
		throw new Error("No access token found for Google account.");
	}

	const oauth2Client = new google.auth.OAuth2(
		process.env.GOOGLE_CLIENT_ID,
		process.env.GOOGLE_CLIENT_SECRET,
	);

	// Check if token is expired or will expire soon (within 5 minutes)
	const now = Math.floor(Date.now() / 1000);
	const isExpired = account.expires_at && account.expires_at < now + 300;

	if (isExpired && account.refresh_token) {
		// Refresh the token
		oauth2Client.setCredentials({
			refresh_token: account.refresh_token,
		});

		try {
			const { credentials } = await oauth2Client.refreshAccessToken();

			// Update the token in the database
			await prisma.account.update({
				where: {
					provider_providerAccountId: {
						provider: "google",
						providerAccountId: account.providerAccountId,
					},
				},
				data: {
					access_token: credentials.access_token,
					expires_at: credentials.expiry_date
						? Math.floor(credentials.expiry_date / 1000)
						: undefined,
					refresh_token:
						credentials.refresh_token || account.refresh_token,
				},
			});

			oauth2Client.setCredentials(credentials);
		} catch (error) {
			throw new Error(
				"Failed to refresh Google access token. Please sign in with Google again. " +
					(error as Error).message,
			);
		}
	} else {
		// Use existing token
		oauth2Client.setCredentials({
			access_token: account.access_token,
			refresh_token: account.refresh_token || undefined,
		});
	}

	return oauth2Client;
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
	const oauth2Client = await getGoogleAuthClient(session.user.id);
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
