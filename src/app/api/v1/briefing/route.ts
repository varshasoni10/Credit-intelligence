import { buildBriefing, parseFacility } from "@/lib/services/briefing";
import { fail, fromError, ok } from "@/lib/http/respond";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const facility = parseFacility({
      amountCrore: url.searchParams.get("amountCrore") ?? 1,
      tenorMonths: url.searchParams.get("tenorMonths") ?? 12,
      purpose: url.searchParams.get("purpose") ?? undefined,
    });
    if (facility.borrowerId !== "hdfc-bank") {
      return fail("Unknown borrower", 404);
    }
    const briefing = await buildBriefing(facility);
    return ok(briefing);
  } catch (error) {
    return fromError(error);
  }
}
