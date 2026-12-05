import "server-only";
import { customAlphabet } from "nanoid";
import { deflateRawSync, inflateRawSync } from "node:zlib";
import { redis } from "./guard";
import { parseSpec, type AppSpec } from "@/lib/spec";

// Unambiguous alphabet (no 0/O, 1/l/I) so links can be read aloud or typed.
const newId = customAlphabet("23456789abcdefghijkmnpqrstuvwxyz", 9);
const TTL = 60 * 60 * 24 * 365; // keep shared prototypes for a year

/** Saves a validated spec and returns a path to its public page. */
export async function saveShared(spec: AppSpec): Promise<string> {
  if (redis) {
    const id = newId();
    await redis.set(`ps:p:${id}`, JSON.stringify(spec), { ex: TTL });
    return `/p/${id}`;
  }
  // No database: carry the whole spec in the URL (long, but works anywhere).
  const packed = deflateRawSync(Buffer.from(JSON.stringify(spec))).toString("base64url");
  return `/p/x?d=${packed}`;
}

export async function loadShared(id: string, packed?: string): Promise<AppSpec | null> {
  try {
    if (id === "x" && packed) {
      return parseSpec(JSON.parse(inflateRawSync(Buffer.from(packed, "base64url"), { maxOutputLength: 200_000 }).toString()));
    }
    if (!redis || !/^[2-9a-z]{9}$/.test(id)) return null;
    const raw = await redis.get<unknown>(`ps:p:${id}`);
    if (!raw) return null;
    // Re-validate on the way out too: stored data is never trusted blindly.
    return parseSpec(typeof raw === "string" ? JSON.parse(raw) : raw);
  } catch {
    return null;
  }
}
