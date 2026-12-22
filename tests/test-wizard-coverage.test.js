// The methods and example cases of the navigator branch against the wizard (tests/fixtures/navigator-*).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { testWizardSources } from '../src/data/test-wizard-sources.js';
import { testWizardTexts } from '../src/i18n/test-wizard.js';
import { flowOf } from '../src/services/test-wizard/index.js';
import coverage from './fixtures/navigator-coverage.js';
import { flowAreas, runOpened, variable } from './helpers/wizard-harness.js';

const methods = JSON.parse(readFileSync(new URL('./fixtures/navigator-methods.json', import.meta.url), 'utf8'));

let seed = 11;
const next = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const pick = (list) => list[Math.floor(next() * list.length)];
const normal = () => next() + next() + next() + next() - 2;
const each = (names, ...rest) => names.map((name) => variable(name, ...rest));
const words = ['low', 'mid', 'high'];
const people = {
  rows: Array.from({ length: 90 }, (_, i) => {
    const level = normal();
    return {
      person: 1 + (i % 30), arm: 'abc'[i % 3], sex: i % 2 ? 'm' : 'f', age: Math.round(50 + 8 * level + 6 * normal()),
      x1: 12 + 2 * level + normal(), x2: 12.4 + 2 * level + normal(), x3: 12.2 + 2 * level + normal(),
      score1: Math.min(5, Math.max(1, Math.round(3 + level + normal()))), score2: Math.min(5, Math.max(1, Math.round(3 + level + normal()))), score3: Math.min(5, Math.max(1, Math.round(3 + level + normal()))),
      grade1: pick(words), site1: pick(['north', 'south', 'west']), site2: pick(['north', 'south', 'west']),
      yes1: next() < 0.45 + 0.1 * level ? 'yes' : 'no', yes2: pick(['no', 'yes']), rare: i === 7 ? 'yes' : 'no',
      bit1: pick([0, 1]), bit2: pick([0, 1]), bit3: pick([0, 1]), falls: Math.floor(3 * next() * next() * 3), time: 1 + 20 * next(), status: pick(['alive', 'dead']),
    };
  }),
  variables: [
    variable('person', 'integer', 'id'), variable('arm', 'factor', 'nominal', ['a', 'b', 'c']), variable('sex', 'factor', 'nominal', ['f', 'm']),
    ...each(['age', 'falls'], 'integer', 'continuous'), ...each(['x1', 'x2', 'x3', 'time'], 'number', 'continuous'), ...each(['score1', 'score2', 'score3'], 'integer', 'ordinal'),
    variable('grade1', 'factor', 'ordinal', words), ...each(['site1', 'site2'], 'factor', 'nominal', ['north', 'south', 'west']), ...each(['yes1', 'yes2', 'rare'], 'factor', 'nominal', ['no', 'yes']),
    ...each(['bit1', 'bit2', 'bit3'], 'integer', 'nominal'), variable('status', 'factor', 'nominal', ['alive', 'dead']),
  ],
};
const studies = {
  rows: Array.from({ length: 12 }, (_, i) => ({ study: 'S' + (i + 1), n1: 60 + 7 * i, n2: 64 + 5 * i, mean1: 10 + normal(), mean2: 11 + normal(), sd1: 3 + next(), sd2: 3 + next(), e1: 8 + (i % 5), e2: 12 + (i % 4), t1: 100 + 9 * i, t2: 110 + 8 * i, r: 0.3 + 0.1 * normal(), effect: 0.4 + 0.2 * normal(), se: 0.1 + 0.05 * next() })),
  variables: [variable('study', 'text', 'nominal'), ...each(['n1', 'n2', 'e1', 'e2'], 'integer', 'continuous'), ...each(['mean1', 'mean2', 'sd1', 'sd2', 't1', 't2', 'r', 'effect', 'se'], 'number', 'continuous')],
};
const COLUMN_KEYS = ['outcome', 'group', 'second', 'first', 'person', 'length', 'time', 'status', 'subject', 'truth', 'mean1', 'sd1', 'n1', 'mean2', 'sd2', 'n2', 'event1', 'event2', 'time1', 'time2', 'effect', 'se', 'r', 'n', 'study'];
const withIds = (answers, dataset) => Object.fromEntries(Object.entries(answers).map(([key, value]) => {
  const id = (name) => dataset.variables.find((item) => item.name === name)?.id;
  if (Array.isArray(value)) return [key, value.map(id)];
  return [key, (COLUMN_KEYS.includes(key) || (key === 'event' && dataset === studies)) && id(value) ? id(value) : value];
}));

test('every method of the navigator is offered by the wizard, or left out for a reason', async () => {
  assert.deepEqual(Object.keys(coverage).sort(), Object.keys(methods).sort());
  const problems = [];
  let cases = 0;
  for (const [method, entry] of Object.entries(coverage)) {
    if (typeof entry === 'string') { assert.ok(entry.length > 20, method); continue; }
    const [purpose, given, name, role] = entry;
    const flow = flowOf(purpose);
    const dataset = purpose === 'meta' ? studies : purpose === 'planning' ? { rows: [], variables: [] } : people;
    const step = flow.steps({ dataset, answers: withIds(given, dataset), rs: await flowAreas(flow) }).at(-1);
    if (role === 'opened') {
      if (step.id !== 'stop' || !step.open?.some((item) => item.analysis.section === name)) problems.push(`${method}: does not open ${name}`);
      continue;
    }
    const got = step.id !== 'result' ? `ends at ${step.id}` : step.test === name ? 'recommended' : step.options.sound.includes(name) ? 'other' : step.options.discouraged.includes(name) ? 'discouraged' : `not offered; ${step.test} is recommended`;
    if (got !== role) { problems.push(`${method}: ${name} is ${got}, not ${role}`); continue; }
    try { await runOpened(step.open(name), dataset); } catch (error) { problems.push(`${method}: ${name} does not run: ${error.message}`); }
    cases += methods[method].length;
  }
  assert.deepEqual(problems, []);
  // Most of the branch's example cases end where it expected them to; the others are explained by a role or a reason.
  assert.ok(cases >= 110, `${cases} example cases`);
});

test('the sources: tests of the wizard, links to a DOI, author and year', () => {
  for (const [name, list] of Object.entries(testWizardSources)) {
    assert.ok(testWizardTexts['testWizardTest.' + name] || testWizardTexts['tableOneTest.' + name] || ['chisq', 'welch-t', 'welch-anova', 'brunner-munzel', 'kruskal-wallis', 'n-1-chisq', 'spearman', 'kendall', 'jonckheere', 'cochran-armitage'].includes(name), name);
    assert.ok(list.length >= 1 && list.length <= 2, name);
    for (const { text, url } of list) { assert.match(url, /^https:\/\/doi\.org\/10\.\d{4,}\//); assert.match(text, /\(\d{4}\)/); }
  }
});
