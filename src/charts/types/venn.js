// How two or three sets overlap: a column per set, a row belongs to it when the column has the chosen value. The circles
// are placed here; each region's number stands where the region has the most room.
import { chartKindText } from '../../i18n/chart-kinds.js';
import { columnNames, present, shortened, textWidth } from '../chart-names.js';
import { groupLevels } from '../chart-values.js';
import { haloText, svgMark } from '../svg-mark.js';

const YES = /^(1|yes|y|true|positive|pos|\+|はい|あり|有|有り|陽性|是|阳性|예|있음|양성|sí|si|ja|oui|sim)$/i;
const NO = /^(0|no|n|false|negative|neg|-|−|いいえ|なし|無|無し|陰性|否|无|阴性|아니요|없음|음성|nein|non|não)$/i;
/** The value that puts a row into the set. Null where the column has only a "no": the set is empty, not everybody. */
export const setValue = (levels, chosen) => (levels.includes(chosen) ? chosen : levels.find((level) => YES.test(level)) ?? (levels.length === 1 && NO.test(levels[0]) ? null : levels[0]));

/** The area two circles share. */
export function lens(r, s, d) {
  if (d >= r + s) return 0;
  if (d <= Math.abs(r - s)) return Math.PI * Math.min(r, s) ** 2;
  const a = Math.acos((d * d + r * r - s * s) / (2 * d * r));
  const b = Math.acos((d * d + s * s - r * r) / (2 * d * s));
  return r * r * (a - Math.sin(2 * a) / 2) + s * s * (b - Math.sin(2 * b) / 2);
}
function distanceFor(r, s, area) {
  let [near, far] = [Math.abs(r - s), r + s];
  for (let i = 0; i < 50; i += 1) { const d = (near + far) / 2; if (lens(r, s, d) > area) near = d; else far = d; }
  return (near + far) / 2;
}
const EQUAL = { 2: [[-0.55, 0], [0.55, 0]], 3: [[-0.58, -0.36], [0.58, -0.36], [0, 0.64]] };

/** Circles whose areas (and those shared by two) follow the numbers. @param inAll (i, j) => how many are in both */
export function proportionalCircles(sizes, inBoth) {
  const largest = Math.max(...sizes);
  if (!(Math.min(...sizes) > 0)) return null;
  const radii = sizes.map((n) => Math.sqrt(n / largest));
  const d = (i, j) => distanceFor(radii[i], radii[j], (inBoth(i, j) / largest) * Math.PI);
  const circles = [{ x: 0, y: 0, r: radii[0] }, { x: d(0, 1), y: 0, r: radii[1] }];
  if (sizes.length === 3) {
    const [a, b, c] = [d(0, 1), d(0, 2), d(1, 2)];
    if (a < 1e-6 || a > b + c || b > a + c || c > a + b) return null;
    const x = (a * a + b * b - c * c) / (2 * a);
    circles.push({ x, y: Math.sqrt(Math.max(0, b * b - x * x)), r: radii[2] });
  }
  return circles;
}

/** The middle of each region (the point farthest from every circle's line), by which circles contain it: "110". */
export function regionPlaces(circles) {
  const [x0, x1] = [Math.min(...circles.map((c) => c.x - c.r)), Math.max(...circles.map((c) => c.x + c.r))];
  const [y0, y1] = [Math.min(...circles.map((c) => c.y - c.r)), Math.max(...circles.map((c) => c.y + c.r))];
  const places = {};
  const steps = 120;
  for (let i = 0; i <= steps; i += 1) {
    for (let j = 0; j <= steps; j += 1) {
      const [x, y] = [x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * j) / steps];
      const depth = circles.map((c) => c.r - Math.hypot(x - c.x, y - c.y));
      const region = depth.map((value) => (value > 0 ? 1 : 0)).join('');
      const room = Math.min(...depth.map(Math.abs));
      if (region.includes('1') && room > (places[region]?.room ?? 0.015)) places[region] = { x, y, room };
    }
  }
  return { places, box: [x0, y0, x1, y1] };
}

