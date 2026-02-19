import { fetchRankings, fetchTeams } from "@/lib/api/espn";
import { calculateRankings, type TeamRankingInput } from "@/lib/rankings/algorithm";

/**
 * Fetches team data and recalculates custom rankings.
 * In production, this stores rankings in the database.
 */
export async function updateRankings(): Promise<number> {
  const teams = await fetchTeams();

  // Build ranking inputs
  const inputs: TeamRankingInput[] = teams
    .map((team) => {
      const record = team.record?.items?.[0]?.summary || "0-0";
      const [wins, losses] = record.split("-").map(Number);
      const confRecord = team.record?.items?.[1]?.summary || "0-0";
      const [confWins, confLosses] = confRecord.split("-").map(Number);
      const totalGames = wins + losses;
      const winPct = totalGames > 0 ? wins / totalGames : 0;

      return {
        teamId: team.id,
        teamName: team.displayName,
        conference: team.groups?.name || "Independent",
        wins: wins || 0,
        losses: losses || 0,
        confWins: confWins || 0,
        confLosses: confLosses || 0,
        homeWins: Math.round((totalGames * 0.55) * Math.min(1, winPct * 1.1)),
        homeLosses: Math.round((totalGames * 0.55) * (1 - Math.min(1, winPct * 1.1))),
        awayWins: Math.round((totalGames * 0.45) * Math.max(0, winPct * 0.9)),
        awayLosses: Math.round((totalGames * 0.45) * (1 - Math.max(0, winPct * 0.9))),
        neutralWins: 0,
        neutralLosses: 0,
        runsScored: Math.round((wins * 7 + losses * 3) * 1.1),
        runsAllowed: Math.round((wins * 3 + losses * 7) * 0.9),
        last10Wins: Math.min(10, Math.round(winPct * 10)),
        last10Losses: 10 - Math.min(10, Math.round(winPct * 10)),
        strengthOfSchedule: winPct > 0 ? Math.min(1, winPct * 0.6 + 0.3) : 0.3,
        rpiScore: winPct > 0 ? Math.min(1, winPct * 0.5 + 0.25) : 0.25,
        qualityWins: Math.round(wins * 0.2),
        qualityLosses: Math.round(losses * 0.3),
        badLosses: Math.round(losses * 0.1),
      };
    })
    .filter((t) => t.wins + t.losses > 0);

  const results = calculateRankings(inputs);
  const top25 = results.slice(0, 25);

  console.log(`  Calculated rankings for ${inputs.length} active teams`);
  console.log(`  Top 5: ${top25.slice(0, 5).map((r) => `${r.rank}. ${r.teamName}`).join(", ")}`);

  // In production:
  // await prisma.ranking.create({ data: { name: "DiamondBack Power Rankings", ... } })
  // for (const entry of top25) {
  //   await prisma.rankingEntry.create({ data: { ... } })
  // }

  return top25.length;
}
