import axios from "axios";
import type {
  EspnScoreboardResponse,
  EspnTeamResponse,
  ScoreboardGame,
  GameTeam,
  GameDetail,
  TeamBoxScore,
  GamePlay,
  GameLeader,
  TeamDetail,
  RosterPlayer,
  OfficialPoll,
  OfficialPollRank,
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
    statusDetail: event.status.type.shortDetail || event.status.type.description,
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
          batterId: comp.situation.batter?.athlete?.id,
          pitcher: comp.situation.pitcher?.athlete?.displayName,
          pitcherId: comp.situation.pitcher?.athlete?.id,
          lastPlay: comp.situation.lastPlay?.text,
        }
      : undefined,
    homeTeam: mapCompetitorToTeam(home),
    awayTeam: mapCompetitorToTeam(away),
    venue: comp.venue?.fullName,
    isConference: false,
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
    hits: comp.hits,
    errors: comp.errors,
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

// ─── Team Detail (Structured) ─────────────────────────────────────

export async function fetchTeamDetail(teamId: string): Promise<TeamDetail> {
  const team = await fetchTeam(teamId);

  const roster: RosterPlayer[] = (team.athletes || []).map((a) => ({
    id: a.id,
    name: a.displayName,
    firstName: a.firstName,
    lastName: a.lastName,
    number: a.jersey,
    position: a.position.abbreviation,
    positionName: a.position.displayName,
    year: a.experience?.displayValue,
    imageUrl: a.headshot?.href,
    height: a.displayHeight,
    weight: a.displayWeight,
    birthPlace: a.birthPlace ? `${a.birthPlace.city}, ${a.birthPlace.state}` : undefined,
  }));

  return {
    id: team.id,
    name: team.name,
    abbreviation: team.abbreviation,
    displayName: team.displayName,
    color: team.color ? `#${team.color}` : undefined,
    alternateColor: team.alternateColor ? `#${team.alternateColor}` : undefined,
    logo: team.logos?.[0]?.href,
    conference: team.groups?.name,
    conferenceId: team.groups?.id,
    record: team.record?.items?.[0]?.summary,
    confRecord: team.record?.items?.[1]?.summary,
    standingSummary: team.standingSummary,
    roster,
    links: team.links || [],
  };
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
    return null;
  }
}

// ─── Rankings ──────────────────────────────────────────────────────

export async function fetchRankings(): Promise<OfficialPoll[]> {
  try {
    const { data } = await client.get(`${ESPN_BASE}/rankings`);

    if (!data?.rankings?.length) return [];

    return data.rankings.map((poll: any) => ({
      name: poll.name || poll.headline || "Poll",
      type: poll.type || "unknown",
      ranks: (poll.ranks || []).map((rank: any): OfficialPollRank => {
        const current = rank.current ?? rank.rank ?? 0;
        const previous = rank.previous ?? rank.previousRank ?? current;

        return {
          current,
          previous,
          points: rank.points,
          team: {
            id: rank.team?.id || "",
            name: rank.team?.displayName || rank.team?.name || "",
            logo: rank.team?.logos?.[0]?.href || rank.team?.logo,
            abbreviation: rank.team?.abbreviation,
          },
          record: rank.recordSummary || rank.record || "",
          trend: current < previous ? "up" : current > previous ? "down" : "same",
          change: previous - current,
        };
      }),
    }));
  } catch {
    return [];
  }
}

// ─── Game Detail (Full Box Score) ─────────────────────────────────

export async function fetchGameSummary(gameId: string): Promise<any> {
  const { data } = await client.get(
    `${ESPN_BASE}/summary`,
    { params: { event: gameId } }
  );
  return data;
}

export async function fetchGameDetail(gameId: string): Promise<GameDetail> {
  const raw = await fetchGameSummary(gameId);

  const header = raw.header;
  const competition = header?.competitions?.[0];
  const homeComp = competition?.competitors?.find((c: any) => c.homeAway === "home");
  const awayComp = competition?.competitors?.find((c: any) => c.homeAway === "away");

  const statusState = header?.status?.type?.state || "pre";
  const statusDetail = header?.status?.type?.shortDetail || header?.status?.type?.description || "";

  // Parse boxscore players
  const boxscore = parseBoxScore(raw.boxscore);

  // Parse plays
  const plays = parsePlays(raw.plays);

  // Parse leaders
  const leaders = parseLeaders(raw.leaders);

  // Parse situation for live games
  let situation: GameDetail["situation"];
  let inning: number | undefined;
  let inningHalf: "top" | "bottom" | undefined;
  if (statusState === "in") {
    inning = header?.status?.period;
    inningHalf = header?.status?.displayClock?.includes("Bot") ? "bottom" : "top";
    const sit = competition?.situation || raw.situation;
    if (sit) {
      situation = {
        balls: sit.balls,
        strikes: sit.strikes,
        outs: sit.outs,
        onFirst: sit.onFirst,
        onSecond: sit.onSecond,
        onThird: sit.onThird,
        batter: sit.batter?.athlete?.displayName,
        batterId: sit.batter?.athlete?.id,
        pitcher: sit.pitcher?.athlete?.displayName,
        pitcherId: sit.pitcher?.athlete?.id,
        lastPlay: sit.lastPlay?.text,
      };
    }
  }

  return {
    id: gameId,
    status: statusState === "in" ? "in_progress" : statusState === "post" ? "final" : "scheduled",
    statusDetail,
    venue: competition?.venue?.fullName,
    attendance: competition?.attendance,
    home: {
      team: {
        id: homeComp?.team?.id || "",
        name: homeComp?.team?.displayName || "Home",
        abbreviation: homeComp?.team?.abbreviation || "HOME",
        logo: homeComp?.team?.logos?.[0]?.href,
        color: homeComp?.team?.color ? `#${homeComp.team.color}` : undefined,
        record: homeComp?.record?.[0]?.displayValue,
      },
      score: parseInt(homeComp?.score || "0", 10),
      lineScore: homeComp?.linescores?.map((ls: any) => ls.displayValue ?? ls.value ?? 0) || [],
      hits: parseInt(homeComp?.hits ?? "0", 10),
      errors: parseInt(homeComp?.errors ?? "0", 10),
      winner: homeComp?.winner,
    },
    away: {
      team: {
        id: awayComp?.team?.id || "",
        name: awayComp?.team?.displayName || "Away",
        abbreviation: awayComp?.team?.abbreviation || "AWAY",
        logo: awayComp?.team?.logos?.[0]?.href,
        color: awayComp?.team?.color ? `#${awayComp.team.color}` : undefined,
        record: awayComp?.record?.[0]?.displayValue,
      },
      score: parseInt(awayComp?.score || "0", 10),
      lineScore: awayComp?.linescores?.map((ls: any) => ls.displayValue ?? ls.value ?? 0) || [],
      hits: parseInt(awayComp?.hits ?? "0", 10),
      errors: parseInt(awayComp?.errors ?? "0", 10),
      winner: awayComp?.winner,
    },
    situation,
    inning,
    inningHalf,
    boxscore,
    plays,
    leaders,
  };
}

