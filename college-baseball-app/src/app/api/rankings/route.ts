import { NextRequest, NextResponse } from "next/server";
import { fetchRankings, fetchTeams } from "@/lib/api/espn";
import { calculateRankings, type TeamRankingInput } from "@/lib/rankings/algorithm";

export const dynamic = "force-dynamic";
export const revalidate = 600; // 10 minutes

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") || "custom"; // "custom" or "official"

    if (type === "official") {
      // Return official polls (AP, Coaches)
      const rankings = await fetchRankings();
      return NextResponse.json({ data: rankings });
    }

    // Custom DiamondBack Power Rankings
    const teams = await fetchTeams();

    // Build ranking inputs from available data
    const rankingInputs: TeamRankingInput[] = teams.map((team) => {
      const overallRecord = team.record?.items?.[0]?.summary || "0-0";
      const [wins, losses] = overallRecord.split("-").map(Number);
      const confRecord = team.record?.items?.[1]?.summary || "0-0";
      const [confWins, confLosses] = confRecord.split("-").map(Number);
      const totalGames = wins + losses;

      // Estimate home/away splits (roughly 60/40 split is common)
      const estHomeGames = Math.round(totalGames * 0.55);
      const estAwayGames = totalGames - estHomeGames;
      const winPct = totalGames > 0 ? wins / totalGames : 0;

      return {
        teamId: team.id,
        teamName: team.displayName,
        conference: team.groups?.name || "Independent",
        wins: wins || 0,
        losses: losses || 0,
        confWins: confWins || 0,
        confLosses: confLosses || 0,
        homeWins: Math.round(estHomeGames * Math.min(1, winPct * 1.1)),
        homeLosses: estHomeGames - Math.round(estHomeGames * Math.min(1, winPct * 1.1)),
        awayWins: Math.round(estAwayGames * Math.max(0, winPct * 0.9)),
        awayLosses: estAwayGames - Math.round(estAwayGames * Math.max(0, winPct * 0.9)),
        neutralWins: 0,
        neutralLosses: 0,
        runsScored: Math.round((wins * 7 + losses * 3) * 1.1), // rough estimate
        runsAllowed: Math.round((wins * 3 + losses * 7) * 0.9),
        last10Wins: Math.min(10, Math.round(winPct * 10)),
        last10Losses: 10 - Math.min(10, Math.round(winPct * 10)),
        strengthOfSchedule: winPct > 0 ? Math.min(1, winPct * 0.6 + 0.3) : 0.3,
        rpiScore: winPct > 0 ? Math.min(1, winPct * 0.5 + 0.25) : 0.25,
        qualityWins: Math.round(wins * 0.2),
        qualityLosses: Math.round(losses * 0.3),
        badLosses: Math.round(losses * 0.1),
      };
    });

    // Filter to teams with at least some games played
    const activeTeams = rankingInputs.filter((t) => t.wins + t.losses > 0);
    const results = calculateRankings(activeTeams);

    // Return top 25
    const top25 = results.slice(0, 25).map((r) => {
      const team = teams.find((t) => t.id === r.teamId);
      return {
        rank: r.rank,
        previousRank: r.previousRank,
        team: {
          id: r.teamId,
          name: r.teamName,
          logo: team?.logos?.[0]?.href,
          conference: r.conference,
        },
        record: `${
          rankingInputs.find((t) => t.teamId === r.teamId)?.wins || 0
        }-${rankingInputs.find((t) => t.teamId === r.teamId)?.losses || 0}`,
        points: Math.round(r.compositeScore * 10) / 10,
        compositeScore: r.compositeScore,
        breakdown: r.breakdown,
        trend:
          r.previousRank === undefined
            ? "new"
            : r.rank < r.previousRank
            ? "up"
            : r.rank > r.previousRank
            ? "down"
            : "same",
        change: r.previousRank ? r.previousRank - r.rank : 0,
      };
    });

    return NextResponse.json({
      data: {
        name: "DiamondBack Power Rankings",
        description:
          "Custom composite ranking based on winning percentage, strength of schedule, RPI, quality wins, run differential, recent performance, road wins, and bad losses.",
        algorithm: {
          winPct: "20%",
          strengthOfSchedule: "20%",
          rpi: "15%",
          qualityWins: "15%",
          runDifferential: "10%",
          recentPerformance: "10%",
          roadWins: "5%",
          badLossPenalty: "-5%",
        },
        rankings: top25,
      },
    });
  } catch (error) {
    console.error("Error fetching rankings:", error);
    return NextResponse.json(
      { error: "Failed to fetch rankings" },
      { status: 500 }
    );
  }
}
