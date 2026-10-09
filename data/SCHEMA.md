# data/facts.json, field by field

`data/facts.json` is the one source for the site's node list, names, dates, numbers and tags. It is data, not site text. This file explains every field in plain words. If this file and CLAUDE.md ever disagree, CLAUDE.md wins.

## Read this first

- **Cruz writes every visible word.** Most fields in facts.json are notes for builders and the checker, and they never render. "What may render" below lists the few that can. Everything else on a page is Cruz's text from content/, or a `[Cruz writes: ...]` slot.
- **`words` and `quotes` belong to Cruz.** They start empty. Claude never fills, drafts, edits, shortens or assembles them, not even from Cruz's dictation. Cruz's text lives in content/ (CLAUDE.md) and the site reads it from there. These fields only ever mirror it word for word, and only the local session copies it in.
- **Every figure has a tag and an as-of date.** Never round up. When a figure is marked approximate, the site must show that it is approximate (Cruz picks the word). Never show it as exact.
- **Only the local session on Cruz's Mac changes a number, tag, date or visibility setting here.** Cloud sessions read this file. If something looks wrong, say so in the PR and in HANDOFF.md. Only Cruz decides a `nameMode`.
- **Slugs are fixed.** Never rename, add or drop a node without Cruz.
- **Nothing private.** No person's name except Cruz Johnson. No email addresses, phone numbers, street addresses, message or payment ids, paths from Cruz's computer, keys, passwords or tokens. Nothing from a call transcript or a client's email beyond a dated event (for example "cancelled Jul 14"). Nothing about a client's own clients. No headcounts for the two sessions. The banned claims listed in CLAUDE.md apply to this file too.

## Tags

| Tag | Meaning |
|---|---|
| `VERIFIED` | A primary record backs it: a Stripe, Shopify or bank record, a signed agreement, the client's own email, code, a file or a log. |
| `CLAIMED` | Cruz said it, or it comes from his own report or notes. No primary record yet. |
| `INFERRED` | A reading of a pattern in primary records, such as a payout that fits a known price. |

A figure built from parts takes the tag of its least certain part. A figure Cruz states himself is `CLAIMED`, even when the records roughly agree. The same definitions sit in `tagDefinitions`.

## Dates, amounts and approximations

- Dates are `YYYY-MM-DD`, or `YYYY-MM` when only the month is known.
- `asOf` is the date a figure was true or last checked. Show each figure's own `asOf`. The top-level `asOf` is the date of the last full check: Oct 8 2026.
- `dateApprox: true` means the date is estimated. For the paper check even the month is a guess.
- `amountApprox` (on payments) and `approx` (everywhere else) set to `true` mean the amount is an estimate.
- Amounts are US dollars, written as plain numbers. Render them as given. If a layout has to shorten one, round down, never up.

## What may render on the site

Only these, and only where `visibility` allows:

| Field | Note |
|---|---|
| `owner` | Cruz's name, the home page's one h1. |
| `companyName` when `nameMode` is `company`; otherwise `anonLabel` with the lock glyph | Working labels from the planning notes. Cruz may replace them (docs/QUESTIONS.md Q3). |
| `start`, `end` | |
| `oneNumber.value` with its `tag` and `asOf` | The words beside the number are Cruz's, from content/. |
| `pricing.setup`, `pricing.monthly`, the amounts and percents in `pricing.extras`, `pricing.tag`, `pricing.asOf` | Behind the password. `pricing.asOf` is the as-of date every figure must show (CLAUDE.md). |
| each `totals.unattributed` entry's `date`, `amount`, `method` and `tag` | Behind the password: the ledger's unattributed line (docs/QUESTIONS.md settles it as a ledger line). Never attached to a node. |
| each payment's `date`, `amount`, `method` and `tag` | Behind the password. The words shown for each `method` value are Cruz's. |
| `ltvToDate.amount` with its `tag` and `asOf` | Behind the password. |
| `totals.allTimeGross` with `allTimeGrossTag` and `totals.asOf`; each `byMonth` entry's `grossIn` and `runningTotal` | Behind the password. |

