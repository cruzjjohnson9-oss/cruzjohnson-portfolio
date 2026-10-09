# Build spec: the clickable timeline portfolio

For the builder: a Claude Code session working in this repo, usually in the cloud. Written Thu Oct 8 2026.

How this file fits with the others:
- CLAUDE.md holds the rules and wins over this file. If they disagree, follow CLAUDE.md and note the conflict in HANDOFF.md.
- data/SCHEMA.md explains every field of data/facts.json, including which fields may render. data/visuals/README.md explains the visual files. On anything about data, those two win over this file.
- content/ holds Cruz's words. docs/QUESTIONS.md holds open decisions: build to each question's "Until answered" line.
- This file says what to build, how it behaves, and when each milestone is done.

---

## 1. Goal

Cruz Johnson runs Brightwood AI, a one-person AI systems business in Colorado. This site is his portfolio for the Horowitz Andreessen Academy. The early deadline is Thu Nov 5 2026; he submits Tue Nov 3. The application form calls the portfolio "the most important part of your application."

What the form says, verbatim:
- "For each project, specifically and clearly describe what you personally built, technical or other challenges, what you learned, any results or traction, and anything else you want to share."
- "Feel free to use AI to help code your portfolio, but we strongly discourage using AI to write the text."
- A "Portfolio password" field: "(Only if the link is password protected.)"

The FAQ says the class is "chosen on proof of work: what they have built, shipped, or earned." Cruz certifies: "Everything in this application is my own work and is accurate to the best of my knowledge."

The four asks become four parts on every node that has a page:

| The Academy asks | Part (slot in content/nodes/<slug>.md) | Heading key in content/labels.md |
|---|---|---|
| what you personally built | What I built | panel.section.built |
| technical or other challenges | Challenges | panel.section.challenges |
| what you learned | What I learned | panel.section.learned |
| any results or traction | Results | panel.section.results |

What we are building: a clickable timeline of everything Cruz has built since 2022, oldest on the left, newest on the right. The timeline is the index. A click opens a panel with the proof: one real visual, one tagged number, the four parts in Cruz's words, and the deal. One password covers the whole site, so prices and money can sit on the panels without ever being public.

## 2. The field and the bar to beat

The Academy's home page links ten applicant portfolios. Each was read on Oct 8 2026, and the counts below come from that review (VERIFIED, as of Oct 8 2026).
- They are plain: first person, dated lists, a number beside a project, few images, short pages. 9 of 10 sit on a personal domain. 0 of 10 use a password.
- 1 of 10 shows money earned from customers, in one clause with no source.
- 1 of 10 answers all four asks, and only for one project.
- 0 of 10 has a clickable company-by-company timeline. The nearest are a dated list of roles and a dated index of companies.
- 0 of 10 shows a project that ended badly, with its numbers.
- 6 of 10 have a number that disagrees with another number for the same thing on their own sites.

The bar:
- A reviewer gets the first screen in about 20 seconds (a design target, not a fact).
- One number with a date next to every project.
- Real artifacts, never mockups. A record behind every claim.
- The builder's own plain voice.
- At most one signature interaction, with a plain-text path beside it.
- Hygiene: favicon, alt text, reduced motion, no console errors.

Where this site can lead: money earned, itemized and tagged; the four parts on every node instead of one; the slope from a 2022 store to a tested system on a retainer in 2026; endings shown with their numbers; one data folder, so every number agrees everywhere. The Academy's CEO said in a Sep 22 2026 interview: "Our goal is going to be looking at slope and not experience." That is why the axis runs oldest to newest.

What the site does not try: prestige, press, awards or scale. So: no logo wall, no stats strip, no press section, no GPA or test scores, no number rounded up. An inflated figure is the most expensive mistake this site can make.

## 3. Milestones and dates

| When | Milestone | Who |
|---|---|---|
| By Sun Oct 18, sooner is better | M1: the skeleton with real data and visuals (section 17) | builder |
| By Sun Oct 25 | M2: Cruz's words render, release mode checked, accessibility and speed passes, reachable behind the password on a preview URL (section 18) | builder; Cruz writes; the local session connects hosting |
| Fri Oct 30 | Content freeze: fixes only after this | everyone |
| Mon Nov 2 | Numbers refreshed in data/ | local session |
| Tue Nov 3 | Submitted | Cruz |

M1 may land as several PRs, one task per branch (CLAUDE.md). Work can move from cloud sessions back to Cruz's Mac at any time, so every PR and HANDOFF.md entry must let the next session continue with nothing lost.

## 4. What lives where

| Path | Holds | The builder |
|---|---|---|
| CLAUDE.md | the rules | reads |
| docs/BUILD-SPEC.md | this spec | reads |
| docs/QUESTIONS.md | open decisions with "Until answered" lines | reads; adds new questions at the end |
| HANDOFF.md | the session log | appends one entry per session |
| data/SCHEMA.md | every field of facts.json, what may render, the data checks | reads |
| data/facts.json | the 16 nodes, lanes, figures, pricing, payments, totals, tags, as-of dates, visibility | reads; never changes a number, tag, date or visibility |
| data/visuals/README.md and data/visuals/<slug>.json | the format and the sanitized data for the 12 visuals | reads |
| content/labels.md | every short label: nav, buttons, lane names, tags, deal labels, ledger lines, page titles and descriptions | adds empty slots only |
| content/home.md | the line under Cruz's name, the legend line, the four tick lines | adds empty slots only |
| content/nodes/<slug>.md | for each of the 12 nodes with a page: the four parts, the caption, the alt text | adds empty slots only |
| content/about.md | the optional About page | adds empty slots only |
| public/images/ | real artifacts the local session placed, metadata stripped | references only |
| app/, components/, lib/, scripts/, tests/, config files | the site | writes |

How the content files work (read them; this is a summary):
- Each file is Markdown. A `## ` heading is a slot key, exactly as written: dotted keys in labels.md (`home.total.label`, `lane.paid`, `common.approx`), plain headings elsewhere (`Legend line`, `Milestone: epic-pitch-night`, `What I built`, `Alt text`).
- A slot's value is the text under its heading, outside HTML comments. Comments are notes and questions for Cruz. They never render, and their text never goes into a marker.
- The `# ` title line and comment-only lines between sections are not slots.

Data and words load at build time, in server code. Nothing in data/ or content/ is fetched at runtime, and nothing from them is copied into public/.

## 5. The 16 nodes

The fixed list, in the order of data/facts.json (oldest first; same-day nodes keep the file order). Slugs never change.

