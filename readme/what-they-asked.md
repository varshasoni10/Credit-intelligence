# What Rupeestop asked, and what I actually shipped

This is the file I will talk from in the interview. Not a product brochure.

Company: Rupeestop (Jaipur, fintech). Role on paper is Frontend Intern, Next.js. The assignment they sent is a full-stack credit problem: pick a listed Indian company, find the data yourself, build a product that helps an analyst decide whether to lend ₹1 crore.

I used HDFC Bank.

---

## What they actually wanted

They said it a few times, in different words. The useful version:

Can you take an ambiguous lending problem, figure out what information matters, go find it, reason about it, and ship something an analyst can defend.

They were explicit about what they did *not* want: a financial dashboard. Opening the app should answer two things fast — would you lend, and why. Then you should be able to walk backwards: recommendation → insight → calculation → source.

Concrete requirements I treated as non-negotiable:

1. Research. No dataset, no API from them. Pick the company. Justify sources.
2. Product. Deployed web app. Analyst workflow, not a chart dump.
3. Own intelligence. At least three signals I derived, not numbers pasted from a feed.
4. Uncertainty. When two sources disagree, show it. Show assumptions. Show confidence. Do not fake certainty.
5. Full stack. Frontend workflow + backend ingestion/logic/persistence + data normalisation + caching/failures.
6. Writeup. README, architecture, sources, assumptions, limits, how to run, and a short decision methodology.
7. Five days-ish, 12–20 hours. They said do not blow it on UI polish. I still made the UI careful because the JD is frontend — but the score is not in the gradients.

They also told me what the live round looks like if I get shortlisted. They take *this* app and change the problem: new quarter, two sources now disagree, Yahoo dies, loan goes from ₹1 Cr to ₹20 Cr. So I built those as knobs, not as a rewrite.

---

## What I made

Working name in the repo: **Verdict**. One Next.js app, frontend and backend.

Open localhost:3000 and you get a credit memo:

Mandate → company → financial health → six signals → evidence/conflicts → written decision.

Stamp is one of APPROVE / APPROVE WITH CONDITIONS / DECLINE.

For ₹1 crore on HDFC Bank it prints **Approve**, composite **77.3**, confidence **80**. That is the honest answer. A ₹1 Cr line against ₹5.66 lakh Cr of net worth is noise. I did not force “conditions” to look clever. The sequential risks (CASA mix, NIM squeeze, CD ratio 95.8%) are on the page; they just do not change recovery on this ticket.

If they bump the amount in the live round, drag the slider or hit the chips. ₹20 Cr is still Approve (same credit, still tiny). At ~5% of net worth (₹28,310 Cr chip) it flips to Approve with conditions. That path is `src/lib/domain/decision.ts`.

---

## How I interpreted the problem (this is the part they will probe)

HDFC Bank does not take working-capital loans the way a manufacturer does. Scoring current ratio / debtor days would have been cargo-cult finance. I underwrote it as a **bank counterparty**: capital, NPAs, funding mix, earnings quality, then ticket vs net worth.

That is also why I did not scrape Moneycontrol into a table and call it a product. The assignment is “create your own intelligence”. The six signals are:

- Capital vs a ₹1 Cr ticket (opportunity)
- EOP CASA −180 bp (risk)
- PAT up while NIM is down (risk)
- Credit-deposit ratio 95.8% (risk)
- GNPA excellent, but the bank says “stable” and NDTV says “worsened” (mixed — this is the uncertainty example)
- Deposit book still compounding (opportunity)

Formulas are in `src/lib/domain/metrics.ts` and `signals.ts`. I can walk any one of them on a whiteboard.

---

## Data — they will ask “did you fetch?”

Yes, with a distinction I need to say out loud.

**Live fetch:** Yahoo Finance `HDFCBANK.NS` on every briefing (5 min cache, 6s timeout, stale fallback). Share price, range, volume. It does not enter the credit score. Code: `src/lib/market/yahoo.ts`, route `/api/v1/market`.

**Ingested filings:** Q1 FY27 limited-review PDF, FY26 annual report, FY25 results, issuer presentation, press, one Motilal note, two newspaper copies. I read them, booked every line as an observation with source id, and I do not re-parse a 50-page PDF on page load. NSE does not give a clean public fundamentals API. A desk books the filing.

If they push on this: “I would not make CAR a function of whether pdf.js succeeded this morning. The live-round case ‘primary provider down’ is exactly why the canonical book is local and the market feed is isolated.”

Conflicts I kept on purpose (Evidence section):

