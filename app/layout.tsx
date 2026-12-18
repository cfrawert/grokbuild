import type { Metadata } from "next";
import { Fraunces, Geist } from "next/font/google";
import { Dock } from "@/components/dock";
import { Header } from "@/components/header";
import { ShelfProvider } from "@/components/provider";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
});

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
});

export const metadata: Metadata = {
  title: "Shelf",
  description: "A personal diary for films, shows, vinyl, podcasts, and books.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${geist.variable}`}>
      <body className="flex h-dvh flex-col overflow-hidden font-sans antialiased">
        <div className="grain" aria-hidden="true" />
        <ShelfProvider>
          <Header />
          <main className="min-h-0 flex-1 overflow-y-auto">{children}</main>
          <Dock />
        </ShelfProvider>
      </body>
    </html>
  );
}
