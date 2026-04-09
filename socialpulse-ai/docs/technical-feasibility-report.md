# SocialPulse AI Technical Feasibility Report

## Overall Assessment
The project is feasible, but not as a single-step "build everything" effort. A staged implementation is strongly recommended because the product depends on multiple external APIs, OAuth flows, background jobs, and real-time UX.

## Feasibility Summary
### High Feasibility
- Next.js frontend with dashboard, charts, responsive layout, and dark mode
- Express API with JWT auth, validation, and modular routes
- OpenAI-powered ideas and chat
- SSE streaming chat across client and server
- Mock data mode for dashboard and discovery experiences
- Queue and socket scaffolding for future real-time updates

### Medium Feasibility
- YouTube analytics and trending ingestion
- X read/write integration and scheduling
- Redis-backed Bull jobs for sync and scheduling

### Lower Feasibility / Higher Friction
- Instagram Graph API insights for non-business accounts
- Facebook Page analytics setup and review requirements
- Cross-platform parity for demographics and engagement metrics
- Stable trend-alerting across quota-limited APIs

## Main Risks
### External API Access Risk
- Meta APIs require business setup and stricter app configuration
- X API access tiers can limit posting, reads, and scheduling economics
- News API and YouTube quotas make naive polling expensive
- Severity: High
- Mitigation: all provider calls should go through a service abstraction that can transparently return mock data when credentials are absent or access is unavailable

### Product Complexity Risk
- The PRD combines SaaS analytics, AI generation, chat, content workflows, and social publishing
- Real-time updates, background jobs, and OAuth multiply operational complexity early
- Severity: High
- Mitigation: ship in phases, keep scheduling and real-time infrastructure behind later milestones, and do not build provider-specific features before the core dashboard and AI flows are stable

### Data Modeling Risk
- Each provider exposes different metric names, date ranges, and object shapes
- Without a normalized analytics schema, the app will become brittle as integrations expand
- Severity: High
- Mitigation: never expose raw provider payloads to the frontend; all analytics endpoints should return normalized internal models such as `AnalyticsSnapshot` regardless of source

### UX Credibility Risk
- A polished interface is central to the product pitch
- Thin or broken states will undermine trust more quickly than missing secondary features
- Severity: Medium-High
- Mitigation: define shared skeleton, empty, and error-state components before page implementation so recovery and loading behavior are consistent across the product

## Recommended Technical Decisions
- Use PostgreSQL with Prisma for relational clarity around users, sessions, ideas, linked platforms, analytics snapshots, and scheduled posts; these relationships benefit from foreign keys and enforced integrity more than a document-first model
- Keep Redis for Bull queues and ephemeral caching
- Model provider data through normalized analytics snapshot tables
- Implement a first-class mock mode from the start
- Integrate YouTube before Meta or X
- Encrypt OAuth tokens with AES-256-GCM using a `TOKEN_ENCRYPTION_KEY` environment variable, encrypt on write to `LinkedPlatform`, and decrypt only inside the service layer when making provider calls
- Cache quota-sensitive provider responses in Redis and prefer stale cache over hard failure when quotas are hit

## Rate Limit Handling Strategy
- Cache YouTube channel stats and analytics summary inputs for 30 minutes
- Cache News API article results for 1 hour
- Reuse the latest successful cached payload when quota or transient upstream errors occur
- Add provider-aware logging so quota exhaustion is visible without crashing the user-facing flow

## Build Dependency Map
| Dependency | Needed Before | Why |
| --- | --- | --- |
| Shared Zod schemas and TypeScript contracts | API routes and frontend data hooks | Prevents route/request drift and keeps client/server response shapes aligned |
| Normalized analytics model | Dashboard implementation | The dashboard should never depend on raw provider payloads |
| Mock service layer | Dashboard, Ideas, Discovery, Chat | Allows product work to continue before live credentials and integrations are available |
| Auth/session foundation | Saved ideas, chat persistence, settings | User-specific state depends on authenticated ownership |
| OpenAI service wrapper | Ideas generation and chat | Centralizes prompts, retries, streaming, and future guardrails |
| Redis cache/queue layer | Live provider sync and scheduled publishing | Useful only once real provider traffic exists and needs throttling or deferred execution |

## Delivery Risks To Watch During Build
- Scope creep from trying to satisfy every PRD endpoint before validating the core user journey
- Tight coupling between frontend cards and raw provider response payloads
- Token refresh and encryption complexity for future OAuth providers
- Inconsistent local developer setup if env, scripts, and docs are not standardized early

## Recommendation
Proceed, but treat the PRD as a roadmap rather than an all-at-once build contract. Build a stable mock-backed MVP first, then layer in real integrations behind the same internal data contracts.
