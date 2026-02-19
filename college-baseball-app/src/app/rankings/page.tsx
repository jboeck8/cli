"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Card, CardHeader, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Tabs } from "@/components/ui/Tabs";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

async function fetchCustomRankings() {
  const res = await fetch("/api/rankings?type=custom");
  if (!res.ok) throw new Error("Failed");
  return (await res.json()).data;
}

async function fetchOfficialRankings() {
  const res = await fetch("/api/rankings?type=official");
  if (!res.ok) throw new Error("Failed");
  return (await res.json()).data;
}

export default function RankingsPage() {
  const { data: custom, isLoading: customLoading } = useQuery({
    queryKey: ["rankings-custom"],
    queryFn: fetchCustomRankings,
  });

  const { data: official, isLoading: officialLoading } = useQuery({
    queryKey: ["rankings-official"],
    queryFn: fetchOfficialRankings,
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold uppercase tracking-wide">
          Rankings
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
          Custom power rankings and official polls
        </p>
      </div>

      <Tabs
        tabs={[
          { id: "custom", label: "DiamondBack Power Rankings" },
          { id: "official", label: "Official Polls" },
          { id: "methodology", label: "Methodology" },
        ]}
      >
        {(tab) => {
          if (tab === "custom") {
            if (customLoading) return <LoadingSpinner />;
            return <CustomRankingsTable data={custom} />;
          }
          if (tab === "official") {
            if (officialLoading) return <LoadingSpinner />;
            return <OfficialRankingsView data={official} />;
          }
          return <Methodology />;
        }}
      </Tabs>
    </div>
  );
}

function CustomRankingsTable({ data }: { data: any }) {
  const rankings = data?.rankings || [];

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-bold uppercase tracking-wide text-accent-gold">
                DiamondBack Power Rankings
              </h2>
              <p className="text-xs text-gray-500 mt-1">{data?.description}</p>
            </div>
            <Badge variant="new">Custom Algorithm</Badge>
          </div>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <table className="stat-table">
            <thead>
              <tr>
                <th className="w-10 text-center">Rank</th>
                <th className="w-10 text-center">Trend</th>
                <th>Team</th>
                <th className="text-center">Record</th>
                <th className="text-center">Conference</th>
                <th className="text-center">Points</th>
                <th className="text-center hidden md:table-cell">Win%</th>
                <th className="text-center hidden md:table-cell">SOS</th>
                <th className="text-center hidden lg:table-cell">RPI</th>
                <th className="text-center hidden lg:table-cell">Quality W</th>
              </tr>
            </thead>
            <tbody>
              {rankings.map((team: any) => (
                <tr key={team.team.id}>
                  <td className="text-center">
                    <span className="font-display text-lg font-bold text-brand-500">
                      {team.rank}
                    </span>
                  </td>
                  <td className="text-center">
                    <TrendBadge trend={team.trend} change={team.change} />
                  </td>
                  <td>
                    <Link
                      href={`/teams/${team.team.id}`}
                      className="flex items-center gap-2 hover:text-brand-500 transition"
                    >
                      {team.team.logo && (
                        <img
                          src={team.team.logo}
                          alt=""
                          className="w-6 h-6 object-contain"
                          loading="lazy"
                        />
                      )}
                      <span className="font-semibold">{team.team.name}</span>
                    </Link>
                  </td>
                  <td className="text-center tabular-nums font-medium">
                    {team.record}
                  </td>
                  <td className="text-center text-xs text-gray-500">
                    {team.team.conference}
                  </td>
                  <td className="text-center tabular-nums font-bold text-brand-500">
                    {team.points}
                  </td>
                  <td className="text-center tabular-nums hidden md:table-cell">
                    {(team.breakdown?.winPctScore * 100)?.toFixed(1) || "-"}
                  </td>
                  <td className="text-center tabular-nums hidden md:table-cell">
                    {(team.breakdown?.sosScore * 100)?.toFixed(1) || "-"}
                  </td>
                  <td className="text-center tabular-nums hidden lg:table-cell">
                    {(team.breakdown?.rpiScore * 100)?.toFixed(1) || "-"}
                  </td>
                  <td className="text-center tabular-nums hidden lg:table-cell">
                    {(team.breakdown?.qualityWinScore * 100)?.toFixed(1) || "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {rankings.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          Rankings will be available once the season starts and enough games have been played.
        </div>
      )}
    </div>
  );
}

function OfficialRankingsView({ data }: { data: any }) {
  return (
    <Card>
      <CardHeader>
        <h2 className="font-display text-lg font-bold uppercase tracking-wide">
          Official NCAA Polls
        </h2>
      </CardHeader>
      <CardContent>
        {data ? (
          <pre className="text-sm whitespace-pre-wrap text-gray-600 dark:text-gray-400">
            {JSON.stringify(data, null, 2)}
          </pre>
        ) : (
          <p className="text-gray-500 text-sm">
            Official poll data will be available once the season polling begins.
            Check back after the first full week of the season.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function Methodology() {
  const weights = [
    { name: "Winning Percentage", weight: "20%", description: "Blend of overall (60%) and conference (40%) winning percentage" },
    { name: "Strength of Schedule", weight: "20%", description: "Based on opponents' winning percentages, weighted by recency" },
    { name: "RPI Score", weight: "15%", description: "Rating Percentage Index: 25% team WP + 50% opponent WP + 25% opponent's opponent WP" },
    { name: "Quality Wins", weight: "15%", description: "Wins against top-50 RPI teams, normalized across all teams" },
    { name: "Run Differential", weight: "10%", description: "Per-game run differential, normalized to 0-1 scale" },
    { name: "Recent Performance", weight: "10%", description: "Last 10 games winning percentage, emphasizing current form" },
    { name: "Road/Neutral Wins", weight: "5%", description: "Winning percentage in away and neutral-site games" },
    { name: "Bad Loss Penalty", weight: "-5%", description: "Losses to sub-200 RPI teams. Each bad loss reduces score." },
  ];

  return (
    <div className="max-w-3xl space-y-6">
      <Card>
        <CardHeader>
          <h2 className="font-display text-xl font-bold uppercase tracking-wide text-accent-gold">
            DiamondBack Power Rankings Methodology
          </h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Our custom ranking system uses a weighted composite score based on 8
            factors. Each factor is normalized to a 0-1 scale, then multiplied by
            its weight. The final composite score determines the ranking.
          </p>

          <div className="space-y-3">
            {weights.map((w) => (
              <div
                key={w.name}
                className="flex gap-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
              >
                <div className="min-w-[48px] text-right">
                  <span
                    className={`font-display text-lg font-bold ${
                      w.weight.startsWith("-")
                        ? "text-red-500"
                        : "text-brand-500"
                    }`}
                  >
                    {w.weight}
                  </span>
                </div>
                <div>
                  <div className="font-semibold text-sm">{w.name}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    {w.description}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-100 dark:border-blue-800">
            <h3 className="font-semibold text-sm text-brand-500 mb-1">
              About RPI Calculation
            </h3>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              <strong>RPI = (WP x 0.25) + (OWP x 0.50) + (OOWP x 0.25)</strong>
              <br />
              WP = Team winning percentage, OWP = Opponents&apos; winning
              percentage, OOWP = Opponents&apos; opponents&apos; winning percentage.
              The NCAA uses RPI as a primary tool for tournament selection.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function TrendBadge({ trend, change }: { trend: string; change: number }) {
  if (trend === "up")
    return <Badge variant="up">&#9650; {change}</Badge>;
  if (trend === "down")
    return <Badge variant="down">&#9660; {Math.abs(change)}</Badge>;
  if (trend === "new")
    return <Badge variant="new">NEW</Badge>;
  return <Badge variant="same">—</Badge>;
}
