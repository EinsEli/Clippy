import {
	createAuthFlowClient,
	exchangeCodeForTokens,
	generateDriveAuthUrl,
} from "@/lib/google-drive";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
	const searchParams = request.nextUrl.searchParams;
	const code = searchParams.get("code");
	const error = searchParams.get("error");

	const oauth2Client = createAuthFlowClient();

	// If there's an error from Google
	if (error) {
		return NextResponse.redirect(
			new URL(`/debug/authorize?error=${error}`, request.url),
		);
	}

	// Step 1: Redirect to Google OAuth URL
	if (!code) {
		const url = generateDriveAuthUrl(oauth2Client);
		return NextResponse.redirect(url);
	}

	// Step 2: Exchange code for tokens
	try {
		const { refreshToken, email } = await exchangeCodeForTokens(
			oauth2Client,
			code,
		);

		// Redirect back to the debug page with the refresh token
		const successUrl = new URL("/debug/authorize", request.url);
		successUrl.searchParams.set("success", "true");
		if (refreshToken) {
			successUrl.searchParams.set("refresh_token", refreshToken);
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
