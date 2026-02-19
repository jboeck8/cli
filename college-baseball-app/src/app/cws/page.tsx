"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Card, CardHeader, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Tabs } from "@/components/ui/Tabs";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

async function fetchCWSData() {
  const res = await fetch("/api/cws");
  if (!res.ok) throw new Error("Failed");
  return (await res.json()).data;
}

export default function CWSPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["cws"],
    queryFn: fetchCWSData,
    refetchInterval: 300000,
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Hero */}
      <div className="bg-gradient-to-r from-brand-700 via-brand-600 to-brand-500 rounded-xl p-6 md:p-8 text-white mb-8">
        <div className="max-w-3xl">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-accent-gold font-display text-sm font-bold uppercase tracking-widest">
              Road to Omaha
            </span>
            <Badge variant="live" pulse>
              LIVE PROJECTIONS
            </Badge>
          </div>
          <h1 className="font-display text-3xl md:text-4xl font-bold tracking-tight">
            College World Series 2026
          </h1>
          <p className="text-blue-200 mt-2 text-sm">
            Charles Schwab Field, Omaha, Nebraska — Live tournament projections
            based on current team performance, RPI, and strength of schedule.
          </p>
        </div>
      </div>

      {isLoading && <LoadingSpinner />}

      {data && (
        <Tabs
          tabs={[
            { id: "projections", label: "Field of 64 Projections" },
            { id: "seeds", label: "National Seeds" },
            { id: "autobids", label: "Auto-Bid Tracker" },
            { id: "bubble", label: "Bubble Watch" },
            { id: "format", label: "Tournament Format" },
          ]}
        >
          {(tab) => {
            if (tab === "projections") return <ProjectedField data={data} />;
            if (tab === "seeds") return <NationalSeeds data={data} />;
            if (tab === "autobids") return <AutoBidTracker data={data} />;
            if (tab === "bubble") return <BubbleWatch data={data} />;
            return <TournamentFormat data={data} />;
          }}
        </Tabs>
      )}
    </div>
  );
}

