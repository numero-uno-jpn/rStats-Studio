// How wide a column of the worksheet is, and whether its header has one line or two (docs/UI_SPECIFICATION.ja.md §72).
// The width follows from what the column shows: the header and the longest of the first values, about 7.5px per
// character at the worksheet's 14px (twice for full-width characters), with a little padding; between 64 and 220px.
export const textWidth = (text) => [...String(text)].reduce((sum, char) => sum + (/[ᄀ-￯]/u.test(char) ? 14 : 7.5), 0);

const MIN = 64;
const MAX = 220;
const PADDING = 20;
const SORT = 24;
const MINI = 44;
const MARK = 18;
// A header wider than this on one line has its name above, the mini distribution and the sort button below.
const ONE_LINE = 180;
// A name wider than this goes on over a second line.
const NAME_LINE = 150;

/** `values`: what the column shows. `plain`: the header is only its name, on one line. Returns { width, stacked }. */
export function headerLayout({ title, mini = false, mark = false, plain = false, values = [] }) {
  const name = textWidth(title);
  const content = values.reduce((longest, value) => (value === null || value === undefined ? longest : Math.max(longest, textWidth(value))), 0) + 18;
  const controls = (mini ? MINI : 0) + SORT;
  const extra = mark ? MARK : 0;
  const oneLine = name + extra + controls + PADDING;
  const fit = (width) => Math.round(Math.max(MIN, Math.min(MAX, width)));
  // Wide values leave the room anyway.
  if (plain || oneLine <= Math.max(ONE_LINE, Math.min(MAX, content))) return { width: fit(Math.max(oneLine, content)), stacked: false };
  // Lines break between words: each needs more than half of the name.
  const nameLine = name <= NAME_LINE ? name : Math.max(NAME_LINE, name * 0.6);
  return { width: fit(Math.max(nameLine + extra + PADDING, controls + PADDING, content)), stacked: true };
}
