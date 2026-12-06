# NorAuth

NorAuth is an authentication app with a React and TypeScript frontend and an Express, TypeScript, and PostgreSQL backend. It supports email registration and verification, login, password reset, refresh-token sessions, and Google sign-in.

## Project structure

- `frontend/` — React app built with Vite
- `backend/` — Express API, Prisma schema and migrations, and Gmail email delivery

## Authentication flow

Zustand holds the shared session status and current user. Each page owns its loading indicator, success message, and error message. Form actions call the API with `fetch` and return their result to the caller. On failure they throw a plain `Error`. For example, the registration page displays the message returned by `register()`, catches an error to display its message, and clears its loading indicator in `finally`. A profile request finishing in the background cannot erase that form’s feedback. [Auth store](frontend/src/store/auth.store.ts) · [Registration form](frontend/src/pages/register.tsx)

1. **Registration and verification.** Registration creates an account. The verification page reads the token from the emailed link and submits it to `POST /auth/verify-email`. If the user is already signed in, it reloads their profile after verification. Resend returns a message and, when available, `retryAfterSeconds`. On a failed resend, the page can read the server’s cooldown from `error.cause`. [Verification page](frontend/src/pages/verify-email.tsx)
2. **Password login.** The store sets the session to `authenticating` and posts the credentials to `/auth/login`. When `REQUIRE_EMAIL_VERIFICATION=true`, an unverified account cannot start a password session. On success, the API sets HttpOnly access and refresh cookies, and the store saves the returned user as `authenticated`. On failure, the store sets `unauthenticated` and rethrows the error for the page to display. Opening `/login` with an existing session redirects immediately to `/`. Signing in through the form shows the success message for 1.5 seconds before redirecting. [Login page](frontend/src/pages/login.tsx)
3. **Google sign-in.** The browser navigates to `GET /auth/google`. The callback checks the OAuth state, exchanges the code, verifies Google’s ID token, and resolves the Google subject to a local account. On success, the API issues the same application cookies and redirects to the configured frontend destination. [API handlers](backend/src/controller/auth.controller.ts)
4. **Session restoration and refresh.** On startup, `initializeSession()` requests `GET /users/me` with cookies to restore the profile. When a protected request receives a 401 for the current session, the store calls `POST /auth/refresh-token`. A successful rotation retries the original request once. A final 401 marks the session unauthenticated. [App startup](frontend/src/App.tsx) · [Auth store](frontend/src/store/auth.store.ts)
5. **Logout and password recovery.** Logout clears the browser cookies and revokes the presented refresh token. The profile page then passes the success message to `/login` through navigation state. Password recovery starts at `/forgot-password`. Following the emailed link lets the user set a new password. A successful reset invalidates existing access tokens and revokes the user’s refresh tokens. [Profile page](frontend/src/pages/home.tsx) · [Reset form](frontend/src/pages/reset-password.tsx)

## Requirements

- Node.js and npm
- PostgreSQL
- Google OAuth credentials for Google sign-in and Gmail based email delivery

## Setup

### 1. Configure the backend

Create `backend/.env` and set the required values:

```env
PORT=3000
NODE_ENV=development
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/norauth?schema=public"
JWT_ACCESS_SECRET="replace-with-a-long-random-secret"
JWT_REFRESH_SECRET="replace-with-another-long-random-secret"
APP_NAME="NorAuth"
APP_PUBLIC_URL="http://localhost:5173"
APP_PRIVATE_URL="http://localhost:5173"
EMAIL_VERIFICATION_EXPIRES=10
EMAIL_VERIFICATION_COOLDOWN=60
SEND_VERIFICATION_EMAIL_AT_REGISTER=true
REQUIRE_EMAIL_VERIFICATION=false
RESET_PASSWORD_EXPIRES=10
EMAIL_FROM="your-authorized-gmail-address@example.com"
GOOGLE_CLIENT_ID="your-google-oauth-client-id"
GOOGLE_CLIENT_SECRET="your-google-oauth-client-secret"
PUBLIC_GOOGLE_REDIRECT_URI="http://localhost:3000/auth/google/callback"
LOCAL_GOOGLE_REDIRECT_URI="http://localhost:3000/auth/google/callback"
REFRESH_TOKEN="your-gmail-oauth-refresh-token"
REDIRECT_AFTER_LOGIN_URL="/"
```

Use strong, private JWT secrets. Configure the Google OAuth client with the redirect URI used for the environment. Gmail sending requires a refresh token authorized for the sender account; the backend includes a `gmail:authorize` script to help authorize a local Gmail connection.

Install dependencies, generate the Prisma client, and apply migrations:

```sh
cd backend
npm install
npx prisma generate
npx prisma migrate deploy
```

For local development, if you are creating the database schema for the first time and have no migrations to deploy, use `npx prisma migrate dev` instead of `npx prisma migrate deploy`.

Start the API:

```sh
npm run dev
```

### 2. Configure the frontend

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:3000
```

Install dependencies and start Vite:

```sh
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). The API currently allows credentialed requests from that origin; update the CORS origin in `backend/src/app.ts` if the frontend uses a different URL.

## Useful commands

Run these from their respective `backend/` or `frontend/` directories:

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build the TypeScript project |
| `npm test` | Run frontend tests for login state, verification, cooldowns, and overlapping form requests |
| `npm run lint` | Run the frontend Oxlint checks |
| `npm run gmail:authorize` | Start the local Gmail authorization helper (backend) |

## API routes

Authentication routes are mounted at `/auth`:

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/verify-email`
- `POST /auth/resend-verification-email`
- `POST /auth/forgot-password`
- `POST /auth/reset-password`
- `POST /auth/refresh-token`
- `POST /auth/logout`
- `GET /auth/google` and `GET /auth/google/callback`

User routes are mounted at `/users`; `GET /users/me` returns the authenticated user's profile.
