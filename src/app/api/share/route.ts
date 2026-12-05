import { guard, guardResponse, GuardError } from "@/server/guard";
import { saveShared } from "@/server/store";
import { parseSpec } from "@/lib/spec";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await guard(req, "share", { model: false });
    const spec = parseSpec(body.spec);
    if (!spec) throw new GuardError(400, "bad_spec");
    return Response.json({ url: await saveShared(spec) });
  } catch (e) {
    return guardResponse(e);
  }
}
