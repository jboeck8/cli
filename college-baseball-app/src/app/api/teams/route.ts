import { NextRequest, NextResponse } from "next/server";
import { fetchTeams } from "@/lib/api/espn";

export const dynamic = "force-dynamic";
export const revalidate = 3600; // revalidate every hour

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const conference = searchParams.get("conference") || undefined;

    const teams = await fetchTeams(conference);

    return NextResponse.json({
      data: teams.map((t) => ({
        id: t.id,
        name: t.displayName,
        abbreviation: t.abbreviation,
        logo: t.logos?.[0]?.href,
        color: t.color ? `#${t.color}` : undefined,
        conference: t.groups?.name,
        record: t.record?.items?.[0]?.summary,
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
