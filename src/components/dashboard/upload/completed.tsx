import { sendClipToDiscord } from "@/app/(server)/actions/discord/send-to-channel";
import { uploadResultAtom } from "@/atoms/upload";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { triggerConfetti } from "@/components/ui/confetti";
import { Separator } from "@/components/ui/separator";
import { getGoogleDriveDirectUrl } from "@/lib/url";
import { ClipWithGame } from "@/types/clips";
import { User } from "@prisma/client";
import { useSetAtom } from "jotai";
import { LucideCloudCheck } from "lucide-react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
	LuCheck,
	LuCopy,
	LuFile,
	LuGamepad2,
	LuLoader,
	LuSend,
} from "react-icons/lu";
import { TbLink } from "react-icons/tb";
import { toast } from "sonner";

export function Completed({ clip }: { clip: ClipWithGame }) {
	const setUploadResult = useSetAtom(uploadResultAtom);
	const [copied, setCopied] = useState(false);
	const { data: session } = useSession();
	const [isSendingToDiscord, setIsSendingToDiscord] = useState(false);

	useEffect(() => {
		triggerConfetti();
	}, [clip]);

	const handleCopy = () => {
		navigator.clipboard.writeText(
			getGoogleDriveDirectUrl(clip.driveFileId),
		);
		setCopied(true);
		setTimeout(() => setCopied(false), 2000);
	};

	const handleSendToDiscord = async () => {
		if (isSendingToDiscord) return;

		setIsSendingToDiscord(true);
		await sendClipToDiscord({
			...clip,
			user: session?.user as Omit<User, "password">,
		})
			.then(() => {
				toast.success("Clip sent to Discord");
			})
			.catch(() => {
				toast.error("Failed to send clip to Discord");
			})
			.finally(() => {
				setIsSendingToDiscord(false);
			});
	};

	return (
		<Card className="bg-background flex h-full w-full flex-col p-0 pt-6">
			<CardContent className="flex flex-col gap-4 justify-center items-center h-full">
				<div className="flex flex-col gap-4 justify-center items-center">
					<div className="flex flex-col items-center justify-center gap-2 p-6 border border-border rounded-4xl">
						<LucideCloudCheck
							className="size-20 text-muted-foreground"
							strokeWidth={1.5}
						/>
					</div>
					<div className="text-center max-w-72">
						<h3 className="text-lg font-medium">
							Clip uploaded successfully
						</h3>
						<p className="text-sm text-muted-foreground">
							The video may take a few minutes to be processed and
							appear correctly.
						</p>
					</div>
					<div className="flex flex-col gap-2 bg-secondary p-4 rounded-xl max-w-80">
						<span className="flex items-center gap-2">
							<div className="flex items-center justify-center size-6 shrink-0">
								<LuFile className="text-muted-foreground" />
							</div>
							<span className="line-clamp-1">{clip.title}</span>
						</span>
						<Separator />
						<span className="flex items-center gap-2">
							<div className="flex items-center justify-center size-6 shrink-0">
								<LuGamepad2 className="text-muted-foreground" />
							</div>
							<span className="line-clamp-1">
								{clip.game.name}
							</span>
						</span>
						<Separator />
						<span className="flex items-center gap-2">
							<div className="flex items-center justify-center size-6 shrink-0">
								<TbLink className="text-muted-foreground" />
							</div>
							<Link
								href={getGoogleDriveDirectUrl(clip.driveFileId)}
								target="_blank"
								className="line-clamp-1"
							>
								{getGoogleDriveDirectUrl(clip.driveFileId)}
							</Link>
							<div className="flex items-center justify-center size-6 shrink-0">
								<Button
									variant="ghost"
									size="icon"
									onClick={handleCopy}
									className="text-muted-foreground hover:text-foreground hover:bg-black/5 size-6"
								>
									{copied ? (
										<LuCheck size={16} />
									) : (
										<LuCopy size={16} />
									)}
								</Button>
							</div>
						</span>
					</div>
					<div className="flex flex-col gap-2 items-center w-full">
						<Button
							variant="outline"
							className="w-full"
							onClick={handleSendToDiscord}
							disabled={isSendingToDiscord}
						>
							{isSendingToDiscord ? (
								<>
									<LuLoader className="mr-2 h-4 w-4 animate-spin" />
									Sending...
								</>
							) : (
								<>
									<LuSend className="mr-2 h-4 w-4" />
									Send to Discord
								</>
							)}
						</Button>
						<Button
							variant="link"
							className="text-muted-foreground w-full"
							onClick={() => {
								setUploadResult(undefined);
							}}
						>
							Upload another clip
						</Button>
					</div>
				</div>
			</CardContent>
		</Card>
	);
}
