/**
 * Vercel serverless entry point.
 *
 * Re-exports the Express app without calling app.listen() so Vercel's
 * Node.js runtime can wrap it as a serverless function.
 *
 * Note: Vercel functions are stateless — express-session's default MemoryStore
 * won't persist across invocations.  For production admin auth on Vercel,
 * set SESSION_STORE_URL to a Redis instance or use a Render/Railway deployment
 * instead (which runs a persistent Node.js process).
 */
export { default } from "./app";
