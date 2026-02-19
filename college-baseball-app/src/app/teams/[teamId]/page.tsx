"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Card, CardHeader, CardContent } from "@/components/ui/Card";
import { Tabs } from "@/components/ui/Tabs";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { ScoreCard } from "@/components/scores/ScoreCard";

async function fetchTeamData(teamId: string) {
  const res = await fetch(`/api/teams?teamId=${teamId}`);
  if (!res.ok) throw new Error("Failed");
  return (await res.json()).data;
}

async function fetchTeamPlayers(teamId: string) {
  const res = await fetch(`/api/players?teamId=${teamId}`);
  if (!res.ok) throw new Error("Failed");
  return (await res.json()).data;
}

async function fetchTeamGames(teamId: string) {
  const res = await fetch(`/api/scores?team=${teamId}`);
  if (!res.ok) return [];
  return (await res.json()).data;
}

export default function TeamDetailPage() {
  const params = useParams();
  const teamId = params.teamId as string;

  const { data: players, isLoading: playersLoading } = useQuery({
    queryKey: ["team-players", teamId],
    queryFn: () => fetchTeamPlayers(teamId),
  });

  const { data: games } = useQuery({
    queryKey: ["team-games", teamId],
    queryFn: () => fetchTeamGames(teamId),
  });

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
        <h1 className="font-display text-3xl font-bold uppercase tracking-wide">
          Team Profile
        </h1>
        <p className="text-sm text-gray-500 mt-1">Team ID: {teamId}</p>
      </div>

      <Tabs
        tabs={[
          { id: "roster", label: "Roster" },
          { id: "schedule", label: "Schedule & Results" },
          { id: "stats", label: "Team Stats" },
        ]}
      >
        {(tab) => {
          if (tab === "roster") return <Roster players={players} loading={playersLoading} />;
          if (tab === "schedule") return <Schedule games={games || []} />;
          return <TeamStatsView teamId={teamId} />;
        }}
      </Tabs>
    </div>
  );
}

function Roster({
  players,
  loading,
}: {
  players: any[] | undefined;
  loading: boolean;
}) {
  if (loading) return <LoadingSpinner />;

  // Group players by position category
  const pitchers = players?.filter((p: any) => p.position === "P" || p.position === "RHP" || p.position === "LHP") || [];
  const catchers = players?.filter((p: any) => p.position === "C") || [];
  const infielders = players?.filter((p: any) => ["1B", "2B", "3B", "SS", "IF"].includes(p.position)) || [];
  const outfielders = players?.filter((p: any) => ["LF", "CF", "RF", "OF"].includes(p.position)) || [];
  const dh = players?.filter((p: any) => p.position === "DH" || p.position === "UT") || [];
  const other = players?.filter((p: any) => !["P", "RHP", "LHP", "C", "1B", "2B", "3B", "SS", "IF", "LF", "CF", "RF", "OF", "DH", "UT"].includes(p.position)) || [];

  const groups = [
    { label: "Pitchers", players: pitchers },
    { label: "Catchers", players: catchers },
    { label: "Infielders", players: infielders },
    { label: "Outfielders", players: outfielders },
    { label: "Designated Hitters / Utility", players: dh },
    { label: "Other", players: other },
  ].filter((g) => g.players.length > 0);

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
                  <th className="text-center">B/T</th>
                </tr>
              </thead>
              <tbody>
                {group.players.map((player: any) => (
                  <tr key={player.id}>
                    <td className="font-mono text-gray-400">{player.number || "—"}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        {player.imageUrl && (
                          <img
                            src={player.imageUrl}
                            alt=""
                            className="w-8 h-8 rounded-full object-cover bg-gray-100"
                            loading="lazy"
                          />
                        )}
                        <span className="font-medium text-sm">{player.name}</span>
                      </div>
                    </td>
                    <td className="text-center text-sm">{player.position}</td>
                    <td className="text-center text-sm text-gray-500">{player.year || "—"}</td>
                    <td className="text-center text-sm text-gray-500">—</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      ))}

      {(!players || players.length === 0) && (
        <div className="text-center py-12 text-gray-500">
          <p className="font-medium">Roster data is loading</p>
          <p className="text-sm mt-1">Player information will be available once the season roster is finalized.</p>
        </div>
      )}
    </div>
  );
}

function Schedule({ games }: { games: any[] }) {
  return (
    <div className="space-y-3">
      {games.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {games.map((game: any) => (
            <ScoreCard key={game.id} game={game} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-gray-500">
          <p className="font-medium">Schedule loading</p>
          <p className="text-sm mt-1">
            The full schedule and results will appear here once games are played.
          </p>
        </div>
      )}
    </div>
  );
}

function TeamStatsView({ teamId }: { teamId: string }) {
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <h3 className="font-display text-lg font-bold uppercase tracking-wide">
            Season Statistics
          </h3>
        </CardHeader>
        <CardContent>
          <p className="text-gray-500 text-sm">
            Detailed team statistics including batting, pitching, and fielding
            will populate as the season progresses. Stats are automatically
            aggregated from live data sources.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
