# Scoring notes

HDFC is a bank. I did not use current ratio.

Pillars and weights (`src/lib/config/constants.ts`):

- capital 25% — CAR vs RBI 11.9%, CET1
- asset quality 22% — GNPA, NNPA, implied PCR, a small sequential penalty
- funding 20% — CASA, deposit growth, CD ratio
- earnings 18% — adjusted PAT growth, NIM sequential, NII, PPOP / provisions
- exposure 15% — ticket vs net worth

Approve if composite ≥ 75 and ticket < 5% of net worth and no veto.
Conditions if composite ≥ 55, or ticket ≥ 5% of net worth.
Decline below 55, or veto.

Vetoes: CAR under 11.9%, GNPA over 5%, ticket ≥ 15% of net worth.

₹1 Cr run: Approve, 77.3. Watch items still list CASA / NIM / CD / slippages vs provisions. Those are monitoring, not a fake “conditions” stamp.

## Maths I may have to write on paper

```
CD            = 30,37,303.31 / 31,70,830.09 × 100 = 95.79%
CAR buffer    = 19.57 − 11.9 = 7.67 pp
implied PCR   = (35,846.35 − 12,357.27) / 35,846.35 = 65.53%
PAT YoY       = (19,059.72 − 18,155.21) / 18,155.21 = 4.98%
adj PAT YoY   = (19,059.72 − 17,370) / 17,370 = 9.73%
CASA QoQ      = (32.3 − 34.1) × 100 = −180 bp
NIM QoQ       = (3.26 − 3.38) × 100 = −12 bp
₹1 Cr / NW    = 1 / 5,66,201.13 × 10,000 = 0.18 bp
```

Confidence starts at 92, then I knock it for limited-review Q1 (−6), material conflicts, and how old the filing is. That number is “how much I trust the file”, not “probability they default”.

Signals, with why they exist, are in `src/lib/domain/signals.ts`. Do not memorise the prose. Memorise the four lines above and the weights.
