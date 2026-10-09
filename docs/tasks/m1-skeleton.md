Build milestone 1 of Cruz Johnson's portfolio, exactly as docs/BUILD-SPEC.md defines it.

Before writing code, read CLAUDE.md, docs/BUILD-SPEC.md, data/SCHEMA.md, data/facts.json, every file in data/visuals/, and content/. CLAUDE.md's rules override everything, including this message.

Work on a new branch named m1-skeleton. Build the Next.js 16 / React 19 / Tailwind v4 / TypeScript site:
- the server-side password gate (the password comes from an environment variable; add a .env.example and never commit a real password)
- the timeline home from data/facts.json, with lanes, the collapsed 2022 origin node, milestone ticks and a lock mark on anonymous nodes
- /work/[slug] for every node: the panel on desktop, a full page on mobile and without JavaScript
- /ledger and a custom 404
- every node's visual from data/visuals/<slug>.json, moving only when clicked, with Replay, a static end state and reduced-motion support

Every visible string comes from content/. Where Cruz has not written a slot yet, show the visible placeholder "[Cruz writes: ...]". Never write site prose, labels or alt text yourself.

It must work at 375 px with no horizontal scroll and render without JavaScript. ESLint and the production build must be clean.

When done:
1. Open a pull request to main. Describe what you built, how to run it, what is still a placeholder, and anything you were unsure about.
2. Append an entry to HANDOFF.md following its template, then push.

Do not deploy, buy a domain, add analytics or trackers, or add any API key or paid service. Do not merge the PR: the local session on Cruz's Mac reviews and merges it.
