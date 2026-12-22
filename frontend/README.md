# Conecta Cabo Verde — web app

This frontend presents the operations already implemented by the Spring Boot backend. The database is still managed by Java/JPA; the frontend does not maintain a separate business database.

## Start on Windows

1. Install a Java 21 JDK and Node.js 22+ if they are not already installed.
2. Download/extract the latest branch. Open the root directory (the folder containing `pom.xml`).
3. Double-click `START-DEMO.cmd`. It opens two terminal windows, waits for both servers, then launches your browser at http://127.0.0.1:3000. Keep both server windows open. The first run downloads Maven and npm dependencies.
4. Close the server windows or press Ctrl+C in each to stop the app. Double-click the same launcher to restart it.

The demo profile uses a local H2 database file, `conecta-demo.mv.db`, so no external database account is necessary. Demo records are fictional; the data persists between restarts in the same extracted folder. The normal PostgreSQL configuration remains in `application.properties` and is used when the demo profile is not active. Do not deploy the demo profile.

## Try the original flow

| Screen | Java API operation |
| --- | --- |
| `/register` | POST `/api/users` (business owner registration) |
| `/login` | POST `/api/users/login` (JWT and role) |
| `/owner` | GET `/api/businesses/my`, POST `/api/businesses`, PUT/DELETE `/api/businesses/{id}` |
| `/admin` | GET `/api/businesses/pending` (needed to display the approval queue), PUT `/api/businesses/{id}/approve` or `/reject` |
| `/admin/users` | GET `/api/users`, GET/DELETE `/api/users/{id}` (admin only; DTOs omit passwords) |
| `/`, `/businesses/{id}` | GET `/api/businesses` (approved only; detail selects the listed ID) |

- Sign in as demo owner: `demo.owner@example.test` / `DemoOwner123!`. Create, edit, or delete a listing. A newly submitted listing is PENDING and does not appear publicly yet.
- Sign out and sign in as demo admin: `demo.admin@example.test` / `DemoAdmin123!`. Approve or reject the pending listing. Return to the directory to see the approved listing. The Users screen shows the user operations; accounts with businesses cannot be deleted without removing the listings first.
- Sign out and register another owner to exercise registration.

## Manual commands (if the launcher cannot start)

From the root in PowerShell:

```powershell
$env:SPRING_PROFILES_ACTIVE="demo"
.\mvnw.cmd spring-boot:run
```

In a separate PowerShell, from `frontend/`:

```powershell
$env:NEXT_PUBLIC_DEMO_MODE="true"
npm ci
npm run dev -- --hostname 127.0.0.1 --port 3000
```

Open http://127.0.0.1:3000. Set `BACKEND_API_URL` in `frontend/.env.local` if the API runs on another port.

## Structure

- `lib/business.ts`: API contract and public data access
- `lib/api-client.ts`: typed client requests and API errors
- `lib/session.ts`: session/navigation helper; Java enforces authorization
- `components/`: reusable forms and screens
- `app/api/`: server-side proxy and HTTP-only session cookie
- `app/`: page routes

Production requires hosted PostgreSQL, private secrets, proper migrations, and deployment/security review. Rotate any historically committed secrets if used.

## Business image management

After creating a listing in My businesses, the image manager opens below the owner dashboard. Existing listings have an Images button, and editing a listing also opens the image manager. Choose or drop a logo, cover or gallery photos; gallery uploads run sequentially and show progress. Use the arrow buttons to reorder gallery photos and Remove to delete. Administrators can manage images in the review dashboard and for approved or rejected listings. Open any approved business to view its photos and enlarge them.

The Next.js route handler forwards multipart uploads and binary image responses to the Java API using the same HTTP-only cookie authentication as the existing JSON requests. Set `BACKEND_API_URL` as before. The backend owns persistent image storage; see the repository README for storage and limits.


Diáspora preview: /diaspora, CONECTA_DIASPORA_ENABLED (default enabled in local demo only). Shared geography selectors preserve existing domestic catalog IDs. International content is illustrative, not persisted. See ../docs/DIASPORA.md.

## Development 06 — Mapa Interativo
The /mapa preview uses Leaflet and a local geographic outline. See ../docs/MAP.md for feature flags, data provenance, optional street tiles and browser verification.

## Development 07 — Pesquisa Global
Global search, autocomplete and map links: see ../docs/SEARCH.md.
