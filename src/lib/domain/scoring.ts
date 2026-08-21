import type { CanonicalMetric, DerivedMetric, ScoreBreakdown } from "@/types/credit";
import { SCORE_WEIGHTS } from "@/lib/config/constants";
import { LATEST_PERIOD_ID } from "@/lib/data/company";
import { derivedMap } from "@/lib/domain/metrics";
import { mustLookup } from "@/lib/domain/provenance";
import { RBI_MIN_CAR_PCT } from "@/lib/config/constants";

function clamp(value: number, min = 0, max = 100): number {
  return Math.min(max, Math.max(min, value));
}

function lerpScore(value: number, bad: number, good: number): number {
  if (good === bad) return 50;
  const t = (value - bad) / (good - bad);
  return clamp(t * 100);
}

export function scorePillars(
  book: CanonicalMetric[],
  derived: DerivedMetric[],
  loanCrore: number,
): ScoreBreakdown {
  const d = derivedMap(derived);
  const p = LATEST_PERIOD_ID;
  const car = mustLookup(book, "car", p);
  const cet1 = mustLookup(book, "cet1", p);
  const gnpa = mustLookup(book, "gnpa", p);
  const nnpa = mustLookup(book, "nnpa", p);
  const casa = mustLookup(book, "casa", p);
  const netWorth = mustLookup(book, "netWorth", p);

  const buffer = car - RBI_MIN_CAR_PCT;
  const capital = clamp(
    0.55 * lerpScore(buffer, 0, 8) +
      0.35 * lerpScore(cet1, 9, 16) +
      0.1 * lerpScore(car, RBI_MIN_CAR_PCT, 20),
  );

  const aqSequentialPenalty = Math.min(8, Math.abs(d.gnpa_qoq_bps.value) * 1.2 + Math.abs(d.nnpa_qoq_bps.value));
  const assetQuality = clamp(
    0.45 * lerpScore(gnpa, 4, 0.8) +
      0.25 * lerpScore(nnpa, 1.5, 0.25) +
      0.2 * lerpScore(d.implied_pcr.value, 50, 75) -
      aqSequentialPenalty * 0.4,
  );

  const cdPenalty = lerpScore(d.cd_ratio.value, 92, 100);
  const funding = clamp(
    0.4 * lerpScore(casa, 25, 42) +
      0.25 * lerpScore(d.deposit_yoy.value, 4, 16) +
      0.2 * (100 - cdPenalty) +
      0.15 * lerpScore(d.casa_qoq_bps.value, -250, 50),
  );

  const earnings = clamp(
    0.3 * lerpScore(d.pat_yoy_adjusted.value, -5, 15) +
      0.3 * lerpScore(d.nim_qoq_bps.value, -40, 10) +
      0.2 * lerpScore(d.nii_yoy.value, 0, 12) +
      0.2 * lerpScore(d.ppop_coverage.value, 3, 12),
  );

  const loanToNwPct = (loanCrore / netWorth) * 100;
  const exposure = clamp(
    0.7 * lerpScore(loanToNwPct, 15, 0.001) + 0.3 * lerpScore(loanCrore, netWorth * 0.15, 1),
  );

  const composite =
    capital * SCORE_WEIGHTS.capital +
    assetQuality * SCORE_WEIGHTS.assetQuality +
    funding * SCORE_WEIGHTS.funding +
    earnings * SCORE_WEIGHTS.earnings +
    exposure * SCORE_WEIGHTS.exposure;

  return {
    capital: round1(capital),
    assetQuality: round1(assetQuality),
    funding: round1(funding),
    earnings: round1(earnings),
    exposure: round1(exposure),
    composite: round1(composite),
  };
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}
