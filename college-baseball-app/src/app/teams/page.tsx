"use client";

import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/Card";
import { Select } from "@/components/ui/Select";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { D1_CONFERENCES } from "@/lib/utils/conferences";

async function fetchTeams() {
  const res = await fetch("/api/teams");
  if (!res.ok) throw new Error("Failed");
  return (await res.json()).data;
}

export default function TeamsPage() {
  const [search, setSearch] = useState("");
  const [conferenceFilter, setConferenceFilter] = useState("all");
  const { data: teams, isLoading } = useQuery({
    queryKey: ["all-teams"],
    queryFn: fetchTeams,
    staleTime: 3600000,
  });

  const filtered = useMemo(() => {
    let list = teams || [];
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (t: any) =>
          t.name?.toLowerCase().includes(q) ||
          t.abbreviation?.toLowerCase().includes(q)
      );
    }
    if (conferenceFilter !== "all") {
      list = list.filter(
        (t: any) =>
          t.conference === conferenceFilter ||
          t.conference?.includes(conferenceFilter)
      );
    }
    return list;
  }, [teams, search, conferenceFilter]);

  // Group by conference
  const grouped = useMemo(() => {
    const map = new Map<string, any[]>();
    for (const team of filtered) {
      const conf = team.conference || "Independent";
      if (!map.has(conf)) map.set(conf, []);
      map.get(conf)!.push(team);
    }
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [filtered]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold uppercase tracking-wide">
          All Teams
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
          Browse all 300+ NCAA Division I baseball programs
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="relative flex-1 max-w-xs">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search teams..."
            className="w-full px-4 py-2 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 dark:text-white pl-9"
          />
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>

        <Select
          value={conferenceFilter}
          onChange={setConferenceFilter}
          options={[
            { value: "all", label: "All Conferences" },
            ...D1_CONFERENCES.map((c) => ({
              value: c.name,
              label: c.abbreviation,
            })),
          ]}
        />

        <span className="text-sm text-gray-500">
          {filtered.length} team{filtered.length !== 1 ? "s" : ""}
        </span>
      </div>

      {isLoading && <LoadingSpinner />}

      {/* Teams grouped by conference */}
      <div className="space-y-8">
        {grouped.map(([conference, confTeams]) => (
          <div key={conference}>
            <h2 className="font-display text-lg font-bold uppercase tracking-wide mb-3 text-gray-700 dark:text-gray-300">
              {conference}
              <span className="text-sm text-gray-400 font-normal ml-2">
                ({confTeams.length})
              </span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {confTeams
                .sort((a: any, b: any) => a.name.localeCompare(b.name))
                .map((team: any) => (
                  <Link key={team.id} href={`/teams/${team.id}`}>
                    <Card
                      hover
                      className="p-3 flex items-center gap-3"
                    >
                      <div
                        className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 overflow-hidden"
                        style={{
                          backgroundColor: team.color
                            ? `${team.color}15`
                            : "#f3f4f6",
                        }}
                      >
                        {team.logo ? (
                          <img
                            src={team.logo}
                            alt={team.name}
                            className="w-8 h-8 object-contain"
                            loading="lazy"
                          />
                        ) : (
                          <span
                            className="text-xs font-bold"
                            style={{ color: team.color || "#6b7280" }}
                          >
                            {team.abbreviation?.slice(0, 3)}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold text-sm truncate">
                          {team.name}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          {team.record || "0-0"}
                        </div>
                      </div>
                    </Card>
                  </Link>
                ))}
            </div>
          </div>
        ))}
      </div>

      {!isLoading && filtered.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <p className="text-lg font-medium">No teams found</p>
          <p className="text-sm mt-1">Try a different search or filter.</p>
        </div>
      )}
    </div>
  );
}
