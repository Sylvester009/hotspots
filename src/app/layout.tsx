import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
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
  title: "hotspots | Beauty, booked personally",
  description:
    "Find the beauty service and provider that feel right for you.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <a
          href="#main"
          className="sr-only z-50 rounded-full bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <header className="relative z-10 border-b border-black/[0.06] bg-[#fcfaf8]/90 backdrop-blur">
          <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
            <Link
              href="/"
              aria-label="hotspots home"
              className="flex items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
            >
              <span className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground">
                <Sparkles aria-hidden="true" size={17} strokeWidth={1.8} />
              </span>
              <span className="text-[1.35rem] font-semibold tracking-[-0.06em] text-foreground">
                hotspots
              </span>
            </Link>

            <nav
              aria-label="Main navigation"
              className="hidden items-center gap-9 text-sm font-medium text-muted-foreground sm:flex"
            >
              <Link className="transition-colors hover:text-foreground" href="/#discover">
                Discover
              </Link>
              <Link className="transition-colors hover:text-foreground" href="/#how-it-works">
                How it works
              </Link>
            </nav>

            <Link
              href="/#discover"
              className="inline-flex h-10 items-center gap-2 rounded-full bg-foreground px-4 text-sm font-medium text-background transition hover:bg-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
            >
              Find your service
              <ArrowUpRight aria-hidden="true" size={15} />
            </Link>
          </div>
        </header>
        {children}
        <footer className="border-t border-black/[0.06]">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-7 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
            <span className="font-semibold tracking-[-0.03em] text-foreground">
              hotspots
            </span>
            <span>Make a little time for yourself.</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
