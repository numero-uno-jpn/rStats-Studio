// Multiple correspondence analysis: which categories of several columns go together. Everything is from mjca() of rStats.js.
import { isPresent, nameOf } from '../figures-shared.js';
import { columnNames } from '../../charts/chart-names.js';
import { MultivariateProblem } from './canonical.js';

export const MCA_KINDS = ['adjusted', 'indicator', 'Burt'];
const finite = (value) => (Number.isFinite(value) ? value : null);

export function multipleCorrespondence(dataset, { variables: active, supplementary, lambda, dimensions }, { multivariate }) {
  const pick = (ids) => (ids ?? []).map((id) => dataset.variables.find((variable) => variable.id === id)).filter(Boolean);
  const main = pick(active);
  const added = pick(supplementary).filter((variable) => !main.includes(variable));
  if (main.length < 2) throw new MultivariateProblem('mcaColumns');
  const all = [...main, ...added];
  const places = [...dataset.rows.keys()].filter((i) => all.every(({ name }) => isPresent(dataset.rows[i][name])));
  const values = places.map((i) => all.map(({ name }) => String(dataset.rows[i][name])));
  if (all.some((_, j) => new Set(values.map((row) => row[j])).size < 2)) throw new MultivariateProblem('mcaOneValue');
  // Two columns of the data can have the same label; the analysis needs different names.
  const names = columnNames(all);
  const table = { rows: null, cols: names, values };
  const options = { nd: Math.max(1, Math.round(Number(dimensions)) || 2), ...(added.length ? { supcol: added.map((_, j) => main.length + j + 1) } : {}) };
  let fit, plain;
  try {
    fit = multivariate.mjca(table, { ...options, lambda: MCA_KINDS.includes(lambda) ? lambda : 'adjusted' });
    plain = multivariate.mjca(table, { ...options, lambda: 'indicator' });
  } catch { throw new MultivariateProblem('mcaNone'); }
  const kept = Math.min(options.nd, fit.colpcoord.values[0]?.length ?? 0);
  if (!kept) throw new MultivariateProblem('mcaNone');
  const dims = Array.from({ length: kept }, (_, k) => k);
  const at = (matrix, i) => dims.map((k) => finite(matrix?.values?.[i]?.[k]));
  const categories = fit.factors.values.map(([key, level], i) => {
    const place = names.indexOf(key);
    const count = values.filter((row) => row[place] === level).length;
    return { variable: nameOf(all[place]), place, level, count, supplementary: place >= main.length, coord: at(fit.colpcoord, i), contribution: at(fit.colctr, i), quality: at(fit.colcor, i) };
  });
  return {
    kind: 'multivariate-mca', values: fit,
    mca: {
      n: places.length, left: dataset.rows.length - places.length, total: dataset.rows.length, places, lambda: fit.lambda, kept, categories,
      axes: fit.sv.map((value, k) => ({ inertia: value ** 2, share: finite(fit.inertiaE[k]) })).filter(({ inertia }) => inertia > 1e-12),
      // How much of an axis' variance lies between the categories of a column: its contributions, times the inertia of the indicator matrix and the number of columns.
      ratios: main.map((variable, j) => ({ variable: nameOf(variable), values: dims.map((k) => finite(main.length * plain.sv[k] ** 2 * plain.colctr.values.reduce((sum, line, i) => sum + (categories[i].place === j ? line[k] : 0), 0))) })),
      scores: places.map((_, i) => at(fit.rowpcoord, i)),
    },
    nObs: places.length, warnings: fit.warnings,
  };
}
