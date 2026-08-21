# PROJECT MEMORY

## Current State
- Backend implementation is complete for the documented salon, booking, and waitlist modules.
- Frontend and backend are separated into top-level `frontend/` and `backend/` projects.
- Current module: verification and documentation.
- Phase: Google OAuth authentication implementation complete; final setup requires Google Cloud credentials and MongoDB.

## Completed
- Express bootstrap, MongoDB connection, authentication, role and object authorization.
- Salon discovery and owner management, bookings, and live waitlist APIs.
- Validation, error responses, security middleware, rate limiting, logging, and indexes.
- Google Identity Services UI, server-side ID-token verification, account linking, role onboarding, and HTTP-only cookie sessions.
- Email/password registration and login now use the backend as the source of truth; browser demo login no longer authenticates a user.

## In Progress
- Run integration verification against a configured MongoDB instance; HTTP smoke tests run without one.

## Important Decisions
- API base path is `/api/v1`.
- Service data and appointment pricing are resolved from the salon record server-side.
- Owner access is checked against the target salon for every owner operation.
- Google ID tokens are verified with the official Google library. Browser sessions use an HTTP-only cookie rather than persisted bearer tokens.

## Important Constraints
- MongoDB is required; configure `backend/.env` from `.env.example`. Test and development use a local-only JWT fallback if omitted.
- Set `GOOGLE_CLIENT_ID` in `backend/.env` and the matching `VITE_GOOGLE_CLIENT_ID` in `frontend/.env`.
- No external notification or payment integration is configured.

## Known Issues
- No MongoDB service is available in this workspace for database-backed integration tests (localhost:27017 is unavailable).

## Next Actions
- Configure MongoDB, seed representative salons, and add integration tests.

## Important Files
- `frontend/`: Vite/React frontend project, including its package manifest and dependencies.
- `backend/src/app.js`: HTTP application and middleware.
- `backend/src/server.js`: process startup.
- `backend/src/services/`: business rules.
- `backend/.env.example`: required environment settings.
- `frontend/src/components/GoogleSignInButton.tsx`: official Google button and OAuth exchange.
