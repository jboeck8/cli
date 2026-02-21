"use client";

import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { DiamondGraphic } from "@/components/ui/DiamondGraphic";
import { formatGameTime, getInningDisplay } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";
import type { ScoreboardGame } from "@/types";

interface ScoreCardProps {
  game: ScoreboardGame;
}

export function ScoreCard({ game }: ScoreCardProps) {
  const isLive = game.status === "in_progress";
  const isFinal = game.status === "final";
  const isScheduled = game.status === "scheduled";

  return (
    <Card hover className="overflow-hidden">
      {/* Status bar */}
      <div
        className={cn(
          "px-3 py-1.5 flex items-center justify-between text-xs",
          isLive && "bg-red-50 dark:bg-red-900/20",
          isFinal && "bg-gray-50 dark:bg-gray-800/50",
          isScheduled && "bg-blue-50 dark:bg-blue-900/10"
        )}
      >
        <Link href={`/games/${game.id}`} className="flex items-center gap-2">
          {isLive && (
            <Badge variant="live" pulse>
              LIVE
            </Badge>
          )}
          {isFinal && <Badge variant="final">FINAL</Badge>}
          {isScheduled && (
            <Badge variant="scheduled">{formatGameTime(game.date)}</Badge>
          )}
          {game.status === "postponed" && (
            <Badge variant="postponed">PPD</Badge>
          )}
          {isLive && game.inning && game.inningHalf && (
            <span className="font-semibold text-red-600 dark:text-red-400">
              {getInningDisplay(game.inning, game.inningHalf)}
            </span>
          )}
        </Link>
        {game.venue && (
          <span className="text-gray-400 dark:text-gray-500 truncate max-w-[150px]">
            {game.venue}
          </span>
        )}
      </div>

      {/* Teams & Scores */}
      <div className="px-3 py-2">
        {/* Away Team */}
        <TeamRow
          teamId={game.awayTeam.id}
          name={game.awayTeam.name}
          abbreviation={game.awayTeam.abbreviation}
          logo={game.awayTeam.logo}
          color={game.awayTeam.color}
          score={game.awayTeam.score}
          record={game.awayTeam.record}
          isWinner={isFinal && game.awayTeam.score > game.homeTeam.score}
          showScore={!isScheduled}
          gameId={game.id}
        />

        {/* Divider */}
        <div className="border-t border-gray-100 dark:border-gray-800 my-1" />

        {/* Home Team */}
        <TeamRow
          teamId={game.homeTeam.id}
          name={game.homeTeam.name}
          abbreviation={game.homeTeam.abbreviation}
          logo={game.homeTeam.logo}
          color={game.homeTeam.color}
          score={game.homeTeam.score}
          record={game.homeTeam.record}
          isWinner={isFinal && game.homeTeam.score > game.awayTeam.score}
          showScore={!isScheduled}
          gameId={game.id}
        />
      </div>

      {/* Live game situation */}
      {isLive && game.situation && (
        <Link href={`/games/${game.id}`}>
          <div className="px-3 py-2 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-800">
            <div className="flex items-center gap-3">
              <DiamondGraphic
                onFirst={game.situation.onFirst}
                onSecond={game.situation.onSecond}
                onThird={game.situation.onThird}
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 text-xs">
                  {game.situation.outs !== undefined && (
                    <span className="font-medium">
                      {game.situation.outs}{" "}
                      {game.situation.outs === 1 ? "Out" : "Outs"}
                    </span>
                  )}
                  {game.situation.balls !== undefined &&
                    game.situation.strikes !== undefined && (
                      <span className="text-gray-500">
                        {game.situation.balls}-{game.situation.strikes}
                      </span>
                    )}
                </div>
                {game.situation.batter && (
                  <p className="text-xs font-medium mt-0.5">
                    <span className="text-gray-500">AB: </span>{game.situation.batter}
                  </p>
                )}
                {game.situation.pitcher && (
                  <p className="text-xs mt-0.5">
                    <span className="text-gray-500">P: </span>{game.situation.pitcher}
                  </p>
                )}
                {game.situation.lastPlay && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
                    {game.situation.lastPlay}
                  </p>
                )}
              </div>
            </div>
          </div>
        </Link>
      )}

      {/* Line score (for final/in-progress games with data) */}
      {!isScheduled &&
        (game.awayTeam.lineScore.length > 0 ||
          game.homeTeam.lineScore.length > 0) && (
          <Link href={`/games/${game.id}`}>
            <div className="px-3 py-2 border-t border-gray-100 dark:border-gray-800 overflow-x-auto">
              <LineScoreTable
                awayAbbr={game.awayTeam.abbreviation}
                homeAbbr={game.homeTeam.abbreviation}
                awayLineScore={game.awayTeam.lineScore}
                homeLineScore={game.homeTeam.lineScore}
                awayTotal={game.awayTeam.score}
                homeTotal={game.homeTeam.score}
              />
            </div>
          </Link>
        )}
    </Card>
  );
}

