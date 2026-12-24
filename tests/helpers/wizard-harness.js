// Checks of the wizard's flows (src/services/test-wizard/): every way through the cards, and the analyses they open.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ref } from 'vue';
import { invokeUiFunction } from '@numero-uno-jpn/rstats-ui';
import { formDefinition } from '../../src/generated/definition.js';
import { analysisModuleFor, formatAnalysisResult } from '../../src/analyses/registry.js';
import { useAnalysisOptions } from '../../src/composables/useAnalysisOptions.js';
import { bindingFor } from '../../src/generated/catalog.js';
import { exampleFormState } from '../../src/generated/examples.js';
import { overloadBinding, resolveCall } from '../../src/generated/form-state.js';
import { entryPointOf, functionMetadata } from '../../src/generated/run.js';
import { createTranslator } from '../../src/i18n/messages.js';
import { testWizardTexts, wizardTextWriter } from '../../src/i18n/test-wizard.js';
import { loadRStats } from '../../src/services/rstats.js';
import { loadRStatsArea } from '../../src/services/rstats-areas.js';
import { changeAnswer, isFactKey } from '../../src/services/test-wizard/flow.js';
import { flowOf, flowSteps } from '../../src/services/test-wizard/index.js';

const manifests = {};
const manifest = (area) => (manifests[area] ??= JSON.parse(readFileSync(new URL(`../../node_modules/@numero-uno-jpn/rstats-ui/metadata/${area}.json`, import.meta.url), 'utf8')));

/** The rStats.js entry points a flow works with (ctx.rs). */
export async function flowAreas(flow) {
  return Object.fromEntries(await Promise.all(['tests', 'descriptive', ...(flow.areas ?? [])].map(async (name) => [name, await loadRStatsArea(name)])));
}

/** A variable of a test's data; its id is 'v-' + name. */
export const variable = (name, type, role, levels) => ({ id: 'v-' + name, name, type, role, ...(levels ? { levels } : {}) });

/** The last card for some answers given one after another in the flow's own way. */
export function cardsFor(flow, dataset, rs, answers) {
  return flowSteps(flow, { dataset, answers, rs });
}

function checkText(text, where) {
  if (text === null || text === undefined || typeof text === 'string' || typeof text === 'number') return;
  if (Array.isArray(text)) { text.forEach((item) => checkText(item, where)); return; }
  if (text.list) { text.list.forEach((item) => checkText(item, where)); return; }
  assert.ok(text.key, `${where}: not a text: ${JSON.stringify(text)}`);
  const written = wizardTextWriter('en')(text);
  assert.ok(written && !/\{\w+\}/.test(written), `${where}: ${text.key} → ${written}`);
}
const TEST_NAME = (test) => (testWizardTexts['testWizardTest.' + test] ? { key: 'testWizardTest.' + test } : { key: 'tableOneTest.' + test });

/**
 * Every way through a flow: all choices, `numbers[key]` (a list) for typed numbers, and for "several" questions
 * `several[key]` (lists of column names; without it the first two, then all of them). Fails for a way that ends neither in
 * a result nor in a stop with something to do; a card that explains and waits for another answer marks it with
 * { type: 'seen', status: true }. Returns { results: Map(test → answers), stops: [answers], opened: Map(test → analysis) }.
 * `columns[key]` limits the columns tried (names).
 */
