import type { Metadata } from "next";
import { Inter, Oswald, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { QueryProvider } from "@/components/layout/QueryProvider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-body",
});

const oswald = Oswald({
  subsets: ["latin"],
  variable: "--font-display",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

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
  themeColor: "#1e40af",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "College Baseball Hub",
  },
  viewport: {
    width: "device-width",
    initialScale: 1,
    maximumScale: 5,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${oswald.variable} ${jetbrains.variable}`}
    >
      <body className="min-h-screen flex flex-col font-body antialiased">
        <QueryProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </QueryProvider>
      </body>
    </html>
  );
}
