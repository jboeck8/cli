import { NextRequest, NextResponse } from "next/server";
import { fetchTeamDetail, fetchPlayerDetail } from "@/lib/api/espn";

export const dynamic = "force-dynamic";
export const revalidate = 3600;

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const teamId = searchParams.get("teamId");
    const playerId = searchParams.get("playerId");

    // Individual player detail
    if (playerId) {
      const player = await fetchPlayerDetail(playerId);
      if (player) {
        return NextResponse.json({ data: player });
      }
      return NextResponse.json(
        { error: "Player not found" },
        { status: 404 }
      );
    }

    // Team roster
    if (!teamId) {
      return NextResponse.json(
        { error: "teamId or playerId query parameter is required" },
        { status: 400 }
      );
    }

    const detail = await fetchTeamDetail(teamId);

    return NextResponse.json({
      data: detail.roster,
      meta: {
        total: detail.roster.length,
        team: detail.displayName,
        teamId: detail.id,
        teamLogo: detail.logo,
        teamColor: detail.color,
        conference: detail.conference,
        record: detail.record,
      },
    });
  } catch (error) {
    console.error("Error fetching players:", error);
    return NextResponse.json(
      { error: "Failed to fetch players" },
      { status: 500 }
    );
  }
}
