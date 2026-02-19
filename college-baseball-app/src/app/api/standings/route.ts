import { NextRequest, NextResponse } from "next/server";
import { fetchScoreboard, fetchTeams } from "@/lib/api/espn";
import { D1_CONFERENCES } from "@/lib/utils/conferences";

export const dynamic = "force-dynamic";
export const revalidate = 300; // 5 minutes

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const conferenceFilter = searchParams.get("conference") || undefined;

    // Build standings from teams data which includes records
    const teams = await fetchTeams();

    // Group by conference
    const conferenceMap = new Map<string, typeof teams>();
    for (const team of teams) {
      const confName = team.groups?.name || "Independent";
      if (conferenceFilter && team.groups?.abbreviation !== conferenceFilter) continue;
      if (!conferenceMap.has(confName)) conferenceMap.set(confName, []);
      conferenceMap.get(confName)!.push(team);
    }

    const standings = Array.from(conferenceMap.entries()).map(([conference, confTeams]) => {
      const confInfo = D1_CONFERENCES.find(
        (c) => c.name === conference || c.abbreviation === conference
      );

      const teamStandings = confTeams
        .map((team) => {
          const overallRecord = team.record?.items?.[0]?.summary || "0-0";
          const [wins, losses] = overallRecord.split("-").map(Number);
          // Conference record is often the second record item
          const confRecord = team.record?.items?.[1]?.summary || "0-0";
          const [confWins, confLosses] = confRecord.split("-").map(Number);
          const totalConfGames = confWins + confLosses;

          return {
            team: {
              id: team.id,
              name: team.displayName,
              abbreviation: team.abbreviation,
              logo: team.logos?.[0]?.href,
            },
            confWins: confWins || 0,
            confLosses: confLosses || 0,
            confPct: totalConfGames > 0 ? confWins / totalConfGames : 0,
            overallWins: wins || 0,
            overallLosses: losses || 0,
            overallPct: wins + losses > 0 ? wins / (wins + losses) : 0,
          };
        })
        .sort((a, b) => b.confPct - a.confPct || b.overallPct - a.overallPct);

      // Calculate games back
      const leader = teamStandings[0];
      const leaderWinPct = leader?.confPct || 0;
      const leaderGames = leader ? leader.confWins + leader.confLosses : 0;

      return {
        conference: conference,
        abbreviation: confInfo?.abbreviation || conference,
        teams: teamStandings.map((t, idx) => {
          const teamGames = t.confWins + t.confLosses;
          const gb =
            leaderGames > 0 && teamGames > 0
              ? (leader.confWins - t.confWins + (t.confLosses - leader.confLosses)) / 2
              : 0;

          return {
            rank: idx + 1,
            ...t,
            gamesBack: Math.max(0, gb),
          };
        }),
      };
    });

    // Sort conferences alphabetically
    standings.sort((a, b) => a.conference.localeCompare(b.conference));

    return NextResponse.json({ data: standings });
  } catch (error) {
    console.error("Error fetching standings:", error);
    return NextResponse.json(
      { error: "Failed to fetch standings" },
      { status: 500 }
    );
  }
}
