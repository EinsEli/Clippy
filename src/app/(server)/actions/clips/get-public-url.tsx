"use server";

export async function getClippyDirectUrl(clipId: string): Promise<string> {
	return `${process.env.BASE_URL}/clip/${clipId}`;
}
