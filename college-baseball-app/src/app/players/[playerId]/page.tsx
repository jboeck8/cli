"use client";

import { useParams, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Card, CardHeader, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import type { TeamDetail, RosterPlayer } from "@/types";

async function fetchTeamData(teamId: string): Promise<TeamDetail> {
  const res = await fetch(`/api/teams?teamId=${teamId}`);
  if (!res.ok) throw new Error("Failed");
  return (await res.json()).data;
}

export default function PlayerProfilePage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const playerId = params.playerId as string;
  const teamId = searchParams.get("teamId") || "";

  const { data: team, isLoading } = useQuery({
    queryKey: ["team-detail", teamId],
    queryFn: () => fetchTeamData(teamId),
    enabled: !!teamId,
    staleTime: 300000,
  });

  if (isLoading) return <LoadingSpinner />;

  const player = team?.roster?.find((p) => p.id === playerId);

  if (!player) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-6">
        <Link href="/teams" className="text-sm text-brand-500 hover:underline mb-4 inline-block">
          &larr; Back to Teams
        </Link>
        <div className="text-center py-12 text-gray-500">
          <p className="font-medium">Player not found</p>
          <p className="text-sm mt-1">This player may not be in the current roster data.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <Link
        href={`/teams/${teamId}`}
        className="text-sm text-brand-500 dark:text-blue-400 hover:underline mb-4 inline-block"
      >
        &larr; Back to {team?.displayName || "Team"}
      </Link>

      {/* Player Header */}
      <Card className="mb-6 overflow-hidden">
        <div
          className="p-6 text-white"
          style={{
            background: team?.color
              ? `linear-gradient(135deg, ${team.color}, ${team.alternateColor || team.color}dd)`
              : "linear-gradient(135deg, #1e3a5f, #2563eb)",
          }}
        >
          <div className="flex items-center gap-6">
            {player.imageUrl ? (
              <img
                src={player.imageUrl}
                alt={player.name}
                className="w-24 h-24 md:w-32 md:h-32 rounded-xl object-cover bg-white/10"
              />
            ) : (
              <div className="w-24 h-24 md:w-32 md:h-32 rounded-xl bg-white/10 flex items-center justify-center">
                <span className="font-display text-4xl font-bold opacity-50">
                  {player.number || "#"}
                </span>
              </div>
            )}
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-1">
                {player.number && (
                  <span className="font-display text-3xl font-bold opacity-60">#{player.number}</span>
                )}
              </div>
              <h1 className="font-display text-2xl md:text-4xl font-bold tracking-wide">
                {player.name}
              </h1>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <Badge variant="new" className="bg-white/20 text-white border-white/30">
                  {player.positionName || player.position}
                </Badge>
                {player.year && (
                  <Badge variant="same" className="bg-white/10 text-white/80 border-white/20">
                    {player.year}
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-2 mt-3">
                {team?.logo && (
                  <img src={team.logo} alt="" className="w-5 h-5 object-contain" />
                )}
                <span className="text-sm opacity-80">{team?.displayName}</span>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Player Bio */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <Card>
          <CardHeader>
            <h3 className="font-display text-sm font-bold uppercase tracking-wide">Player Info</h3>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <InfoRow label="Position" value={player.positionName || player.position} />
              <InfoRow label="Number" value={player.number ? `#${player.number}` : "—"} />
              <InfoRow label="Class" value={player.year || "—"} />
              <InfoRow label="Height" value={player.height || "—"} />
              <InfoRow label="Weight" value={player.weight || "—"} />
              <InfoRow label="Hometown" value={player.birthPlace || "—"} />
              {player.batHand && <InfoRow label="Bats" value={player.batHand} />}
              {player.throwHand && <InfoRow label="Throws" value={player.throwHand} />}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h3 className="font-display text-sm font-bold uppercase tracking-wide">Team Info</h3>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <InfoRow label="Team" value={team?.displayName || "—"} />
              <InfoRow label="Conference" value={team?.conference || "—"} />
              <InfoRow label="Team Record" value={team?.record || "—"} />
              <InfoRow label="Conf Record" value={team?.confRecord || "—"} />
            </div>
            <Link
              href={`/teams/${teamId}`}
              className="inline-block mt-4 text-sm text-brand-500 hover:underline font-medium"
            >
              View Full Team Page &rarr;
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Teammates */}
      {team && (
        <Card>
          <CardHeader>
            <h3 className="font-display text-sm font-bold uppercase tracking-wide">
              Teammates at {player.position}
            </h3>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {team.roster
                .filter((p) => p.position === player.position && p.id !== player.id)
                .slice(0, 8)
                .map((teammate) => (
                  <Link
                    key={teammate.id}
                    href={`/players/${teammate.id}?teamId=${teamId}`}
                    className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                  >
                    {teammate.imageUrl ? (
                      <img
                        src={teammate.imageUrl}
                        alt=""
                        className="w-8 h-8 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-xs font-bold text-gray-500">
                        {teammate.number || "?"}
                      </div>
                    )}
                    <div>
                      <div className="text-sm font-medium">{teammate.name}</div>
                      <div className="text-xs text-gray-500">
                        #{teammate.number || "—"} · {teammate.year || "—"}
                      </div>
                    </div>
                  </Link>
                ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-gray-500">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
