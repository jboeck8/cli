"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Card, CardHeader, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Tabs } from "@/components/ui/Tabs";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { formatDate } from "@/lib/utils/format";
import type { TeamDetail, RosterPlayer } from "@/types";

async function fetchTeamData(teamId: string): Promise<TeamDetail> {
  const res = await fetch(`/api/teams?teamId=${teamId}`);
  if (!res.ok) throw new Error("Failed");
  return (await res.json()).data;
}

async function fetchTeamSchedule(teamId: string) {
  const res = await fetch(`/api/schedule?teamId=${teamId}`);
  if (!res.ok) return [];
  return (await res.json()).data;
}

export default function TeamDetailPage() {
  const params = useParams();
  const teamId = params.teamId as string;

  const { data: team, isLoading } = useQuery({
    queryKey: ["team-detail", teamId],
    queryFn: () => fetchTeamData(teamId),
    staleTime: 300000,
  });

  const { data: schedule } = useQuery({
    queryKey: ["team-schedule", teamId],
    queryFn: () => fetchTeamSchedule(teamId),
    staleTime: 300000,
  });

  if (isLoading) return <LoadingSpinner />;
  if (!team) return <div className="text-center py-12 text-gray-500">Team not found</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Team Header */}
      <div className="mb-6">
        <Link
          href="/teams"
          className="text-sm text-brand-500 dark:text-blue-400 hover:underline mb-2 inline-block"
        >
          &larr; All Teams
        </Link>

        <Card className="overflow-hidden">
          <div
            className="p-6 text-white"
            style={{
              background: team.color
                ? `linear-gradient(135deg, ${team.color}, ${team.alternateColor || team.color}dd)`
                : "linear-gradient(135deg, #1e3a5f, #2563eb)",
            }}
          >
            <div className="flex items-center gap-4 md:gap-6">
              {team.logo && (
                <img
                  src={team.logo}
                  alt={team.displayName}
                  className="w-20 h-20 md:w-28 md:h-28 object-contain bg-white/10 rounded-xl p-2"
                />
              )}
              <div className="flex-1">
                <h1 className="font-display text-2xl md:text-4xl font-bold tracking-wide">
                  {team.displayName}
                </h1>
                {team.conference && (
                  <div className="text-sm opacity-80 mt-1">{team.conference}</div>
                )}
                <div className="flex flex-wrap items-center gap-3 mt-3">
                  {team.record && (
                    <Badge variant="new" className="bg-white/20 text-white border-white/30">
                      {team.record} Overall
                    </Badge>
                  )}
                  {team.confRecord && (
                    <Badge variant="same" className="bg-white/10 text-white/80 border-white/20">
                      {team.confRecord} Conference
                    </Badge>
                  )}
                </div>
                {team.standingSummary && (
                  <div className="text-xs opacity-70 mt-2">{team.standingSummary}</div>
                )}
              </div>
            </div>
          </div>
        </Card>
      </div>

      <Tabs
        tabs={[
          { id: "roster", label: `Roster (${team.roster.length})` },
          { id: "schedule", label: "Schedule & Results" },
          { id: "stats", label: "Team Stats" },
        ]}
      >
        {(tab) => {
          if (tab === "roster") return <Roster players={team.roster} teamId={teamId} />;
          if (tab === "schedule") return <Schedule schedule={schedule || []} />;
          return <TeamStatsView team={team} />;
        }}
      </Tabs>
    </div>
  );
}