export function explore(flow, dataset, rs, { numbers = {}, several = {}, columns = {}, limit = 20000 } = {}) {
  const results = new Map();
  const opened = new Map();
  const stops = [];
  const seen = new Set();
  const queue = [{}];
  const idOf = (name) => dataset.variables.find((item) => item.name === name).id;
  while (queue.length) {
    const answers = queue.shift();
    const name = JSON.stringify(answers);
    if (seen.has(name)) continue;
    seen.add(name);
    assert.ok(seen.size < limit, `${flow.id}: too many ways to try them all; limit the columns`);
    const steps = flowSteps(flow, { dataset, answers, rs });
    const last = steps.at(-1);
    for (const step of steps) {
      if (step.id !== 'result') checkText(step.title, name);
      for (const item of step.items ?? []) for (const text of [item.legend, item.label, item.help, item.text, item.empty, ...(item.lines ?? []), ...(item.type === 'choice' || item.type === 'select' ? item.options.flatMap((option) => [option.label, option.help]) : [])]) checkText(text, name);
    }
    if (last.id === 'result') {
      const tests = [...last.options.sound, ...last.options.discouraged];
      assert.equal(last.options.sound[0], last.test, name + ': the recommended test comes first');
      assert.ok(last.reasons.length && last.limits.length, name + ': reasons and limits');
      if (!results.has(last.test)) results.set(last.test, answers);
      for (const test of tests) {
        checkText(TEST_NAME(test), name);
        const step = flowSteps(flow, { dataset, answers: { ...answers, test }, rs }).at(-1);
        for (const text of [...step.reasons, ...step.limits, ...(step.lines ?? []), step.note]) checkText(text, name + ' ' + test);
        if (last.options.discouraged.includes(test)) { assert.ok(step.against(test), `${name}: ${test} is advised against without a reason`); checkText(step.against(test), name); }
        const analysis = step.open(test);
        assert.ok(analysisModuleFor(analysis.section), `${name}: no analysis ${analysis.section}`);
        if (!opened.has(test)) opened.set(test, analysis);
      }
      continue;
    }
    if (last.id === 'stop') {
      assert.ok(last.items.length || last.open?.length || last.go?.length, name + ': a stop says why');
      for (const item of last.open ?? []) assert.ok(analysisModuleFor(item.analysis.section), name);
      // Handed over to another purpose: it asks its next question or concludes; the answers passed on fit its cards.
      for (const item of last.go ?? []) {
        const next = flowOf(item.purpose);
        assert.ok(next, `${name}: no purpose ${item.purpose}`);
        for (const key of Object.keys(item.answers)) assert.ok(next.keys.includes(key) || isFactKey(key), `${name}: ${item.purpose} has no answer ${key}`);
        const cards = flowSteps(next, { dataset, answers: item.answers, rs });
        assert.ok(cards.length > (Object.keys(item.answers).length ? 1 : 0), `${name}: ${item.purpose} does not go on`);
      }
      stops.push(answers);
      continue;
    }
    let asked = false;
    for (const item of last.items) {
      if (!item.key || item.optional || answers[item.key] !== undefined) continue;
      const only = columns[item.key];
      const values = {
        choice: () => item.options.map((option) => option.value),
        order: () => [item.levels],
        select: () => item.options.map((option) => option.value).filter((value) => !only || !dataset.variables.some((one) => one.id === value) || only.map(idOf).includes(value)),
        column: () => item.options.map((option) => option.variable.id).filter((id) => !only || only.map(idOf).includes(id)),
        several: () => (several[item.key] ? several[item.key].map((names) => names.map(idOf)) : [item.options.slice(0, 2).map((one) => one.id), item.options.map((one) => one.id)])
          .map((ids) => ids.filter((id) => item.options.some((one) => one.id === id))).filter((ids) => ids.length),
        number: () => { assert.ok(numbers[item.key], `${name}: give numbers.${item.key}`); return numbers[item.key]; },
      }[item.type]();
      assert.ok(values.length || item.empty, `${name}: nothing to choose for ${item.key} and no text saying so`);
      for (const value of values) { asked = true; queue.push(changeAnswer(flow, answers, item.key, value)); }
      // The questions of a card are answered from the top.
      if (values.length) break;
    }
    if (!asked) assert.ok(last.items.some((item) => (item.type === 'seen' && item.status) || (item.empty && !item.options.length)), `${name}: a dead end at ${last.id}`);
  }
  return { results, stops, opened };
}

/** Runs an analysis the wizard opens, with its settings, as the app does. Returns the result and its English text. */
export async function runOpened(analysis, dataset) {
  const api = await loadRStats();
  if (analysis.example) {
    const binding = bindingFor(analysis.section);
    const overload = overloadBinding(binding, analysis.key);
    const data = manifest(binding.area);
    const definition = formDefinition(data, binding.fn, overload.id);
    const metadata = functionMetadata(data, binding.fn);
    const state = exampleFormState({ definition, overload, example: analysis.example, variables: dataset.variables });
    const call = resolveCall({ definition, overloadMetadata: metadata.overloads.find((item) => item.id === overload.id), overload, state, dataset, models: [] });
    assert.deepEqual(call.problems, []);
    const outcome = invokeUiFunction((await loadRStatsArea(entryPointOf(metadata)))[binding.fn], definition, call.values, call.context);
    assert.ok(outcome.ok, JSON.stringify(outcome.errors?.map((item) => item.message)));
    return { values: outcome.value, text: api.formatResult(outcome.value, 'en') };
  }
  const { analysisOptionRefs } = useAnalysisOptions(ref(dataset));
  for (const [name, value] of Object.entries(analysis.settings ?? {})) {
    assert.ok(analysisOptionRefs[name], `no analysis option ${name}`);
    analysisOptionRefs[name].value = value;
  }
  const options = Object.fromEntries(Object.entries(analysisOptionRefs).map(([name, item]) => [name, item.value]));
  const locale = ref('en');
  const result = await analysisModuleFor(analysis.section).run({
    executionDataset: dataset, getOption: (name) => options[name], rs: api.core, t: createTranslator('en'), api, locale, executionLocale: 'en',
    executionSection: analysis.section, executionOptions: options, numericColumnVariables: ref(dataset.variables.filter((item) => ['number', 'integer'].includes(item.type))), notebookRecords: [],
  });
  return { ...result, text: formatAnalysisResult(analysis.section, result, 'en', api) };
}
