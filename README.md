# NorAuth

NorAuth is an authentication app with a React and TypeScript frontend and an Express, TypeScript, and PostgreSQL backend. It supports email registration and verification, login, password reset, refresh-token sessions, and Google sign-in.

## Project structure

- `frontend/` — React app built with Vite
- `backend/` — Express API, Prisma schema and migrations, and Gmail email delivery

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
| `npm test` | Run the frontend email verification tests |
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
