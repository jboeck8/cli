# College Baseball Hub — Deployment Guide

## Table of Contents
1. [Quick Start (Local Development)](#quick-start)
2. [Deploy to Vercel (Recommended)](#deploy-to-vercel)
3. [Deploy to Railway](#deploy-to-railway)
4. [Deploy with Docker](#deploy-with-docker)
5. [Deploy to AWS/DigitalOcean](#deploy-to-awsdigitalocean)
6. [Mobile App (PWA)](#mobile-app-pwa)
7. [Custom Domain Setup](#custom-domain-setup)
8. [Production Database](#production-database)
9. [Data Auto-Updates](#data-auto-updates)
10. [Monitoring & Analytics](#monitoring-analytics)

---

## Quick Start

```bash
# 1. Navigate to the project
cd college-baseball-app

# 2. Install dependencies
npm install

# 3. Copy environment variables
cp .env.example .env

# 4. Generate Prisma client
npm run db:generate

# 5. Push database schema (creates SQLite database)
npm run db:push

# 6. Start development server
npm run dev

# 7. Open in browser
# http://localhost:3000
```

---

## Deploy to Vercel (Recommended — Easiest)

Vercel is the creators of Next.js and the best platform for deploying it.

### Steps:

1. **Create a Vercel account**: Go to [vercel.com](https://vercel.com) and sign up (free)

2. **Push code to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit - College Baseball Hub"
   git remote add origin https://github.com/YOUR_USERNAME/college-baseball-hub.git
   git push -u origin main
   ```

3. **Import to Vercel**:
   - Go to [vercel.com/new](https://vercel.com/new)
   - Click "Import Git Repository"
   - Select your GitHub repo
   - Set the **Root Directory** to `college-baseball-app`
   - Click "Deploy"

4. **Set Environment Variables** in Vercel Dashboard:
   - `DATABASE_URL` — Your PostgreSQL connection string (see [Production Database](#production-database))
   - `NCAA_API_BASE_URL` — `https://ncaa-api.henrygd.me` (or self-hosted)
   - `CRON_SECRET` — A random string for cron job authentication

5. **Automatic Cron Jobs**: The `vercel.json` file configures automatic data updates every 5 minutes.

6. **Your site is live!** Vercel provides a free `.vercel.app` URL. Add a custom domain in Settings.

### Vercel Pricing:
- **Free (Hobby)**: Perfect to start. 100GB bandwidth/month, serverless functions, cron jobs.
- **Pro ($20/mo)**: More bandwidth, team features, advanced analytics.

---

## Deploy to Railway

[Railway](https://railway.app) is great for full-stack apps with databases.

```bash
# 1. Install Railway CLI
npm install -g @railway/cli

# 2. Login
railway login

# 3. Create new project
railway init

# 4. Add PostgreSQL database
railway add --plugin postgresql

# 5. Deploy
railway up

# 6. Set up custom domain
railway domain
```

Railway automatically detects Next.js and provides a PostgreSQL database.

---

## Deploy with Docker

```bash
# Build the image
docker build -t college-baseball-hub .

# Run the container
docker run -p 3000:3000 \
  -e DATABASE_URL="postgresql://..." \
  -e NCAA_API_BASE_URL="https://ncaa-api.henrygd.me" \
  college-baseball-hub
```

### Docker Compose (with PostgreSQL):

```yaml
version: "3.8"
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgresql://postgres:password@db:5432/college_baseball
      - NCAA_API_BASE_URL=https://ncaa-api.henrygd.me
    depends_on:
      - db

  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: college_baseball
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password
    volumes:
      - pgdata:/var/lib/postgresql/data
    ports:
      - "5432:5432"

volumes:
  pgdata:
```

---

## Deploy to AWS/DigitalOcean

### AWS Amplify:
1. Push to GitHub
2. Go to [AWS Amplify Console](https://console.aws.amazon.com/amplify)
3. Connect your repo
4. Amplify auto-detects Next.js
5. Set environment variables
6. Deploy

### DigitalOcean App Platform:
1. Go to [cloud.digitalocean.com/apps](https://cloud.digitalocean.com/apps)
2. Connect GitHub repo
3. Select "Web Service" with Node.js
4. Set build command: `npm run build`
5. Set run command: `npm start`
6. Add environment variables
7. Deploy ($5/mo for basic)

---

## Mobile App (PWA)

This app is built as a **Progressive Web App (PWA)**, which means it can be installed on any phone and works like a native app.

### To make it installable, add a manifest file:

Create `public/manifest.json`:
```json
{
  "name": "College Baseball Hub",
  "short_name": "CBH",
  "description": "Live college baseball scores, stats & rankings",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#0f1729",
  "theme_color": "#1e40af",
  "icons": [
    { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png" }
  ]
}
```

Add to `layout.tsx`:
```tsx
<link rel="manifest" href="/manifest.json" />
<meta name="theme-color" content="#1e40af" />
```

### Native App (React Native):
For a full native app, you can wrap the web app using:
- **Capacitor** (by Ionic): `npx @capacitor/cli init` then `npx cap add ios` and `npx cap add android`
- **PWABuilder**: Go to [pwabuilder.com](https://www.pwabuilder.com/), enter your URL, and it generates native app wrappers for iOS, Android, and Windows.

---

## Custom Domain Setup

### On Vercel:
1. Go to Project Settings → Domains
2. Add your domain (e.g., `collegebaseballhub.com`)
3. Update DNS records at your registrar:
   - Type: `CNAME`, Name: `www`, Value: `cname.vercel-dns.com`
   - Type: `A`, Name: `@`, Value: `76.76.21.21`

### Recommended Domain Registrars:
- **Namecheap** — `collegebaseballhub.com` (~$10/year)
- **Google Domains** — `collegebaseballhub.com` (~$12/year)
- **Cloudflare Registrar** — At-cost pricing

---

## Production Database

For production, switch from SQLite to PostgreSQL:

### Option 1: Vercel Postgres (Easiest with Vercel)
1. In Vercel Dashboard → Storage → Create Database → Postgres
2. It automatically sets the `DATABASE_URL` environment variable

### Option 2: Supabase (Free tier)
1. Create account at [supabase.com](https://supabase.com)
2. Create new project
3. Copy the connection string from Settings → Database
4. Set as `DATABASE_URL` in your environment

### Option 3: Neon (Free tier, serverless)
1. Create account at [neon.tech](https://neon.tech)
2. Create new project
3. Copy connection string
4. Set as `DATABASE_URL`

### After switching:
Update `prisma/schema.prisma`:
```prisma
datasource db {
  provider = "postgresql"  // Change from "sqlite"
  url      = env("DATABASE_URL")
}
```

Then run:
```bash
npm run db:generate
npm run db:push
```

---

## Data Auto-Updates

### How It Works:
1. **Vercel Cron Jobs** (recommended): The `vercel.json` configures `/api/cron` to run every 5 minutes
2. **External Cron**: Use [cron-job.org](https://cron-job.org) (free) to hit your `/api/cron` endpoint
3. **Self-hosted**: Run `npm run cron:update` via system crontab

### Data Flow:
```
ESPN API ──→ /api/scores ──→ Live box scores (30s refresh)
ESPN API ──→ /api/teams  ──→ Team data (1hr cache)
ESPN API ──→ /api/standings ──→ Conference standings (5min cache)
ESPN API ──→ /api/rankings ──→ Custom rankings (10min cache)
ESPN API ──→ /api/cws ──→ CWS projections (5min cache)
NCAA API ──→ Supplementary stats and game details
```

### Rate Limiting:
- ESPN API: No official rate limit, but be respectful (< 10 req/s)
- NCAA API (public): 5 requests/second/IP. Self-host for reliability.

---

## Monitoring & Analytics

### Vercel Analytics (built-in):
- Enable in Vercel Dashboard → Analytics
- Tracks page views, web vitals, and performance

### Error Monitoring:
Add [Sentry](https://sentry.io) for error tracking:
```bash
npx @sentry/wizard@latest -i nextjs
```

### Uptime Monitoring:
- [UptimeRobot](https://uptimerobot.com) — Free, monitors every 5 minutes
- [Better Uptime](https://betteruptime.com) — Free tier available

---

## Cost Estimates

| Service | Free Tier | Production |
|---------|-----------|------------|
| Vercel Hosting | Free (hobby) | $20/mo (Pro) |
| Database (Supabase) | Free (500MB) | $25/mo |
| Domain | — | $10-12/year |
| Monitoring (UptimeRobot) | Free | Free |
| **Total** | **$0/mo** | **~$45/mo + domain** |

You can run the entire site for **$0/month** on free tiers while you build your audience, then upgrade as traffic grows.
