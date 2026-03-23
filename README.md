# FinWise — AI Financial Advisor Dashboard

A personalized financial education web app powered by xAI Grok. Built with Next.js 14, Prisma, and shadcn/ui.

## Quick Start

```bash
# 1. Copy env and fill in your keys
cp .env.example .env

# 2. Install dependencies (already done if cloning)
npm install

# 3. Apply DB migrations (SQLite, no setup needed)
npx prisma migrate deploy

# 4. Seed demo user
npm run seed

# 5. Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and log in with:
- **Email:** `demo@finwise.app`
- **Password:** `password123`

## Environment Variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | SQLite path, default `file:./dev.db` |
| `NEXTAUTH_SECRET` | Random secret for JWT signing |
| `GROK_API_KEY` | xAI Grok API key (from [console.x.ai](https://console.x.ai)) |
| `FINNHUB_API_KEY` | Free market data (from [finnhub.io](https://finnhub.io)) |
| `CRON_SECRET` | Shared secret for cron endpoint auth |

## Architecture

```
app/
  /login, /register     → Auth pages
  /onboarding           → 6-step profile setup
  /dashboard            → Main dashboard (market + AI content)
  /dashboard/saved      → Bookmarked suggestions
  /settings             → Edit profile
  /api/auth             → NextAuth + registration
  /api/onboarding       → Profile CRUD
  /api/dashboard/*      → Snapshot, tidbit, suggestions, saved
  /api/cron/snapshot    → Cron-triggered market data fetch

lib/
  grok.ts               → xAI API wrapper with caching & retries
  market-data.ts        → Finnhub market quotes & news
  prompts.ts            → All AI system prompts
  prisma.ts             → Prisma client singleton (libsql adapter)
  auth.ts               → NextAuth config
```

## Key Features

- **Market Snapshot** — Major index prices + AI-generated plain-English summary, updated 2× daily
- **Simplified Headlines** — 5 financial news items rewritten for beginners
- **Term of the Day** — Daily financial vocabulary tailored to user's knowledge level
- **Personalized Suggestions** — 3 AI-generated action items based on user profile (ETFs/accounts/budgeting, never individual stocks)
- **Save/Dismiss** — Bookmark suggestions for later review

## Running the Cron (Dev)

```bash
npm run cron
```

Triggers market snapshot generation at 8 AM and 4 PM ET on weekdays.

## Deployment (Vercel)

Set env vars in Vercel dashboard. The `vercel.json` configures automatic cron triggers at market open/close.

> **Disclaimer:** All AI-generated content is educational only, not professional financial advice.
