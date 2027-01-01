// Starts the autopilot (gate.js says when) and gives it to people (panel.js) and to programs: window.rStatsAutopilot.
import { createChecks } from './checks.js';
import { createExplorer } from './explore.js';
import { errors, outside, reloadWith, startAfresh, takePending } from './gate.js';
import { createHand } from './hand.js';
import { look } from './look.js';
import { createPanel } from './panel.js';
import { createRunner } from './runner.js';
import { settled } from './settled.js';
import { createStage } from './stage.js';
import { createVerify } from './verify.js';
import { DEMOS } from '../data/demos.js';
import { loadDemo } from '../services/demos.js';

export async function start() {
  let speed = 'show';
  let runner;
  const stage = createStage();
  const hand = createHand(stage, () => speed, { held: () => runner?.held() });
  const language = () => document.documentElement.lang;
  let panel;
  const checks = createChecks(errors);
  let explorer;
  runner = createRunner({
    stage, hand, language, after: checks.after, onChange: () => panel?.refresh(),
    verifying: (go) => createVerify({ go, outside, reload: (expected) => explorer.reload(expected) }),
  });
  explorer = createExplorer({ runner, reloadWith: (pending) => reloadWith({ ...pending, pace: speed }), onChange: () => panel?.refresh() });
  const scriptOf = (id) => {
    if (!DEMOS.some((item) => item.id === id)) throw new Error(`There is no script "${id}"; there are ${DEMOS.map((item) => item.id).join(', ')}`);
    return loadDemo(id);
  };
  const setPace = (value) => { speed = value === 'fast' ? 'fast' : 'show'; stage.show(speed === 'show'); };

  const autopilot = {
    scripts: DEMOS.map(({ id }) => ({ id })),
    get pace() { return speed; },
    set pace(value) { setPace(value); panel.refresh(); },
    panel: (on) => panel.show(on),
    /** The captions go to this function instead of over the page; null: over the page again. */
    captionsTo: (tell) => stage.captionsTo(tell),
    /** What is on the screen: { view, dialog, data, notices, errors, controls, tables, records }. */
    look,
    /** One step, or several. */
    do: (steps) => (Array.isArray(steps) ? runner.run(steps) : runner.perform(steps)),
    /** A script, by its name or as { steps }; from the app as it is now. `shot(name)` may take a picture. */
    async run(script, options) {
      const { steps, files } = typeof script === 'string' ? await scriptOf(script) : script;
      return runner.run(steps, { files, ...options });
    },
    /** Goes on by itself: { seed, steps }. It may load the page anew; `session` then goes on there, until it is `finished`. */
    explore: (options) => explorer.start(options),
    /** The steps of a session again, with its checks. */
    replay: (steps) => explorer.replay(steps),
    get session() { return explorer.session; },
    /** The app as a new visitor meets it, with { rStatsStudioLocale: 'ja', rStatsStudioTheme: 'dark' } if given. */
    afresh: (preferences) => startAfresh({}, preferences),
    log: () => JSON.parse(JSON.stringify(runner.log)),
    outside: () => outside.map(({ kind, name, text }) => ({ kind, name, text })),
    errors: () => [...errors],
  };
  const save = () => {
    const link = Object.assign(document.createElement('a'), { download: 'autopilot.json', href: 'data:application/json,' + encodeURIComponent(JSON.stringify({ steps: autopilot.log(), outside: autopilot.outside(), errors: autopilot.errors(), session: explorer.session }, null, 1)) });
    link.dispatchEvent(new MouseEvent('click')); // not link.click(): that one only looks at the file (gate.js)
  };
  panel = createPanel({ stage, runner, pace: () => speed, setPace, save, command: (text) => (text.trim() === 'look' ? look() : autopilot.do(JSON.parse(text))), startScript: (script) => startAfresh({ script, pace: speed }), explore: (seed) => startAfresh({ explore: { seed, steps: 200 }, pace: speed }) });
  setPace('show');
  await settled();
  window.rStatsAutopilot = autopilot;
  const pending = takePending();
  if (pending?.pace) autopilot.pace = pending.pace;
  if (pending?.session) await explorer.go(pending.session, { returned: pending.expected });
  if (pending?.explore) await explorer.start(pending.explore);
  if (pending?.script) await autopilot.run(pending.script);
}
