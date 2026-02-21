"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Card, CardHeader, CardContent } from "@/components/ui/Card";
import { Tabs } from "@/components/ui/Tabs";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

async function fetchStatLeaders(category?: string) {
  const params = category ? `?category=${category}` : "";
  const res = await fetch(`/api/stats/leaders${params}`);
  if (!res.ok) throw new Error("Failed");
  return (await res.json()).data;
}

async function fetchRankings() {
  const res = await fetch("/api/rankings?type=custom");
  if (!res.ok) return null;
  return (await res.json()).data;
}

export default function StatsPage() {
  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ["stats-leaders"],
    queryFn: () => fetchStatLeaders(),
    staleTime: 600000,
  });

  const { data: rankingsData } = useQuery({
    queryKey: ["rankings-for-stats"],
    queryFn: fetchRankings,
    staleTime: 600000,
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold uppercase tracking-wide">
          Stats & Leaders
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
          Top performers and team statistics across NCAA Division I baseball
        </p>
      </div>

      <Tabs
        tabs={[
          { id: "leaders", label: "Individual Leaders" },
          { id: "team", label: "Team Rankings" },
        ]}
      >
        {(tab) => {
          if (tab === "leaders") {
            if (statsLoading) return <LoadingSpinner />;
            return <IndividualLeaders data={statsData} />;
          }
          return <TeamStats data={rankingsData} />;
        }}
      </Tabs>
    </div>
  );
}

function IndividualLeaders({ data }: { data: any }) {
  const categories = data?.categories || [];

  if (categories.length === 0) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="text-center py-12">
            <p className="text-gray-500 font-medium">Stat leaders loading</p>
            <p className="text-sm text-gray-400 mt-1">
              Individual player statistics will populate as the season progresses.
              Check the Team Rankings tab for current team performance data.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {categories.map((category: any) => (
        <Card key={category.name}>
          <CardHeader>
            <h2 className="font-display text-lg font-bold uppercase tracking-wide">
              {category.displayName || category.name}
            </h2>
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            <table className="stat-table">
              <thead>
                <tr>
                  <th className="w-10 text-center">#</th>
                  <th>Player</th>
                  <th className="text-center">Team</th>
                  <th className="text-center">Value</th>
                </tr>
              </thead>
              <tbody>
                {(category.leaders || []).map((leader: any) => (
                  <tr key={leader.id || leader.rank}>
                    <td className="text-center text-gray-400 font-medium">
                      {leader.rank}
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        {leader.headshot && (
                          <img
                            src={leader.headshot}
                            alt=""
                            className="w-7 h-7 rounded-full object-cover"
                            loading="lazy"
                          />
                        )}
                        <div>
                          <div className="font-semibold text-sm">{leader.name}</div>
                          {leader.position && (
                            <div className="text-[10px] text-gray-400">{leader.position}</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="text-center">
                      {leader.teamId ? (
                        <Link
                          href={`/teams/${leader.teamId}`}
                          className="flex items-center gap-1 justify-center hover:text-brand-500 transition"
                        >
                          {leader.teamLogo && (
                            <img src={leader.teamLogo} alt="" className="w-4 h-4 object-contain" />
                          )}
                          <span className="text-xs">{leader.teamAbbr || leader.team}</span>
                        </Link>
                      ) : (
                        <span className="text-xs text-gray-500">{leader.team}</span>
                      )}
                    </td>
                    <td className="text-center font-bold tabular-nums text-brand-500">
                      {leader.displayValue}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function TeamStats({ data }: { data: any }) {
  const rankings = data?.rankings || [];

  if (rankings.length === 0) {
    return (
      <Card>
        <CardContent className="text-center py-12">
          <p className="text-gray-500 font-medium">Team stats loading</p>
          <p className="text-sm text-gray-400 mt-1">
            Team performance data will appear once enough games have been played.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Best Records */}
      <Card>
        <CardHeader>
          <h2 className="font-display text-lg font-bold uppercase tracking-wide">
            Best Records
          </h2>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <table className="stat-table">
            <thead>
              <tr>
                <th className="w-10 text-center">#</th>
                <th>Team</th>
                <th className="text-center">Record</th>
                <th className="text-center">Conference</th>
                <th className="text-center">Points</th>
              </tr>
            </thead>
            <tbody>
              {rankings.map((team: any, idx: number) => (
                <tr key={team.team.id}>
                  <td className="text-center text-gray-400 font-medium">{idx + 1}</td>
                  <td>
                    <Link
                      href={`/teams/${team.team.id}`}
                      className="flex items-center gap-2 hover:text-brand-500 transition"
                    >
                      {team.team.logo && (
                        <img src={team.team.logo} alt="" className="w-6 h-6 object-contain" loading="lazy" />
                      )}
                      <span className="font-semibold text-sm">{team.team.name}</span>
                    </Link>
                  </td>
                  <td className="text-center tabular-nums font-bold">{team.record}</td>
                  <td className="text-center text-xs text-gray-500">{team.team.conference}</td>
                  <td className="text-center tabular-nums font-medium text-brand-500">{team.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