function Roster({ players, teamId }: { players: RosterPlayer[]; teamId: string }) {
  const pitchers = players.filter((p) => ["P", "RHP", "LHP", "SP", "RP"].includes(p.position));
  const catchers = players.filter((p) => p.position === "C");
  const infielders = players.filter((p) => ["1B", "2B", "3B", "SS", "IF"].includes(p.position));
  const outfielders = players.filter((p) => ["LF", "CF", "RF", "OF"].includes(p.position));
  const dhUtil = players.filter((p) => ["DH", "UT", "UTL"].includes(p.position));
  const other = players.filter(
    (p) => !["P", "RHP", "LHP", "SP", "RP", "C", "1B", "2B", "3B", "SS", "IF", "LF", "CF", "RF", "OF", "DH", "UT", "UTL"].includes(p.position)
  );

  const groups = [
    { label: "Pitchers", players: pitchers },
    { label: "Catchers", players: catchers },
    { label: "Infielders", players: infielders },
    { label: "Outfielders", players: outfielders },
    { label: "Designated Hitters / Utility", players: dhUtil },
    { label: "Other", players: other },
  ].filter((g) => g.players.length > 0);

  if (players.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <p className="font-medium">Roster data loading</p>
        <p className="text-sm mt-1">Player information will populate from ESPN data.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {groups.map((group) => (
        <Card key={group.label}>
          <CardHeader>
            <h3 className="font-display text-sm font-bold uppercase tracking-wide">
              {group.label} ({group.players.length})
            </h3>
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            <table className="stat-table">
              <thead>
                <tr>
                  <th className="w-10">#</th>
                  <th>Name</th>
                  <th className="text-center">Pos</th>
                  <th className="text-center">Year</th>
                  <th className="text-center hidden sm:table-cell">Ht</th>
                  <th className="text-center hidden sm:table-cell">Wt</th>
                  <th className="text-center hidden md:table-cell">Hometown</th>
                </tr>
              </thead>
              <tbody>
                {group.players.map((player) => (
                  <tr key={player.id}>
                    <td className="font-mono text-gray-400">{player.number || "—"}</td>
                    <td>
                      <Link
                        href={`/players/${player.id}?teamId=${teamId}`}
                        className="flex items-center gap-2 hover:text-brand-500 transition"
                      >
                        {player.imageUrl && (
                          <img
                            src={player.imageUrl}
                            alt=""
                            className="w-8 h-8 rounded-full object-cover bg-gray-100"
                            loading="lazy"
                          />
                        )}
                        <span className="font-medium text-sm">{player.name}</span>
                      </Link>
                    </td>
                    <td className="text-center text-sm">{player.position}</td>
                    <td className="text-center text-sm text-gray-500">{player.year || "—"}</td>
                    <td className="text-center text-sm text-gray-500 hidden sm:table-cell">
                      {player.height || "—"}
                    </td>
                    <td className="text-center text-sm text-gray-500 hidden sm:table-cell">
                      {player.weight || "—"}
                    </td>
                    <td className="text-center text-sm text-gray-500 hidden md:table-cell">
                      {player.birthPlace || "—"}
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

function Schedule({ schedule }: { schedule: any[] }) {
  if (schedule.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <p className="font-medium">Schedule loading</p>
        <p className="text-sm mt-1">The full schedule and results will appear here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="stat-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Opponent</th>
                <th className="text-center">Result</th>
                <th className="text-center">Score</th>
                <th className="hidden md:table-cell">Venue</th>
              </tr>
            </thead>
            <tbody>
              {schedule.map((game: any) => (
                <tr key={game.id}>
                  <td className="text-sm text-gray-500 whitespace-nowrap">
                    {formatDate(game.date)}
                  </td>
                  <td>
                    <Link
                      href={game.status === "scheduled" ? "#" : `/games/${game.id}`}
                      className="flex items-center gap-2 hover:text-brand-500 transition"
                    >
                      {game.opponent.logo && (
                        <img src={game.opponent.logo} alt="" className="w-5 h-5 object-contain" />
                      )}
                      <span className="text-sm font-medium">
                        {game.isHome ? "vs" : "@"} {game.opponent.name}
                      </span>
                    </Link>
                  </td>
                  <td className="text-center">
                    {game.result ? (
                      <Badge
                        variant={game.result === "W" ? "up" : game.result === "L" ? "down" : "same"}
                      >
                        {game.result}
                      </Badge>
                    ) : (
                      <span className="text-xs text-gray-400">
                        {game.statusDetail || "—"}
                      </span>
                    )}
                  </td>
                  <td className="text-center tabular-nums font-medium text-sm">
                    {game.status === "final" || game.status === "in_progress"
                      ? `${game.teamScore}-${game.opponentScore}`
                      : "—"}
                  </td>
                  <td className="text-sm text-gray-500 hidden md:table-cell truncate max-w-[200px]">
                    {game.venue || "—"}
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

function TeamStatsView({ team }: { team: TeamDetail }) {
  const record = team.record?.split("-") || ["0", "0"];
  const wins = parseInt(record[0]) || 0;
  const losses = parseInt(record[1]) || 0;
  const totalGames = wins + losses;
  const winPct = totalGames > 0 ? (wins / totalGames).toFixed(3).replace(/^0/, "") : ".000";

  const confRecord = team.confRecord?.split("-") || ["0", "0"];
  const confWins = parseInt(confRecord[0]) || 0;
  const confLosses = parseInt(confRecord[1]) || 0;
  const confGames = confWins + confLosses;
  const confPct = confGames > 0 ? (confWins / confGames).toFixed(3).replace(/^0/, "") : ".000";

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="text-center p-4">
            <div className="text-3xl font-display font-bold text-brand-500">{team.record || "0-0"}</div>
            <div className="text-xs text-gray-500 mt-1">Overall Record</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="text-center p-4">
            <div className="text-3xl font-display font-bold">{winPct}</div>
            <div className="text-xs text-gray-500 mt-1">Win Percentage</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="text-center p-4">
            <div className="text-3xl font-display font-bold">{team.confRecord || "0-0"}</div>
            <div className="text-xs text-gray-500 mt-1">Conference Record</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="text-center p-4">
            <div className="text-3xl font-display font-bold">{confPct}</div>
            <div className="text-xs text-gray-500 mt-1">Conference Win %</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <h3 className="font-display text-lg font-bold uppercase tracking-wide">
            Season Overview
          </h3>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-sm mb-2">Conference</h4>
              <p className="text-gray-600 dark:text-gray-400 text-sm">{team.conference || "Independent"}</p>
              {team.standingSummary && (
                <p className="text-xs text-gray-500 mt-1">{team.standingSummary}</p>
              )}
            </div>
            <div>
              <h4 className="font-semibold text-sm mb-2">Roster</h4>
              <p className="text-gray-600 dark:text-gray-400 text-sm">
                {team.roster.length} players on the active roster
              </p>
              <div className="flex gap-4 mt-1 text-xs text-gray-500">
                <span>{team.roster.filter((p) => ["P", "RHP", "LHP", "SP", "RP"].includes(p.position)).length} Pitchers</span>
                <span>{team.roster.filter((p) => !["P", "RHP", "LHP", "SP", "RP"].includes(p.position)).length} Position Players</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
