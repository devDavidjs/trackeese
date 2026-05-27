import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getLocale } from "next-intl/server";
import "./globals.css";
import { Providers } from "./providers";
import { auth } from "@/auth";

// Inter — industry standard for modern app UIs (Linear, Figma, Notion, Vercel)
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "Trackeese",
    template: "%s — Trackeese",
  },
  description: "Build better habits, one day at a time. Track streaks, set goals, and stay consistent — local-first, no account needed.",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [session, locale, messages] = await Promise.all([
    auth(),
    getLocale(),
    getMessages(),
  ]);

  return (
    <html
      lang={locale}
      className={`${inter.variable} h-full`}
      suppressHydrationWarning
    >
      <body className="min-h-full bg-background text-foreground antialiased">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <Providers session={session}>{children}</Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
