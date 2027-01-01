// What the autopilot draws over the page: the pointer, the ring of a press, the frame and number around a thing, the caption
// and the open list of a <select> (a page cannot open the real one). Nothing here can be pressed, except the panel (panel.js).
import { TIME } from './motion.js';
import { HOST_ID } from './targets.js';

const STYLE = `
:host { all: initial; position: fixed; inset: 0; width: 100vw; height: 100vh; max-width: none; max-height: none; margin: 0; padding: 0; border: 0; overflow: hidden; background: transparent; pointer-events: none; font-family: system-ui, "Segoe UI", "Hiragino Sans", "Noto Sans JP", "Yu Gothic UI", sans-serif; }
[hidden] { display: none !important; }
.pointer { position: absolute; top: 0; left: 0; width: 28px; height: 28px; filter: drop-shadow(0 1px 2px rgb(0 0 0 / .5)); z-index: 5; }
.ring { position: absolute; width: 44px; height: 44px; margin: -22px 0 0 -22px; border: 3px solid #e8590c; border-radius: 50%; box-sizing: border-box; animation: ring .5s ease-out forwards; z-index: 4; }
@keyframes ring { from { transform: scale(.3); opacity: 1; } to { transform: scale(1.3); opacity: 0; } }
.mark { position: absolute; box-sizing: border-box; border: 3px solid #e8590c; border-radius: 10px; z-index: 2; }
.mark b { position: absolute; top: -15px; left: -15px; display: grid; place-items: center; width: 28px; height: 28px; border-radius: 50%; background: #e8590c; color: #fff; font-size: 16px; line-height: 1; }
.caption { position: absolute; left: 50%; bottom: 36px; max-width: min(56rem, 80vw); padding: 12px 24px; transform: translateX(-50%); border-radius: 10px; border: 1px solid rgb(255 255 255 / .45); background: rgb(17 24 39 / .97); color: #fff; font-size: 22px; line-height: 1.6; text-align: center; text-wrap: balance; z-index: 3; }
.caption.is-top { top: 36px; bottom: auto; }
.keys { position: absolute; left: 50%; top: 36px; padding: 8px 18px; transform: translateX(-50%); border-radius: 8px; background: rgb(17 24 39 / .92); color: #fff; font-size: 20px; font-weight: 700; z-index: 3; }
.list { position: absolute; max-height: 320px; overflow: hidden; box-sizing: border-box; margin: 0; padding: 4px 0; border: 1px solid #64748b; border-radius: 4px; background: #fff; color: #111827; list-style: none; box-shadow: 0 8px 24px rgb(0 0 0 / .3); z-index: 3; }
.list.is-dark { background: #1f2937; color: #f9fafb; }
.list li { padding: 3px 12px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.list li.is-at { background: #1967d2; color: #fff; }
`;
const POINTER = '<svg viewBox="0 0 28 28"><path d="M5 3v19l5-4.6 3.3 7.3 3.5-1.6-3.2-7.1 6.9-.5z" fill="#fff" stroke="#111827" stroke-width="1.8" stroke-linejoin="round"/></svg>';
const make = (name, className, html = '') => Object.assign(document.createElement(name), { className, innerHTML: html });

