"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Card, CardHeader, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { DiamondGraphic } from "@/components/ui/DiamondGraphic";
import { Tabs } from "@/components/ui/Tabs";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

async function fetchGameDetail(gameId: string) {
  const res = await fetch(`/api/games?id=${gameId}`);
  if (!res.ok) throw new Error("Failed");
  return (await res.json()).data;
}

export default function GameDetailPage() {
  const params = useParams();
  const gameId = params.gameId as string;

  const { data: game, isLoading } = useQuery({
    queryKey: ["game", gameId],
    queryFn: () => fetchGameDetail(gameId),
    refetchInterval: 15000, // Faster refresh for game detail
  });

  if (isLoading) return <LoadingSpinner />;

  const header = game?.header;
  const boxscore = game?.boxscore;
  const plays = game?.plays;

  const competition = header?.competitions?.[0];
  const home = competition?.competitors?.find((c: any) => c.homeAway === "home");
  const away = competition?.competitors?.find((c: any) => c.homeAway === "away");

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <Link
        href="/scores"
        className="text-sm text-brand-500 dark:text-blue-400 hover:underline mb-4 inline-block"
      >
        &larr; Back to Scores
      </Link>

      {/* Game Header */}
      {competition && (
        <Card className="mb-6 overflow-hidden">
          <div className="bg-gradient-to-r from-brand-700 to-brand-600 text-white p-6">
            <div className="flex items-center justify-between mb-4">
              <Badge variant={header?.status?.type?.state === "in" ? "live" : "final"} pulse={header?.status?.type?.state === "in"}>
                {header?.status?.type?.state === "in" ? "LIVE" : header?.status?.type?.description || "FINAL"}
              </Badge>
              {competition.venue && (
                <span className="text-sm text-blue-200">
                  {competition.venue.fullName}
                </span>
              )}
            </div>

            <div className="flex items-center justify-center gap-8 md:gap-16">
              {/* Away Team */}
              <div className="text-center">
                {away?.team?.logos?.[0] && (
                  <img
                    src={away.team.logos[0].href}
                    alt={away.team.displayName}
                    className="w-16 h-16 mx-auto object-contain mb-2"
                  />
                )}
                <div className="font-display text-lg font-bold">
                  {away?.team?.displayName || "Away"}
                </div>
                <div className="text-sm text-blue-200">
                  {away?.record?.[0]?.displayValue || ""}
                </div>
              </div>

              {/* Score */}
              <div className="text-center">
                <div className="font-display text-5xl font-bold tracking-tight">
                  <span className={away?.winner ? "text-white" : "text-blue-300"}>
                    {away?.score || 0}
                  </span>
                  <span className="text-blue-400 mx-3">-</span>
                  <span className={home?.winner ? "text-white" : "text-blue-300"}>
                    {home?.score || 0}
                  </span>
                </div>
                {header?.status?.type?.state === "in" && (
                  <div className="text-accent-gold font-semibold text-sm mt-2">
                    {header.status.type.shortDetail}
                  </div>
                )}
              </div>

              {/* Home Team */}
              <div className="text-center">
                {home?.team?.logos?.[0] && (
                  <img
                    src={home.team.logos[0].href}
                    alt={home.team.displayName}
                    className="w-16 h-16 mx-auto object-contain mb-2"
                  />
                )}
                <div className="font-display text-lg font-bold">
                  {home?.team?.displayName || "Home"}
                </div>
                <div className="text-sm text-blue-200">
                  {home?.record?.[0]?.displayValue || ""}
                </div>
              </div>
            </div>
          </div>

          {/* Line Score */}
          {boxscore?.teams && (
            <CardContent className="overflow-x-auto">
              <LineScore boxscore={boxscore} away={away} home={home} />
            </CardContent>
          )}
        </Card>
      )}

      {/* Tabs for Box Score, Play-by-Play */}
      <Tabs
        tabs={[
          { id: "boxscore", label: "Box Score" },
          { id: "plays", label: "Play-by-Play" },
        ]}
      >
        {(tab) => {
          if (tab === "boxscore") return <BoxScoreView boxscore={boxscore} />;
          return <PlaysView plays={plays} />;
        }}
      </Tabs>
    </div>
  );
}

