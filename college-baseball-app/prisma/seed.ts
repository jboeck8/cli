/**
 * Database Seed Script
 *
 * Populates the database with initial conference and team data.
 * Run with: npm run db:seed
 *
 * This seeds the conferences from the D1_CONFERENCES constant.
 * Team data is then populated automatically by the cron jobs
 * which fetch from ESPN and NCAA APIs.
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const CONFERENCES = [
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
];

async function main() {
  console.log("Seeding database...\n");

  // Seed conferences
  for (const conf of CONFERENCES) {
    const result = await prisma.conference.upsert({
      where: { abbreviation: conf.abbreviation },
      update: { name: conf.name, espnId: conf.espnId },
      create: {
        name: conf.name,
        abbreviation: conf.abbreviation,
        division: "D1",
        espnId: conf.espnId,
      },
    });
    console.log(`  Conference: ${result.name} (${result.abbreviation})`);
  }

  console.log(`\nSeeded ${CONFERENCES.length} conferences.`);
  console.log("Run the cron job to populate teams: npm run cron:update");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
