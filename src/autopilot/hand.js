// The hand of the autopilot: moves, presses, types, chooses and drags as a person does, with the events of a mouse and a
// keyboard on what is really at that place. What a person could not press it does not press either: it says why (HandError).
import { TIME, createMotion } from './motion.js';
import { frame, pause, settled } from './settled.js';
import { CONTROLS, FORBIDDEN, HOST_ID, findAll, nameOf, reachable, selectorOf } from './targets.js';

/** code: 'missing' | 'behind' (a dialog, or switched off) | 'covered' | 'disabled' | 'forbidden' | 'choice' | 'unchanged' */
export class HandError extends Error {
  constructor(code, detail) { super(`${code}: ${detail}`); this.name = 'HandError'; this.code = code; }
}

const POINTER_ID = 4711;
// The browser captures only real pointers: for ours, the hand sends the events to the element itself.
let captured = null;
const { setPointerCapture, releasePointerCapture, hasPointerCapture } = Element.prototype;
Element.prototype.setPointerCapture = function capture(id) { if (id === POINTER_ID) captured = this; else setPointerCapture.call(this, id); };
Element.prototype.releasePointerCapture = function release(id) { if (id !== POINTER_ID) releasePointerCapture.call(this, id); else if (captured === this) captured = null; };
Element.prototype.hasPointerCapture = function has(id) { return id === POINTER_ID ? captured === this : hasPointerCapture.call(this, id); };

const FOCUSABLE = 'a[href], button, input, select, textarea, summary, [tabindex], [contenteditable="true"]';
const under = (x, y) => document.elementsFromPoint(x, y).find((element) => element.id !== HOST_ID) ?? document.documentElement;
const ancestors = (element) => { const all = []; for (let node = element; node; node = node.parentElement) all.push(node); return all; };
const isText = (element) => element.matches('textarea, [contenteditable="true"], input:not([type]), input:is([type="text"], [type="search"], [type="number"], [type="email"], [type="url"], [type="tel"], [type="password"])');
const setValue = (element, value) => Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), 'value').set.call(element, value);
// Some parts of the app still look at the number of a key, which a made event leaves out.
const KEY_NUMBERS = { Enter: 13, Escape: 27, Tab: 9, ' ': 32, Backspace: 8, Delete: 46, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, Home: 36, End: 35 };
function keyEvent(type, options) {
  const event = new KeyboardEvent(type, { bubbles: true, cancelable: true, composed: true, ...options });
  const number = KEY_NUMBERS[options.key] ?? (options.key.length === 1 ? options.key.toUpperCase().charCodeAt(0) : 0);
  for (const name of ['keyCode', 'which']) Object.defineProperty(event, name, { value: number });
  return event;
}
const announce = (element, ...names) => { for (const name of names) element.dispatchEvent(new Event(name, { bubbles: true })); };

