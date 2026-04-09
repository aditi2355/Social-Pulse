# SocialPulse AI MVP Implementation Plan

## Goal
Ship a credible v1 that demonstrates the core value of SocialPulse AI without blocking on every third-party integration from day one.

## MVP Definition
The MVP should let a single user:

- create an account and sign in
- view a polished dashboard with clearly labeled mock data or seeded data
- generate AI-powered content ideas based on selected niche(s)
- use an AI chat assistant with niche and dashboard context
- browse a discovery feed built from cached/mock trend and news data
- connect at least one real platform later without reworking the architecture

## Recommended Scope
### Phase 1: Foundation
- Monorepo-style project root with `client`, `server`, `shared`, and `docs`
- TypeScript across client and server
- Root scripts for local development, linting, and type-checking
- Shared environment variable strategy and `.env.example`

### Phase 2: Core Product Flows
- Email/password auth with JWT access + refresh flow
- Onboarding flow after registration that collects `displayName`, `niche[]`, and basic content preferences, then lands the user on the dashboard
- Dashboard populated from mock analytics snapshots stored in the database
- AI content idea generation using OpenAI
- AI chat with dashboard context and a single persistent thread per user for MVP
- Discovery page using server-side static JSON fixtures for trending/news content, switchable to live providers when credentials are present

### Phase 3: Product Completion For MVP
- Settings page with dark mode toggle and future connection cards
- Error/loading/empty states across all data surfaces
- Shared mock/live service contracts so the frontend response shapes remain stable

### Phase 4: First Real Integration And Supporting Infrastructure
- Redis-backed Bull queue for analytics refresh and future scheduling
- Socket.io plumbing for live metric updates once real provider data exists
- Add YouTube integration first
- Pull channel metrics and recent videos
- Store normalized analytics snapshots so the UI does not depend on raw provider responses

## Deferrals For Post-MVP
- Instagram/Facebook OAuth and insights
- X posting and scheduler
- Multi-platform live analytics parity
- Push/email trend alerts
- Media uploads to S3/Cloudinary
- Multi-user teams and advanced role management

## Why This Scope
- OpenAI features can provide immediate visible value before all social APIs are available
- Mock or seeded analytics de-risk frontend delivery and let us validate the UX early
- YouTube is usually the cleanest first analytics integration compared with Meta and X
- A normalized analytics model keeps future integrations from forcing major frontend rewrites

## Delivery Sequence
1. Scaffold repo, tooling, and shared types
2. Build auth and onboarding
3. Build dashboard with seeded analytics snapshots
4. Build ideas generator and AI chat
5. Build discovery feed and draft generation flow
6. Finish settings UI and all loading/empty/error states
7. Add queues and sockets to support live provider updates
8. Integrate YouTube as the first live platform

## Success Criteria
- New developer can boot the project locally from the README
- User can sign up, sign in, and reach all main pages
- Dashboard, Ideas, Discovery, Chat, and Settings all render with meaningful states
- AI idea generation and chat work end-to-end when `OPENAI_API_KEY` is configured
- App remains useful in mock mode when platform API keys are not configured
- Every data surface renders a skeleton during load, a meaningful empty state with a CTA when data is absent, and a retryable error state on failure
