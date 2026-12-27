export function getGoogleDriveDirectUrl(fileId: string): string {
	return `https://drive.usercontent.google.com/download?id=${fileId}&export=download&authuser=0&confirm=t`;
}

export function getGoogleDriveThumbnailUrl(fileId: string): string {
	return `https://drive.google.com/thumbnail?id=${fileId}`;
}

export function getGoogleDriveViewUrl(fileId: string): string {
	return `https://drive.google.com/file/d/${fileId}/view`;
}

export function getGoogleDrivePreviewUrl(fileId: string): string {
	return `https://drive.google.com/file/d/${fileId}/preview`;
}

/**
 * Returns the given path if it stays on this site, otherwise "/".
 * Prevents open redirects through absolute or protocol-relative URLs.
 */
export function getSafeRedirectPath(path: string | null): string {
	const base = "http://localhost";

	if (!path?.startsWith("/") || !URL.canParse(path, base)) {
		return "/";
	}

	const { origin, pathname, search, hash } = new URL(path, base);

	if (origin !== base || pathname.startsWith("//")) {
		return "/";
	}

	return pathname + search + hash;
}
