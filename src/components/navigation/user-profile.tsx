import { authClient, endSession } from "@/lib/auth-client";
import Link from "next/link";
import { FaMask } from "react-icons/fa";
import { LuLogOut, LuUserCog } from "react-icons/lu";
import { TbShieldHalfFilled } from "react-icons/tb";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Button } from "../ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Separator } from "../ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";

export default function UserProfile() {
	const { data: session } = authClient.useSession();

	const isImpersonating = !!session?.session.impersonatedBy;

	return (
		<Popover>
			<PopoverTrigger>
				<div className="relative">
					<Avatar
						className={`cursor-pointer outline-2 ${isImpersonating ? "outline-amber-500 ring-2 ring-amber-500/50" : "outline-border"}`}
					>
						<AvatarImage src={session?.user?.image || ""} />
						<AvatarFallback>
							{session?.user?.name?.charAt(0)}
						</AvatarFallback>
					</Avatar>
					{isImpersonating && (
						<div className="absolute -bottom-1 -right-1 bg-amber-500 rounded-full p-0.5">
							<FaMask className="size-3 text-amber-950" />
						</div>
					)}
				</div>
			</PopoverTrigger>
			<PopoverContent
				className="w-60 p-4 rounded-4xl"
				align="end"
				sideOffset={10}
			>
				<div className="flex flex-col items-center gap-2">
					{isImpersonating && (
						<div className="bg-amber-500/10 border border-amber-500/20 rounded-full w-full px-3 py-1.5 mb-1 flex items-center justify-center">
							<p className="text-xs text-amber-500 font-medium flex items-center gap-1">
								<FaMask className="size-4 mr-1" />
								Impersonation active
							</p>
						</div>
					)}
					<Avatar
						className={`size-24 outline-4 ${isImpersonating ? "outline-amber-500" : "outline-border"}`}
					>
						<AvatarImage src={session?.user?.image || ""} />
						<AvatarFallback>
							{session?.user?.name?.charAt(0)}
						</AvatarFallback>
					</Avatar>
					<div className="text-center w-48">
						<p className="text-lg font-medium truncate flex items-center justify-center gap-1">
							{session?.user?.role === "ADMIN" && (
								<Tooltip delayDuration={400}>
									<TooltipTrigger asChild>
										<TbShieldHalfFilled className="size-4 text-muted-foreground" />
									</TooltipTrigger>
									<TooltipContent side="right">
										You are an administrator
									</TooltipContent>
								</Tooltip>
							)}
							{session?.user?.name}
						</p>
						<p className="text-sm text-muted-foreground truncate">
							{session?.user?.email}
						</p>
					</div>
					<Separator className="my-1" />
					{session?.user?.role === "ADMIN" && !isImpersonating && (
						<Link href="/admin" className="w-full">
							<Button
								variant="outline"
								className="w-full rounded-full"
							>
								<LuUserCog className="mr-2 size-4" />
								Admin
							</Button>
						</Link>
					)}
					<Button
						className={`w-full rounded-full ${isImpersonating ? "bg-amber-500 hover:bg-amber-600 text-amber-950" : ""}`}
						onClick={() => endSession(isImpersonating)}
					>
						<LuLogOut className="mr-2 size-4" />
						{isImpersonating ? "End Impersonation" : "Sign out"}
					</Button>
				</div>
			</PopoverContent>
		</Popover>
	);
}
