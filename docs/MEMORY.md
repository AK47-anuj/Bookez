# PROJECT MEMORY

## Current State
- Backend implementation is complete for the documented salon, booking, and waitlist modules.
- Frontend and backend are separated into top-level `frontend/` and `backend/` projects.
- Current module: verification and documentation.
- Phase: workspace organization complete.

## Completed
- Express bootstrap, MongoDB connection, authentication, role and object authorization.
- Salon discovery and owner management, bookings, and live waitlist APIs.
- Validation, error responses, security middleware, rate limiting, logging, and indexes.

## In Progress
- Run integration verification against a configured MongoDB instance; HTTP smoke tests run without one.

## Important Decisions
- API base path is `/api/v1`.
- Service data and appointment pricing are resolved from the salon record server-side.
- Owner access is checked against the target salon for every owner operation.

## Important Constraints
- MongoDB is required; configure `backend/.env` from `.env.example`. Test and development use a local-only JWT fallback if omitted.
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
