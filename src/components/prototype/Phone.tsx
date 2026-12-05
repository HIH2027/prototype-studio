"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { AppSpec, Screen } from "@/lib/spec";
import { themeVars } from "@/lib/themes";
import { AppLogo } from "@/components/AppLogo";
import { Icon } from "@/components/Icon";
import { BlockView } from "./Blocks";
import { ProtoCtx, Txt, type Path } from "./context";
import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";

/**
 * How the phone simulates a person: large text, a cataract, someone who can't
 * read the language, an impatient user who quits after 3 taps, or a nurse who
 * only glances at the screen for 3 seconds at a time.
 */
export type Lens = "none" | "large" | "lowvision" | "noread" | "impatient" | "glance";

type Props = {
  spec: AppSpec;
  screenId: string;
  onScreenChange: (id: string) => void;
  editable?: boolean;
  onEdit?: (path: Path, value: string) => void;
  lens?: Lens;
  /** Show a skeleton screen after the last one while the model is still writing. */
  building?: boolean;
  /** Render without the device bezel (full-screen share view on phones). */
  bare?: boolean;
  className?: string;
};

export function Phone({
  spec,
  screenId,
  onScreenChange,
  editable = false,
  onEdit,
  lens = "none",
  building = false,
  bare = false,
  className,
}: Props) {
  const [history, setHistory] = useState<string[]>([]);
  const [nudge, setNudge] = useState(0);
  const [taps, setTaps] = useState(0);
  const [hidden, setHidden] = useState(false);
  const [lensFor, setLensFor] = useState(lens);
  // Reset a simulation whenever the lens changes (adjusting state during render).
  if (lensFor !== lens) {
    setLensFor(lens);
    setTaps(0);
    setHidden(false);
  }
  const scrollRef = useRef<HTMLDivElement>(null);
  const ids = useMemo(() => new Set(spec.screens.map((s) => s.id)), [spec.screens]);
  const index = Math.max(0, spec.screens.findIndex((s) => s.id === screenId));
  const screen: Screen | undefined = spec.screens[index];
  const tabs = spec.screens.filter((s) => s.tab);
  const showTabs = tabs.length >= 2 && !!screen?.tab;
  const rtl = spec.lang === "ar";

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [screenId]);

  // Glance: the screen is visible for 3 seconds, then the nurse looks away.
  useEffect(() => {
    if (lens !== "glance" || hidden) return;
    const id = setTimeout(() => setHidden(true), 3000);
    return () => clearTimeout(id);
  }, [lens, hidden, screenId]);

  const quit = lens === "impatient" && taps > 3;

  const navigate = (to?: string) => {
    if (!to || !ids.has(to)) {
      setNudge((n) => n + 1); // dead link: shake gently instead of failing silently
      return;
    }
    if (to === screenId) return;
    if (lens === "impatient") setTaps((n) => n + 1);
    setHistory((h) => [...h, screenId]);
    onScreenChange(to);
  };
  const back = () => {
    const prev = history[history.length - 1];
    if (prev && ids.has(prev)) {
      setHistory((h) => h.slice(0, -1));
      onScreenChange(prev);
    }
  };
  const canBack = history.length > 0 && !(showTabs && tabs[0]?.id === screenId);

  const ctx = {
    editable,
    onEdit,
    navigate,
    hasScreen: (id?: string) => !!id && ids.has(id),
    lang: spec.lang,
  };

  const BackIcon = rtl ? CaretRightIcon : CaretLeftIcon;

  return (
    <ProtoCtx.Provider value={ctx}>
      <div
        className={`p-device${bare ? " p-bare" : ""}${editable ? " p-editing" : ""} ${className ?? ""}`}
        data-lens={lens}
        data-style={spec.style ?? "clinical"}
        dir={rtl ? "rtl" : "ltr"}
        lang={spec.lang}
        style={themeVars(spec.theme) as React.CSSProperties}
      >
        <div className="p-screen" key={nudge ? `n${nudge}` : undefined} data-nudge={nudge ? "true" : undefined}>
          {!bare && (
            <div className="p-statusbar" aria-hidden="true">
              <span className="p-num">9:41</span>
              <span className="p-island" />
              <span className="p-sys">
                <svg width="17" height="11" viewBox="0 0 17 11"><rect x="0" y="7" width="3" height="4" rx="1" /><rect x="4.5" y="5" width="3" height="6" rx="1" /><rect x="9" y="2.5" width="3" height="8.5" rx="1" /><rect x="13.5" y="0" width="3" height="11" rx="1" /></svg>
                <svg width="24" height="11" viewBox="0 0 24 11"><rect x="0.5" y="0.5" width="20" height="10" rx="3" fill="none" stroke="currentColor" opacity=".45" /><rect x="2" y="2" width="15" height="7" rx="1.6" /><rect x="21.5" y="3.5" width="1.6" height="4" rx=".8" opacity=".45" /></svg>
              </span>
            </div>
          )}

          <header className="p-appbar">
            {canBack ? (
              <button type="button" className="p-back" onClick={back} aria-label={rtl ? "رجوع" : "Back"}>
                <BackIcon size={22} weight="bold" />
              </button>
            ) : (
              <AppLogo meta={spec} size={36} />
            )}
            <div className="p-appbar-title">
              {screen ? (
                <Txt as="h1" value={screen.title} path={["screens", index, "title"]} />
              ) : (
                <span className="p-skel p-skel-title" />
              )}
            </div>
          </header>

          <div className="p-scroll" ref={scrollRef}>
            {screen ? (
              <div className="p-blocks" key={screen.id}>
                {screen.blocks.map((b, i) => (
                  <div className="p-block" key={i} style={{ animationDelay: `${Math.min(i, 8) * 45}ms` }}>
                    <BlockView block={b} path={["screens", index, "blocks", i]} />
                  </div>
                ))}
              </div>
            ) : (
              <SkeletonBlocks />
            )}
            {building && screen && <div className="p-building-hint" />}
          </div>

          {showTabs && (
            <nav className="p-tabs">
              {tabs.slice(0, 5).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  aria-current={s.id === screenId ? "page" : undefined}
                  onClick={() => {
                    if (lens === "impatient" && s.id !== screenId) setTaps((n) => n + 1);
                    setHistory([]);
                    onScreenChange(s.id);
                  }}
                >
                  <Icon name={s.tab!} size={22} weight={s.id === screenId ? "fill" : "regular"} />
                  <span>{s.label ?? s.title}</span>
                </button>
              ))}
            </nav>
          )}
          {quit && (
            <div className="p-overlay" role="alert">
              <strong>{rtl ? "غادر التطبيق" : "He left the app"}</strong>
              <p>{rtl ? "احتاج أكثر من 3 ضغطات ولم يصل لما يريد." : "It took more than 3 taps to get what he wanted."}</p>
              <button type="button" className="p-btn p-btn-secondary" onClick={() => setTaps(0)}>
                {rtl ? "حاول مرة أخرى" : "Try again"}
              </button>
            </div>
          )}
          {lens === "glance" && hidden && (
            <button type="button" className="p-overlay p-overlay-glance" onClick={() => setHidden(false)}>
              <strong>{rtl ? "انشغلت بمريض آخر" : "Busy with another patient"}</strong>
              <p>{rtl ? "اضغط لتنظر 3 ثوانٍ" : "Tap to glance for 3 seconds"}</p>
            </button>
          )}
          {!bare && <span className="p-homebar" aria-hidden="true" />}
        </div>
      </div>
    </ProtoCtx.Provider>
  );
}

export function SkeletonBlocks() {
  return (
    <div className="p-blocks p-skeleton" aria-hidden="true">
      <span className="p-skel p-skel-hero" />
      <span className="p-skel p-skel-line" />
      <span className="p-skel p-skel-line p-skel-short" />
      <span className="p-skel p-skel-card" />
      <span className="p-skel p-skel-card" />
      <span className="p-skel p-skel-btn" />
    </div>
  );
}
