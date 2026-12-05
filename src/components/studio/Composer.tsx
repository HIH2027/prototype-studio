"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { MicrophoneIcon, StopIcon, ArrowUpIcon, ArrowLeftIcon, ArrowRightIcon } from "@phosphor-icons/react";
import { useSpeech } from "@/lib/useSpeech";
import type { Copy, UiLang } from "@/lib/i18n";

export function Composer({
  value,
  onChange,
  onSubmit,
  busy,
  compact = false,
  placeholder,
  submitLabel,
  busyLabel,
  lang,
  t,
  tools,
  attachments,
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  busy: boolean;
  compact?: boolean;
  placeholder: string;
  submitLabel: string;
  busyLabel: string;
  lang: UiLang;
  t: Copy;
  /** Extra buttons in the bar, next to the microphone (e.g. attach). */
  tools?: ReactNode;
  /** Attachment chips shown between the text and the bar. */
  attachments?: ReactNode;
}) {
  const valueRef = useRef(value);
  useLayoutEffect(() => {
    valueRef.current = value;
  });
  const speech = useSpeech(lang, (text) => {
    const cur = valueRef.current;
    onChange(cur ? `${cur.replace(/\s+$/, "")} ${text}` : text);
  });
  const Arrow = compact ? ArrowUpIcon : lang === "ar" ? ArrowLeftIcon : ArrowRightIcon;

  return (
    <form
      className={`s-composer${compact ? " s-compact" : ""}`}
      data-rec={speech.listening ? "true" : undefined}
      onSubmit={(e) => {
        e.preventDefault();
        if (speech.listening) speech.stop();
        if (!busy) onSubmit();
      }}
    >
      <label className="sr-only" htmlFor={compact ? "change" : "idea"}>
        {placeholder}
      </label>
      <textarea
        id={compact ? "change" : "idea"}
        value={speech.interim ? `${value}${value ? " " : ""}${speech.interim}` : value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={speech.listening ? t.listening : placeholder}
        readOnly={speech.listening}
        maxLength={1500}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
            e.preventDefault();
            if (!busy) onSubmit();
          }
        }}
        dir="auto"
      />
      {attachments}
      <div className="s-composer-bar">
        <span className="s-composer-tools">
        {speech.supported ? (
          <button
            type="button"
            className="s-mic"
            data-on={speech.listening ? "true" : undefined}
            onClick={() => (speech.listening ? speech.stop() : speech.start())}
            aria-pressed={speech.listening}
          >
            <span className="s-mic-dot">
              {speech.listening ? <StopIcon size={16} weight="fill" /> : <MicrophoneIcon size={19} weight="fill" />}
            </span>
            {speech.listening ? t.stop : t.speak}
          </button>
        ) : null}
        {tools}
        </span>
        <button type="submit" className="s-primary" disabled={busy || value.trim().length < 3}>
          {busy ? (
            <>
              <span className="s-spinner" style={{ borderColor: "rgba(255,255,255,.35)", borderBlockStartColor: "#fff" }} />
              {busyLabel}
            </>
          ) : (
            <>
              {submitLabel}
              <Arrow size={17} weight="bold" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
