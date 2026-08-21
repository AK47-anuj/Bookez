# Google Sign-In setup

1. In [Google Cloud Console](https://console.cloud.google.com/), create or select a project and configure the OAuth consent screen.
2. Create an **OAuth client ID** of type **Web application**.
3. Add `http://localhost:3000` to **Authorized JavaScript origins** for local development. Add the HTTPS frontend origin used in production as well.
4. Copy the client ID—not the client secret—to both `backend/.env` as `GOOGLE_CLIENT_ID` and `frontend/.env` as `VITE_GOOGLE_CLIENT_ID`.
5. Configure `MONGODB_URI`, a strong `JWT_SECRET`, and production `CORS_ORIGIN` in `backend/.env`.
6. Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and `SMTP_FROM` in `backend/.env` for password-account verification and reset emails.
7. Start MongoDB, then run `npm run dev` in `backend/` and `frontend/` separately.

Google Identity Services returns an ID token to the browser. The backend verifies its signature and audience, links it to the unique Google account ID, and sets an HTTP-only session cookie. No Google password or client secret is sent to or stored by the frontend.
