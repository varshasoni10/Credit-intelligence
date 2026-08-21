import type {
  CanonicalMetric,
  CreditDecision,
  DerivedMetric,
  Discrepancy,
  FacilityInput,
  Recommendation,
} from "@/types/credit";
import {
  DECISION_THRESHOLDS,
  EXPOSURE_LIMITS,
  RBI_MIN_CAR_PCT,
} from "@/lib/config/constants";
import { LATEST_PERIOD_ID } from "@/lib/data/company";
import { derivedMap } from "@/lib/domain/metrics";
import { mustLookup } from "@/lib/domain/provenance";
import { scorePillars } from "@/lib/domain/scoring";

function round4(value: number): number {
  return Math.round(value * 10000) / 10000;
}

export function decide(
  book: CanonicalMetric[],
  derived: DerivedMetric[],
  discrepancies: Discrepancy[],
  facility: FacilityInput,
): CreditDecision {
  const p = LATEST_PERIOD_ID;
  const d = derivedMap(derived);
  const car = mustLookup(book, "car", p);
  const gnpa = mustLookup(book, "gnpa", p);
  const netWorth = mustLookup(book, "netWorth", p);
  const pat = mustLookup(book, "pat", p);
  const score = scorePillars(book, derived, facility.amountCrore);

  const loanToNwPct = (facility.amountCrore / netWorth) * 100;
  const vetoes: string[] = [];
  if (car < RBI_MIN_CAR_PCT) {
    vetoes.push(`CAR ${car}% is below the ${RBI_MIN_CAR_PCT}% RBI minimum.`);
  }
  if (gnpa > 5) {
    vetoes.push(`GNPA ${gnpa}% exceeds the 5% hard stop for a bank counterparty.`);
  }
  if (loanToNwPct >= EXPOSURE_LIMITS.declineAtNetWorthPct) {
    vetoes.push(
      `Facility is ${loanToNwPct.toFixed(2)}% of net worth, above the ${EXPOSURE_LIMITS.declineAtNetWorthPct}% concentration stop.`,
    );
  }

  let recommendation: Recommendation =
    score.composite >= DECISION_THRESHOLDS.approve
      ? "APPROVE"
      : score.composite >= DECISION_THRESHOLDS.conditions
        ? "APPROVE_WITH_CONDITIONS"
        : "DECLINE";

  if (
    recommendation === "APPROVE" &&
    loanToNwPct >= EXPOSURE_LIMITS.conditionsAtNetWorthPct
  ) {
    recommendation = "APPROVE_WITH_CONDITIONS";
  }
  if (vetoes.length > 0) recommendation = "DECLINE";

  const materialConflicts = discrepancies.filter((row) => row.material).length;
  const freshnessDays = daysSince("2026-06-30");
  const unauditedHaircut = 6;
  const conflictHaircut = Math.min(10, materialConflicts * 3);
  const staleHaircut = freshnessDays > 90 ? 8 : freshnessDays > 60 ? 4 : 0;
  const confidence = Math.round(
    clamp(92 - unauditedHaircut - conflictHaircut - staleHaircut, 55, 95),
  );

  const exposure = {
    loanCrore: facility.amountCrore,
    loanToNetWorthBps: round4((facility.amountCrore / netWorth) * 10000),
    loanToQuarterlyPatPct: round4((facility.amountCrore / pat) * 100),
    quartersOfPatToCoverLoan: round4(facility.amountCrore / pat),
  };

  const conditions =
    recommendation === "DECLINE"
      ? []
      : [
          {
            id: "docs",
            text: "Standard facility documentation, board resolution / authorised signatory, and RBI-compliant counterparty KYC.",
            rationale: "Non-negotiable on any bank line, including a ₹1 Cr ticket.",
          },
          {
            id: "quarterly",
            text: "Review CASA mix, NIM and CD ratio on each quarterly filing. Re-score if CD > 98% or CET1 falls more than 100 bp.",
            rationale: "The live sequential risks sit in funding mix and spread, not in solvency.",
          },
          ...(recommendation === "APPROVE_WITH_CONDITIONS"
            ? [
                {
                  id: "hold",
                  text: "Hold at least 20% of the line unutilised until the next audited year-end, unless CD ratio prints below 94%.",
                  rationale: "Ticket is large versus internal concentration policy even though capital can absorb it.",
                },
              ]
            : []),
        ];

  const headline =
    recommendation === "APPROVE"
      ? `Lend ₹${formatCr(facility.amountCrore)} — the counterparty can repay from ordinary cash generation without noticing the line.`
      : recommendation === "APPROVE_WITH_CONDITIONS"
        ? `Lend ₹${formatCr(facility.amountCrore)} only with utilisation and monitoring conditions. Capital is fine; concentration is not.`
        : `Do not lend ₹${formatCr(facility.amountCrore)}. A veto or composite score below the decline line was hit.`;

  return {
    recommendation,
    compositeScore: score.composite,
    confidence,
    headline,
    rationale: [
      `Composite score ${score.composite} / 100 with weights capital 25%, asset quality 22%, funding 20%, earnings 18%, exposure 15%. Thresholds: Approve ≥ ${DECISION_THRESHOLDS.approve}, Conditions ≥ ${DECISION_THRESHOLDS.conditions}.`,
      `Exposure: ₹${formatCr(facility.amountCrore)} is ${exposure.loanToNetWorthBps} bps of net worth and ${exposure.loanToQuarterlyPatPct}% of one quarter's PAT. One quarter of earnings covers the loan ${exposure.quartersOfPatToCoverLoan < 0.001 ? "thousands of times" : `${(1 / Math.max(exposure.quartersOfPatToCoverLoan, 1e-9)).toFixed(0)}×`}.`,
      `Capital buffer ${d.capital_buffer_pp.value.toFixed(2)} pp vs RBI; GNPA ${mustLookup(book, "gnpa", p)}%; CD ${d.cd_ratio.value.toFixed(2)}%; NIM ${mustLookup(book, "nimTotalAssets", p)}%.`,
      recommendation === "APPROVE"
        ? "Risk signals (CASA mix, NIM squeeze, CD tick, 2 bp GNPA) are real and are scored. None of them change expected recovery on this ticket."
        : recommendation === "APPROVE_WITH_CONDITIONS"
          ? "The engine still likes the credit. The conditions exist because the ticket is large versus net worth, not because default risk is elevated."
          : vetoes[0] ?? "Composite score below 55 or a hard veto fired.",
    ],
    conditions,
    watchItems: [
      "EOP CASA vs average CASA — do not treat one print as the franchise.",
      "NIM trajectory through the remaining repo-cut lag on deposits.",
      "Slippages vs provisions: Q1 slippages ₹8,000 Cr (broker) against provisions ₹3,060 Cr.",
      "If the primary filing feed is down, freeze the last canonical book — do not silently switch to press numbers.",
    ],
    vetoesTriggered: vetoes,
    score,
    facility,
    exposure,
  };
}

function formatCr(value: number): string {
  return value.toLocaleString("en-IN");
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function daysSince(iso: string): number {
  const then = new Date(iso).getTime();
  const now = Date.now();
  return Math.max(0, Math.round((now - then) / 86_400_000));
}
