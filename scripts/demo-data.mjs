// The synthetic data of the demos (public/demos/<id>/*.csv): nobody is in them. The same numbers each time.
//   node scripts/demo-data.mjs
import { mkdir, writeFile } from 'node:fs/promises';
import { createRandom } from '../src/autopilot/random.js';

const draws = (seed) => {
  const { next } = createRandom(seed);
  const normal = (mean, sd) => mean + sd * Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next());
  return { next, normal, chance: (p) => next() < p, pick: (list) => list[Math.floor(next() * list.length)] };
};
const rows = (n, make) => Array.from({ length: n }, (_, i) => make(i));
const logistic = (x) => 1 / (1 + Math.exp(-x));
async function write(id, name, list) {
  const columns = Object.keys(list[0]);
  await mkdir(`public/demos/${id}`, { recursive: true });
  await writeFile(`public/demos/${id}/${name}`, [columns.join(','), ...list.map((row) => columns.map((column) => row[column] ?? '').join(','))].join('\n') + '\n');
}

{
  const { normal, pick } = draws(11);
  await write('first-steps', 'blood-pressure.csv', rows(60, (i) => {
    const arm = i % 2 ? 'Active' : 'Placebo';
    return { id: i + 1, arm, age: Math.round(normal(58, 9)), sex: pick(['Female', 'Male']), sbp: Math.round(normal(arm === 'Active' ? 131 : 139, 12)) };
  }));
}
{
  const { next, normal, chance } = draws(23);
  await write('survival', 'follow-up.csv', rows(160, (i) => {
    const arm = i % 2 ? 'New' : 'Standard';
    const age = Math.round(normal(62, 9));
    const event = -Math.log(1 - next()) * 22 * Math.exp(-(arm === 'New' ? -0.55 : 0) - 0.035 * (age - 62));
    const left = chance(0.25) ? next() * 36 : 36; // some leave earlier, all are followed for 36 months at most
    return { id: i + 1, arm, age, months: Math.max(0.1, Math.min(event, left)).toFixed(1), death: event <= left ? 1 : 0 };
  }));
}
{
  const { normal, chance, next } = draws(31);
  await write('logistic', 'readmission.csv', rows(300, (i) => {
    const age = Math.round(normal(68, 11));
    const diabetes = chance(0.35) ? 'Yes' : 'No';
    const smoker = chance(0.3) ? 'Yes' : 'No';
    const p = logistic(-1.5 + 0.035 * (age - 68) + (diabetes === 'Yes' ? 0.8 : 0) + (smoker === 'Yes' ? 0.3 : 0));
    return { id: i + 1, age, diabetes, smoker, readmitted: next() < p ? 'Yes' : 'No' };
  }));
}
{
  const { normal, next } = draws(47);
  const names = ['Abel', 'Brook', 'Cole', 'Dunn', 'Ellis', 'Frost', 'Gray', 'Hale', 'Irwin'];
  await write('meta', 'trials.csv', names.map((name, i) => {
    const se = 0.7 + next() * 1.4;
    return { study: `${name} ${2012 + i}`, difference: normal(-4, Math.hypot(2.6, se)).toFixed(2), se: se.toFixed(2) };
  }));
}
{
  const { next, normal, chance } = draws(83);
  const one = (list, shares) => { let at = next(); return list[shares.findIndex((share) => (at -= share) < 0)] ?? list.at(-1); };
  await write('table-one', 'cohort.csv', rows(140, () => {
    const surgery = chance(0.48);
    return {
      treatment: surgery ? 'Surgery' : 'Drug', age: Math.round(normal(surgery ? 61 : 66, 10)), sex: one(['Female', 'Male'], [0.45, 0.55]),
      bmi: chance(0.06) ? '' : normal(24.5, 3.6).toFixed(1), stage: one(['I', 'II', 'III', 'IV'], surgery ? [0.35, 0.33, 0.22, 0.1] : [0.22, 0.28, 0.3, 0.2]),
      smoking: chance(0.05) ? '' : one(['Never', 'Former', 'Current'], [0.5, 0.3, 0.2]),
      hospital_days: Math.max(1, Math.round(Math.exp(normal(surgery ? 2.1 : 1.6, 0.65)))), complication: one(['None', 'Minor', 'Major'], surgery ? [0.88, 0.08, 0.04] : [0.96, 0.03, 0.01]),
    };
  }));
}
{
  const { next, normal, chance } = draws(97);
  const level = (value, cuts, names) => names[cuts.filter((cut) => value >= cut).length];
  await write('chart', 'trial.csv', rows(160, () => {
    const fresh = chance(0.5); const age = Math.round(Math.min(84, Math.max(34, normal(60, 11)))); const bmi = normal(25, 3.5);
    const before = 118 + 0.45 * age + 0.5 * bmi + normal(0, 9); const change = (fresh ? -14 : -6) + normal(0, 8);
    return {
      treatment: fresh ? 'New drug' : 'Standard', sex: next() < 0.5 ? 'Female' : 'Male', age, bmi: bmi.toFixed(1),
      sbp_before: Math.round(before), sbp_after: Math.round(before + change), severity: level(before + normal(0, 6), [152, 164], ['Mild', 'Moderate', 'Severe']),
      response: level(-change + normal(0, 4), [5, 14], ['Poor', 'Partial', 'Good']),
    };
  }));
}
{
  const { normal, chance } = draws(59);
  await write('tidy', 'pain-scores.csv', rows(24, (i) => {
    const arm = i % 2 ? 'Active' : 'Placebo';
    const start = normal(62, 9);
    const at = (change) => (chance(0.06) ? '' : Math.round(start + change + normal(0, 5)));
    const down = arm === 'Active' ? -9 : -4;
    return { id: i + 1, arm, week0: Math.round(start), week4: at(down), week8: at(down * 2) };
  }));
}
