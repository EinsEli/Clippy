import {
	createAuthFlowClient,
	exchangeCodeForTokens,
	generateDriveAuthUrl,
} from "@/lib/google-drive";
import { getSession } from "@/lib/session";
import {
	GOOGLE_EMAIL_COOKIE,
	GOOGLE_REFRESH_TOKEN_COOKIE,
	GOOGLE_STATE_COOKIE,
} from "@/types/google";
import { randomBytes } from "crypto";
import { NextRequest, NextResponse } from "next/server";

const COOKIE_OPTIONS = {
	httpOnly: true,
	sameSite: "lax",
	secure: process.env.AUTH_URL?.startsWith("https://"),
	maxAge: 60 * 10, // 10 minutes
} as const;

function redirectToSettings(
	request: NextRequest,
	params: Record<string, string>,
) {
	const url = new URL("/admin/authentication", request.url);
	url.search = new URLSearchParams(params).toString();

	const response = NextResponse.redirect(url);
	response.cookies.delete({
		name: GOOGLE_STATE_COOKIE,
		path: "/api/auth/google",
	});
	return response;
}

/**
 * GET /api/auth/google
 * Starts the Google OAuth flow for the system Google Drive account and handles its callback.
 * Only available to admins.
 */
export async function GET(request: NextRequest) {
	const session = await getSession();

	if (session?.user.role !== "ADMIN") {
		return NextResponse.redirect(new URL("/", request.url));
	}

	const searchParams = request.nextUrl.searchParams;
	const code = searchParams.get("code");
	const error = searchParams.get("error");

	const oauth2Client = createAuthFlowClient();

	if (error) {
		return redirectToSettings(request, { error });
	}

	if (!code) {
		const state = randomBytes(32).toString("hex");
		const response = NextResponse.redirect(
			generateDriveAuthUrl(oauth2Client, state),
		);
		response.cookies.set(GOOGLE_STATE_COOKIE, state, {
			...COOKIE_OPTIONS,
			path: "/api/auth/google",
		});
		return response;
	}

	// The state has to match the one of the browser that started the flow (CSRF protection)
	const state = request.cookies.get(GOOGLE_STATE_COOKIE)?.value;

	if (!state || state !== searchParams.get("state")) {
		return redirectToSettings(request, { error: "invalid_state" });
	}

	try {
		const { refreshToken, email } = await exchangeCodeForTokens(
			oauth2Client,
			code,
		);

		const response = redirectToSettings(request, { success: "true" });

		// Hand over the token in a cookie to keep it out of the URL, browser history and logs
		for (const [name, value] of [
			[GOOGLE_REFRESH_TOKEN_COOKIE, refreshToken],
			[GOOGLE_EMAIL_COOKIE, email],
		] as const) {
			response.cookies.set(name, value ?? "", {
				...COOKIE_OPTIONS,
				path: "/admin/authentication",
			});
		}

		return response;
	} catch (error) {
		console.error("Error exchanging code for tokens:", error);
		return redirectToSettings(request, { error: "token_exchange_failed" });
	}
}
