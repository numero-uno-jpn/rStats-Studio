// Something that changes during the follow-up (a transplant, a new drug) as a covariate of a Cox regression: 0 until its time and
// 1 from then on. Each person becomes one interval before and one after the change (tmerge of rStats.js), so that the time
// before it is not counted for those who changed.

const isBlank = (value) => value === null || value === undefined || value === '';
const isNumber = (value) => !isBlank(value) && Number.isFinite(Number(value));

/** The name of the covariate in the formula: after_v3 for the times in v3. */
export const afterName = (alias) => `after_${alias}`;

/** Why it cannot be done: `key` of i18n/options (cox.problem.<key>). */
export class ChangeProblem extends Error {}

/**
 * input: { tests (rStats.js), formula, data (by formula name), event (the value that is the event), columns (formula names of
 *   the times of the changes) }.
 * Returns { formula, data, people (the row of the data each interval belongs to), changed: [{ alias, n }] }.
 */
export function withChanges({ tests, formula, data, event, columns }) {
  const [, time, status, right] = /^\s*Surv\s*\(\s*(v\d+)\s*,\s*(v\d+)\s*\)\s*~([\s\S]*)$/.exec(formula) ?? [];
  if (!time || columns.some((alias) => alias === time || alias === status || new RegExp(`\\b${alias}\\b`).test(right))) throw new ChangeProblem('changeFormula');
  const known = data[time].flatMap((value, i) => (isNumber(value) && !isBlank(data[status][i]) ? [i] : []));
  if (known.some((i) => Number(data[time][i]) <= 0)) throw new ChangeProblem('changeZero');
  const base = { person: known, stop: known.map((i) => Number(data[time][i])), happened: known.map((i) => Number(String(data[status][i]) === String(event))) };
  let long = tests.tmerge(base, base, { id: 'person', tstop: 'stop', ops: { event: { type: 'event', time: 'stop', value: 'happened' } } });
  const changed = [];
  for (const alias of columns) {
    const places = known.filter((i) => isNumber(data[alias][i]));
    changed.push({ alias, n: places.filter((i) => Number(data[alias][i]) < Number(data[time][i])).length });
    if (!changed.at(-1).n) throw new ChangeProblem('changeNone');
    long = tests.tmerge(long, { person: places, at: places.map((i) => Number(data[alias][i])) }, { id: 'person', ops: { [afterName(alias)]: { type: 'tdc', time: 'at' } } });
  }
  const people = Array.from(long.person, Number);
  const names = Object.keys(data).filter((name) => new RegExp(`\\b${name}\\b`).test(right));
  return {
    formula: `Surv(tstart, tstop, event) ~${right.trimEnd()} + ${columns.map(afterName).join(' + ')}`,
    data: {
      tstart: long.tstart, tstop: long.tstop, event: long.event,
      ...Object.fromEntries(columns.map((alias) => [afterName(alias), long[afterName(alias)]])),
      ...Object.fromEntries(names.map((name) => [name, people.map((i) => data[name][i])])),
    },
    people, changed,
  };
}
