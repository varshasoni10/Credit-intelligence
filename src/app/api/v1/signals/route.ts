import { deriveMetrics } from "@/lib/domain/metrics";
import { buildCanonicalBook } from "@/lib/domain/provenance";
import { buildSignals } from "@/lib/domain/signals";
import { ok } from "@/lib/http/respond";

export const dynamic = "force-dynamic";

export async function GET() {
  const book = buildCanonicalBook();
  const derived = deriveMetrics(book);
  return ok(buildSignals(book, derived));
}
