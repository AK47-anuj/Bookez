# API Contract

Base URL: `/api/v1`. Successful responses use `{ success, message, data }`; failures use `{ success: false, message, code, errors }`.

| Module | Endpoints |
| --- | --- |
| Auth | `POST /auth/register` creates a password account and sends verification email; `POST /auth/verify-email` activates it. `POST /auth/login` validates stored credentials and starts a cookie session. Password recovery uses `/auth/forgot-password` and `/auth/reset-password`. `POST /auth/google` exchanges a Google ID token; new users then call protected `/auth/google/onboarding` with `customer` or `owner`. `GET /auth/me` and `POST /auth/logout` manage the session. |
| Salons | `GET /salons`, `GET /salons/:id`, owner-only `POST /salons`, `PUT /salons/:id`, `PUT /salons/:id/wait-status`, and service CRUD under `/salons/:id/services` |
| Bookings | authenticated `GET/POST /bookings`, customer `PUT /bookings/:id/cancel` and `/reschedule`, owner `GET /bookings/salon/:salonId` and `PUT /bookings/:id/status` |
| Waitlist | authenticated `POST /waitlist/join`, `GET /waitlist/active`, `DELETE /waitlist/leave`; owner endpoints under `/waitlist/salon/:salonId` and `/:customerId` |

Protected endpoints require `Authorization: Bearer <token>`.
