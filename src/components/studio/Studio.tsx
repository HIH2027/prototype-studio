"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowCounterClockwiseIcon, ArrowClockwiseIcon, CursorClickIcon, PencilSimpleIcon, ShareNetworkIcon, ShieldCheckIcon,
  UserFocusIcon, WarningCircleIcon, ClockCounterClockwiseIcon, LockSimpleIcon, PlusIcon, TranslateIcon, SparkleIcon,
} from "@phosphor-icons/react";
import { Phone, type Lens } from "@/components/prototype/Phone";
import { Icon } from "@/components/Icon";
import { AppLogo } from "@/components/AppLogo";
import { Composer } from "./Composer";
import { PhoneFit } from "./PhoneFit";
import { ShareDialog } from "./ShareDialog";
import { ConceptPicker } from "./ConceptPicker";
import { PitchPanel } from "./PitchPanel";
import { useAttachments } from "./Attachments";
import { UI, type UiLang } from "@/lib/i18n";
import { STARTERS } from "@/lib/starters";
import { PERSONAS } from "@/lib/personas";
import { THEME_TOKENS } from "@/lib/themes";
import { DEMO_SPEC } from "@/lib/fixtures";
import { ApiError, postJson, setAt, streamEvents } from "@/lib/client";
import { parseSpec, type AppSpec, type Concept, type Meta, type Screen } from "@/lib/spec";

type Phase = "compose" | "concepts" | "building" | "ready";
type Finding = { title: string; detail: string; severity: "high" | "medium" | "low"; screenId?: string };
type LogItem = { kind: "build" | "change"; text: string };

const DRAFT_KEY = "ps:draft:v1";
const CODE_KEY = "ps:code";

