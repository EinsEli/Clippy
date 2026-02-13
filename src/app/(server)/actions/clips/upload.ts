"use server";

import { google } from "googleapis";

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
