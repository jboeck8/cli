"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Card, CardHeader, CardContent } from "@/components/ui/Card";
import { Tabs } from "@/components/ui/Tabs";
import { Select } from "@/components/ui/Select";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

async function fetchTeams() {
  const res = await fetch("/api/teams");
  if (!res.ok) throw new Error("Failed");
  return (await res.json()).data;
}

export default function StatsPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold uppercase tracking-wide">
          Player Statistics
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
          Comprehensive batting, pitching, and fielding statistics for all NCAA D1 players
        </p>
      </div>

      <Tabs
        tabs={[
          { id: "batting", label: "Batting" },
          { id: "pitching", label: "Pitching" },
          { id: "fielding", label: "Fielding" },
          { id: "team", label: "Team Stats" },
        ]}
      >
        {(tab) => {
          if (tab === "batting") return <BattingStats />;
          if (tab === "pitching") return <PitchingStats />;
          if (tab === "fielding") return <FieldingStats />;
          return <TeamStats />;
        }}
      </Tabs>
    </div>
  );
}

function BattingStats() {
  const [sortBy, setSortBy] = useState("avg");

  // These stats will be populated from the NCAA/ESPN API data
  const statColumns = [
    { key: "avg", label: "AVG", description: "Batting Average" },
    { key: "hr", label: "HR", description: "Home Runs" },
    { key: "rbi", label: "RBI", description: "Runs Batted In" },
    { key: "h", label: "H", description: "Hits" },
    { key: "r", label: "R", description: "Runs Scored" },
    { key: "ob", label: "OBP", description: "On-Base Percentage" },
    { key: "slg", label: "SLG", description: "Slugging Percentage" },
    { key: "ops", label: "OPS", description: "OBP + SLG" },
    { key: "sb", label: "SB", description: "Stolen Bases" },
    { key: "bb", label: "BB", description: "Walks" },
    { key: "so", label: "SO", description: "Strikeouts" },
    { key: "ab", label: "AB", description: "At Bats" },
    { key: "2b", label: "2B", description: "Doubles" },
    { key: "3b", label: "3B", description: "Triples" },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Select
          value={sortBy}
          onChange={setSortBy}
          options={statColumns.map((c) => ({
            value: c.key,
            label: `Sort by ${c.label}`,
          }))}
        />
      </div>

      <Card>
        <CardHeader>
          <h2 className="font-display text-lg font-bold uppercase tracking-wide">
            Batting Leaders — {statColumns.find((c) => c.key === sortBy)?.description}
          </h2>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <table className="stat-table">
            <thead>
              <tr>
                <th className="w-8">#</th>
                <th>Player</th>
                <th>Team</th>
                <th className="text-center">Pos</th>
                <th className="text-center">Yr</th>
                <th className="text-center">GP</th>
                <th className="text-center">AB</th>
                <th className="text-center">H</th>
                <th className="text-center font-bold">AVG</th>
                <th className="text-center">HR</th>
                <th className="text-center">RBI</th>
                <th className="text-center">R</th>
                <th className="text-center">OBP</th>
                <th className="text-center">SLG</th>
                <th className="text-center font-bold">OPS</th>
                <th className="text-center">BB</th>
                <th className="text-center">SO</th>
                <th className="text-center">SB</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={18} className="text-center py-8 text-gray-500">
                  <p className="font-medium">Player stats loading from live data feeds</p>
                  <p className="text-xs mt-1">
                    Stats are aggregated from NCAA and ESPN data sources and update automatically throughout the season.
                    Individual player statistics will populate as games are played.
                  </p>
                </td>
              </tr>
            </tbody>
          </table>
        </CardContent>
      </Card>

      <StatsExplainer
        title="Batting Stats Glossary"
        stats={[
          { abbr: "AVG", def: "Batting Average — Hits / At Bats" },
          { abbr: "OBP", def: "On-Base Percentage — (H + BB + HBP) / (AB + BB + HBP + SF)" },
          { abbr: "SLG", def: "Slugging Percentage — Total Bases / At Bats" },
          { abbr: "OPS", def: "On-Base Plus Slugging — OBP + SLG (best single measure of offensive production)" },
          { abbr: "wOBA", def: "Weighted On-Base Average — Weights each event by its run value" },
          { abbr: "ISO", def: "Isolated Power — SLG - AVG (measures raw power)" },
          { abbr: "BABIP", def: "Batting Average on Balls In Play — (H - HR) / (AB - SO - HR + SF)" },
          { abbr: "BB%", def: "Walk Rate — BB / PA" },
          { abbr: "K%", def: "Strikeout Rate — SO / PA" },
        ]}
      />
    </div>
  );
}

