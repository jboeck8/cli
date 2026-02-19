import { NextRequest, NextResponse } from "next/server";
import { fetchTeam } from "@/lib/api/espn";

export const dynamic = "force-dynamic";
export const revalidate = 3600;

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const teamId = searchParams.get("teamId");

    if (!teamId) {
      return NextResponse.json(
        { error: "teamId query parameter is required" },
        { status: 400 }
      );
    }

    const team = await fetchTeam(teamId);

    const players =
      team.athletes?.map((a) => ({
        id: a.id,
        name: a.displayName,
        firstName: a.firstName,
        lastName: a.lastName,
        number: a.jersey,
        position: a.position.abbreviation,
        positionName: a.position.displayName,
        year: a.experience?.displayValue,
        imageUrl: a.headshot?.href,
        team: {
          id: team.id,
          name: team.displayName,
          logo: team.logos?.[0]?.href,
        },
      })) || [];

    return NextResponse.json({
      data: players,
      meta: { total: players.length, team: team.displayName },
    });
  } catch (error) {
    console.error("Error fetching players:", error);
    return NextResponse.json(
      { error: "Failed to fetch players" },
      { status: 500 }
    );
  }
}
