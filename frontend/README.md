# Conecta Cabo Verde web app

This Next.js/TypeScript frontend calls the existing Java Spring Boot API. It includes the public directory, registration/login, owner submissions, and administrator approval.

## Run the connected local demo

Prerequisites: Java 21, Node.js 22+, and internet access for Maven/npm on first run. No Supabase or PostgreSQL is needed in demo mode.

1. Download the latest `feature/directory-frontend` branch. In PowerShell at the repository root, run:
   `$env:SPRING_PROFILES_ACTIVE="demo"; .\mvnw.cmd spring-boot:run`
   Keep this terminal open. The API runs at http://localhost:8081.
2. Open a second PowerShell in the `frontend` folder. Run `npm install` then `npm run dev`.
3. Open http://localhost:3000. The public directory shows three sample APPROVED businesses from the Java API.
4. Owner: http://localhost:3000/login with `demo.owner@example.test` / `DemoOwner123!`. Submit a business; it becomes PENDING.
5. Admin: http://localhost:3000/login with `demo.admin@example.test` / `DemoAdmin123!`; review at /admin. Approval makes the business public after refresh.

The sample accounts and data exist **only** when the Java `demo` profile is active. The H2 database persists as `conecta-demo.mv.db` in the repository root. This is local development data; do not deploy the demo profile.

## Structure

- `lib/business.ts`: API contract and public data access
- `components/`: reusable directory and account UI
- `app/api/`: server-side proxy and HTTP-only session cookie
- `app/`: public, owner and admin routes

Production requires a hosted PostgreSQL database, private secrets, proper onboarding and deployment review. Existing historical secrets must be rotated if they were ever used.
