import { z } from "zod";
import { DEFAULT_FACILITY } from "@/lib/config/constants";
import { COMPANY, PERIODS } from "@/lib/data/company";
import { SOURCES } from "@/lib/data/sources";
import { decide } from "@/lib/domain/decision";
import { deriveMetrics } from "@/lib/domain/metrics";
import { buildCanonicalBook, findDiscrepancies } from "@/lib/domain/provenance";
import { buildSignals } from "@/lib/domain/signals";
import { getMarketQuote } from "@/lib/market/yahoo";
import { writeJson } from "@/lib/persistence/store";
import type { Briefing, FacilityInput } from "@/types/credit";

export const facilityQuerySchema = z.object({
  amountCrore: z.coerce.number().positive().max(5_000_000).default(1),
  tenorMonths: z.coerce.number().int().min(1).max(60).default(12),
  purpose: z
    .string()
    .max(160)
    .default(DEFAULT_FACILITY.purpose),
});

export function parseFacility(input: unknown): FacilityInput {
  const parsed = facilityQuerySchema.parse(input ?? {});
  return {
    borrowerId: DEFAULT_FACILITY.borrowerId,
    amountCrore: parsed.amountCrore,
    purpose: parsed.purpose,
    tenorMonths: parsed.tenorMonths,
    currency: "INR",
  };
}

export async function buildBriefing(facility: FacilityInput): Promise<Briefing> {
  const book = buildCanonicalBook();
  const derived = deriveMetrics(book);
  const discrepancies = findDiscrepancies();
  const signals = buildSignals(book, derived);
  const decision = decide(book, derived, discrepancies, facility);
  const market = await getMarketQuote();

  const latestAsOf = PERIODS.find((row) => row.id === "q1fy27")?.asOf ?? "2026-06-30";
  const freshnessDays = Math.max(
    0,
    Math.round((Date.now() - new Date(latestAsOf).getTime()) / 86_400_000),
  );

  const briefing: Briefing = {
    generatedAt: new Date().toISOString(),
    company: COMPANY,
    facility,
    market,
    periods: PERIODS,
    canonical: book,
    derived,
    discrepancies,
    signals,
    decision,
    sources: SOURCES,
    assumptions: [
      "HDFC Bank is underwritten as a bank counterparty, not as a manufacturing WC borrower. Ratios are CAR, GNPA, CASA, NIM, CD — not current ratio or debtor days.",
      "Statutory standalone Indian GAAP is the book of record. Press rounding is displayed, never averaged into the decision.",
      "Q1 FY27 is limited-reviewed. FY26 is audited and is the trend anchor.",
      "Adjusted PAT uses the issuer's ₹173.7 bn Q1 FY26 base. Statutory PAT remains on screen.",
      "CD ratio uses statutory net advances / EOP deposits. Gross advances from the presentation are not used for this ratio.",
      "Slippages of ₹8,000 Cr are a broker figure and are labelled as such.",
      "Live market price is not an input to the credit score.",
    ],
    limitations: [
      "No bureau score, no internal account-conduct data, no unlisted subsidiary look-through beyond what the annual report already discloses.",
      "Consolidated group (HDBFS, HDFC Life, ERGO) is not scored. A large unexpected loss there would not automatically recompute this model until the next filing is ingested.",
      "Yahoo Finance can fail or lag. The UI degrades to the last cached print.",
      "The engine is deterministic. It will not 'know' a board meeting that has not been filed.",
      "₹1 Cr is far inside any reasonable bank limit; raising the ticket in the simulator is how concentration policy is tested.",
    ],
    dataQuality: {
      coverage: book.length,
      freshnessDays,
      conflictCount: discrepancies.length,
      materialConflictCount: discrepancies.filter((row) => row.material).length,
      primaryPeriodAuditStatus: "limited_review",
    },
  };

  await writeJson("runs/latest.json", {
    generatedAt: briefing.generatedAt,
    recommendation: decision.recommendation,
    score: decision.compositeScore,
    confidence: decision.confidence,
    amountCrore: facility.amountCrore,
  });

  return briefing;
}
