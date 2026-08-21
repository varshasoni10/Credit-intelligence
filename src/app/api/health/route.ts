import { ok } from "@/lib/http/respond";

export const dynamic = "force-dynamic";

export async function GET() {
  return ok({
    service: "verdict-credit-desk",
    status: "ok",
    time: new Date().toISOString(),
  });
}
