import { signOut, useSession } from "next-auth/react";
import { LuLogOut } from "react-icons/lu";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Button } from "../ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Separator } from "../ui/separator";

export default function UserProfile() {
	const { data: session } = useSession();

	return (
		<Popover>
			<PopoverTrigger>
				<Avatar className="cursor-pointer outline-2 outline-border">
					<AvatarImage src={session?.user?.image || ""} />
					<AvatarFallback>
						{session?.user?.name?.charAt(0)}
					</AvatarFallback>
				</Avatar>
			</PopoverTrigger>
			<PopoverContent
				className="w-60 p-4 rounded-4xl"
				align="end"
				sideOffset={10}
			>
				<div className="flex flex-col items-center gap-2">
					<Avatar className="size-24 outline-2 outline-border">
						<AvatarImage src={session?.user?.image || ""} />
						<AvatarFallback>
							{session?.user?.name?.charAt(0)}
						</AvatarFallback>
					</Avatar>
					<div className="text-center w-48">
						<p className="text-lg font-medium truncate">
							{session?.user?.name}
						</p>
						<p className="text-sm text-muted-foreground truncate">
							{session?.user?.email}
						</p>
					</div>
					<Separator className="my-1" />
					<Button
						className="w-full rounded-full"
						onClick={() => signOut()}
					>
						<LuLogOut className="mr-2 h-4 w-4" />
						Sign out
					</Button>
				</div>
			</PopoverContent>
		</Popover>
	);
}
