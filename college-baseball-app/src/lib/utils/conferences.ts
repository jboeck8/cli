// Complete list of NCAA D1 Baseball Conferences for 2026
export const D1_CONFERENCES = [
  { name: "Atlantic Coast Conference", abbreviation: "ACC", espnId: "1" },
  { name: "American Athletic Conference", abbreviation: "AAC", espnId: "151" },
  { name: "America East Conference", abbreviation: "AE", espnId: "108" },
  { name: "Atlantic 10 Conference", abbreviation: "A10", espnId: "3" },
  { name: "Atlantic Sun Conference", abbreviation: "ASUN", espnId: "176" },
  { name: "Big 12 Conference", abbreviation: "B12", espnId: "4" },
  { name: "Big East Conference", abbreviation: "BE", espnId: "5" },
  { name: "Big South Conference", abbreviation: "BSouth", espnId: "6" },
  { name: "Big Ten Conference", abbreviation: "B1G", espnId: "7" },
  { name: "Big West Conference", abbreviation: "BWest", espnId: "8" },
  { name: "Colonial Athletic Association", abbreviation: "CAA", espnId: "10" },
  { name: "Conference USA", abbreviation: "CUSA", espnId: "11" },
  { name: "Horizon League", abbreviation: "Horizon", espnId: "45" },
  { name: "Ivy League", abbreviation: "Ivy", espnId: "12" },
  { name: "Metro Atlantic Athletic Conference", abbreviation: "MAAC", espnId: "13" },
  { name: "Mid-American Conference", abbreviation: "MAC", espnId: "14" },
  { name: "Mid-Eastern Athletic Conference", abbreviation: "MEAC", espnId: "16" },
  { name: "Missouri Valley Conference", abbreviation: "MVC", espnId: "18" },
  { name: "Mountain West Conference", abbreviation: "MW", espnId: "17" },
  { name: "Northeast Conference", abbreviation: "NEC", espnId: "19" },
  { name: "Ohio Valley Conference", abbreviation: "OVC", espnId: "20" },
  { name: "Pac-12 Conference", abbreviation: "Pac-12", espnId: "21" },
  { name: "Patriot League", abbreviation: "Patriot", espnId: "22" },
  { name: "Southeastern Conference", abbreviation: "SEC", espnId: "23" },
  { name: "Southern Conference", abbreviation: "SoCon", espnId: "24" },
  { name: "Southland Conference", abbreviation: "Southland", espnId: "25" },
  { name: "Southwestern Athletic Conference", abbreviation: "SWAC", espnId: "26" },
  { name: "Summit League", abbreviation: "Summit", espnId: "49" },
  { name: "Sun Belt Conference", abbreviation: "SBC", espnId: "27" },
  { name: "Western Athletic Conference", abbreviation: "WAC", espnId: "30" },
] as const;

// Conferences commonly considered "Power" in baseball
export const POWER_CONFERENCES = ["ACC", "SEC", "B12", "B1G", "Pac-12"];

// Conference tiebreaker rules (general — each conference has specifics)
export const TIEBREAKER_RULES = {
  general: [
    "1. Head-to-head record between tied teams",
    "2. Record vs. common conference opponents (top to bottom)",
    "3. Record vs. highest-placed common opponent, then next",
    "4. Run differential in head-to-head games",
    "5. Overall conference winning percentage",
    "6. RPI ranking comparison",
    "7. Coin flip / draw (last resort)",
  ],
  notes: [
    "Each conference sets its own specific tiebreaker procedures.",
    "In 3+ team ties, if one team has a better or worse record against all others, that team separates first.",
    "Some conferences only count weekend series (e.g., Big Ten).",
    "Conference tournament seeding may use different tiebreakers than regular season standings.",
  ],
};
