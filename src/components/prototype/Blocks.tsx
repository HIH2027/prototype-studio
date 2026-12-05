"use client";

import { useEffect, useId, useState } from "react";
import { assetUrl, type Block } from "@/lib/spec";
import { STATUS_TOKENS } from "@/lib/themes";
import { Icon } from "@/components/Icon";
import { Txt, useProto, type Path } from "./context";
import { CaretLeftIcon, CaretRightIcon, PaperPlaneRightIcon } from "@phosphor-icons/react";

function Chevron() {
  const { lang } = useProto();
  return lang === "ar" ? (
    <CaretLeftIcon size={16} className="p-chev" aria-hidden="true" />
  ) : (
    <CaretRightIcon size={16} className="p-chev" aria-hidden="true" />
  );
}

function StatusDot({ status }: { status?: keyof typeof STATUS_TOKENS }) {
  if (!status) return null;
  const s = STATUS_TOKENS[status];
  return (
    <span className="p-status-chip" style={{ color: s.fg, background: s.bg }}>
      <Icon name={s.icon} size={13} weight="bold" />
    </span>
  );
}

export function BlockView({ block, path }: { block: Block; path: Path }) {
  const { navigate, hasScreen, lang } = useProto();
  const P = (...k: (string | number)[]) => [...path, ...k];

  switch (block.type) {
    case "hero":
      return (
        <section className={`p-hero${block.image ? " p-hero-has-img" : ""}`}>
          {block.image && <Img id={block.image} className="p-hero-img" alt="" />}
          {block.icon && !block.image && (
            <span className="p-hero-icon">
              <Icon name={block.icon} size={26} weight="duotone" />
            </span>
          )}
          {block.eyebrow && <Txt as="small" className="p-eyebrow" value={block.eyebrow} path={P("eyebrow")} />}
          <Txt as="h2" className="p-hero-title" value={block.title} path={P("title")} />
          {block.body && <Txt as="p" className="p-hero-body" value={block.body} path={P("body")} multiline />}
        </section>
      );

    case "text":
      return (
        <Txt
          as="p"
          className={`p-text${block.tone === "muted" ? " p-muted" : ""}`}
          value={block.body}
          path={P("body")}
          multiline
        />
      );

    case "stats":
      return (
        <div className={`p-stats p-stats-${Math.min(block.items.length, 3)}`}>
          {block.items.map((it, i) => (
            <div key={i} className="p-stat">
              <div className="p-stat-top">
                <Txt className="p-stat-label" value={it.label} path={P("items", i, "label")} />
                <StatusDot status={it.status} />
              </div>
              <div className="p-stat-value">
                <Txt as="strong" value={it.value} path={P("items", i, "value")} />
                {it.unit && <Txt as="small" value={it.unit} path={P("items", i, "unit")} />}
              </div>
            </div>
          ))}
        </div>
      );

    case "field":
      return <FieldView block={block} path={path} />;

    case "button": {
      const live = hasScreen(block.to);
      return (
        <button
          type="button"
          className={`p-btn p-btn-${block.style ?? "primary"}`}
          onClick={() => navigate(block.to)}
          data-dead={live ? undefined : "true"}
        >
          {block.icon && <Icon name={block.icon} size={19} weight="bold" />}
          <Txt value={block.label} path={P("label")} />
        </button>
      );
    }

    case "list":
      return (
        <section className="p-group">
          {block.title && <Txt as="h3" className="p-group-title" value={block.title} path={P("title")} />}
          <ul className="p-list">
            {block.items.map((it, i) => {
              const Row = (
                <>
                  {it.image ? (
                    <Img id={it.image} className="p-list-thumb" alt="" />
                  ) : (
                    it.icon && (
                      <span className="p-list-icon">
                        <Icon name={it.icon} size={20} weight="duotone" />
                      </span>
                    )
                  )}
                  <span className="p-list-main">
                    <Txt className="p-list-title" value={it.title} path={P("items", i, "title")} />
                    {it.meta && <Txt as="small" className="p-list-meta" value={it.meta} path={P("items", i, "meta")} />}
                  </span>
                  {it.badge && <Txt className="p-badge" value={it.badge} path={P("items", i, "badge")} />}
                  <StatusDot status={it.status} />
                  {it.to && hasScreen(it.to) && <Chevron />}
                </>
              );
              return (
                <li key={i}>
                  {it.to && hasScreen(it.to) ? (
                    <button type="button" className="p-list-row" onClick={() => navigate(it.to)}>
                      {Row}
                    </button>
                  ) : (
                    <div className="p-list-row">{Row}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      );

    case "alert": {
      const s = STATUS_TOKENS[block.status];
      return (
        <div className="p-alert" style={{ background: s.bg, color: s.fg }} role="status">
          <Icon name={s.icon} size={22} weight="fill" />
          <div>
            <Txt as="strong" value={block.title} path={P("title")} />
            {block.body && <Txt as="p" value={block.body} path={P("body")} multiline />}
          </div>
        </div>
      );
    }

    case "chat":
      return <ChatView block={block} path={path} />;

    case "chart":
      return <ChartView block={block} path={path} rtl={lang === "ar"} />;

    case "progress":
      return (
        <div className="p-progress">
          <div className="p-progress-head">
            <Txt value={block.label} path={P("label")} />
            <span className="p-num">{Math.round(block.value)}%</span>
          </div>
          <div className="p-progress-track" role="progressbar" aria-valuenow={block.value} aria-valuemin={0} aria-valuemax={100}>
            <span style={{ inlineSize: `${block.value}%` }} />
          </div>
          {block.caption && <Txt as="small" className="p-muted" value={block.caption} path={P("caption")} />}
        </div>
      );

    case "steps":
      return (
        <section className="p-group">
          {block.title && <Txt as="h3" className="p-group-title" value={block.title} path={P("title")} />}
          <ol className="p-steps">
            {block.items.map((it, i) => (
              <li key={i} data-done={it.done ? "true" : undefined}>
                <span className="p-step-dot">{it.done ? <Icon name="check" size={12} weight="bold" /> : null}</span>
                <span className="p-list-main">
                  <Txt className="p-list-title" value={it.title} path={P("items", i, "title")} />
                  {it.meta && <Txt as="small" className="p-list-meta" value={it.meta} path={P("items", i, "meta")} />}
                </span>
              </li>
            ))}
          </ol>
        </section>
      );

    case "places":
      return <PlacesView block={block} path={path} />;

    case "profile":
      return (
        <div className="p-profile">
          <span className="p-avatar">{(block.initials || block.name.slice(0, 1)).slice(0, 2)}</span>
          <span className="p-list-main">
            <Txt as="strong" value={block.name} path={P("name")} />
            {block.meta && <Txt as="small" className="p-list-meta" value={block.meta} path={P("meta")} />}
          </span>
        </div>
      );

    case "toggles":
      return <TogglesView block={block} path={path} />;

    case "choices":
      return <ChoicesView block={block} path={path} />;

    case "calendar":
      return <CalendarView block={block} path={path} />;

    case "image":
      return (
        <figure className={`p-img p-img-${block.shape}`}>
          <Img id={block.asset} alt={block.alt ?? ""} />
          {block.caption && (
            <figcaption>
              <Txt value={block.caption} path={P("caption")} />
            </figcaption>
          )}
        </figure>
      );

    case "medcard": {
      const live = hasScreen(block.to);
      const Body = (
        <>
          <span className="p-med-icon">
            <Icon name={block.icon ?? "pill"} size={24} weight="duotone" />
          </span>
          <span className="p-list-main">
            <Txt as="strong" className="p-med-name" value={block.name} path={P("name")} />
            <Txt className="p-med-dose" value={block.dose} path={P("dose")} />
            {block.note && <Txt as="small" className="p-list-meta" value={block.note} path={P("note")} />}
          </span>
          <span className="p-med-side">
            {block.time && <Txt className="p-med-time p-num" value={block.time} path={P("time")} />}
            <StatusDot status={block.status} />
          </span>
        </>
      );
      return live ? (
        <button type="button" className="p-med" onClick={() => navigate(block.to)}>
          {Body}
        </button>
      ) : (
        <div className="p-med">{Body}</div>
      );
    }

    case "onboarding":
      return <OnboardingView block={block} path={path} />;

    case "timer":
      return <TimerView block={block} path={path} />;
  }
}

function CalendarView({ block, path }: { block: Extract<Block, { type: "calendar" }>; path: Path }) {
  const [sel, setSel] = useState(block.selected ?? 0);
  const P = (...k: (string | number)[]) => [...path, ...k];
  const day = block.days[Math.min(sel, block.days.length - 1)];
  return (
    <section className="p-group">
      {block.title && <Txt as="h3" className="p-group-title" value={block.title} path={P("title")} />}
      <div className="p-cal" role="tablist">
        {block.days.map((d, i) => (
          <button key={i} type="button" role="tab" aria-selected={i === sel} className="p-cal-day" onClick={() => setSel(i)}>
            <Txt as="small" value={d.label} path={P("days", i, "label")} />
            <Txt as="strong" className="p-num" value={d.date} path={P("days", i, "date")} />
            <span className="p-cal-dot" data-status={d.status ?? "none"} />
          </button>
        ))}
      </div>
      {day?.note && (
        <p className="p-cal-note">
          <Txt value={day.note} path={P("days", sel, "note")} />
        </p>
      )}
    </section>
  );
}

function OnboardingView({ block, path }: { block: Extract<Block, { type: "onboarding" }>; path: Path }) {
  const { navigate, hasScreen, lang } = useProto();
  const [i, setI] = useState(0);
  const P = (...k: (string | number)[]) => [...path, ...k];
  const s = block.slides[i];
  const last = i === block.slides.length - 1;
  return (
    <section className="p-onb">
      <div className="p-onb-art" aria-hidden="true">
        <span className="p-onb-ring" />
        <Icon name={s.icon ?? "heart"} size={44} weight="duotone" />
      </div>
      <div className="p-onb-copy" key={i}>
        <Txt as="h2" className="p-onb-title" value={s.title} path={P("slides", i, "title")} />
        {s.body && <Txt as="p" className="p-onb-body" value={s.body} path={P("slides", i, "body")} multiline />}
      </div>
      <div className="p-onb-dots" aria-hidden="true">
        {block.slides.map((_, j) => (
          <span key={j} data-on={j === i ? "true" : undefined} />
        ))}
      </div>
      <button
        type="button"
        className="p-btn p-btn-primary"
        onClick={() => (last ? hasScreen(block.to) && navigate(block.to) : setI(i + 1))}
      >
        {last ? (
          block.cta ? <Txt value={block.cta} path={P("cta")} /> : <span>{lang === "ar" ? "ابدأ" : "Get started"}</span>
        ) : (
          <span>{lang === "ar" ? "التالي" : "Next"}</span>
        )}
      </button>
    </section>
  );
}

function TimerView({ block, path }: { block: Extract<Block, { type: "timer" }>; path: Path }) {
  const { lang } = useProto();
  const [left, setLeft] = useState(block.seconds);
  const [running, setRunning] = useState(false);
  const P = (...k: (string | number)[]) => [...path, ...k];

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setLeft((l) => {
        if (l <= 1) {
          setRunning(false);
          return 0;
        }
        return l - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const frac = left / block.seconds;
  const R = 54;
  const C = 2 * Math.PI * R;
  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");
  return (
    <section className="p-timer">
      <div className="p-timer-dial" data-running={running ? "true" : undefined}>
        <svg viewBox="0 0 128 128" aria-hidden="true">
          <circle cx="64" cy="64" r={R} className="p-timer-track" />
          <circle
            cx="64"
            cy="64"
            r={R}
            className="p-timer-fill"
            strokeDasharray={C}
            strokeDashoffset={C * (1 - frac)}
            transform="rotate(-90 64 64)"
          />
        </svg>
        <span className="p-timer-time p-num">
          {mm}:{ss}
        </span>
      </div>
      <Txt as="strong" className="p-timer-label" value={block.label} path={P("label")} />
      {block.pattern && <Txt className="p-timer-pattern" value={block.pattern} path={P("pattern")} />}
      {block.caption && <Txt as="small" className="p-list-meta" value={block.caption} path={P("caption")} />}
      <button
        type="button"
        className="p-btn p-btn-secondary"
        onClick={() => {
          if (left === 0) setLeft(block.seconds);
          setRunning((r) => !r);
        }}
      >
        {running ? (lang === "ar" ? "إيقاف مؤقت" : "Pause") : left === 0 ? (lang === "ar" ? "مرة أخرى" : "Again") : lang === "ar" ? "ابدأ" : "Start"}
      </button>
    </section>
  );
}

function FieldView({ block, path }: { block: Extract<Block, { type: "field" }>; path: Path }) {
  const id = useId();
  const [picked, setPicked] = useState<string[]>([]);
  const [scale, setScale] = useState<number | null>(null);
  const P = (...k: (string | number)[]) => [...path, ...k];
  const label = <Txt value={block.label} path={P("label")} />;

  if ((block.input === "choice" || block.input === "multi") && block.options?.length) {
    const multi = block.input === "multi";
    return (
      <fieldset className="p-field">
        <legend className="p-field-label">{label}</legend>
        <div className="p-chips">
          {block.options.map((o, i) => {
            const on = picked.includes(o);
            return (
              <button
                key={i}
                type="button"
                className="p-chip"
                aria-pressed={on}
                onClick={() =>
                  setPicked(multi ? (on ? picked.filter((x) => x !== o) : [...picked, o]) : [o])
                }
              >
                {on && <Icon name="check" size={14} weight="bold" />}
                <Txt value={o} path={P("options", i)} />
              </button>
            );
          })}
        </div>
      </fieldset>
    );
  }

  if (block.input === "scale") {
    return (
      <fieldset className="p-field">
        <legend className="p-field-label">{label}</legend>
        <div className="p-scale">
          {Array.from({ length: 5 }, (_, i) => i + 1).map((n) => (
            <button key={n} type="button" aria-pressed={scale === n} onClick={() => setScale(n)}>
              {n}
            </button>
          ))}
        </div>
      </fieldset>
    );
  }

  return (
    <div className="p-field">
      <label className="p-field-label" htmlFor={id}>
        {label}
      </label>
      <div className="p-input-wrap">
        {block.input === "longtext" ? (
          <textarea id={id} className="p-input" rows={3} placeholder={block.placeholder} />
        ) : (
          <input
            id={id}
            className="p-input"
            type={block.input === "number" ? "text" : block.input}
            inputMode={block.input === "number" ? "decimal" : undefined}
            placeholder={block.placeholder}
          />
        )}
        {block.unit && <span className="p-input-unit">{block.unit}</span>}
      </div>
    </div>
  );
}

function ChatView({ block, path }: { block: Extract<Block, { type: "chat" }>; path: Path }) {
  const [extra, setExtra] = useState<{ from: "user" | "bot"; text: string }[]>([]);
  const [draft, setDraft] = useState("");
  const { lang } = useProto();
  const P = (...k: (string | number)[]) => [...path, ...k];
  const send = (text: string) => {
    const v = text.trim();
    if (!v) return;
    setExtra((e) => [
      ...e,
      { from: "user", text: v },
      { from: "bot", text: lang === "ar" ? "هذا نموذج أولي، والرد هنا للعرض فقط." : "This is a prototype; replies here are for demo only." },
    ]);
    setDraft("");
  };
  return (
    <div className="p-chat">
      <div className="p-chat-log">
        {block.messages.map((m, i) => (
          <div key={i} className={`p-msg p-msg-${m.from}`}>
            <Txt value={m.text} path={P("messages", i, "text")} multiline />
          </div>
        ))}
        {extra.map((m, i) => (
          <div key={`x${i}`} className={`p-msg p-msg-${m.from}`}>
            {m.text}
          </div>
        ))}
      </div>
      {block.replies && block.replies.length > 0 && (
        <div className="p-chips p-replies">
          {block.replies.map((r, i) => (
            <button key={i} type="button" className="p-chip" onClick={() => send(r)}>
              <Txt value={r} path={P("replies", i)} />
            </button>
          ))}
        </div>
      )}
      <form
        className="p-chat-bar"
        onSubmit={(e) => {
          e.preventDefault();
          send(draft);
        }}
      >
        <input
          className="p-input"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={block.placeholder ?? (lang === "ar" ? "اكتب رسالتك" : "Type a message")}
        />
        <button type="submit" className="p-send" aria-label={lang === "ar" ? "إرسال" : "Send"}>
          <PaperPlaneRightIcon size={18} weight="fill" className="p-flip" />
        </button>
      </form>
    </div>
  );
}

function ChartView({
  block,
  path,
  rtl,
}: {
  block: Extract<Block, { type: "chart" }>;
  path: Path;
  rtl: boolean;
}) {
  const W = 300;
  const H = 128;
  const pad = { t: 10, b: 22, x: 8 };
  const values = block.points.map((p) => p.value);
  const all = block.target !== undefined ? [...values, block.target] : values;
  const min = Math.min(...all);
  const max = Math.max(...all);
  const span = max - min || 1;
  // Bars must start at zero or their lengths lie; lines may zoom to the data.
  const lo = block.kind === "bar" && min >= 0 ? 0 : min - span * 0.15;
  const hi = max + (max - lo || 1) * 0.08;
  const n = block.points.length;
  const xAt = (i: number) => {
    const x = pad.x + (n === 1 ? 0.5 : i / (n - 1)) * (W - pad.x * 2);
    return rtl ? W - x : x;
  };
  const yAt = (v: number) => pad.t + (1 - (v - lo) / (hi - lo)) * (H - pad.t - pad.b);
  const line = block.points.map((p, i) => `${i ? "L" : "M"}${xAt(i).toFixed(1)},${yAt(p.value).toFixed(1)}`).join(" ");
  const area = `${line} L${xAt(n - 1).toFixed(1)},${H - pad.b} L${xAt(0).toFixed(1)},${H - pad.b} Z`;
  const bw = Math.min(26, ((W - pad.x * 2) / n) * 0.55);
  const last = block.points[n - 1];

  return (
    <figure className="p-chart">
      <figcaption>
        <Txt className="p-chart-title" value={block.title} path={[...path, "title"]} />
        <span className="p-chart-last">
          <strong className="p-num">{last.value}</strong>
          {block.unit && <small>{block.unit}</small>}
        </span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={block.title}>
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1={0} x2={W} y1={pad.t + f * (H - pad.t - pad.b)} y2={pad.t + f * (H - pad.t - pad.b)} className="p-grid" />
        ))}
        {block.target !== undefined && (
          <line x1={0} x2={W} y1={yAt(block.target)} y2={yAt(block.target)} className="p-target" />
        )}
        {block.kind === "line" ? (
          <>
            <path d={area} className="p-area" />
            <path d={line} className="p-line" />
            {block.points.map((p, i) => (
              <circle key={i} cx={xAt(i)} cy={yAt(p.value)} r={i === n - 1 ? 4 : 2.5} className="p-dot" />
            ))}
          </>
        ) : (
          block.points.map((p, i) => (
            <rect
              key={i}
              x={xAt(i) - bw / 2}
              y={yAt(p.value)}
              width={bw}
              height={Math.max(2, H - pad.b - yAt(p.value))}
              rx={4}
              className={i === n - 1 ? "p-bar p-bar-last" : "p-bar"}
            />
          ))
        )}
        {block.points.map((p, i) => (
          <text key={i} x={xAt(i)} y={H - 6} textAnchor="middle" className="p-axis">
            {p.label}
          </text>
        ))}
      </svg>
    </figure>
  );
}

function PlacesView({ block, path }: { block: Extract<Block, { type: "places" }>; path: Path }) {
  const P = (...k: (string | number)[]) => [...path, ...k];
  // Deterministic pin positions; an abstract street map, no remote tiles.
  const pins = [
    [62, 38], [30, 58], [74, 70], [44, 24], [20, 30],
  ];
  return (
    <section className="p-group">
      {block.title && <Txt as="h3" className="p-group-title" value={block.title} path={P("title")} />}
      <div className="p-map" aria-hidden="true">
        <svg viewBox="0 0 100 60" preserveAspectRatio="none">
          <path d="M0 18 H100 M0 42 H100 M22 0 V60 M58 0 V60 M80 0 V60 M0 60 L46 0" className="p-road" />
          <path d="M0 30 C 20 26, 40 36, 60 30 S 90 22, 100 26" className="p-road p-road-main" />
          <rect x="62" y="44" width="14" height="10" rx="2" className="p-park" />
        </svg>
        {block.items.slice(0, 5).map((_, i) => (
          <span key={i} className="p-pin" style={{ insetInlineStart: `${pins[i][0]}%`, insetBlockStart: `${pins[i][1]}%` }}>
            <span>{i + 1}</span>
          </span>
        ))}
        <span className="p-me" />
      </div>
      <ul className="p-list">
        {block.items.map((it, i) => (
          <li key={i}>
            <div className="p-list-row">
              <span className="p-pin-num">{i + 1}</span>
              <span className="p-list-main">
                <Txt className="p-list-title" value={it.name} path={P("items", i, "name")} />
                {it.meta && <Txt as="small" className="p-list-meta" value={it.meta} path={P("items", i, "meta")} />}
              </span>
              {it.distance && <Txt className="p-badge" value={it.distance} path={P("items", i, "distance")} />}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function TogglesView({ block, path }: { block: Extract<Block, { type: "toggles" }>; path: Path }) {
  const [state, setState] = useState(block.items.map((i) => !!i.on));
  return (
    <ul className="p-list">
      {block.items.map((it, i) => (
        <li key={i}>
          <div className="p-list-row">
            <span className="p-list-main">
              <Txt className="p-list-title" value={it.label} path={[...path, "items", i, "label"]} />
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={state[i]}
              className="p-switch"
              onClick={() => setState((s) => s.map((v, j) => (j === i ? !v : v)))}
            >
              <span />
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

function ChoicesView({ block, path }: { block: Extract<Block, { type: "choices" }>; path: Path }) {
  const { navigate, hasScreen } = useProto();
  const [picked, setPicked] = useState<number | null>(null);
  const P = (...k: (string | number)[]) => [...path, ...k];
  return (
    <section className="p-group">
      {block.label && <Txt as="h3" className="p-group-title" value={block.label} path={P("label")} />}
      <div className={`p-choices${block.items.length > 4 ? " p-choices-dense" : ""}`}>
        {block.items.map((it, i) => (
          <button
            key={i}
            type="button"
            className="p-choice"
            aria-pressed={picked === i}
            onClick={() => {
              setPicked(i);
              if (hasScreen(it.to)) navigate(it.to);
            }}
          >
            {it.icon && <Icon name={it.icon} size={24} weight="duotone" />}
            <Txt as="strong" value={it.title} path={P("items", i, "title")} />
            {it.meta && <Txt as="small" value={it.meta} path={P("items", i, "meta")} />}
          </button>
        ))}
      </div>
    </section>
  );
}

/** Team images: only ever loaded from our own asset route by validated id. Hides itself if missing. */
function Img({ id, alt, className }: { id: string; alt: string; className?: string }) {
  const [broken, setBroken] = useState(false);
  if (broken) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={assetUrl(id)} alt={alt} className={className} loading="lazy" decoding="async" onError={() => setBroken(true)} />;
}