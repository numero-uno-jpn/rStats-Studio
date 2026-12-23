// Differences of covariates between two groups before and after matching or weighting (love plot): from a result, or in the
// chart builder from the columns, matched here on the propensity score.
import { chartKindText } from '../../i18n/chart-kinds.js';
import { loadRStats, loadRStatsArea } from '../../services/rstats.js';
import { columnNames, present } from '../chart-names.js';
import { groupLevels } from '../chart-values.js';

const isAmount = ({ type, role }) => ['number', 'integer'].includes(type) && !['nominal', 'ordinal'].includes(role);
// Partners at the same distance are drawn at random: the same chart each time.
const SEED = 20260101;

/** Logistic model of the group on the columns (weightit), nearest-neighbour matching on its logit (match), balance (balTab): all of rStats.js. */
export async function data({ data, columnVariables = [], groupVariable, options, locale, resultLocale }) {
  const say = chartKindText(locale ?? resultLocale);
  const T = chartKindText(resultLocale);
  const covariates = columnVariables.filter(({ id }) => id !== groupVariable?.id);
  if (!groupVariable || !covariates.length) throw new Error(say('text.balanceColumns'));
  const rows = data.filter((row) => present(row[groupVariable.name]) && covariates.every((variable) => present(row[variable.name]) && (!isAmount(variable) || Number.isFinite(Number(row[variable.name])))));
  const levels = groupLevels(groupVariable, rows);
  if (levels.length !== 2) throw new Error(say('text.balanceTwoGroups', { n: levels.length }));
  const treated = levels.includes(options.balanceTreated) ? options.balanceTreated : levels[1];
  const control = levels.find((level) => level !== treated);
  const tr = rows.map((row) => (String(row[groupVariable.name]) === treated ? 1 : 0));
  // Short names inside: those of the columns could look like a column with its category.
  const values = Object.fromEntries(covariates.map((variable, i) => [`c${i}`, rows.map((row) => (isAmount(variable) ? Number(row[variable.name]) : String(row[variable.name])))]));
  const [core, causal] = [(await loadRStats()).core, await loadRStatsArea('causal')];
  const { ps } = causal.weightit(tr, values, { method: 'glm', link: 'logit', estimand: 'ATT' });
  if (ps.some((p) => !(p > 1e-9 && p < 1 - 1e-9))) throw new Error(say('text.balanceSeparated'));
  core.setSeed(SEED);
  const caliper = Number(options.balanceCaliper);
  const matched = causal.match(tr, core.qlogis(ps), { estimand: options.balanceEstimand, M: options.balanceMatches, ...(caliper > 0 ? { caliper } : {}) });
  if (!matched.indexTreated.length) throw new Error(say('text.balanceNoPairs'));
  const { rows: names, diffUn, diffAdj } = causal.balTab(tr, values, { match: matched, binary: 'std' });
  const labels = columnNames(covariates);
  const nameOf = (key) => { const at = key.indexOf('_'); const label = labels[Number(key.slice(1, at < 0 ? undefined : at))]; return at < 0 ? label : `${label}: ${key.slice(at + 1)}`; };
  const groups = [T('text.matchBefore'), T('text.matchAfter')];
  const found = names.flatMap((key, i) => [diffUn[i], diffAdj[i]].map((x, k) => ({ x, name: nameOf(key), group: groups[k] }))).filter(({ x }) => Number.isFinite(x));
  if (!found.length) throw new Error(say('text.balanceColumns'));
  const groupName = (level) => `${groupVariable.label || groupVariable.name} (${level})`;
  const count = (list) => new Set(list).size;
  const total = tr.reduce((sum, value) => sum + value, 0);
  return {
    layers: { groups, rows: found, names: [...new Set(found.map(({ name }) => name))] },
    groupField: 'group', groupLabel: '', needsNumericX: true, xScaleValues: found.map(({ x }) => x), xLabel: T('text.balanceAxis'), yLabel: '',
    summary: [
      T('text.balanceMatched', { treated: groupName(treated), control: groupName(control), a: count(matched.indexTreated), all: total, b: count(matched.indexControl), others: rows.length - total }),
      ...(rows.length < data.length ? [T('text.balanceLeftOut', { n: data.length - rows.length })] : []),
    ].join(' '),
  };
}

/** layers: { groups, names: covariates in order, rows: [{ x, name, group }] } */
export function draw({ Plot, layers, r, colourField, ink, o }) {
  const longest = Math.max(0, ...layers.names.map((name) => [...String(name)].reduce((sum, letter) => sum + (letter.charCodeAt(0) > 0x2e80 ? 1 : 0.58), 0)));
  return {
    marks: [
      Plot.ruleX([-0.1, 0.1], { stroke: 'currentColor', strokeDasharray: '4,4', strokeOpacity: 0.6 }),
      Plot.ruleX([0], { stroke: 'currentColor', strokeOpacity: 0.7 }),
      // Before: open circles; after: filled squares.
      ...layers.groups.map((group, k) => Plot.dot(layers.rows.filter((d) => d.group === group), { x: 'x', y: 'name', stroke: colourField ? 'group' : ink, fill: k === 0 ? 'none' : colourField ? 'group' : ink, symbol: k === 0 ? 'circle' : 'square', strokeWidth: 2, r: r + 2, tip: true })),
    ],
    xAxis: { nice: true },
    yAxis: { type: 'point', domain: layers.names, label: null, nice: false, padding: 0.6 },
    extra: { marginLeft: Math.round(Math.min(280, 28 + longest * o.fontSize)), color: { domain: layers.groups, label: ' ' } },
  };
}

export function table({ layers, xLabel }) {
  return { columns: [{ key: 'name', label: '' }, { key: 'group', label: '' }, { key: 'x', label: xLabel }], rows: layers.rows };
}
