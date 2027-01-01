// When the page has done what the last action asked for: no calculation, no figure being drawn, and no change for a moment.
import { scrolling } from './motion.js';
import { HOST_ID } from './targets.js';

const BUSY = '[aria-busy="true"], [data-chart-status="loading"]';
const QUIET = 80;

export const pause = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });
/** The next frame; a tab in the background has none, so not longer than 50 ms. */
export const frame = () => new Promise((resolve) => {
  const timer = setTimeout(resolve, 50);
  requestAnimationFrame(() => { clearTimeout(timer); resolve(); });
});

// Small figures are calculated only when they come into sight: those out of sight wait, and keep nobody waiting.
function inSight(element) {
  if (!element.checkVisibility()) return false;
  let { left, right, top, bottom } = element.getBoundingClientRect();
  for (let node = element.parentElement; node; node = node.parentElement) {
    if (node !== document.documentElement && getComputedStyle(node).overflow === 'visible') continue;
    const box = node === document.documentElement ? { left: 0, top: 0, right: innerWidth, bottom: innerHeight } : node.getBoundingClientRect();
    [left, right, top, bottom] = [Math.max(left, box.left), Math.min(right, box.right), Math.max(top, box.top), Math.min(bottom, box.bottom)];
  }
  return right > left && bottom > top;
}
// A question that waits for its answer is not busy.
const busy = () => scrolling() || !document.querySelector('.app-dialog[open]') && (Boolean(window.__rStatsStudioTest?.busy())
  || [...document.querySelectorAll(BUSY)].some((element) => !element.closest('.account-panel, .account-dialog') && (element.matches('[data-chart-status]') || inSight(element))));

/** True when it is done; false when it is still busy after `limit` ms. */
export async function settled(limit = 20_000) {
  const end = performance.now() + limit;
  let changed = performance.now();
  const own = document.getElementById(HOST_ID);
  const watch = new MutationObserver((changes) => { if (changes.some(({ target }) => target !== own)) changed = performance.now(); });
  watch.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class', 'disabled', 'open', 'aria-busy', 'data-chart-status', 'hidden'] });
  try {
    await frame();
    await frame();
    while (performance.now() < end) {
      if (!busy() && performance.now() - changed >= QUIET) return true;
      await pause(20);
    }
    return !busy();
  } finally { watch.disconnect(); }
}
