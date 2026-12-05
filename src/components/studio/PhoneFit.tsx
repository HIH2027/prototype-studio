"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

/** Scales the 390×844 device to fit the space it's given, never above 1. */
export function PhoneFit({
  children,
  reserve = 150,
  byWindow = false,
}: {
  children: ReactNode;
  reserve?: number;
  byWindow?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Measure the stage that hosts the phone (marked data-fit), not the phone's
    // own auto-sized slot, which would shrink with the phone in a feedback loop.
    const host = byWindow ? null : ((el.closest("[data-fit]") as HTMLElement | null) ?? el.parentElement);
    const measure = () => {
      const w = host?.clientWidth ?? window.innerWidth;
      const h = window.innerHeight - reserve;
      const fitWidth = Math.max(0, w - 32) / 390;
      setScale(Math.min(1, fitWidth, Math.max(0.5, h / 844)));
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (host) ro.observe(host);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [reserve, byWindow]);

  return (
    <div ref={ref} dir="ltr" style={{ inlineSize: 390 * scale, blockSize: 844 * scale }}>
      <div className="s-phone-scale" style={{ transform: `scale(${scale})`, inlineSize: 390, transformOrigin: "top left" }}>
        {children}
      </div>
    </div>
  );
}
