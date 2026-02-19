import Link from "next/link";

export function Footer() {
  return (
    <footer className="bg-brand-800 dark:bg-brand-900 text-gray-400 mt-12">
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 bg-accent-gold rounded flex items-center justify-center font-display font-bold text-brand-800 text-xs">
                CB
              </div>
              <span className="font-display text-white font-bold tracking-wide">
                COLLEGE BASEBALL HUB
              </span>
            </div>
            <p className="text-sm leading-relaxed">
              The most comprehensive source for NCAA Division I college baseball
              scores, stats, standings, and rankings.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold text-sm mb-3 uppercase tracking-wider">
              Quick Links
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/scores" className="hover:text-white transition">
                  Live Scores
                </Link>
              </li>
              <li>
                <Link href="/standings" className="hover:text-white transition">
                  Standings
                </Link>
              </li>
              <li>
                <Link href="/stats" className="hover:text-white transition">
                  Player Stats
                </Link>
              </li>
              <li>
                <Link href="/rankings" className="hover:text-white transition">
                  Rankings
                </Link>
              </li>
            </ul>
          </div>

          {/* More */}
          <div>
            <h3 className="text-white font-semibold text-sm mb-3 uppercase tracking-wider">
              More
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/cws" className="hover:text-white transition">
                  Road to Omaha
                </Link>
              </li>
              <li>
                <Link href="/teams" className="hover:text-white transition">
                  All Teams
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition">
                  About
                </Link>
              </li>
            </ul>
          </div>

          {/* Data */}
          <div>
            <h3 className="text-white font-semibold text-sm mb-3 uppercase tracking-wider">
              Data Sources
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href="https://www.ncaa.com/sports/baseball/d1"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition"
                >
                  NCAA.com
                </a>
              </li>
              <li>
                <a
                  href="https://www.espn.com/college-baseball/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition"
                >
                  ESPN
                </a>
              </li>
              <li>
                <a
                  href="https://d1baseball.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition"
                >
                  D1Baseball
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-gray-700 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
          <p>
            &copy; {new Date().getFullYear()} College Baseball Hub. Not affiliated
            with the NCAA.
          </p>
          <p>
            Data refreshes automatically. Stats may have a slight delay from
            official sources.
          </p>
        </div>
      </div>
    </footer>
  );
}
