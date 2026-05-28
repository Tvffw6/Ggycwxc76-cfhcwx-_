---
name: Tailwind v4 dark mode class
description: How to force dark mode in Tailwind v4 when @apply dark doesn't work.
---

In Tailwind v4, `dark` is a variant (not a utility class), so `@apply dark` inside a CSS `@layer base` block throws "Cannot apply unknown utility class `dark`".

**Rule:** Add `class="dark"` directly to the `<html>` element in `index.html`.

**Why:** Tailwind v4 changed the model — `dark:` is a variant selector, not something you can @apply. The old v3 pattern of forcing dark mode via CSS no longer works.

**How to apply:** In `index.html`, change `<html lang="en">` to `<html lang="en" class="dark">`. Remove any `html { @apply dark; }` from CSS files.