export function Studio({ initialLang }: { initialLang?: UiLang }) {
  const [lang, setLang] = useState<UiLang>(initialLang ?? "ar");
  const t = UI[lang];
  const [phase, setPhase] = useState<Phase>("compose");
  const [idea, setIdea] = useState("");
  const [change, setChange] = useState("");
  const [meta, setMeta] = useState<Meta | null>(null);
  const [screens, setScreens] = useState<Screen[]>([]);
  const [screenId, setScreenId] = useState("");
  const [mode, setMode] = useState<"use" | "edit">("use");
  const [lens, setLens] = useState<Lens>("none");
  const [busy, setBusy] = useState<null | "explore" | "build" | "change" | "review" | "safety" | "share" | "pitch">(null);
  const [caption, setCaption] = useState<string | null>(null);
  const [concepts, setConcepts] = useState<(Concept | null)[]>([null, null, null]);
  const [next, setNext] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [needCode, setNeedCode] = useState(false);
  const [code, setCode] = useState("");
  const [undo, setUndo] = useState<AppSpec[]>([]);
  const [redo, setRedo] = useState<AppSpec[]>([]);
  const [original, setOriginal] = useState<AppSpec | null>(null);
  const [log, setLog] = useState<LogItem[]>([]);
  const [fresh, setFresh] = useState<Set<string>>(new Set());
  const [persona, setPersona] = useState<string | null>(null);
  const [findings, setFindings] = useState<Finding[] | null>(null);
  const [safety, setSafety] = useState<Finding[] | null>(null);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const abort = useRef<AbortController | null>(null);

  const spec: AppSpec | null = useMemo(
    () => (meta && screens.length ? { ...meta, screens } : null),
    [meta, screens],
  );
  // A cheap fingerprint of the app, so panels can tell when their results are stale.
  const version = useMemo(() => {
    const str = spec ? JSON.stringify(spec) : "";
    let h = 0;
    for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
    return h;
  }, [spec]);

  // Restore language, access code, and the last prototype from this browser.
  // This reads browser-only storage once after hydration, so it can't be a
  // lazy initial state (the server render has no localStorage).
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    const params = new URLSearchParams(window.location.search);
    const urlLang = params.get("lang");
    const stored = localStorage.getItem("ps:lang");
    if (urlLang === "en" || urlLang === "ar") setLang(urlLang);
    else if (stored === "en" || stored === "ar") setLang(stored);
    else if (!navigator.language.toLowerCase().startsWith("ar") && !initialLang) setLang("en");
    setCode(localStorage.getItem(CODE_KEY) ?? "");
    if (params.get("demo") === "1") {
      load(DEMO_SPEC);
      return;
    }
    try {
      const saved = parseSpec(JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "null"));
      if (saved) load(saved);
    } catch {}
    /* eslint-enable react-hooks/set-state-in-effect */
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  useEffect(() => {
    if (spec && phase === "ready") localStorage.setItem(DRAFT_KEY, JSON.stringify(spec));
  }, [spec, phase]);

  function load(s: AppSpec) {
    const { screens: sc, ...m } = s;
    setMeta(m);
    setScreens(sc);
    setScreenId(sc[0]?.id ?? "");
    setPhase("ready");
  }

  const headers = useCallback((): Record<string, string> => (code ? { "x-access-code": code } : {}), [code]);
  const att = useAttachments({ t, lang, headers, onError: (e) => explain(e) });

  function explain(e: unknown) {
    if (e instanceof DOMException && e.name === "AbortError") return;
    if (e instanceof ApiError) {
      if (e.code === "access_required" || e.code === "access_denied") {
        setNeedCode(true);
        setError(t.accessCodeHint);
        return;
      }
      if (e.code === "rate_limited") return setError(t.errorRate);
      if (e.code === "not_configured") return setError(t.errorKey);
      if (e.code === "too_short") return setError(t.errorShort);
      if (e.message && e.code === "model_refused") return setError(e.message);
    }
    setError(t.errorGeneric);
  }

  /** Step 1: three different directions for the idea, streamed into the picker. */
  async function explore(prompt: string, fresh = false) {
    const text = prompt.trim();
    if (text.length < 12) return setError(t.errorShort);
    setError(null);
    abort.current?.abort();
    const ctl = new AbortController();
    abort.current = ctl;
    setBusy("explore");
    setPhase("concepts");
    setConcepts([null, null, null]);
    let got = 0;
    try {
      await streamEvents(
        "/api/concepts",
        { prompt: text, lang, fresh, ...att.payload },
        (ev) => {
          if (ev.type === "concept") {
            got++;
            setConcepts((cs) => cs.map((c, i) => (i === ev.index ? ev.concept : c)));
          } else if (ev.type === "error") throw new ApiError(ev.code ?? "stream", ev.message);
        },
        ctl.signal,
        headers(),
      );
      if (!got) throw new ApiError("empty", "");
    } catch (e) {
      explain(e);
      if (!got) setPhase("compose");
    } finally {
      setBusy(null);
    }
  }

  async function build(prompt: string, concept?: Concept) {
    const text = prompt.trim();
    if (text.length < 12) return setError(t.errorShort);
    setError(null);
    abort.current?.abort();
    const ctl = new AbortController();
    abort.current = ctl;
    const before = spec;
    setBusy("build");
    setPhase("building");
    setMeta(null);
    setScreens([]);
    setScreenId("");
    setFindings(null);
    setSafety(null);
    setPersona(null);
    setLens("none");
    setMode("use");
    setNext([]);
    let got = 0;
    try {
      await streamEvents(
        "/api/generate",
        { mode: "create", prompt: text, lang, concept, ...att.payload },
        (ev) => {
          if (ev.type === "meta") setMeta(ev.meta);
          else if (ev.type === "next") setNext(ev.items);
          else if (ev.type === "screen") {
            got++;
            setScreens((s) => (s.some((x) => x.id === ev.screen.id) ? s : [...s, ev.screen]));
            setScreenId((cur) => cur || ev.screen.id);
          } else if (ev.type === "error") throw new ApiError(ev.code ?? "stream", ev.message);
        },
        ctl.signal,
        headers(),
      );
      if (!got) throw new ApiError("empty", "");
      if (before) setUndo((u) => [...u.slice(-29), before]); setRedo([]);
      setLog([{ kind: "build", text }]);
      att.clear();
      setOriginal(null); setRedo([]);
      setPhase("ready");
    } catch (e) {
      explain(e);
      if (got) setPhase("ready");
      else if (before) load(before);
      else setPhase("compose");
    } finally {
      setBusy(null);
    }
  }

  async function applyChange(instruction: string) {
    const text = instruction.trim();
    if (!spec || text.length < 3) return;
    setError(null);
    const ctl = new AbortController();
    abort.current = ctl;
    const before = spec;
    const seen: string[] = [];
    setBusy("change");
    try {
      await streamEvents(
        "/api/generate",
        { mode: "edit", instruction: text, spec: before, lang, focus: screenId, ...att.payload },
        (ev) => {
          if (ev.type === "meta") setMeta(ev.meta);
          else if (ev.type === "next") setNext(ev.items);
          else if (ev.type === "screen") {
            seen.push(ev.screen.id);
            setScreens((s) => {
              const i = s.findIndex((x) => x.id === ev.screen.id);
              if (i < 0) return [...s, ev.screen];
              if (JSON.stringify(s[i]) === JSON.stringify(ev.screen)) return s;
              setFresh((f) => new Set(f).add(ev.screen.id));
              const next = [...s];
              next[i] = ev.screen;
              return next;
            });
            if (!before.screens.some((x) => x.id === ev.screen.id)) {
              setFresh((f) => new Set(f).add(ev.screen.id));
              setScreenId(ev.screen.id);
            }
          } else if (ev.type === "error") throw new ApiError(ev.code ?? "stream", ev.message);
        },
        ctl.signal,
        headers(),
      );
      if (!seen.length) throw new ApiError("empty", "");
      // Screens the model left out of its answer were removed on purpose; keep its order.
      setScreens((s) => {
        const ordered = seen.map((id) => s.find((x) => x.id === id)).filter(Boolean) as Screen[];
        return ordered.length ? ordered : s;
      });
      setScreenId((cur) => (seen.includes(cur) ? cur : seen[0]));
      setUndo((u) => [...u.slice(-29), before]); setRedo([]);
      setOriginal((o) => o ?? before);
      setLog((l) => [...l, { kind: "change", text }]);
      att.clear();
      setChange("");
      setFindings(null);
      setSafety(null);
      setTimeout(() => setFresh(new Set()), 1400);
    } catch (e) {
      explain(e);
      load(before);
    } finally {
      setBusy(null);
    }
  }

  function onEdit(path: (string | number)[], value: string) {
    if (!spec) return;
    setUndo((u) => [...u.slice(-29), spec]); setRedo([]);
    setOriginal((o) => o ?? spec);
    const next = parseSpec(setAt(spec, path, value));
    if (next) {
      const { screens: sc, ...m } = next;
      setMeta(m);
      setScreens(sc);
    }
  }

  function show(s: AppSpec) {
    const { screens: sc, ...m } = s;
    setMeta(m);
    setScreens(sc);
    if (!sc.some((x) => x.id === screenId)) setScreenId(sc[0]?.id ?? "");
  }

  function doUndo() {
    const prev = undo[undo.length - 1];
    if (!prev || !spec) return;
    setUndo((u) => u.slice(0, -1));
    setRedo((r) => [...r, spec]);
    show(prev);
  }

  function doRedo() {
    const next = redo[redo.length - 1];
    if (!next || !spec) return;
    setRedo((r) => r.slice(0, -1));
    setUndo((u) => [...u, spec]);
    show(next);
  }

  /** Back to the app exactly as it was first built; undoable like any other step. */
  function toOriginal() {
    if (!original || !spec) return;
    setUndo((u) => [...u.slice(-29), spec]);
    setRedo([]);
    show(original);
  }

  async function review(kind: "persona" | "safety", personaId?: string) {
    if (!spec) return;
    setError(null);
    setBusy(kind === "persona" ? "review" : "safety");
    try {
      const res = await postJson<{ findings: Finding[] }>(
        "/api/review",
        { kind, persona: personaId, spec, lang },
        headers(),
      );
      if (kind === "persona") setFindings(res.findings);
      else setSafety(res.findings);
    } catch (e) {
      explain(e);
    } finally {
      setBusy(null);
    }
  }

  async function share() {
    if (!spec) return;
    setBusy("share");
    setError(null);
    try {
      const res = await postJson<{ url: string }>("/api/share", { spec }, headers());
      setShareUrl(new URL(res.url, window.location.origin).toString());
    } catch (e) {
      explain(e);
    } finally {
      setBusy(null);
    }
  }

  function reset() {
    abort.current?.abort();
    setPhase("compose");
    setMeta(null);
    setScreens([]);
    setLog([]);
    setUndo([]);
    setRedo([]);
    setOriginal(null);
    setFindings(null);
    setSafety(null);
    setPersona(null);
    setLens("none");
    setError(null);
    setNext([]);
    setConcepts([null, null, null]);
    localStorage.removeItem(DRAFT_KEY);
  }

  const theme = meta ? THEME_TOKENS[meta.theme] : THEME_TOKENS.navy;
  const building = phase === "building";

  return (
    <div className="s-shell" data-phase={phase}>
      <aside className="s-panel">
        <div className="s-panel-inner">
          <div className="s-top">
            <button type="button" className="s-brand" onClick={reset}>
              <span className="s-logo" aria-hidden="true">
                <Logo />
              </span>
              <span>
                <span className="s-brand-name">{t.brand}</span>
                <span className="s-brand-sub">{t.brandSub}</span>
              </span>
            </button>
            <button
              type="button"
              className="s-ghost"
              onClick={() => {
                // Persist only on an explicit choice, so a mount-time write can never
                // overwrite the saved preference before it is read.
                const next = lang === "ar" ? "en" : "ar";
                localStorage.setItem("ps:lang", next);
                setLang(next);
              }}
            >
              <TranslateIcon size={17} />
              {t.language}
            </button>
          </div>

          {needCode && (
            <div className="s-card">
              <h2>
                <LockSimpleIcon size={18} weight="bold" />
                {t.accessCode}
              </h2>
              <p>{t.accessCodeHint}</p>
              <form
                style={{ display: "flex", gap: 8 }}
                onSubmit={(e) => {
                  e.preventDefault();
                  localStorage.setItem(CODE_KEY, code.trim());
                  setNeedCode(false);
                  setError(null);
                }}
              >
                <input
                  className="p-input"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  autoComplete="off"
                  dir="ltr"
                  style={{ fontFamily: "var(--font-mono)" }}
                />
                <button className="s-primary" type="submit" disabled={!code.trim()}>
                  OK
                </button>
              </form>
            </div>
          )}

          {phase === "compose" ? (
            <>
              <section className="s-hero">
                <h1>{t.heroTitle}</h1>
                <p>{t.heroBody}</p>
              </section>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <Composer
                  value={idea}
                  onChange={setIdea}
                  onSubmit={() => explore(idea)}
                  busy={busy === "explore" || busy === "build" || att.uploading}
                  tools={att.button}
                  attachments={att.chips}
                  placeholder={t.placeholder}
                  submitLabel={t.build}
                  busyLabel={t.building}
                  lang={lang}
                  t={t}
                />
                {error && <ErrorNote text={error} />}
              </div>
              <section>
                <h2 className="s-section-title">{t.startersTitle}</h2>
                <div className="s-starters">
                  {STARTERS.map((s) => (
                    <button key={s.id} type="button" className="s-starter" onClick={() => setIdea(s.prompt[lang])}>
                      <span className="s-starter-icon">
                        <Icon name={s.icon} size={18} weight="duotone" />
                      </span>
                      {s.title[lang]}
                    </button>
                  ))}
                </div>
              </section>
            </>
          ) : phase === "concepts" ? (
            <>
              <section className="s-hero s-hero-sm">
                <h1>{t.conceptsTitle}</h1>
                <p>{t.conceptsBody}</p>
              </section>
              <blockquote className="s-idea" dir="auto">{idea}</blockquote>
              {busy === "explore" && (
                <div className="s-ticker" aria-live="polite">
                  <span className="s-spinner" />
                  {t.exploring}
                </div>
              )}
              {error && <ErrorNote text={error} />}
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button type="button" className="s-secondary" disabled={busy === "explore"} onClick={() => explore(idea, true)}>
                  <ArrowClockwiseIcon size={16} weight="bold" />
                  {t.moreConcepts}
                </button>
                <button
                  type="button"
                  className="s-ghost"
                  onClick={() => {
                    abort.current?.abort();
                    setBusy(null);
                    setPhase("compose");
                  }}
                >
                  <PencilSimpleIcon size={16} />
                  {t.editIdea}
                </button>
              </div>
            </>
          ) : (
            <>
              <section className="s-app-head">
                {meta ? (
                  <AppLogo meta={meta} size={48} />
                ) : (
                  <span className="s-app-mark" style={{ background: theme.accent }}>
                    <span className="s-spinner" />
                  </span>
                )}
                <div style={{ minInlineSize: 0 }}>
                  <h1 className="s-app-name" dir="auto">{meta?.name ?? t.building}</h1>
                  {meta?.tagline && <p className="s-app-tag" dir="auto">{meta.tagline}</p>}
                </div>
              </section>

              {building ? (
                <div className="s-ticker" aria-live="polite">
                  <span className="s-spinner" />
                  {!meta ? t.planning : t.writingScreen.replace("{n}", String(screens.length + 1))}
                </div>
              ) : (
                <>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    <Composer
                      value={change}
                      onChange={setChange}
                      onSubmit={() => applyChange(change)}
                      busy={busy === "change" || att.uploading}
                      tools={att.button}
                      attachments={att.chips}
                      compact
                      placeholder={t.changePlaceholder}
                      submitLabel={t.apply}
                      busyLabel={t.applying}
                      lang={lang}
                      t={t}
                    />
                    {error && <ErrorNote text={error} />}
                    {next.length > 0 && busy !== "change" && (
                      <div className="s-next">
                        <span className="s-next-title">{t.nextTitle}</span>
                        {next.map((n, i) => (
                          <button key={i} type="button" className="s-next-chip" dir="auto" onClick={() => applyChange(n)}>
                            <SparkleIcon size={14} weight="fill" />
                            {n}
                          </button>
                        ))}
                      </div>
                    )}
                    {log.length > 0 && (
                      <ul className="s-log">
                        {log.map((l, i) => (
                          <li key={i} data-kind={l.kind} dir="auto">
                            {l.text}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {spec && (
                    <PitchPanel
                      spec={spec}
                      idea={idea}
                      lang={lang}
                      t={t}
                      version={version}
                      headers={headers}
                      busy={busy === "pitch"}
                      onBusy={(b) => setBusy(b ? "pitch" : null)}
                      onError={explain}
                      onApply={(r) => applyChange(r)}
                      onGo={setScreenId}
                      onCaption={setCaption}
                    />
                  )}

                  <section className="s-card">
                    <h2>
                      <UserFocusIcon size={18} weight="bold" />
                      {t.personas}
                    </h2>
                    <p>{t.personasBody}</p>
                    <div className="s-personas">
                      {PERSONAS.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          className="s-persona"
                          aria-pressed={persona === p.id}
                          disabled={busy === "review"}
                          onClick={() => {
                            // Step into the app as this person; the expert analysis is opt-in.
                            if (persona === p.id) {
                              setPersona(null);
                              setLens("none");
                            } else {
                              setPersona(p.id);
                              setLens(p.lens);
                            }
                            setFindings(null);
                            setMode("use");
                          }}
                        >
                          <strong>{p.name[lang]}</strong>
                          <small>{p.brief[lang]}</small>
                        </button>
                      ))}
                    </div>
                    {persona && !findings && busy !== "review" && (
                      <button type="button" className="s-secondary" style={{ alignSelf: "flex-start" }} onClick={() => review("persona", persona)}>
                        <SparkleIcon size={15} weight="fill" />
                        {t.showAnalysis}
                      </button>
                    )}
                    {busy === "review" && (
                      <div className="s-ticker">
                        <span className="s-spinner" />
                        {t.reviewing}
                      </div>
                    )}
                    {findings && <Findings items={findings} t={t} onGo={setScreenId} ids={screens.map((s) => s.id)} />}
                  </section>

                  <section className="s-card">
                    <h2>
                      <ShieldCheckIcon size={18} weight="bold" />
                      {t.safety}
                    </h2>
                    <p>{t.safetyBody}</p>
                    {busy === "safety" ? (
                      <div className="s-ticker">
                        <span className="s-spinner" />
                        {t.reviewing}
                      </div>
                    ) : (
                      !safety && (
                        <button type="button" className="s-secondary" style={{ alignSelf: "flex-start" }} onClick={() => review("safety")}>
                          {t.runSafety}
                        </button>
                      )
                    )}
                    {safety && <Findings items={safety} t={t} onGo={setScreenId} ids={screens.map((s) => s.id)} />}
                  </section>
                </>
              )}

              <div className="s-foot">
                <button type="button" className="s-ghost" onClick={reset} style={{ paddingInline: 0 }}>
                  <PlusIcon size={15} weight="bold" />
                  {t.newIdea}
                </button>
                <span>{t.prototypeNote}</span>
              </div>
            </>
          )}

          {phase === "compose" && (
            <div className="s-foot">
              <span>{t.madeFor}</span>
              <span style={{ display: "flex", gap: 14 }}>
                <a href="https://github.com/HIH2027/prototype-studio/tree/master/hackathon-kit#readme" target="_blank" rel="noreferrer">
                  {t.kit}
                </a>
                <a href="https://github.com/HIH2027/prototype-studio" target="_blank" rel="noreferrer" className="lat">
                  GitHub
                </a>
              </span>
            </div>
          )}
        </div>
      </aside>

      <main className="s-stage" data-fit>
        {phase === "compose" ? (
          <div className="s-empty-stage">
            <PhoneFit reserve={60}>
              <Phone spec={DEMO_SPEC_FOR(lang)} screenId={DEMO_SPEC_FOR(lang).screens[0].id} onScreenChange={() => {}} className="s-demo-phone" />
            </PhoneFit>
          </div>
        ) : phase === "concepts" ? (
          <ConceptPicker
            concepts={concepts}
            loading={busy === "explore"}
            lang={lang}
            t={t}
            onChoose={(c) => {
              setConcepts([null, null, null]);
              build(idea, c);
            }}
          />
        ) : (
          <>
            <div className="s-toolbar">
              <div className="s-seg" role="group">
                <button type="button" aria-pressed={mode === "use"} onClick={() => setMode("use")}>
                  <CursorClickIcon size={16} weight="bold" />
                  {t.use}
                </button>
                <button type="button" aria-pressed={mode === "edit"} onClick={() => setMode("edit")} disabled={building}>
                  <PencilSimpleIcon size={16} weight="bold" />
                  {t.edit}
                </button>
              </div>
              <div className="s-tool-group">
                <div className="s-seg" role="group" aria-label={t.lens}>
                  {(["none", "large", "lowvision"] as Lens[]).map((l) => (
                    <button key={l} type="button" aria-pressed={lens === l} onClick={() => setLens(l)}>
                      {l === "none" ? t.lensNone : l === "large" ? t.lensLarge : t.lensLow}
                    </button>
                  ))}
                </div>
                <button type="button" className="s-secondary" onClick={doUndo} disabled={!undo.length || !!busy} aria-label={t.undo} title={t.undo}>
                  <ArrowCounterClockwiseIcon size={16} weight="bold" />
                  <span className="s-btn-label">{t.undo}</span>
                </button>
                <button type="button" className="s-secondary" onClick={doRedo} disabled={!redo.length || !!busy} aria-label={t.redo} title={t.redo}>
                  <ArrowClockwiseIcon size={16} weight="bold" />
                  <span className="s-btn-label">{t.redo}</span>
                </button>
                <button type="button" className="s-secondary" onClick={toOriginal} disabled={!original || !undo.length || !!busy} aria-label={t.original} title={t.original}>
                  <ClockCounterClockwiseIcon size={16} weight="bold" />
                  <span className="s-btn-label">{t.original}</span>
                </button>
                <button type="button" className="s-primary" onClick={share} disabled={!spec || building || busy === "share"}>
                  <ShareNetworkIcon size={17} weight="bold" />
                  {busy === "share" ? t.sharing : t.share}
                </button>
              </div>
            </div>

            <div className="s-stage-main">
              <div className="s-phone-slot">
                <PhoneFit>
                  {meta && screens.length ? (
                    <Phone
                      spec={{ ...meta, screens }}
                      screenId={screenId}
                      onScreenChange={setScreenId}
                      editable={mode === "edit" && !busy}
                      onEdit={onEdit}
                      lens={lens}
                      building={building}
                    />
                  ) : (
                    <Phone
                      spec={{ ...(meta ?? DEMO_SPEC_FOR(lang)), lang: meta?.lang ?? lang, screens: [] } as unknown as AppSpec}
                      screenId=""
                      onScreenChange={() => {}}
                      building
                    />
                  )}
                </PhoneFit>
              </div>
              <nav className="s-strip" aria-label={t.screens}>
                <p className="s-strip-title">{t.screens}</p>
                {screens.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-current={s.id === screenId}
                    data-fresh={fresh.has(s.id) ? "true" : undefined}
                    onClick={() => setScreenId(s.id)}
                    dir="auto"
                  >
                    <span className="s-strip-num">{i + 1}</span>
                    {s.label ?? s.title}
                  </button>
                ))}
                {building && (
                  <span className="s-strip-pending">
                    <span className="s-spinner" />
                    {t.building}
                  </span>
                )}
              </nav>
            </div>
            {persona && !caption && (() => {
              const p = PERSONAS.find((x) => x.id === persona);
              return p ? (
                <div className="s-persona-banner" role="status">
                  <UserFocusIcon size={18} weight="bold" />
                  <span>
                    <strong>{t.youAre.replace("{name}", p.name[lang])}</strong>
                    <small>{p.experience[lang]}</small>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setPersona(null);
                      setLens("none");
                    }}
                  >
                    {t.exitPersona}
                  </button>
                </div>
              ) : null;
            })()}
            {caption && (
              <div className="s-caption" dir="auto" aria-live="polite">
                {caption}
              </div>
            )}
            {mode === "edit" && !building && !caption && !persona && (
              <div className="s-edit-banner">
                <PencilSimpleIcon size={15} weight="bold" />
                {t.editHint}
              </div>
            )}
          </>
        )}
      </main>
      <ShareDialog url={shareUrl} onClose={() => setShareUrl(null)} t={t} />
    </div>
  );
}

