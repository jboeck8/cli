"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format, addDays, subDays } from "date-fns";
import { ScoreCard } from "@/components/scores/ScoreCard";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Select } from "@/components/ui/Select";
import { D1_CONFERENCES } from "@/lib/utils/conferences";
import type { ScoreboardGame } from "@/types";

async function fetchScores(date: string): Promise<ScoreboardGame[]> {
  const res = await fetch(`/api/scores?date=${date}`);
  if (!res.ok) throw new Error("Failed to fetch scores");
  const json = await res.json();
  return json.data;
}

export default function ScoresPage() {
  const [selectedDate, setSelectedDate] = useState(
    format(new Date(), "yyyy-MM-dd")
  );
  const [conferenceFilter, setConferenceFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const espnDate = selectedDate.replace(/-/g, "");
  const { data: games, isLoading, error } = useQuery({
    queryKey: ["scores", espnDate],
    queryFn: () => fetchScores(espnDate),
    refetchInterval: 30000,
  });

  const liveCount = games?.filter((g) => g.status === "in_progress").length || 0;

  // Apply filters
  let filtered = games || [];
  if (statusFilter !== "all") {
    filtered = filtered.filter((g) => g.status === statusFilter);
  }

  const goToDate = (offset: number) => {
    const current = new Date(selectedDate + "T12:00:00");
    const next = offset > 0 ? addDays(current, offset) : subDays(current, Math.abs(offset));
    setSelectedDate(format(next, "yyyy-MM-dd"));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold uppercase tracking-wide">
          Live Scores
        </h1>
        {liveCount > 0 && (
          <p className="text-sm text-red-500 font-medium mt-1">
            <span className="inline-block w-2 h-2 bg-red-500 rounded-full animate-pulse mr-1" />
            {liveCount} game{liveCount !== 1 ? "s" : ""} in progress — Auto-refreshing every 30s
          </p>
        )}
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        {/* Date navigation */}
        <div className="flex items-center gap-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
          <button
            onClick={() => goToDate(-1)}
            className="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 transition text-sm"
          >
            &larr;
          </button>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-2 bg-transparent text-sm focus:outline-none"
          />
          <button
            onClick={() => goToDate(1)}
            className="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 transition text-sm"
          >
            &rarr;
          </button>
        </div>

        <button
          onClick={() => setSelectedDate(format(new Date(), "yyyy-MM-dd"))}
          className="px-3 py-2 bg-brand-500 text-white text-sm rounded-lg hover:bg-brand-600 transition font-medium"
        >
          Today
        </button>

        {/* Status filter */}
        <Select
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { value: "all", label: "All Games" },
            { value: "in_progress", label: "Live" },
            { value: "final", label: "Final" },
            { value: "scheduled", label: "Scheduled" },
          ]}
        />

        {/* Conference filter */}
        <Select
          value={conferenceFilter}
          onChange={setConferenceFilter}
          options={[
            { value: "all", label: "All Conferences" },
            ...D1_CONFERENCES.map((c) => ({
              value: c.abbreviation,
              label: c.abbreviation,
            })),
          ]}
        />
      </div>

      {/* Results */}
      {isLoading && <LoadingSpinner />}

      {error && (
        <div className="text-center py-12 text-gray-500">
          <p className="text-lg font-medium">Unable to load scores</p>
          <p className="text-sm mt-1">Please try again in a moment. Scores auto-refresh every 30 seconds.</p>
        </div>
      )}

      {games && filtered.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <div className="text-4xl mb-3">⚾</div>
          <p className="text-lg font-medium">No games found</p>
          <p className="text-sm mt-1">
            {statusFilter !== "all"
              ? "Try changing the filter or selecting a different date."
              : "No games scheduled for this date. Try another date!"}
          </p>
        </div>
      )}

      {/* Games Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((game) => (
          <ScoreCard key={game.id} game={game} />
        ))}
      </div>

      {/* Auto-refresh indicator */}
      {liveCount > 0 && (
        <div className="fixed bottom-4 right-4 bg-brand-700 text-white px-4 py-2 rounded-full shadow-lg text-sm flex items-center gap-2 z-40">
          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
          Auto-refreshing
        </div>
      )}
    </div>
  );
}
