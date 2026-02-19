"use client";

import Link from "next/link";
import { Card, CardHeader, CardContent } from "@/components/ui/Card";

export function CWSPreview() {
  return (
    <Card>
      <CardHeader className="bg-gradient-to-r from-brand-700 to-brand-600 text-white rounded-t-xl">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-lg font-bold uppercase tracking-wide">
              Road to Omaha
            </h3>
            <p className="text-xs text-blue-200 mt-0.5">
              College World Series Tracker
            </p>
          </div>
          <Link
            href="/cws"
            className="text-xs text-accent-gold hover:underline font-medium"
          >
            Full Tracker &rarr;
          </Link>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="text-center py-2">
          <div className="font-display text-2xl font-bold text-accent-gold">
            CWS 2026
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Charles Schwab Field — Omaha, NE
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-center">
          <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="text-2xl font-bold text-brand-500">64</div>
            <div className="text-[10px] text-gray-500 uppercase tracking-wider">
              Tournament Teams
            </div>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="text-2xl font-bold text-brand-500">16</div>
            <div className="text-[10px] text-gray-500 uppercase tracking-wider">
              National Seeds
            </div>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="text-2xl font-bold text-brand-500">29</div>
            <div className="text-[10px] text-gray-500 uppercase tracking-wider">
              Auto Bids
            </div>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="text-2xl font-bold text-brand-500">35</div>
            <div className="text-[10px] text-gray-500 uppercase tracking-wider">
              At-Large Bids
            </div>
          </div>
        </div>

        <div className="text-xs text-gray-500 dark:text-gray-400 space-y-1">
          <p className="font-semibold text-gray-700 dark:text-gray-300">
            Tournament Path:
          </p>
          <p>1. Regionals (Double Elimination, 4 teams)</p>
          <p>2. Super Regionals (Best of 3)</p>
          <p>3. College World Series (Double Elimination)</p>
          <p>4. CWS Finals (Best of 3)</p>
        </div>

        <Link
          href="/cws"
          className="block w-full text-center py-2 bg-brand-500 text-white text-sm font-semibold rounded-lg hover:bg-brand-600 transition"
        >
          View Full Projections
        </Link>
      </CardContent>
    </Card>
  );
}
