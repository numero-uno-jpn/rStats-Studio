// Lists of numbers typed or pasted by hand: "0.5, 0.5", "[-3, 3]", a column copied from a spreadsheet.
export function readNumbers(text) {
  const parts = String(text ?? '').trim().replace(/^\[|\]$/g, '').split(/[\s,;、，；]+/).filter(Boolean);
  const numbers = []; const bad = [];
  for (const part of parts) { const number = part === 'null' ? NaN : Number(part.normalize('NFKC')); if (Number.isFinite(number)) numbers.push(number); else bad.push(part); }
  return { parts: parts.map((part) => (part === 'null' ? '' : part)), numbers, bad: bad.filter((part) => part !== 'null') };
}
/** The text kept for one input per number; a number not given yet is `null`, which is not read as a number. */
export const joinNumbers = (parts, json = false) => { const text = parts.map((part) => (part === '' ? 'null' : part)).join(', '); return json ? `[${text}]` : text; };