/** `pace()`: 'show' (to be watched, as motion.js says) or 'fast'. `rate()`: 2 is twice as fast; `held()`: paused, also within a step. */
export function createHand(stage, pace, { rate = () => 1, held: stopped = () => false } = {}) {
  const slow = () => pace() === 'show';
  const motion = createMotion({ watched: slow, rate, held: stopped });
  const { wait } = motion;
  let over = null;
  let held = 0; // the pressed buttons

  function send(type, target, more = {}) {
    const { x, y } = stage.at;
    const options = { bubbles: !/enter$|leave$/.test(type), cancelable: !/enter$|leave$/.test(type), composed: true, view: window, clientX: x, clientY: y, screenX: x + screenX, screenY: y + screenY, button: 0, buttons: held, ...more };
    return target.dispatchEvent(type.startsWith('pointer')
      ? new PointerEvent(type, { pointerId: POINTER_ID, pointerType: 'mouse', isPrimary: true, pressure: held ? 0.5 : 0, ...options })
      : new MouseEvent(type, options));
  }
  function pass() {
    const target = captured ?? under(stage.at.x, stage.at.y);
    if (target !== over) {
      const before = over?.isConnected ? over : null;
      const [left, entered] = [before ? ancestors(before).filter((node) => !node.contains(target)) : [], ancestors(target).filter((node) => !before || !node.contains(before)).reverse()];
      for (const kind of ['pointer', 'mouse']) {
        if (before) { send(kind + 'out', before, { relatedTarget: target }); for (const node of left) send(kind + 'leave', node, { relatedTarget: target }); }
        send(kind + 'over', target, { relatedTarget: before });
        for (const node of entered) send(kind + 'enter', node, { relatedTarget: before });
      }
      over = target;
    }
    for (const kind of ['pointermove', 'mousemove']) send(kind, target, { button: kind === 'pointermove' ? -1 : 0 });
    return target;
  }
  async function glide(x, y) {
    await stage.glide(x, y, motion.way, pass);
    return pass();
  }

  // What is pressed for an element: an input that is hidden behind its label is pressed there.
  const face = (element) => {
    const { width, height } = element.getBoundingClientRect();
    return (width < 4 || height < 4 || getComputedStyle(element).opacity === '0') && element.labels?.[0] ? element.labels[0] : element;
  };
  const belongs = (hit, element) => element.contains(hit) || hit.closest?.('label')?.control === element || (hit.contains(element) && hit.localName === 'label');
  function spotOf(element) {
    const box = [...element.getClientRects()].find(({ width, height }) => width && height) ?? element.getBoundingClientRect();
    const [left, right, top, bottom] = [Math.max(0, box.left), Math.min(innerWidth, box.right), Math.max(0, box.top), Math.min(innerHeight, box.bottom)];
    if (right - left < 1 || bottom - top < 1) return null;
    for (const [across, down] of [[0.5, 0.5], [0.2, 0.5], [0.8, 0.5], [0.5, 0.2], [0.5, 0.8], [0.05, 0.5]]) {
      const spot = { x: left + (right - left) * across, y: top + (bottom - top) * down };
      if (belongs(under(spot.x, spot.y), element)) return spot;
    }
    return null;
  }
  /** The part of the window in which the places around an element let it be seen. */
  function viewOf(element) {
    const view = { left: 0, right: innerWidth, top: 0, bottom: innerHeight };
    for (let node = element; node && !node.matches('dialog[open]') && getComputedStyle(node).position !== 'fixed'; node = node.parentElement) {
      const around = node.parentElement;
      if (!around || around === document.documentElement || around === document.body || getComputedStyle(around).overflow === 'visible') continue;
      const box = around.getBoundingClientRect();
      Object.assign(view, { left: Math.max(view.left, box.left), right: Math.min(view.right, box.right), top: Math.max(view.top, box.top), bottom: Math.min(view.bottom, box.bottom) });
    }
    return view;
  }
  /** Can all of it and of its label be seen, so that who watches knows what is pressed? What is larger than its place needs not. */
  function whole(element) {
    return [element, ...(element.labels ?? [])].every((part) => {
      const box = part.getBoundingClientRect();
      if (box.width < 4 || box.height < 4) return true;
      const view = viewOf(part);
      const [x, y] = [box.left + box.width / 2, box.top + box.height / 2];
      const high = box.height > view.bottom - view.top;
      const wide = box.width > view.right - view.left;
      if (!high && (box.top < view.top - 1 || box.bottom > view.bottom + 1)) return false;
      if (!wide && (box.left < view.left - 1 || box.right > view.right + 1)) return false;
      // Nor may anything that stays in its place lie over an end of it, as the foot of a dialog.
      return high || wide || [[x, box.top + 2], [x, box.bottom - 2]].every(([across, down]) => { const hit = under(across, down); return belongs(hit, part) || hit.contains(part) || part.parentElement.contains(hit); });
    });
  }
  /** What closes a notice that lies over an element, also over a part of it: a person closes it first. */
  function noticeOver(element) {
    if (element.closest('.app-toast')) return null;
    const box = element.getBoundingClientRect();
    return findAll('.app-toast').find((toast) => {
      const own = toast.getBoundingClientRect();
      return own.left < box.right && own.right > box.left && own.top < box.bottom && own.bottom > box.top && toast.contains(under(Math.max(own.left, box.left) + 1, Math.max(own.top, box.top) + 1));
    })?.querySelector('.toast-close');
  }
  /** Closes a notice. It may leave by itself meanwhile, which does as well. */
  async function dismiss(close) {
    try { await hand.click(close); } catch (error) {
      await pause(400); // it may be on its way out
      if (close.isConnected) throw error;
    }
    await pause(300);
  }
  async function steady(element) {
    await motion.still();
    let before = '';
    for (let tries = 0; tries < 60; tries += 1) {
      const { x, y, width, height } = element.getBoundingClientRect();
      const now = [x, y, width, height].join();
      if (now === before) return;
      before = now;
      await frame();
    }
  }
  /** Scrolls an element into sight, all of it, and moves the pointer onto it. */
  async function reach(wanted, tip = false) {
    if (wanted.closest(FORBIDDEN)) throw new HandError('forbidden', selectorOf(wanted));
    if (!reachable(wanted)) throw new HandError('behind', `${selectorOf(wanted)} (${nameOf(wanted)})`);
    const element = face(wanted);
    await steady(element);
    const over = noticeOver(element);
    if (over) { await dismiss(over); return reach(wanted, tip); }
    let spot = spotOf(element);
    for (const block of ['nearest', 'center']) {
      if (spot && whole(element)) break;
      const margin = element.style.scrollMargin;
      element.style.scrollMargin = '12px'; // not at the very edge
      try { await motion.reveal(element, { block, inline: 'nearest' }); } finally { element.style.scrollMargin = margin; }
      await steady(element);
      spot = spotOf(element);
    }
    // While the page changes its view (a view transition), nothing of it can be pressed for a moment.
    for (let tries = 0; tries < 10 && !spot; tries += 1) { await pause(80); spot = spotOf(element); }
    if (!spot) {
      const { left, width, top, height } = element.getBoundingClientRect();
      const hit = under(left + width / 2, top + height / 2);
      // A notice that came over it, or to which it was scrolled.
      const notice = noticeOver(element);
      if (notice) { await dismiss(notice); return reach(wanted); }
      // An explanation that is open over it: Esc closes it.
      if (!tip && hit.closest('.info-tip-panel')) { await hand.press('Escape'); await pause(100); return reach(wanted, true); }
      throw new HandError('covered', `${selectorOf(wanted)} (${nameOf(wanted)}) by ${selectorOf(hit)}`);
    }
    stage.clear(element);
    await glide(spot.x, spot.y);
    return element;
  }

  function focusAt(target) {
    const element = target.closest(FOCUSABLE) ?? target.closest('label')?.control;
    if (element && !element.disabled) { if (document.activeElement !== element) element.focus({ preventScroll: true }); } else if (document.activeElement !== document.body) document.activeElement?.blur();
  }
  const target = () => captured ?? under(stage.at.x, stage.at.y);
  function down(button = 0) {
    held = button === 2 ? 2 : 1;
    const on = target();
    const compatible = send('pointerdown', on, { button });
    if (compatible && send('mousedown', on, { button, detail: 1 })) focusAt(on);
    return on;
  }
  function up(button = 0) {
    const on = target();
    held = 0;
    send('pointerup', on, { button });
    if (captured) { const element = captured; captured = null; send('lostpointercapture', element); }
    send('mouseup', on, { button, detail: 1 });
  }

  const hand = {
    reach, slow, wait,
    async click(wanted, { button = 0, times = 1 } = {}) {
      if (wanted.disabled || wanted.getAttribute('aria-disabled') === 'true') throw new HandError('disabled', `${selectorOf(wanted)} (${nameOf(wanted)})`);
      await reach(wanted);
      await wait(TIME.beforePress);
      for (let time = 1; time <= times; time += 1) {
        const pressed = down(button);
        if (slow()) { stage.ring(); await wait(90); }
        up(button);
        const on = pressed.isConnected ? pressed : under(stage.at.x, stage.at.y);
        if (button === 2) send('contextmenu', on, { button: 2 });
        else send('click', on, { detail: time });
        if (time === 2) send('dblclick', on, { detail: 2 });
      }
      // What the press opened or changed is seen before the pointer goes on.
      await wait(TIME.afterPress);
    },
    hover: (element) => reach(element),
    /** Shows a press without one. */
    async point(element) {
      await reach(element);
      await wait(TIME.beforePress);
      if (slow()) stage.ring();
      await wait(TIME.beforePress);
    },
    /** A key that nobody has to see. */
    byKey(key) {
      const on = document.activeElement ?? document.body;
      if (on.dispatchEvent(keyEvent('keydown', { key, code: key }))) hand.byItself(key, on, {});
    },
    async check(box, on = true) {
      if (box.checked !== on) await hand.click(box);
      await frame();
      if (box.isConnected && box.checked !== on) throw new HandError('unchanged', `${selectorOf(box)} (${nameOf(box)})`);
    },
    /** Replaces the text of a field; `stay`: the field keeps the focus, and with it the entry is not finished. */
    async type(field, text, { stay = false } = {}) {
      if (field.disabled || field.readOnly) throw new HandError('disabled', selectorOf(field));
      const value = String(text);
      if (!isText(field)) { // a colour, a date, a slider
        await reach(field);
        field.focus({ preventScroll: true });
        setValue(field, value);
        announce(field, 'input', 'change');
        return;
      }
      if (document.activeElement !== field) await hand.click(field);
      if (document.activeElement !== field) field.focus();
      if (field.select) field.select(); else document.getSelection().selectAllChildren(field);
      if (!value || slow()) document.execCommand('delete');
      for (const piece of slow() ? value : value ? [value] : []) {
        if (slow()) field.dispatchEvent(keyEvent('keydown', { key: piece }));
        document.execCommand('insertText', false, piece);
        if (slow()) { field.dispatchEvent(keyEvent('keyup', { key: piece })); await wait(value.length > 40 ? 15 : 55); }
      }
      if (field.isConnected && 'value' in field && field.value !== value && !(field.type === 'number' && Number(field.value) === Number(value))) {
        setValue(field, value); // the browser does not take typing here
        announce(field, 'input', ...(stay ? [] : ['change']));
      }
      if (!stay) { await wait(200); field.blur(); }
    },
    async choose(select, value) {
      const option = [...select.options].find((item) => item.value === String(value));
      if (select.disabled) throw new HandError('disabled', selectorOf(select));
      if (!option || option.disabled) throw new HandError('choice', `${selectorOf(select)} has no ${value}`);
      await reach(select);
      select.focus({ preventScroll: true });
      if (slow()) { await wait(TIME.beforePress); stage.ring(); await stage.list(select, option, { glide, wait, motion }); }
      if (option.selected && !select.multiple) return;
      setValue(select, option.value);
      announce(select, 'input', 'change');
    },
    /** 'Control+z', 'Escape', 'Enter', 'ArrowDown', … on what has the focus, with what the browser does for that key. */
    async press(keys) {
      const parts = keys.split('+');
      const key = parts.pop() || '+';
      const held = { ctrlKey: parts.includes('Control'), shiftKey: parts.includes('Shift'), altKey: parts.includes('Alt'), metaKey: parts.includes('Meta') };
      const on = document.activeElement ?? document.body;
      const code = /^[a-z]$/i.test(key) ? 'Key' + key.toUpperCase() : key === ' ' ? 'Space' : key;
      if (slow()) { stage.keys(keys.replaceAll('+', ' + ').replace('Control', 'Ctrl')); await wait(TIME.beforePress); }
      const taken = !on.dispatchEvent(keyEvent('keydown', { key, code, ...held }));
      if (!taken && !held.ctrlKey && !held.altKey && !held.metaKey) hand.byItself(key, on, held);
      (on.isConnected ? on : document.body).dispatchEvent(keyEvent('keyup', { key, code, ...held }));
      if (slow()) { await wait(TIME.afterPress); stage.keys(''); }
    },
    byItself(key, on, { shiftKey }) {
      if (key === 'Escape') {
        const dialog = [...document.querySelectorAll('dialog:modal')].at(-1);
        if (dialog?.dispatchEvent(new Event('cancel', { cancelable: true }))) dialog.close();
      } else if (key === 'Enter' && on.matches('input')) {
        on.blur(); // the browser says "change" here
        on.focus();
        on.form?.requestSubmit();
      } else if ((key === 'Enter' && on.matches('button, summary, a[href]')) || (key === ' ' && on.matches('button, summary, input:is([type="checkbox"], [type="radio"])'))) on.click();
      else if (key === 'Tab') {
        const scope = document.querySelector('dialog:modal') ?? document;
        const all = [...scope.querySelectorAll(FOCUSABLE)].filter((element) => element.tabIndex >= 0 && !element.disabled && !element.closest('[inert]') && element.checkVisibility());
        all[(all.indexOf(on) + (shiftKey ? -1 : 1) + all.length) % all.length]?.focus();
      }
    },
    /** Drags an element by (x, y) pixels or onto another element. */
    async drag(element, { by, to }) {
      await reach(element);
      await wait(TIME.beforePress);
      down();
      if (slow()) stage.ring();
      const end = to ? to.getBoundingClientRect() : null;
      const [x, y] = end ? [end.left + end.width / 2, end.top + end.height / 2] : [stage.at.x + by[0], stage.at.y + by[1]];
      const from = { ...stage.at };
      // Some steps on the way also when nobody watches: a drag starts after the first few pixels.
      if (!slow()) for (const share of [0.1, 0.5, 0.9]) { stage.at.x = from.x + (x - from.x) * share; stage.at.y = from.y + (y - from.y) * share; pass(); await frame(); }
      await glide(x, y);
      await frame();
      up();
    },
    async scroll(element) {
      await motion.reveal(element, { block: 'center' });
      await steady(element);
      stage.clear(element);
    },
    /** The first that the selector finds, waited for. */
    async find(selector, limit = 8000) {
      const end = performance.now() + limit;
      for (;;) {
        const found = findAll(selector)[0];
        if (found) return found;
        if (performance.now() > end) throw new HandError('missing', selector);
        await pause(50);
      }
    },
    settled,
    controls: () => findAll(CONTROLS).filter((element) => !element.closest(FORBIDDEN)),
  };
  return hand;
}
