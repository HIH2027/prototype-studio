import { guard, guardResponse, GuardError } from "@/server/guard";
import { MAX_UPLOAD, storeImage } from "@/server/assets";
import { describeImage } from "@/server/llm";

export const maxDuration = 60;

/** Upload one image (multipart field "file"). Returns our asset id and a short description. */
export async function POST(req: Request) {
  try {
    // Guard first (origin, limits); the body is multipart, so read it from a clone.
    await guard(req.clone(), "share", { maxBytes: MAX_UPLOAD * 1.4, model: false, json: false });
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) throw new GuardError(400, "no_file");
    const lang = form.get("lang") === "en" ? "en" : "ar";

    let stored;
    try {
      stored = await storeImage(file);
    } catch (e) {
      const m = (e as Error).message;
      if (m === "bad_type") throw new GuardError(415, "bad_type");
      if (m === "too_large") throw new GuardError(413, "too_large");
      if (m === "no_storage") throw new GuardError(503, "not_configured");
      throw new GuardError(400, "bad_image");
    }

    let info: { role: "logo" | "photo" | "other"; description: string } = { role: "other", description: "" };
    try {
      info = await describeImage(stored.dataUrl, lang);
    } catch {
      // A missing description only makes placement less smart; the upload still works.
    }
    // A very wide or square, small-detail image is more likely a logo if the model didn't say.
    return Response.json({ id: stored.id, width: stored.width, height: stored.height, ...info });
  } catch (e) {
    return guardResponse(e);
  }
}
