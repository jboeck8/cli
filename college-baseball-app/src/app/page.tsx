import { ScoresPreview } from "@/components/scores/ScoresPreview";
import { RankingsPreview } from "@/components/rankings/RankingsPreview";
import { StandingsPreview } from "@/components/standings/StandingsPreview";
import { CWSPreview } from "@/components/cws/CWSPreview";
import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-brand-700 via-brand-600 to-brand-500 text-white">
        <div className="max-w-7xl mx-auto px-4 py-12 md:py-16">
          <div className="max-w-3xl">
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-tight">
              YOUR HOME FOR
              <br />
              <span className="text-accent-gold">COLLEGE BASEBALL</span>
            </h1>
            <p className="mt-4 text-lg text-blue-100 max-w-xl">
              Live scores, comprehensive stats, conference standings, custom
              rankings, and the Road to Omaha — all in one place.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/scores"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-brand-700 font-semibold rounded-lg hover:bg-blue-50 transition shadow-lg"
              >
                <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                Live Scores
              </Link>
              <Link
                href="/rankings"
                className="inline-flex items-center px-5 py-2.5 bg-white/10 text-white font-semibold rounded-lg hover:bg-white/20 transition border border-white/20"
              >
                Power Rankings
              </Link>
              <Link
                href="/cws"
                className="inline-flex items-center px-5 py-2.5 bg-accent-gold/20 text-accent-gold font-semibold rounded-lg hover:bg-accent-gold/30 transition border border-accent-gold/30"
              >
                Road to Omaha
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Stats Bar */}
      <section className="bg-brand-800 text-white border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center gap-6 overflow-x-auto text-sm">
            <div className="flex items-center gap-2 whitespace-nowrap">
              <span className="text-gray-400">Season:</span>
              <span className="font-semibold">2026 NCAA D1 Baseball</span>
            </div>
            <div className="hidden sm:flex items-center gap-2 whitespace-nowrap">
              <span className="text-gray-400">Teams:</span>
              <span className="font-semibold">300+ D1 Programs</span>
            </div>
            <div className="hidden md:flex items-center gap-2 whitespace-nowrap">
              <span className="text-gray-400">Conferences:</span>
              <span className="font-semibold">30 Conferences</span>
            </div>
            <div className="hidden lg:flex items-center gap-2 whitespace-nowrap">
              <span className="text-gray-400">CWS:</span>
              <span className="font-semibold text-accent-gold">
                Omaha, NE — June 2026
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Grid */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Scores (2/3 width on desktop) */}
          <div className="lg:col-span-2 space-y-8">
            <ScoresPreview />
            <StandingsPreview />
          </div>

          {/* Right Column - Rankings & CWS */}
          <div className="space-y-8">
            <RankingsPreview />
            <CWSPreview />
            <QuickLinks />
          </div>
        </div>
      </div>
    </div>
  );
}

function QuickLinks() {
  const links = [
    {
      title: "Conference Standings",
      description: "Full standings for all 30 D1 conferences",
      href: "/standings",
      icon: "📊",
    },
    {
      title: "Player Stats Leaders",
      description: "Batting, pitching, and fielding leaders",
      href: "/stats",
      icon: "⚾",
    },
    {
      title: "All Teams",
      description: "Browse all 300+ D1 baseball programs",
      href: "/teams",
      icon: "🏟️",
    },
    {
      title: "Road to Omaha",
      description: "Tournament projections and bracket tracker",
      href: "/cws",
      icon: "🏆",
    },
  ];

  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-4">
      <h3 className="font-display text-lg font-bold mb-3 uppercase tracking-wide">
        Explore
      </h3>
      <div className="space-y-2">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition group"
          >
            <span className="text-xl">{link.icon}</span>
            <div>
              <div className="text-sm font-semibold group-hover:text-brand-500 dark:group-hover:text-blue-400 transition">
                {link.title}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400">
                {link.description}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
