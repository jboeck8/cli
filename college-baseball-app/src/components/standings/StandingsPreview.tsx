"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Card, CardHeader, CardContent } from "@/components/ui/Card";
import { LoadingSkeleton } from "@/components/ui/LoadingSpinner";
import { formatPct, formatGB } from "@/lib/utils/format";
import { POWER_CONFERENCES } from "@/lib/utils/conferences";

async function fetchStandings() {
  const res = await fetch("/api/standings");
  if (!res.ok) throw new Error("Failed to fetch standings");
  const json = await res.json();
  return json.data;
}

export function StandingsPreview() {
  const { data: standings, isLoading } = useQuery({
    queryKey: ["standings-preview"],
    queryFn: fetchStandings,
    refetchInterval: 300000,
  });

  // Show only power conferences on homepage
  const powerStandings =
    standings?.filter((s: any) =>
      POWER_CONFERENCES.some(
        (pc) =>
          s.abbreviation === pc ||
          s.conference.includes(pc.replace("B1G", "Big Ten").replace("B12", "Big 12"))
      )
    ) || [];

  // Show first 2 power conferences
  const previewStandings = powerStandings.slice(0, 2);

  return (
    <section>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-xl font-bold uppercase tracking-wide">
          Conference Standings
        </h2>
        <Link
          href="/standings"
          className="text-sm text-brand-500 dark:text-blue-400 hover:underline font-medium"
        >
          All Standings &rarr;
        </Link>
      </div>

      {isLoading && <LoadingSkeleton lines={8} />}

      <div className="space-y-4">
        {previewStandings.map((conf: any) => (
          <Card key={conf.conference}>
            <CardHeader>
              <h3 className="font-semibold text-sm">{conf.conference}</h3>
            </CardHeader>
            <CardContent className="p-0">
              <table className="stat-table">
                <thead>
                  <tr>
                    <th className="w-8">#</th>
                    <th>Team</th>
                    <th className="text-center">Conf</th>
                    <th className="text-center">Overall</th>
                    <th className="text-center">PCT</th>
                    <th className="text-center">GB</th>
                  </tr>
                </thead>
                <tbody>
                  {conf.teams.slice(0, 5).map((team: any) => (
                    <tr key={team.team.id}>
                      <td className="text-gray-400 font-medium">
                        {team.rank}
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
                              className="w-5 h-5 object-contain"
                              loading="lazy"
                            />
                          )}
                          <span className="font-medium text-sm truncate">
                            {team.team.name}
                          </span>
                        </Link>
                      </td>
                      <td className="text-center text-sm tabular-nums">
                        {team.confWins}-{team.confLosses}
                      </td>
                      <td className="text-center text-sm tabular-nums">
                        {team.overallWins}-{team.overallLosses}
                      </td>
                      <td className="text-center text-sm tabular-nums">
                        {formatPct(team.confPct)}
                      </td>
                      <td className="text-center text-sm tabular-nums text-gray-500">
                        {formatGB(team.gamesBack)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        ))}
      </div>

      {!isLoading && previewStandings.length === 0 && (
        <div className="text-center py-8 text-gray-500 text-sm">
          Standings will be available once conference play begins.
        </div>
      )}
    </section>
  );
}