function LineScore({ boxscore, away, home }: { boxscore: any; away: any; home: any }) {
  const awayTeam = boxscore?.teams?.find((t: any) => t.homeAway === "away");
  const homeTeam = boxscore?.teams?.find((t: any) => t.homeAway === "home");

  return (
    <table className="w-full text-sm tabular-nums">
      <thead>
        <tr className="text-gray-500 text-xs">
          <th className="text-left py-1 pr-4 font-medium">Team</th>
          {Array.from({ length: 9 }).map((_, i) => (
            <th key={i} className="px-2 py-1 text-center font-medium w-8">
              {i + 1}
            </th>
          ))}
          <th className="px-2 py-1 text-center font-bold border-l border-gray-200 dark:border-gray-700 w-8">
            R
          </th>
          <th className="px-2 py-1 text-center font-bold w-8">H</th>
          <th className="px-2 py-1 text-center font-bold w-8">E</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td className="pr-4 py-1 font-semibold">
            {away?.team?.abbreviation || "AWAY"}
          </td>
          {Array.from({ length: 9 }).map((_, i) => (
            <td key={i} className="text-center text-gray-500 py-1">
              {awayTeam?.statistics?.[0]?.stats?.[i] ?? "-"}
            </td>
          ))}
          <td className="text-center font-bold border-l border-gray-200 dark:border-gray-700 py-1">
            {away?.score || 0}
          </td>
          <td className="text-center font-bold py-1">—</td>
          <td className="text-center font-bold py-1">—</td>
        </tr>
        <tr>
          <td className="pr-4 py-1 font-semibold">
            {home?.team?.abbreviation || "HOME"}
          </td>
          {Array.from({ length: 9 }).map((_, i) => (
            <td key={i} className="text-center text-gray-500 py-1">
              {homeTeam?.statistics?.[0]?.stats?.[i] ?? "-"}
            </td>
          ))}
          <td className="text-center font-bold border-l border-gray-200 dark:border-gray-700 py-1">
            {home?.score || 0}
          </td>
          <td className="text-center font-bold py-1">—</td>
          <td className="text-center font-bold py-1">—</td>
        </tr>
      </tbody>
    </table>
  );
}

function BoxScoreView({ boxscore }: { boxscore: any }) {
  if (!boxscore) {
    return (
      <div className="text-center py-12 text-gray-500">
        <p className="font-medium">Box score data is loading</p>
        <p className="text-sm mt-1">Detailed batting and pitching lines will appear here.</p>
      </div>
    );
  }

  const teams = boxscore.teams || [];

  return (
    <div className="space-y-6">
      {teams.map((team: any) => (
        <Card key={team.homeAway}>
          <CardHeader>
            <h3 className="font-display text-sm font-bold uppercase tracking-wide">
              {team.team?.displayName || team.homeAway} — {team.homeAway === "home" ? "Home" : "Away"}
            </h3>
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            {team.statistics?.length > 0 ? (
              <div className="p-4 text-sm text-gray-600 dark:text-gray-400">
                Box score statistics are available for this game.
                Detailed player-by-player lines will populate from the data feed.
              </div>
            ) : (
              <div className="p-4 text-sm text-gray-500">
                No detailed statistics available yet.
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function PlaysView({ plays }: { plays: any }) {
  if (!plays || !plays.length) {
    return (
      <div className="text-center py-12 text-gray-500">
        <p className="font-medium">Play-by-play data</p>
        <p className="text-sm mt-1">
          Detailed play-by-play will be available for live and completed games.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {plays.map((inning: any, idx: number) => (
        <Card key={idx}>
          <CardHeader>
            <h3 className="font-semibold text-sm">{inning.displayName || `Inning ${idx + 1}`}</h3>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {(inning.plays || []).map((play: any, pIdx: number) => (
                <div
                  key={pIdx}
                  className="text-sm py-1 border-b border-gray-50 dark:border-gray-800 last:border-0"
                >
                  <span className="text-gray-500">{play.text || play.description}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
