# Visual data

Sanitized data for the visual on each timeline node's panel. One JSON file per node that has a panel: 12 files. The four milestone ticks (`founded`, `epic-pitch-night`, `cu-nvc-finalist`, `icf-la-proposal`) have no visual and no file here.

Extracted Thu Oct 8, 2026 from Cruz's records on his Mac. Only structure and counts were read. The extraction ran on the Mac and is not part of this repo, so a cloud session treats these files as fixed inputs. To refresh a number, ask for a re-run on the Mac.

## File shape

Every file has the same six top-level keys:

| Key | Meaning |
|---|---|
| `slug` | The node's fixed slug from the node list. |
| `kind` | Which visual the data feeds (see the table below). |
| `tag` | `real-structure` (built from real files) or `invented-demo`. All 12 files are `real-structure`. The made-up parts inside them carry `"invented": true`. |
| `asOf` | The extraction date, `2026-10-08`. |
| `data` | The visual's data. |
| `sources` | Short descriptions of where the data came from. No paths, no ids. |

## Conventions inside `data`

- **Numbers** are objects: `{ value, tag, asOf, basis }`. Tags:
  - `VERIFIED`: a primary record (code, a file, a log, a payment record, the client's own email).
  - `CLAIMED`: Cruz said it, or it is Cruz's own report to a client.
  - `INFERRED`: a reading of a pattern in the records.
- **Structural data** (canvas positions, per-day counts, step lists) carries one `tag` and `asOf` on its container instead of on every item.
- **`name`**: a real name found in the artifact, such as a step name in the workflow file or a checkpoint name in code. Fine to render as part of the artifact. The same goes for other text marked as found (`contentAsFound`, `sessionTitleAsFound`) and for file, script, checkpoint and test names copied from real files.
- **`workingLabel`**: a plain placeholder label so the structure reads. Cruz renames these before anything ships.
- **Every other descriptive string** (for example `whatItWas`, `event`, `outcome`, `introducedType`, `result`, `format`, `cause`, `attack`, `caughtBy`, `change`, `changeFromJuly`, `whyCheckpoints`, `trigger`, `base`, `shows` and the queue notes) is a working description written by Claude so the data reads. It never renders as written: treat it exactly like a `workingLabel`, or show Cruz's word from a `visual.<slug>.<word>` slot in content/labels.md instead.
- **`builderNote`**: an explanation for whoever builds the visual. Never rendered.
- **`rules`**: what the visual must never show.
- **`cruzSlots`**: empty fields (`"value": null`) with a question for Cruz. Captions, alt text and every other visible sentence come from him. Claude never fills them.
- **`"invented": true`**: made-up demo content (the test inquiry, the replays, the red-team roster). Show the "invented demo data" tag next to it.
- **`approx: true`** on a number: the value is approximate. Show it with Cruz's approximate word (`common.approx`), never as exact.
- **`showOnSite: false`**: hide that figure, or that whole entry, until Cruz decides. `decisionPending` says which question in docs/QUESTIONS.md decides it. A held-back entry may hold null in place of its value, tag or descriptions; schemas must accept that.
- **Times** are Mountain Time (`America/Denver`) unless a field says otherwise.

## Rules that hold for every file

- No person's name except Cruz Johnson. The only exception is made-up names inside parts marked `"invented": true` (the red-team roster, the test inquiry), which are demo data, never real people (CLAUDE.md). Anonymous nodes (`farm-prototype`, `coaching-company`, `executive-coach-back-office`) carry no real name. Company-mode nodes carry no company name in their visual data either, so the per-node name switch only has to handle the node label. Two exceptions, each with a `nameSwitch` block that says what to hide: the saved file names in `core-soccer-tech`, and the store names in `origin-2022` (Cruz's own brands).
- No emails, phone numbers, addresses, ids, paths, keys, client data, call transcripts or client email content.
- No hours-saved figure for any client. No headcounts of any kind for the two sessions.
- Plain words, no em dashes.

## The files

