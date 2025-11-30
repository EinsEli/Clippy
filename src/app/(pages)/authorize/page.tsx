import { Button } from "@/components/ui/button";
import Image from "next/image";

export default function Home() {
	return (
		<div className="flex flex-col items-center justify-center gap-6">
			<div className="border-border rounded-full border-2 px-4 py-2">
				🔐 <span>Authorization</span>
			</div>
			<div className="flex flex-col items-center justify-center text-center gap-2">
				<h1 className="text-4xl font-bold">Storage Providers</h1>
				<p className="text-muted-foreground text-lg">
					Choose a cloud storage provider to authorize with Clippy.{" "}
					<br />
					This allow Clippy to upload files to your cloud storage.
				</p>
			</div>
			<div className="flex flex-col items-center justify-center gap-2">
				<Button className="w-full justify-start" variant="outline">
					<Image
						src="https://cdn.jsdelivr.net/gh/selfhst/icons@master/svg/google-drive.svg"
						alt="Google Drive"
						width={16}
						height={16}
						className="mr-1"
					/>
					Link Google Drive
				</Button>
			</div>
		</div>
	);
}
