// The explorer: goes on by itself, by chance but the same way for the same number, and writes down what should not be.
// A session outlives a reload: { seed, state, left, queue?, trail: [steps], problems: [{ kind, text, where, step, at }], finished }.
import { PLACES, SAME_AS } from '../data/analysis-areas.js';
import { CHART_TYPE_GROUPS } from '../charts/chart-types.js';
import { createRandom } from './random.js';
import { CONTROLS, FORBIDDEN, findAll, frontDialog, isVisible, reachable, selectorOf } from './targets.js';
import { sameWork } from './verify.js';

// Not pressed: what opens the file window of the browser, and links that leave the address.
const LEFT_OUT = `${FORBIDDEN}, .skip-link, input[type="file"], a[href], [data-action="import-data"], [data-action="import-project"], [data-start="file"], .jss_textarea, [aria-disabled="true"]`;
const SETTINGS = '.options-card, .chart-controls, .chart-builder, .table-one-settings, .report-builder-dialog';
const LOCALES = ['en', 'ja', 'zh', 'ko', 'es', 'de', 'fr', 'pt-BR'];
const KINDS = [...new Set(CHART_TYPE_GROUPS.flatMap((group) => group.types ?? group.kinds ?? group.items ?? []))];
const ANALYSES = [...PLACES.keys()].filter((id) => !SAME_AS.has(id)); // those have one of their own
const TEXTS = ['', 'x', '群 A', 'a "b" <c>', '0', '-1', '1,5', 'Age > 40'];

