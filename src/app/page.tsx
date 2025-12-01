import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function Page() {
	const session = await auth();

	if (session) {
		// return redirect("/dashboard");
		return redirect("/debug/session");
	} else {
		return redirect("/auth");
	}
}
