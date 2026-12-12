import type { Metadata } from "next";
import { Onest, Unbounded } from "next/font/google";
import { Suspense } from "react";
import { SearchField } from "@/components/search-field";
import { ThemeToggle } from "@/components/theme-toggle";
import { initTheme } from "@/lib/theme";
import "./globals.css";

const onest = Onest({
  variable: "--font-onest",
  subsets: ["latin", "cyrillic"],
});

const unbounded = Unbounded({
  variable: "--font-unbounded",
  subsets: ["latin", "cyrillic"],
});

export const metadata: Metadata = {
  title: "Rick and Morty characters",
  description: "Catalog of Rick and Morty characters.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // The inline script sets data-theme before React hydrates.
    <html lang="en" className={`${onest.variable} ${unbounded.variable} antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `(${initTheme})()` }} />
      </head>
      <body>
        <div className="mx-auto flex max-w-7xl flex-col gap-section p-page">
          <header className="flex items-center justify-between gap-grid">
            <h1 className="font-heading text-xl font-bold text-accent sm:text-3xl">
              Rick and Morty characters
            </h1>
            <ThemeToggle />
          </header>
          <Suspense fallback={<div aria-hidden className="h-11" />}>
            <SearchField />
          </Suspense>
          <main className="flex flex-col gap-section">{children}</main>
        </div>
      </body>
    </html>
  );
}
