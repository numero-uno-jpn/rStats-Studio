import { madeColumn } from '../figures-shared.js';

/** The standardized differences before and after, and the propensity scores of the two groups. */
export function figures({ result }, { T }) {
  const { design } = result;
  const groups = [T('before'), T('after')];
  const rows = ['smdBefore', 'smdAfter'].flatMap((key, i) => design.terms.map((term) => ({ x: term[key], name: term.name, group: groups[i] }))).filter(({ x }) => Number.isFinite(x));
  return [
    ...(rows.length ? [{
      id: 'balance', label: T('balance'), kind: 'balance', height: Math.max(240, 100 + 30 * design.terms.length), options: {}, note: T('balanceNote'),
      payload: { xLabel: T('standardizedDifference'), yLabel: '', numeric: true, groupField: 'group', groupLabel: '', layers: { groups, rows, names: design.terms.map((term) => term.name) } },
    }] : []),
    ...(design.scores ? [{
      id: 'propensity', label: T('propensity'), kind: 'histogram', rows: design.scores.map((score, i) => ({ __score: score, __group: design.levels[design.treat[i]] })),
      x: madeColumn('__score', T('propensity')), group: madeColumn('__group', T('group'), { type: 'text', role: 'nominal', levels: design.levels }), options: {}, note: T('propensityNote'),
    }] : []),
  ];
}
