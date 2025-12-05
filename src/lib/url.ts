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
