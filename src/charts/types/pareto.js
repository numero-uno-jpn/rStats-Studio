// Counts (or the sums of an amount) from the largest, with their running share. Both are on one scale: the total is 100 %.
import { chartKindText } from '../../i18n/chart-kinds.js';
import { asColumn } from '../chart-values.js';

const present = (value) => value !== null && value !== undefined && value !== '';

export async function data({ data, xVariable, yVariable, t, locale, resultLocale }) {
  if (!xVariable) throw new Error(t('chartNeedsX'));
  const [T, U] = [chartKindText(resultLocale), chartKindText(locale ?? resultLocale)];
  const [by, amount] = [xVariable.name, yVariable?.name];
  const usable = data.filter((row) => present(row[by]) && (!amount || (present(row[amount]) && Number.isFinite(Number(row[amount])))));
  if (amount && usable.some((row) => Number(row[amount]) < 0)) throw new Error(U('text.notNegative'));
  const sums = new Map();
  for (const row of usable) sums.set(String(row[by]), (sums.get(String(row[by])) ?? 0) + (amount ? Number(row[amount]) : 1));
  const total = [...sums.values()].reduce((sum, value) => sum + value, 0);
  if (!(total > 0)) throw new Error(t('chartNeedsTwoObservations'));
  let running = 0;
  const bars = [...sums].sort((a, b) => b[1] - a[1]).map(([x, y], index) => { running += y; return { x, y, index, percent: (100 * y) / total, cumulative: (100 * running) / total }; });
  const yLabel = amount ? yVariable.label || amount : T('text.count');
  return {
    layers: { bars, total, order: bars.map(({ x }) => x), headings: { cumulative: T('text.cumulative'), share: T('text.shareOfAll'), amount: yLabel } },
    xLabel: xVariable.label || by, yLabel, targetRows: usable, targetColumns: { x: asColumn(xVariable) },
  };
}

export function draw({ Plot, layers, o, r, strokeWidth, opacity, ink }) {
  const { bars, total, headings } = layers;
  const percent = o.paretoUnit === 'percent';
  const scale = percent ? 1 : total / 100; // of 1 %
  const at = (d) => d.index + (o.paretoStart === 'right' ? 0.42 : 0);
  const longest = Math.max(...bars.map(({ x }) => [...x].reduce((sum, letter) => sum + (letter.charCodeAt(0) > 0x2e80 ? 1 : 0.58), 0)));
  const turned = longest * bars.length * o.fontSize > 520;
  const cutoff = Number.isFinite(o.paretoCutoff) ? o.paretoCutoff : null;
  return {
    marks: [
      Plot.rect(bars, { x1: (d) => d.index - 0.42, x2: (d) => d.index + 0.42, y1: 0, y2: (d) => d.percent * scale, fill: ink, fillOpacity: 0.75 * opacity, tip: true, title: (d) => `${d.x}\n${headings.amount}: ${Number(d.y.toPrecision(6))} (${d.percent.toFixed(1)}%)\n${headings.cumulative}: ${d.cumulative.toFixed(1)}` }),
      Plot.line(bars, { x: at, y: (d) => d.cumulative * scale, stroke: 'currentColor', strokeWidth }),
      Plot.dot(bars, { x: at, y: (d) => d.cumulative * scale, fill: 'currentColor', r }),
      ...(cutoff === null ? [] : [Plot.ruleY([cutoff * scale], { stroke: 'currentColor', strokeDasharray: '5,4', strokeOpacity: 0.7 })]),
      ...(percent ? [] : [Plot.axisY([0, 20, 40, 60, 80, 100].map((value) => value * scale), { anchor: 'right', label: headings.cumulative, labelAnchor: 'center', labelArrow: 'none', tickFormat: (value) => `${Math.round(value / scale)}%` })]),
      Plot.axisY({ anchor: 'left' }),
      Plot.ruleY([0]),
    ],
    xAxis: { type: 'linear', domain: [-0.6, bars.length - 0.4], ticks: bars.map((_, index) => index), tickFormat: (index) => bars[index]?.x ?? '', grid: false, labelArrow: 'none', ...(turned ? { tickRotate: -40 } : {}) },
    yAxis: { nice: false, ...(Number.isFinite(o.yMin) && Number.isFinite(o.yMax) ? {} : { domain: [0, 100 * scale] }), ...(percent ? { label: o.yLabel || headings.share } : {}) },
    // Room above for the chart's menu button, which would cover the 100 %.
    extra: { marginRight: percent ? 20 : 68, marginTop: 44, ...(turned ? { marginBottom: Math.round(Math.min(150, 52 + longest * o.fontSize * 0.64)) } : {}) },
  };
}

export function table({ layers, xLabel }) {
  const { headings, bars } = layers;
  return { columns: [{ key: 'x', label: xLabel }, { key: 'y', label: headings.amount }, { key: 'percent', label: headings.share }, { key: 'cumulative', label: headings.cumulative }], rows: bars };
}