- CAR 19.57% (exchange) vs 19.6% (press) — rounding, I book the filing
- NIM 3.26% vs Business Today 3.2%
- Statutory Q1 FY26 PAT ₹18,155 Cr vs issuer-adjusted ₹17,370 Cr — different definitions, both kept
- Bank “stable” vs NDTV “worsened” on a 2 bp GNPA move

I never average two sources. Trust rank is in `src/lib/data/sources.ts`.

---

## Stack, because the JD is Next.js

Next.js App Router, TypeScript, Tailwind, Framer Motion, Zod. Route handlers under `src/app/api/v1/`. No separate Express app. No database — last market quote and last run sit as JSON in `data/`. That is enough to show persistence without pretending I stood up Postgres for a 15-hour assignment.

UI talks to `/api/v1/briefing?amountCrore=1`. Same domain functions are reused by `/decision`, `/signals`, `/financials`, so changing the ticket does not mean rewriting the page.

---

## Mapping their brief to the repo

They asked for a deployed URL, source, README, methodology. This folder is the written part. The product is the app.

| Line in the PDF | Where it is |
|---|---|
| Pick a listed Indian company | HDFC Bank, `src/lib/data/company.ts` |
| Find sources yourself | `readme/sources.md`, `src/lib/data/sources.ts` |
| Company → health → risks → evidence → decision | page sections 01–06 |
| APPROVE / CONDITIONS / DECLINE | `src/lib/domain/decision.ts` |
| ≥ 3 signals | six, `src/lib/domain/signals.ts` |
| Conflicting data + confidence | Evidence section + confidence haircut |
| Loading / error / empty | `useBriefing` + skeleton + retry |
| Cache + API failure | Yahoo TTL + stale banner |
| Live round: ₹20 Cr | ticket slider / chips |
| Live round: feed down | market `stale: true`, score still runs |
| Live round: new filing | swap observations, functions stay |

---

## How I will demo (keep this under 8 minutes)

1. Open the app. Read the stamp. “Approve ₹1 Cr. Here’s why in one sentence: net worth ₹5.66 lakh Cr, CAR 19.57% vs 11.9% RBI floor.”
2. Scroll to signals. Pick NIM vs PAT. “Headline profit +5% is dirty because last year had the HDBFS OFS gain. Adjusted is +9.8%. Meanwhile NIM −12 bp. That is earnings quality, not a decline trigger at this ticket.”
3. Evidence. Show CAR 19.57 vs 19.6. “I booked the filing. I did not average.”
4. Move the slider to 5% net worth. Stamp changes. “Same borrower, different concentration policy. This is the ₹20 Cr live-round, just louder.”
5. If they ask code: `briefing.ts` orchestrates, `provenance.ts` picks the canonical number, `scoring.ts` is weighted, `decision.ts` applies vetoes.

Do not start with the tech stack. They said they score thinking + engineering + product judgement.

---

## Questions I should have answers for

**Why not a manufacturing company?** Banks have public, high-quality filings and a different ratio set. It also forces me to show I did not blindly apply WC templates. If they hate the choice I can say so — the engine is company-shaped data plus weights, not HDFC-hardcoded Approve.

**Why Approve, not Conditions, at ₹1 Cr?** Conditions on a ₹1 Cr HDFC line would be theatre. I still attach monitoring (CASA, NIM, CD) as watch items. Conditions fire when the *ticket* is large, not when I want the UI to look nuanced.

**Is the score a black box?** No. Weights are in `src/lib/config/constants.ts`. I can change a weight in the call and rescore. AI was allowed for research/coding; the arithmetic is plain functions.

**What would break in the live round?**
- New quarter: add a period + observations, recompute. Don’t touch the UI.
- Two sources disagree: already a first-class discrepancy. If they hand me a new number I add an observation with a lower trust rank.
- Yahoo down: already handled.
- ₹20 Cr: already Approve. If they want to see Conditions, I explain the 5% net-worth gate, or I tighten `EXPOSURE_LIMITS` live if they want to see me edit.

**What I would do with another weekend.** Postgres for the observation book, a second borrower so the engine is obviously generic, and a real NSE filing fetch for the *index* of results (not the PDF parse). I would not add more charts.

---

## Limits I will say before they find them

Q1 is limited review, not audited. Standalone Indian GAAP, not consolidated. Slippages ₹8,000 Cr are a broker figure and labelled as such. Subsidiaries (HDBFS, Life, ERGO) are not scored. No bureau, no account-conduct. The model does not know an unfiled event.

Confidence is a data-quality haircut (limited review, conflicts, freshness). It is not a PD.

---

## One sentence if I get cut off

They asked for a defensible lend/no-lend on a company I had to research myself. I built a Next.js credit desk on HDFC Bank that stamps Approve on ₹1 crore with sourced maths, shows where the filings disagree, and can re-stamp when the ticket or the feed changes.
