import { PERIODS } from "@/lib/data/company";
import { deriveMetrics } from "@/lib/domain/metrics";
import { buildCanonicalBook, findDiscrepancies } from "@/lib/domain/provenance";
import { ok } from "@/lib/http/respond";

export const dynamic = "force-dynamic";

export async function GET() {
  const canonical = buildCanonicalBook();
  return ok({
    periods: PERIODS,
    canonical,
    derived: deriveMetrics(canonical),
    discrepancies: findDiscrepancies(),
  });
}
