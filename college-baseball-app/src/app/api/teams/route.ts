import { NextRequest, NextResponse } from "next/server";
import { fetchTeams, fetchTeamDetail } from "@/lib/api/espn";

export const dynamic = "force-dynamic";
export const revalidate = 3600;

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const conference = searchParams.get("conference") || undefined;
    const teamId = searchParams.get("teamId") || undefined;

    // Single team detail
    if (teamId) {
      const detail = await fetchTeamDetail(teamId);
      return NextResponse.json({ data: detail });
    }

    // All teams list
    const teams = await fetchTeams(conference);

    return NextResponse.json({
      data: teams.map((t) => ({
        id: t.id,
        name: t.displayName,
        abbreviation: t.abbreviation,
        logo: t.logos?.[0]?.href,
        color: t.color ? `#${t.color}` : undefined,
        conference: t.groups?.name,
        conferenceId: t.groups?.id,
        record: t.record?.items?.[0]?.summary,
        confRecord: t.record?.items?.[1]?.summary,
        standingSummary: t.standingSummary,
      })),
      meta: { total: teams.length },
    });
  } catch (error) {
    console.error("Error fetching teams:", error);
    return NextResponse.json(
      { error: "Failed to fetch teams" },
      { status: 500 }
    );
  }
}
