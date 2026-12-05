"use client";

import { createContext, useContext, useRef, type KeyboardEvent } from "react";

export type Path = (string | number)[];

type Ctx = {
  editable: boolean;
  onEdit?: (path: Path, value: string) => void;
  navigate: (to?: string) => void;
  hasScreen: (id?: string) => boolean;
  lang: "ar" | "en";
};

export const ProtoCtx = createContext<Ctx>({
  editable: false,
  navigate: () => {},
  hasScreen: () => false,
  lang: "ar",
});

export const useProto = () => useContext(ProtoCtx);

/**
 * Text that becomes editable in place when the studio is in edit mode.
 * Edits are written back to the spec (single source of truth) on blur,
 * so model edits and share links always carry manual changes.
 */
export function Txt({
  value,
  path,
  as: Tag = "span",
  className,
  multiline = false,
}: {
  value: string;
  path: Path;
  as?: "span" | "p" | "h1" | "h2" | "h3" | "strong" | "small";
  className?: string;
  multiline?: boolean;
}) {
  const { editable, onEdit } = useProto();
  const ref = useRef<HTMLElement>(null);
  if (!editable || !onEdit) return <Tag className={className}>{value}</Tag>;

  const commit = () => {
    const next = (ref.current?.innerText ?? "").replace(/\s+\n/g, "\n").trim();
    if (!next) {
      if (ref.current) ref.current.innerText = value;
      return;
    }
    if (next !== value) onEdit(path, next);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Enter" && (!multiline || !e.shiftKey)) {
      e.preventDefault();
      (e.currentTarget as HTMLElement).blur();
    }
    if (e.key === "Escape") {
      if (ref.current) ref.current.innerText = value;
      (e.currentTarget as HTMLElement).blur();
    }
    e.stopPropagation();
  };

  return (
    <Tag
      ref={ref as never}
      className={`${className ?? ""} p-editable`}
      contentEditable="plaintext-only"
      suppressContentEditableWarning
      spellCheck={false}
      onBlur={commit}
      onKeyDown={onKeyDown}
      onClick={(e) => e.stopPropagation()}
    >
      {value}
    </Tag>
  );
}
