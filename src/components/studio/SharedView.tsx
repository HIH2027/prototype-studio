"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import QRCode from "qrcode";
import { PauseIcon, PlayIcon } from "@phosphor-icons/react";
import { Phone } from "@/components/prototype/Phone";
import { AppLogo } from "@/components/AppLogo";
import { PhoneFit } from "./PhoneFit";
import { THEME_TOKENS } from "@/lib/themes";
import { UI } from "@/lib/i18n";
import type { AppSpec } from "@/lib/spec";

const NARROW = "(max-width: 640px)";
const subscribeNarrow = (cb: () => void) => {
  const mq = window.matchMedia(NARROW);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const noop = () => () => {};
function shareUrl() {
  const u = new URL(window.location.href);
  u.searchParams.delete("pitch");
  return u.toString();
}

export function SharedView({ spec, pitch, embed = false }: { spec: AppSpec; pitch: boolean; embed?: boolean }) {
  const [screenId, setScreenId] = useState(spec.screens[0].id);
  const narrow = useSyncExternalStore(subscribeNarrow, () => window.matchMedia(NARROW).matches, () => null);
  const url = useSyncExternalStore(noop, shareUrl, () => "");
  const [qr, setQr] = useState("");
  const [tour, setTour] = useState(pitch);
  const t = UI[spec.lang];
  const theme = THEME_TOKENS[spec.theme];
  const rtl = spec.lang === "ar";

  useEffect(() => {
    document.documentElement.lang = spec.lang;
    document.documentElement.dir = rtl ? "rtl" : "ltr";
  }, [spec.lang, rtl]);

  useEffect(() => {
    if (!url) return;
    QRCode.toString(url, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#0B1F3A", light: "#FFFFFF" } })
      .then(setQr)
      .catch(() => setQr(""));
  }, [url]);

  // Pitch tour: walk through the screens on its own, like a product video.
  useEffect(() => {
    if (!tour) return;
    const id = setInterval(() => {
      setScreenId((cur) => {
        const i = spec.screens.findIndex((s) => s.id === cur);
        return spec.screens[(i + 1) % spec.screens.length].id;
      });
    }, 4200);
    return () => clearInterval(id);
  }, [tour, spec.screens]);

  if (narrow === null) return <div style={{ minBlockSize: "100dvh", background: theme.bg }} />;

  // Embed: just the device, centred, for slides, websites and screenshots.
  if (embed) {
    return (
      <div className="x-embed">
        <PhoneFit reserve={48} byWindow>
          <Phone spec={spec} screenId={screenId} onScreenChange={setScreenId} />
        </PhoneFit>
      </div>
    );
  }

  if (narrow && !pitch) {
    return <Phone spec={spec} screenId={screenId} onScreenChange={setScreenId} bare />;
  }

  return (
    <div className={`x-shared${pitch ? " x-pitch" : ""}`}>
      <section className="x-copy">
        <div className="x-app">
          <AppLogo meta={spec} size={pitch ? 72 : 56} />
          <div>
            <h1>{spec.name}</h1>
            {spec.tagline && <p className="x-tag">{spec.tagline}</p>}
          </div>
        </div>

        {(spec.problem || spec.solution || spec.audience) && (
          <dl className="x-facts">
            {spec.problem && (
              <div>
                <dt>{rtl ? "المشكلة" : "Problem"}</dt>
                <dd>{spec.problem}</dd>
              </div>
            )}
            {spec.solution && (
              <div>
                <dt>{rtl ? "الحل" : "Solution"}</dt>
                <dd>{spec.solution}</dd>
              </div>
            )}
            {spec.audience && (
              <div>
                <dt>{rtl ? "لمن" : "For"}</dt>
                <dd>{spec.audience}</dd>
              </div>
            )}
          </dl>
        )}

        {qr && <div className="x-try">
          {/* QR markup is generated locally by the qrcode library from this page's own URL. */}
          {qr && <div className="s-qr" dangerouslySetInnerHTML={{ __html: qr }} />}
          <div>
            <strong>{t.tryIt}</strong>
            <code className="lat">{url.replace(/^https?:\/\//, "")}</code>
          </div>
        </div>}

        <p className="x-note">{t.prototypeNote}</p>
      </section>

      <section className="x-stage">
        <PhoneFit reserve={pitch ? 80 : 64} byWindow>
          <Phone spec={spec} screenId={screenId} onScreenChange={(id) => { setTour(false); setScreenId(id); }} />
        </PhoneFit>
        <div className="x-dots" role="tablist">
          {spec.screens.map((s) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={s.id === screenId}
              aria-label={s.label ?? s.title}
              onClick={() => {
                setTour(false);
                setScreenId(s.id);
              }}
            />
          ))}
          <button type="button" className="x-play" onClick={() => setTour((v) => !v)} aria-label={tour ? "pause" : "play"}>
            {tour ? <PauseIcon size={14} weight="fill" /> : <PlayIcon size={14} weight="fill" />}
          </button>
        </div>
      </section>
    </div>
  );
}
