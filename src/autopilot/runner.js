// Carries out steps one after another and writes down what happened. A step is plain JSON, the same for a script, for the
// explorer and for a command typed by a person or an AI (docs/AUTOPILOT.ja.md lists all):
//   { do: 'click', at: '<selector>', say: { en, ja }, mark: 1 }
import { PLACES } from '../data/analysis-areas.js';
import { HandError } from './hand.js';
import { pause, settled } from './settled.js';
import { find, findAll } from './targets.js';

const list = (value) => (Array.isArray(value) ? value : [value]);
const option = (id, value) => `#${id}-listbox [role="option"][data-value="${CSS.escape(value)}"]`;

/** What each step does; `at` is found first where a step has one. Each gets (step, element). */
const verbsOf = (hand, stage, go, verify, words) => ({
  click: (step, element) => hand.click(element),
  double: (step, element) => hand.click(element, { times: 2 }),
  menu: (step, element) => hand.click(element, { button: 2 }),
  hover: (step, element) => hand.hover(element),
  type: (step, element) => hand.type(element, words(step.text), { stay: step.stay }),
  choose: (step, element) => hand.choose(element, step.value),
  check: (step, element) => hand.check(element, step.on ?? true),
  drag: async (step, element) => hand.drag(element, step.to ? { to: await hand.find(step.to) } : { by: step.by }),
  scroll: (step, element) => hand.scroll(element),
  press: (step) => hand.press(step.keys),
  wait: (step) => pause(step.ms),
  say: () => {},
  mark: () => {},
  unmark: () => stage.unmark(),
  // Several presses that belong together.
  async view(step) {
    // While the data take the whole width there is nothing to switch: made small again first.
    if (!find('.centre-view-switch') && find('.analysis-worksheet-heading .pane-expand-button')) await go({ do: 'click', at: '.analysis-worksheet-heading .pane-expand-button' });
    await go({ do: 'click', at: `.centre-view-switch [data-view="${step.id}"]` });
  },
  async analysis(step) {
    if (!find('#analysis-picker-panel')) {
      if (!find('.analysis-picker-button')) await go({ do: 'view', id: 'analysis' });
      if (!find('#analysis-picker-panel')) await go({ do: 'click', at: '.analysis-picker-button' });
    }
    if (step.search) await go({ do: 'type', at: '#analysis-picker-search', text: step.search, stay: true });
    const item = `#analysis-picker-panel [data-section="${step.id}"]`;
    if (!find(item) && PLACES.has(step.id)) await go({ do: 'click', at: `#analysis-picker-panel [data-area-button="${PLACES.get(step.id).area}"]` });
    if (!find(item) && find('#analysis-picker-panel [data-side="next"]')) await go({ do: 'click', at: '#analysis-picker-panel [data-side="next"]' });
    await go({ do: 'click', at: item });
  },
  async chart(step) {
    if (!find('.chart-builder')) await go({ do: 'view', id: 'chart' });
    await go({ do: 'click', at: '#chart-type-picker-button' });
    await go({ do: 'click', at: `#chart-type-picker-panel [data-section="${step.id}"]` });
  },
  async column(step) {
    const button = await hand.find('#' + step.id);
    // Chosen already: who watches still sees where it is chosen.
    if (button.dataset.value === step.value && !hand.slow()) return;
    await go({ do: 'click', at: '#' + step.id });
    await go({ do: 'click', at: option(step.id, step.value) });
  },
  async columns(step) {
    const boxes = `#${step.id} .column-list-options input[type="checkbox"]`;
    await hand.find(boxes);
    for (const value of [...document.querySelectorAll(boxes)].map((box) => box.value)) {
      const box = document.querySelector(`${boxes}[value="${CSS.escape(value)}"]`);
      if (box && box.checked !== list(step.values).includes(value)) await go({ do: 'check', at: `${boxes}[value="${CSS.escape(value)}"]`, on: !box.checked });
    }
  },
  run: () => go({ do: 'click', at: '.run-button' }),
  // An example of the analysis or chart that is shown: by its `id`, or the `nth`. Nothing where there is none.
  async example(step) {
    if (!find('.analysis-preset-button')) return;
    await go({ do: 'click', at: '.analysis-preset-button' });
    const items = findAll('.analysis-preset-list [data-preset]');
    const id = step.id ?? items[(step.nth ?? 0) % items.length]?.dataset.preset;
    await go({ do: 'click', at: `.analysis-preset-list [data-preset="${CSS.escape(id)}"]` });
    for (let times = 0; times < 3 && find('.app-dialog-confirm'); times += 1) await go({ do: 'click', at: '.app-dialog-confirm' });
  },
  verify,
});
// These find what they need themselves.
const WITHOUT = new Set(['view', 'analysis', 'chart', 'column', 'columns', 'run', 'example', 'verify', 'press', 'wait', 'unmark', 'say']);

