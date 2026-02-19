"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Card, CardHeader, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { LoadingSkeleton } from "@/components/ui/LoadingSpinner";

interface RankedTeamData {
  rank: number;
  previousRank?: number;
  team: { id: string; name: string; logo?: string; conference: string };
  record: string;
  points: number;
  trend: "up" | "down" | "same" | "new";
  change: number;
}

async function fetchRankings() {
  const res = await fetch("/api/rankings?type=custom");
  if (!res.ok) throw new Error("Failed to fetch rankings");
  const json = await res.json();
  return json.data;
}

export function RankingsPreview() {
  const { data, isLoading } = useQuery({
    queryKey: ["rankings-preview"],
    queryFn: fetchRankings,
    refetchInterval: 600000,
  });

  const top10: RankedTeamData[] = data?.rankings?.slice(0, 10) || [];

  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <div>
          <h3 className="font-display text-lg font-bold uppercase tracking-wide">
            Power Rankings
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            DiamondBack Top 25
          </p>
        </div>
        <Link
          href="/rankings"
          className="text-xs text-brand-500 dark:text-blue-400 hover:underline font-medium"
        >
          Full Rankings &rarr;
        </Link>
      </CardHeader>
      <CardContent className="p-0">
        {isLoading && (
          <div className="p-4">
            <LoadingSkeleton lines={10} />
          </div>
        )}

        {top10.length > 0 && (
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {top10.map((team) => (
              <Link
                key={team.team.id}
                href={`/teams/${team.team.id}`}
                className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition"
              >
                <span className="w-6 text-sm font-bold text-gray-400 dark:text-gray-500 text-right tabular-nums">
                  {team.rank}
                </span>
                <div className="w-6 h-6 rounded-full flex-shrink-0 overflow-hidden bg-gray-100 dark:bg-gray-800">
                  {team.team.logo && (
                    <img
                      src={team.team.logo}
                      alt={team.team.name}
                      className="w-6 h-6 object-contain"
                      loading="lazy"
                    />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-sm font-semibold truncate block">
                    {team.team.name}
                  </span>
                </div>
                <span className="text-xs text-gray-500 dark:text-gray-400 tabular-nums">
                  {team.record}
                </span>
                <TrendIndicator trend={team.trend} change={team.change} />
              </Link>
            ))}
          </div>
        )}

        {!isLoading && top10.length === 0 && (
          <div className="p-6 text-center text-gray-500 text-sm">
            Rankings will be available once the season starts.
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function TrendIndicator({
  trend,
  change,
}: {
  trend: string;
  change: number;
}) {
  if (trend === "up") {
    return (
      <Badge variant="up" className="text-[10px] min-w-[32px] justify-center">
        +{change}
      </Badge>
    );
  }
  if (trend === "down") {
    return (
      <Badge variant="down" className="text-[10px] min-w-[32px] justify-center">
        {change}
      </Badge>
    );
  }
  if (trend === "new") {
    return (
      <Badge variant="new" className="text-[10px]">
        NEW
      </Badge>
    );
  }
  return (
    <Badge variant="same" className="text-[10px] min-w-[32px] justify-center">
      —
    </Badge>
  );
}
