---
name: Admin auth query retry
description: useAdminMe must disable React Query retries to avoid spinner freeze on 401.
---

`useAdminMe` hits `/api/admin/me` which returns 401 when not logged in. `customFetch` throws an `ApiError` for non-2xx, which puts the query in error state. React Query retries failed queries 3 times by default, so `isLoading` stays true for several seconds — the login page shows a spinner and never renders the form.

**Rule:** Always pass `{ query: { retry: false } }` to `useAdminMe` in both `admin-login.tsx` and `admin-layout.tsx`.

**Why:** The 401 is an expected/normal response (user not logged in), not a transient network error. Retrying it wastes time and blocks the UI.

**How to apply:** `useAdminMe({ query: { retry: false } })` — applies to any auth-check hook that can intentionally return 4xx.
