"use client";

import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/utils/cn";

const NAV_ITEMS = [
  { label: "Scores", href: "/scores" },
  { label: "Standings", href: "/standings" },
  { label: "Stats", href: "/stats" },
  { label: "Rankings", href: "/rankings" },
  { label: "Teams", href: "/teams" },
  { label: "Road to Omaha", href: "/cws" },
];

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="bg-brand-700 dark:bg-brand-800 text-white sticky top-0 z-50 shadow-lg">
      {/* Top bar */}
      <div className="bg-brand-800 dark:bg-brand-900 px-4 py-1.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-xs">
          <div className="flex items-center gap-4">
            <span className="text-gray-300">NCAA Division I Baseball</span>
            <span className="hidden sm:inline text-gray-400">|</span>
            <span className="hidden sm:inline text-accent-gold font-semibold">
              2026 Season
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/about"
              className="text-gray-300 hover:text-white transition"
            >
              About
            </Link>
          </div>
        </div>
      </div>

      {/* Main header */}
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-14">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 bg-accent-gold rounded-lg flex items-center justify-center font-display font-bold text-brand-800 text-sm group-hover:scale-105 transition">
              CB
            </div>
            <div className="hidden sm:block">
              <div className="font-display text-lg font-bold leading-none tracking-wide">
                COLLEGE BASEBALL
              </div>
              <div className="text-[10px] text-gray-300 tracking-widest uppercase">
                Hub
              </div>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "px-3 py-2 rounded-md text-sm font-medium transition-colors",
                  "text-gray-200 hover:text-white hover:bg-white/10",
                  item.href === "/cws" &&
                    "text-accent-gold hover:text-yellow-300"
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Mobile menu button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 rounded-md hover:bg-white/10 transition"
            aria-label="Toggle menu"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              {isMenuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      {isMenuOpen && (
        <nav className="md:hidden bg-brand-700 dark:bg-brand-800 border-t border-white/10 px-4 pb-4">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setIsMenuOpen(false)}
              className={cn(
                "block px-3 py-2.5 rounded-md text-sm font-medium transition-colors",
                "text-gray-200 hover:text-white hover:bg-white/10",
                item.href === "/cws" && "text-accent-gold"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
