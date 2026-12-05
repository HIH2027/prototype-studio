import { loadImage } from "@/server/assets";

/** Serve an uploaded image by our own id. Immutable: ids are never reused. */
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const img = await loadImage(id);
  if (!img) return new Response("not found", { status: 404 });
  return new Response(new Uint8Array(img), {
    headers: {
      "content-type": "image/webp",
      "cache-control": "public, max-age=31536000, immutable",
      "x-content-type-options": "nosniff",
      "content-security-policy": "default-src 'none'",
    },
  });
}
