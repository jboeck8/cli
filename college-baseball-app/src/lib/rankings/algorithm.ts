/**
 * DiamondBack Power Rankings Algorithm
 *
 * A custom Top 25 ranking system for NCAA D1 College Baseball that uses
 * weighted composite scoring based on multiple factors:
 *
 * 1. Winning Percentage (20%) — Overall and conference records
 * 2. Strength of Schedule (20%) — Based on opponents' winning percentages
 * 3. RPI Score (15%) — Rating Percentage Index (team WP + opp WP + opp opp WP)
 * 4. Quality Wins (15%) — Wins against teams in Top 50 RPI
 * 5. Run Differential (10%) — Normalized per game
 * 6. Recent Performance (10%) — Last 10 games weighted heavier
 * 7. Road/Neutral Wins (5%) — Winning away from home
 * 8. Bad Losses (5% penalty) — Losses to sub-200 RPI teams
 */

export interface TeamRankingInput {
  teamId: string;
  teamName: string;
  conference: string;
  wins: number;
  losses: number;
  confWins: number;
  confLosses: number;
  homeWins: number;
  homeLosses: number;
  awayWins: number;
  awayLosses: number;
  neutralWins: number;
  neutralLosses: number;
  runsScored: number;
  runsAllowed: number;
  last10Wins: number;
  last10Losses: number;
  strengthOfSchedule: number; // 0-1 scale
  rpiScore: number; // 0-1 scale
  qualityWins: number; // wins vs top-50 RPI
  qualityLosses: number; // losses vs top-50 RPI
  badLosses: number; // losses to sub-200 RPI
  previousRank?: number;
}

export interface RankingResult {
  teamId: string;
  teamName: string;
  conference: string;
  rank: number;
  previousRank?: number;
  compositeScore: number;
  breakdown: RankingBreakdown;
}

export interface RankingBreakdown {
  winPctScore: number;
  sosScore: number;
  rpiScore: number;
  qualityWinScore: number;
  runDiffScore: number;
  recentPerfScore: number;
  roadWinScore: number;
  badLossPenalty: number;
}

// Weights for each component
const WEIGHTS = {
  winPct: 0.20,
  sos: 0.20,
  rpi: 0.15,
  qualityWins: 0.15,
  runDiff: 0.10,
  recentPerf: 0.10,
  roadWins: 0.05,
  badLoss: 0.05,
} as const;

export function calculateRankings(teams: TeamRankingInput[]): RankingResult[] {
  if (teams.length === 0) return [];

  const scored = teams.map((team) => {
    const breakdown = calculateBreakdown(team, teams);
    const compositeScore =
      breakdown.winPctScore * WEIGHTS.winPct +
      breakdown.sosScore * WEIGHTS.sos +
      breakdown.rpiScore * WEIGHTS.rpi +
      breakdown.qualityWinScore * WEIGHTS.qualityWins +
      breakdown.runDiffScore * WEIGHTS.runDiff +
      breakdown.recentPerfScore * WEIGHTS.recentPerf +
      breakdown.roadWinScore * WEIGHTS.roadWins -
      breakdown.badLossPenalty * WEIGHTS.badLoss;

    return {
      teamId: team.teamId,
      teamName: team.teamName,
      conference: team.conference,
      rank: 0,
      previousRank: team.previousRank,
      compositeScore: Math.max(0, compositeScore * 1000),
      breakdown,
    };
  });

  // Sort by composite score descending
  scored.sort((a, b) => b.compositeScore - a.compositeScore);

  // Assign ranks
  scored.forEach((team, index) => {
    team.rank = index + 1;
  });

  return scored;
}

function calculateBreakdown(
  team: TeamRankingInput,
  allTeams: TeamRankingInput[]
): RankingBreakdown {
  const totalGames = team.wins + team.losses;
  if (totalGames === 0) {
    return {
      winPctScore: 0,
      sosScore: 0,
      rpiScore: 0,
      qualityWinScore: 0,
      runDiffScore: 0,
      recentPerfScore: 0,
      roadWinScore: 0,
      badLossPenalty: 0,
    };
  }

  // 1. Winning Percentage (blended overall + conference)
  const overallPct = team.wins / totalGames;
  const confGames = team.confWins + team.confLosses;
  const confPct = confGames > 0 ? team.confWins / confGames : 0;
  const winPctScore = overallPct * 0.6 + confPct * 0.4;

  // 2. Strength of Schedule (normalized 0-1)
  const sosScore = team.strengthOfSchedule;

  // 3. RPI Score
  const rpiScore = team.rpiScore;

  // 4. Quality Wins
  // Normalize: a team with ~10 quality wins in a season is elite
  const maxQualityWins = Math.max(...allTeams.map((t) => t.qualityWins), 1);
  const qualityWinScore = team.qualityWins / maxQualityWins;

  // 5. Run Differential (per game, normalized)
  const runDiffPerGame = (team.runsScored - team.runsAllowed) / totalGames;
  // Typical range: -5 to +5 per game. Normalize to 0-1
  const runDiffScore = Math.max(0, Math.min(1, (runDiffPerGame + 5) / 10));

  // 6. Recent Performance (last 10 games)
  const last10Total = team.last10Wins + team.last10Losses;
  const recentPerfScore = last10Total > 0 ? team.last10Wins / last10Total : 0;

  // 7. Road/Neutral Wins
  const roadNeutralGames =
    team.awayWins + team.awayLosses + team.neutralWins + team.neutralLosses;
  const roadWinScore =
    roadNeutralGames > 0
      ? (team.awayWins + team.neutralWins) / roadNeutralGames
      : 0;

  // 8. Bad Losses Penalty
  // Each bad loss incurs a penalty; 5 bad losses = max penalty
  const badLossPenalty = Math.min(1, team.badLosses / 5);

  return {
    winPctScore,
    sosScore,
    rpiScore,
    qualityWinScore,
    runDiffScore,
    recentPerfScore,
    roadWinScore,
    badLossPenalty,
  };
}

/**
 * Calculate RPI (Rating Percentage Index)
 * Formula: RPI = (WP × 0.25) + (OWP × 0.50) + (OOWP × 0.25)
 * - WP  = Team winning percentage
 * - OWP = Opponents' winning percentage (excluding games vs the team)
 * - OOWP = Opponents' opponents' winning percentage
 */
export function calculateRPI(
  teamWinPct: number,
  opponentWinPct: number,
  opponentOpponentWinPct: number
): number {
  return teamWinPct * 0.25 + opponentWinPct * 0.5 + opponentOpponentWinPct * 0.25;
}

/**
 * Calculate Strength of Schedule
 * SOS = (2/3 × OWP) + (1/3 × OOWP)
 */
export function calculateSOS(
  opponentWinPct: number,
  opponentOpponentWinPct: number
): number {
  return (2 / 3) * opponentWinPct + (1 / 3) * opponentOpponentWinPct;
}
