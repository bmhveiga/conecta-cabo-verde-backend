# Conecta Cabo Verde frontend

Next.js and TypeScript frontend for the existing Spring Boot API. The public directory displays only approved businesses.

## Run locally

1. Start PostgreSQL and the Java API (default: http://localhost:8081).
2. In this directory run `npm install` and `npm run dev`.
3. Open http://localhost:3000. Optionally set `BACKEND_API_URL` in `.env.local` (see `.env.example`).

The API calls run on the Next.js server, so the browser does not need backend CORS for public pages. An empty directory means there are no approved businesses. API connection errors are displayed separately.

## Structure

- `lib/business.ts`: API contract and data access
- `components/`: reusable directory UI and search
- `app/`: routes and page layouts

Owner submissions, sign-in and admin approval UI are future slices. Do not put private API credentials in `NEXT_PUBLIC_*` variables.
