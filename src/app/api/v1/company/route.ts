import { COMPANY } from "@/lib/data/company";
import { ok } from "@/lib/http/respond";

export const dynamic = "force-dynamic";

export async function GET() {
  return ok(COMPANY);
}
