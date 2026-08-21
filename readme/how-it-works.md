# How this is put together

Next.js 16, App Router, TypeScript. One repo. UI and API live in the same app because the intern JD is Next.js and the assignment is full stack. I did not stand up a second service.

## Request path

Browser loads `/`. Client calls `GET /api/v1/briefing?amountCrore=1`.

`src/lib/services/briefing.ts` then:

1. builds the canonical book from observations (trust rank, no averaging)
2. derives ratios (CD, implied PCR, growth, buffers)
3. finds discrepancies
4. builds the six signals
5. scores + decides
6. fetches Yahoo (or cache)
7. writes `data/runs/latest.json`

Same functions are exposed as smaller routes if someone wants to poke them: `/company`, `/financials`, `/signals`, `/decision`, `/sources`, `/market`, `/api/health`.

## Folders that matter

```
src/app/api/v1/          route handlers
src/lib/data/            company, observations, source register
src/lib/domain/          provenance, metrics, signals, scoring, decision
src/lib/market/yahoo.ts  the only live external fetch
src/lib/persistence/     JSON under /data
src/components/analyst/  the memo UI
src/types/credit.ts      the shapes
```

If they ask “where do I change the loan amount logic” — `decision.ts` and `constants.ts`. If they ask “where does CAR 19.57 come from” — `observations.ts`, id `q1fy27-car-filing`, source `nse-q1fy27`.

## Things I skipped on purpose

No Redux. One briefing payload is enough. No Postgres. No PDF parser on the request path. No auth — it is an analyst tool for a take-home, not a bank portal.

Caching is only where it hurts: Yahoo, 5 minutes, plus a file so a restart still has a last print.
