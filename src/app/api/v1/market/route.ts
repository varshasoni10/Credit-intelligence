import { fromError, ok } from "@/lib/http/respond";
import { getMarketQuote } from "@/lib/market/yahoo";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return ok(await getMarketQuote());
  } catch (error) {
    return fromError(error);
  }
}
