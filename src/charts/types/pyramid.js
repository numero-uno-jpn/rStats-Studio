// The numbers of two groups by age, back to back. The rows (or a column of numbers of people) are counted here.
import { chartKindText } from '../../i18n/chart-kinds.js';
import { groupLevels } from '../chart-values.js';

const present = (value) => value !== null && value !== undefined && value !== '';

/** The two groups shown: those chosen, else the first two that are left. */
export function pyramidGroups(levels, left, right) {
  const chosen = levels.includes(left) ? left : levels.find((level) => level !== right);
  return [chosen, levels.includes(right) ? right : levels.find((level) => level !== chosen)];
}

/** Which band an age is in; without the noise of decimal fractions (0.3 / 0.1 = 2.9999999999999996). */
const bandOf = (age, width) => Math.floor(Number((age / width).toPrecision(12)));

// allData: the rows of all panels, which all show the same two groups.
export async function data({ data, allData = data, xVariable, yVariable, groupVariable, options, t, locale, resultLocale }) {
  if (!xVariable || !groupVariable) throw new Error(t('chartNeedsX'));
  const [T, U] = [chartKindText(resultLocale), chartKindText(locale ?? resultLocale)];
  const [age, sex, count] = [xVariable.name, groupVariable.name, yVariable?.name];
  const usable = data.filter((row) => present(row[age]) && Number.isFinite(Number(row[age])) && present(row[sex]) && (!count || (present(row[count]) && Number.isFinite(Number(row[count])))));
  const levels = groupLevels(groupVariable, allData);
  if (levels.length < 2) throw new Error(U('text.twoGroups'));
  const groups = pyramidGroups(levels, options.pyramidLeft, options.pyramidRight);
  if (groups[0] === groups[1]) throw new Error(U('text.twoDifferent'));
  if (count && usable.some((row) => Number(row[count]) < 0)) throw new Error(U('text.notNegative'));
  const from = options.pyramidFrom ?? -Infinity;
  const to = options.pyramidTo ?? Infinity;
  const shown = usable.filter((row) => groups.includes(String(row[sex])) && Number(row[age]) >= from && Number(row[age]) <= to);
  const weight = (row) => (count ? Number(row[count]) : 1);
  const total = shown.reduce((sum, row) => sum + weight(row), 0);
  if (!(total > 0)) throw new Error(U('text.noAges'));
  const ages = shown.map((row) => Number(row[age]));
  const [youngest, oldest] = [ages.reduce((a, b) => Math.min(a, b)), ages.reduce((a, b) => Math.max(a, b))];
  const width = options.pyramidWidth > 0 ? options.pyramidWidth : oldest - youngest > 40 ? 5 : oldest - youngest > 12 ? 2 : 1;
  const first = bandOf(youngest, width);
  const bands = Array.from({ length: Math.min(400, bandOf(oldest, width) - first + 1) }, (_, index) => {
    const start = Number(((first + index) * width).toPrecision(12));
    const end = Number((start + width).toPrecision(12));
    // Whole years: 0–4; one year: 7; other widths: 0–2.5.
    const label = Number.isInteger(width) && Number.isInteger(start) ? (width === 1 ? String(start) : `${start}–${end - 1}`) : `${start}–${end}`;
    return { start, label };
  });
  const cells = bands.flatMap(({ start, label }, band) => groups.map((group, side) => ({ band, start, label, group, side, n: 0 })));
  for (const row of shown) {
    const cell = cells[(bandOf(Number(row[age]), width) - first) * 2 + groups.indexOf(String(row[sex]))];
    if (cell) cell.n += weight(row);
  }
  for (const cell of cells) cell.percent = (100 * cell.n) / total;
  return {
    layers: { cells, bands, groups, headings: { ages: T('text.ages'), people: T('text.people'), share: T('text.shareOfAll'), group: groupVariable.label || groupVariable.name } },
    groupField: sex, needsNumericX: true, height: 110 + bands.length * 16,
    xLabel: T(options.pyramidUnit === 'count' ? 'text.people' : 'text.shareOfAll'), yLabel: xVariable.label || xVariable.name,
  };
}

export function draw({ Plot, layers, o, opacity, ink, colourField }) {
  const { cells, bands, groups, headings } = layers;
  const key = o.pyramidUnit === 'count' ? 'n' : 'percent';
  const limit = Math.max(...cells.map((cell) => cell[key]));
  const signed = (cell) => (cell.side ? 1 : -1) * cell[key];
  const place = (at) => (o.pyramidOrder === 'oldTop' ? at : bands.length - 1 - at);
  const every = Math.ceil(bands.length / 30);
  return {
    marks: [
      Plot.rect(cells, { x1: 0, x2: signed, y1: (d) => place(d.band) - 0.46, y2: (d) => place(d.band) + 0.46, fill: colourField ? 'group' : ink, fillOpacity: opacity, tip: true,
        title: (d) => `${d.group}, ${d.label}\n${headings.people}: ${d.n}\n${headings.share}: ${d.percent.toFixed(1)}` }),
      Plot.ruleX([0]),
      Plot.text(groups, { frameAnchor: 'top', x: (_, side) => (side ? 1 : -1) * limit * 0.55, dy: -14, text: (d) => d, className: 'figure-name', fill: 'currentColor', fontWeight: 700 }),
    ],
    xAxis: { nice: false, ...(Number.isFinite(o.xMin) && Number.isFinite(o.xMax) ? {} : { domain: [-limit * 1.05, limit * 1.05] }), tickFormat: (value) => String(Math.abs(Number(value.toPrecision(6)))), labelArrow: 'none', labelAnchor: 'center' },
    yAxis: { type: 'linear', nice: false, domain: [-0.6, bands.length - 0.4], ticks: bands.map((_, index) => index).filter((index) => index % every === 0).map(place), tickFormat: (at) => bands[place(at)]?.label ?? '', labelArrow: 'none', grid: false },
    extra: { marginLeft: 74, marginTop: 34, ...(colourField ? { color: { domain: groups, legend: false } } : {}) },
  };
}

export function table({ layers }) {
  const { headings, cells } = layers;
  return { columns: [{ key: 'label', label: headings.ages }, { key: 'group', label: headings.group }, { key: 'n', label: headings.people }, { key: 'percent', label: headings.share }], rows: cells };
}
