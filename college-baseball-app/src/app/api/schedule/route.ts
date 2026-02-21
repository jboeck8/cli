import { NextRequest, NextResponse } from "next/server";
import { fetchTeamSchedule } from "@/lib/api/espn";

export const dynamic = "force-dynamic";
export const revalidate = 300;

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const teamId = searchParams.get("teamId");

    if (!teamId) {
      return NextResponse.json(
        { error: "teamId is required" },
        { status: 400 }
      );
    }

    const raw = await fetchTeamSchedule(teamId);

    // Parse schedule events into clean format
    const events = (raw.events || []).map((event: any) => {
      const comp = event.competitions?.[0];
      const home = comp?.competitors?.find((c: any) => c.homeAway === "home");
      const away = comp?.competitors?.find((c: any) => c.homeAway === "away");
      const isHome = home?.team?.id === teamId;
      const opponent = isHome ? away : home;
      const team = isHome ? home : away;

      const statusState = event.status?.type?.state || "pre";
      let status: string = "scheduled";
      if (statusState === "in") status = "in_progress";
      else if (statusState === "post") status = "final";

      const teamScore = parseInt(team?.score || "0", 10);
      const oppScore = parseInt(opponent?.score || "0", 10);
      let result = "";
      if (status === "final") {
        result = teamScore > oppScore ? "W" : teamScore < oppScore ? "L" : "T";
      }

      return {
        id: event.id,
        date: event.date,
        status,
        statusDetail: event.status?.type?.shortDetail || event.status?.type?.description || "",
        isHome,
        opponent: {
          id: opponent?.team?.id || "",
          name: opponent?.team?.displayName || "",
          abbreviation: opponent?.team?.abbreviation || "",
          logo: opponent?.team?.logos?.[0]?.href || opponent?.team?.logo,
        },
        teamScore,
        opponentScore: oppScore,
        result,
        venue: comp?.venue?.fullName || "",
      };
    });

    // Sort by date
    events.sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime());

    return NextResponse.json({
      data: events,
      meta: {
        total: events.length,
        teamId,
        season: raw.season?.year || new Date().getFullYear(),
      },
    });
  } catch (error) {
    console.error("Error fetching schedule:", error);
    return NextResponse.json(
      { error: "Failed to fetch schedule" },
      { status: 500 }
    );
  }
}
