// Tries the wizard on the data that are easy to get wrong:
//   node tests/fixtures/wizard-traps/run.mjs [part of a file name] [--cards]
// Each file goes through the app's own import, the cards are answered as cases.mjs says, and the analysis is run.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as io from '@numero-uno-jpn/rstats/io';
import { buildImportedRows, makeVariables, readByExtension } from '../../../src/services/rstats-io.js';
import { wizardTextWriter } from '../../../src/i18n/test-wizard.js';
import { scaleKey } from '../../../src/services/test-wizard/flow.js';
import { flowOf, flowSteps, withScales } from '../../../src/services/test-wizard/index.js';
import { flowAreas, runOpened } from '../../helpers/wizard-harness.js';
import { cases } from './cases.mjs';

const [only = ''] = process.argv.slice(2).filter((item) => !item.startsWith('--'));
const showCards = process.argv.includes('--cards');
const write = wizardTextWriter('ja');
const near = (actual, expected, tolerance = 1e-6) => assert.ok(typeof actual === 'number' && Math.abs(actual - expected) <= tolerance * Math.max(1, Math.abs(expected)), `${actual} should be ${expected}`);

function load(file) {
  const { result, kind } = readByExtension(io, new Uint8Array(readFileSync(new URL(`./${file}.csv`, import.meta.url))), 'csv');
  const variables = makeVariables(result, kind);
  const { rows } = buildImportedRows(result, variables, kind);
  // The import writes names as R does ("a (b)" → "a..b."); the cases use the names of the file.
  const named = rows.map((row) => new Proxy(row, { get: (own, name) => (typeof name === 'string' && !(name in own) ? own[asImported(name)] : own[name]) }));
  return { variables, rows, named };
}
const asImported = (name) => name.replace(/[^\p{L}\p{N}._]/gu, '.');
const COLUMN_TYPES = ['column', 'several'];
const wordsOf = (step) => [step.id === 'result' ? '' : write(step.title), ...(step.items ?? []).flatMap((item) => [item.text, item.label, item.legend, ...(item.lines ?? []), ...(item.options ?? []).flatMap((one) => [one.label, one.help])]), ...(step.reasons ?? []), ...(step.lines ?? []), ...(step.limits ?? [])]
  .map((text) => (text === undefined || text === null ? '' : typeof text === 'string' ? text : write(text))).concat(JSON.stringify(step.data ?? '')).filter(Boolean).join('\n');

/** Answers one question after another, as a person does; an answer that is not offered is an error. */
async function walk({ file, purpose, answers: wanted, scale, order }) {
  const dataset = load(file);
  const flow = flowOf(purpose);
  const rs = await flowAreas(flow);
  const idOf = (name) => dataset.variables.find((item) => item.name === name || item.name === asImported(name))?.id;
  const answers = {};
  for (let round = 0; round < 40; round += 1) {
    const steps = flowSteps(flow, { dataset, answers, rs });
    const last = steps.at(-1);
    if (['result', 'stop'].includes(last.id)) return { dataset, answers, steps, last };
    const open = steps.flatMap((step) => step.items ?? []).find((item) => item.key && answers[item.key] === undefined && (wanted[item.key] !== undefined || item.key.startsWith('scale.') || item.key.startsWith('levels.')));
    if (!open) return { dataset, answers, steps, last };
    if (open.key.startsWith('levels.')) { answers[open.key] = order ?? open.levels; continue; }
    if (open.key.startsWith('scale.')) {
      const own = dataset.variables.find((item) => scaleKey(item) === open.key);
      assert.ok(scale, `asks what the numbers of ${own.name} stand for; the case has no answer`);
      answers[open.key] = scale;
      continue;
    }
    const value = wanted[open.key];
    if (open.type === 'number') { answers[open.key] = value; continue; }
    const offered = open.options.map((item) => item.value ?? item.variable?.id ?? item.id);
    const given = (Array.isArray(value) ? value : [value]).map((item) => (COLUMN_TYPES.includes(open.type) || open.type === 'select' ? idOf(item) ?? item : item));
    for (const [i, one] of given.entries()) assert.ok(offered.some((item) => item === one), `"${[value].flat()[i]}" is not offered for ${open.key}`);
    answers[open.key] = Array.isArray(value) ? given : given[0];
  }
  throw new Error('no end after 40 answers');
}

let failed = 0;
for (const item of cases.filter((one) => one.file.includes(only))) {
  const problems = [];
  let outcome = '';
  try {
    const { dataset, answers, steps, last } = await walk(item);
    const words = steps.map(wordsOf).join('\n');
    if (showCards) console.log('\n' + words);
    const got = last.id === 'result' ? last.test : last.id === 'stop' ? 'stop' : `asks "${last.id}"`;
    outcome = got;
    const blocked = !['result', 'stop'].includes(last.id) && (last.items ?? []).some((one) => one.type === 'seen' && one.status);
    if (item.stop && last.id !== 'stop' && !(item.blocked && blocked)) problems.push(`止まるはずが ${got}`);
    if (item.test && !(blocked && [item.test].flat().includes('blocked')) && ![item.test].flat().includes(got)) problems.push(`${[item.test].flat().join(' / ')} のはずが ${got}`);
    if (item.says && !item.says.test(words.replaceAll('..逆転.', ' (逆転)'))) problems.push(`カードに ${item.says} がない`);
    if (item.absent || item.offered) {
      const names = last.items.find((one) => one.type === 'column').options.map((one) => one.variable.name);
      for (const name of item.absent ?? []) if (names.includes(name)) problems.push(`選べないはずの列「${name}」が出る`);
      for (const name of item.offered ?? []) if (!names.includes(name)) problems.push(`列「${name}」が出ない`);
    }
    if (last.id === 'result') {
      const result = await runOpened(last.open(last.test), withScales(dataset, answers));
      if (showCards) console.log(result.text);
      const values = result.values ?? result;
      try { item.check?.({ values, text: String(result.text), step: last, rows: dataset.named }, near, assert); } catch (error) { problems.push(`数値: ${error.message.split('\n')[0]}`); }
    }
  } catch (error) { problems.push(`エラー: ${error.message.split('\n')[0]}`); }
  if (problems.length) failed += 1;
  console.log(`${problems.length ? '×' : '○'} ${item.file}  ${item.trap}  → ${outcome}${problems.map((text) => `\n    ${text}`).join('')}`);
}
console.log(`\n${failed} 件が期待と違う`);
process.exitCode = failed ? 1 : 0;