| Slug | Lane | Tier | Shown as | nameMode | Dates | Page |
|---|---|---|---|---|---|---|
| origin-2022 | origin | node | First stores: Sock Stop, Sureal Designs, Index Wellness, Shot Clock Apparel | company | 2022-07 to 2023-02 | /work/origin-2022 |
| founded | milestone | tick | Brightwood AI founded | company | 2025-09 | /#founded |
| core-soccer-tech | paid | feature | Core Soccer Tech | company | 2025-12-09 to 2026-08 | /work/core-soccer-tech |
| evolv | paid | node | EVOLV | company | 2026-01-13 to 2026-05-28 | /work/evolv |
| farm-prototype | pilot | node | Prototype content system for a local farm | anonymous | 2026-03-12 to 2026-03-16 | /work/farm-prototype |
| epic-pitch-night | milestone | tick | EPIC Campus pitch night | company | 2026-03-16 | /#epic-pitch-night |
| recapture | paid | node | Recapture | company | 2026-03-16 to 2026-06-05 | /work/recapture |
| famous-amos-tacos | paid | node | Famous Amos Tacos | company | 2026-03-16 to 2026-04-22 | /work/famous-amos-tacos |
| royal-coaching-colorado | pilot | feature | Royal Coaching Colorado | company | 2026-04-01 to 2026-08-16 | /work/royal-coaching-colorado |
| cu-nvc-finalist | milestone | tick | CU Boulder New Venture Challenge, high school finalist | company | 2026-04-19 | /#cu-nvc-finalist |
| coaching-company | paid | node | A leadership coaching company with associate coaches | anonymous | 2026-05-04 to 2026-07-14 | /work/coaching-company |
| drawing-from-the-well | pilot | node | Drawing From the Well Coaching | company | 2026-06-09 to 2026-08-13 | /work/drawing-from-the-well |
| session-icf-colorado | session | node | ICF Colorado AI learning group | company | 2026-07-30 (one day) | /work/session-icf-colorado |
| executive-coach-back-office | paid | feature | Back office for an executive coach | anonymous | 2026-08-10, ongoing | /work/executive-coach-back-office |
| icf-la-proposal | milestone | tick | Proposal to the ICF Los Angeles accelerator | company | 2026-09-22 | /#icf-la-proposal |
| session-goal-imagery | session | node | Goal Imagery Coaching Academy alumni | company | 2026-09-30 (one day) | /work/session-goal-imagery |

Display rules:
- The name shown is `companyName` when `nameMode` is company, and `anonLabel` with the lock when it is anonymous. Both are working labels (Q3); they render until Cruz replaces them.
- `nameMode` is the per-node switch, and only Cruz changes it. Anonymous nodes keep `companyName` null. Fail the build if a node is in company mode with no `companyName`. When a node is anonymous, its visual file's `nameSwitch` block says which fields to hide.
- Never look up, guess or add who an anonymous node is, and never add any detail beyond its `anonLabel`.
- Dates come at day or month precision. Show each at its own precision and never invent a day. For drawing only, a month-only start means the first of that month and a month-only end the last day of it.
- `end` null means ongoing on a node and a single moment on a tick. Sessions start and end on the same day.
- The 12 nodes that are not ticks each get a page. A tick's URL is an anchor on the home page, pointing at its row in the plain list.
- `related` never renders (SCHEMA.md). Links between nodes appear only where Cruz's own text makes them. Draw no connection lines on the timeline.
- `visibility.node` off removes a node from the timeline, the list, the ledger and generateStaticParams. Its money still counts in the totals (SCHEMA.md).

## 6. Pages and routes

| Route | Rendering | Holds |
|---|---|---|
| /enter | static | the password form |
| /enter/retry | static | the same form, plus the wrong-password line |
| /enter/verify | route handler, POST only | checks the password, sets the cookie, redirects |
| / | static | Cruz's name, the line under it, the all-time total, the legend line, the timeline, the timeline key, the tests chart, the plain list |
| /work/[slug] | static: the 12 slugs that are not ticks, from generateStaticParams, dynamicParams false | one node as a full page; the same content opens as a panel from the timeline |
| /ledger | static | per-node deals, the unattributed line, the all-time total, money by month |
| /about | static, optional | content/about.md |
| /privacy | static, optional | content/labels.md privacy.heading and privacy.body |
| 404 (not-found) | static | notfound.heading, notfound.line, notfound.link |
| /robots.txt | static | disallows everything |
| favicon (app/icon.svg) | static file | Cruz picks it; M1 ships a plain stand-in |

Switches for the flagship slug, /about and /privacy live in lib/config.ts, because facts.json has no settings block. If SCHEMA.md adds one, move them there. Until Cruz decides, /about is on and /privacy is off.

Everything sits behind the password except /enter, /enter/retry, /enter/verify, the favicon files, /robots.txt and Next's own files under /_next/static/. Unknown paths: a visitor without the cookie goes to /enter, so the gate never reveals which paths exist; a signed-in visitor gets the 404 page.

No sitemap, structured data, share image or canonical tags while the site is gated: they would describe pages nobody outside can open. Revisit only if Q1 turns into option B.

## 7. The password gate

Next.js 16 renamed middleware to proxy. Checked Oct 8 2026 against an installed next 16.2.9:
- The file is `proxy.ts` at the project root (inside src/ if the app uses src/). It exports a function named `proxy`, or a default export, plus `export const config = { matcher: [...] }`. The config export is named `config`.
- Proxy always runs on the Node.js runtime. Route segment config such as `runtime` is not allowed in that file.
- `middleware.ts` still works but is deprecated. Do not use it.

The flow:
1. Every request passes through `proxy`. Use a broad matcher and decide in code. Allowed without the cookie, by exact path: /enter, /enter/retry, /enter/verify, /icon.svg, /favicon.ico, /robots.txt, and anything under /_next/static/. Everything else needs a valid cookie, including image paths and unknown paths.
2. No valid cookie: redirect (307) to `/enter?next=<path>`, with the original path and query URL-encoded.
3. /enter is a static page with a plain HTML form: `method="post"`, `action="/enter/verify"`, one password input with a real label, one submit button, and a hidden `next` input. A small client component fills `next` from the query string after load (if it uses useSearchParams, wrap it in Suspense so the page stays static). Without JavaScript, `next` stays empty.
4. /enter/verify (app/enter/verify/route.ts, POST only):
   - Read the form data. Compare the submitted password with `process.env.SITE_PASSWORD` in constant time: hash both with SHA-256, then use crypto.timingSafeEqual.
   - Wrong: wait a fixed 400 ms or so, then redirect (303) to /enter/retry.
   - Right: set the cookie, then redirect (303) to `next` if it is safe, else to /. Safe means: it starts with exactly one "/", is not under /enter, holds no backslash or scheme, and is under 300 characters.
