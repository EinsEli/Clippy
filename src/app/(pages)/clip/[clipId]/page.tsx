import { notFound, redirect } from "next/navigation";

import { getClipById } from "@/app/(server)/actions/clips/get-by-id";
import { getGoogleDriveDirectUrl } from "@/lib/url";
import { NotFoundError } from "@/types/errors";

export default async function Page({
	params,
}: {
	params: Promise<{ clipId: string }>;
}) {
	const { clipId } = await params;

	if (!clipId) {
		notFound();
	}

	try {
		const clip = await getClipById(clipId);

		if (!clip) {
			notFound();
		}

		redirect(getGoogleDriveDirectUrl(clip.driveFileId));
	} catch (error) {
		if (error instanceof NotFoundError) {
			notFound();
		}
		throw error;
	}
}
