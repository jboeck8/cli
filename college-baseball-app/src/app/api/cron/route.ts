import { NextRequest, NextResponse } from "next/server";
import { fetchScoreboard, fetchTeams } from "@/lib/api/espn";

/**
 * Cron endpoint for Vercel Cron Jobs.
 * Configure in vercel.json to run on a schedule.
 *
 * This endpoint triggers data updates from external sources.
 * In production, it would also write to the database.
 */
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  // Verify cron secret in production
  const authHeader = request.headers.get("authorization");
  if (
    process.env.CRON_SECRET &&
    authHeader !== `Bearer ${process.env.CRON_SECRET}`
  ) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const start = Date.now();
  const results: { task: string; status: string; count: number }[] = [];

  try {
    // Update scores
    const games = await fetchScoreboard();
    results.push({ task: "scores", status: "success", count: games.length });
  } catch (e) {
    results.push({ task: "scores", status: "error", count: 0 });
  }

  try {
    // Update teams
    const teams = await fetchTeams();
    results.push({ task: "teams", status: "success", count: teams.length });
  } catch (e) {
    results.push({ task: "teams", status: "error", count: 0 });
  }

  return NextResponse.json({
    ok: true,
    duration: Date.now() - start,
    results,
    timestamp: new Date().toISOString(),
  });
}
