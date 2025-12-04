"use client";

import { AuthenticationStep } from "@/atoms/auth";
import AuthSignInCard from "@/components/auth/sign-in";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Page() {
	const router = useRouter();
	const { step: stepParam } = useParams<{ step: AuthenticationStep }>();

	useEffect(() => {
		if (stepParam) {
		}
	}, [stepParam]);

	useEffect(() => {
		router.replace(`/auth/sign-in`);
	}, [router]);

	return (
		<div className="w-[22rem] sm:w-96">
			<AuthSignInCard />
		</div>
	);
}
