import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { Suspense } from "react";
import { NavLinks, StaticNavLinks } from "@/components/NavLinks";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Storm Intel", template: "%s | Storm Intel" },
  description: "Fortnite news, leaks, patch notes, countdowns, cosmetics and the daily Item Shop.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <header className="sticky top-0 z-40 border-b border-white/10 bg-background/80 backdrop-blur">
          <div className="mx-auto flex max-w-7xl items-center gap-6 px-4 py-3">
            <Link href="/" className="flex items-center gap-2 text-lg font-black tracking-tight">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-storm to-storm-2">⚡</span>
              STORM<span className="text-storm">INTEL</span>
            </Link>
            <Suspense fallback={<StaticNavLinks />}>
              <NavLinks />
            </Suspense>
          </div>
        </header>
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8">{children}</main>
        <footer className="border-t border-white/10 py-6 text-center text-xs text-white/40">
          Storm Intel is a fan site and is not affiliated with Epic Games. Cosmetic and shop data from{" "}
          <a className="underline" href="https://fortnite-api.com" target="_blank" rel="noreferrer">
            Fortnite-API
          </a>
          .
        </footer>
      </body>
    </html>
  );
}