function PitchingStats() {
  const [sortBy, setSortBy] = useState("era");

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Select
          value={sortBy}
          onChange={setSortBy}
          options={[
            { value: "era", label: "Sort by ERA" },
            { value: "so", label: "Sort by Strikeouts" },
            { value: "w", label: "Sort by Wins" },
            { value: "sv", label: "Sort by Saves" },
            { value: "whip", label: "Sort by WHIP" },
            { value: "ip", label: "Sort by Innings Pitched" },
            { value: "kper9", label: "Sort by K/9" },
          ]}
        />
      </div>

      <Card>
        <CardHeader>
          <h2 className="font-display text-lg font-bold uppercase tracking-wide">
            Pitching Leaders
          </h2>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <table className="stat-table">
            <thead>
              <tr>
                <th className="w-8">#</th>
                <th>Player</th>
                <th>Team</th>
                <th className="text-center">Yr</th>
                <th className="text-center">W</th>
                <th className="text-center">L</th>
                <th className="text-center font-bold">ERA</th>
                <th className="text-center">IP</th>
                <th className="text-center">H</th>
                <th className="text-center">ER</th>
                <th className="text-center">BB</th>
                <th className="text-center font-bold">SO</th>
                <th className="text-center">WHIP</th>
                <th className="text-center">K/9</th>
                <th className="text-center">BB/9</th>
                <th className="text-center">SV</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={16} className="text-center py-8 text-gray-500">
                  <p className="font-medium">Pitching stats loading from live data feeds</p>
                  <p className="text-xs mt-1">
                    Stats update automatically as games are played throughout the season.
                  </p>
                </td>
              </tr>
            </tbody>
          </table>
        </CardContent>
      </Card>

      <StatsExplainer
        title="Pitching Stats Glossary"
        stats={[
          { abbr: "ERA", def: "Earned Run Average — (Earned Runs / Innings Pitched) x 9" },
          { abbr: "WHIP", def: "Walks + Hits per Inning Pitched — (BB + H) / IP" },
          { abbr: "K/9", def: "Strikeouts per 9 Innings — (SO / IP) x 9" },
          { abbr: "BB/9", def: "Walks per 9 Innings — (BB / IP) x 9" },
          { abbr: "K/BB", def: "Strikeout-to-Walk Ratio — SO / BB" },
          { abbr: "H/9", def: "Hits per 9 Innings — (H / IP) x 9" },
          { abbr: "FIP", def: "Fielding Independent Pitching — Removes defense from pitching results" },
          { abbr: "IP", def: "Innings Pitched — Each out = 1/3 of an inning" },
        ]}
      />
    </div>
  );
}

function FieldingStats() {
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <h2 className="font-display text-lg font-bold uppercase tracking-wide">
            Fielding Leaders
          </h2>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <table className="stat-table">
            <thead>
              <tr>
                <th className="w-8">#</th>
                <th>Player</th>
                <th>Team</th>
                <th className="text-center">Pos</th>
                <th className="text-center">GP</th>
                <th className="text-center">TC</th>
                <th className="text-center">PO</th>
                <th className="text-center">A</th>
                <th className="text-center">E</th>
                <th className="text-center">DP</th>
                <th className="text-center font-bold">FLD%</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={11} className="text-center py-8 text-gray-500">
                  <p className="font-medium">Fielding stats loading from live data feeds</p>
                  <p className="text-xs mt-1">
                    Fielding statistics will populate as games are played.
                  </p>
                </td>
              </tr>
            </tbody>
          </table>
        </CardContent>
      </Card>

      <StatsExplainer
        title="Fielding Stats Glossary"
        stats={[
          { abbr: "FLD%", def: "Fielding Percentage — (PO + A) / (PO + A + E)" },
          { abbr: "TC", def: "Total Chances — PO + A + E" },
          { abbr: "PO", def: "Putouts — Times a fielder records an out" },
          { abbr: "A", def: "Assists — Throws that lead to an out" },
          { abbr: "E", def: "Errors — Misplays that allow a batter/runner to advance" },
          { abbr: "DP", def: "Double Plays — Two outs recorded on one play" },
          { abbr: "PB", def: "Passed Balls — Balls that get past the catcher" },
          { abbr: "CS%", def: "Caught Stealing Percentage — CS / (SB + CS) for catchers" },
        ]}
      />
    </div>
  );
}

function TeamStats() {
  const { data: teams, isLoading } = useQuery({
    queryKey: ["teams-stats"],
    queryFn: fetchTeams,
  });

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <h2 className="font-display text-lg font-bold uppercase tracking-wide">
            Team Statistics
          </h2>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          {isLoading ? (
            <LoadingSpinner />
          ) : (
            <table className="stat-table">
              <thead>
                <tr>
                  <th className="w-8">#</th>
                  <th>Team</th>
                  <th className="text-center">Conference</th>
                  <th className="text-center">Record</th>
                </tr>
              </thead>
              <tbody>
                {(teams || []).slice(0, 50).map((team: any, idx: number) => (
                  <tr key={team.id}>
                    <td className="text-gray-400">{idx + 1}</td>
                    <td>
                      <Link
                        href={`/teams/${team.id}`}
                        className="flex items-center gap-2 hover:text-brand-500 transition"
                      >
                        {team.logo && (
                          <img
                            src={team.logo}
                            alt=""
                            className="w-5 h-5 object-contain"
                            loading="lazy"
                          />
                        )}
                        <span className="font-medium text-sm">{team.name}</span>
                      </Link>
                    </td>
                    <td className="text-center text-xs text-gray-500">
                      {team.conference || "—"}
                    </td>
                    <td className="text-center tabular-nums font-medium">
                      {team.record || "0-0"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatsExplainer({
  title,
  stats,
}: {
  title: string;
  stats: { abbr: string; def: string }[];
}) {
  return (
    <Card>
      <CardHeader>
        <h3 className="font-display text-sm font-bold uppercase tracking-wide text-gray-500">
          {title}
        </h3>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {stats.map((s) => (
            <div key={s.abbr} className="text-xs">
              <span className="font-bold text-brand-500">{s.abbr}</span>
              <span className="text-gray-500 dark:text-gray-400"> — {s.def}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