| File | `kind` | What the visual shows | Invented parts |
|---|---|---|---|
| `origin-2022.json` | `store-list` | The four 2022 Shopify stores in date order, with what each was and its key dates. Sock Stop's verified sales figures and the Shot Clock tee price are present but `showOnSite: false`. | none |
| `core-soccer-tech.json` | `workflow-graph` | The final inquiry workflow: 33 working steps plus 1 sticky note, at their saved canvas positions, with types and all 32 connections. Four paths from the file (proposal, alternatives, follow-up, skip). A Replay of one test inquiry to the proposal draft. A version strip: saved exports per day, Dec 9, 2025 to Feb 3, 2026, with each export's file name, time and node count. | `replay` (the inquiry and what each step shows) |
| `evolv.json` | `phase-strip` | The nine phases of the cold-email pipeline (generalized), the later short run (phases 1, 2, 8, 9), the week-1 send (426 prospects, 6 domains, 18 inboxes, 0 meetings, all CLAIMED) and the outcome (no deals or conversations by Apr 10, VERIFIED). | none |
| `farm-prototype.json` | `stage-strip` | The six stages of the prototype content pipeline and its honest end state: never ran, posting stubbed, 0 videos, no footage received. The farm is never named. | none |
| `recapture.json` | `funnel` | The first-week funnel as of May 12, 2026: 5,094 leads loaded, 193 contacted, 504 emails sent, 1 reply that was an auto-responder (all CLAIMED). The end: stopped Jun 5 on results. | none |
| `famous-amos-tacos.json` | `page-map` | Website sections and Google Business Profile steps, plus a short timeline. No photos. | none |
| `royal-coaching-colorado.json` | `schedule-dial` | A 24-hour dial of the scheduler at its last commit, the schedule's change history, the outage strip (Jun 16 to Jul 13, 2026: 731 runs that reported success but did nothing, about 8 sessions without a recap) and the referral web (5 written introductions, types only; the first one and the paying-client count stay hidden until Q15). | none |
| `coaching-company.json` | `module-diagram` | Modules inherited from the first platform versus modules new for this client, and the four-week live bar (Jun 16 to Jul 14, 2026). No size figures. | none |
| `drawing-from-the-well.json` | `privacy-pipeline` | The pipeline's seven steps and status chain, the anonymizer and audit gate in order, the honest limits, and three red-team cases. 244 test functions, 15 commits, never ran on a real session. | `redTeamCases` (roster and inputs) |
| `session-icf-colorado.json` | `session-outline` | Date, time, title as found and topic outline of the Jul 30, 2026 live webinar, and the allowed outcome: one paying client came from it. | none |
| `executive-coach-back-office.json` | `checkpoint-replay` | The nine checkpoint steps of the post-call job in code order, the queue's retry behavior, and a Replay where a job dies at step 4 and resumes at step 4. Size line as of the Oct 5 deploy: 959 tests passed, 918 test functions, 39,724 Python lines, 380 commits. | `replay` |
| `session-goal-imagery.json` | `session-outline` | Date, time, title as found and the outline of the deck prepared for the Sep 30, 2026 webinar (six systems, one more than July). | none |

A line that crosses files, if the root page wants it: automated test functions per build went 0 (`royal-coaching-colorado`), then 244 (`drawing-from-the-well`), then 918 with 959 passing at the Oct 5 deploy (`executive-coach-back-office`).

## Gaps and things to confirm

- **famous-amos-tacos:** the built site's files and live address are not on the Mac. The page map is the scope from Cruz's own Mar 24 plan document, so every section is `planned`. The only verified build facts are a walkthrough video first viewed Apr 6 and an edit request on Apr 22. Whether the Google Business Profile setup was finished is not on record. Cruz confirms what shipped (see `cruzSlots`).
- **royal-coaching-colorado:** the 731 runs and the roughly 8 sessions come from the Academy briefing and the credentials record. The raw run log lives in the platform's database and was not opened. The date the cause was found is tagged INFERRED.
- **executive-coach-back-office:** 959 passed is the recorded run at the Oct 5 deploy. Tests were not re-run here, because the local copy is on a later branch. The other three counts were recounted from the main branch on Oct 8.
- **core-soccer-tech:** this listing finds 120 saved exports (118 in Downloads, 2 on the Desktop). The checked company list said 119, because one file name with backslashes in it was missed. The count takes every workflow export n8n can open; four files from Dec 9 and Dec 18, 2025 that are not valid workflow files are left out. Of the 7 knowledge-base generator exports from Dec 10, only 1 names the client's site, so they sit apart in `firstAskSideWorkflow` and are not counted in the strip. The first save has 24 nodes but 13 working steps (11 sticky notes); markers carry both.
- **recapture:** campaign totals through Jun 5 are not on record. The funnel is the first-week snapshot.
- **evolv:** reply counts are left out on purpose. Cruz's week-1 email and his week-1 report disagree.
- **drawing-from-the-well:** 244 test functions sit in 14 test files. The briefing said 12 files; the function count matches.
- **session-goal-imagery:** the outline comes from the deck prepared for the day. What was actually said is not recorded, and the call dropped everyone at the start (CLAIMED, Cruz).
- **origin-2022:** the Sock Stop figures stay hidden until Cruz decides to show them or no figure at all.
