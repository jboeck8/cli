import axios from "axios";

const NCAA_BASE = process.env.NCAA_API_BASE_URL || "https://ncaa-api.henrygd.me";

const client = axios.create({
  baseURL: NCAA_BASE,
  timeout: 15000,
});

// ─── Scoreboard ────────────────────────────────────────────────────

export async function fetchNcaaScoreboard(date?: string) {
  // NCAA API mirrors ncaa.com URL structure:
  // /scoreboard/baseball/d1/2026/01/all-conf
  const now = new Date();
  const year = now.getFullYear();

  // NCAA uses week-based URLs for some sports; baseball uses date ranges
  // Fallback approach: we use the general scoreboard endpoint
  const { data } = await client.get(`/scoreboard/baseball/d1/${year}/all-conf`);
  return data;
}

// ─── Stats ─────────────────────────────────────────────────────────

export async function fetchNcaaTeamStats(statType: string) {
  // stat types: batting_average, earned_run_average, home_runs, etc.
  const { data } = await client.get(`/stats/baseball/d1/current/team/${statType}`);
  return data;
}

export async function fetchNcaaPlayerStats(statType: string) {
  const { data } = await client.get(`/stats/baseball/d1/current/individual/${statType}`);
  return data;
}

// ─── Rankings ──────────────────────────────────────────────────────

export async function fetchNcaaRankings(poll?: string) {
  const pollName = poll || "coaches";
  const { data } = await client.get(`/rankings/baseball/d1/${pollName}`);
  return data;
}

// ─── Standings ─────────────────────────────────────────────────────

export async function fetchNcaaStandings() {
  const { data } = await client.get(`/standings/baseball/d1`);
  return data;
}

// ─── Game Details ──────────────────────────────────────────────────

export async function fetchNcaaGame(gameId: string) {
  const { data } = await client.get(`/game/${gameId}`);
  return data;
}

export async function fetchNcaaBoxScore(gameId: string) {
  const { data } = await client.get(`/game/${gameId}/boxscore`);
  return data;
}

// ─── Schools ───────────────────────────────────────────────────────

export async function fetchNcaaSchools() {
  const { data } = await client.get(`/schools-index`);
  return data;
}