export function createRunner({ stage, hand, language = () => 'en', after = async () => [], verifying = () => async () => [], onChange = () => {} }) {
  const log = [];
  const state = { paused: false, one: false, stepping: false, stopped: false, running: false };
  let marks = 0;
  let midway = false;
  const words = (text) => (typeof text === 'object' ? text?.[language()] ?? text?.[language().split('-')[0]] ?? text?.en ?? '' : text);
  // Long enough to be read: about 8 Japanese characters or 3 English words a second.
  const reading = (text) => Math.max(1400, text.length * (/[\u3040-\u9fff\uac00-\ud7af]/.test(text) ? 125 : 60));

  const verbs = verbsOf(hand, stage, (step) => one(step), verifying((step) => one(step)), words);
  async function one(step) {
    const verb = verbs[step.do];
    if (!verb) throw new HandError('choice', `no step "${step.do}"; there are ${Object.keys(verbs).join(', ')}`);
    const element = step.at ? await hand.find(step.at, step.limit) : null;
    if (!element && !WITHOUT.has(step.do)) throw new HandError('missing', `"${step.do}" needs "at"`);
    if (step.mark !== undefined && element) {
      await hand.scroll(element);
      stage.mark(element, step.mark === true ? (marks += 1) : step.mark);
      await hand.wait(900);
    }
    const told = await verb(step, element);
    if (!await settled(step.limit)) throw new HandError('busy', JSON.stringify(step));
    return told;
  }

  const runner = {
    log, state,
    /** Paused, but not on the one step that was asked for. */
    held: () => state.paused && !state.stepping && !state.stopped,
    pause(on) { Object.assign(state, { paused: on, stepping: false }); onChange(); },
    /** One step further; in the middle of a step: to its end. */
    next() { Object.assign(state, { paused: true }, midway ? { stepping: true } : { one: true }); onChange(); },
    /** Waits while it is paused, until it goes on, one step further, or is stopped. */
    async turn() {
      while (state.paused && !state.one && !state.stopped) await pause(100);
      state.stepping = state.one;
      state.one = false;
    },
    /** One step. Its entry in the log: { step, at, ms, ok, error?, problems } */
    async perform(step) {
      midway = true;
      const said = step.say ? words(step.say) : '';
      if (step.say !== undefined) { stage.say(said); if (said) await hand.wait(reading(said)); }
      const start = performance.now();
      const entry = { step, at: new Date().toISOString(), ok: true, problems: [] };
      try { const told = await one(step); if (step.do === 'verify') entry.problems = told; } catch (error) {
        entry.ok = false;
        entry.error = error instanceof HandError ? { code: error.code, text: error.message } : { code: 'failed', text: String(error?.stack ?? error) };
      }
      entry.ms = Math.round(performance.now() - start);
      entry.problems = [...entry.problems, ...await after(step, entry)];
      log.push(entry);
      onChange();
      await hand.wait(step.rest ?? 250);
      midway = false;
      return entry;
    },
    /** All steps, until one cannot be done. `shot(name)` is called at a step with `shot`, `before(step)` at each. */
    async run(steps, { shot = async () => {}, before = () => {} } = {}) {
      Object.assign(state, { running: true, stopped: false });
      marks = 0;
      onChange();
      const done = [];
      try {
        for (const step of steps) {
          await runner.turn();
          if (state.stopped) break;
          before(step);
          const entry = await runner.perform(step);
          done.push(entry);
          if (step.shot) await shot(step.shot);
          if (!entry.ok) break;
        }
      } finally {
        state.running = false;
        stage.say('');
        stage.unmark();
        onChange();
      }
      return { ok: done.length === steps.length && done.every(({ ok }) => ok), done: done.length, of: steps.length, error: done.find(({ ok }) => !ok)?.error ?? null, problems: done.flatMap(({ problems }) => problems) };
    },
  };
  return runner;
}
