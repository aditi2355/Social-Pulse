# SocialPulse AI Project Design

## Product Design

### Core Product Statement
SocialPulse AI is a creator-first social media intelligence platform that combines analytics, AI recommendations, trend discovery, and content workflow tools in one application.

### Primary User Journey
1. User creates an account and selects one or more niches
2. User lands on a dashboard that shows social performance in a clear, trustworthy layout
3. User explores AI-generated ideas and discovery feeds to plan new content
4. User asks the AI assistant questions about what is working and what to do next
5. User gradually connects real social accounts as integrations become available

### MVP Product Scope
- Authentication and onboarding
- Dashboard with mock or seeded analytics snapshots
- Ideas generator powered by OpenAI
- Discovery page with mock/cached trends and article sources
- AI chat assistant with user niche and dashboard context
- Settings page for theme, preferences, and future platform connections

## Experience Design

### Navigation Model
- `Dashboard`: analytics overview and AI tips
- `Ideas`: generated content ideas and saved ideas
- `Discovery`: trending videos, news, and draft generation
- `AI Chat`: conversational assistant for analysis and ideation
- `Settings`: profile, niches, dark mode, and platform connection status

### Layout System
- Fixed left sidebar on desktop
- Top header inside content area for page title and user controls
- Card-based grid system in the main area
- Bottom navigation on mobile for primary sections

### Visual Direction
- Brand blue as the main action color
- Deep navy for navigation and headings
- Warm amber for alerts and trend emphasis
- Light gray canvas with white cards for readability
- Rounded cards, soft shadows, and restrained motion

### Interaction Rules
- Every async surface must have loading, empty, and error states
- Cards should communicate one concept clearly and not overload metrics
- Mock mode must always be visibly labeled to protect trust
- AI outputs should always be editable rather than presented as final truth

## Technical Design

### Repository Shape
- `client`: Next.js application
- `server`: Express API and integration layer
- `shared`: shared schemas and types
- `docs`: planning, feasibility, and design artifacts

### Frontend Design
- Next.js App Router for route-based product sections
- Tailwind CSS for design system implementation
- React Query for server state and async caching
- Zustand for auth/session UI state and lightweight app state
- Reusable UI primitives for cards, buttons, badges, inputs, and skeletons

### Backend Design
- Express for REST endpoints and AI endpoints
- Service layer to isolate provider integrations and OpenAI calls
- Route modules grouped by domain: auth, analytics, platforms, content, ai, scheduler
- Background jobs layer for sync and scheduled publishing
- Future Socket.io layer for real-time metric updates

### Data Design
Recommended relational model:

- `User`
  - id
  - email
  - username
  - passwordHash
  - theme
  - createdAt

- `UserPreference`
  - userId
  - niche[]
  - notificationsEnabled
  - dashboardLayout

- `LinkedPlatform`
  - id
  - userId
  - platform
  - providerUserId
  - accessTokenEncrypted
  - refreshTokenEncrypted
  - tokenExpiresAt
  - connectedAt

- `AnalyticsSnapshot`
  - id
  - userId
  - platform
  - snapshotDate
  - followers
  - views
  - impressions
  - engagement
  - engagementRate
  - postCount
  - rawPayload

- `ContentIdea`
  - id
  - userId
  - platform
  - format
  - title
  - description
  - hashtags[]
  - sourceType
  - saved
  - used
  - createdAt

- `ChatMessage`
  - id
  - userId
  - sessionId
  - role
  - content
  - createdAt

- `ScheduledPost`
  - id
  - userId
  - platform
  - content
  - scheduledFor
  - status

### Integration Strategy
- Start with internal normalized analytics contracts
- Keep raw provider payloads separate from UI response shapes
- Introduce YouTube first as the first live data source
- Keep Instagram/Facebook/X behind feature flags until credentials and scopes are stable

## API Design

### Initial Endpoints
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/refresh`
- `GET /api/auth/me`
- `GET /api/analytics/summary`
- `GET /api/content/ideas`
- `POST /api/content/ideas/generate`
- `POST /api/ai/chat` (streaming SSE or chunked response)
- `GET /api/platforms/status`

### Response Strategy
- Consistent envelope for errors
- Explicit `mode: "mock" | "live"` on analytics/content endpoints where useful
- Zod validation for all request bodies and query parameters
- AI chat must stream partial tokens to the client so the UI does not block on full model completion
- `GET /api/content/ideas` returns saved ideas only; generation is handled by `POST /api/content/ideas/generate`

## Page Design

### Dashboard
- Top row: platform KPI cards
- Middle row: engagement chart and AI tips card
- Lower row: growth panel and recent content feed
- Side conditions: mock badge, empty linked-platform state, retryable error state
- Retry behavior: user-triggered retry button for failed queries, plus background retry with capped exponential backoff for transient server/API failures

### Ideas
- Top action bar with filters and generate button
- Grid of idea cards with platform tags and save/use actions
- Optional saved ideas section

### Discovery
- Left column for trending videos
- Right column for niche-filtered news
- Draft modal or editor for AI-generated content from any selected source

### AI Chat
- Full-height conversational layout
- Suggested prompts above the message area
- Streaming answer region and conversation history
- Quick insertion of dashboard-aware prompts

### Settings
- Grid of settings cards rather than a plain form stack
- `Profile & Security`: email, username, password reset, session visibility
- `Appearance`: theme toggle and future dashboard layout controls
- `Content Preferences`: niche selection, idea defaults, notifications
- `Platform Connections`: connection status, scopes granted, reconnect/disconnect actions
- `Data & Automation`: mock/live mode visibility, scheduler section in later phases, future export/delete controls

## Mock Mode Design

### Contract
- Mock mode is a first-class application state, not an accidental fallback
- All mock responses should include `mode: "mock"` in the API payload
- Mock data should live in dedicated fixtures or service-layer mock providers, not inline per-page hardcoded fragments
- Frontend surfaces should render a visible mock badge when data is not sourced from a live provider

### Initial Implementation Approach
- Store mock analytics, ideas, and discovery payloads in server-side fixture modules
- Keep response shapes identical between mock and live services
- Allow switching providers behind a service abstraction so routes do not change when live integrations are added

## Delivery Design

### Phase 1
- Scaffold, tooling, env handling, shared contracts
- Auth pages and session flow
- Dashboard UI with seeded/mock data

### Phase 2
- Ideas generator
- Discovery feed
- AI chat assistant

### Phase 3
#### Phase 3a
- Database-backed snapshots
- Redis jobs
- Socket events

#### Phase 3b
- YouTube integration

### Phase 4
- Remaining platform integrations
- Scheduling and publishing
- Alerts and advanced analytics

## Non-Functional Design Priorities
- Fast first-load perception through skeleton states and cached data
- Trustworthy UX through explicit mock/live labeling
- Strict typing and schema validation
- Provider abstraction to reduce rewrite risk
- Good local developer experience with simple boot scripts and documented env setup

## Design Decision Summary
- Build the app as a polished MVP before chasing full platform parity
- Use AI features early because they provide immediate visible value
- Normalize provider data before it touches the UI
- Keep the system modular so each platform integration can be added incrementally
