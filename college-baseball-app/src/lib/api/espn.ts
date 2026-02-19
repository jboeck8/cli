import axios from "axios";
import type {
  EspnScoreboardResponse,
  EspnTeamResponse,
  ScoreboardGame,
  GameTeam,
} from "@/types";

const ESPN_BASE = "https://site.api.espn.com/apis/site/v2/sports/baseball/college-baseball";
const ESPN_CORE = "https://sports.core.api.espn.com/v2/sports/baseball/leagues/college-baseball";

const client = axios.create({ timeout: 15000 });

// ─── Scoreboard ────────────────────────────────────────────────────

export async function fetchScoreboard(date?: string): Promise<ScoreboardGame[]> {
  const params: Record<string, string> = { limit: "200" };
  if (date) params.dates = date;

  const { data } = await client.get<EspnScoreboardResponse>(`${ESPN_BASE}/scoreboard`, {
    params,
  });

  return data.events.map(mapEventToGame);
}

function mapEventToGame(event: EspnScoreboardResponse["events"][0]): ScoreboardGame {
  const comp = event.competitions[0];
  const home = comp.competitors.find((c) => c.homeAway === "home")!;
  const away = comp.competitors.find((c) => c.homeAway === "away")!;

  const statusState = event.status.type.state;
  let status: ScoreboardGame["status"] = "scheduled";
  if (statusState === "in") status = "in_progress";
  else if (statusState === "post") status = "final";
  else if (event.status.type.name === "STATUS_POSTPONED") status = "postponed";
  else if (event.status.type.name === "STATUS_CANCELED") status = "cancelled";

  return {
    id: event.id,
    status,
    date: event.date,
    inning: status === "in_progress" ? event.status.period : undefined,
    inningHalf:
      status === "in_progress"
        ? event.status.displayClock?.includes("Bot")
          ? "bottom"
          : "top"
        : undefined,
    situation: comp.situation
      ? {
          balls: comp.situation.balls,
          strikes: comp.situation.strikes,
          outs: comp.situation.outs,
          onFirst: comp.situation.onFirst,
          onSecond: comp.situation.onSecond,
          onThird: comp.situation.onThird,
          batter: comp.situation.batter?.athlete?.displayName,
          pitcher: comp.situation.pitcher?.athlete?.displayName,
          lastPlay: comp.situation.lastPlay?.text,
        }
      : undefined,
    homeTeam: mapCompetitorToTeam(home),
    awayTeam: mapCompetitorToTeam(away),
    venue: comp.venue?.fullName,
    isConference: false, // determined by matching conferences later
  };
}

function mapCompetitorToTeam(comp: EspnScoreboardResponse["events"][0]["competitions"][0]["competitors"][0]): GameTeam {
  return {
    id: comp.team.id,
    name: comp.team.displayName,
    abbreviation: comp.team.abbreviation,
    logo: comp.team.logo,
    color: comp.team.color ? `#${comp.team.color}` : undefined,
    score: parseInt(comp.score || "0", 10),
    record: comp.records?.[0]?.summary,
    lineScore: comp.linescores?.map((ls) => ls.value) || [],
  };
}

// ─── Teams ─────────────────────────────────────────────────────────

export async function fetchTeams(conference?: string): Promise<EspnTeamResponse["team"][]> {
  const params: Record<string, string> = { limit: "400" };
  if (conference) params.groups = conference;

  const { data } = await client.get(`${ESPN_BASE}/teams`, { params });
  return data.sports?.[0]?.leagues?.[0]?.teams?.map((t: { team: EspnTeamResponse["team"] }) => t.team) || [];
}

export async function fetchTeam(teamId: string): Promise<EspnTeamResponse["team"]> {
  const { data } = await client.get(`${ESPN_BASE}/teams/${teamId}`, {
    params: { enable: "roster,stats" },
  });
  return data.team;
}

// ─── Team Schedule/Results ─────────────────────────────────────────

export async function fetchTeamSchedule(teamId: string, season?: number) {
  const { data } = await client.get(`${ESPN_BASE}/teams/${teamId}/schedule`, {
    params: season ? { season } : undefined,
  });
  return data;
}

// ─── Standings ─────────────────────────────────────────────────────

export async function fetchStandings(conference?: string) {
  const params: Record<string, string> = {};
  if (conference) params.group = conference;

  try {
    const { data } = await client.get(`${ESPN_CORE}/seasons/2026/types/2/groups`, {
      params: { limit: "50" },
    });
    return data;
  } catch {
    // Fallback: try NCAA API
    return null;
  }
}

// ─── Rankings ──────────────────────────────────────────────────────

export async function fetchRankings() {
  try {
    const { data } = await client.get(`${ESPN_BASE}/rankings`);
    return data;
  } catch {
    return null;
  }
}

// ─── Game Detail (Box Score) ───────────────────────────────────────

export async function fetchGameSummary(gameId: string) {
  const { data } = await client.get(
    `https://site.api.espn.com/apis/site/v2/sports/baseball/college-baseball/summary`,
    { params: { event: gameId } }
  );
  return data;
}
