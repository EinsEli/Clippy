import { google } from "googleapis";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
	const searchParams = request.nextUrl.searchParams;
	const code = searchParams.get("code");
	const error = searchParams.get("error");

	const oauth2Client = new google.auth.OAuth2(
		process.env.GOOGLE_CLIENT_ID,
		process.env.GOOGLE_CLIENT_SECRET,
		`${process.env.BASE_URL || "http://localhost:3000"}/api/auth/google`,
	);

	// If there's an error from Google
	if (error) {
		return NextResponse.redirect(
			new URL(`/debug/authorize?error=${error}`, request.url),
		);
	}

	// Step 1: Redirect to Google OAuth URL
	if (!code) {
		const scopes = [
			"https://www.googleapis.com/auth/drive.file",
			"email", // To show which account is connected
		];

		const url = oauth2Client.generateAuthUrl({
			access_type: "offline", // Essential for getting a refresh token
			scope: scopes,
			prompt: "consent", // Force consent screen to ensure refresh token is returned
		});

		return NextResponse.redirect(url);
	}

	// Step 2: Exchange code for tokens
	try {
		const { tokens } = await oauth2Client.getToken(code);
		oauth2Client.setCredentials(tokens);

		// Get user info to display on the success page
		const oauth2 = google.oauth2({
			auth: oauth2Client,
			version: "v2",
		});
		const userInfo = await oauth2.userinfo.get();
		const email = userInfo.data.email;

		// Redirect back to the debug page with the refresh token
		const successUrl = new URL("/debug/authorize", request.url);
		successUrl.searchParams.set("success", "true");
		if (tokens.refresh_token) {
			successUrl.searchParams.set("refresh_token", tokens.refresh_token);
		}
		if (email) {
			successUrl.searchParams.set("email", email);
		}

		return NextResponse.redirect(successUrl);
	} catch (error) {
		console.error("Error exchanging code for tokens:", error);
		return NextResponse.redirect(
			new URL(
				`/debug/authorize?error=token_exchange_failed`,
				request.url,
			),
		);
	}
}
