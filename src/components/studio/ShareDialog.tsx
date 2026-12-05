"use client";

import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { CopyIcon, CheckIcon, PresentationChartIcon, XIcon } from "@phosphor-icons/react";
import type { Copy } from "@/lib/i18n";

export function ShareDialog({ url, onClose, t }: { url: string | null; onClose: () => void; t: Copy }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [svg, setSvg] = useState("");
  const [copiedFor, setCopiedFor] = useState<string | null>(null);
  const copied = !!url && copiedFor === url;

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (url && !d.open) d.showModal();
    if (!url && d.open) d.close();
  }, [url]);

  useEffect(() => {
    if (!url) return;
    QRCode.toString(url, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#0B1F3A", light: "#FFFFFF" } })
      .catch(() => QRCode.toString(url, { type: "svg", margin: 0, errorCorrectionLevel: "L", color: { dark: "#0B1F3A", light: "#FFFFFF" } }))
      .then(setSvg)
      .catch(() => setSvg(""));
  }, [url]);

  return (
    <dialog ref={ref} className="s-dialog" onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      {url && (
        <div className="s-dialog-body">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
            <h2>{t.shareTitle}</h2>
            <button type="button" className="s-ghost" onClick={onClose} aria-label="close">
              <XIcon size={18} />
            </button>
          </div>
          <p>{t.shareBody}</p>
          {/* QR markup comes from the qrcode library, generated locally from our own URL. */}
          {svg && <div className="s-qr" dangerouslySetInnerHTML={{ __html: svg }} />}
          <div className="s-link-row">
            <code>{url}</code>
            <button
              type="button"
              className="s-secondary"
              onClick={async () => {
                await navigator.clipboard.writeText(url);
                setCopiedFor(url);
              }}
            >
              {copied ? <CheckIcon size={16} weight="bold" /> : <CopyIcon size={16} />}
              {copied ? t.copied : t.copy}
            </button>
          </div>
          <div className="s-dialog-actions">
            <a className="s-primary" href={`${url}${url.includes("?") ? "&" : "?"}pitch=1`} target="_blank" rel="noreferrer" style={{ textDecoration: "none" }}>
              <PresentationChartIcon size={18} weight="bold" />
              {t.openPitch}
            </a>
          </div>
        </div>
      )}
    </dialog>
  );
}
