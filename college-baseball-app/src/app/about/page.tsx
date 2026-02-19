import { Card, CardHeader, CardContent } from "@/components/ui/Card";
import Link from "next/link";

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="font-display text-3xl font-bold uppercase tracking-wide mb-2">
        About College Baseball Hub
      </h1>
      <p className="text-gray-500 dark:text-gray-400 mb-8">
        The most comprehensive platform for NCAA Division I college baseball
      </p>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <h2 className="font-display text-lg font-bold uppercase tracking-wide">
              Our Mission
            </h2>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
            <p>
              College baseball deserves the same level of coverage and statistical
              depth as professional baseball. Until now, there hasn&apos;t been a
              single, comprehensive platform that brings together live scores,
              detailed player statistics, conference standings, and tournament
              projections for all 300+ NCAA Division I baseball programs.
            </p>
            <p>
              <strong className="text-gray-900 dark:text-white">
                College Baseball Hub
              </strong>{" "}
              fills that gap. We aggregate data from multiple official sources to
              create the most complete college baseball experience available
              anywhere — combining the statistical depth of Baseball Reference
              with the user-friendly design of ESPN.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="font-display text-lg font-bold uppercase tracking-wide">
              Features
            </h2>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                {
                  title: "Live Box Scores",
                  desc: "Real-time scores with ball/strike counts, base runners, pitch counts, and play-by-play for every game.",
                },
                {
                  title: "Comprehensive Player Stats",
                  desc: "Full batting, pitching, and fielding statistics with advanced metrics like OPS, WHIP, K/9, and more.",
                },
                {
                  title: "Conference Standings",
                  desc: "Complete standings for all 30 D1 conferences with division breakdowns, GB, streaks, and tiebreaker info.",
                },
                {
                  title: "Custom Power Rankings",
                  desc: "Our DiamondBack algorithm ranks the Top 25 using 8 weighted factors including RPI, SOS, and quality wins.",
                },
                {
                  title: "Road to Omaha",
                  desc: "Live CWS tournament projections showing the projected field of 64, national seeds, bubble teams, and auto-bids.",
                },
                {
                  title: "Auto-Updating Data",
                  desc: "Scores refresh every 30 seconds during games. Stats and standings update every 5 minutes from official sources.",
                },
              ].map((feature) => (
                <div
                  key={feature.title}
                  className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
                >
                  <div className="font-semibold text-sm text-gray-900 dark:text-white">
                    {feature.title}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {feature.desc}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="font-display text-lg font-bold uppercase tracking-wide">
              Data Sources
            </h2>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
            <p>We aggregate data from multiple authoritative sources:</p>
            <ul className="space-y-2">
              <li className="flex gap-2">
                <span className="text-brand-500 font-bold">ESPN API</span> —
                Live scores, team records, schedules, and game details
              </li>
              <li className="flex gap-2">
                <span className="text-brand-500 font-bold">NCAA.com</span> —
                Official statistics, standings, and tournament information
              </li>
              <li className="flex gap-2">
                <span className="text-brand-500 font-bold">Conference Sites</span> —
                Conference-specific standings, stats, and tiebreaker rules
              </li>
            </ul>
            <p className="text-xs text-gray-400 mt-2">
              Data is refreshed automatically throughout the day. Live scores
              update every 30 seconds during games.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="font-display text-lg font-bold uppercase tracking-wide">
              DiamondBack Ranking Algorithm
            </h2>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
            <p>
              Our custom Top 25 ranking system uses a weighted composite score
              based on 8 statistical factors:
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2 bg-brand-50 dark:bg-brand-900/20 rounded">
                <strong>20%</strong> Winning Percentage
              </div>
              <div className="p-2 bg-brand-50 dark:bg-brand-900/20 rounded">
                <strong>20%</strong> Strength of Schedule
              </div>
              <div className="p-2 bg-brand-50 dark:bg-brand-900/20 rounded">
                <strong>15%</strong> RPI Score
              </div>
              <div className="p-2 bg-brand-50 dark:bg-brand-900/20 rounded">
                <strong>15%</strong> Quality Wins
              </div>
              <div className="p-2 bg-brand-50 dark:bg-brand-900/20 rounded">
                <strong>10%</strong> Run Differential
              </div>
              <div className="p-2 bg-brand-50 dark:bg-brand-900/20 rounded">
                <strong>10%</strong> Recent Performance
              </div>
              <div className="p-2 bg-brand-50 dark:bg-brand-900/20 rounded">
                <strong>5%</strong> Road/Neutral Wins
              </div>
              <div className="p-2 bg-red-50 dark:bg-red-900/20 rounded">
                <strong>-5%</strong> Bad Loss Penalty
              </div>
            </div>
            <p>
              <Link
                href="/rankings"
                className="text-brand-500 hover:underline"
              >
                View full methodology &rarr;
              </Link>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="font-display text-lg font-bold uppercase tracking-wide">
              Technical Stack
            </h2>
          </CardHeader>
          <CardContent className="text-sm text-gray-600 dark:text-gray-400">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {[
                { name: "Next.js 14", desc: "React framework" },
                { name: "TypeScript", desc: "Type safety" },
                { name: "Tailwind CSS", desc: "Styling" },
                { name: "React Query", desc: "Data fetching" },
                { name: "Prisma", desc: "Database ORM" },
                { name: "Vercel", desc: "Deployment" },
              ].map((tech) => (
                <div key={tech.name} className="p-2 bg-gray-50 dark:bg-gray-800 rounded text-xs">
                  <div className="font-semibold">{tech.name}</div>
                  <div className="text-gray-400">{tech.desc}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
