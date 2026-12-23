// How many are left at each stage, one bar per stage, centred.
import { chartKindText } from '../../i18n/chart-kinds.js';
import { namesWidth, present, shownNumber } from '../chart-names.js';
import { groupLevels } from '../chart-values.js';

export async function data({ data, xVariable, yVariable, groupVariable, options, t, locale, resultLocale }) {
  if (!xVariable) throw new Error(t('chartNeedsX'));
  const T = chartKindText(resultLocale);
  const usable = data.filter((row) => present(row[xVariable.name]) && (!yVariable || (present(row[yVariable.name]) && Number.isFinite(Number(row[yVariable.name])))) && (!groupVariable || present(row[groupVariable.name])));
  if (yVariable && usable.some((row) => Number(row[yVariable.name]) < 0)) throw new Error(chartKindText(locale ?? resultLocale)('text.notNegative'));
  const groups = groupVariable ? groupLevels(groupVariable, usable) : [];
  const seen = [...new Set(usable.map((row) => String(row[xVariable.name])))];
  let stages = seen.map((name) => {
    const rows = usable.filter((row) => String(row[xVariable.name]) === name);
    const sum = (list) => list.reduce((total, row) => total + (yVariable ? Number(row[yVariable.name]) : 1), 0);
    return { name, n: sum(rows), parts: groups.map((group) => ({ group, n: sum(rows.filter((row) => String(row[groupVariable.name]) === group)) })) };
  });
  if (!stages.some(({ n }) => n > 0)) throw new Error(t('chartNeedsTwoObservations'));
  // Totals typed in, one row per stage: as they stand. Rows that are counted: the largest first.
  const order = options.funnelOrder === 'auto' ? (yVariable && usable.length <= seen.length * Math.max(1, groups.length) ? 'data' : 'value') : options.funnelOrder;
  if (order === 'value') stages.sort((a, b) => b.n - a.n);
  if (order === 'level') { const levels = groupLevels(xVariable, usable); stages.sort((a, b) => levels.indexOf(a.name) - levels.indexOf(b.name)); }
  stages = stages.map((stage, i) => ({ ...stage, i, ofFirst: stages[0].n ? (100 * stage.n) / stages[0].n : null, ofPrevious: i && stages[i - 1].n ? (100 * stage.n) / stages[i - 1].n : null }));
  return {
    layers: { stages, groups, headings: { n: yVariable ? yVariable.label || yVariable.name : T('text.count'), ofFirst: T('text.ofFirst'), ofPrevious: T('text.ofPrevious') } },
    groupField: groupVariable?.name, height: 80 + stages.length * 46, xLabel: xVariable.label || xVariable.name, yLabel: '',
  };
}

export function draw({ Plot, layers, o, opacity, ink, colourField }) {
  const { stages, headings, groups } = layers;
  const widest = Math.max(...stages.map(({ n }) => n));
  const percent = (value) => (value === null ? '' : `${value.toFixed(1)}%`);
  const label = { value: (d) => shownNumber(d.n), first: (d) => percent(d.ofFirst), previous: (d) => percent(d.ofPrevious), both: (d) => `${shownNumber(d.n)} (${percent(d.ofFirst)})`, none: () => '' }[o.funnelText];
  const parts = stages.flatMap((stage) => {
    let from = -stage.n / 2;
    return (groups.length ? stage.parts : [{ group: null, n: stage.n }]).map((part) => { const x1 = from; from += part.n; return { ...part, x1, x2: from, stage }; });
  });
  const half = o.funnelShape === 'area' ? 0.5 : 0.38;
  const next = (part) => parts.find(({ stage, group }) => stage.i === part.stage.i + 1 && group === part.group);
  const corner = (part, y, of = part) => ({ y, x1: of.x1, x2: of.x2, group: part.group });
  const fill = colourField ? { fill: 'group' } : { fill: ink };
  const text = (d) => `${d.stage.name}${d.group ? `, ${d.group}` : ''}\n${headings.n}: ${shownNumber(d.n)}\n${headings.ofFirst}: ${percent(d.stage.ofFirst)}${d.stage.i ? `\n${headings.ofPrevious}: ${percent(d.stage.ofPrevious)}` : ''}`;
  const area = o.funnelShape === 'area';
  return {
    marks: [
      ...(area ? parts.map((part) => Plot.areaX([corner(part, part.stage.i - half), corner(part, part.stage.i + half, next(part))], { y: 'y', x1: 'x1', x2: 'x2', z: null, ...fill, fillOpacity: opacity }))
        : o.funnelConnector ? stages.slice(1).map((stage) => Plot.areaX([{ y: stage.i - 1 + half, n: stages[stage.i - 1].n }, { y: stage.i - half, n: stage.n }], { y: 'y', x1: (d) => -d.n / 2, x2: (d) => d.n / 2, fill: 'currentColor', fillOpacity: 0.12 })) : []),
      Plot.rect(parts, { x1: 'x1', x2: 'x2', y1: (d) => d.stage.i - half, y2: (d) => d.stage.i + half, ...(area ? { fill: 'transparent' } : { ...fill, fillOpacity: opacity }), title: text, tip: true }),
      ...(area ? [Plot.ruleY(stages.slice(1).map(({ i }) => i - 0.5), { stroke: 'var(--plot-background)', strokeWidth: 2 })] : []),
      Plot.text(stages, { frameAnchor: 'right', y: 'i', dx: 6, textAnchor: 'start', text: label, fill: 'currentColor' }),
    ],
    xAxis: { axis: null, domain: [-widest / 2, widest / 2] },
    yAxis: { type: 'linear', nice: false, reverse: true, domain: [-0.55, stages.length - 0.45], ticks: stages.map(({ i }) => i), tickFormat: (i) => stages[i]?.name ?? '', tickSize: 0, label: null },
    extra: {
      grid: false, marginTop: 30, marginBottom: 12, marginLeft: Math.round(namesWidth(stages.map(({ name }) => name), o.fontSize, 220) + 20), marginRight: Math.round(namesWidth(stages.map(label), o.fontSize) + 22),
      ...(colourField ? { color: { domain: groups, legend: o.legend } } : {}),
    },
  };
}

export function table({ layers, xLabel }) {
  const { headings, stages } = layers;
  return { columns: [{ key: 'name', label: xLabel }, { key: 'n', label: headings.n }, { key: 'ofFirst', label: headings.ofFirst }, { key: 'ofPrevious', label: headings.ofPrevious }], rows: stages };
}