5. The cookie holds a signed token, never the password: base64url of HMAC-SHA256, keyed with `GATE_SECRET`, over the string "v1:" followed by `SITE_PASSWORD`. Changing either variable signs everyone out. Attributes: HttpOnly, Secure in production, SameSite=Lax, Path=/, Max-Age of 30 days.
6. `proxy` recomputes the token and compares it in constant time. Proxy is the only place the gate is checked. Pages never read cookies() or headers(), so they stay static.
7. Fail closed. If either variable is missing, verify always fails and every gated path redirects to /enter. Log one server-side error naming the missing variable, never a value.

Rules:
- The two variables: `SITE_PASSWORD` (a long passphrase Cruz picks; it goes in the Academy form) and `GATE_SECRET` (32 or more random bytes). Never prefix either with NEXT_PUBLIC_. Read them only in proxy.ts and the verify handler. Never log them, print them in a PR, or put them in a file in git. .env* is gitignored, and that includes any .env.example, so this section is where their names are documented. Cruz or the local session sets them in Vercel for Preview and Production.
- There is no store for rate limits. The fixed delay and a long passphrase are the defense.
- /enter and /enter/retry show no node names, no numbers and no images: only their slots from labels.md (enter.heading, enter.line, enter.field, enter.button, enter.error, title.enter, meta.enter).
- Files in public/ are served at the site root and must stay behind the gate, so the matcher must not exclude them. Do not use Next's image optimizer, because its fetch of a gated image would hit the gate: set `images.unoptimized: true` and ship images already sized.
- Headers on every response, from next.config.ts: `X-Robots-Tag: noindex, nofollow, noarchive`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: same-origin`, `X-Frame-Options: DENY`. The root metadata also sets robots to noindex and nofollow. Set `poweredByHeader: false`.
- The client bundle never holds the password, the secret, data/ or any amount. check:bundle (section 16) proves it.

## 8. The home page and the timeline

Top to bottom, at 1024 px and wider:
1. Header: Cruz's name as the page's only h1, the line under it (content/home.md), and a nav. The name comes from facts.json `owner` (on SCHEMA.md's render list). The nav holds nav.ledger, nav.about (if on) and nav.contact (only once contact links exist). On phones the nav folds into a menu (nav.menu-open, nav.menu-close) built on a details element, so it works without JavaScript.
2. The all-time total (section 11), with home.total.label, its as-of date and home.total.link to /ledger.
3. The legend line (content/home.md) with the lock glyph. What the line must make clear: some names are withheld for privacy. It must not say any client asked for that.
4. The timeline, with the flagship panel open beside it (Q2).
5. The key under the timeline: legend.deep, legend.short, legend.tick, legend.bar and legend.lock, each beside its marker.
6. A small chart of tests per build (chart.tests.heading), from the visual files: automated test functions on royal-coaching-colorado, test functions on drawing-from-the-well, and test functions plus tests passed at the Oct 5 2026 deploy on executive-coach-back-office. Each figure keeps its tag and as-of date. Leave the chart out if any of those figures is missing or hidden.
7. The plain list of all 16 nodes under home.list.heading: the plain-text path beside the signature interaction.
8. Contact links (Q14: none until Cruz adds them in content/) and footer.line if Cruz wrote one.

The axis:
- Two segments. On the left, a compressed segment for Jul 2022 to Feb 2023 that holds only origin-2022, about a tenth of the axis width. Then an axis break: two short slanted SVG lines. Then a linear month scale from Sep 2025 to the end of the month of the top-level `asOf`.
- Month and year labels are formatted by code from dates. They are data, not prose.
- An ongoing bar runs to the as-of date and ends without an end cap, so it reads as still going.

The lanes:
- From facts.json `lanes`, by `order`: milestone (a thin row of ticks on top), paid, pilot, session. origin is not a full row: it is the compressed segment at the far left (SCHEMA.md).
- Lane names come only from labels.md (`lane.<id>`). A lane's `workingName` never renders.
- Bars that overlap in time stack into sub-rows inside their lane: take nodes in facts.json order and put each bar in the first sub-row that is free by its start. This is how several projects running at once in spring 2026 shows.

The nodes:
- Build the timeline in HTML and CSS. Each node with a page is a Next Link to /work/<slug>, placed absolutely by percentage inside its lane (left from the start date, width from the duration). Use SVG only for the axis, the break and the lock. Next's Link cannot render inside SVG, and HTML links keep focus, labels and soft navigation simple.
- Tier sets the size. Feature bars are the tallest, node bars are medium, a one-day session is a small square marker. Every hit area is at least 24 by 24 px, and 44 by 44 px on touch screens.
- A tick is a thin vertical line on the milestone row. It is a button: activating it shows a small callout with its date, its name, its number (if facts.json has one and its visibility allows) and Cruz's tick line from content/home.md. The same line is always in the plain list.
- origin-2022 shows as one folded bar for the four stores. A disclosure button beside it (timeline.expand, timeline.collapse, with aria-expanded) unfolds it in place into the four stores from origin-2022.json, by their dates, and folds it back. Its name still opens its panel.
- Anonymous nodes: the lock SVG before the name (aria-hidden), and lock.spoken in the link's accessible name.
- Each link's accessible name holds the name, the dates and the lane name.
- Labels sit inside or next to their bar. When a label does not fit, it appears in a small callout on hover and on focus. Nothing is hover-only: the callout repeats what the accessible name and the list already hold.
- Hover and focus change color and outline only. Nothing moves.

The default view:
- 1024 px and wider: the whole axis fits the timeline column, with no horizontal scrolling. The flagship panel is open on arrival in the right column. Q2 is open; until Cruz answers, the flagship is the newest feature node, executive-coach-back-office.
- 768 to 1023 px: the timeline uses the full width, with no panel on arrival. A click opens the panel as a full-width layer.
- Under 768 px: no timeline. The plain list is the view.
- The page never opens on origin-2022.

The plain list:
- An ordered list of all 16 nodes, newest first, under year headings. Each row: the date, the lock and the name (a link to the node's page; a tick's row carries its anchor id instead), the lane name, and the node's one number with its tag, its as-of date and Cruz's words for it ("Words next to the number"), where visibility allows. A tick's row adds Cruz's tick line, and that line is also the words beside its number.
- It is always in the HTML. It is the mobile view, the no-JavaScript view and the text path beside the timeline on desktop.
- Without JavaScript the graphical timeline is hidden and the list is the timeline (CLAUDE.md). Use a noscript style in the head, or a class the first script sets on the html element. Pick one and test it with JavaScript off.
- A tick's anchor (/#<slug>) highlights its row (CSS :target).

Keyboard:
- The timeline is one tab stop with a roving tabindex. Left and right arrows move focus between all 16 nodes in facts.json order; Home and End jump to the first and the last. Enter opens a node (native link) or a tick's callout. Esc closes the panel or the callout and returns focus to the node that opened it.

## 9. What one click opens: the panel

Mechanics:
- Use Next's documented modal pattern: a parallel route slot in the root layout, plus an intercepting route for /work/[slug] inside that slot. A click on the timeline is a soft navigation: the URL becomes /work/<slug>, the slot renders the panel, and the timeline stays mounted beside it. A direct load, a reload, a hard link or JavaScript off renders app/work/[slug]/page.tsx as a full page.
- Next 16 fails the build unless every parallel route slot has a default file (checked Oct 8 2026 against next 16.2.9). Give the intercepting segment generateStaticParams for the same 12 slugs and dynamicParams false. The full /work/<slug> pages must build as static either way; if the build marks the intercepted segment dynamic, note it in HANDOFF.md.
- 1024 px and wider: the panel takes the right 40 to 45 percent of the width and the timeline narrows beside it. CSS `:has()` can switch the grid when the slot holds a panel. The panel is a labeled complementary region, not a modal: the timeline stays usable.
- Under 1024 px: the panel covers the page as a full-screen layer, and the content behind it is inert. Back closes it. The list keeps its scroll position because it never unmounted.
- Closing: panel.close and Esc call router.back() when the panel came from a soft navigation, else go to /. Focus moves to the panel heading on open (tabindex -1) and back to the node on close. nav.back sits at the top of every full page and every panel (labels.md); on a panel it does what panel.close does.
- Left and right arrows inside the panel, when focus is not in a form field, step to the previous or next node with a page, using router.replace, so Back still closes the panel instead of stepping back through every node seen.
- On the full page, previous and next are plain anchor links, so a full page never opens a panel on top of itself.
- One panel at a time: when the slot holds a panel, the home page's flagship panel hides.

The fields, in this order:

| # | Field | What renders |
|---|---|---|
| 1 | Header | The name (company name, or anonymous label with the lock) as the panel heading; the dates, with common.to between them or common.now for an ongoing end; the lane name (`lane.<id>`); Cruz's status words (`status.<slug>`). |
| 2 | Visual | The node's visual (section 10), its data tags (visual.tag.real, visual.tag.demo), visual.replay where it has motion, the caption ("Caption for the visual" in the node file) and the alt text ("Alt text"). |
| 3 | The number | `oneNumber.value` with its tag and as-of date, and the approximate word if it is approximate, followed by Cruz's words for what it counts (the "Words next to the number" slot, section 12). `oneNumber.label` never renders. Hidden when `visibility.number` is off. |
| 4 | What I built | panel.section.built over the "What I built" slot. |
| 5 | Challenges | panel.section.challenges over the "Challenges" slot. |
| 6 | What I learned | panel.section.learned over the "What I learned" slot. |
| 7 | Results | panel.section.results over the "Results" slot. |
| 8 | The deal | deal.heading over the deal block (section 11). Not rendered when `visibility.money` is off (today: executive-coach-back-office, Q6, and origin-2022, Q10). |
| 9 | Their words | panel.quote over a quote, only if Cruz adds one himself in content/: verbatim, with the speaker's role, date and channel, never a name. Never for executive-coach-back-office or coaching-company. Not rendered in M1. |
| 10 | Proof | panel.proof over record types (record.payout, record.agreement, record.email, record.file, record.code) and links, only if the data gives a display field for them. As of Oct 8 2026 it gives none, so this field does not render in M1; say so in HANDOFF.md. Never render `basis`, `note`, `sources` or `facts` as proof. |
| 11 | Previous and next | panel.prev and panel.next, to the neighboring nodes with a page, in facts.json order. |

Word budget, as a guide for Cruz and never enforced: 200 to 450 words across the four parts on a feature node, 50 to 120 on other nodes, one line on a tick. The layout must hold 450 words cleanly. Test long text with fixtures under tests/fixtures/ that never ship.

## 10. The visuals

Rules for every visual (data/visuals/README.md has the full conventions):
- Read data/visuals/<slug>.json at build time on the server. Its `kind` decides how to draw it (SCHEMA.md: it always equals the node's `visual.kind`).
- Draw only what the file holds. Real structure only: steps, phases, stages, modules, dates and counts taken from real files and records. Nothing decorative and nothing invented, except the parts the file marks `"invented": true`.
- Text: a `name` is text found in a real artifact and renders exactly as given (so do `contentAsFound`, `sessionTitleAsFound`, and file, script, checkpoint and test names copied from real files). A `workingLabel` is a placeholder: previews show it styled like a slot marker, and check:slots --release fails while any is still on a page (Cruz renames them; the local session decides where his names live). Every other descriptive string in a visual file (`whatItWas`, `event`, `outcome`, `introducedType`, `result`, `format`, `cause`, `attack`, `caughtBy`, `change`, `changeFromJuly`, `whyCheckpoints`, `trigger`, `base`, `shows`, the queue notes and the like) is Claude's working description: treat it exactly like a `workingLabel`, or use a `visual.<slug>.<word>` slot instead. `builderNote`, `rules`, `basis`, `sources` and `decisionPending` never render.
- Words that describe a part or a figure inside a visual (captions, axis titles, legends, a status such as planned or stubbed, the words after a count) come from labels.md (`visual.<slug>.<word>`). Add any that are missing.
- `cruzSlots`: `caption` and `dialCaption` use the node file's "Caption for the visual"; `altText` uses its "Alt text"; core-soccer-tech's `versionStripCaption` gets a new slot, "Caption for the version strip", in content/nodes/core-soccer-tech.md. Every other `cruzSlots` field (`lesson`, `whyFree`, `whatBroke`, `onTheDay`, `outageInYourWords`, `nodeSummary`, `confirmSections`, `googleProfile`, `showSockStopFigures`, `otherSales`) is a question or a decision for Cruz. It never renders; he answers it in his four parts or through the local session.
- Numbers inside a visual are objects with a value, tag and as-of date. Render all three, plus common.approx where the number has `approx: true`. A figure or entry the file marks as not for the site (`showOnSite: false`, described in data/visuals/README.md) stays hidden. Where a number appears in both facts.json and a visual file, they match (SCHEMA.md check 11).
- The data tag: every visual shows visual.tag.real for its real structure, and visual.tag.demo beside every part marked invented.
- Render each visual as inline SVG from a server component, with real text elements. Each one also renders as a vertical HTML list from the same data. That list is the view under 768 px and the text alternative for screen readers.
- The server renders the end state. That is the static view, the no-JavaScript view and the reduced-motion view.
- Motion only on click. A client component adds visual.replay after hydration, so there is no dead button without JavaScript. Replay plays from the start to the end state in a few seconds and stays at the end state. No autoplay, no loops, no motion on scroll or hover.
- prefers-reduced-motion: Replay shows the end state at once, or the control is hidden.
- A visual never links to another node. Links between nodes appear only in Cruz's own text (SCHEMA.md).
- No chart, graph or animation library. React, SVG and CSS transitions are enough.
- A missing file, or an image a file names that public/images/ lacks: an empty frame in preview builds, nothing in the submitted build, and a line in HANDOFF.md.
- No images at all on farm-prototype, coaching-company or executive-coach-back-office. The loader rejects them.

Per node. The file decides the details; this table says what each visual is for.

| Node | kind | What it shows | Replay | Never |
|---|---|---|---|---|
| origin-2022 | store-list | The four stores in date order: what each was and its key dates. Sock Stop's figures and the tee price stay hidden: the file flags them as not for the site (Q10). | none | hidden figures; photos unless Cruz adds his own saved store pages |
| core-soccer-tech | workflow-graph | The final inquiry workflow: every working step at its saved canvas position, with its type and real name, every connection, the sticky note as found, and the paths the file defines (proposal, alternatives, follow-up, skip). Under it, the version strip: saved exports per day across the build window, with the file's markers. | The invented test inquiry walks its path to the proposal draft, step by step, with visual.tag.demo beside it. | customer data; the saved file names whenever the node is anonymous (`nameSwitch`) |
| evolv | phase-strip | Every phase of the cold-email pipeline, the later short run, the week-one send figures and the outcome figures, each with its tag, then the end date. | The phases light in order, then the figures appear. | any reply rate: the records disagree with each other |
| farm-prototype | stage-strip | The stages as built (script names as found), the counts, and the honest end state: never ran, posting stubbed, no video produced, no footage received. | The stages light in order and stop where the build stopped. | the farm's name or place; anything implying content was produced |
| recapture | funnel | The first-week funnel as of its snapshot date, the figures reported beside it, then the end (when it was decided, when it stopped). | The bars fill stage by stage. | wording that treats the first-week snapshot as final totals (final totals are not on record) |
| famous-amos-tacos | page-map | The website's sections and the business-profile steps, each with its status from the file (every section is planned until Cruz confirms what shipped), and a short timeline. | none | photos or screenshots unless the owner says yes; anything bigger than a small website and a profile setup |
| royal-coaching-colorado | schedule-dial | A 24-hour dial of the scheduler at its last commit, the schedule's change history, the outage strip with its counts and dates, the referral web (each introduction by type and outcome only, centered on this node; the first introduction shows nothing, not even its date, and the paying-client count stays hidden, until Q15), and the system counts. | The dial's hand sweeps once through the day, lighting each job as it fires. | dashboard screenshots; any time-saved figure; calling it a paying client; any link from the referral web to another node |
| coaching-company | module-diagram | Modules carried over from the first platform, modules new for this client, modules removed from the base, and the live bar from go-live to cancellation. | none | its name, quotes, screenshots, size figures |
| drawing-from-the-well | privacy-pipeline | The pipeline's steps and status chain, the gate's order and its honest limits, the counts (test functions, test files, commits, real sessions run), and the red-team cases on an invented roster. | Each case's invented input passes through and is caught at the gate, with visual.tag.demo beside it. | words that say it was delivered, went live or was paid |
| session-icf-colorado | session-outline | The date, the time, the session title as found, the outline, the playbook's page count, and the one allowed outcome: a paying client came from it. | none | any count of people, in any form |
| executive-coach-back-office | checkpoint-replay | The post-call job's checkpoint steps in code order, the queue's retry behavior, and the counts at the Oct 5 2026 deploy (tests passed, test functions, Python lines, commits). | An invented job dies at the step the file names and resumes at that same step, not at the start, with visual.tag.demo beside it. | the client's name, the live system, quotes, any money (`visibility.money` is off) |
| session-goal-imagery | session-outline | The date, the time, the session title as found, the outline of the deck prepared for it, and the on-the-day event as the file records it. | none | the recording, names or faces, any count of people |
| the four ticks | none | No visual. | none | none |

The referral web never points at another node. Its first introduction is held back until Cruz answers Q15: that entry shows nothing, not even its date, and the paying-client count stays hidden (the file flags both with `showOnSite: false` and leaves their details null). Keep the rest to the types and outcomes in the file, with no links and nothing more.

## 11. Money

All of this is behind the password, like the rest of the site. Render only the money fields SCHEMA.md lists under "What may render", and only where `visibility.money` allows. That list includes `pricing.asOf` (CLAUDE.md: every figure shows its as-of date) and the unattributed line (docs/QUESTIONS.md settles it as a ledger line). Amounts render as given; if a layout must shorten one, round down, never up. An approximate figure always carries common.approx.

The all-time total, on the home page:
- `totals.allTimeGross`, with common.approx (it is approximate), `allTimeGrossTag`, `totals.asOf`, home.total.label and home.total.link to /ledger.
- What the label must make clear (Cruz's words): the figure is gross, all-time, as of a date, and still counting.
- Never beside it: a rate, an average, a growth claim, a monthly figure, an annualized figure, a run rate.
- Never on /enter or /enter/retry, in page titles, meta descriptions or alt text, or anywhere outside the gate.

The deal block, on each panel (deal.heading):
- In this order: deal.setup (`pricing.setup`), deal.per-month (`pricing.monthly`), deal.extras (each of `pricing.extras` with its amount or percent and its kind's words), `pricing.tag` with `pricing.asOf` (CLAUDE.md: every figure shows its as-of date), deal.paid (`ltvToDate`, with its tag and as-of date), then deal.payments: each payment's date, amount, method words and tag, with common.approx where the date or amount is approximate.
- `pricing.model` never renders; Cruz's status words say free, at cost or paid. A field that is null renders nothing. A node with no price terms, no payments and nothing paid to date gets no deal block.
- deal.months stays unused: facts.json holds no months-paid figure, and code never counts one (CLAUDE.md: never derive a figure).
- Method words: stripe-invoice uses method.invoice and paper-check uses method.check. labels.md's method.card describes a card payment through Stripe, which fits stripe-subscription and stripe-payment-link; use it for both, and ask in HANDOFF.md whether that is right. shopify-payout needs a slot only if origin-2022's money is ever switched on.
- Extra kinds (revenue-share, per-install, pass-through) need words: add `extra.<kind>` slots in labels.md.
- royal-coaching-colorado is never called a paying client. Its block shows the inferred payment with its INFERRED tag.
- A pending payment (`totals.pending`) never renders and counts in no sum. It counts only after Cruz confirms it landed (Q5), when the local session updates facts.json.

/ledger, top to bottom:
1. ledger.heading (the h1), ledger.line, and `totals.asOf`.
2. One row per node with `countsInTotal` true that has payments, in facts.json order: the name (and lock), the lane name, deal.setup, deal.per-month, deal.extras, deal.paid with its tag and as-of date, and the payments (a details element per row is fine). ledger.col.client and ledger.col.tag head their columns; the other columns reuse the deal labels. A row never calls a pilot-lane node a client. A node whose `visibility.money` is off keeps its row, with Cruz's word for private (a new `ledger.private` slot) in place of every amount, and no figure.
3. The unattributed line: ledger.unattributed with that payment's date, amount, method words and tag (about $150 as of Oct 8 2026, INFERRED). It is shaped like a payment, and docs/QUESTIONS.md settles it as a ledger line. No node, and never a guess at who paid.
4. ledger.total: `totals.allTimeGross` with common.approx, its tag and `totals.asOf`.
5. ledger.not-subtracted: Cruz's note only. `notSubtracted` amounts are not in SCHEMA.md's list, so they do not render. `notCounted` never renders.
6. A new `ledger.difference` slot, near the total: Cruz's words on why the rows and the chart add up to less than the headline until the Stripe export (Q4). The difference itself never renders as a figure: `gap` is not in SCHEMA.md's list, and SCHEMA.md says never to show the two totals as if they were one number.
7. Money by month (chart.money.heading): one SVG bar per `byMonth` entry for its `grossIn` (chart.money.bars), and a line through each `runningTotal` (chart.money.line), Jan to Oct 2026. Use the values as given; never recompute them. The line ends at the last `runningTotal`, never at the headline. Label each bar with its own amount, with common.approx where `approx` is true. No axis tick numbers, since every number on the site must come from the data. `byMonth[].items` and `note` never render.
8. The paper check: facts.json places it in April by assumption. Mark it inside April's bar as its own segment, using the famous-amos-tacos payment's amount and CLAIMED tag, with chart.money.check beside it.
9. Under the chart, a table with the same months, `grossIn` and `runningTotal`, in a details element, for screen readers and readers without JavaScript.

Lines labels.md has slots for that SCHEMA.md does not list as renderable, ledger.stripe-gross and ledger.check: leave them out, and say so in HANDOFF.md so the local session decides. The check already shows as the famous-amos-tacos payment.

A note for Q6: while Q6 is open, the monthly bars still let a reader work out the private row's amounts by subtraction, the same exposure Q6 already describes for the total. Put this in HANDOFF.md at M1 so Cruz sees it when he answers.

Money on file as of Oct 8 2026. This is orientation only: facts.json is the source, and tests read facts.json, never this table.

| Line | Figure | Tag |
|---|---|---|
| All-time total (`allTimeGross`) | about $10,370 | CLAIMED (Cruz's figure) |
| Stripe gross, Cruz's dashboard | about $9,870 | CLAIMED |
| Stripe gross, rebuilt from records | about $9,819 | INFERRED |
| Stripe net | $9,514.42 in 17 payouts, Feb 2 to Sep 16 2026 | VERIFIED |
| Paper check, famous-amos-tacos | $500, month unknown | CLAIMED |
| executive-coach-back-office, paid to date | $3,000 (its money is off while Q6 is open) | VERIFIED |
| Its next retainer payment, due about Oct 12 | $500 | pending: counts only after Cruz confirms it landed (Q5) |
| coaching-company | $3,200 | CLAIMED (Cruz confirmed it); the records show $3,000 base plus about $200, INFERRED |
| recapture | $1,889 | CLAIMED overall: $1,500 setup VERIFIED, the $389 first month CLAIMED |
| evolv | $1,000 | VERIFIED |
| royal-coaching-colorado | about $300 | INFERRED; $0 VERIFIED (Q8) |
| core-soccer-tech | about $280 | INFERRED: the first $35 VERIFIED, seven more INFERRED (Q9) |
| Unattributed, inside the Apr 6 2026 payout | about $150 | INFERRED |
| Last running total in `byMonth` | about $10,319 | below the headline by the `gap`, about $51 (INFERRED), which never renders |

## 12. Words and slots

Cruz's words are everything visible that is not a name, date, number or tag from data/, and not a `name` found in a real artifact in data/visuals/. That covers headings, nav, buttons, link text, lane names, status words, the legend line and the key, the lock's spoken text, the four parts, captions, alt text, page titles, meta descriptions, the skip link (nav.skip), the password pages, the 404 page, the About and privacy pages, and the small words around figures: common.approx, common.asof, common.to and common.now. Never put an en or em dash between two dates. Intl's formatRange inserts one, so do not use it: render the start, common.to, then the end.

For any visible string, the order is: Cruz's words in content/, then a name or tag from data/, then a slot marker. Tags fall back to their data value (VERIFIED, CLAIMED, INFERRED) when tag.verified, tag.claimed or tag.inferred is empty, since CLAUDE.md lists tags among the data that may render.

How slots behave:
- A slot is empty when its heading is missing or has no text outside comments.
- Preview builds show a marker in place: `[Cruz writes: <file>: <key>]`, for example `[Cruz writes: labels: home.total.label]` or `[Cruz writes: core-soccer-tech: What I built]`. It names the slot and never suggests wording (CLAUDE.md). Style it so nobody mistakes it for copy: monospace, dashed outline.
- The submitted build renders nothing for an empty slot (CLAUDE.md: slots never ship). The switch is server-side: hide when `VERCEL_ENV` is production or when `SLOTS=hide` is set; show otherwise.
- `npm run check:slots` lists every empty slot and every `workingLabel` still on a page, by page. With `--release`, it fails if any required slot is empty or any workingLabel remains. Required: every slot a rendered page uses, except the line under Cruz's name, captions, footer.line, the tick lines, the About parts and the contact labels. Slots for pages that are switched off are not required.
- Render Cruz's text as plain paragraphs, plus links or emphasis only if he writes them in Markdown. Never render raw HTML from content/.
- Never change his text: not a typo, not a dash, not a number. If a number in his text disagrees with data/, or a line uses a banned claim or reads as AI-written, flag it in the PR and HANDOFF.md. He fixes it.

Slots to add in M1, in the same format, empty, each listed in the PR:
- "Words next to the number" in each node file whose node has a `oneNumber` (SCHEMA.md: the words beside the number are Cruz's). For a tick, its tick line in content/home.md sits beside its number.
- "Caption for the version strip" in content/nodes/core-soccer-tech.md.
- In content/labels.md: `ledger.private`, `ledger.difference`, `extra.revenue-share`, `extra.per-install`, `extra.pass-through`, any `visual.<slug>.<word>` a visual needs, and title and meta slots for any page added.

## 13. Mobile, no JavaScript, keyboard, motion, accessibility, speed

Mobile, 375 px:
- 16 px side gutters. No horizontal page scroll on any page at 375 px, and none at 320 px either (WCAG reflow).
- Home is the list, newest first. A tap opens the node (as a layer on soft navigation, as a full page otherwise). Back returns to the same scroll spot.
- Visuals switch to their vertical lists. Ledger rows become stacked blocks (the name on top, then label and value pairs), never a table that scrolls sideways. The chart scales to the width.

Without JavaScript:
- Every page is pre-rendered HTML that reads fully with JavaScript off. In the build's route table every route is static or SSG, except /enter/verify and the proxy.
- The password form is a plain POST and signs in.
- Home: the list is the timeline. Node links go to full pages. Visuals show their end state. No control is dead.

Keyboard: as in sections 8 and 9, plus the skip link to the main content, a visible focus ring on everything focusable (with computed contrast), and a tab order that matches the visual order.

Motion: only after a click or a key press, and only two kinds: a visual's replay, and at most a short fade (150 ms or less) when a panel opens. Nothing moves on load, on scroll or on hover. Under reduced motion, nothing moves at all.

Accessibility, WCAG 2.2 AA:
- lang="en"; one h1 per page; headings in order; landmarks for header, nav, main, the panel (complementary) and footer.
- Contrast computed from the CSS tokens: at least 4.5:1 for text, and 3:1 for large text, controls, focus rings and chart marks. Put the ratios in the PR (CLAUDE.md).
- Tags and data kinds are words, never color alone.
- The password field has a real label. On /enter/retry, enter.error is tied to the field with aria-describedby.
- Targets at least 24 by 24 px.

Speed:
- The home page under about 1 MB on first load, everything included.
- No prefetch on the timeline links (prefetch={false}). A panel loads on click.
- Fonts self-hosted through next/font: at most two families and four files.
- Images in WebP or AVIF, sized ahead of time, with width and height set, lazy below the fold. Video loads only on click (none in M1).
- No source maps in production. That is the default; never turn on productionBrowserSourceMaps.

## 14. Design

- Plain and typographic. One accent color, used for interactive state, the lock and the replay highlight. Neutral text on a light background. One color scheme is enough; a dark one, if ever added, gets its own contrast table.
- A typeface with character, self-hosted. Not Inter, and not the Geist fonts that create-next-app installs. If next/font/google cannot reach the network in the sandbox, use next/font/local with OFL-licensed font files committed together with their license file.
- Tabular figures (font-variant-numeric: tabular-nums) for money, counts and dates.
- Square corners or a 2 px radius. Thin rules and whitespace for structure. Borders, not shadows. Body text 65 to 75 characters wide.
- Icons: only the few small SVGs this site needs (lock, close, previous, next, replay, menu), drawn for it. No icon fonts, no emoji.
- Never, from Cruz's rules and CLAUDE.md: purple or other decorative gradients, pill-shaped buttons, emoji icons, AI-generated or stock images, glassmorphism (frosted, translucent or blurred panels), 3D, mock dashboards, carousels, cursor effects, scroll-jacking, parallax, a stats strip, a logo wall, a "Made with" badge, and the template look: stock Inter, the same 8 px radius on everything, grey cards in a grid, a hero above three feature cards.
- Remove everything create-next-app ships: the sample page, its SVGs in public/, its favicon and its font setup. The browser tab never says React, Next.js or Vercel.
- Favicon: Cruz picks it. M1 ships a plain one-color geometric SVG stand-in with no letters, and lists it in HANDOFF.md.

## 15. Tech

- Next.js 16, App Router, with Turbopack (the default for dev and build). React 19.2. TypeScript in strict mode. Tailwind CSS v4, CSS-first: theme tokens live in app/globals.css with the PostCSS plugin, and there is no tailwind.config.js. ESLint. zod for data validation. Playwright, Chromium only, for end-to-end checks.
- Pin exact versions and commit package-lock.json. Node 20.9 or newer (Next 16's minimum); set engines in package.json.
- Next 16 has no `next lint` command, and `next build` no longer lints. Lint with the ESLint CLI and a flat config (eslint.config.mjs) built on eslint-config-next.
- No CMS. No database. No API calls at runtime, no analytics, no third-party requests at runtime (fonts included). The site never calls payment, accounting, AI or client systems.
- Data and content load only in server code. lib/facts.ts, lib/visuals.ts and lib/content.ts start with `import "server-only"`, so importing them into a client component fails the build. The loaders drop every field that never renders (SCHEMA.md's list, plus `builderNote`, `rules`, `basis`, `sources` in visual files) and every field whose visibility is off, before any component sees the data. Client components receive only the props they need.
- `params` is a Promise in pages, layouts and generateMetadata. Await it.
- Format dates on the server, in UTC, from calendar dates, so no date shifts by a day and nothing mismatches on hydration. Times inside visual files are Mountain Time unless the file says otherwise.
- Hosting later: Vercel Hobby, connected by Cruz or the local session through the Git integration. Cloud sessions never deploy or run deploy commands (CLAUDE.md). No domain until Cruz says so.

A suggested layout; adapt it as needed:

```
proxy.ts                    the gate
next.config.ts              headers, images.unoptimized, poweredByHeader false
eslint.config.mjs
app/layout.tsx              html lang, fonts, skip link, header; renders the panel slot
app/page.tsx                home
app/work/[slug]/page.tsx    one node as a full page
                            (plus the parallel slot and its intercepting route, each with a default file)
