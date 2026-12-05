"use client";

import { useEffect, useRef, useState } from "react";
import { MicrophoneStageIcon, PlayIcon, StopIcon, SparkleIcon, CaretDownIcon } from "@phosphor-icons/react";
import { postJson } from "@/lib/client";
import type { AppSpec } from "@/lib/spec";
import type { Copy, UiLang } from "@/lib/i18n";

type Pack = {
  scores: { criterion: "impact" | "innovation" | "feasibility" | "safety" | "ux"; score: number; why: string }[];
  fixes: { title: string; request: string }[];
  script: { screenId: string; line: string }[];
  questions: { q: string; a: string }[];
};

/** Seconds a spoken line takes: about 2.3 words per second, never under 4 s. */
const lineSeconds = (line: string) => Math.max(4, Math.round(line.split(/\s+/).length / 2.3));

/**
 * "Ready to pitch": a judge's score on five criteria, the three fixes that raise
 * it most (applied in one tap), a 60-second script that drives the phone through
 * the screens as it plays, and the questions judges will likely ask.
 */
export function PitchPanel({
  spec,
  idea,
  lang,
  t,
  version,
  headers,
  busy,
  onBusy,
  onError,
  onApply,
  onGo,
  onCaption,
}: {
  spec: AppSpec;
  idea: string;
  lang: UiLang;
  t: Copy;
  /** Changes whenever the app changes, so an old pitch pack is marked stale. */
  version: number;
  headers: () => Record<string, string>;
  busy: boolean;
  onBusy: (b: boolean) => void;
  onError: (e: unknown) => void;
  onApply: (request: string) => void;
  onGo: (screenId: string) => void;
  onCaption: (line: string | null) => void;
}) {
  const [pack, setPack] = useState<Pack | null>(null);
  const [packVersion, setPackVersion] = useState(-1);
  const [playing, setPlaying] = useState(-1);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stale = pack !== null && packVersion !== version;

  const stop = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    setPlaying(-1);
    onCaption(null);
  };

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const play = (i: number) => {
    if (!pack || i >= pack.script.length) return stop();
    const l = pack.script[i];
    setPlaying(i);
    onGo(l.screenId);
    onCaption(l.line);
    timer.current = setTimeout(() => play(i + 1), lineSeconds(l.line) * 1000);
  };

  async function prepare() {
    stop();
    onBusy(true);
    try {
      const res = await postJson<Pack>("/api/pitch", { spec, idea, lang }, headers());
      setPack(res);
      setPackVersion(version);
    } catch (e) {
      onError(e);
    } finally {
      onBusy(false);
    }
  }

  const avg = pack ? pack.scores.reduce((a, s) => a + s.score, 0) / pack.scores.length : 0;
  const total = pack ? pack.script.reduce((a, l) => a + lineSeconds(l.line), 0) : 0;

  return (
    <section className="s-card s-pitch">
      <h2>
        <MicrophoneStageIcon size={18} weight="bold" />
        {t.pitchTitle}
      </h2>
      <p>{t.pitchBody}</p>

      {(!pack || stale) && (
        <button type="button" className="s-primary" style={{ alignSelf: "flex-start" }} disabled={busy} onClick={prepare}>
          {busy ? <span className="s-spinner" style={{ borderColor: "rgba(255,255,255,.35)", borderBlockStartColor: "#fff" }} /> : <SparkleIcon size={16} weight="fill" />}
          {busy ? t.preparing : stale ? t.preparePitchAgain : t.preparePitch}
        </button>
      )}

      {pack && !stale && (
        <>
          <div className="s-score">
            <div className="s-score-total">
              <strong className="p-num">{avg.toFixed(1)}</strong>
              <span>/ 5</span>
              <small>{t.overall}</small>
            </div>
            <ul className="s-score-list">
              {pack.scores.map((s) => (
                <li key={s.criterion} title={s.why}>
                  <span className="s-score-name">{t[`crit_${s.criterion}` as keyof Copy]}</span>
                  <span className="s-score-bar" aria-label={`${s.score}/5`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <i key={n} data-on={n <= s.score ? "true" : undefined} />
                    ))}
                  </span>
                  <small dir="auto">{s.why}</small>
                </li>
              ))}
            </ul>
          </div>

          <div className="s-pitch-block">
            <h3>{t.topFixes}</h3>
            <ol className="s-fixes">
              {pack.fixes.map((f, i) => (
                <li key={i} dir="auto">
                  {f.title}
                </li>
              ))}
            </ol>
            <button
              type="button"
              className="s-secondary"
              disabled={busy}
              onClick={() => onApply(pack.fixes.map((f, i) => `${i + 1}) ${f.request}`).join("\n"))}
            >
              <SparkleIcon size={15} weight="fill" />
              {t.applyFixes}
            </button>
          </div>

          <div className="s-pitch-block">
            <div className="s-pitch-row">
              <h3>
                {t.script} <span className="p-num s-muted">· {total} {lang === "ar" ? "ث" : "s"}</span>
              </h3>
              {playing >= 0 ? (
                <button type="button" className="s-secondary" onClick={stop}>
                  <StopIcon size={14} weight="fill" />
                  {t.stopDemo}
                </button>
              ) : (
                <button type="button" className="s-primary" onClick={() => play(0)}>
                  <PlayIcon size={14} weight="fill" />
                  {t.playDemo}
                </button>
              )}
            </div>
            <ol className="s-script">
              {pack.script.map((l, i) => (
                <li key={i} data-now={playing === i ? "true" : undefined} dir="auto">
                  <button type="button" onClick={() => (playing >= 0 ? play(i) : onGo(l.screenId))}>
                    {l.line}
                  </button>
                </li>
              ))}
            </ol>
          </div>

          <div className="s-pitch-block">
            <h3>{t.judgeQuestions}</h3>
            {pack.questions.map((q, i) => (
              <details key={i} className="s-qa">
                <summary dir="auto">
                  {q.q}
                  <CaretDownIcon size={14} weight="bold" />
                </summary>
                <p dir="auto">{q.a}</p>
              </details>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