Never render: `facts`, `guardrails`, `openQuestions`, `industry`, `related`, `status` (show Cruz's status words instead), `tagDefinitions`, lane `workingName` and `holds`, `totals.stripePayouts`, `byMonth[].items`, and every `label`, `basis`, `note` and `notes`.

## Top level

| Field | Type | Meaning |
|---|---|---|
| `schemaVersion` | number | 1. Raise it when a field changes meaning, and update this file in the same PR. |
| `schemaDoc` | string | The path of this file. |
| `asOf` | date | The date of the last full check of every figure. |
| `owner` | string | Cruz Johnson. |
| `currency` | string | `USD`. Every amount is in US dollars. |
| `tagDefinitions` | object | The three tags and what each means. |
| `totals` | object | Brightwood AI's money across all nodes. |
| `lanes` | array | The timeline's rows. |
| `nodes` | array | The 16 nodes, oldest first. |

## totals

Brightwood AI money only. The 2022 stores (`origin-2022`) are outside it. Gross means before card fees, tool costs and a sales partner's share.

| Field | Type | Meaning |
|---|---|---|
| `asOf` | date | The date the totals were last checked. |
| `allTimeGross` | number | The headline: all-time gross, "and counting". Today it is Cruz's figure, about $10,370, made of `stripeGrossClaimed` plus `checksOutsideStripe`. |
| `allTimeGrossApprox` | boolean | `true`: show it as approximate. |
| `allTimeGrossTag` | tag | `CLAIMED` today. It can become `VERIFIED` once the Stripe export and a record of the check back it. |
| `allTimeGrossBasis` | string | How the headline is made up. Builder note. |
| `stripeGrossClaimed` | figure | Cruz's reading of his Stripe dashboard: about $9,870, `CLAIMED`. |
| `stripeGrossRebuilt` | figure | The same gross rebuilt from records: every Stripe payment in the nodes plus the unattributed charge. $9,819, `INFERRED`. |
| `stripeNetVerified` | number | $9,514.42: what Stripe actually paid out in 17 payouts, Feb 2 to Sep 16 2026. `VERIFIED`, as the name says. |
| `stripeNetVerifiedBasis` | string | Where that figure comes from. |
| `checksOutsideStripe` | number | Money received outside Stripe: one $500 paper check. |
| `checksOutsideStripeTag`, `checksOutsideStripeBasis` | tag, string | `CLAIMED`, and why. |
| `gap` | figure | `stripeGrossClaimed` minus `stripeGrossRebuilt`: $51, open until the Stripe export (Q4). |
| `pending` | array | Money expected but not received. Never counted anywhere. Each entry: `slug`, `amount`, `expectedDate`, `dateApprox`, `method`, `tag`, `status`, `rule`. |
| `unattributed` | array | Money received with no known payer, shaped like a payment (below). It counts in the totals and appears in `byMonth` as `unattributed`. Never attach it to a company or a person. |
| `notSubtracted` | array | Costs the gross does not subtract: card fees, a sales partner's share, tool costs. Each entry: `item`, `amount`, `approx`, `tag`, `basis`. |
| `notCounted` | array | Money left out of the total on purpose, so nobody adds it back. Each entry: `item`, `amount`, `tag`, `basis`. |
| `stripePayouts` | array | The 17 payouts, for checks only. Each entry: `date`; `net` (`VERIFIED`); `attributedTo` (slugs, or `unattributed`); `attributionTag` (how sure the attribution is); `note`. Never render. |
| `byMonth` | array | Money in by month, Jan to Oct 2026, built from the payments. Each entry: `month`; `grossIn`; `approx`; `tags` (the tags of that month's money); `items` (`slug`, `amount`, `tag`, for checks only); `runningTotal` (the cumulative total); `runningTotalApprox`; `note`. |
| `openQuestions` | array | Records only Cruz can supply. Q numbers point to docs/QUESTIONS.md. |

A "figure" is `{ amount, approx, tag, basis }`.

**Why the chart ends below the headline.** The headline (`allTimeGross`, about $10,370) is Cruz's dashboard figure. The chart's last `runningTotal` ($10,319) is rebuilt from records. Never show the two as if they were one number. The Stripe export (Q4) settles the $51 between them.

**The monthly bars are lumpy.** April, May and August are the big months. Only the running total rises. Never say the money grew every month, and never annualize it.

## lanes

| Field | Type | Meaning |
|---|---|---|
| `id` | string | `milestone`, `paid`, `pilot`, `session` or `origin`. Nodes point to it with `lane`. |
| `order` | number | Suggested order, top to bottom. `milestone` is a thin row of ticks. `origin` is one collapsed segment at the far left of the axis, behind an axis break, not a full row. |
| `workingName` | string | A builder's name for the lane. Never renders: lane names on the site are Cruz's. |
| `holds` | string | What belongs in the lane. Builder note. |

## nodes

The 16 nodes, oldest `start` first. Where two start on the same day, keep the file order.

| Field | Type | Meaning |
|---|---|---|
| `slug` | string | The fixed id. Used in the URL (`/work/<slug>`), in file names and in links between nodes. |
| `lane` | string | One of the lane ids. |
| `tier` | string | `feature`: a deep page (`core-soccer-tech`, `royal-coaching-colorado`, `executive-coach-back-office`). `node`: a short node. `tick`: one line on the milestone row. |
| `nameMode` | string | The name switch. `company`: show `companyName`. `anonymous`: show `anonLabel` with the lock glyph. Only Cruz flips it. Never add a real name to an anonymous node; `executive-coach-back-office` and `coaching-company` stay anonymous for good. |
| `companyName` | string or null | The name shown in company mode, exactly as in the fixed node list. `null` for anonymous nodes. |
| `anonLabel` | string | The label shown in anonymous mode. Working wording from the planning notes (Q3). |
| `industry` | string | A plain description of the business. Builder note. |
| `start` | date | When the work began, or the day of the event. |
| `end` | date or null | When it ended. `null`: still active, or a one-day tick. Sessions have `end` equal to `start`. |
| `status` | string | `active`, `ended`, `prototype` (built, never ran for real), `event` (a session) or `milestone` (a tick). The status words on the site are Cruz's. |
| `countsInTotal` | boolean | `true`: this node's payments are part of the Brightwood AI total. `false` for `origin-2022` (before Brightwood) and for the ticks (no money). |
| `related` | array of slugs | Nodes this one led to or came from. Builder note: the site links them only where Cruz's text makes the link. |
| `facts` | array of strings | Short plain notes so a builder understands the project. Never render them and never turn them into site text. A figure inside carries its tag in brackets; its as-of date is the top-level `asOf` unless the note gives one. |
| `guardrails` | array of strings | What must never be shown or claimed for this node. The checker tests every PR against them. |
| `openQuestions` | array of strings | Records or decisions only Cruz can supply. Q numbers point to docs/QUESTIONS.md. |
| `pricing` | object | The deal as agreed (below). |
| `payments` | array | Each payment received (below). |
| `ltvToDate` | object or null | Paid to date (below). `null` for the ticks. |
| `oneNumber` | object or null | The node's one number (below). |
| `visual` | object | The real artifact for the panel (below). |
| `words` | object | Cruz's four parts (below). |
| `quotes` | array | Empty unless Cruz adds one (below). |
| `visibility` | object | Where each part may render (below). |

### pricing

| Field | Type | Meaning |
|---|---|---|
| `model` | string | `fixed` (a set price), `at-cost` (charged at cost, amount unknown), `free`, `retail` (Cruz's own stores) or `none` (no deal: the ticks and the farm prototype). |
| `setup` | number or null | One-time fee in dollars. `0` means no setup fee; `null` means there is no fixed amount. |
| `monthly` | number or null | Monthly fee in dollars, or `null`. |
| `extras` | array | Other terms, each `{ kind, percent, amount, per, note }`. `kind` is `revenue-share`, `per-install` or `pass-through` (taxes and processing fees passed on to the client). |
| `tag`, `asOf` | tag, date | How sure the price terms are, and when they were set. `null` when there is no deal. |
| `notes` | string or null | Builder note. |

### payments

Each payment is `{ date, dateApprox, amount, amountApprox, method, tag, basis }`.

- `amount` is what the client paid, before Stripe fees. The one exception is `origin-2022`: its three entries are Shopify payouts after refunds, the only per-payment record of those 2022 sales.
- `method` is one of `stripe-subscription`, `stripe-invoice`, `stripe-payment-link`, `paper-check` or `shopify-payout`. Cruz picks the words shown for each.
- `basis` says which record backs the payment. It names record types and dates, never ids.
- A node's payments always add up to its `ltvToDate.amount`.
- `coaching-company`: the split across its three payments is an estimate from the payouts. The three add up to Cruz's $3,200.

### ltvToDate

`{ amount, approx, tag, asOf, basis }`: what the client has paid in all, gross, as of `asOf`. A pending payment is never in it.

### oneNumber

`{ value, label, tag, asOf, note }`: one number for the node, with a record behind it.

- Never a price, never a headcount for a session, never an hours figure.
- `label` says what the value counts, for builders and the checker. It never renders: the words next to the number on the site are Cruz's.
- `note` is a builder note.
- `null` when no honest number exists: `founded`, `famous-amos-tacos` and `session-goal-imagery` today.

### visual

`{ kind, dataFile, notes }`: the real artifact shown in the panel.

- `kind` names the type, and always equals the `kind` inside the node's `dataFile`: `store-list`, `workflow-graph`, `phase-strip`, `stage-strip`, `funnel`, `page-map`, `schedule-dial`, `module-diagram`, `privacy-pipeline`, `session-outline`, `checkpoint-replay`, or `none` for the four ticks.
- `dataFile` is the sanitized extract for the visual, always `data/visuals/<slug>.json`, or `null` when there is no visual. data/visuals/README.md explains the shape of those files. Only the local session adds or changes them. If one is missing, show an empty state and say so in HANDOFF.md. Never make up the data.
- `notes` says what the visual shows and what it must never show. Builder note.
- Every visual comes from a real file, has a static end state without JavaScript, and respects reduced motion.

### words

`{ built, challenges, learned, results }`: the Academy's four parts in Cruz's own words. What he personally built, the technical or other challenges, what he learned, and the results or traction.

- `null` means Cruz has not written that part.
- Only Cruz writes them. The text lives in content/; these fields may mirror it word for word, copied in by the local session.
- A tick may use one part or none. An empty part renders nothing on the finished site.

### quotes

Always `[]` unless Cruz adds a quote himself, word for word, in content/ (CLAUDE.md). If one is mirrored here, its shape is `{ text, speakerRole, date, channel }`, never a name. Never a quote for `executive-coach-back-office` or `coaching-company`. Never pull a quote from emails, calls, reviews or the web.

### visibility

`{ node, number, money }`, each `public`, `password` or `off`.

- `node`: the node and all its non-money fields.
- `number`: `oneNumber`.
- `money`: `pricing`, `payments` and `ltvToDate`.
- `password` renders only behind the site password. `off` never renders. `public` renders to anyone; nothing uses it today (Q1). `executive-coach-back-office` never becomes public.
- Defaults today: everything `password`, except `origin-2022` (`number` and `money` off until Q10) and `executive-coach-back-office` (`money` off until Q6).
- Visibility changes what renders, never the totals. Every payment of a node with `countsInTotal` true stays in `allTimeGross`, `stripeGrossRebuilt` and `byMonth`.

## Checks after any change

Run these against facts.json. A small script in the repo can do it.

1. Exactly the 16 fixed slugs, each keeping the `lane`, `tier`, `nameMode`, `companyName`, `anonLabel`, `start` and `end` it has today unless Cruz changed them.
2. Nodes in `start` order, oldest first.
3. Each node's payments add up to its `ltvToDate.amount`. Ticks have no payments and a null `ltvToDate`.
4. The sum of `ltvToDate.amount` over nodes with `countsInTotal` true, plus `unattributed`, equals `stripeGrossRebuilt.amount` plus `checksOutsideStripe`. Today: 10,169 + 150 = 9,819 + 500 = 10,319.
5. `allTimeGross` equals `stripeGrossClaimed.amount` plus `checksOutsideStripe`. Today: 9,870 + 500 = 10,370.
6. `gap.amount` equals `stripeGrossClaimed.amount` minus `stripeGrossRebuilt.amount`. Today: 51.
7. In each `byMonth` entry, `items` are exactly that month's payments (from nodes with `countsInTotal` true, plus `unattributed`), `grossIn` is their sum, `tags` are their tags, and `runningTotal` is the cumulative sum. The last `runningTotal` equals the total in check 4.
8. `stripePayouts` has 17 entries whose `net` adds up to `stripeNetVerified` (9,514.42). The card fees line in `notSubtracted` equals `stripeGrossRebuilt.amount` minus `stripeNetVerified`.
9. Nothing in `pending` appears in any `payments`, `ltvToDate`, `byMonth` or `allTimeGross`.
10. Every `words` field is null or matches content/ exactly. Every `quotes` array is empty or matches content/ exactly.
11. Each `visual.kind` equals the `kind` inside its `dataFile`, and any number that appears in both places (for example the saved-version count on `core-soccer-tech`) is the same in both.
12. No person's name except Cruz Johnson, no banned claim from CLAUDE.md, no em dashes, no email addresses, no paths from Cruz's computer.

## Updating the money

### When the October payment lands (Q5)

Only after Cruz confirms it landed:

1. Move the entry from `totals.pending` into the `payments` of `executive-coach-back-office`, with its real date, method and tag.
2. Raise that node's `ltvToDate.amount` by 500 (to 3,500) and set its `asOf`.
3. Add 500 to `stripeGrossClaimed.amount`, `stripeGrossRebuilt.amount` and `allTimeGross`.
4. Add it to the `2026-10` entry of `byMonth` and carry the running total.
5. When its Stripe payout arrives, add the payout to `stripePayouts` and to `stripeNetVerified`, and recompute the card fees line.
6. Move every `asOf` that changed, then run the checks above.

### Before submission (Mon Nov 2)

Cruz downloads the Stripe all-time payments export on his Mac. It never enters the repo. The local session copies in only totals and per-node sums, re-tags as `VERIFIED` each charge the export confirms, settles the `gap`, adds any charge made since Sep 16, moves every `asOf`, and runs the checks. No calls to Stripe, PayPal or accounting systems, ever.

## What never goes in this file

- Any person's name except Cruz Johnson, and any real name for an anonymous node.
- Email addresses, phone numbers, street addresses, message or payment ids, paths from Cruz's computer, keys, passwords or tokens.
- Words from call transcripts or client emails, quotes Cruz did not add, and anything about a client's own clients.
- Sign-up or attendee numbers for the two sessions.
- Any hours figure for any client, and every banned claim in CLAUDE.md.
- Any number without a tag and an as-of date, and any number rounded up.