function ProjectedField({ data }: { data: any }) {
  const projected = data.projectedField || [];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <StatBox label="Total Teams" value="64" />
        <StatBox label="Auto Bids" value="29" />
        <StatBox label="At-Large" value="35" />
        <StatBox label="Nat'l Seeds" value="16" />
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold uppercase tracking-wide">
              Projected Field of 64
            </h2>
            <span className="text-xs text-gray-500">
              Updated: {new Date(data.lastUpdated).toLocaleDateString()}
            </span>
          </div>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <table className="stat-table">
            <thead>
              <tr>
                <th className="w-8">#</th>
                <th>Team</th>
                <th className="text-center">Conference</th>
                <th className="text-center">Record</th>
                <th className="text-center">Win %</th>
                <th className="text-center">Projection</th>
              </tr>
            </thead>
            <tbody>
              {projected.map((team: any, idx: number) => (
                <tr key={team.id}>
                  <td className="text-gray-400 font-medium">{idx + 1}</td>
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
                    {team.conferenceAbbr || team.conference}
                  </td>
                  <td className="text-center tabular-nums">{team.record}</td>
                  <td className="text-center tabular-nums">
                    {(team.winPct * 100).toFixed(1)}%
                  </td>
                  <td className="text-center">
                    <Badge
                      variant={
                        team.projection === "National Seed"
                          ? "up"
                          : team.projection === "At-Large Bid"
                          ? "scheduled"
                          : "default"
                      }
                    >
                      {team.projection === "National Seed"
                        ? `#${team.seed} Seed`
                        : "At-Large"}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}

function NationalSeeds({ data }: { data: any }) {
  const seeds = data.nationalSeeds || [];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {seeds.map((team: any) => (
        <Card key={team.id} hover>
          <Link href={`/teams/${team.id}`} className="block p-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent-gold to-yellow-600 flex items-center justify-center text-white font-display text-xl font-bold flex-shrink-0">
                {team.seed}
              </div>
              <div className="flex items-center gap-3 flex-1 min-w-0">
                {team.logo && (
                  <img
                    src={team.logo}
                    alt={team.name}
                    className="w-10 h-10 object-contain"
                    loading="lazy"
                  />
                )}
                <div className="min-w-0">
                  <div className="font-bold text-lg truncate">{team.name}</div>
                  <div className="text-sm text-gray-500">
                    {team.conference} — {team.record} ({(team.winPct * 100).toFixed(1)}%)
                  </div>
                </div>
              </div>
              <Badge variant="up">HOST</Badge>
            </div>
          </Link>
        </Card>
      ))}

      {seeds.length === 0 && (
        <div className="col-span-2 text-center py-12 text-gray-500">
          National seed projections will be available as the season progresses.
        </div>
      )}
    </div>
  );
}

function AutoBidTracker({ data }: { data: any }) {
  const autoBids = data.autoBids || [];

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div>
            <h2 className="font-display text-lg font-bold uppercase tracking-wide">
              Conference Auto-Bid Leaders
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              29 conference tournament champions receive automatic bids to the NCAA Tournament.
              These are the current conference leaders projected to earn auto bids.
            </p>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {autoBids.map((bid: any) => (
              <div
                key={bid.conference}
                className="flex items-center gap-3 px-4 py-3"
              >
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm">{bid.conference}</div>
                </div>
                <Link
                  href={`/teams/${bid.leader.id}`}
                  className="flex items-center gap-2 hover:text-brand-500 transition"
                >
                  {bid.leader.logo && (
                    <img
                      src={bid.leader.logo}
                      alt=""
                      className="w-5 h-5 object-contain"
                      loading="lazy"
                    />
                  )}
                  <span className="text-sm font-medium">{bid.leader.name}</span>
                  <span className="text-xs text-gray-500 tabular-nums">
                    {bid.leader.record}
                  </span>
                </Link>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function BubbleWatch({ data }: { data: any }) {
  const bubble = data.bubbleTeams || [];
  const justOutside = data.justOutside || [];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div>
            <h2 className="font-display text-lg font-bold uppercase tracking-wide">
              Bubble Teams
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              These teams are on the fringe of the projected field of 64. Every game matters.
            </p>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <table className="stat-table">
            <thead>
              <tr>
                <th>Team</th>
                <th className="text-center">Conference</th>
                <th className="text-center">Record</th>
                <th className="text-center">Win %</th>
                <th className="text-center">Status</th>
              </tr>
            </thead>
            <tbody>
              {bubble.map((team: any) => (
                <tr key={team.id}>
                  <td>
                    <Link
                      href={`/teams/${team.id}`}
                      className="flex items-center gap-2 hover:text-brand-500 transition"
                    >
                      {team.logo && (
                        <img src={team.logo} alt="" className="w-5 h-5 object-contain" loading="lazy" />
                      )}
                      <span className="font-medium text-sm">{team.name}</span>
                    </Link>
                  </td>
                  <td className="text-center text-xs">{team.conference}</td>
                  <td className="text-center tabular-nums">{team.record}</td>
                  <td className="text-center tabular-nums">{(team.winPct * 100).toFixed(1)}%</td>
                  <td className="text-center">
                    <Badge variant="postponed">BUBBLE</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="font-display text-lg font-bold uppercase tracking-wide">
            Just Outside
          </h2>
        </CardHeader>
        <CardContent className="p-0">
          <table className="stat-table">
            <thead>
              <tr>
                <th>Team</th>
                <th className="text-center">Conference</th>
                <th className="text-center">Record</th>
                <th className="text-center">Win %</th>
              </tr>
            </thead>
            <tbody>
              {justOutside.map((team: any) => (
                <tr key={team.id}>
                  <td>
                    <Link
                      href={`/teams/${team.id}`}
                      className="flex items-center gap-2 hover:text-brand-500 transition"
                    >
                      {team.logo && (
                        <img src={team.logo} alt="" className="w-5 h-5 object-contain" loading="lazy" />
                      )}
                      <span className="font-medium text-sm">{team.name}</span>
                    </Link>
                  </td>
                  <td className="text-center text-xs">{team.conference}</td>
                  <td className="text-center tabular-nums">{team.record}</td>
                  <td className="text-center tabular-nums">{(team.winPct * 100).toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}

function TournamentFormat({ data }: { data: any }) {
  const format = data.tournamentFormat;

  return (
    <div className="max-w-3xl space-y-6">
      {/* Overview */}
      <Card>
        <CardHeader>
          <h2 className="font-display text-xl font-bold uppercase tracking-wide">
            NCAA Tournament Format
          </h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="p-4 bg-brand-50 dark:bg-brand-900/20 rounded-lg">
              <div className="font-display text-3xl font-bold text-brand-500">
                {format.totalTeams}
              </div>
              <div className="text-xs text-gray-500 mt-1">Total Teams</div>
            </div>
            <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <div className="font-display text-3xl font-bold text-accent-green">
                {format.autoBids}
              </div>
              <div className="text-xs text-gray-500 mt-1">Auto Bids</div>
            </div>
            <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
              <div className="font-display text-3xl font-bold text-accent-gold">
                {format.atLargeBids}
              </div>
              <div className="text-xs text-gray-500 mt-1">At-Large Bids</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tournament Rounds */}
      {format.rounds.map((round: any, idx: number) => (
        <Card key={round.name}>
          <CardContent>
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-brand-500 text-white flex items-center justify-center font-display font-bold text-lg flex-shrink-0">
                {idx + 1}
              </div>
              <div>
                <h3 className="font-display text-lg font-bold">{round.name}</h3>
                <Badge variant="default" className="mt-1">
                  {round.format}
                </Badge>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                  {round.description}
                </p>
                <div className="flex gap-4 mt-2 text-xs text-gray-500">
                  <span>
                    <strong>{round.teams}</strong> teams enter
                  </span>
                  <span>
                    <strong>{round.advancing}</strong> advance
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}

      {/* Selection Criteria */}
      <Card>
        <CardHeader>
          <h2 className="font-display text-lg font-bold uppercase tracking-wide">
            NCAA Selection Committee Criteria
          </h2>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
            The NCAA Division I Baseball Committee considers the following factors
            when selecting and seeding the 64-team tournament field:
          </p>
          <ol className="space-y-2">
            {format.selectionCriteria.map((criterion: string, i: number) => (
              <li key={i} className="flex gap-3 text-sm">
                <span className="font-bold text-brand-500 min-w-[24px]">
                  {i + 1}.
                </span>
                <span className="text-gray-600 dark:text-gray-400">
                  {criterion}
                </span>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-4 text-center">
      <div className="font-display text-2xl font-bold text-brand-500">
        {value}
      </div>
      <div className="text-xs text-gray-500 uppercase tracking-wider mt-1">
        {label}
      </div>
    </div>
  );
}