export function createExplorer({ runner, reloadWith, onChange = () => {} }) {
  let session = null;
  let random = null;
  let inside = 0; // steps within the same dialog

  function stepFor(control) {
    const at = selectorOf(control);
    if (control.localName === 'select') {
      const values = [...control.options].filter((option) => !option.disabled && !option.selected).map(({ value }) => value);
      return values.length ? { do: 'choose', at, value: random.of(values) } : null;
    }
    if (control.matches('input[type="checkbox"], input[type="radio"]')) return { do: 'check', at, on: control.type === 'radio' || !control.checked };
    if (control.matches('input[type="number"]')) {
      const now = Number(control.value) || 1;
      return { do: 'type', at, text: String(random.of([now * 2, now + 1, 0, 1, -1, 0.5, 10, 100000, ''])) };
    }
    if (control.matches('input[type="range"]')) return { do: 'type', at, text: String(random.of([control.min || 0, control.max || 100])) };
    if (control.matches('input[type="color"]')) return { do: 'type', at, text: random.of(['#ff0000', '#00aa55']) };
    if (control.matches('input[type="date"], input[type="time"], input[type="datetime-local"]')) return null;
    if (control.matches('input, textarea')) return { do: 'type', at, text: random.of(TEXTS) };
    return { do: 'click', at };
  }
  function anyOf(scope) {
    const all = findAll(CONTROLS).filter((control) => !control.disabled && !control.readOnly && !control.matches(LEFT_OUT) && !control.closest(FORBIDDEN) && reachable(control) && (!scope || control.closest(scope)));
    // Equal chances for each kind, so that one long list does not take them all.
    for (let tries = 0; tries < 5 && all.length; tries += 1) {
      const kinds = {};
      for (const control of all) (kinds[control.type === 'checkbox' ? 'box' : control.localName] ??= []).push(control);
      const step = stepFor(random.of(kinds[random.of(Object.keys(kinds))]));
      if (step) return step;
    }
    return null;
  }

  /** The next steps, from what is on the screen now. */
  function invent() {
    const options = findAll('[role="option"]').filter((option) => option.getAttribute('aria-disabled') !== 'true' && isVisible(option));
    if (options.length && random.chance(0.9)) return [{ do: 'click', at: selectorOf(random.of(options)) }];
    const menu = findAll('[role="menuitem"]').filter((item) => !item.disabled && !item.matches(LEFT_OUT));
    if (menu.length) return [random.chance(0.8) ? { do: 'click', at: selectorOf(random.of(menu)) } : { do: 'press', keys: 'Escape' }];
    const dialog = frontDialog();
    if (dialog) {
      inside += 1;
      if (dialog.matches('.app-dialog')) return [{ do: 'click', at: random.chance(0.75) ? '.app-dialog-confirm' : '.app-dialog-cancel' }];
      if (random.chance(0.15) || inside > 12) { inside = 0; return [{ do: 'press', keys: 'Escape' }]; }
      const step = anyOf(selectorOf(dialog));
      return [step ?? { do: 'press', keys: 'Escape' }];
    }
    inside = 0;
    const chart = findAll('.chart-builder').length > 0;
    const run = findAll('.run-button').some((button) => !button.disabled);
    return random.weighted([
      [14, () => [{ do: 'analysis', id: random.of(ANALYSES) }, { do: 'example', nth: Math.floor(random.next() * 4) }, { do: 'run', expect: true }]],
      [5, () => [{ do: 'chart', id: random.of(KINDS) }, { do: 'example', nth: Math.floor(random.next() * 3) }]],
      [4, () => [{ do: 'chart', id: random.of(KINDS) }]],
      [30, () => [anyOf(SETTINGS)]],
      [run ? 14 : 0, () => [{ do: 'run' }]],
      [12, () => [anyOf(null)]],
      [6, () => [{ do: 'view', id: random.of(['overview', 'chart', 'table-one', 'analysis']) }]],
      [chart ? 3 : 1, () => [{ do: 'click', at: '.add-to-report' }]],
      [3, () => [{ do: 'click', at: '.notebook-report-button' }]],
      [4, () => { const cards = findAll('.notebook-block-open'); return [cards.length ? { do: 'click', at: selectorOf(random.of(cards)) } : null]; }],
      [4, () => [{ do: 'press', keys: random.of(['Control+z', 'Control+y']) }]],
      [4, () => [{ do: 'verify', what: 'undo', column: 1 + Math.floor(random.next() * 6), row: Math.floor(random.next() * 8), text: random.of(['7', '12.5', 'x', '']) }]],
      [5, () => [{ do: 'verify', what: 'rerun' }]],
      [3, () => [{ do: 'verify', what: 'language', to: random.of(LOCALES) }]],
      [2, () => [{ do: 'verify', what: 'file' }]],
      [2, () => [{ do: 'verify', what: 'reload' }]],
    ])().filter(Boolean);
  }

  const explorer = {
    get session() { return session; },
    /** Goes on with a session until no steps are left. `queue`: these steps instead of invented ones. */
    async go(given, { returned = null } = {}) {
      session = given;
      random = createRandom(session.state ?? session.seed ?? 1);
      const note = (problems, step) => { for (const problem of problems) session.problems.push({ ...problem, step, at: session.trail.length }); };
      if (returned) note(sameWork(returned), session.trail.at(-1));
      Object.assign(runner.state, { stopped: false, running: true });
      onChange();
      const waiting = session.waiting ?? [];
      while (!runner.state.stopped && (session.queue ? session.queue.length : session.left > 0 || waiting.length)) {
        const steps = session.queue ? [session.queue.shift()] : waiting.length ? waiting.splice(0) : invent();
        while (steps.length) {
          await runner.turn();
          if (runner.state.stopped) break;
          const step = steps.shift();
          session.trail.push(step);
          session.left -= 1;
          Object.assign(session, { state: random.state, waiting: [...steps] }); // as it must be when the step reloads the page
          const entry = await runner.perform(step);
          note(entry.problems, step);
          const tally = ((session.tally ??= {})[step.what ?? step.do] ??= { times: 0, ms: 0, slowest: 0 });
          tally.times += 1;
          tally.ms += entry.ms;
          tally.slowest = Math.max(tally.slowest, entry.ms);
          if (entry.error) tally[entry.error.code] = (tally[entry.error.code] ?? 0) + 1;
          if (!entry.ok) break; // what was to follow does not fit any more
        }
        session.waiting = [];
        onChange();
      }
      session.finished = true;
      runner.state.running = false;
      onChange();
      return session;
    },
    start: ({ seed = 1, steps = 100 } = {}) => explorer.go({ seed, left: steps, trail: [], problems: [], finished: false }),
    replay: (steps) => explorer.go({ queue: [...steps], left: 0, trail: [], problems: [], finished: false }),
    reload: (expected) => new Promise(() => { reloadWith({ session, expected }); }), // the page is gone before it resolves
  };
  return explorer;
}
