import { decide } from "@/lib/domain/decision";
import { deriveMetrics } from "@/lib/domain/metrics";
import { buildCanonicalBook, findDiscrepancies } from "@/lib/domain/provenance";
import { fromError, ok } from "@/lib/http/respond";
import { parseFacility } from "@/lib/services/briefing";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const facility = parseFacility({
      amountCrore: url.searchParams.get("amountCrore") ?? 1,
      tenorMonths: url.searchParams.get("tenorMonths") ?? 12,
    });
    const book = buildCanonicalBook();
    const derived = deriveMetrics(book);
    const discrepancies = findDiscrepancies();
    return ok(decide(book, derived, discrepancies, facility));
  } catch (error) {
    return fromError(error);
  }
}
