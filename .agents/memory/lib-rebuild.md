---
name: Lib rebuild before leaf typecheck
description: Must rebuild composite libs before typechecking artifact packages.
---

Lib packages (`lib/db`, `lib/api-zod`, etc.) are composite TypeScript projects that emit declarations. Artifact packages import from them. If the lib `.d.ts` files are stale or missing, the artifact typecheck sees "Module has no exported member X" even though the source is correct.

**Rule:** Run `pnpm run typecheck:libs` (which runs `tsc --build`) before running `pnpm --filter @workspace/<artifact> run typecheck`.

**Why:** `tsc --noEmit` on a leaf package reads the lib's emitted `.d.ts` files, not its source. Stale/missing declarations cause false "no exported member" errors.

**How to apply:** Any time you add or rename exports in a lib, rebuild first. The root `pnpm run typecheck` does this automatically (it calls `typecheck:libs` then checks leaves).
