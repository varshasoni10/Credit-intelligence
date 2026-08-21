import type { CompanyProfile, Period } from "@/types/credit";

export const COMPANY: CompanyProfile = {
  id: "hdfc-bank",
  legalName: "HDFC Bank Limited",
  tickerNse: "HDFCBANK",
  tickerBse: "500180",
  cin: "L65920MH1994PLC080618",
  sector: "Financial Services",
  industry: "Private sector bank — scheduled commercial bank",
  headquarters: "Mumbai, Maharashtra",
  listingStatus: "Listed — NSE & BSE, NSE Nifty 50",
  website: "https://www.hdfc.bank.in",
  about:
    "India's largest private-sector bank by market value. Universal bank: retail, wholesale, treasury. Post-merger with HDFC Ltd it is a systemically important deposit-taking institution, supervised by the RBI.",
  whyThisBorrower:
    "The mandate is a ₹1 crore working-capital facility. HDFC Bank is not a typical WC borrower — it is a deposit-funded lender. We therefore treat it as a bank counterparty: capital, asset quality, funding mix and earnings quality, not manufacturing-style current-ratio analysis. ₹1 crore is economically trivial versus its net worth; the work is to prove that with sourced maths, and to keep the engine honest if the ticket is later raised.",
};

export const PERIODS: Period[] = [
  {
    id: "fy24",
    label: "FY24",
    asOf: "2024-03-31",
    kind: "annual",
    fiscalYear: "FY2024",
    auditStatus: "audited",
  },
  {
    id: "fy25",
    label: "FY25",
    asOf: "2025-03-31",
    kind: "annual",
    fiscalYear: "FY2025",
    auditStatus: "audited",
  },
  {
    id: "q1fy26",
    label: "Q1 FY26",
    asOf: "2025-06-30",
    kind: "quarter",
    fiscalYear: "FY2026",
    auditStatus: "limited_review",
  },
  {
    id: "q4fy26",
    label: "Q4 FY26",
    asOf: "2026-03-31",
    kind: "quarter",
    fiscalYear: "FY2026",
    auditStatus: "audited",
  },
  {
    id: "fy26",
    label: "FY26",
    asOf: "2026-03-31",
    kind: "annual",
    fiscalYear: "FY2026",
    auditStatus: "audited",
  },
  {
    id: "q1fy27",
    label: "Q1 FY27",
    asOf: "2026-06-30",
    kind: "quarter",
    fiscalYear: "FY2027",
    auditStatus: "limited_review",
  },
];

export const LATEST_PERIOD_ID = "q1fy27";
export const PRIOR_QUARTER_ID = "q4fy26";
export const PRIOR_YEAR_QUARTER_ID = "q1fy26";
export const PRIOR_YEAR_ID = "fy26";
