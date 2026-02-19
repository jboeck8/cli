import { format, parseISO, isToday, isTomorrow, isYesterday } from "date-fns";

export function formatDate(dateStr: string): string {
  const date = parseISO(dateStr);
  if (isToday(date)) return "Today";
  if (isTomorrow(date)) return "Tomorrow";
  if (isYesterday(date)) return "Yesterday";
  return format(date, "EEE, MMM d");
}

export function formatDateTime(dateStr: string): string {
  return format(parseISO(dateStr), "MMM d, yyyy h:mm a");
}

export function formatGameTime(dateStr: string): string {
  return format(parseISO(dateStr), "h:mm a");
}

export function formatAvg(value: number): string {
  return value.toFixed(3).replace(/^0/, "");
}

export function formatERA(value: number): string {
  return value.toFixed(2);
}

export function formatIP(value: number): string {
  const full = Math.floor(value);
  const decimal = value - full;
  if (decimal < 0.1) return `${full}.0`;
  if (decimal < 0.4) return `${full}.1`;
  if (decimal < 0.7) return `${full}.2`;
  return `${full}.0`;
}

export function formatPct(value: number): string {
  return value.toFixed(3).replace(/^0/, "");
}

export function formatGB(value: number): string {
  if (value === 0) return "-";
  if (value % 1 === 0) return value.toString();
  return value.toFixed(1);
}

export function formatStreak(value: number): string {
  if (value === 0) return "-";
  return value > 0 ? `W${value}` : `L${Math.abs(value)}`;
}

export function formatRecord(wins: number, losses: number): string {
  return `${wins}-${losses}`;
}

export function formatOrdinal(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

export function getInningDisplay(inning: number, half: "top" | "bottom"): string {
  const arrow = half === "top" ? "▲" : "▼";
  return `${arrow} ${formatOrdinal(inning)}`;
}
