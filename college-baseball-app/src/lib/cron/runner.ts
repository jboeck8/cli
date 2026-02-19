/**
 * Data Auto-Update Runner
 *
 * This script runs on a schedule (cron) to automatically fetch and update
 * data from ESPN and NCAA sources. It can be run:
 *
 * 1. As a cron job: `node -r tsx/cjs src/lib/cron/runner.ts`
 * 2. Via npm script: `npm run cron:update`
 * 3. As a Vercel Cron Job (see vercel.json)
 * 4. As a standalone process with node-cron
 *
 * During the season, this should run every 5 minutes during game hours
 * (typically 12pm-12am ET) and every 30 minutes outside game hours.
 */

import { updateScores } from "./tasks/updateScores";
import { updateTeams } from "./tasks/updateTeams";
import { updateStandings } from "./tasks/updateStandings";
import { updateRankings } from "./tasks/updateRankings";

type TaskResult = {
  task: string;
  status: "success" | "error";
  count: number;
  duration: number;
  error?: string;
};

async function runTask(
  name: string,
  fn: () => Promise<number>
): Promise<TaskResult> {
  const start = Date.now();
  try {
    const count = await fn();
    return {
      task: name,
      status: "success",
      count,
      duration: Date.now() - start,
    };
  } catch (error) {
    return {
      task: name,
      status: "error",
      count: 0,
      duration: Date.now() - start,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

async function main() {
  console.log("═══════════════════════════════════════════════════");
  console.log("  College Baseball Hub — Data Update Runner");
  console.log(`  Started: ${new Date().toISOString()}`);
  console.log("═══════════════════════════════════════════════════\n");

  const results: TaskResult[] = [];

  // Run tasks sequentially to avoid API rate limits
  console.log("[1/4] Updating scores...");
  results.push(await runTask("scores", updateScores));

  console.log("[2/4] Updating teams...");
  results.push(await runTask("teams", updateTeams));

  console.log("[3/4] Updating standings...");
  results.push(await runTask("standings", updateStandings));

  console.log("[4/4] Updating rankings...");
  results.push(await runTask("rankings", updateRankings));

  // Summary
  console.log("\n═══════════════════════════════════════════════════");
  console.log("  Summary:");
  for (const r of results) {
    const icon = r.status === "success" ? "✓" : "✗";
    console.log(
      `  ${icon} ${r.task}: ${r.status} (${r.count} records, ${r.duration}ms)${
        r.error ? ` - ${r.error}` : ""
      }`
    );
  }
  const totalDuration = results.reduce((sum, r) => sum + r.duration, 0);
  console.log(`\n  Total time: ${totalDuration}ms`);
  console.log("═══════════════════════════════════════════════════");
}

main().catch(console.error);
