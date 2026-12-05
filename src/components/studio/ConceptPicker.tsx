"use client";

import { ArrowLeftIcon, ArrowRightIcon } from "@phosphor-icons/react";
import { Phone } from "@/components/prototype/Phone";
import { SkeletonBlocks } from "@/components/prototype/Phone";
import { PhoneFit } from "./PhoneFit";
import { AppLogo } from "@/components/AppLogo";
import { THEME_TOKENS, themeVars } from "@/lib/themes";
import type { Copy, UiLang } from "@/lib/i18n";
import type { Concept } from "@/lib/spec";

/** Three directions side by side (a swipeable row on phones). Each slot fills in as it streams. */
export function ConceptPicker({
  concepts,
  loading,
  onChoose,
  lang,
  t,
}: {
  concepts: (Concept | null)[];
  loading: boolean;
  onChoose: (c: Concept) => void;
  lang: UiLang;
  t: Copy;
}) {
  const Arrow = lang === "ar" ? ArrowLeftIcon : ArrowRightIcon;
  return (
    <div className="s-concepts">
      {[0, 1, 2].filter((i) => loading || concepts[i]).map((i) => {
        const c = concepts[i];
        const accent = c ? THEME_TOKENS[c.meta.theme].accent : undefined;
        return (
          <article key={i} className="s-concept" data-ready={c ? "true" : undefined} style={{ animationDelay: `${i * 80}ms` }}>
            <header className="s-concept-head">
              {c ? (
                <>
                  <span className="s-concept-tags">
                    <span className="s-tag" style={{ color: accent, borderColor: accent }}>
                      {t[`lens_${c.lens}` as keyof Copy]}
                    </span>
                    <span className="s-tag s-tag-soft">{t[`style_${c.meta.style}` as keyof Copy]}</span>
                  </span>
                  <span className="s-concept-name">
                    <AppLogo meta={c.meta} size={34} />
                    <h3 dir="auto">{c.meta.name}</h3>
                  </span>
                  <p dir="auto">{c.why}</p>
                </>
              ) : (
                <>
                  <span className="s-skel-line" style={{ inlineSize: "40%" }} />
                  <span className="s-skel-line" style={{ inlineSize: "60%", blockSize: 20 }} />
                  <span className="s-skel-line" style={{ inlineSize: "90%" }} />
                </>
              )}
            </header>
            <div className="s-concept-phone">
              <PhoneFit reserve={330} share={3.3}>
                {c ? (
                  <Phone spec={{ ...c.meta, screens: [c.home] }} screenId="home" onScreenChange={() => {}} />
                ) : (
                  <div className="p-device" dir={lang === "ar" ? "rtl" : "ltr"} style={themeVars("slate") as React.CSSProperties}>
                    <div className="p-screen">
                      <div className="p-statusbar" />
                      <div className="p-scroll">{loading ? <SkeletonBlocks /> : null}</div>
                    </div>
                  </div>
                )}
              </PhoneFit>
            </div>
            <button type="button" className="s-primary s-concept-cta" disabled={!c} onClick={() => c && onChoose(c)}>
              {t.chooseThis}
              <Arrow size={16} weight="bold" />
            </button>
          </article>
        );
      })}
    </div>
  );
}
