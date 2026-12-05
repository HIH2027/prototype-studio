import "server-only";
import { ASSET_ID } from "@/lib/spec";
import { attachmentsBlock } from "./prompt";

export type AssetRef = { id: string; role: "logo" | "photo" | "other"; description: string };

/** Read and sanitise the team's images and data from a request body. */
export function readAttachments(body: Record<string, unknown>) {
  const assets: AssetRef[] = Array.isArray(body.assets)
    ? (body.assets as Record<string, unknown>[])
        .filter((a) => a && typeof a.id === "string" && ASSET_ID.test(a.id))
        .slice(0, 6)
        .map((a) => ({
          id: a.id as string,
          role: a.role === "logo" || a.role === "photo" ? a.role : "other",
          description: typeof a.description === "string" ? a.description.slice(0, 140) : "",
        }))
    : [];
  // Data is plain text (CSV or pasted numbers), capped so it can't blow up the prompt.
  const data = typeof body.data === "string" ? body.data.replace(/\r/g, "").slice(0, 8000) : "";
  return { assets, data, text: attachmentsBlock(assets, data) };
}
