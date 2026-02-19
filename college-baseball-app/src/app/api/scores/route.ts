import { NextRequest, NextResponse } from "next/server";
import { fetchScoreboard } from "@/lib/api/espn";

export const dynamic = "force-dynamic";
export const revalidate = 30; // revalidate every 30 seconds

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get("date") || undefined;
    const conference = searchParams.get("conference") || undefined;

    let games = await fetchScoreboard(date?.replace(/-/g, ""));

    // Filter by conference if provided
    if (conference) {
      // Conference filtering will be enhanced when we have team-conference mappings
      // For now, return all games
    }

    // Sort: in-progress first, then scheduled, then final
    const statusOrder: Record<string, number> = {
      in_progress: 0,
      scheduled: 1,
      final: 2,
      postponed: 3,
      cancelled: 4,
    };

    games.sort((a, b) => {
      const orderDiff = (statusOrder[a.status] ?? 5) - (statusOrder[b.status] ?? 5);
      if (orderDiff !== 0) return orderDiff;
      return new Date(a.date).getTime() - new Date(b.date).getTime();
    });

    return NextResponse.json({ data: games, meta: { total: games.length } });
  } catch (error) {
    console.error("Error fetching scores:", error);
    return NextResponse.json(
      { error: "Failed to fetch scores" },
      { status: 500 }
    );
  }
}
