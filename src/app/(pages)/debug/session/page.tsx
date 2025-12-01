import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function SessionPage() {
	const session = await auth();

	if (!session) {
		return redirect("/auth");
	}

	return <pre>{JSON.stringify(session, null, 2)}</pre>;
}
