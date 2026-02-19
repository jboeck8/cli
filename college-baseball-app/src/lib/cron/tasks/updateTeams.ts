import { fetchTeams } from "@/lib/api/espn";

/**
 * Fetches all team data from ESPN.
 * In production, this upserts team records and conference assignments.
 */
export async function updateTeams(): Promise<number> {
  const teams = await fetchTeams();
  console.log(`  Fetched ${teams.length} teams`);

  // In production:
  // for (const team of teams) {
  //   await prisma.team.upsert({
  //     where: { espnId: team.id },
  //     update: { name: team.displayName, ... },
  //     create: { name: team.displayName, espnId: team.id, ... },
  //   });
  // }

  return teams.length;
}
