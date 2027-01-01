// Starts the autopilot (gate.js says when) and gives it to people (panel.js) and to programs: window.rStatsAutopilot.
import { errors, outside, startAfresh, takePending } from './gate.js';
import { createHand } from './hand.js';
import { createPanel } from './panel.js';
import { createRunner } from './runner.js';
import { SCRIPTS } from './scripts/index.js';
import { settled } from './settled.js';
import { createStage } from './stage.js';

export async function start() {
  let speed = 'show';
  const stage = createStage();
  const hand = createHand(stage, () => speed);
  const language = () => document.documentElement.lang.split('-')[0];
  let panel;
  const runner = createRunner({ stage, hand, language, onChange: () => panel?.refresh() });
  const scriptOf = (id) => {
    const script = SCRIPTS.find((item) => item.id === id);
    if (!script) throw new Error(`There is no script "${id}"; there are ${SCRIPTS.map((item) => item.id).join(', ')}`);
    return script;
  };
  const setPace = (value) => { speed = value === 'fast' ? 'fast' : 'show'; stage.show(speed === 'show'); };

  const autopilot = {
    scripts: SCRIPTS.map(({ id, title }) => ({ id, title })),
    get pace() { return speed; },
    set pace(value) { setPace(value); panel.refresh(); },
    panel: (on) => panel.show(on),
    /** One step, or several. */
    do: (steps) => (Array.isArray(steps) ? runner.run(steps) : runner.perform(steps)),
    /** A script, by its name or as { steps }; from the app as it is now. `shot(name)` may take a picture. */
    run: (script, options) => runner.run((typeof script === 'string' ? scriptOf(script) : script).steps, options),
    /** The app as a new visitor meets it, with { rStatsStudioLocale: 'ja', rStatsStudioTheme: 'dark' } if given. */
    afresh: (preferences) => startAfresh({}, preferences),
    log: () => JSON.parse(JSON.stringify(runner.log)),
    outside: () => outside.map(({ kind, name, text }) => ({ kind, name, text })),
    errors: () => [...errors],
  };
  const save = () => {
    const link = Object.assign(document.createElement('a'), { download: 'autopilot.json', href: 'data:application/json,' + encodeURIComponent(JSON.stringify({ steps: autopilot.log(), outside: autopilot.outside(), errors: autopilot.errors() }, null, 1)) });
    link.dispatchEvent(new MouseEvent('click')); // not link.click(): that one only looks at the file (gate.js)
  };
  panel = createPanel({ stage, runner, pace: () => speed, setPace, save, command: (text) => autopilot.do(JSON.parse(text)), startScript: (script) => startAfresh({ script, pace: speed }) });
  setPace('show');
  await settled();
  window.rStatsAutopilot = autopilot;
  const pending = takePending();
  if (pending?.pace) autopilot.pace = pending.pace;
  if (pending?.script) await autopilot.run(pending.script);
}