app/ledger/page.tsx
app/about/page.tsx
app/privacy/page.tsx
app/enter/page.tsx
app/enter/retry/page.tsx
app/enter/verify/route.ts
app/not-found.tsx
app/robots.ts
app/icon.svg
lib/                        facts.ts, visuals.ts, content.ts, slots.ts, money.ts, dates.ts, gate.ts, config.ts
components/                 Timeline, NodeList, Panel, DealBlock, Figure, Tag, Lock, Slot, visuals/
scripts/                    check-data, check-words, check-slots, check-bundle, check-contrast
tests/e2e/                  Playwright specs
```

## 16. Checks

Every PR runs these and pastes their output (CLAUDE.md: never claim a check you did not run).

- `npm run lint`: `eslint .` with eslint-config-next, plus two rules for the words rule:
  - `react/jsx-no-literals`, configured so text typed into JSX fails while class names still pass. Check its options against the installed eslint-plugin-react.
  - `no-restricted-syntax` against string literals in the `alt`, `title`, `aria-label`, `aria-description` and `placeholder` attributes.
- `npm run typecheck`: `tsc --noEmit`.
- `npm run build`: `next build`. Paste the route table.
- `npm run check`, which runs:
  - check:data: the twelve checks in SCHEMA.md ("Checks after any change"), written as zod schemas plus a script; plus the nameMode rule and no image entries on the three anonymous nodes. They passed on the data when this spec was written (Oct 8 2026). If one fails later, report it; never edit data to make it pass.
  - check:words: no em or en dash in code, data or content; no banned claim from CLAUDE.md's "Banned claims" list in content/, data/, app/, components/ or lib/. Read the list from CLAUDE.md, so there is one copy, and skip CLAUDE.md itself. Hits in content/ are flags for Cruz, never fixes.
  - check:slots: the slot and workingLabel report (section 12).
  - check:bundle: after a build, search .next/static for the values of SITE_PASSWORD and GATE_SECRET (when set), every dollar amount from facts.json as the site prints it, every anonLabel, and every content/ value longer than 20 characters. Then check that no field whose visibility is off appears in the HTML of the page or row it belongs to. Any hit fails.
  - check:contrast: computes the WCAG ratio for every text and background token pair, the focus ring and the chart marks, and prints a table for the PR.
- `npm run test:e2e`, Playwright with Chromium:
  - The gate: without the cookie, /, /work/core-soccer-tech, /ledger, /about, an image path and an unknown path all redirect to /enter. A wrong password lands on /enter/retry. The right one sets an HttpOnly, SameSite=Lax cookie and returns to the deep link. The home page then loads.
  - Every page at 375 px: the page is no wider than the viewport.
  - JavaScript off: every page renders its content, the list shows, and the password form signs in.
  - Keyboard: arrows move between nodes; Enter opens the panel; focus lands on its heading; Esc closes it and focus returns to the node.
  - Reduced motion: after Replay, no animation is running.
  - No console errors and no failed requests on any page.
  - The home page transfers under about 1 MB.
  - If the sandbox cannot install the browser, say so in HANDOFF.md, and the local session runs these.
- The private names check is not in this repo. Its list stays on Cruz's Mac, and the local session runs it before every merge.

## 17. Definition of done: M1, the skeleton

M1 is done when its PRs show all of this, with evidence:
1. Scaffold: Next.js 16, React 19, TypeScript strict, Tailwind v4, the ESLint flat config, every create-next-app leftover removed.
2. Gate: proxy.ts, /enter, /enter/retry and /enter/verify work as in section 7, with JavaScript on and off. It fails closed without its two variables. Neither value appears in .next/static or in any HTML.
3. Data: facts.json and all 12 visual files load and pass check:data. All 16 nodes appear on the timeline and in the list; the 12 that are not ticks each have a /work/<slug> page, and each tick has its anchor.
4. Timeline: lanes from facts.json; oldest to newest; the compressed 2022 segment with its axis break and the origin node's fold control; milestone ticks with their callouts; sub-rows for overlaps; the lock on the three anonymous nodes; the legend line and the key.
5. Panel: the field order of section 9, as a side panel from the timeline and as a full page on direct load. Keyboard and focus behave as specified. The flagship opens on arrival at 1024 px and wider.
6. Visuals: all 12 render from their files, with a static end state, Replay on click where there is motion, the end state under reduced motion, the data tags shown, and the vertical list under 768 px. The tests chart renders on the home page.
7. Money: the home total with its tag and as-of date; deal blocks per section 11; /ledger with its rows, the unattributed line, the total and the chart ending at the last running total; visibility honored for executive-coach-back-office and origin-2022; nothing from `totals.pending` anywhere.
8. Words: no visible string typed into code (lint passes); every empty slot shows its marker in previews; the PR lists every slot it added, every workingLabel on a page, and every working node label that renders (Q3).
9. Mobile and no JavaScript: the Playwright checks pass at 375 px and with JavaScript off, and the PR carries screenshots at 375 px and 1280 px.
10. Clean: lint, typecheck, build and check pass with no errors. No console errors. Every content route is static in the build's route table.
11. HANDOFF.md has the session entry: what was built, the count of empty slots and workingLabels, any data mismatch found, anything blocked, the Q6 chart note, the method.card question, and the ledger lines left out pending SCHEMA.md.

## 18. M2 and after (not now)

- M2, by Sun Oct 25: Cruz's words render; flags on his text go in the PR and HANDOFF.md, never edits; release mode is checked (`check:slots --release` passes, or lists exactly what is left); the contrast, keyboard, reduced-motion and speed passes, with evidence; the favicon Cruz picked; the site reachable behind the password on the Vercel URL that Cruz or the local session connects; one person (not an AI) clicks through it on a phone and a laptop and says where they got lost.
- Also for M2: a script that prints every figure that renders, with its tag and as-of date, grouped by node, so Cruz can type the same numbers into the Academy form and the site and the form agree.
- Later, and only if Cruz decides: a domain; option B of Q1 (some public pages, money still behind the password; the visibility flags make it a switch); quotes he adds; images he adds; a share image; jobs on the About page (Q13); contact links (Q14).

## 19. Pitfalls

- The gate file is proxy.ts, its function is `proxy`, and its config export is `config`. Not middleware.ts.
- There is no `next lint`. Run ESLint directly.
- Every parallel route slot needs a default file, or Next 16 fails the build.
- Reading cookies() or headers() in a page makes it dynamic. The gate lives only in proxy.ts.
- A client component that imports data/ or content/ copies it into a public bundle. `server-only` blocks that; check:bundle confirms it.
- Rendering a field outside SCHEMA.md's "What may render" list breaks the data rules even when the field looks harmless (`label`, `note`, `basis`, `related`, `status`, `workingName`, `byMonth[].items`, `gap`).
- The chart and the headline are different figures. Never extend the line to the headline, and never print the difference.
- Next's image optimizer fetches images without the visitor's cookie and hits the gate. Keep `images.unoptimized: true`.
- Files in public/ must stay behind the gate. Do not copy the usual matcher examples that exclude them.
- Next's Link does not work inside SVG. Keep the timeline in HTML and CSS.
- useSearchParams on a static page needs a Suspense boundary.
- Intercepted routes apply to every soft navigation, including one that starts on a full page. Use plain anchors for previous and next on full pages.
- Format dates in UTC on the server. A calendar date read in local time can move back a day.
- Intl's formatRange puts an en dash between dates. Do not use it.