function parseBoxScore(boxscore: any): TeamBoxScore[] {
  if (!boxscore?.players?.length) return [];

  return boxscore.players.map((teamData: any) => {
    const team = teamData.team || {};
    const homeAway = teamData.homeAway || "home";

    const battingStats = teamData.statistics?.find((s: any) => s.name === "batting" || s.type === "batting");
    const pitchingStats = teamData.statistics?.find((s: any) => s.name === "pitching" || s.type === "pitching");

    return {
      teamId: team.id || "",
      teamName: team.displayName || team.shortDisplayName || "",
      teamAbbr: team.abbreviation || "",
      teamLogo: team.logo,
      teamColor: team.color ? `#${team.color}` : undefined,
      homeAway,
      batting: {
        labels: battingStats?.labels || ["AB", "R", "H", "RBI", "BB", "SO", "AVG"],
        players: (battingStats?.athletes || []).map((a: any) => ({
          id: a.athlete?.id || "",
          name: a.athlete?.displayName || "",
          jersey: a.athlete?.jersey,
          position: a.athlete?.position?.abbreviation,
          headshot: a.athlete?.headshot?.href,
          battingOrder: a.starter ? "starter" : "sub",
          stats: a.stats || [],
        })),
        totals: battingStats?.totals || [],
      },
      pitching: {
        labels: pitchingStats?.labels || ["IP", "H", "R", "ER", "BB", "SO", "HR", "ERA"],
        players: (pitchingStats?.athletes || []).map((a: any) => ({
          id: a.athlete?.id || "",
          name: a.athlete?.displayName || "",
          jersey: a.athlete?.jersey,
          position: a.athlete?.position?.abbreviation,
          headshot: a.athlete?.headshot?.href,
          stats: a.stats || [],
        })),
        totals: pitchingStats?.totals || [],
      },
    } as TeamBoxScore;
  });
}

function parsePlays(playsData: any): GamePlay[] {
  if (!playsData?.length) return [];

  const plays: GamePlay[] = [];

  for (const period of playsData) {
    const periodNum = period.period?.number || 0;
    const periodDisplay = period.period?.displayValue || `Inning ${periodNum}`;

    for (const item of period.items || []) {
      plays.push({
        id: item.id || `${periodNum}-${plays.length}`,
        period: periodNum,
        periodDisplay,
        text: item.text || item.description || "",
        scoreValue: item.scoreValue,
        scoringPlay: item.scoringPlay,
        awayScore: item.awayScore,
        homeScore: item.homeScore,
        atBatId: item.atBatId,
      });
    }
  }

  return plays;
}

function parseLeaders(leadersData: any): GameLeader[] {
  if (!leadersData?.length) return [];

  return leadersData.map((category: any) => ({
    name: category.name || "",
    displayName: category.displayName || "",
    leaders: (category.leaders || []).map((leader: any) => ({
      displayValue: leader.displayValue || "",
      athlete: {
        id: leader.athlete?.id || "",
        displayName: leader.athlete?.displayName || "",
        headshot: leader.athlete?.headshot?.href,
        team: {
          id: leader.athlete?.team?.id || "",
          abbreviation: leader.athlete?.team?.abbreviation || "",
        },
      },
    })),
  }));
}

// ─── Stats Leaders ────────────────────────────────────────────────

export async function fetchStatLeaders(category?: string) {
  try {
    // Try ESPN's college baseball stats endpoint
    const { data } = await client.get(`${ESPN_BASE}/statistics`, {
      params: category ? { category } : undefined,
    });
    return data;
  } catch {
    // Fallback: Try the leaders endpoint
    try {
      const { data } = await client.get(`${ESPN_BASE}/leaders`, {
        params: category ? { category } : undefined,
      });
      return data;
    } catch {
      return null;
    }
  }
}

// ─── Player Detail ────────────────────────────────────────────────

export async function fetchPlayerDetail(playerId: string) {
  try {
    // Try the athlete endpoint
    const { data } = await client.get(
      `${ESPN_BASE}/athletes/${playerId}`
    );
    return data;
  } catch {
    // If direct endpoint fails, we'll build from team data
    return null;
  }
}
