import type { CanonicalMetric, DerivedMetric, Signal } from "@/types/credit";
import { derivedMap } from "@/lib/domain/metrics";
import { mustLookup } from "@/lib/domain/provenance";
import { LATEST_PERIOD_ID } from "@/lib/data/company";
import { RBI_MIN_CAR_PCT } from "@/lib/config/constants";

export function buildSignals(
  book: CanonicalMetric[],
  derived: DerivedMetric[],
): Signal[] {
  const d = derivedMap(derived);
  const p = LATEST_PERIOD_ID;
  const car = mustLookup(book, "car", p);
  const cet1 = mustLookup(book, "cet1", p);
  const gnpa = mustLookup(book, "gnpa", p);
  const nnpa = mustLookup(book, "nnpa", p);
  const casa = mustLookup(book, "casa", p);
  const nim = mustLookup(book, "nimTotalAssets", p);
  const netWorth = mustLookup(book, "netWorth", p);
  const deposits = mustLookup(book, "deposits", p);
  const advances = mustLookup(book, "advances", p);

  return [
    {
      id: "capital-fortress",
      title: "Loss-absorbing capital makes the ₹1 Cr ticket economically invisible",
      polarity: "opportunity",
      severity: 5,
      summary: `CET1 ${cet1}% and CAR ${car}% sit ${d.capital_buffer_pp.value.toFixed(2)} pp above the ${RBI_MIN_CAR_PCT}% RBI floor. Net worth is ₹${netWorth.toLocaleString("en-IN")} Cr.`,
      whyItMatters:
        "A working-capital lender is underwriting default and loss-given-default. For a bank counterparty those are functions of regulatory capital and going-concern surplus, not of the current ratio. ₹1 crore is 0.18 basis points of net worth. Even a messy quarter cannot impair repayment of this facility.",
      evidence: [
        `CAR ${car}% (exchange filing) vs RBI minimum ${RBI_MIN_CAR_PCT}%.`,
        `CET1 ${cet1}%, Tier 1 17.8%.`,
        `Net worth ₹${netWorth.toFixed(2)} Cr as of 30 Jun 2026.`,
        "RWA ₹30,52,000 Cr — capital is measured against a ₹30 lakh Cr risk book, not this ticket.",
      ],
      calculations: [
        {
          label: "CAR buffer",
          formula: `${car} − ${RBI_MIN_CAR_PCT}`,
          result: `${d.capital_buffer_pp.value.toFixed(2)} pp`,
        },
        {
          label: "₹1 Cr / net worth",
          formula: `1 / ${netWorth.toFixed(2)} × 10,000`,
          result: `${((1 / netWorth) * 10000).toFixed(4)} bps`,
        },
      ],
      sourceIds: ["nse-q1fy27", "hdfc-press-q1fy27"],
    },
    {
      id: "casa-mix",
      title: "EOP CASA fell 180 bp — funding is getting more expensive",
      polarity: "risk",
      severity: 3,
      summary: `End-of-period CASA dropped from 34.1% in Mar'26 to ${casa}% in Jun'26. Term deposits grew 17.4% YoY against CASA +9.4%.`,
      whyItMatters:
        "For a bank, CASA is the cheap working-capital of the liability side. A mix shift toward term deposits raises cost of funds and is the mechanism behind NIM compression. This does not threaten repayment of ₹1 Cr. It is the signal that would start to matter if we were buying the equity or writing a large interbank line.",
      evidence: [
        `EOP CASA ${casa}% vs 34.1% in Mar'26 and 33.9% in Jun'25.`,
        "Issuer: average CASA still +11.2% YoY and +4.2% QoQ — stock vs flow disagree.",
        "Average vs EOP is a real discrepancy in interpretation, not a data error: EOP caught quarter-end outflows, averages did not.",
      ],
      calculations: [
        {
          label: "CASA sequential",
          formula: "(32.3 − 34.1) × 100",
          result: `${d.casa_qoq_bps.value.toFixed(0)} bps`,
        },
      ],
      sourceIds: ["hdfc-press-q1fy27", "hdfc-key-q1fy27", "hdfc-ppt-q1fy27"],
    },
    {
      id: "nim-vs-profit",
      title: "Profit is growing while the spread is shrinking",
      polarity: "risk",
      severity: 4,
      summary: `Statutory PAT +${d.pat_yoy.value.toFixed(1)}% YoY (adjusted +${d.pat_yoy_adjusted.value.toFixed(1)}%) while NIM compressed ${Math.abs(d.nim_qoq_bps.value).toFixed(0)} bp QoQ to ${nim}%. Other income −41% YoY as last year's HDBFS OFS gain rolled off.`,
      whyItMatters:
        "A credit memo that stops at 'profit is up' would miss earnings quality. NII +6.7% on double-digit balance-sheet growth means the bank is earning less per rupee of assets. Repo-cut repricing (assets faster than deposits) is the MD&A explanation. For this facility it is a watch item, not a decline trigger — cash generation of the borrower is still enormous.",
      evidence: [
        `NII ₹33,533.95 Cr vs ₹31,437.97 Cr a year ago.`,
        `NIM 3.26% vs 3.38% in Q4 FY26 and 3.34% for FY26.`,
        `Other income ₹12,821.60 Cr vs ₹21,729.83 Cr — base is not clean.`,
        "Provisions −79% YoY helped headline PAT; sequential provisions actually rose 17%.",
      ],
      calculations: [
        {
          label: "Statutory PAT YoY",
          formula: "(19059.72 − 18155.21) / 18155.21",
          result: `${d.pat_yoy.value.toFixed(2)}%`,
        },
        {
          label: "Adjusted PAT YoY",
          formula: "(19059.72 − 17370) / 17370",
          result: `${d.pat_yoy_adjusted.value.toFixed(2)}%`,
        },
        {
          label: "NIM sequential",
          formula: "(3.26 − 3.38) × 100",
          result: `${d.nim_qoq_bps.value.toFixed(0)} bps`,
        },
      ],
      sourceIds: ["nse-q1fy27", "hdfc-press-q1fy27", "hdfc-ar-fy26"],
    },
    {
      id: "cd-squeeze",
      title: "Credit-deposit ratio tightened to 95.8% as loans outran deposits",
      polarity: "risk",
      severity: 3,
      summary: `Net advances ₹${advances.toLocaleString("en-IN")} Cr / deposits ₹${deposits.toLocaleString("en-IN")} Cr = ${d.cd_ratio.value.toFixed(2)}%. Motilal prints 95.8%. Advances +${d.advance_yoy.value.toFixed(1)}% YoY vs deposits +${d.deposit_yoy.value.toFixed(1)}%.`,
      whyItMatters:
        "This is the bank analogue of 'working-capital intensity is rising'. A CD ratio pushing 96% means less surplus liquidity and more wholesale/term funding. Combined with CASA mix shift it is the cleanest sequential stress signal in the book. It does not impair a ₹1 Cr repayment; it would cap appetite on a very large line.",
      evidence: [
        "Computed CD 95.79% from statutory advances and deposits.",
        "Broker CD 95.8% — agrees within rounding.",
        "CD +120 bp QoQ per Motilal; our QoQ advance growth exceeds deposit growth.",
      ],
      calculations: [
        {
          label: "CD ratio",
          formula: "3037303.31 / 3170830.09 × 100",
          result: `${d.cd_ratio.value.toFixed(2)}%`,
        },
        {
          label: "Advances vs deposits YoY gap",
          formula: `${d.advance_yoy.value.toFixed(2)} − ${d.deposit_yoy.value.toFixed(2)}`,
          result: `${(d.advance_yoy.value - d.deposit_yoy.value).toFixed(2)} pp`,
        },
      ],
      sourceIds: ["nse-q1fy27", "motilal-q1fy27"],
    },
    {
      id: "asset-quality-narrative",
      title: "Asset quality is excellent — and two sources disagree on the story",
      polarity: "mixed",
      severity: 2,
      summary: `GNPA ${gnpa}% / NNPA ${nnpa}% / implied PCR ${d.implied_pcr.value.toFixed(1)}%. YoY improved from 1.40% / 0.47%. QoQ GNPA +2 bp, NNPA +3 bp, specific PCR 67% → 66%. The bank says 'stable'; NDTV says 'worsened'.`,
      whyItMatters:
        "We do not pretend the 2 bp move is a crisis, and we do not pretend the sequential tick is zero. Credit decisions fail when they collapse narrative disagreement into a single adjective. Levels remain among the best in Indian banking. Slippages of ₹8,000 Cr (broker) with agri seasonality are consistent with a Q1 pattern, not a new default cycle.",
      evidence: [
        "Statutory GNPA 1.17%, NNPA 0.41% as of 30 Jun 2026.",
        "Issuer presentation: 'asset quality continues to remain stable'.",
        "NDTV Profit headline: asset quality worsened QoQ.",
        `Implied PCR from NPA stock ${d.implied_pcr.value.toFixed(2)}% vs issuer 66%.`,
      ],
      calculations: [
        {
          label: "Implied PCR",
          formula: "(35846.35 − 12357.27) / 35846.35",
          result: `${d.implied_pcr.value.toFixed(2)}%`,
        },
        {
          label: "GNPA QoQ",
          formula: "(1.17 − 1.15) × 100",
          result: `${d.gnpa_qoq_bps.value.toFixed(0)} bps`,
        },
      ],
      sourceIds: ["nse-q1fy27", "hdfc-ppt-q1fy27", "ndtv-q1fy27", "hdfc-key-q1fy27", "motilal-q1fy27"],
    },
    {
      id: "franchise-still-compounds",
      title: "The deposit franchise is still compounding in double digits",
      polarity: "opportunity",
      severity: 3,
      summary: `EOP deposits +${d.deposit_yoy.value.toFixed(1)}% YoY to ₹${deposits.toLocaleString("en-IN")} Cr. Average deposits +13.3% YoY. PAT CAGR FY24–FY26 ${d.pat_cagr_fy24_26.value.toFixed(1)}%. Borrowings continue to roll down.`,
      whyItMatters:
        "A CASA mix shift on a shrinking book would be a different animal. Here the book is still growing faster than system, borrowings are lower YoY, and annual profit has compounded. The risk signals are about quality of growth, not going-concern. That distinction is why the recommendation stays Approve at this ticket.",
      evidence: [
        "Deposits ₹31,70,830 Cr vs ₹27,64,089 Cr a year ago.",
        "Borrowings ₹4,61,813 Cr vs ₹5,10,056 Cr YoY — less wholesale dependence, even with CD up.",
        "FY26 PAT ₹74,671 Cr, +10.9% vs FY25.",
      ],
      calculations: [
        {
          label: "Deposit YoY",
          formula: "(3170830.09 − 2764089.02) / 2764089.02",
          result: `${d.deposit_yoy.value.toFixed(2)}%`,
        },
        {
          label: "FY24–26 PAT CAGR",
          formula: "(74671.29 / 60812)^(1/2) − 1",
          result: `${d.pat_cagr_fy24_26.value.toFixed(2)}%`,
        },
      ],
      sourceIds: ["nse-q1fy27", "hdfc-ar-fy26", "nse-fy25"],
    },
  ];
}
