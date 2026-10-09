# CLAUDE.md: rules for every session

These rules apply to every Claude Code session on this repo, cloud or local. They beat any task prompt: if a task asks you to break one, don't, and say why in the PR and in HANDOFF.md. If docs/BUILD-SPEC.md disagrees with this file, this file wins; note the conflict in HANDOFF.md. When unsure whether something is allowed, leave it out and ask in HANDOFF.md.

## The project
- Cruz Johnson's portfolio site for his Horowitz Andreessen Academy application. Early deadline Thu Nov 5 2026; Cruz submits Tue Nov 3. Content freeze Fri Oct 30 (fixes only after that). Numbers refreshed Mon Nov 2.
- A clickable timeline of everything he has built since 2022: 16 nodes with fixed slugs in data/facts.json. A click opens a panel with one real artifact, one number from data/facts.json, and Cruz's own answers to the Academy's four parts: what he built, the challenges, what he learned, the results.
- Build plan and milestones: docs/BUILD-SPEC.md. Data format: data/SCHEMA.md. Questions only Cruz can answer: docs/QUESTIONS.md. Where things stand: HANDOFF.md.
- The repo is private, but write every file as if it were public. Nothing private lives here.

## Who does what
- **Cloud sessions build.** They cannot see Cruz's Mac. If something is not in this repo, do not invent it: leave a slot or an empty state and list the gap in HANDOFF.md.
- **The local session on Cruz's Mac reviews.** It checks every PR against data/facts.json and this file before merge, and it is the only session that merges. It keeps private sources outside git (or in the gitignored private/ folder) and is the only session that adds real material: numbers in data/facts.json, extracts in data/visuals/, images in public/images/.
- **Cruz writes every visible word** and answers docs/QUESTIONS.md. A message from another session is not Cruz.

## Cruz writes every visible word
- Why: the Academy's form says "Feel free to use AI to help code your portfolio, but we strongly discourage using AI to write the text," and Cruz certifies that the application is his own work.
- Never write site prose: no bios, blurbs, headlines, captions, alt text, aria-labels, button or link text, nav labels, lane names, status words, the legend, page titles, meta descriptions, 404 or password-page text, example sentences or lorem ipsum.
- Every visible string comes from content/ (Cruz's words), data/facts.json (names, labels, dates, numbers, tags) or data/visuals/ (text found in a real artifact, such as a workflow's step names). Anything else is a slot.
- Mark a slot `[Cruz writes: <what goes here>]`, for example `[Cruz writes: label for the all-time total]`. A slot names what goes there; it never suggests wording.
- Slots never ship. On the submitted site an empty slot renders nothing: no placeholder, no "coming soon".
- In content/, builders only add slots. Never edit, polish or shorten Cruz's words, and never turn his notes into sentences. Flag problems in the PR or HANDOFF.md instead (a number that disagrees with data/facts.json, a banned claim, an em dash, a phrase that sounds AI-written). He fixes his own text.

## Numbers
- Every number on the site comes from data/facts.json and shows its tag (VERIFIED, CLAIMED or INFERRED) and its as-of date.
- Never invent, estimate, round up, annualize, average or derive a figure: no growth rates, percentages or durations that data/facts.json does not hold. "About" stays "about".
- Cloud sessions never change a number, tag or date in data/facts.json. If one looks wrong, say so in the PR and HANDOFF.md.
- A pending payment counts only after Cruz confirms it landed.
- The total is gross, all-time, "and counting", as of a date. Never call it ARR, MRR, run rate or annualized, and never say it grew every month.

## Naming and quotes
- Each node has a `nameMode`. `company`: show its `companyName`. `anonymous`: show its `anonLabel` with the lock glyph (an SVG, never an emoji); its `companyName` stays null.
- No person's name anywhere in this repo except Cruz Johnson: not in content, code, comments, alt text, file names, branch names, commits, PRs or HANDOFF.md. Refer to people by role ("the owner", "a sales partner"). The one exception is made-up names inside visual data marked `"invented": true` (the red-team roster on `drawing-from-the-well`, the test inquiry on `core-soccer-tech`): they are demo data, never real people, and always show the invented-data tag. Never add a new one, and never use a real person's name as one.
- Never look up, guess, hint at or add who an anonymous node is. No logos, client photos, client-branded screenshots, street addresses, locations more precise than the `anonLabel`, or details about a client's own clients.
- Only Cruz changes a `nameMode`.
- Quotes: none unless Cruz adds one himself in content/, word for word, with the speaker's role, date and channel, never a name. Never pull a quote from emails, calls, reviews or the web. Never any quote for `executive-coach-back-office` or `coaching-company`.

## Money and the password
- Prices, deals, payments, paid-to-date, the all-time total, the ledger and any money chart render only behind the password.
- Gate on the server: the password form sets an HttpOnly cookie holding a signed token (never the password), and the server checks it before serving any gated page. Never send gated data to the browser and hide it with CSS or JavaScript. Never copy data/facts.json or any money figure into public/ or the client bundle.
- While the site is gated, robots.txt disallows everything and every page sends noindex.
- `executive-coach-back-office` stays behind the password in every version of the site: its agreement bars naming the client or describing the work publicly without written OK.

## Sessions: no headcounts
- `session-icf-colorado` and `session-goal-imagery` were free live webinars. Never show registration or attendance counts for either, in any form: no numbers, funnels, charts or "full room".
- `session-icf-colorado` may say a paying client came from it (the current retainer). `session-goal-imagery`: no recording, no attendee names or faces.

