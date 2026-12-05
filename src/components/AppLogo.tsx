"use client";

import { Icon } from "@/components/Icon";
import { THEME_TOKENS } from "@/lib/themes";
import { ASSET_ID, assetUrl, type Meta } from "@/lib/spec";

/** Small stable hash so every app name gets its own, repeatable mark. */
function seed(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/**
 * A generated logo per app: the shape follows the design style (clinical: soft
 * square, warm: circle, bold: sharp squircle), the colour follows the theme, and a
 * motif seeded from the app's name (orbit ring, offset tile or corner arc) makes
 * two apps with the same icon still look different. Pure SVG, no external images.
 */
export function AppLogo({ meta, size = 40 }: { meta: Pick<Meta, "name" | "theme" | "style" | "icon"> & { logo?: string }; size?: number }) {
  const image = meta.logo && ASSET_ID.test(meta.logo) ? assetUrl(meta.logo) : undefined;
  const t = THEME_TOKENS[meta.theme] ?? THEME_TOKENS.navy;
  const h = seed(meta.name || "app");
  const motif = h % 3;
  const angle = (h >> 3) % 360;
  const style = meta.style ?? "clinical";
  const shape =
    style === "warm" ? (
      <circle cx="32" cy="32" r="30" fill={t.accent} />
    ) : style === "bold" ? (
      <rect x="2" y="2" width="60" height="60" rx="10" fill={t.accent} />
    ) : (
      <rect x="2" y="2" width="60" height="60" rx="18" fill={t.accent} />
    );

  if (image) {
    // A user-supplied logo, served from our own asset store.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={image} alt="" width={size} height={size} className={`app-logo app-logo-${style}`} style={{ objectFit: "cover" }} />;
  }

  return (
    <span className="app-logo" style={{ inlineSize: size, blockSize: size }} aria-hidden="true">
      <svg viewBox="0 0 64 64" width={size} height={size}>
        <defs>
          <clipPath id={`clip-${h}`}>{shape}</clipPath>
        </defs>
        {shape}
        <g clipPath={`url(#clip-${h})`} transform={`rotate(${angle} 32 32)`} fill="none">
          {motif === 0 && <circle cx="32" cy="32" r="24" stroke="#fff" strokeOpacity="0.18" strokeWidth="5" strokeDasharray="38 12" />}
          {motif === 1 && <rect x="30" y="-6" width="40" height="40" rx="10" fill="#fff" fillOpacity="0.12" />}
          {motif === 2 && <path d="M-4 46 A 40 40 0 0 1 46 -4" stroke="#fff" strokeOpacity="0.2" strokeWidth="8" />}
        </g>
      </svg>
      <span className="app-logo-glyph" style={{ color: t.onAccent }}>
        <Icon name={meta.icon} size={Math.round(size * 0.48)} weight={style === "bold" ? "bold" : "fill"} />
      </span>
    </span>
  );
}