export function createStage() {
  const host = document.createElement('div');
  host.id = HOST_ID;
  host.popover = 'manual'; // over everything, also over an open dialog
  const root = host.attachShadow({ mode: 'open' });
  root.append(make('style', ''), make('div', 'pointer', POINTER), make('div', 'caption'), make('div', 'keys'));
  root.querySelector('style').textContent = STYLE;
  const [pointer, caption, keys] = ['.pointer', '.caption', '.keys'].map((name) => root.querySelector(name));
  for (const part of [pointer, caption, keys]) part.hidden = true;
  const at = { x: innerWidth / 2, y: innerHeight / 2 };

  // While a dialog is open only what is inside it can be pressed, so the panel has to be there; and what opened last is on top.
  let front = null;
  function toFront() {
    const dialog = [...document.querySelectorAll('dialog:modal')].at(-1) ?? document.body;
    if (front === dialog && host.isConnected) return;
    front = dialog;
    dialog.append(host);
    host.showPopover();
  }
  toFront();
  new MutationObserver(toFront).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['open'] });
  // The page does not get to see what is pressed or typed in the panel.
  for (const name of ['pointerdown', 'mousedown', 'click', 'keydown', 'input', 'change', 'focusin']) host.addEventListener(name, (event) => event.stopPropagation());

  // The frames stay on their things while the page scrolls.
  const marked = new Map();
  window.addEventListener('scroll', () => { for (const frameIt of marked.values()) frameIt(); }, true);

  let outlet = null;
  const place = () => { pointer.style.transform = `translate(${at.x - 5}px, ${at.y - 3}px)`; };
  const stage = {
    host, root, at, toFront,
    show(on) { pointer.hidden = !on; place(); },
    /** Moves the pointer as `way` (motion.js) says; `passing()` is called on the way. */
    async glide(x, y, way, passing = () => {}) {
      const from = { ...at };
      await way(Math.hypot(x - from.x, y - from.y), (share) => {
        at.x = from.x + (x - from.x) * share;
        at.y = from.y + (y - from.y) * share;
        place();
        if (share < 1) passing();
      });
    },
    ring() {
      const ring = make('div', 'ring');
      Object.assign(ring.style, { left: at.x + 'px', top: at.y + 'px' });
      root.append(ring);
      setTimeout(() => ring.remove(), 600);
    },
    /** Captions go to `tell(text)` instead of over the page (a film has a strip of its own for them). */
    captionsTo(tell) { outlet = tell; },
    say(text) {
      if (outlet) { outlet(text ?? ''); return; }
      caption.classList.remove('is-top');
      caption.textContent = text ?? '';
      caption.hidden = !text;
    },
    /** Moves the caption to the top when it is over `element`, unless it would cover it there as well. */
    clear(element) {
      if (caption.hidden) return;
      const box = element.getBoundingClientRect();
      const over = () => { const own = caption.getBoundingClientRect(); return own.left < box.right && own.right > box.left && own.top < box.bottom && own.bottom > box.top; };
      if (!over()) return;
      caption.classList.toggle('is-top');
      if (over()) caption.classList.remove('is-top');
    },
    keys(text) { keys.textContent = text ?? ''; keys.hidden = !text; },
    /** A frame around an element, with a number or without. It stays until unmark(). */
    mark(element, number = '') {
      stage.clear(element);
      const mark = make('div', 'mark', number === '' ? '' : '<b></b>');
      if (number !== '') mark.firstChild.textContent = number;
      const frameIt = () => {
        const box = element.getBoundingClientRect();
        const [left, top] = [Math.max(2, box.left - 6), Math.max(2, box.top - 6)];
        Object.assign(mark.style, { left: left + 'px', top: top + 'px', width: Math.min(innerWidth - 2, box.right + 6) - left + 'px', height: Math.min(innerHeight - 2, box.bottom + 6) - top + 'px' });
      };
      frameIt();
      marked.set(mark, frameIt);
      root.append(mark);
    },
    unmark() { for (const mark of marked.keys()) mark.remove(); marked.clear(); },
    /** The list of a <select>, from its present choice to the wanted one. */
    async list(select, wanted, { glide, wait, motion }) {
      const box = select.getBoundingClientRect();
      const look = getComputedStyle(select);
      const dark = getComputedStyle(document.documentElement).colorScheme.includes('dark') || document.documentElement.dataset.theme === 'dark';
      const list = make('ul', 'list' + (dark ? ' is-dark' : ''));
      list.append(...[...select.options].filter((option) => !option.hidden).map((option) => Object.assign(document.createElement('li'), { textContent: option.label || '\u00a0' })));
      Object.assign(list.style, { left: box.left + 'px', top: box.bottom + 'px', minWidth: box.width + 'px', fontFamily: look.fontFamily, fontSize: look.fontSize, lineHeight: '1.5' });
      root.append(list);
      if (box.bottom + list.offsetHeight > innerHeight) list.style.top = Math.max(0, box.top - list.offsetHeight) + 'px';
      const items = [...list.children];
      const options = [...select.options].filter((option) => !option.hidden);
      const present = items[options.findIndex((option) => option.selected)];
      present?.classList.add('is-at');
      const middle = (item) => Math.max(0, Math.min(list.scrollHeight - list.clientHeight, item.offsetTop - list.clientHeight / 2));
      if (present) list.scrollTop = middle(present);
      await wait(TIME.inList);
      const item = items[options.indexOf(wanted)];
      await motion.scrollAll([{ element: list, top: middle(item), left: 0 }]);
      const spot = item.getBoundingClientRect();
      await glide(spot.left + Math.min(60, spot.width / 2), spot.top + spot.height / 2);
      for (const other of items) other.classList.toggle('is-at', other === item);
      await wait(TIME.beforePress);
      stage.ring();
      await wait(TIME.beforePress);
      list.remove();
    },
  };
  return stage;
}
