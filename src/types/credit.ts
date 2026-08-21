export type Unit = "inr_crore" | "percent" | "ratio" | "bps" | "count";

export type PeriodKind = "annual" | "quarter";

export type AuditStatus = "audited" | "limited_review" | "unaudited" | "market";

export type SourceTrust =
  | "statutory_filing"
  | "issuer_presentation"
  | "issuer_press"
  | "broker_research"
  | "financial_press"
  | "market_data";

export type SignalPolarity = "opportunity" | "risk" | "mixed";

export type Recommendation = "APPROVE" | "APPROVE_WITH_CONDITIONS" | "DECLINE";

export type MetricKey =
  | "pat"
  | "nii"
  | "otherIncome"
  | "operatingProfit"
  | "provisions"
  | "pbt"
  | "interestEarned"
  | "interestExpended"
  | "deposits"
  | "advances"
  | "grossAdvances"
  | "borrowings"
  | "totalAssets"
  | "netWorth"
  | "equityAndReserves"
  | "grossNpaAmount"
  | "netNpaAmount"
  | "casa"
  | "nimTotalAssets"
  | "nimInterestEarning"
  | "car"
  | "cet1"
  | "tier1"
  | "gnpa"
  | "nnpa"
  | "specificPcr"
  | "roa"
  | "roe"
  | "cdRatio"
  | "rwa"
  | "slippages"
  | "costToIncomeCore"
  | "shareCapital";

export interface Source {
  id: string;
  name: string;
  publisher: string;
  trust: SourceTrust;
  url: string;
  retrievedOn: string;
  whyTrusted: string;
  caveats: string[];
}

export interface Observation {
  id: string;
  metric: MetricKey;
  periodId: string;
  value: number;
  unit: Unit;
  sourceId: string;
  asReported: string;
  note?: string;
}

export interface Period {
  id: string;
  label: string;
  asOf: string;
  kind: PeriodKind;
  fiscalYear: string;
  auditStatus: AuditStatus;
}

export interface CanonicalMetric {
  metric: MetricKey;
  periodId: string;
  value: number;
  unit: Unit;
  sourceId: string;
  asReported: string;
  observationCount: number;
  spread: number | null;
  hasConflict: boolean;
}

export interface Discrepancy {
  id: string;
  metric: MetricKey;
  periodId: string;
  observations: Array<{
    sourceId: string;
    value: number;
    asReported: string;
  }>;
  spread: number;
  unit: Unit;
  material: boolean;
  howResolved: string;
  assumption: string;
}

export interface DerivedMetric {
  key: string;
  label: string;
  value: number;
  unit: Unit;
  formula: string;
  inputs: string[];
  periodId: string;
  interpretation: string;
}

export interface Signal {
  id: string;
  title: string;
  polarity: SignalPolarity;
  severity: 1 | 2 | 3 | 4 | 5;
  summary: string;
  whyItMatters: string;
  evidence: string[];
  calculations: Array<{
    label: string;
    formula: string;
    result: string;
  }>;
  sourceIds: string[];
}

export interface ScoreBreakdown {
  capital: number;
  assetQuality: number;
  funding: number;
  earnings: number;
  exposure: number;
  composite: number;
}

export interface DecisionCondition {
  id: string;
  text: string;
  rationale: string;
}

export interface CreditDecision {
  recommendation: Recommendation;
  compositeScore: number;
  confidence: number;
  headline: string;
  rationale: string[];
  conditions: DecisionCondition[];
  watchItems: string[];
  vetoesTriggered: string[];
  score: ScoreBreakdown;
  facility: FacilityInput;
  exposure: {
    loanCrore: number;
    loanToNetWorthBps: number;
    loanToQuarterlyPatPct: number;
    quartersOfPatToCoverLoan: number;
  };
}

export interface FacilityInput {
  borrowerId: string;
  amountCrore: number;
  purpose: string;
  tenorMonths: number;
  currency: "INR";
}

export interface CompanyProfile {
  id: string;
  legalName: string;
  tickerNse: string;
  tickerBse: string;
  cin: string;
  sector: string;
  industry: string;
  headquarters: string;
  listingStatus: string;
  website: string;
  about: string;
  whyThisBorrower: string;
}

export interface MarketQuote {
  symbol: string;
  price: number;
  currency: string;
  changePct: number | null;
  dayHigh: number | null;
  dayLow: number | null;
  fiftyTwoWeekHigh: number | null;
  fiftyTwoWeekLow: number | null;
  volume: number | null;
  asOf: string;
  sourceId: string;
  stale: boolean;
  error?: string;
}

export interface Briefing {
  generatedAt: string;
  company: CompanyProfile;
  facility: FacilityInput;
  market: MarketQuote;
  periods: Period[];
  canonical: CanonicalMetric[];
  derived: DerivedMetric[];
  discrepancies: Discrepancy[];
  signals: Signal[];
  decision: CreditDecision;
  sources: Source[];
  assumptions: string[];
  limitations: string[];
  dataQuality: {
    coverage: number;
    freshnessDays: number;
    conflictCount: number;
    materialConflictCount: number;
    primaryPeriodAuditStatus: AuditStatus;
  };
}
