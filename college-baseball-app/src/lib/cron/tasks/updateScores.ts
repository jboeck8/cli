import { fetchScoreboard } from "@/lib/api/espn";

/**
 * Fetches current scoreboard data from ESPN and logs the count.
 * In production with a database, this would upsert game records.
 */
export async function updateScores(): Promise<number> {
  const games = await fetchScoreboard();
  console.log(`  Fetched ${games.length} games from scoreboard`);

  // In production, upsert into database:
  // for (const game of games) {
  //   await prisma.game.upsert({
  //     where: { espnId: game.id },
  //     update: { ... },
  //     create: { ... },
  //   });
  // }

  return games.length;
}
