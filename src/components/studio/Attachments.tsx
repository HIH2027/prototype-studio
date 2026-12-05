"use client";

import { useRef, useState } from "react";
import { PaperclipIcon, TableIcon, XIcon } from "@phosphor-icons/react";
import { ApiError } from "@/lib/client";
import { assetUrl } from "@/lib/spec";
import type { Copy } from "@/lib/i18n";

export type Asset = { id: string; role: "logo" | "photo" | "other"; description: string };
export type DataFile = { name: string; text: string; rows: number };

const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];
const MAX_ROWS = 200;

/** Read a CSV/TSV/TXT file as text, keeping the header and at most 200 rows. */
async function readData(file: File): Promise<DataFile> {
  const raw = (await file.text()).replace(/\r/g, "").trim();
  const lines = raw.split("\n").filter((l) => l.trim());
  const kept = lines.slice(0, MAX_ROWS + 1);
  return { name: file.name, text: kept.join("\n").slice(0, 8000), rows: Math.max(0, kept.length - 1) };
}

/**
 * The paperclip: attach images (a logo, product photos) and data (CSV/TSV or a
 * text file of numbers). Images are uploaded right away and come back with our
 * own id plus a short description; data stays in the browser until a request.
 */
export function useAttachments({
  t,
  lang,
  headers,
  onError,
}: {
  t: Copy;
  lang: "ar" | "en";
  headers: () => Record<string, string>;
  onError: (e: unknown) => void;
}) {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [data, setData] = useState<DataFile | null>(null);
  const [uploading, setUploading] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  async function add(files: FileList | null) {
    if (!files) return;
    for (const file of Array.from(files)) {
      if (IMAGE_TYPES.includes(file.type)) {
        if (assets.length + uploading >= 6) continue;
        setUploading((n) => n + 1);
        try {
          const form = new FormData();
          form.set("file", file);
          form.set("lang", lang);
          const res = await fetch("/api/assets", { method: "POST", body: form, headers: headers() });
          const j = await res.json();
          if (!res.ok) throw new ApiError(j.code ?? `http_${res.status}`, j.message ?? "");
          setAssets((a) => [...a, { id: j.id, role: j.role, description: j.description }]);
        } catch (e) {
          onError(e);
        } finally {
          setUploading((n) => n - 1);
        }
      } else if (/\.(csv|tsv|txt)$/i.test(file.name) || file.type.startsWith("text/")) {
        setData(await readData(file));
      }
    }
    if (input.current) input.current.value = "";
  }

  const button = (
    <>
      <input
        ref={input}
        type="file"
        accept="image/png,image/jpeg,image/webp,.csv,.tsv,.txt,text/csv,text/plain"
        multiple
        hidden
        onChange={(e) => add(e.target.files)}
      />
      <button type="button" className="s-mic s-attach" onClick={() => input.current?.click()} title={t.attachHint}>
        <span className="s-mic-dot">
          <PaperclipIcon size={18} weight="bold" />
        </span>
        <span className="s-attach-label">{t.attach}</span>
      </button>
    </>
  );

  const chips =
    assets.length || data || uploading ? (
      <div className="s-attachments">
        {assets.map((a) => (
          <span key={a.id} className="s-att" title={a.description}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={assetUrl(a.id)} alt="" />
            <small>{a.role === "logo" ? t.attLogo : t.attPhoto}</small>
            <button type="button" aria-label={t.remove} onClick={() => setAssets((x) => x.filter((y) => y.id !== a.id))}>
              <XIcon size={11} weight="bold" />
            </button>
          </span>
        ))}
        {Array.from({ length: uploading }).map((_, i) => (
          <span key={`u${i}`} className="s-att s-att-loading">
            <span className="s-spinner" />
          </span>
        ))}
        {data && (
          <span className="s-att s-att-data">
            <TableIcon size={18} weight="duotone" />
            <small className="lat">
              {data.name} · {data.rows}
            </small>
            <button type="button" aria-label={t.remove} onClick={() => setData(null)}>
              <XIcon size={11} weight="bold" />
            </button>
          </span>
        )}
      </div>
    ) : null;

  return {
    button,
    chips,
    uploading: uploading > 0,
    payload: { assets, data: data?.text ?? "" },
    clear: () => {
      setAssets([]);
      setData(null);
    },
  };
}
