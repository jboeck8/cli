// ─── API Response Types ────────────────────────────────────────────

export interface ApiResponse<T> {
  data: T;
  meta?: {
    total: number;
    page: number;
    perPage: number;
  };
}

// ─── ESPN API Types ────────────────────────────────────────────────

export interface EspnScoreboardResponse {
  leagues: EspnLeague[];
  events: EspnEvent[];
}

export interface EspnLeague {
  id: string;
  name: string;
  abbreviation: string;
  slug: string;
}

export interface EspnEvent {
  id: string;
  date: string;
  name: string;
  shortName: string;
  status: {
    type: {
      id: string;
      name: string;
      state: string; // "pre", "in", "post"
      completed: boolean;
      description: string;
    };
    period: number;
    displayClock: string;
  };
  competitions: EspnCompetition[];
}

export interface EspnCompetition {
  id: string;
  date: string;
  attendance?: number;
  venue?: {
    id: string;
    fullName: string;
    address: { city: string; state: string };
  };
  competitors: EspnCompetitor[];
  situation?: {
    lastPlay?: { text: string };
    balls?: number;
    strikes?: number;
    outs?: number;
    onFirst?: boolean;
    onSecond?: boolean;
    onThird?: boolean;
    batter?: { athlete: { displayName: string } };
    pitcher?: { athlete: { displayName: string } };
  };
}

export interface EspnCompetitor {
  id: string;
  homeAway: "home" | "away";
  winner?: boolean;
  team: {
    id: string;
    name: string;
    abbreviation: string;
    displayName: string;
    shortDisplayName: string;
    logo?: string;
    color?: string;
    alternateColor?: string;
  };
  score?: string;
  linescores?: { value: number }[];
  records?: { name: string; summary: string }[];
}

export interface EspnTeamResponse {
  team: {
    id: string;
    name: string;
    abbreviation: string;
    displayName: string;
    shortDisplayName: string;
    color: string;
    alternateColor: string;
    logos: { href: string; width: number; height: number }[];
    record?: {
      items: { summary: string; stats: { name: string; value: number }[] }[];
    };
    groups?: { id: string; name: string; abbreviation: string };
    links: { href: string; text: string }[];
    athletes?: EspnAthlete[];
  };
}

export interface EspnAthlete {
  id: string;
  firstName: string;
  lastName: string;
  displayName: string;
  jersey?: string;
  position: { abbreviation: string; displayName: string };
  experience?: { displayValue: string };
  headshot?: { href: string };
}

// ─── App Display Types ─────────────────────────────────────────────

export interface ScoreboardGame {
  id: string;
  status: "scheduled" | "in_progress" | "final" | "postponed" | "cancelled";
  date: string;
  inning?: number;
  inningHalf?: "top" | "bottom";
  situation?: {
    balls?: number;
    strikes?: number;
    outs?: number;
    onFirst?: boolean;
    onSecond?: boolean;
    onThird?: boolean;
    batter?: string;
    pitcher?: string;
    lastPlay?: string;
  };
  homeTeam: GameTeam;
  awayTeam: GameTeam;
  venue?: string;
  isConference: boolean;
}

export interface GameTeam {
  id: string;
  name: string;
  abbreviation: string;
  logo?: string;
  color?: string;
  score: number;
  record?: string;
  lineScore: number[];
  hits?: number;
  errors?: number;
}

export interface StandingsRow {
  rank: number;
  team: {
    id: string;
    name: string;
    logo?: string;
    abbreviation?: string;
  };
  confWins: number;
  confLosses: number;
  confPct: string;
  overallWins: number;
  overallLosses: number;
  overallPct: string;
  gamesBack: string;
  streak: string;
  last10: string;
}

export interface RankedTeam {
  rank: number;
  previousRank?: number;
  team: {
    id: string;
    name: string;
    logo?: string;
    conference: string;
  };
  record: string;
  points: number;
  strengthOfSchedule: number;
  qualityWins: number;
  rpiScore: number;
  trend: "up" | "down" | "same" | "new";
  change: number;
}

export interface PlayerStatsDisplay {
  id: string;
  name: string;
  team: string;
  teamLogo?: string;
  position: string;
  year: string;
  imageUrl?: string;
}

export interface BattingLeader extends PlayerStatsDisplay {
  avg: string;
  hr: number;
  rbi: number;
  h: number;
  ab: number;
  obp: string;
  slg: string;
  ops: string;
  runs: number;
  sb: number;
}

export interface PitchingLeader extends PlayerStatsDisplay {
  era: string;
  wins: number;
  losses: number;
  saves: number;
  ip: string;
  so: number;
  bb: number;
  whip: string;
  kPer9: string;
  record: string;
}

export interface CWSBracketTeam {
  seed: number;
  team: {
    id: string;
    name: string;
    logo?: string;
    record: string;
  };
  isEliminated: boolean;
}

export interface CWSRegional {
  id: string;
  hostSeed: number;
  hostTeam: string;
  location: string;
  teams: CWSBracketTeam[];
  games: ScoreboardGame[];
  winner?: string;
}

export interface ConferenceInfo {
  id: string;
  name: string;
  abbreviation: string;
  logoUrl?: string;
  teamCount: number;
  divisions?: string[];
}
