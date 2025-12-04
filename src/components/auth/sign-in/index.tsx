"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import Logo from "@/components/ui/logo";
import { Separator } from "@/components/ui/separator";
import { EMAIL_SCHEMA, PASSWORD_SCHEMA } from "@/types/zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import { redirect, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { TbLoader } from "react-icons/tb";
import { z } from "zod";
import SingleSignOnButtons from "../sso/sso-buttons";

const signInSchema = z.object({
	email: EMAIL_SCHEMA,
	password: PASSWORD_SCHEMA,
});

export default function AuthSignInCard() {
	const [isLoading, setIsLoading] = useState(false);

	const form = useForm<z.infer<typeof signInSchema>>({
		resolver: zodResolver(signInSchema),
		defaultValues: {
			email: "",
			password: "",
		},
	});

	const redirectUrl = useSearchParams().get("rd") || "/";

	async function onSubmit(data: z.infer<typeof signInSchema>) {
		const { setError } = form;
		setIsLoading(true);

		const signInResult = await signIn("credentials", {
			email: data.email,
			password: data.password,
			redirect: false,
		});

		if (signInResult?.error) {
			if (signInResult.code === "InvalidCredentialsError") {
				setError("password", {
					type: "manual",
					message: "Invalid password.",
				});
			}
			if (signInResult.code === "UserNotFoundError") {
				setError("email", {
					type: "manual",
					message: "User with the specified email does not exist.",
				});
			}
		} else {
			return redirect(redirectUrl);
		}
		setIsLoading(false);
	}

	return (
		<Card className="border-none bg-transparent shadow-none">
			<CardHeader>
				<CardTitle className="flex flex-col items-center gap-4">
					<Logo variant="icon" size={48} animated />
					<h1 className="text-3xl font-semibold text-center text-balance">
						Sign in to Clippy
					</h1>
				</CardTitle>
			</CardHeader>
			<CardContent className="flex flex-col gap-6">
				<Form {...form}>
					<form
						onSubmit={form.handleSubmit(onSubmit)}
						className="mt-2 grid gap-2"
					>
						<FormField
							control={form.control}
							name="email"
							render={({ field }) => (
								<FormItem>
									<FormLabel htmlFor="email">Email</FormLabel>
									<FormControl>
										<Input {...field} placeholder="Email" />
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						<FormField
							control={form.control}
							name="password"
							render={({ field }) => (
								<FormItem>
									<FormLabel htmlFor="password">
										Password
									</FormLabel>
									<FormControl>
										<Input
											{...field}
											placeholder="Password"
											type="password"
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						<Button
							type="submit"
							className="mt-2 w-full"
							disabled={isLoading}
						>
							<TbLoader
								className={`mr-2 h-4 w-4 animate-spin ${isLoading ? "block" : "hidden"}`}
							/>
							{isLoading ? "Signing in..." : "Sign in"}
						</Button>
					</form>
				</Form>
				<Separator text="or" />
				<SingleSignOnButtons />
			</CardContent>
		</Card>
	);
}
