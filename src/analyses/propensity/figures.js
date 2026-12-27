import { madeColumn } from '../figures-shared.js';

/** The standardized differences before and after, and the propensity scores and the weights of the two groups. */
export function figures({ result }, { T }) {
  const { design, outcome } = result;
  const groups = [T('before'), T('after')];
  const spread = (id, field, values, note) => ({
    id, label: T(id), kind: 'histogram', rows: values.map((value, i) => ({ [field]: value, __group: design.levels[design.treat[i]] })),
    x: madeColumn(field, T(id)), group: madeColumn('__group', T('group'), { type: 'text', role: 'nominal', levels: design.levels }), context: { mirrored: true }, options: {}, note: T(note),
  });
  const rows = ['smdBefore', 'smdAfter'].flatMap((key, i) => design.terms.map((term) => ({ x: term[key], name: term.name, group: groups[i] }))).filter(({ x }) => Number.isFinite(x));
  return [
    ...(rows.length ? [{
      id: 'balance', label: T('balance'), kind: 'balance', height: Math.max(240, 100 + 30 * design.terms.length), options: {}, note: T('balanceNote'),
      payload: { xLabel: T('standardizedDifference'), yLabel: '', numeric: true, groupField: 'group', groupLabel: '', layers: { groups, rows, names: design.terms.map((term) => term.name) } },
    }] : []),
    ...(design.scores ? [spread('propensity', '__score', design.scores, 'propensityNote')] : []),
    ...(design.method === 'weight' ? [spread('balancingWeights', '__weight', design.weights, 'balancingWeightsNote')] : []),
    ...(outcome?.curves ? ['before', 'after'].map((when) => {
      const { steps, censor, bounded } = outcome.curves[when]; // not bounded: matched, in a record made before 2026-12-28
      return {
        id: `survival.${when}`, label: T(`survival.${when}`), kind: 'steps', height: 360, options: {}, note: [T('survivalNote'), when === 'after' && !bounded ? T('survivalNoBand') : ''].filter(Boolean).join(' '),
        payload: { xLabel: T('survivalTime'), yLabel: T('survivalShare'), numeric: true, groupField: 'group', groupLabel: T('group'), layers: { groups: design.levels, steps, censor, band: bounded } },
      };
    }) : []),
  ];
}
