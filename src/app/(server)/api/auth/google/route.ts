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

	if (error) {
		return NextResponse.redirect(
			new URL(`/admin/authentication?error=${error}`, request.url),
		);
	}

	if (!code) {
		const url = generateDriveAuthUrl(oauth2Client);
		return NextResponse.redirect(url);
	}

	try {
		const { refreshToken, email } = await exchangeCodeForTokens(
			oauth2Client,
			code,
		);

		const successUrl = new URL("/admin/authentication", request.url);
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
				`/admin/authentication?error=token_exchange_failed`,
				request.url,
			),
		);
	}
}
