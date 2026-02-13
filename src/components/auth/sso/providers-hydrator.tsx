"use client";

import { authProvidersAtom } from "@/atoms/auth";
import { useSetAtom } from "jotai";
import { useEffect } from "react";

export default function ProvidersHydrator({
	providers,
	children,
}: {
	providers: string[];
	children: React.ReactNode;
}) {
	const setProviders = useSetAtom(authProvidersAtom);

	useEffect(() => {
		setProviders(providers);
	}, [providers, setProviders]);

	return children;
}