const DEMO_EN: AppSpec = {
  ...DEMO_SPEC,
  name: "MyMeds",
  lang: "en",
  screens: [
    {
      id: "home",
      title: "Good morning, Abu Khalid",
      blocks: [
        { type: "hero", icon: "pill", eyebrow: "Next dose in 20 minutes", title: "Metformin 500 mg", body: "One tablet with breakfast" },
        { type: "button", label: "I took it", icon: "check", style: "primary" },
        { type: "stats", items: [{ label: "Adherence this week", value: "92", unit: "%", status: "good" }, { label: "Doses today", value: "2/4" }] },
        {
          type: "list",
          title: "Today",
          items: [
            { title: "Metformin 500 mg", meta: "8:00 am · with food", icon: "pill", status: "good" },
            { title: "Amlodipine 5 mg", meta: "9:00 am", icon: "heart", status: "good" },
            { title: "Metformin 500 mg", meta: "8:00 pm · with food", icon: "pill", badge: "Next" },
          ],
        },
      ],
    },
  ],
};
function DEMO_SPEC_FOR(lang: UiLang): AppSpec {
  return lang === "ar" ? DEMO_SPEC : DEMO_EN;
}

function ErrorNote({ text }: { text: string }) {
  return (
    <div className="s-error" role="alert">
      <WarningCircleIcon size={18} weight="bold" />
      <span>{text}</span>
    </div>
  );
}

function Findings({
  items,
  t,
  onGo,
  ids,
}: {
  items: Finding[];
  t: (typeof UI)[UiLang];
  onGo: (id: string) => void;
  ids: string[];
}) {
  if (!items.length) return <p className="s-note">{t.noFindings}</p>;
  return (
    <ul className="s-findings">
      {items.map((f, i) => (
        <li key={i} className="s-finding" data-sev={f.severity}>
          <span className="s-finding-sev" aria-hidden="true" />
          <strong dir="auto">{f.title}</strong>
          <p dir="auto">{f.detail}</p>
          {f.screenId && ids.includes(f.screenId) && (
            <button type="button" onClick={() => onGo(f.screenId!)}>
              {t.goToScreen}
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

function Logo() {
  // A phone outline with a pulse line: prototype + health, drawn on a 24 grid.
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="6" y="2.5" width="12" height="19" rx="3" />
      <path d="M8.5 12h2l1.2-2.6 1.6 5.2 1.2-2.6h1" />
    </svg>
  );
}
