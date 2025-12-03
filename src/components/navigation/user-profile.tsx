import { signOut, useSession } from "next-auth/react";
import { LuLogOut } from "react-icons/lu";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Button } from "../ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";

export default function UserProfile() {
	const { data: session } = useSession();

	return (
		<Popover>
			<PopoverTrigger>
				<Avatar className="cursor-pointer outline outline-1 outline-border">
					<AvatarImage src={session?.user?.image || ""} />
					<AvatarFallback>
						{session?.user?.name?.charAt(0)}
					</AvatarFallback>
				</Avatar>
			</PopoverTrigger>
			<PopoverContent className="w-42 p-2">
				<div>
					<Button
						variant="ghost"
						className="w-full justify-start"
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
