// A demo, in its frame (gate.js: demoOn): the steps come from the page around it, which has the captions and the buttons
// (components/DemoPlayer.vue), and it tells that page how far it is. Only the page of the same origin is listened to.
import { createHand } from './hand.js';
import { TIME } from './motion.js';
import { createRunner } from './runner.js';
import { pause, settled } from './settled.js';
import { createStage } from './stage.js';

const tell = (message) => window.parent.postMessage({ demo: true, ...message }, location.origin);

export async function start() {
  let rate = 1;
  let runner;
  const stage = createStage();
  const hand = createHand(stage, () => 'show', { rate: () => rate, held: () => runner.held() });
  let at = 0;
  let of = 0;
  runner = createRunner({ stage, hand, language: () => document.documentElement.lang });
  stage.captionsTo((text) => tell({ type: 'caption', text }));
  stage.show(true);

  async function play({ steps, files }) {
    of = steps.length;
    // Time to see the screen first. Paused meanwhile: the runner waits before the first step, and then begins at once.
    const start = performance.now();
    while (performance.now() - start < TIME.beforeStart && !runner.held()) await pause(50);
    const result = await runner.run(steps, { files, before: () => tell({ type: 'step', at: at += 1, of }) });
    if (!result.ok) console.warn('demo', result.done, result.error);
    tell({ type: 'end', ok: result.ok });
  }
  const does = {
    play: ({ steps, files }) => void play({ steps, files }),
    pause: ({ on }) => runner.pause(on),
    next: () => runner.next(),
    rate: ({ value }) => { rate = value; },
  };
  window.addEventListener('message', ({ source, origin, data }) => {
    if (source === window.parent && origin === location.origin && Object.hasOwn(does, data?.type)) does[data.type](data);
  });
  // What a person presses is meant for the player, also while the demo has the focus; the app in the frame does not get it.
  for (const name of ['keydown', 'keyup', 'keypress']) {
    window.addEventListener(name, (event) => {
      if (!event.isTrusted) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (name === 'keydown') tell({ type: 'key', key: event.key });
    }, true);
  }
  await settled();
  tell({ type: 'ready' });
}
