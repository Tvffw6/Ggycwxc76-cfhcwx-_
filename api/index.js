/**
 * Vercel serverless entry point.
 *
 * Vercel detects this file in the `api/` directory and wraps it as a
 * serverless function. The Express app handles every route:
 *   - /api/*  → REST API
 *   - /*      → built React frontend (static files + SPA fallback)
 *
 * IMPORTANT: Run `pnpm run build` before deploying so that
 * artifacts/api-server/dist/vercel/vercel-handler.mjs exists.
 *
 * NOTE: Vercel's serverless runtime is stateless — express-session's default
 * MemoryStore does not persist across function invocations. Admin sessions
 * will work within a single warm function instance but not across cold starts.
 * For reliable session persistence, deploy to Render or Railway instead
 * (persistent Node.js process), or connect a Redis session store.
 */
export { default } from "../artifacts/api-server/dist/vercel/vercel-handler.mjs";
