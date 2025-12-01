"use server";

import { ClipUploadFormValues } from "@/components/upload/upload-form";
import { google } from "googleapis";
import { Readable } from "stream";

const oauth2Client = new google.auth.OAuth2(
	process.env.GOOGLE_CLIENT_ID,
	process.env.GOOGLE_CLIENT_SECRET,
);

oauth2Client.setCredentials({
	refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
});

const drive = google.drive({ version: "v3", auth: oauth2Client });

async function findOrCreateFolder(
	name: string,
	parentId?: string,
): Promise<string> {
	// Search for existing folder
	const query = parentId
		? `name='${name}' and mimeType='application/vnd.google-apps.folder' and '${parentId}' in parents and trashed=false`
		: `name='${name}' and mimeType='application/vnd.google-apps.folder' and 'root' in parents and trashed=false`;

	const response = await drive.files.list({
		q: query,
		fields: "files(id, name)",
		spaces: "drive",
	});

	if (response.data.files && response.data.files.length > 0) {
		return response.data.files[0].id!;
	}

	// Create folder if it doesn't exist
	const folderMetadata = {
		name,
		mimeType: "application/vnd.google-apps.folder",
		parents: parentId ? [parentId] : undefined,
	};

	const folder = await drive.files.create({
		requestBody: folderMetadata,
		fields: "id",
	});

	return folder.data.id!;
}

function bufferToStream(buffer: Buffer): Readable {
	const stream = new Readable();
	stream.push(buffer);
	stream.push(null);
	return stream;
}

export interface UploadResult {
	success: boolean;
	fileId?: string;
	directLink?: string;
	rawLink?: string;
	webViewLink?: string;
	error?: string;
}

export async function uploadToGoogleDrive(
	data: ClipUploadFormValues,
): Promise<UploadResult> {
	try {
		const file = data.file;
		const gameName = data.game.name;
		const title = data.title;

		if (!file || !gameName || !title) {
			return { success: false, error: "Missing required fields" };
		}

		// Find or create clippy folder
		const clippyFolderId = await findOrCreateFolder("Clippy");

		// Find or create game folder inside clippy
		const gameFolderId = await findOrCreateFolder(gameName, clippyFolderId);

		// Convert File to Buffer
		const arrayBuffer = await file.arrayBuffer();
		const buffer = Buffer.from(arrayBuffer);

		// Upload file
		const fileExtension = file.name.split(".").pop() || "mp4";
		const fileName = `${title}.${fileExtension}`;

		const response = await drive.files.create({
			requestBody: {
				name: fileName,
				parents: [gameFolderId],
			},
			media: {
				mimeType: file.type,
				body: bufferToStream(buffer),
			},
			fields: "id, webViewLink, webContentLink",
		});

		const fileId = response.data.id!;

		// Make file publicly accessible
		await drive.permissions.create({
			fileId,
			requestBody: {
				role: "reader",
				type: "anyone",
			},
		});

		const directLink = `https://drive.google.com/uc?export=download&id=${fileId}`;
		const rawLink = `https://drive.usercontent.google.com/download?id=${fileId}`;
		const webViewLink = response.data.webViewLink || undefined;

		console.log("=== Google Drive Upload Success ===");
		console.log(`File: ${fileName}`);
		console.log(`Folder: clippy/${gameName}`);
		console.log(`Direct Link: ${directLink}`);
		console.log(`Raw Link: ${rawLink}`);
		console.log(`View Link: ${webViewLink}`);
		console.log("===================================");

		return {
			success: true,
			fileId,
			directLink,
			rawLink,
			webViewLink: webViewLink,
		};
	} catch (error) {
		console.error("Google Drive upload error:", error);
		return {
			success: false,
			error: error instanceof Error ? error.message : "Upload failed",
		};
	}
}
