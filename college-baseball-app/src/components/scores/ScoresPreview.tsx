"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { ScoreCard } from "@/components/scores/ScoreCard";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import type { ScoreboardGame } from "@/types";

async function fetchScores(): Promise<ScoreboardGame[]> {
  const res = await fetch("/api/scores");
  if (!res.ok) throw new Error("Failed to fetch scores");
  const json = await res.json();
  return json.data;
}

export function ScoresPreview() {
  const { data: games, isLoading, error } = useQuery({
    queryKey: ["scores-preview"],
    queryFn: fetchScores,
    refetchInterval: 30000,
  });

  const liveGames = games?.filter((g) => g.status === "in_progress") || [];
  const recentGames = games?.slice(0, 6) || [];

  return (
    <section>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="font-display text-xl font-bold uppercase tracking-wide">
            Today&apos;s Scores
          </h2>
          {liveGames.length > 0 && (
            <p className="text-sm text-red-500 font-medium mt-0.5">
              <span className="inline-block w-2 h-2 bg-red-500 rounded-full animate-pulse mr-1" />
              {liveGames.length} game{liveGames.length !== 1 ? "s" : ""} in
              progress
            </p>
          )}
        </div>
        <Link
          href="/scores"
          className="text-sm text-brand-500 dark:text-blue-400 hover:underline font-medium"
        >
          See all scores &rarr;
        </Link>
      </div>

      {isLoading && <LoadingSpinner />}

      {error && (
        <div className="text-center py-8 text-gray-500">
          <p>Unable to load scores right now.</p>
          <p className="text-sm mt-1">
            Scores update automatically every 30 seconds.
          </p>
        </div>
      )}

      {games && games.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <p className="font-medium">No games scheduled today</p>
          <p className="text-sm mt-1">Check back tomorrow for more action!</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {recentGames.map((game) => (
          <ScoreCard key={game.id} game={game} />
        ))}
      </div>
    </section>
  );
}
