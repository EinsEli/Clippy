import { Auth, drive_v3, google } from "googleapis";

const BASE_URL = process.env.AUTH_URL || "http://localhost:3000";
/**
 * Creates a Google OAuth2 client instance.
 * @param redirectUri - Optional redirect URI for OAuth flow
 */
function createOAuth2Client(redirectUri?: string): Auth.OAuth2Client {
	return new google.auth.OAuth2(
		process.env.GOOGLE_CLIENT_ID,
		process.env.GOOGLE_CLIENT_SECRET,
		redirectUri,
	);
}

/**
 * Creates an OAuth2 client configured for the auth callback route.
 */
export function createAuthFlowClient(): Auth.OAuth2Client {
	return createOAuth2Client(`${BASE_URL}/api/auth/google`);
}

/**
 * Gets the Google OAuth2 client with a valid access token using system credentials.
 * This is used for server-side operations that need Drive access.
 */
export async function getSystemDriveClient(): Promise<Auth.OAuth2Client> {
	const systemRefreshToken = process.env.GOOGLE_REFRESH_TOKEN;

	if (!systemRefreshToken) {
		throw new Error(
			"GOOGLE_REFRESH_TOKEN is not set in environment variables.",
		);
	}

	const oauth2Client = createOAuth2Client();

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
 * Gets a configured Google Drive API client.
 */
export async function getDriveClient(): Promise<drive_v3.Drive> {
	const auth = await getSystemDriveClient();
	return google.drive({ version: "v3", auth });
}

/**
 * Generates the Google OAuth authorization URL for Drive access.
 */
export function generateDriveAuthUrl(
	oauth2Client: Auth.OAuth2Client,
	state: string,
): string {
	const scopes = [
		"https://www.googleapis.com/auth/drive.file",
		"email", // To show which account is connected
	];

	return oauth2Client.generateAuthUrl({
		access_type: "offline", // Essential for getting a refresh token
		scope: scopes,
		state,
		prompt: "consent", // Force consent screen to ensure refresh token is returned
	});
}

/**
 * Exchanges an authorization code for tokens and retrieves user info.
 */
export async function exchangeCodeForTokens(
	oauth2Client: Auth.OAuth2Client,
	code: string,
): Promise<{
	refreshToken: string | null | undefined;
	email: string | null | undefined;
}> {
	const { tokens } = await oauth2Client.getToken(code);
	oauth2Client.setCredentials(tokens);

	// Get user info to display on the success page
	const oauth2 = google.oauth2({
		auth: oauth2Client,
		version: "v2",
	});
	const userInfo = await oauth2.userinfo.get();

	return {
		refreshToken: tokens.refresh_token,
		email: userInfo.data.email,
	};
}

/**
 * Escapes a value for use inside a quoted string of a Google Drive search query.
 */
export function escapeDriveQueryValue(value: string): string {
	return value.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
}

/**
 * Finds an existing folder by name or creates a new one.
 */
export async function findOrCreateFolder(
	drive: drive_v3.Drive,
	folderName: string,
	parentId?: string,
): Promise<string> {
	let query = `name='${escapeDriveQueryValue(folderName)}' and mimeType='application/vnd.google-apps.folder' and trashed=false`;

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

/*
 * Deletes a file from Google Drive.
 */
export async function deleteFile(drive: drive_v3.Drive, fileId: string) {
	try {
		await drive.files.delete({ fileId });
	} catch (error) {
		console.error("Failed to delete file:", error);
		throw new Error("Failed to delete file: " + (error as Error).message);
	}
}
