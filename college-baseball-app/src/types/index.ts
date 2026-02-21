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
      shortDetail?: string;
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
    batter?: { athlete: { id: string; displayName: string } };
    pitcher?: { athlete: { id: string; displayName: string } };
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
  hits?: number;
  errors?: number;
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
    standingSummary?: string;
    groups?: { id: string; name: string; abbreviation: string };
    links: { href: string; text: string }[];
    athletes?: EspnAthlete[];
    nextEvent?: any[];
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
  displayHeight?: string;
  displayWeight?: string;
  birthPlace?: { city: string; state: string };
  status?: { type?: { abbreviation?: string } };
}

// ─── App Display Types ─────────────────────────────────────────────

export interface ScoreboardGame {
  id: string;
  status: "scheduled" | "in_progress" | "final" | "postponed" | "cancelled";
  statusDetail?: string;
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
    batterId?: string;
    pitcher?: string;
    pitcherId?: string;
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

// ─── Game Detail Types ─────────────────────────────────────────────

export interface PlayerGameStats {
  id: string;
  name: string;
  jersey?: string;
  position?: string;
  headshot?: string;
  battingOrder?: string;
  stats: string[];
}

export interface TeamBoxScore {
  teamId: string;
  teamName: string;
  teamAbbr: string;
  teamLogo?: string;
  teamColor?: string;
  homeAway: "home" | "away";
  batting: {
    labels: string[];
    players: PlayerGameStats[];
    totals: string[];
  };
  pitching: {
    labels: string[];
    players: PlayerGameStats[];
    totals: string[];
  };
}

export interface GameDetail {
  id: string;
  status: string;
  statusDetail: string;
  venue?: string;
  attendance?: number;
  home: {
    team: { id: string; name: string; abbreviation: string; logo?: string; color?: string; record?: string };
    score: number;
    lineScore: number[];
    hits: number;
    errors: number;
    winner?: boolean;
  };
  away: {
    team: { id: string; name: string; abbreviation: string; logo?: string; color?: string; record?: string };
    score: number;
    lineScore: number[];
    hits: number;
    errors: number;
    winner?: boolean;
  };
  situation?: ScoreboardGame["situation"];
  inning?: number;
  inningHalf?: "top" | "bottom";
  boxscore: TeamBoxScore[];
  plays: GamePlay[];
  leaders: GameLeader[];
}

export interface GamePlay {
  id: string;
  period: number;
  periodDisplay: string;
  text: string;
  scoreValue?: number;
  scoringPlay?: boolean;
  awayScore?: number;
  homeScore?: number;
  atBatId?: string;
}

export interface GameLeader {
  name: string;
  displayName: string;
  leaders: {
    displayValue: string;
    athlete: {
      id: string;
      displayName: string;
      headshot?: string;
      team: { id: string; abbreviation: string };
    };
  }[];
}

// ─── Team Detail Types ─────────────────────────────────────────────

export interface TeamDetail {
  id: string;
  name: string;
  abbreviation: string;
  displayName: string;
  color?: string;
  alternateColor?: string;
  logo?: string;
  conference?: string;
  conferenceId?: string;
  record?: string;
  confRecord?: string;
  standingSummary?: string;
  roster: RosterPlayer[];
  links: { href: string; text: string }[];
}

export interface RosterPlayer {
  id: string;
  name: string;
  firstName: string;
  lastName: string;
  number?: string;
  position: string;
  positionName: string;
  year?: string;
  imageUrl?: string;
  height?: string;
  weight?: string;
  birthPlace?: string;
  batHand?: string;
  throwHand?: string;
}

// ─── Player Detail Types ───────────────────────────────────────────

export interface PlayerDetail {
  id: string;
  firstName: string;
  lastName: string;
  displayName: string;
  jersey?: string;
  position: string;
  positionName: string;
  year?: string;
  height?: string;
  weight?: string;
  birthPlace?: string;
  headshot?: string;
  team: {
    id: string;
    name: string;
    abbreviation: string;
    logo?: string;
    color?: string;
  };
}

// ─── Standings Types ───────────────────────────────────────────────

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

// ─── Rankings Types ────────────────────────────────────────────────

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

export interface OfficialPoll {
  name: string;
  type: string;
  ranks: OfficialPollRank[];
}

export interface OfficialPollRank {
  current: number;
  previous: number;
  points?: number;
  team: {
    id: string;
    name: string;
    logo?: string;
    abbreviation?: string;
  };
  record: string;
  trend: "up" | "down" | "same" | "new";
  change: number;
}

// ─── Stats Leader Types ────────────────────────────────────────────

export interface PlayerStatsDisplay {
  id: string;
  name: string;
  team: string;
  teamId?: string;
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
  gp: number;
  doubles: number;
  triples: number;
  bb: number;
  so: number;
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
  gp: number;
  hits: number;
  er: number;
  hr: number;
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
