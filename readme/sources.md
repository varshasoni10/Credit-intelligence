# Sources

I needed capital, NPAs, deposits/CASA, NIM, PAT, net worth. For a bank that is enough to decide a ₹1 Cr line. I did not need 40 ratios.

Book of record is the exchange PDF, not a news site.

**Q1 FY27 (30 Jun 2026), limited review** — P&L, balance sheet, NPA stock, CAR 19.57%. This is the decision date.

https://www.hdfc.bank.in/content/dam/hdfcbankpws/in/en/pdf/about-us/financial-results/2026-2027/quarter-1/financial-results-for-the-quarter-ended-june-30-2026.pdf

**Issuer press + presentation + key params** — CET1 17.4%, NIM 3.26%, CASA 32.3%, PCR 66%. Management rounding lives here (they print CAR 19.6%).

**FY26 annual report / audited year** — trend, NIM 3.34%, RoE 14.3%, the MD&A on repo-cut margin pressure.

**FY25 filing** — prior year so FY24–26 is a real trend, not two points.

**Motilal Q1 note** — CD 95.8% and slippages ₹80 bn. Broker, labelled as such. I still compute CD myself from the statutory advances and deposits (95.79%). They agree.

**Business Today / NDTV** — kept because they disagree with the issuer on rounding and on the word “worsened”. Useful for the uncertainty section. I do not book their numbers.

**Yahoo `HDFCBANK.NS`** — last price only.

Trust order is statutory filing > issuer deck > issuer press > broker > newspaper. Code: `TRUST_RANK` in `src/lib/data/sources.ts`. If two prints differ I do not average them.

Caveats I will say: Q1 is limited review. Standalone I-GAAP. Bonus issue in FY26 so per-share history is messy — I barely use per-share. Slippages are broker.
