import { NextRequest, NextResponse } from "next/server";
import { fetchStatLeaders } from "@/lib/api/espn";

export const dynamic = "force-dynamic";
export const revalidate = 600;

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category") || undefined;

    const data = await fetchStatLeaders(category);

    if (!data) {
      return NextResponse.json({
        data: { categories: [] },
        meta: { source: "espn", note: "Stats data may not be available yet for the current season" },
      });
    }

    // Parse the ESPN stats response
    const categories = (data.categories || data.leaders || []).map((cat: any) => ({
      name: cat.name || cat.displayName || "",
      displayName: cat.displayName || cat.name || "",
      leaders: (cat.leaders || cat.entries || []).slice(0, 50).map((entry: any, idx: number) => {
        const athlete = entry.athlete || entry.player || {};
        const team = athlete.team || entry.team || {};

        return {
          rank: idx + 1,
          id: athlete.id || "",
          name: athlete.displayName || athlete.fullName || "",
          team: team.displayName || team.shortDisplayName || team.name || "",
          teamId: team.id || "",
          teamLogo: team.logos?.[0]?.href || team.logo || "",
          teamAbbr: team.abbreviation || "",
          position: athlete.position?.abbreviation || "",
          headshot: athlete.headshot?.href || "",
          displayValue: entry.displayValue || entry.value || "",
          value: entry.value ?? 0,
          stats: entry.stats || [],
        };
      }),
    }));

    return NextResponse.json({
      data: { categories },
      meta: { source: "espn" },
    });
  } catch (error) {
    console.error("Error fetching stat leaders:", error);
    return NextResponse.json(
      { data: { categories: [] }, meta: { error: "Stats temporarily unavailable" } },
      { status: 200 }
    );
  }
}