function TeamRow({
  teamId,
  name,
  abbreviation,
  logo,
  color,
  score,
  record,
  isWinner,
  showScore,
  gameId,
}: {
  teamId: string;
  name: string;
  abbreviation: string;
  logo?: string;
  color?: string;
  score: number;
  record?: string;
  isWinner: boolean;
  showScore: boolean;
  gameId: string;
}) {
  return (
    <div className="flex items-center gap-2 py-1">
      {/* Team logo - clickable to team page */}
      <Link
        href={`/teams/${teamId}`}
        className="flex-shrink-0 hover:scale-110 transition"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-bold text-white"
          style={{ backgroundColor: color || "#6b7280" }}
        >
          {logo ? (
            <img
              src={logo}
              alt={name}
              className="w-6 h-6 object-contain"
              loading="lazy"
            />
          ) : (
            abbreviation.slice(0, 2)
          )}
        </div>
      </Link>

      {/* Team name - clickable to team page */}
      <Link
        href={`/teams/${teamId}`}
        className="flex-1 min-w-0 hover:text-brand-500 transition"
        onClick={(e) => e.stopPropagation()}
      >
        <span
          className={cn(
            "text-sm truncate block",
            isWinner ? "font-bold" : "font-medium",
            !isWinner && showScore && "text-gray-500 dark:text-gray-400"
          )}
        >
          {name}
        </span>
        {record && (
          <span className="text-[10px] text-gray-400 dark:text-gray-500">
            ({record})
          </span>
        )}
      </Link>

      {/* Score - links to game */}
      {showScore && (
        <Link href={`/games/${gameId}`}>
          <span
            className={cn(
              "text-lg tabular-nums min-w-[28px] text-right",
              isWinner
                ? "font-bold text-gray-900 dark:text-white"
                : "font-medium text-gray-400 dark:text-gray-500"
            )}
          >
            {score}
          </span>
        </Link>
      )}
    </div>
  );
}

function LineScoreTable({
  awayAbbr,
  homeAbbr,
  awayLineScore,
  homeLineScore,
  awayTotal,
  homeTotal,
}: {
  awayAbbr: string;
  homeAbbr: string;
  awayLineScore: number[];
  homeLineScore: number[];
  awayTotal: number;
  homeTotal: number;
}) {
  const maxInnings = Math.max(awayLineScore.length, homeLineScore.length, 9);

  return (
    <table className="w-full text-[10px] tabular-nums">
      <thead>
        <tr className="text-gray-400 dark:text-gray-500">
          <th className="text-left pr-2 font-medium w-10" />
          {Array.from({ length: maxInnings }).map((_, i) => (
            <th key={i} className="px-1 font-medium text-center w-5">
              {i + 1}
            </th>
          ))}
          <th className="px-1 font-bold text-center w-6 border-l border-gray-200 dark:border-gray-700">
            R
          </th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td className="font-semibold pr-2 text-gray-600 dark:text-gray-300">
            {awayAbbr}
          </td>
          {Array.from({ length: maxInnings }).map((_, i) => (
            <td key={i} className="text-center text-gray-500 dark:text-gray-400">
              {awayLineScore[i] !== undefined ? awayLineScore[i] : "-"}
            </td>
          ))}
          <td className="text-center font-bold border-l border-gray-200 dark:border-gray-700">
            {awayTotal}
          </td>
        </tr>
        <tr>
          <td className="font-semibold pr-2 text-gray-600 dark:text-gray-300">
            {homeAbbr}
          </td>
          {Array.from({ length: maxInnings }).map((_, i) => (
            <td key={i} className="text-center text-gray-500 dark:text-gray-400">
              {homeLineScore[i] !== undefined ? homeLineScore[i] : "-"}
            </td>
          ))}
          <td className="text-center font-bold border-l border-gray-200 dark:border-gray-700">
            {homeTotal}
          </td>
        </tr>
      </tbody>
    </table>
  );
}
