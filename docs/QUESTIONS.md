# Questions only Cruz can answer

Cruz: type your answer under a question, or tell the local session, which moves it to Answered with the date and updates data/facts.json or docs/BUILD-SPEC.md to match.

Builders: never guess an answer. Build so that each answer is a data or content change, use the "Until answered" line meanwhile, and say in HANDOFF.md when a question blocks you. Add new questions at the end of Open with the next number.

This file names nodes by slug and label only, never by person. Every figure carries its tag and as-of date.

## Open

### Q1. One password, or public pages too?
Money and prices stay behind the password (settled). Should the whole site sit behind one password (option A, the plan's pick), or should some pages be public with the money behind the password (option B)? If B, which pages? Either way, `executive-coach-back-office` (Back office for an executive coach) stays behind the password: its agreement bars describing the work publicly without written OK.
- Until answered: build A, with a visibility flag on every field so B stays a switch.
- Answer:

### Q2. Which panel is open when the site loads?
On desktop the home page opens with one deep page's panel already open. Which one: `executive-coach-back-office`, `royal-coaching-colorado` (Royal Coaching Colorado) or `core-soccer-tech` (Core Soccer Tech)? The plan opened on the newest.
- Until answered: follow docs/BUILD-SPEC.md.
- Answer:

### Q3. Keep the node labels, or write your own?
The `companyName` and `anonLabel` values in data/facts.json are working labels from the planning notes, and some read as phrases (for example "EPIC Campus pitch night"). They show on the site, so they are visible words. Keep each one, or replace it?
- Until answered: the working labels render, and each PR that shows them lists them for your review.
- Answer:

### Q4. The Stripe export
Can you download the Stripe all-time Payments export and check the Stripe balance for anything charged after the last payout? On file: 17 payouts totaling $9,514.42 net, Feb 2 to Sep 16 2026 (VERIFIED); about $9,819 gross rebuilt from those payouts (INFERRED); your figure, about $9,870 gross (CLAIMED); all as of Oct 8 2026. The $51 between the two stays open until the export. No payout has arrived since Sep 16, and the payout bank account changed Oct 4. The export makes the gross VERIFIED and settles the gap. It stays on your Mac; only totals and per-node sums go into data/facts.json.
- Until answered: the site shows the figures in data/facts.json with their CLAIMED and INFERRED tags.
- Answer:

### Q5. Did the Oct 12 retainer payment land? (due Mon Oct 12)
`executive-coach-back-office`: paid to date is $3,000 (VERIFIED, as of Oct 8 2026). The next retainer payment, $500 at the agreed price, is expected about Oct 12. Until you confirm it landed, paid to date stays $3,000 and the all-time total stays about $10,370 (CLAIMED, as of Oct 8 2026). Once it lands, both rise by $500 and their as-of dates move.
- Until answered: $3,000 and about $10,370, as of Oct 8 2026.
- Answer:

### Q6. Show the back office's amounts at all?
`executive-coach-back-office`: its agreement also treats the client's business and financial information as confidential, and no permission emails are going out. Behind the password, should its deal and payments show like the other paid nodes, or count only inside the all-time total? A reader could still work them out by subtracting the other rows from the total.
- Until answered: its deal block stays hidden; its payments still count in the total.
- Answer:

### Q7. The Famous Amos Tacos check
`famous-amos-tacos` (Famous Amos Tacos): the $500 paper check is CLAIMED (as of Oct 8 2026), and the bank export on file, which runs through May 18, shows no matching deposit. When did the check arrive, where was it deposited, and is there a photo or a bank record? Is the site you built still live, do you still host it, and was the $20 a month hosting in the deal (CLAIMED, as of Oct 8 2026) ever charged? Do you want the live site linked?
- Until answered: $500 shows as CLAIMED, with no link.
- Answer:

### Q8. Royal Coaching Colorado's at-cost invoice
`royal-coaching-colorado` (Royal Coaching Colorado): how much was the at-cost invoice for the build, sent Apr 10 2026, and was it paid? On file: about $300 (INFERRED from an Apr 17 2026 payout that fits it) and $0 VERIFIED, as of Oct 8 2026.
- Until answered: about $300, tagged INFERRED.
- Answer:

### Q9. Is Core Soccer Tech still running?
`core-soccer-tech` (Core Soccer Tech): is the system still running, and is it still being charged after the last charge in late August? Paid to date is about $280: eight charges of $35, one a month, the first (Jan 26 2026) VERIFIED and the other seven INFERRED, as of Oct 8 2026.
- Until answered: the node ends Aug 2026 and paid to date stays about $280.
- Answer:

### Q10. First stores: which figure, and did the others sell?
`origin-2022` (First stores: Sock Stop, Sureal Designs, Index Wellness, Shot Clock Apparel): the store records show Sock Stop with 9 orders, $158.37 charged and $112.17 paid out, Jul to Aug 2022 (VERIFIED, checked Oct 8 2026). Show that figure, or no number? Did Shot Clock Apparel, Index Wellness or Sureal Designs sell anything? The records show no sales for them.
- Until answered: no number.
- Answer:

### Q11. The privacy pilot: node, tick or off?
`drawing-from-the-well` (Drawing From the Well Coaching): keep it as a short node, make it a one-line tick, or take it off the timeline?
- Until answered: a short node.
- Answer:

### Q12. Credits
How should the site credit the other student who sat in on the first `core-soccer-tech` calls, the sales partner who took a share of some deals, and the commission setters from May and June 2026? By role only: no names go in this repo.
- Until answered: no credits shown.
- Answer:

### Q13. Anything beyond the 16 nodes?
Jobs you held alongside school: one line each on an about page (the plan's default), or on the timeline? And which of your own tools, if any, belong on the site, each with one number that has a record behind it?
- Until answered: no jobs on the timeline and no tools.
- Answer:

### Q14. Public pages and contact links
The Academy may look at public sources, and these public pages break the site's rules: the old portfolio on Vercel with made-up dashboards, the case study about the first coaching platform on brightwoodai.com (it carries an hours figure), the YouTube video with an hours figure in its title, the homepage videos that quote an hours range, and the LinkedIn banner and headline. Take each down, make it private, or fix it? Some need your logins. Then: which contact links go on the site? The plan's order: email always; LinkedIn once the banner and headline are fixed; GitHub once your old repos are cleaned up; YouTube once that video is private. You add contact details yourself in content/.
- Until answered: no contact links.
- Answer:

### Q15. The referral web on Royal Coaching Colorado
`royal-coaching-colorado` (Royal Coaching Colorado): the coach sent 5 written introductions, May 4 to Jun 16 2026 (VERIFIED, as of Oct 8 2026). What came of the first one, May 4, is kept out of this repo; ask the local session on your Mac, which has the details and why they matter. May the referral web show that introduction's type and outcome, and the count of introductions that became paying clients?
- Until answered: that introduction shows nothing on the site, not even its date, and the paying-client count stays hidden.
- Answer:

## Already settled (do not ask again)
- Domain: none until Cruz says so. Design and build first.
- Permission emails: none, ever.
- Prices and money: behind the password only.
- Naming: company names per `nameMode`, never a person's name. `farm-prototype`, `coaching-company` and `executive-coach-back-office` stay anonymous.
- Sessions: no headcounts for `session-icf-colorado` or `session-goal-imagery`.
- Who is on the timeline: only the 16 nodes in data/facts.json. Contacts from the planning notes who were never clients stay off. The about $150 inside the Apr 6 2026 payout stays an unattributed ledger line (INFERRED, as of Oct 8 2026).
- `coaching-company` (A leadership coaching company with associate coaches): $3,200 (CLAIMED: Cruz confirmed it Oct 8 2026; the records show $3,000 base plus about $200, INFERRED).
- Builds run on Cruz's Claude plan and cloud credit only, never an API key.

## Answered
None yet.
