# SocialPulse AI

SocialPulse AI is a Vercel-ready, creator-first social media intelligence platform built with Next.js 14, Prisma, Neon, Upstash Redis, OpenAI, Zustand, React Query, and Recharts.

## Prerequisites
- Node.js 20+
- npm 10+
- Neon PostgreSQL database
- Upstash Redis database
- OpenAI API key for AI features

## Local Setup
1. Copy `.env.example` to `.env.local`
2. Fill in the required environment variables
3. Install dependencies with `npm install`
4. Generate Prisma client with `npm run prisma:generate`
5. Push the schema with `npm run prisma:push`
6. Seed local demo data with `npm run prisma:seed` or `npm run seed`
7. Start the app with `npm run dev`

## Environment Variables
- `DATABASE_URL`: Neon PostgreSQL connection string
- `UPSTASH_REDIS_REST_URL`: Upstash Redis REST URL
- `UPSTASH_REDIS_REST_TOKEN`: Upstash Redis REST token
- `JWT_ACCESS_SECRET`: JWT access token secret
- `JWT_REFRESH_SECRET`: JWT refresh token secret
- `TOKEN_ENCRYPTION_KEY`: AES-256-GCM token encryption key
- `OPENAI_API_KEY`: required for AI ideas, chat, and draft generation
- `NEWS_API_KEY`: optional; discovery falls back to fixtures if absent
- `YOUTUBE_API_KEY`: optional; deferred to Phase 4
- `YOUTUBE_CLIENT_ID`: optional; deferred to Phase 4
- `YOUTUBE_CLIENT_SECRET`: optional; deferred to Phase 4
- `NEXT_PUBLIC_API_URL`: deployed app base URL
- `CRON_SECRET`: shared secret for `/api/cron/sync`

## Seeding The Database
Run `npm run prisma:seed` after `npm run prisma:push`. The seed creates:
- demo user `demo@socialpulse.ai`
- password `Demo1234!`
- onboarding-complete profile with `Tech` and `Gaming` niches
- 30 days of mock YouTube analytics
- 10 saved ideas
- 5 notifications with mixed read/unread states

The alternate script `npm run seed` is also available for local scripting workflows.

## Deploying To Vercel
1. Import the repo into Vercel
2. Connect the project to Neon and Upstash by setting the same environment variables from `.env.example`
3. Ensure `CRON_SECRET` is configured in Vercel
4. Deploy and verify `/api/cron/sync` is reachable only with the authorization header

## Current Product Notes
- Dashboard polling refreshes every 60 seconds
- Demo mode shows a dismissible amber banner and per-card demo pills
- Settings includes reconnect states, quota visibility, danger-zone deletes, and the Instagram personal-account gate
- `/api/health` returns database, Redis, and cron health without requiring authentication

## Docs
- [PRD](./docs/PRD.md)
- [Implementation Plan](./docs/IMPLEMENTATION_PLAN.md)
- [Feasibility](./docs/FEASIBILITY.md)
