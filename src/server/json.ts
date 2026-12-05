/**
 * Pull every complete top-level {...} object out of a streaming buffer, whatever
 * the line breaks (models sometimes pretty-print one object across many lines or
 * put several on one line). Returns the objects' text and the unfinished rest.
 */
export function takeObjects(buf: string): { objects: string[]; rest: string } {
  const objects: string[] = [];
  let depth = 0;
  let start = -1;
  let inStr = false;
  let esc = false;
  let consumed = 0;
  for (let i = 0; i < buf.length; i++) {
    const ch = buf[i];
    if (inStr) {
      if (esc) esc = false;
      else if (ch === "\\") esc = true;
      else if (ch === '"') inStr = false;
      else if (ch === "\n") inStr = false; // a raw newline can't be inside a JSON string: resync
      continue;
    }
    if (ch === "\n" && depth > 0 && /^\s*\{"(?:concept|meta|screen|next)"/.test(buf.slice(i + 1, i + 24))) {
      // A new top-level object starts on the next line, so the current one lost
      // its closing brackets: hand it over as is and let parseLooseJson close it.
      objects.push(buf.slice(start, i));
      consumed = i;
      depth = 0;
      start = -1;
      continue;
    }
    if (ch === '"') {
      if (depth > 0) inStr = true;
    } else if (ch === "{") {
      if (depth === 0) start = i;
      depth++;
    } else if (ch === "}" && depth > 0) {
      depth--;
      if (depth === 0 && start >= 0) {
        objects.push(buf.slice(start, i + 1));
        consumed = i + 1;
        start = -1;
      }
    }
  }
  return { objects, rest: depth > 0 && start >= 0 ? buf.slice(start) : buf.slice(consumed) };
}

/**
 * Parse one JSON Lines object from a model, repairing the most common slip:
 * wrong closing brackets at the end of a long nested line (missing or extra
 * "}" / "]"). Anything beyond that is rejected; validation happens after.
 */
export function parseLooseJson(line: string): unknown {
  try {
    return JSON.parse(line);
  } catch {}

  const stack: string[] = [];
  let inStr = false;
  let esc = false;
  let cut = line.length;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inStr) {
      if (esc) esc = false;
      else if (ch === "\\") esc = true;
      else if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"') inStr = true;
    else if (ch === "{" || ch === "[") stack.push(ch === "{" ? "}" : "]");
    else if (ch === "}" || ch === "]") {
      if (stack[stack.length - 1] === ch) {
        stack.pop();
        if (!stack.length) {
          cut = i + 1; // the top-level object closed here; drop any extra closers after it
          break;
        }
      } else {
        // A closer that doesn't match: close what's open with the right brackets instead.
        cut = i;
        break;
      }
    }
  }
  if (inStr) return null;
  const repaired = line.slice(0, cut).replace(/,\s*$/, "") + stack.reverse().join("");
  try {
    return JSON.parse(repaired);
  } catch {
    return null;
  }
}
