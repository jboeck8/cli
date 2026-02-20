import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { QueryProvider } from "@/components/layout/QueryProvider";

export const metadata: Metadata = {
  title: "College Baseball Hub - Live Scores, Stats & Rankings",
  description:
    "The most comprehensive college baseball platform. Live box scores, detailed player stats, conference standings, custom Top 25 rankings, and Road to the College World Series tracker for all NCAA Division I baseball.",
  keywords: [
    "college baseball",
    "NCAA baseball",
    "college world series",
    "baseball stats",
    "D1 baseball",
    "college baseball scores",
    "conference standings",
    "baseball rankings",
  ],
  openGraph: {
    title: "College Baseball Hub",
    description:
      "Live scores, stats, rankings & Road to Omaha for NCAA D1 Baseball",
    type: "website",
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "College Baseball Hub",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col antialiased font-sans">
        <QueryProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </QueryProvider>
      </body>
    </html>
  );
}
