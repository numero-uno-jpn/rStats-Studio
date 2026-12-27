// The names of the axes kept inside the image (components/PlotChart.vue): one that is longer than its axis has room for
// goes into two lines, with room for the second, and what is still too long ends with "…".
import { shortened, textWidth } from './chart-names.js';
import { CHART_FONT } from './theme-colors.js';

const LINE = 1.2; // from one line to the next, in the size of the text; Plot's own 1 lets letters touch
const EDGE = 4; // between a name and the edge of the image
// The margins Plot takes where a chart gives none.
const DEFAULT_MARGINS = { marginTop: 20, marginRight: 20, marginBottom: 30, marginLeft: 40 };

let pen;
/** The width of a text as the browser draws it; without one, near enough. */
function drawnWidth(text, fontSize) {
  pen ??= typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d');
  if (!pen) return textWidth(text, fontSize);
  pen.font = `${fontSize}px ${CHART_FONT}`;
  return pen.measureText(text).width;
}

// Where a line may end: after a space, "/", "_" or "-" within a name, and between East Asian characters, but not before
// a closing mark or after an opening one.
const BREAKS = /(?<=[\s/_-])(?=\S)|(?<=[\u2e80-\u9fff\uac00-\ud7af\uff00-\uffef])(?=[\u3040-\u9fff\uac00-\ud7af(（])(?![ーぁぃぅぇぉっゃゅょァィゥェォッャュョ])/u;

/** The text in one line, or two of about the same length where it is wider than `width`. */
export function inLines(text, fontSize, width, { most = 2, measure = drawnWidth } = {}) {
  const whole = String(text);
  if (whole.includes('\n') || measure(whole, fontSize) <= width) return whole;
  const cut = (line) => (measure(line, fontSize) <= width ? line : shortened(line, fontSize, width));
  if (most < 2) return cut(whole);
  const longest = (pair) => Math.max(...pair.map((line) => measure(line, fontSize)));
  const pairsAt = (breaks) => {
    const parts = whole.split(breaks);
    return parts.slice(1).map((_, i) => [parts.slice(0, i + 1), parts.slice(i + 1)].map((side) => side.join('').trim()));
  };
  // At a space where that is enough, or else also within a name.
  const spaced = pairsAt(/(?<=\s)(?=\S)/u);
  const pairs = spaced.some((pair) => longest(pair) <= width) ? spaced : pairsAt(BREAKS);
  if (!pairs.length) return cut(whole);
  const pair = pairs.reduce((best, next) => (longest(next) < longest(best) ? next : best));
  // Too long for two lines: the first is filled, so that only the end is lost.
  const filled = longest(pair) <= width ? pair : pairs.filter(([first]) => measure(first, fontSize) <= width).at(-1) ?? pair;
  return filled.map(cut).join('\n');
}

/** Plot's options with the names of the axes fitted to the size of the image. Only for names at the middle of their axis. */
export function fitAxisNames(options, { width, height }) {
  const fontSize = parseFloat(options.style?.fontSize) || 12;
  const fitted = { ...options };
  const margin = (side) => options[side] ?? options.margin ?? DEFAULT_MARGINS[side];
  const fit = (axis, size, start, end, side) => {
    const scale = options[axis];
    if (options.axis === null || !scale || scale.axis === null || typeof scale.label !== 'string' || scale.labelAnchor !== 'center') return;
    const middle = (margin(start) + size - margin(end)) / 2;
    const room = 2 * (Math.min(middle, size - middle) - EDGE);
    // Something stands below the name (the numbers at risk): no second line there.
    const most = axis === 'x' && Number.isFinite(scale.labelOffset) && margin(side) - scale.labelOffset > fontSize ? 1 : 2;
    const label = inLines(scale.label, fontSize, room, { most });
    if (label === scale.label) return;
    const more = label.includes('\n') ? Math.ceil(fontSize * LINE) : 0;
    fitted[axis] = { ...scale, label, ...(Number.isFinite(scale.labelOffset) ? { labelOffset: scale.labelOffset + more } : {}) };
    if (more) fitted[side] = margin(side) + more;
  };
  fit('y', options.height ?? height, 'marginTop', 'marginBottom', 'marginLeft');
  fit('x', width, 'marginLeft', 'marginRight', 'marginBottom');
  return fitted;
}

/** The two lines of a name of an axis, or of a row, a little apart. */
export function spaceLines(chart) {
  for (const text of chart.querySelectorAll('[aria-label$="axis label"] text, [aria-label$="axis tick label"] text')) {
    const [first, second, ...rest] = [...text.children].filter((child) => child.matches('tspan'));
    if (!second || rest.length || second.getAttribute('dy') !== '1em') continue;
    second.setAttribute('dy', `${LINE}em`);
    // A name of a row stays in the middle of its row.
    if (text.closest('[aria-label$="tick label"]')) first.setAttribute('y', `${(parseFloat(first.getAttribute('y')) || 0) - (LINE - 1) / 2}em`);
  }
}
