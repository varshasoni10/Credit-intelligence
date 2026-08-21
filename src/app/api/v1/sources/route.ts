import { SOURCES } from "@/lib/data/sources";
import { findDiscrepancies } from "@/lib/domain/provenance";
import { ok } from "@/lib/http/respond";

export const dynamic = "force-dynamic";

export async function GET() {
  return ok({
    sources: SOURCES,
    discrepancies: findDiscrepancies(),
  });
}
