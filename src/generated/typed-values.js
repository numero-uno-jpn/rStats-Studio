/**
 * What a typed argument means: JSON where it is JSON; numbers separated by commas, spaces or semicolons (as pasted from a
 * spreadsheet) as a list; otherwise the text itself (a name, or a list of names where only lists fit).
 */
export function readTyped(text, widget) {
  const trimmed = text.trim();
  if (!trimmed) return undefined;
  try { return JSON.parse(trimmed); } catch { /* not JSON */ }
  if (/^[[{]/.test(trimmed)) return trimmed;
  const parts = trimmed.split(/[\s,;]+/).filter(Boolean);
  if (parts.every((part) => Number.isFinite(Number(part))) && (parts.length > 1 || isList(widget))) return parts.map(Number);
  return isList(widget) ? parts : trimmed;
}
const isList = (widget) => ['array-input', 'numeric-vector-input', 'tuple-input'].includes(widget);
