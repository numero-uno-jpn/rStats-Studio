// Something that changes during the follow-up (a transplant, a new drug) as a covariate of a Cox regression: 0 until its time and
// 1 from then on. Each person becomes one interval before and one after the change (tmerge of rStats.js), so that the time
// before it is not counted for those who changed.

import { formulaName, mentions, NAME, plainText } from '../../services/formula-words.js';

const isBlank = (value) => value === null || value === undefined || value === '';
const isNumber = (value) => !isBlank(value) && Number.isFinite(Number(value));

/** The name of the covariate in the formula: "after surgery" for the times in "surgery". */
const afterName = (alias) => formulaName(`after ${plainText(alias)}`);

/** The formula name of the column whose times made a covariate, from the `changes` of a result. */
export const changedColumn = (changes, name) => changes?.columns?.find((column) => column.name === name)?.alias;

/** Why it cannot be done: `key` of i18n/options (cox.problem.<key>). */
export class ChangeProblem extends Error {}

/**
 * input: { tests (rStats.js), formula, data (by formula name), event (the value that is the event), columns (formula names of
 *   the times of the changes) }.
 * Returns { formula, data, people (the row of the data each interval belongs to), changed: [{ alias, name (of the covariate), n }] }.
 */
export function withChanges({ tests, formula, data, event, columns }) {
  const [, time, status, right] = new RegExp(`^\\s*Surv\\s*\\(\\s*(${NAME})\\s*,\\s*(${NAME})\\s*\\)\\s*~([\\s\\S]*)$`, 'u').exec(formula) ?? [];
  if (!data[time] || !data[status] || columns.some((alias) => alias === time || alias === status || mentions(right, alias))) throw new ChangeProblem('changeFormula');
  // What is made here has names of its own: the data can have a column "event".
  const taken = new Set(Object.keys(data));
  const fresh = (name) => { let own = name; while (taken.has(own)) own += '_'; taken.add(own); return own; };
  const [start, stop, happened] = ['tstart', 'tstop', 'event'].map(fresh);
  const after = new Map(columns.map((alias) => [alias, fresh(afterName(alias))]));
  const known = data[time].flatMap((value, i) => (isNumber(value) && !isBlank(data[status][i]) ? [i] : []));
  if (known.some((i) => Number(data[time][i]) <= 0)) throw new ChangeProblem('changeZero');
  const base = { person: known, stop: known.map((i) => Number(data[time][i])), happened: known.map((i) => Number(String(data[status][i]) === String(event))) };
  let long = tests.tmerge(base, base, { id: 'person', tstop: 'stop', ops: { event: { type: 'event', time: 'stop', value: 'happened' } } });
  const changed = [];
  for (const alias of columns) {
    const places = known.filter((i) => isNumber(data[alias][i]));
    changed.push({ alias, name: after.get(alias), n: places.filter((i) => Number(data[alias][i]) < Number(data[time][i])).length });
    if (!changed.at(-1).n) throw new ChangeProblem('changeNone');
    long = tests.tmerge(long, { person: places, at: places.map((i) => Number(data[alias][i])) }, { id: 'person', ops: { [after.get(alias)]: { type: 'tdc', time: 'at' } } });
  }
  const people = Array.from(long.person, Number);
  const names = Object.keys(data).filter((name) => mentions(right, name));
  return {
    formula: `Surv(${start}, ${stop}, ${happened}) ~${right.trimEnd()} + ${[...after.values()].join(' + ')}`,
    data: {
      [start]: long.tstart, [stop]: long.tstop, [happened]: long.event,
      ...Object.fromEntries([...after.values()].map((name) => [name, long[name]])),
      ...Object.fromEntries(names.map((name) => [name, people.map((i) => data[name][i])])),
    },
    people, changed,
  };
}
