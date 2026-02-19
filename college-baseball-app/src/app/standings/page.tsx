"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Card, CardHeader, CardContent } from "@/components/ui/Card";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Select } from "@/components/ui/Select";
import { Tabs } from "@/components/ui/Tabs";
import { formatPct, formatGB, formatStreak } from "@/lib/utils/format";
import { D1_CONFERENCES, POWER_CONFERENCES, TIEBREAKER_RULES } from "@/lib/utils/conferences";

async function fetchStandings() {
  const res = await fetch("/api/standings");
  if (!res.ok) throw new Error("Failed to fetch standings");
  const json = await res.json();
  return json.data;
}

export default function StandingsPage() {
  const [conferenceFilter, setConferenceFilter] = useState("all");
  const { data: standings, isLoading } = useQuery({
    queryKey: ["standings"],
    queryFn: fetchStandings,
    refetchInterval: 300000,
  });

  const allStandings = standings || [];
  const powerStandings = allStandings.filter((s: any) =>
    POWER_CONFERENCES.some(
      (pc) =>
        s.abbreviation === pc ||
        s.conference.toLowerCase().includes(
          pc.replace("B1G", "big ten").replace("B12", "big 12").replace("Pac-12", "pac-12").toLowerCase()
        )
    )
  );

  const filteredStandings =
    conferenceFilter === "all"
      ? allStandings
      : conferenceFilter === "power"
      ? powerStandings
      : allStandings.filter(
          (s: any) => s.abbreviation === conferenceFilter || s.conference === conferenceFilter
        );

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold uppercase tracking-wide">
          Conference Standings
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
          Full standings for all 30 NCAA Division I baseball conferences
        </p>
      </div>

      <Tabs
        tabs={[
          { id: "standings", label: "Standings" },
          { id: "tiebreakers", label: "Tiebreaker Rules" },
        ]}
      >
        {(activeTab) =>
          activeTab === "standings" ? (
            <>
              {/* Filters */}
              <div className="flex flex-wrap items-center gap-3 mb-6">
                <Select
                  value={conferenceFilter}
                  onChange={setConferenceFilter}
                  options={[
                    { value: "all", label: "All Conferences" },
                    { value: "power", label: "Power Conferences" },
                    ...D1_CONFERENCES.map((c) => ({
                      value: c.abbreviation,
                      label: `${c.abbreviation} - ${c.name}`,
                    })),
                  ]}
                />
                <span className="text-sm text-gray-500">
                  Showing {filteredStandings.length} conference
                  {filteredStandings.length !== 1 ? "s" : ""}
                </span>
              </div>

              {isLoading && <LoadingSpinner />}

              <div className="space-y-6">
                {filteredStandings.map((conf: any) => (
                  <ConferenceStandingsTable
                    key={conf.conference}
                    conference={conf.conference}
                    abbreviation={conf.abbreviation}
                    teams={conf.teams}
                  />
                ))}
              </div>

              {!isLoading && filteredStandings.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                  <p className="text-lg font-medium">No standings available</p>
                  <p className="text-sm mt-1">
                    Standings will populate once games are played.
                  </p>
                </div>
              )}
            </>
          ) : (
            <TiebreakerInfo />
          )
        }
      </Tabs>
    </div>
  );
}

function ConferenceStandingsTable({
  conference,
  abbreviation,
  teams,
}: {
  conference: string;
  abbreviation: string;
  teams: any[];
}) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold uppercase tracking-wide">
              {conference}
            </h2>
            <span className="text-xs text-gray-500">{abbreviation}</span>
          </div>
          <span className="text-xs text-gray-400">
            {teams.length} teams
          </span>
        </div>
      </CardHeader>
      <CardContent className="p-0 overflow-x-auto">
        <table className="stat-table">
          <thead>
            <tr>
              <th className="w-8 text-center">#</th>
              <th>Team</th>
              <th className="text-center">Conf W</th>
              <th className="text-center">Conf L</th>
              <th className="text-center">Conf %</th>
              <th className="text-center">GB</th>
              <th className="text-center">Overall W</th>
              <th className="text-center">Overall L</th>
              <th className="text-center">Overall %</th>
            </tr>
          </thead>
          <tbody>
            {teams.map((team: any) => (
              <tr key={team.team.id}>
                <td className="text-center text-gray-400 font-medium">
                  {team.rank}
                </td>
                <td>
                  <Link
                    href={`/teams/${team.team.id}`}
                    className="flex items-center gap-2 hover:text-brand-500 dark:hover:text-blue-400 transition"
                  >
                    {team.team.logo && (
                      <img
                        src={team.team.logo}
                        alt=""
                        className="w-5 h-5 object-contain flex-shrink-0"
                        loading="lazy"
                      />
                    )}
                    <span className="font-medium text-sm">
                      {team.team.name}
                    </span>
                  </Link>
                </td>
                <td className="text-center tabular-nums">{team.confWins}</td>
                <td className="text-center tabular-nums">{team.confLosses}</td>
                <td className="text-center tabular-nums font-medium">
                  {formatPct(team.confPct)}
                </td>
                <td className="text-center tabular-nums text-gray-500">
                  {formatGB(team.gamesBack)}
                </td>
                <td className="text-center tabular-nums">{team.overallWins}</td>
                <td className="text-center tabular-nums">
                  {team.overallLosses}
                </td>
                <td className="text-center tabular-nums">
                  {formatPct(team.overallPct)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}

function TiebreakerInfo() {
  return (
    <div className="max-w-3xl space-y-6">
      <Card>
        <CardHeader>
          <h2 className="font-display text-lg font-bold uppercase tracking-wide">
            General Tiebreaker Procedures
          </h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            When two or more teams are tied in conference standings, the
            following criteria are generally applied in order to break the tie.
            Each conference may have slightly different rules.
          </p>
          <ol className="space-y-2">
            {TIEBREAKER_RULES.general.map((rule, i) => (
              <li key={i} className="text-sm flex gap-2">
                <span className="text-brand-500 font-bold">{rule.split(".")[0]}.</span>
                <span>{rule.split(". ").slice(1).join(". ")}</span>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="font-display text-lg font-bold uppercase tracking-wide">
            Important Notes
          </h2>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {TIEBREAKER_RULES.notes.map((note, i) => (
              <li key={i} className="text-sm flex gap-2">
                <span className="text-accent-gold mt-1">&#9679;</span>
                <span className="text-gray-600 dark:text-gray-400">{note}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="font-display text-lg font-bold uppercase tracking-wide">
            NCAA Tournament Selection
          </h2>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
          <p>
            <strong className="text-gray-900 dark:text-white">64 teams</strong>{" "}
            make the NCAA Tournament. 29 conference champions receive automatic
            bids, while 35 at-large bids are selected by the NCAA Division I
            Baseball Committee.
          </p>
          <p>
            The committee uses <strong className="text-gray-900 dark:text-white">RPI</strong> (Rating
            Percentage Index), strength of schedule, head-to-head results,
            results against common opponents, and other factors to select and
            seed the field.
          </p>
          <p>
            The top <strong className="text-gray-900 dark:text-white">16 national seeds</strong> host
            regionals. Regional winners advance to Super Regionals (best-of-3),
            and those 8 winners advance to the College World Series in{" "}
            <strong className="text-gray-900 dark:text-white">Omaha, Nebraska</strong>.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
