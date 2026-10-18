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

### 2026-10-18, local, branch `site-v12`, PR none
- Changed: Cruz approved the single-file HTML mockups (kept on his Mac) as the real site, so the Next.js skeleton is parked. This branch adds `scripts/build_site.py`, which copies those pages and only the files they use into `site/` (gitignored, because the pages name public pitch-night judges). The build gives clean URLs, WebP images (7.2 MB down to 3.2 MB) and no image metadata. `site-static/` holds the favicon (the approved ring-and-dot mark), a 404 page and vercel.json. Rebuild with `python3 scripts/build_site.py` and add `--site-url https://<domain>` once there's an address. Launch check: 30 page visits at 390 and 1440 wide, no errors, no failed requests, no sideways scroll, and Loom videos load only on click.
- Next: put Cruz's answers on the build pages (45 "In my words soon." sections), rebuild, then deploy `site/` to Vercel when he says go.
- Waiting on Cruz: his answers, the intro video link, written OKs for the Client 7 page and the two testimonial videos and photo, and a hosting address.
- Open questions: none new for builders.
