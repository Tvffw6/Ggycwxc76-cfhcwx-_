# WebHub

iOS/Cydia-inspired web app directory — browse, search, and launch web apps organized into categories, with an admin panel for content management.

## Run & Operate

- `pnpm run dev:api` — run the API server (port 5000, dev mode)
- `pnpm run dev:web` — run the React frontend (port from `$PORT`, dev mode)
- `pnpm run build` — production build (frontend then backend)
- `pnpm start` — start the production server (requires `pnpm run build` first)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm run db:push` — push DB schema changes to dev database

## Required environment variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `SESSION_SECRET` | Random string for signing session cookies |
| `ADMIN_PASSWORD` | Admin login password (default: `admin123`) |
| `PORT` | HTTP port (default: 3000) |
| `NODE_ENV` | Set to `production` on hosted platforms |

See `.env.example` for a complete reference.

## Deployment

One-service deployment: Express serves both the `/api/*` routes AND the built React frontend (SPA with catch-all to `index.html`). No separate static hosting needed.

### Render (recommended)
Connect your repo — Render auto-detects `render.yaml` and provisions the service + PostgreSQL database.
Set `ADMIN_PASSWORD` manually in the Render dashboard → Environment tab.

### Railway
Connect your repo, add a PostgreSQL service, then set `SESSION_SECRET` and `ADMIN_PASSWORD` in Variables.
Railway auto-detects `railway.toml` and `pnpm-lock.yaml`.

### Vercel (frontend + serverless API)
Vercel deployment routes all traffic through `api/index.js` (an Express serverless function).
Set `SESSION_SECRET`, `ADMIN_PASSWORD`, and `DATABASE_URL` in Vercel Environment Variables.
**Limitation**: Sessions use an in-memory store — admin logins don't persist across cold starts. Use Render/Railway for reliable admin sessions.

### Manual / Heroku-style
```
pnpm install --frozen-lockfile
pnpm run build
pnpm start
```
The `Procfile` is included for Heroku-compatible platforms.

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5 (artifacts/api-server, port 5000 dev)
- Frontend: React 19 + Vite 7 + Tailwind v4 (artifacts/hub)
- DB: PostgreSQL + Drizzle ORM (lib/db)
- Validation: Zod v4, drizzle-zod (lib/api-zod)
- API contract: OpenAPI spec → Orval codegen → React Query hooks (lib/api-spec, lib/api-client-react)
- Build: esbuild bundles the server; Vite bundles the frontend

## Where things live

- `lib/api-spec/openapi.yaml` — source of truth for all API routes and schemas
- `lib/db/src/schema.ts` — Drizzle database schema
- `artifacts/hub/src/index.css` — Tailwind v4 theme + Cydia CSS classes
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/api-server/data/settings.json` — persisted site settings (announcement banner, etc.)
- `artifacts/api-server/uploads/` — uploaded app icon images

## Architecture decisions

- **Contract-first API**: OpenAPI spec drives both server Zod validators and client React Query hooks via codegen. Always update `openapi.yaml` first, then run `pnpm run codegen`.
- **Inline styles for Cydia UI**: Tailwind v4 custom CSS classes can't be reliably `@apply`-ed, so the iOS-style main UI uses inline styles. Admin UI uses Tailwind utility classes + shadcn components.
- **Single-service production**: Express serves the built Vite output as static files in `NODE_ENV=production`, avoiding the need for a CDN or separate static hosting.
- **File-based settings**: The announcement banner is stored in `data/settings.json` (not in the DB) — fast, simple, and avoids migrations. Works on Render/Railway; resets on Vercel cold starts.
- **Vercel handler built separately**: `build.mjs` produces `dist/vercel/vercel-handler.mjs` alongside the main `dist/index.mjs` to avoid pino plugin file conflicts.

## Product

- **Home**: Cydia-style table view listing categories and featured apps
- **Categories**: Browse apps by category with iOS row UI
- **Search**: Live search across all apps
- **Sources / Changes / Installed**: Cydia-style tab pages
- **Admin** (`/admin/login`, password: `ADMIN_PASSWORD`): manage apps, categories, site announcement banner

## Gotchas

- `pnpm run codegen` must be run after any change to `openapi.yaml`; it rebuilds `lib/api-client-react` and `lib/api-zod`
- Run `pnpm run typecheck:libs` before `pnpm run typecheck` if workspace lib types are stale
- Tailwind v4: avoid `@apply` with CSS-variable-based utilities (`border-border`, `bg-background`, etc.) — use direct `hsl(var(--...))` CSS instead
- The `pnpm-workspace.yaml` overrides exclude all non-linux-x64 esbuild binaries — only linux-x64 is supported (fine for Render/Railway/Vercel which all use Linux)
- `SESSION_SECRET` is required at startup — the server throws if it is missing
- Admin sessions use the default MemoryStore in production (fine for single-process deployments; not suitable for multi-replica or Vercel)

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