// allData: the rows of all panels, so that a panel without the value has an empty set instead of another one.
export async function data({ data, allData = data, columnVariables = [], options, t, locale, resultLocale }) {
  const [T, U] = [chartKindText(resultLocale), chartKindText(locale ?? resultLocale)];
  const columns = columnVariables.slice(0, 3);
  if (columns.length < 2) throw new Error(U('text.twoColumns'));
  const rows = data.filter((row) => columns.every(({ name }) => present(row[name])));
  if (!rows.length) throw new Error(t('chartNeedsTwoObservations'));
  const values = columns.map((column, i) => setValue(groupLevels(column, allData), options[`vennValue${i + 1}`]));
  const labels = columnNames(columns);
  const names = columns.map((_, i) => (values[i] === null || YES.test(values[i]) ? labels[i] : `${labels[i]} = ${values[i]}`));
  const counts = {};
  for (const row of rows) { const region = columns.map(({ name }, i) => (String(row[name]) === values[i] ? 1 : 0)).join(''); counts[region] = (counts[region] ?? 0) + 1; }
  const inside = (test) => Object.entries(counts).reduce((sum, [region, n]) => sum + (test(region) ? n : 0), 0);
  const sizes = columns.map((_, i) => inside((region) => region[i] === '1'));
  const equal = () => EQUAL[columns.length].map(([x, y]) => ({ x, y, r: 1 }));
  let circles = options.vennProportional ? proportionalCircles(sizes, (i, j) => inside((region) => region[i] === '1' && region[j] === '1')) : equal();
  let layout = circles && regionPlaces(circles);
  const drawable = layout && Object.entries(counts).every(([region, n]) => !n || !region.includes('1') || layout.places[region]);
  if (!drawable) { circles = equal(); layout = regionPlaces(circles); }
  const regions = Array.from({ length: 2 ** columns.length }, (_, i) => i.toString(2).padStart(columns.length, '0')).reverse().map((region) => {
    const n = counts[region] ?? 0;
    const list = names.filter((_, i) => region[i] === '1');
    return { region, n, percent: (100 * n) / rows.length, name: list.length ? list.join(' ∩ ') : T('text.outside'), ...layout.places[region] };
  });
  return {
    layers: { circles, box: layout.box, regions, names, sizes, groups: names, total: rows.length, headings: { region: T('text.region'), n: T('text.count') } },
    groupField: '__colour', height: 400, xLabel: '', yLabel: '', summary: options.vennProportional && !drawable ? T('text.notProportional') : '',
  };
}

export function draw({ layers, context, o, opacity, strokeWidth, ink, groupColour, colourField }) {
  const fs = o.fontSize;
  const { circles, box, regions, names, sizes } = layers;
  const mark = svgMark(({ add, left, right, top, bottom }) => {
    const label = fs * 2.8;
    const scale = Math.min((right - left) / (box[2] - box[0]), (bottom - top - label * 2) / (box[3] - box[1])) * o.vennSize;
    const x = (value) => (left + right) / 2 + (value - (box[0] + box[2]) / 2) * scale;
    const y = (value) => (top + bottom) / 2 + (value - (box[1] + box[3]) / 2) * scale;
    circles.forEach((c, i) => add('circle', { cx: x(c.x), cy: y(c.y), r: c.r * scale, fill: colourField ? groupColour(names[i]) : ink, 'fill-opacity': o.vennFill ? 0.25 * opacity : 0, stroke: colourField ? groupColour(names[i]) : ink, 'stroke-width': strokeWidth + 0.5, title: `${names[i]}\nn = ${sizes[i]}` }));
    circles.forEach((c, i) => {
      // The third circle's name below, the others above, each over its own side.
      const below = i === 2;
      const px = x(c.x) + (circles.length === 1 || below ? 0 : Math.sign(i - 0.5) * c.r * scale * 0.35);
      const py = below ? y(c.y + c.r) + fs * 1.3 : y(c.y - c.r) - fs * 1.7;
      const half = Math.max(20, Math.min(px - left, right - px, below ? Infinity : Math.abs(px - (left + right) / 2) + c.r * scale * 0.3));
      add('text', { 'data-text': 'name', x: px, y: py, 'text-anchor': 'middle', fill: 'currentColor', 'font-size': fs, 'font-weight': 700 }, shortened(names[i], fs, half * 2));
      add('text', { 'data-text': 'value', x: px, y: py + fs * 1.2, 'text-anchor': 'middle', fill: 'currentColor', 'font-size': fs }, `n = ${sizes[i]}`);
    });
    const text = (d) => (o.vennPercent ? `${d.n} (${d.percent.toFixed(1)}%)` : String(d.n));
    for (const d of regions) {
      if (d.x === undefined) continue;
      const size = Math.min(fs * 1.25, Math.max(8, (fs * 1.25 * d.room * scale * 2.4) / textWidth(text(d), fs * 1.25)));
      add('text', { 'data-text': 'value', x: x(d.x), y: y(d.y), dy: '0.35em', 'text-anchor': 'middle', 'font-size': size, ...haloText(o.vennFill ? 'none' : context.colors?.background), title: d.name }, text(d));
    }
    const outside = regions.at(-1);
    add('text', { 'data-text': 'value', x: right, y: bottom, 'text-anchor': 'end', fill: 'currentColor', 'font-size': fs }, `${outside.name}: ${text(outside)}`);
  });
  return { marks: [mark], xAxis: { axis: null }, yAxis: { axis: null }, extra: { grid: false, marginLeft: 10, marginRight: 10, marginTop: 16, marginBottom: 10 } };
}

export function table({ layers }) {
  const { headings, regions } = layers;
  return { columns: [{ key: 'name', label: headings.region }, { key: 'n', label: headings.n }, { key: 'percent', label: '%' }], rows: regions };
}
