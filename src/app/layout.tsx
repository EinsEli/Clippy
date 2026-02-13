import { auth } from "@/auth";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/ui/theme-provider";
import { Provider as JotaiProvider } from "jotai";
import type { Metadata } from "next";
import { SessionProvider } from "next-auth/react";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
	variable: "--font-geist-sans",
	subsets: ["latin"],
});

const geistMono = Geist_Mono({
	variable: "--font-geist-mono",
	subsets: ["latin"],
});

export const metadata: Metadata = {
	title: "Clippy",
	description:
		"A tool for uploading game clips to a Cloud backend for sharing in Discord",
};

export default async function RootLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	const session = await auth();

	return (
		<>
			<html lang="en" suppressHydrationWarning>
				<head />
				<body
					className={`${geistSans.variable} ${geistMono.variable} antialiased`}
				>
					<SessionProvider session={session}>
						<ThemeProvider
							attribute="class"
							defaultTheme="system"
							enableSystem
							disableTransitionOnChange
						>
							<JotaiProvider>
								{children}
								<Toaster />
							</JotaiProvider>
						</ThemeProvider>
					</SessionProvider>
				</body>
			</html>
		</>
	);
}
