# API Contract

Base URL: `/api/v1`. Successful responses use `{ success, message, data }`; failures use `{ success: false, message, code, errors }`.

| Module | Endpoints |
| --- | --- |
| Auth | `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `POST /auth/logout` |
| Salons | `GET /salons`, `GET /salons/:id`, owner-only `POST /salons`, `PUT /salons/:id`, `PUT /salons/:id/wait-status`, and service CRUD under `/salons/:id/services` |
| Bookings | authenticated `GET/POST /bookings`, customer `PUT /bookings/:id/cancel` and `/reschedule`, owner `GET /bookings/salon/:salonId` and `PUT /bookings/:id/status` |
| Waitlist | authenticated `POST /waitlist/join`, `GET /waitlist/active`, `DELETE /waitlist/leave`; owner endpoints under `/waitlist/salon/:salonId` and `/:customerId` |

Protected endpoints require `Authorization: Bearer <token>`.
