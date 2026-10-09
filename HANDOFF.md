# HANDOFF

The shared log between sessions. Cloud sessions build, the local session on Cruz's Mac reviews and merges, and Cruz writes every word on the site. This file is how the next session picks up with nothing lost, including the move back to the Mac when the cloud credit runs out on Nov 5.

## Protocol
Before ending ANY session, cloud or local, even a short one:
1. Copy the template to the bottom of the Log and fill every line. Write "none" rather than skipping a line.
2. Put new questions that only Cruz can answer in docs/QUESTIONS.md and give their numbers in your entry.
3. Commit and push your branch. The local session adds its entry to the branch it is reviewing before it merges, or in a small PR of its own.

Never edit or delete an older entry. If this file conflicts in a merge, keep both entries in date order. Entries follow CLAUDE.md like everything else: no person's name except Cruz Johnson, nothing private, no em dashes.

## Template

    ### YYYY-MM-DD (Mountain Time), cloud or local, branch `name`, PR #n or none
    - Changed:
    - Next:
    - Waiting on Cruz:
    - Open questions:

## Log

### 2026-10-08, local, starter kit (first commit), PR none
- Changed: starter kit written in one local pass: CLAUDE.md (the rules), HANDOFF.md (this log), README.md, .gitignore, docs/QUESTIONS.md (questions for Cruz), docs/BUILD-SPEC.md (what to build, by milestone), data/SCHEMA.md and data/facts.json (the 16 nodes with their numbers, tags and as-of dates), data/visuals/ (12 sanitized visual extracts and their README), and content/ (empty slots for Cruz's words). A numbers-and-consistency pass then re-checked every figure against the checked company list and made the files agree; SCHEMA.md's 12 data checks pass. No site code yet.
- Next: push this kit to the private GitHub repo. Then cloud session 1 builds the skeleton per docs/BUILD-SPEC.md milestone 1 on its own branch and opens a PR to main for the local session to review.
- Waiting on Cruz: his words in content/ (every visible word on the site is his), and 15 small questions in docs/QUESTIONS.md. Most urgent: Q5 (did the Oct 12 payment land) and Q4 (the Stripe export).
- Open questions: none for builders yet. Q1, Q2, Q6 and Q15 in docs/QUESTIONS.md shape the skeleton; build to their "Until answered" lines.

### 2026-10-08, local, starter kit (leak pass and push), PR none
- Changed: a leak pass scanned all 36 files and fixed every hit in place: 0 person names, 0 private business names, 0 emails, paths, keys or ids, 0 banned claims outside CLAUDE.md, 0 session headcounts, and all 13 JSON files parse. The invented test names in data/visuals are marked invented. The kit was then pushed to the private GitHub repo as the first commit on main.
- Next: cloud session 1 builds milestone 1 from docs/BUILD-SPEC.md on its own branch and opens a PR to main. The local session reviews it before anything merges.
- Waiting on Cruz: his words in content/, and the questions in docs/QUESTIONS.md (Q4, Q5 and Q15 first).
- Open questions: none new.

### 2026-10-09 (Mountain Time), cloud, branch `m1-skeleton`, PR #1
- Changed: milestone 1 built per docs/BUILD-SPEC.md and docs/tasks/m1-skeleton.md. Next.js 16.2.9, React 19.2.8, TypeScript strict, Tailwind v4, zod, Playwright, exact versions pinned. The password gate (proxy.ts, /enter, /enter/retry, /enter/verify; an HMAC token cookie, never the password; fails closed and logs only the missing variable's name). Home with the all-time total, the legend line slot, the timeline (lanes, sub-rows for overlaps, the compressed 2022 segment behind an axis break with the fold, milestone ticks with callouts, the lock on the three anonymous nodes, the key, roving tabindex), the tests chart and the plain list. /work/[slug] for the 12 nodes with pages, as a side panel through a parallel plus intercepting route and as full static pages. All 12 visuals render from data/visuals/ as inline SVG with static end states, Replay on click where the file defines motion, reduced-motion support, demo tags on invented parts, and vertical list fallbacks. /ledger with rows in facts order, a private row for the back office, the unattributed line, the total, and the money-by-month chart ending at the last running total with the check as its own April segment. Custom 404, robots.txt disallow-all, noindex headers, a stand-in favicon. Checks: check:data (passes), check:words, check:slots (report and release modes), check:bundle, check:contrast; 21 Playwright tests pass at 375 px, with JavaScript off, by keyboard and under reduced motion. 56 new empty slots added (45 in labels.md, 10 "Words next to the number", 1 "Caption for the version strip"). An adversarial review pass then fixed: a safe-next bypass via tab or newline (open redirect), /favicon.ico serving the 404 page outside the gate, an unreachable desktop nav, panel focus return on mobile, inert coverage behind the full-screen panel, a stale panel after soft navigation away from /work, heading order on full pages, small disclosure targets, and the release gate now counts every rendered working description (201 on pages), not only workingLabel fields.
- Next: the local session reviews PR #1 against data/facts.json and CLAUDE.md and merges. Then M2: Cruz's words render, release mode checked, accessibility and speed passes, hosting through the Git integration. Decisions for the local session, also in the PR: (1) the money chart renders byMonth amounts with the approx word and the chart-level as-of date but no per-month tags; CLAUDE.md wants a tag on every number, data/SCHEMA.md's render list holds no byMonth tags, docs/BUILD-SPEC.md says amount plus approx only; built to BUILD-SPEC, needs a ruling. (2) method.card words are used for both stripe-subscription and stripe-payment-link payments; right, or separate words? (3) shopify-payout has no method words slot; nothing renders it today (origin money is off), but Q10 could change that. (4) ledger.stripe-gross and ledger.check stay unrendered: SCHEMA.md does not list those figures. (5) The proof field (10) does not render: the data gives no display field for record types; quotes (9) render nothing. (6) Hover callouts on timeline bars are not Esc-dismissable; the content is repeated in the list and accessible names; for the M2 accessibility pass. (7) The e2e suite uses committed dummy gate values and the sandbox's Chromium path; on the Mac, set PLAYWRIGHT_CHROMIUM_PATH or let Playwright download its browser.
- Waiting on Cruz: every slot (281 empty, check:slots lists them by page); the 201 working strings on pages (he renames them through the local session); the working node labels (Q3, listed in the PR); the favicon pick; Q2 (flagship opens on executive-coach-back-office until answered); Q5 and Q4 stay the most urgent for the numbers. Note for when he answers Q6: while it is open, the ledger's monthly bars still let a reader work out the private row's amounts by subtraction, the same exposure Q6 already describes for the total.
- Open questions: none new in docs/QUESTIONS.md; the decisions above are for the local session, and the task brief's .env.example was left uncommitted on purpose (BUILD-SPEC section 7 keeps every .env* file out of git; the variable names are documented there).
