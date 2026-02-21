"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Card, CardHeader, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { DiamondGraphic } from "@/components/ui/DiamondGraphic";
import { Tabs } from "@/components/ui/Tabs";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { getInningDisplay } from "@/lib/utils/format";
import type { GameDetail, TeamBoxScore, GamePlay, GameLeader } from "@/types";

async function fetchGame(gameId: string): Promise<GameDetail> {
  const res = await fetch(`/api/games?id=${gameId}`);
  if (!res.ok) throw new Error("Failed");
  return (await res.json()).data;
}

export default function GameDetailPage() {
  const params = useParams();
  const gameId = params.gameId as string;

  const { data: game, isLoading } = useQuery({
    queryKey: ["game", gameId],
    queryFn: () => fetchGame(gameId),
    refetchInterval: 15000,
  });

  if (isLoading) return <LoadingSpinner />;
  if (!game) return <div className="text-center py-12 text-gray-500">Game not found</div>;

  const isLive = game.status === "in_progress";
  const isFinal = game.status === "final";

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <Link
        href="/scores"
        className="text-sm text-brand-500 dark:text-blue-400 hover:underline mb-4 inline-block"
      >
        &larr; Back to Scores
      </Link>

      {/* Game Header */}
      <Card className="mb-6 overflow-hidden">
        <div className="bg-gradient-to-r from-brand-700 to-brand-600 text-white p-6">
          <div className="flex items-center justify-between mb-4">
            <Badge variant={isLive ? "live" : isFinal ? "final" : "scheduled"} pulse={isLive}>
              {isLive ? "LIVE" : game.statusDetail || "FINAL"}
            </Badge>
            <div className="text-right text-sm text-blue-200">
              {game.venue && <div>{game.venue}</div>}
              {game.attendance && <div>Attendance: {game.attendance.toLocaleString()}</div>}
            </div>
          </div>

          <div className="flex items-center justify-center gap-6 md:gap-16">
            {/* Away Team */}
            <Link href={`/teams/${game.away.team.id}`} className="text-center group">
              {game.away.team.logo && (
                <img
                  src={game.away.team.logo}
                  alt={game.away.team.name}
                  className="w-16 h-16 md:w-20 md:h-20 mx-auto object-contain mb-2 group-hover:scale-110 transition"
                />
              )}
              <div className="font-display text-lg font-bold group-hover:text-accent-gold transition">
                {game.away.team.name}
              </div>
              {game.away.team.record && (
                <div className="text-sm text-blue-200">({game.away.team.record})</div>
              )}
            </Link>

            {/* Score */}
            <div className="text-center">
              <div className="font-display text-5xl md:text-6xl font-bold tracking-tight">
                <span className={game.away.winner ? "text-white" : "text-blue-300"}>
                  {game.away.score}
                </span>
                <span className="text-blue-400 mx-3">-</span>
                <span className={game.home.winner ? "text-white" : "text-blue-300"}>
                  {game.home.score}
                </span>
              </div>
              {isLive && game.inning && game.inningHalf && (
                <div className="text-accent-gold font-semibold text-sm mt-2">
                  {getInningDisplay(game.inning, game.inningHalf)}
                </div>
              )}
            </div>

            {/* Home Team */}
            <Link href={`/teams/${game.home.team.id}`} className="text-center group">
              {game.home.team.logo && (
                <img
                  src={game.home.team.logo}
                  alt={game.home.team.name}
                  className="w-16 h-16 md:w-20 md:h-20 mx-auto object-contain mb-2 group-hover:scale-110 transition"
                />
              )}
              <div className="font-display text-lg font-bold group-hover:text-accent-gold transition">
                {game.home.team.name}
              </div>
              {game.home.team.record && (
                <div className="text-sm text-blue-200">({game.home.team.record})</div>
              )}
            </Link>
          </div>
        </div>

        {/* Line Score */}
        <CardContent className="overflow-x-auto p-0">
          <FullLineScore game={game} />
        </CardContent>
      </Card>

      {/* Live Situation */}
      {isLive && game.situation && (
        <Card className="mb-6">
          <CardContent>
            <div className="flex items-center gap-6">
              <DiamondGraphic
                onFirst={game.situation.onFirst}
                onSecond={game.situation.onSecond}
                onThird={game.situation.onThird}
              />
              <div className="flex-1">
                <div className="flex items-center gap-4 mb-2">
                  <div className="text-sm">
                    <span className="text-gray-500">Count: </span>
                    <span className="font-bold">
                      {game.situation.balls}-{game.situation.strikes}
                    </span>
                  </div>
                  <div className="text-sm">
                    <span className="text-gray-500">Outs: </span>
                    <span className="font-bold">{game.situation.outs}</span>
                  </div>
                </div>
                {game.situation.batter && (
                  <div className="text-sm">
                    <span className="text-gray-500">AB: </span>
                    <span className="font-semibold">{game.situation.batter}</span>
                  </div>
                )}
                {game.situation.pitcher && (
                  <div className="text-sm">
                    <span className="text-gray-500">P: </span>
                    <span className="font-semibold">{game.situation.pitcher}</span>
                  </div>
                )}
                {game.situation.lastPlay && (
                  <p className="text-xs text-gray-500 mt-2 italic">{game.situation.lastPlay}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Game Leaders */}
      {game.leaders && game.leaders.length > 0 && (
        <Card className="mb-6">
          <CardHeader>
            <h3 className="font-display text-sm font-bold uppercase tracking-wide">Game Leaders</h3>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {game.leaders.map((cat) => (
                <div key={cat.name} className="text-center">
                  <div className="text-xs text-gray-500 uppercase font-medium mb-2">{cat.displayName || cat.name}</div>
                  {cat.leaders.slice(0, 1).map((leader) => (
                    <div key={leader.athlete.id} className="flex items-center gap-2 justify-center">
                      {leader.athlete.headshot && (
                        <img
                          src={leader.athlete.headshot}
                          alt=""
                          className="w-8 h-8 rounded-full object-cover"
                        />
                      )}
                      <div>
                        <div className="text-sm font-semibold">{leader.athlete.displayName}</div>
                        <div className="text-xs text-gray-500">{leader.displayValue}</div>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </CardContent>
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
          if (tab === "boxscore") return <BoxScoreView boxscore={game.boxscore} />;
          return <PlaysView plays={game.plays} />;
        }}
      </Tabs>

      {/* Auto-refresh indicator */}
      {isLive && (
        <div className="fixed bottom-4 right-4 bg-brand-700 text-white px-4 py-2 rounded-full shadow-lg text-sm flex items-center gap-2 z-40">
          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
          Live — Refreshing every 15s
        </div>
      )}
    </div>
  );
}

function FullLineScore({ game }: { game: GameDetail }) {
  const maxInnings = Math.max(
    game.away.lineScore.length,
    game.home.lineScore.length,
    9
  );

  return (
    <table className="w-full text-sm tabular-nums">
      <thead>
        <tr className="text-gray-500 text-xs border-b border-gray-100 dark:border-gray-800">
          <th className="text-left py-2 px-3 font-medium w-28">Team</th>
          {Array.from({ length: maxInnings }).map((_, i) => (
            <th key={i} className="px-2 py-2 text-center font-medium w-8">
              {i + 1}
            </th>
          ))}
          <th className="px-2 py-2 text-center font-bold border-l border-gray-200 dark:border-gray-700 w-10">
            R
          </th>
          <th className="px-2 py-2 text-center font-bold w-10">H</th>
          <th className="px-2 py-2 text-center font-bold w-10">E</th>
        </tr>
      </thead>
      <tbody>
        {/* Away Team */}
        <tr className="border-b border-gray-50 dark:border-gray-800">
          <td className="px-3 py-2">
            <Link
              href={`/teams/${game.away.team.id}`}
              className="flex items-center gap-2 hover:text-brand-500 transition"
            >
              {game.away.team.logo && (
                <img src={game.away.team.logo} alt="" className="w-5 h-5 object-contain" />
              )}
              <span className={`font-semibold text-sm ${game.away.winner ? "text-gray-900 dark:text-white" : ""}`}>
                {game.away.team.abbreviation}
              </span>
            </Link>
          </td>
          {Array.from({ length: maxInnings }).map((_, i) => (
            <td key={i} className="text-center text-gray-500 py-2">
              {game.away.lineScore[i] !== undefined ? game.away.lineScore[i] : "-"}
            </td>
          ))}
          <td className="text-center font-bold border-l border-gray-200 dark:border-gray-700 py-2">
            {game.away.score}
          </td>
          <td className="text-center font-bold py-2">{game.away.hits || 0}</td>
          <td className="text-center font-bold py-2">{game.away.errors || 0}</td>
        </tr>
        {/* Home Team */}
        <tr>
          <td className="px-3 py-2">
            <Link
              href={`/teams/${game.home.team.id}`}
              className="flex items-center gap-2 hover:text-brand-500 transition"
            >
              {game.home.team.logo && (
                <img src={game.home.team.logo} alt="" className="w-5 h-5 object-contain" />
              )}
              <span className={`font-semibold text-sm ${game.home.winner ? "text-gray-900 dark:text-white" : ""}`}>
                {game.home.team.abbreviation}
              </span>
            </Link>
          </td>
          {Array.from({ length: maxInnings }).map((_, i) => (
            <td key={i} className="text-center text-gray-500 py-2">
              {game.home.lineScore[i] !== undefined ? game.home.lineScore[i] : "-"}
            </td>
          ))}
          <td className="text-center font-bold border-l border-gray-200 dark:border-gray-700 py-2">
            {game.home.score}
          </td>
          <td className="text-center font-bold py-2">{game.home.hits || 0}</td>
          <td className="text-center font-bold py-2">{game.home.errors || 0}</td>
        </tr>
      </tbody>
    </table>
  );
}

function BoxScoreView({ boxscore }: { boxscore: TeamBoxScore[] }) {
  if (!boxscore || boxscore.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <p className="font-medium">Box score data loading</p>
        <p className="text-sm mt-1">Detailed batting and pitching lines will appear once the game starts.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {boxscore.map((team) => (
        <div key={team.homeAway}>
          {/* Team Batting */}
          <Card className="mb-4">
            <CardHeader>
              <Link
                href={`/teams/${team.teamId}`}
                className="flex items-center gap-2 hover:text-brand-500 transition"
              >
                {team.teamLogo && (
                  <img src={team.teamLogo} alt="" className="w-6 h-6 object-contain" />
                )}
                <h3 className="font-display text-sm font-bold uppercase tracking-wide">
                  {team.teamName} — Batting
                </h3>
              </Link>
            </CardHeader>
            <CardContent className="p-0 overflow-x-auto">
              {team.batting.players.length > 0 ? (
                <table className="stat-table text-xs">
                  <thead>
                    <tr>
                      <th className="text-left min-w-[140px]">Batter</th>
                      {team.batting.labels.map((label, i) => (
                        <th key={i} className="text-center px-2">{label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {team.batting.players.map((player) => (
                      <tr key={player.id} className={player.battingOrder === "sub" ? "text-gray-400" : ""}>
                        <td className="text-left">
                          <div className="flex items-center gap-1.5">
                            {player.jersey && (
                              <span className="text-gray-400 font-mono w-5 text-right">{player.jersey}</span>
                            )}
                            <span className="font-medium">{player.name}</span>
                            {player.position && (
                              <span className="text-gray-400 text-[10px]">{player.position}</span>
                            )}
                          </div>
                        </td>
                        {player.stats.map((stat, i) => (
                          <td key={i} className="text-center tabular-nums">{stat}</td>
                        ))}
                      </tr>
                    ))}
                    {team.batting.totals.length > 0 && (
                      <tr className="font-bold border-t-2 border-gray-200 dark:border-gray-700">
                        <td className="text-left">TOTALS</td>
                        {team.batting.totals.map((stat, i) => (
                          <td key={i} className="text-center tabular-nums">{stat}</td>
                        ))}
                      </tr>
                    )}
                  </tbody>
                </table>
              ) : (
                <div className="p-4 text-sm text-gray-500">Batting data loading...</div>
              )}
            </CardContent>
          </Card>

          {/* Team Pitching */}
          <Card className="mb-4">
            <CardHeader>
              <h3 className="font-display text-sm font-bold uppercase tracking-wide">
                {team.teamName} — Pitching
              </h3>
            </CardHeader>
            <CardContent className="p-0 overflow-x-auto">
              {team.pitching.players.length > 0 ? (
                <table className="stat-table text-xs">
                  <thead>
                    <tr>
                      <th className="text-left min-w-[140px]">Pitcher</th>
                      {team.pitching.labels.map((label, i) => (
                        <th key={i} className="text-center px-2">{label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {team.pitching.players.map((player) => (
                      <tr key={player.id}>
                        <td className="text-left">
                          <div className="flex items-center gap-1.5">
                            {player.jersey && (
                              <span className="text-gray-400 font-mono w-5 text-right">{player.jersey}</span>
                            )}
                            <span className="font-medium">{player.name}</span>
                          </div>
                        </td>
                        {player.stats.map((stat, i) => (
                          <td key={i} className="text-center tabular-nums">{stat}</td>
                        ))}
                      </tr>
                    ))}
                    {team.pitching.totals.length > 0 && (
                      <tr className="font-bold border-t-2 border-gray-200 dark:border-gray-700">
                        <td className="text-left">TOTALS</td>
                        {team.pitching.totals.map((stat, i) => (
                          <td key={i} className="text-center tabular-nums">{stat}</td>
                        ))}
                      </tr>
                    )}
                  </tbody>
                </table>
              ) : (
                <div className="p-4 text-sm text-gray-500">Pitching data loading...</div>
              )}
            </CardContent>
          </Card>
        </div>
      ))}
    </div>
  );
}

function PlaysView({ plays }: { plays: GamePlay[] }) {
  if (!plays || plays.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <p className="font-medium">Play-by-play data</p>
        <p className="text-sm mt-1">
          Detailed play-by-play will appear once the game begins.
        </p>
      </div>
    );
  }

  // Group plays by period
  const grouped = plays.reduce<Record<string, GamePlay[]>>((acc, play) => {
    const key = play.periodDisplay || `Inning ${play.period}`;
    if (!acc[key]) acc[key] = [];
    acc[key].push(play);
    return acc;
  }, {});

  return (
    <div className="space-y-4">
      {Object.entries(grouped).reverse().map(([period, periodPlays]) => (
        <Card key={period}>
          <CardHeader>
            <h3 className="font-semibold text-sm">{period}</h3>
          </CardHeader>
          <CardContent>
            <div className="space-y-1.5">
              {periodPlays.map((play) => (
                <div
                  key={play.id}
                  className={`text-sm py-1.5 px-2 rounded ${
                    play.scoringPlay
                      ? "bg-yellow-50 dark:bg-yellow-900/20 border-l-2 border-accent-gold"
                      : "border-b border-gray-50 dark:border-gray-800 last:border-0"
                  }`}
                >
                  <span className={play.scoringPlay ? "font-medium" : "text-gray-600 dark:text-gray-400"}>
                    {play.text}
                  </span>
                  {play.scoringPlay && play.awayScore !== undefined && play.homeScore !== undefined && (
                    <span className="ml-2 text-xs font-bold text-brand-500">
                      ({play.awayScore} - {play.homeScore})
                    </span>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
