import { NextRequest, NextResponse } from "next/server";
import { fetchRankings, fetchTeams } from "@/lib/api/espn";

export const dynamic = "force-dynamic";
export const revalidate = 300;

/**
 * Road to College World Series API
 *
 * Provides:
 * 1. Current projected field of 64
 * 2. National seed projections (top 16)
 * 3. Bubble teams
 * 4. Auto-bid tracker (29 conference champions)
 * 5. At-large bid projections (35 spots)
 * 6. Tournament format explanation
 */
export async function GET(request: NextRequest) {
  try {
    const teams = await fetchTeams();

    // Build projections based on team records and conference standings
    const teamData = teams
      .map((team) => {
        const overallRecord = team.record?.items?.[0]?.summary || "0-0";
        const [wins, losses] = overallRecord.split("-").map(Number);
        const totalGames = wins + losses;
        const winPct = totalGames > 0 ? wins / totalGames : 0;

        return {
          id: team.id,
          name: team.displayName,
          abbreviation: team.abbreviation,
          logo: team.logos?.[0]?.href,
          color: team.color ? `#${team.color}` : undefined,
          conference: team.groups?.name || "Independent",
          conferenceAbbr: team.groups?.abbreviation || "IND",
          wins: wins || 0,
          losses: losses || 0,
          record: overallRecord,
          winPct,
        };
      })
      .filter((t) => t.wins + t.losses > 0)
      .sort((a, b) => b.winPct - a.winPct);

    // Project national seeds (top 16)
    const nationalSeeds = teamData.slice(0, 16).map((t, i) => ({
      seed: i + 1,
      ...t,
      projection: "National Seed",
    }));

    // Project at-large bids (next ~48 teams by winning percentage as proxy)
    const remainingTeams = teamData.slice(16);
    const atLargeBids = remainingTeams.slice(0, 48).map((t) => ({
      ...t,
      projection: "At-Large Bid" as const,
    }));

    // Bubble teams (next 10-15 after the projected field)
    const bubbleTeams = remainingTeams.slice(48, 63).map((t) => ({
      ...t,
      projection: "Bubble" as const,
    }));

    // Just outside
    const justOutside = remainingTeams.slice(63, 73).map((t) => ({
      ...t,
      projection: "Just Outside" as const,
    }));

    // Conference auto-bid leaders
    const confLeaders = new Map<string, typeof teamData[0]>();
    for (const team of teamData) {
      const conf = team.conference;
      if (!confLeaders.has(conf) || team.winPct > (confLeaders.get(conf)?.winPct || 0)) {
        confLeaders.set(conf, team);
      }
    }
    const autoBids = Array.from(confLeaders.entries())
      .map(([conf, team]) => ({
        conference: conf,
        leader: {
          id: team.id,
          name: team.name,
          record: team.record,
          logo: team.logo,
        },
      }))
      .sort((a, b) => a.conference.localeCompare(b.conference));

    const tournamentFormat = {
      totalTeams: 64,
      autoBids: 29,
      atLargeBids: 35,
      nationalSeeds: 16,
      rounds: [
        {
          name: "Regionals",
          format: "Double Elimination",
          description:
            "64 teams split into 16 four-team brackets. Each regional is hosted by a national seed. Teams must lose twice to be eliminated.",
          teams: 64,
          advancing: 16,
        },
        {
          name: "Super Regionals",
          format: "Best of 3",
          description:
            "16 regional winners paired into 8 matchups. Higher seed hosts. First team to win 2 games advances.",
          teams: 16,
          advancing: 8,
        },
        {
          name: "College World Series",
          format: "Double Elimination Brackets",
          description:
            "8 teams split into two 4-team double-elimination brackets at Charles Schwab Field in Omaha, Nebraska.",
          teams: 8,
          advancing: 2,
        },
        {
          name: "CWS Finals",
          format: "Best of 3",
          description:
            "The two bracket winners play a best-of-three series for the national championship.",
          teams: 2,
          advancing: 1,
        },
      ],
      selectionCriteria: [
        "Overall record and winning percentage",
        "Conference record and standing",
        "Rating Percentage Index (RPI)",
        "Strength of Schedule (SOS)",
        "Quality wins (vs. top 50 RPI teams)",
        "Results against common opponents",
        "Head-to-head results",
        "Road and neutral-site record",
        "Recent performance trends",
        "Significant injuries to key players (considered but not primary)",
      ],
    };

    return NextResponse.json({
      data: {
        nationalSeeds,
        atLargeBids,
        bubbleTeams,
        justOutside,
        autoBids,
        tournamentFormat,
        projectedField: [...nationalSeeds, ...atLargeBids].slice(0, 64),
        lastUpdated: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("Error fetching CWS data:", error);
    return NextResponse.json(
      { error: "Failed to fetch CWS projection data" },
      { status: 500 }
    );
  }
}
