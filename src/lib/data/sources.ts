import type { Source } from "@/types/credit";

export const SOURCES: Source[] = [
  {
    id: "nse-q1fy27",
    name: "Unaudited standalone results — quarter ended 30 Jun 2026",
    publisher: "HDFC Bank / NSE exchange filing",
    trust: "statutory_filing",
    url: "https://www.hdfc.bank.in/content/dam/hdfcbankpws/in/en/pdf/about-us/financial-results/2026-2027/quarter-1/financial-results-for-the-quarter-ended-june-30-2026.pdf",
    retrievedOn: "2026-08-20",
    whyTrusted:
      "Statutory results furnished to the stock exchange under SEBI LODR. Line items are auditor limited-reviewed, not a journalist paraphrase.",
    caveats: [
      "Limited review, not a full-year audit.",
      "Standalone Indian GAAP; not IFRS / consolidated.",
    ],
  },
  {
    id: "hdfc-press-q1fy27",
    name: "Q1 FY27 results press release (30 Jun 2026)",
    publisher: "HDFC Bank Investor Relations",
    trust: "issuer_press",
    url: "https://www.hdfc.bank.in/content/dam/hdfcbankpws/in/en/pdf/about-us/financial-results/2026-2027/quarter-1/press-release-june-2026.pdf",
    retrievedOn: "2026-08-20",
    whyTrusted:
      "Primary issuer communication. Useful for management-defined ratios (NIM, CASA, CET1) that the statutory P&L does not print in the same form.",
    caveats: [
      "Management rounding (e.g. CAR 19.6% vs filing 19.57%).",
      "Narrative framing can understate sequential deterioration.",
    ],
  },
  {
    id: "hdfc-ppt-q1fy27",
    name: "Q1 FY27 earnings presentation",
    publisher: "HDFC Bank Investor Relations",
    trust: "issuer_presentation",
    url: "https://www.hdfc.bank.in/content/dam/hdfcbankpws/in/en/pdf/about-us/financial-results/2026-2027/quarter-1/q1fy27-earnings-presentation.pdf",
    retrievedOn: "2026-08-20",
    whyTrusted:
      "Issuer presentation with period-end balance sheet, CET1 split, RoA/RoE and sequential bridges used by the market.",
    caveats: ["Rounded to ₹ bn. Prefer statutory crore figures when they disagree."],
  },
  {
    id: "hdfc-key-q1fy27",
    name: "Q1 FY27 key parameters",
    publisher: "HDFC Bank Investor Relations",
    trust: "issuer_presentation",
    url: "https://www.hdfc.bank.in/content/dam/hdfcbankpws/in/en/pdf/about-us/financial-results/2026-2027/quarter-1/key-parameters-financial-results-for-the-quarter-ended-june-30-2026.pdf",
    retrievedOn: "2026-08-20",
    whyTrusted:
      "Issuer time-series of CASA, GNPA, specific PCR and provision coverage — the working file credit analysts actually use.",
    caveats: ["Ratios only; not a substitute for the statutory balance sheet."],
  },
  {
    id: "nse-fy26",
    name: "Audited standalone results — year ended 31 Mar 2026",
    publisher: "HDFC Bank / exchange filing",
    trust: "statutory_filing",
    url: "https://www.hdfc.bank.in/content/dam/hdfcbankpws/in/en/pdf/about-us/financial-results/2025-2026/quarter-4/q4fy26-earnings-presentation.pdf",
    retrievedOn: "2026-08-20",
    whyTrusted:
      "Year-end audited numbers. Anchor for trends; Q1 is read against this base, not against press commentary.",
    caveats: ["Presentation rounding; year-end PAT confirmed via director report / 6-K."],
  },
  {
    id: "hdfc-ar-fy26",
    name: "Integrated Annual Report 2025-26",
    publisher: "HDFC Bank",
    trust: "statutory_filing",
    url: "https://www.hdfc.bank.in/content/dam/hdfcbankpws/in/en/pdf/annual-reports/2025-26/reports/HDFC_Bank_IR26.pdf",
    retrievedOn: "2026-08-20",
    whyTrusted:
      "Board-signed annual report. Source for FY26 NIM, RoE, deposit/advance growth and MD&A on repo-cut margin pressure.",
    caveats: ["Annual, so it cannot explain Q1 sequential moves."],
  },
  {
    id: "nse-fy25",
    name: "Audited standalone results — year ended 31 Mar 2025",
    publisher: "HDFC Bank / exchange filing",
    trust: "statutory_filing",
    url: "https://www.hdfc.bank.in/content/dam/hdfcbankpws/in/en/pdf/financial-results/2024-2025/quarter-4/financial-results-for-the-quarter-and-year-ended-March-31-2025.pdf",
    retrievedOn: "2026-08-20",
    whyTrusted:
      "Prior-year audited balance sheet and NPA stock. Needed for three-year trend, not for the live decision date.",
    caveats: ["Pre-dates the FY26 bonus issue; per-share metrics are not comparable without adjustment."],
  },
  {
    id: "motilal-q1fy27",
    name: "Motilal Oswal note on Q1 FY27",
    publisher: "Motilal Oswal Financial Services",
    trust: "broker_research",
    url: "https://investmentguruindia.com/newsdetail/buy-hdfc-bank-for-the-target-rs-1-050-by-motilal-oswal-financial-services-ltd705543",
    retrievedOn: "2026-08-20",
    whyTrusted:
      "Independent sell-side computation of CD ratio, slippage quantum and PCR move. Used only as a cross-check, never as the book of record.",
    caveats: [
      "Estimates and target price are opinions.",
      "May round issuer figures.",
    ],
  },
  {
    id: "bt-q1fy27",
    name: "Business Today Q1 FY27 results copy",
    publisher: "Business Today",
    trust: "financial_press",
    url: "https://www.businesstoday.in/markets/stocks/story/hdfc-bank-q1-results-net-profit-rises-5-to-rs-19060-crore-nii-up-6-7-key-takeaways-543764-2026-07-18",
    retrievedOn: "2026-08-20",
    whyTrusted:
      "Secondary report of the same filing. Kept to demonstrate how press rounding diverges from the exchange PDF.",
    caveats: ["Not a primary source. NIM printed as 3.2% against issuer 3.26%."],
  },
  {
    id: "ndtv-q1fy27",
    name: "NDTV Profit Q1 FY27 results copy",
    publisher: "NDTV Profit",
    trust: "financial_press",
    url: "https://www.ndtvprofit.com/markets/hdfc-bank-q1-results-net-profit-rises-5-percent-as-provisions-decline-asset-quality-worsens-11788116",
    retrievedOn: "2026-08-20",
    whyTrusted:
      "Documents an alternative narrative (GNPA 'worsened' QoQ) versus the bank's 'stable' language. Useful for uncertainty, not for booking numbers.",
    caveats: ["Editorial interpretation of a 2 bp move."],
  },
  {
    id: "yahoo-hdfcbank",
    name: "NSE last price — HDFCBANK.NS",
    publisher: "Yahoo Finance (NSE feed)",
    trust: "market_data",
    url: "https://finance.yahoo.com/quote/HDFCBANK.NS/",
    retrievedOn: "2026-08-20",
    whyTrusted:
      "Live market print for price, range and volume. Not used for credit ratios.",
    caveats: [
      "Delayed / vendor feed. Not NSE official.",
      "Bonus-adjusted; do not mix with unadjusted historical prices.",
    ],
  },
];

export const SOURCE_BY_ID = Object.fromEntries(
  SOURCES.map((source) => [source.id, source]),
) as Record<string, Source>;

export const TRUST_RANK: Record<Source["trust"], number> = {
  statutory_filing: 100,
  issuer_presentation: 80,
  issuer_press: 70,
  broker_research: 45,
  financial_press: 25,
  market_data: 40,
};
