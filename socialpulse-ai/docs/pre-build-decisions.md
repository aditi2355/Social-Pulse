# SocialPulse AI Pre-Build Decisions

## Final Decisions To Lock Before Implementation

### Database
SocialPulse AI uses PostgreSQL with Prisma. This is the final database choice for the MVP and should not be treated as optional in implementation work.

### Mock Data Contract
Mock data lives in server-side static JSON fixture files under `server/src/mocks/` or the equivalent mock service directory chosen during implementation. Every service function checks for the presence of its required API key; if absent it imports and returns the fixture, and the fixture shape must match the normalized response shape exactly.

### Onboarding Flow
Onboarding is a single post-registration screen that collects `displayName` and 1-3 niches from a predefined list. On submit, the user is redirected to the dashboard.

### OpenAI Requirement
The MVP assumes OpenAI access for content ideas, AI chat, and draft generation. Default model choice is `gpt-4o`; if that model is unavailable for the deployment account, select a fallback before coding and set it through `OPENAI_MODEL` rather than hardcoding model names throughout the app.
