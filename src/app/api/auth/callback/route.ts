import { google } from "googleapis";
import { NextRequest, NextResponse } from "next/server";

const oauth2Client = new google.auth.OAuth2(
	process.env.GOOGLE_CLIENT_ID,
	process.env.GOOGLE_CLIENT_SECRET,
	process.env.GOOGLE_REDIRECT_URI ||
		"http://localhost:3000/api/auth/callback",
);

export async function GET(request: NextRequest) {
	const searchParams = request.nextUrl.searchParams;
	const code = searchParams.get("code");
	const error = searchParams.get("error");

	if (error) {
		return NextResponse.redirect(
			new URL(`/authorize?error=${error}`, request.url),
		);
	}

	if (!code) {
		return NextResponse.redirect(
			new URL("/authorize?error=no_code", request.url),
		);
	}

	try {
		const { tokens } = await oauth2Client.getToken(code);

		console.log("=== Google OAuth Tokens ===");
		console.log("Access Token:", tokens.access_token);
		console.log("Refresh Token:", tokens.refresh_token);
		console.log("Expiry Date:", tokens.expiry_date);
		console.log("===========================");

		// Get user info
		oauth2Client.setCredentials(tokens);
		const oauth2 = google.oauth2({ version: "v2", auth: oauth2Client });
		const userInfo = await oauth2.userinfo.get();

		const redirectUrl = new URL("/authorize", request.url);
		redirectUrl.searchParams.set("success", "true");
		redirectUrl.searchParams.set("email", userInfo.data.email || "");
		if (tokens.refresh_token) {
			redirectUrl.searchParams.set("refresh_token", tokens.refresh_token);
		}

		return NextResponse.redirect(redirectUrl);
	} catch (err) {
		console.error("OAuth error:", err);
		return NextResponse.redirect(
			new URL("/authorize?error=token_exchange_failed", request.url),
		);
	}
}
