---
name: express-session TypeScript casting
description: Access custom session properties in TypeScript strict mode.
---

express-session's `Session & Partial<SessionData>` type doesn't have an index signature, so casting directly to `Record<string, unknown>` produces TS2352 ("neither type sufficiently overlaps with the other").

**Rule:** Use double cast: `(req.session as unknown as Record<string, unknown>).myProp`.

**Why:** The intermediate `unknown` cast satisfies the type checker by breaking the direct overlap check.

**How to apply:** Wherever custom properties (e.g. `isAdmin`) are read from or written to `req.session` in route handlers or middleware.