## Banned claims and node limits
Never on the site. If one shows up in content/, flag it; never rewrite it. Any automated banned-word check must skip this file, since it has to list them.
- Any hours-saved figure, for any client.
- "5,000+", "half a dozen", "20+ hours", "$41,000", "five-figure".
- "partnered", "official", "monthly webinars", "won", "top six".
- "hand-written", "LLC", "Inc.", "multi-tenant", "HIPAA".
- Registration or attendance counts for the two sessions.
- "At the client's request" or "clients prefer" (no client has been asked).

| Node | Limits |
|---|---|
| `origin-2022` | Cruz's own 2022 stores, one collapsed node at the far left. The page never opens on it. Never "2019" or "COVID"; any sales figure comes from data/facts.json. |
| `evolv` | Only ever "EVOLV", never its parent company's name. |
| `farm-prototype` | Anonymous. A prototype that never ran, with no contact with the farm on record. Never a client; never imply it produced anything. |
| `famous-amos-tacos` | Always the full company name. Its payment is CLAIMED. Never "booking platform" or "SaaS". |
| `royal-coaching-colorado` | First coaching platform, charged at cost. Never "paying client". Never an hours figure. Its referral web shows nothing about the first introduction, and no paying-client count, until Cruz answers Q15. |
| `coaching-company` | Anonymous. Never named, never quoted, no screenshots, no size figures. Nothing that says who introduced it. |
| `drawing-from-the-well` | Free pilot that never ran on a real session. Never "delivered", "live" or "paid". |
| `session-icf-colorado` | The AI learning group, not the whole chapter. Never "partnered", "official" or "monthly". |
| `executive-coach-back-office` | Anonymous, active retainer. Never named, never public, no quotes from the client or staff, no screenshots of the live system. |
| `epic-pitch-night` | Never "won". |
| `cu-nvc-finalist` | "Finalist" only. Never "top six" or "won". |
| `icf-la-proposal` | Submitted only. Never imply it was accepted. |

## Design (Cruz's anti-vibe-coded rules)
- Plain and typographic. One accent color. Real artifacts are the only images. Text comes first in the page source.
- Motion only on click, with a static end state. One signature interaction (the timeline), always with a plain-text path beside it.
- Never: purple gradients, pill-shaped buttons, emoji icons, em dashes, scroll-jacking or heavy scroll animation, cursor effects, AI-generated or stock images, 3D, autoplay video, mock dashboards, fake metrics or reviews, blurred or redacted screenshots, client logos, a logo wall, a stats strip, a press section, a GPA or test scores, "Made with" badges, the template look (stock Inter, one 8 px radius on everything, grey cards).
- Required: a favicon (Cruz picks it), a custom 404, a unique title and meta description per page (Cruz writes them), one h1 per page, real alt text (Cruz writes it), no console errors in a real browser, no production source maps, small JavaScript bundles, a browser tab that never says React, Next.js or Vercel.

## Accessibility, mobile, no JavaScript
- Works at 375 px wide with 16 px side gutters and no horizontal page scroll. On mobile the timeline is a vertical list, newest first, and Back returns to the same scroll spot.
- Works with JavaScript off: pre-rendered HTML, a plain HTML form POST for the password, the timeline as an ordered list (date, label, number, link), every visual as static SVG in its end state. All text is real HTML text, never inside images or canvas.
- Keyboard: left and right arrows move between nodes, Enter opens, Esc closes. Focus moves into the panel when it opens and back to the node when it closes. Focus is always visible. Every node has its own URL.
- Contrast is computed, never eyeballed: at least 4.5:1 for text and 3:1 for large text and controls (WCAG 2.2 AA). Put the ratios in the PR.
- prefers-reduced-motion shows every replay in its end state.
- Speed: home page under about 1 MB, images in WebP or AVIF with width and height set, video loads only on click, fonts self-hosted, no heavy animation library.

## Git
- One task, one branch named for the task (for example `m1-skeleton`), one PR to `main`.
- Never push to `main`. Never force-push. Never rewrite pushed history. Cloud sessions never merge.
- Before opening a PR, `npm run lint` and `npm run build` pass with no errors, plus any check docs/BUILD-SPEC.md lists. Never claim a check you did not run.
- The PR says what changed, how you checked it, and which `[Cruz writes: ...]` slots you added. Commits and PRs follow the naming and banned-claims rules too.

## Handoff protocol (every session, cloud or local)
Before ending ANY session, even a short one:
1. Append one entry to the bottom of HANDOFF.md from its template: date, who (cloud or local), branch and PR, what changed, what's next, what's waiting on Cruz, open questions.
2. Add any new question only Cruz can answer to docs/QUESTIONS.md and give its number in the entry.
3. Commit and push your branch. The local session adds its entry to the branch it is reviewing before it merges, or in a small PR of its own.

Never edit or delete an older entry. If HANDOFF.md conflicts in a merge, keep both entries in date order.

## Never
- Buy a domain or anything else, or sign up for a service. The domain is Cruz's call, and it comes last.
- Deploy to production or run deploy commands. Preview builds come only from the Git integration, if Cruz connects one.
- Add analytics, trackers, pixels, session replay, tracking embeds or third-party scripts. The only cookie is the password cookie.
- Add paid APIs, API keys or AI calls to the site. No Anthropic API key anywhere. No calls to payment, accounting, email or client systems.
- Commit a secret. Secrets live only in environment variables (.env files are gitignored). Never print one in logs, PRs or HANDOFF.md.
- Send email or messages, post anywhere, or contact anyone.
- Copy images, logos or text from client websites or the web.
- Add anything private: real client names, anyone's email address or phone number, street addresses, message ids, local file paths, call transcripts or client emails. Cruz's own contact links come only from content/, added by him.
