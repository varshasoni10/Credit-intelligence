export const PRODUCT_NAME = "Verdict";
export const PRODUCT_LINE = "Credit Intelligence";

export const DEFAULT_FACILITY = {
  borrowerId: "hdfc-bank",
  amountCrore: 1,
  purpose: "Working-capital / short-term credit facility",
  tenorMonths: 12,
  currency: "INR" as const,
};

/** RBI Basel III minimum including capital conservation buffer for scheduled commercial banks. */
export const RBI_MIN_CAR_PCT = 11.9;

export const SCORE_WEIGHTS = {
  capital: 0.25,
  assetQuality: 0.22,
  funding: 0.2,
  earnings: 0.18,
  exposure: 0.15,
} as const;

export const DECISION_THRESHOLDS = {
  approve: 75,
  conditions: 55,
} as const;

/** Concentration guardrails vs net worth. Sized for a large scheduled bank. */
export const EXPOSURE_LIMITS = {
  conditionsAtNetWorthPct: 5,
  declineAtNetWorthPct: 15,
} as const;

export const MARKET_CACHE_MS = 5 * 60 * 1000;
export const YAHOO_TIMEOUT_MS = 6_000;
