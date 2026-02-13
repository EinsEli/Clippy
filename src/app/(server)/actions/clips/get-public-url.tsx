"use server";

export async function getClippyDirectUrl(clipId: string): Promise<string> {
	return `${process.env.AUTH_URL}/clip/${clipId}`;
}
