import "server-only";
import sharp from "sharp";
import { customAlphabet } from "nanoid";
import { redis } from "./guard";
import { ASSET_ID } from "@/lib/spec";

/**
 * Team images (logos, product photos). Every upload is decoded and re-encoded
 * by sharp: that strips EXIF (including GPS), drops anything that isn't a real
 * raster image, and shrinks it to a web size. Stored in Redis under our own id;
 * the model and specs only ever see that id.
 */
const newId = customAlphabet("abcdefghijkmnpqrstuvwxyz23456789", 10);
const TTL = 60 * 60 * 24 * 365;
export const MAX_UPLOAD = 6 * 1024 * 1024;
const ACCEPT = new Set(["image/png", "image/jpeg", "image/webp"]);

export async function storeImage(file: File): Promise<{ id: string; width: number; height: number; dataUrl: string }> {
  if (!redis) throw new Error("no_storage");
  if (!ACCEPT.has(file.type)) throw new Error("bad_type");
  if (file.size > MAX_UPLOAD) throw new Error("too_large");
  const input = Buffer.from(await file.arrayBuffer());
  const img = sharp(input, { limitInputPixels: 40_000_000 }).rotate(); // honour orientation, then drop metadata
  const out = await img
    .resize({ width: 1200, height: 1200, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 78 })
    .toBuffer({ resolveWithObject: true });
  const id = `img_${newId()}`;
  await redis.set(`ps:a:${id}`, out.data.toString("base64"), { ex: TTL });
  // A small copy for the vision description (cheaper tokens).
  const thumb = await sharp(out.data).resize({ width: 512, height: 512, fit: "inside" }).jpeg({ quality: 70 }).toBuffer();
  return { id, width: out.info.width, height: out.info.height, dataUrl: `data:image/jpeg;base64,${thumb.toString("base64")}` };
}

export async function loadImage(id: string): Promise<Buffer | null> {
  if (!redis || !ASSET_ID.test(id)) return null;
  const b64 = await redis.get<string>(`ps:a:${id}`);
  return b64 ? Buffer.from(b64, "base64") : null;
}
