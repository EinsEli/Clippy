import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { SignOutButton } from "./sign-out-button";

export default async function SessionPage() {
	const session = await auth();

	if (!session) {
		return redirect("/auth");
	}

	return (
		<div>
			<pre>{JSON.stringify(session, null, 2)}</pre>
			<SignOutButton />
		</div>
	);
}
