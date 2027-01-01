// What must hold whatever was done. Each check returns problems: { kind, text, where? }. An entry the app refuses with a
// message is no problem. Wrong numbers that are wrong each time are not found here: those are compared with R.
import { FORBIDDEN, HOST_ID, frontDialog, isVisible, selectorOf } from './targets.js';

// Texts that are not ours: the data, the output of the calculation as it is, code, and what was typed.
const NOT_OURS = `#${HOST_ID}, script, style, .worksheet-host, .rstats-formatted-output, .code-dialog, .app-toast [data-detail], pre, code, textarea, input, ${FORBIDDEN}`;
const SLOW = 10_000;
const BROKEN = /\bundefined\b|\bNaN\b|\[object \w+\]|\{[a-z][\w.]*\}|^\s*null\s*$/;

export function brokenText(text) { return BROKEN.exec(text)?.[0] ?? null; }

function texts() {
  const found = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const { data, parentElement: parent } = walker.currentNode;
    if (brokenText(data) && !parent.closest(NOT_OURS) && parent.checkVisibility()) found.push({ kind: 'text', text: data.trim().slice(0, 200), where: selectorOf(parent) });
  }
  return found;
}
function places() {
  const found = [];
  const page = document.documentElement;
  if (page.scrollWidth > page.clientWidth + 1) found.push({ kind: 'place', text: `the page is ${page.scrollWidth - page.clientWidth} px too wide` });
  const dialog = frontDialog();
  if (dialog) {
    const box = dialog.getBoundingClientRect();
    if (box.left < -1 || box.top < -1 || box.right > innerWidth + 1 || box.bottom > innerHeight + 1) found.push({ kind: 'place', text: 'a dialog reaches out of the window', where: selectorOf(dialog) });
    // What a dialog needs to be closed must be within reach.
    if (dialog.scrollWidth > dialog.clientWidth + 1 && getComputedStyle(dialog).overflowX !== 'auto') found.push({ kind: 'place', text: `a dialog is ${dialog.scrollWidth - dialog.clientWidth} px too narrow for what is in it`, where: selectorOf(dialog) });
  }
  return found;
}

const banners = () => [...document.querySelectorAll('.error-banner, .chart-error, [role="alert"]')].filter((element) => isVisible(element) && !element.closest(NOT_OURS)).map((element) => element.textContent.trim()).filter(Boolean);
/** An app in Japanese, Chinese or Korean that says something without one of its letters. */
const foreign = (text) => /^(ja|zh|ko)/.test(document.documentElement.lang) && /[a-z]{3}/i.test(text) && !/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/.test(text);

/** After each step. `errors`: those of gate.js; each is told once. */
export function createChecks(errors) {
  let told = errors.length;
  let before = new Set();
  return {
    after(step, entry) {
      const found = errors.slice(told).filter(({ text }) => !/autopilot sends nothing|user activation/i.test(text)).map(({ kind, text }) => ({ kind: kind === 'warn' ? 'warning' : 'error', text }));
      told = errors.length;
      if (entry.error && ['busy', 'covered', 'unchanged', 'failed'].includes(entry.error.code)) found.push({ kind: entry.error.code, text: entry.error.text });
      // What the explorer names itself must be there; and nobody waits this long without wondering.
      if (entry.error?.code === 'missing' && ['analysis', 'chart'].includes(step.do) && window.__rStatsStudioTest?.project().dataset.rows.length) found.push({ kind: 'missing', text: `${step.do} ${step.id}: ${entry.error.text}` });
      if (entry.ms > SLOW && entry.error?.code !== 'busy') found.push({ kind: 'slow', text: `${step.what ?? step.do}: ${Math.round(entry.ms / 1000)} s` });
      const said = banners();
      if (step.expect && said.length && document.querySelector('.analysis-preset-button')) found.push({ kind: 'example', text: said.join(' / ') });
      const standing = [...texts(), ...places(), ...said.filter(foreign).map((text) => ({ kind: 'language', text }))];
      const keyOf = ({ text, where }) => `${text}|${where}`;
      found.push(...standing.filter((problem) => !before.has(keyOf(problem)))); // not again after every further step
      before = new Set(standing.map(keyOf));
      return found;
    },
  };
}

// Times, and what a file says about itself.
const PASSING = new Set(['exportedAt', 'savedAt', 'createdAt', 'updatedAt', 'checksum', 'generatedAt', 'durationMs', 'elapsedMs', 'executedAt']);
/** The places where two values differ, at most `most`. Numbers must be the same to the last digit. */
export function differences(a, b, { most = 5, skip = PASSING } = {}, path = '', found = []) {
  if (found.length >= most || Object.is(a, b)) return found;
  const both = a && b && typeof a === 'object' && typeof b === 'object' && Array.isArray(a) === Array.isArray(b);
  if (!both) { if ((a ?? null) !== (b ?? null)) found.push(`${path}: ${JSON.stringify(a)?.slice(0, 80)} → ${JSON.stringify(b)?.slice(0, 80)}`); return found; }
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) if (!skip.has(key)) differences(a[key], b[key], { most, skip }, path ? `${path}.${key}` : key, found);
  return found;
}

/** The numbers of the shown result, without what each language writes differently. */
export function shownNumbers() {
  return [...document.querySelectorAll('.results-card td')].filter(isVisible).map((cell) => cell.textContent.trim())
    .filter((text) => /\d/.test(text) && !/\p{L}/u.test(text)).map((text) => text.replace(/[^\d]/g, ''));
}
