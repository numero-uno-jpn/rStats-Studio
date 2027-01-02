// How fast everything moves that is watched: one rule for every script, demo and film. A script never sets a speed of its own.
// Nothing jumps, also not where the system asks for less motion: who plays a demo wants to see where the pointer goes.
import { frame, pause } from './settled.js';

/** On average, in pixels a second. */
export const SPEED = { pointer: 650, scroll: 550 };
/** In milliseconds: the rest before a demo begins (at every speed), the shortest way, the longest scroll, and the rests before and after a press and in an open list. */
export const TIME = { beforeStart: 1000, least: 400, longestScroll: 3500, beforePress: 350, afterPress: 800, inList: 800 };
const LONGEST_FRAME = 40; // a page that is busy for a moment makes the way longer, not a jump

const native = globalThis.Element?.prototype.scrollIntoView;
const nativeFocus = globalThis.HTMLElement?.prototype.focus;
const nativeMedia = globalThis.matchMedia;
const running = new Map(); // the scrolled place -> the movement that it follows

/** Is a place still scrolling? (settled.js waits for it) */
export const scrolling = () => running.size > 0;

/** `watched()`; `rate()`: 2 is twice as fast; `held()`: paused, also on the way. */
export function createMotion({ watched, rate, held }) {
  /** Calls draw(share) from 0 to 1, slow at both ends. */
  async function over(ms, draw, { hold = true } = {}) {
    let gone = 0;
    let last = performance.now();
    while (watched() && gone < ms) {
      await frame();
      const now = performance.now();
      if (!hold || !held()) gone += Math.min(LONGEST_FRAME, now - last) * rate();
      last = now;
      if (gone < ms && draw((1 - Math.cos(Math.PI * gone / ms)) / 2) === false) return;
    }
    draw(1);
  }
  async function wait(ms) {
    if (!watched()) return;
    for (let left = ms; left > 0 || held();) {
      const start = performance.now();
      await pause(Math.min(50, Math.max(left, 10)));
      if (!held()) left -= (performance.now() - start) * rate();
    }
  }
  const timeOf = (distance, speed) => Math.max(TIME.least, distance / speed * 1000);

  /** Scrolls each place ({ element, top, left }) to where it is wanted. */
  async function scrollAll(places, options) {
    const ways = places.map(({ element, top, left }) => ({ element, top, left, from: [element.scrollTop, element.scrollLeft] }));
    const distance = Math.max(0, ...ways.map(({ top, left, from }) => Math.max(Math.abs(top - from[0]), Math.abs(left - from[1]))));
    if (distance < 1) return;
    const own = {};
    for (const { element } of ways) running.set(element, own);
    const free = ({ element }) => running.get(element) === own && element.isConnected;
    try {
      await over(Math.min(TIME.longestScroll, timeOf(distance, SPEED.scroll)), (share) => {
        const left = ways.filter(free); // the others follow a newer movement
        for (const { element, top, left: side, from } of left) { element.scrollTop = from[0] + (top - from[0]) * share; element.scrollLeft = from[1] + (side - from[1]) * share; }
        return left.length > 0;
      }, options);
    } finally { for (const way of ways) if (running.get(way.element) === own) running.delete(way.element); }
  }
  /** As element.scrollIntoView(where), at our speed: the browser says where it ends, before anything is drawn. */
  function reveal(element, where, options) {
    const places = [];
    for (let node = element.parentElement; node; node = node.parentElement) if (node.scrollHeight > node.clientHeight || node.scrollWidth > node.clientWidth) places.push({ element: node, top: node.scrollTop, left: node.scrollLeft });
    native.call(element, { ...(typeof where === 'object' ? where : { block: where === false ? 'end' : 'start' }), behavior: 'instant' });
    const moved = places.map(({ element: node, top, left }) => ({ node, from: [top, left], to: [node.scrollTop, node.scrollLeft] })).filter(({ from, to }) => from[0] !== to[0] || from[1] !== to[1]);
    for (const { node, from } of moved) [node.scrollTop, node.scrollLeft] = from;
    return scrollAll(moved.map(({ node, to }) => ({ element: node, top: to[0], left: to[1] })), options);
  }
  // What the app itself scrolls into view, and what the browser scrolls for the focus. It goes on while paused: the app waits for nobody.
  if (native) {
    Element.prototype.scrollIntoView = function revealed(where) {
      if (watched()) void reveal(this, where, { hold: false }); else native.call(this, where);
    };
    HTMLElement.prototype.focus = function focused(options) {
      if (!watched() || options?.preventScroll) { nativeFocus.call(this, options); return; }
      nativeFocus.call(this, { ...options, preventScroll: true });
      if (document.activeElement === this) void reveal(this, { block: 'nearest', inline: 'nearest' }, { hold: false });
    };
  }
  // What the app moves by itself (the cards of a wizard) goes at once where the system asks for less motion: not while it is watched.
  if (nativeMedia) {
    window.matchMedia = (query) => {
      const list = nativeMedia.call(window, query);
      return watched() && list.matches && query.includes('prefers-reduced-motion: reduce') ? nativeMedia.call(window, 'not all') : list;
    };
  }
  return {
    over, wait, reveal, scrollAll,
    /** The way of the pointer: draw(share). */
    way: (distance, draw) => over(distance < 2 ? 0 : timeOf(distance, SPEED.pointer), draw),
    /** Until nothing scrolls any more. */
    async still() { while (scrolling()) await frame(); },
  };
}
