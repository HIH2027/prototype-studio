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
