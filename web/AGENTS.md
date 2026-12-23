<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project rules

- Use only colors from the default Tailwind CSS palette.
- Use only sizes from the default Tailwind CSS scale: no pixel values, no rem values and no arbitrary values.
- Keep the spacing inside an element smaller than or equal to the spacing around it.
- The site is SSR/SSG first: take this into account in every extension of its functionality.
- Render on the server by default, at build time where possible.
- Add `"use client"` only where it is really necessary: for state, effects, event handlers or browser APIs.
- Put `"use client"` on the smallest component that needs it, not on its parent.
- Prefer many small client components to one large one: do not merge components under one `"use client"`.
