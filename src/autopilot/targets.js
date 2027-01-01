// What is on the screen, as the autopilot finds it: by CSS selectors on ids and data-* (never by the words, which differ
// in the 8 languages), and only what a person could see and reach.
export const HOST_ID = 'autopilot';
const host = () => document.getElementById(HOST_ID);

// Never pressed: the sign-in and the licence, and what opens another site.
export const FORBIDDEN = '.account-panel, .account-dialog, .account-preview, #settings-account, [data-share]';

/** What can be operated. */
export const CONTROLS = 'button, select, input, textarea, summary, a[href], [role="option"], [role="slider"], [role="separator"][tabindex], [contenteditable="true"]';

export function isVisible(element) {
  if (!element?.isConnected || host()?.contains(element)) return false;
  if (element.checkVisibility && !element.checkVisibility({ visibilityProperty: true })) return false;
  const { width, height } = element.getBoundingClientRect();
  return width > 0 && height > 0;
}

/** The dialog in front, or null: while it is open, nothing behind it can be reached. */
export function frontDialog() {
  const open = [...document.querySelectorAll('dialog[open], [role="dialog"][aria-modal="true"]')].filter(isVisible);
  return topModal() ?? open.at(-1) ?? null;
}
// The modal dialogs in the order they were opened, which the page does not tell: only the last one can be used.
const opened = [];
const dialogs = globalThis.HTMLDialogElement?.prototype; // none in the unit tests
const showModal = dialogs?.showModal;
if (dialogs) dialogs.showModal = function show() {
  showModal.call(this);
  if (opened.includes(this)) opened.splice(opened.indexOf(this), 1);
  opened.push(this);
};
const topModal = () => opened.filter((dialog) => dialog.isConnected && dialog.matches(':modal')).at(-1) ?? document.querySelector('dialog:modal');
export function reachable(element) {
  const top = topModal();
  return !element.closest('[inert]') && (!top || top.contains(element));
}

/** All that a selector means now, those that can be reached first. `:scope`-free; an input hidden behind its label counts. */
export function findAll(selector) {
  const seen = [...document.querySelectorAll(selector)].filter((element) => isVisible(element) || element.labels?.[0] && isVisible(element.labels[0]));
  return [...seen.filter(reachable), ...seen.filter((element) => !reachable(element))];
}
export const find = (selector) => findAll(selector)[0] ?? null;

const clean = (text) => (text ?? '').replace(/\s+/g, ' ').trim();
const byIds = (ids) => ids.split(/\s+/).map((id) => document.getElementById(id)?.textContent).join(' ');
/** The name of a control, as a screen reader would say it (nearly). */
export function nameOf(element) {
  if (element.getAttribute('aria-label')) return clean(element.getAttribute('aria-label'));
  if (element.getAttribute('aria-labelledby')) return clean(byIds(element.getAttribute('aria-labelledby')));
  const label = element.labels?.[0];
  if (label) {
    const copy = label.cloneNode(true);
    for (const inner of copy.querySelectorAll('select, input, textarea')) inner.remove();
    if (clean(copy.textContent)) return clean(copy.textContent);
  }
  return clean(element.textContent) || clean(element.title) || clean(element.placeholder);
}

const STEADY = ['data-view', 'data-section', 'data-action', 'data-start', 'data-side', 'data-area-button', 'data-part', 'data-include', 'data-import', 'data-variable-id', 'data-value', 'name'];
const quoted = (value) => `"${CSS.escape(value)}"`;
// Ids made by Vue (v-12, v:0) and by counting change from one visit to the next.
const steadyId = (id) => id && !/^v[-:]|^[0-9]|[0-9a-f]{8}-/.test(id);

/** A selector that finds this element again, also in another language and on another visit. */
export function selectorOf(element) {
  const own = (node) => {
    if (steadyId(node.id)) return '#' + CSS.escape(node.id);
    const data = STEADY.find((name) => node.hasAttribute(name) && node.getAttribute(name) !== '');
    const classes = [...node.classList].filter((name) => !/^(is-|active$|v-)|[:[\]/.]/.test(name)).slice(0, 3);
    return node.localName + (data ? `[${data}=${quoted(node.getAttribute(data))}]` : classes.map((name) => '.' + CSS.escape(name)).join(''));
  };
  let path = '';
  for (let node = element; node && node !== document.body; node = node.parentElement) {
    let part = own(node);
    const only = (selector) => { const all = document.querySelectorAll(selector); return all.length === 1 && all[0] === element; };
    if (only(part + path)) return part + path;
    const alike = [...(node.parentElement?.children ?? [])].filter((other) => other.matches(part));
    if (alike.length > 1 && !part.startsWith('#')) part += `:nth-child(${[...node.parentElement.children].indexOf(node) + 1})`;
    if (only(part + path)) return part + path;
    path = ` > ${part}${path}`;
  }
  return path.slice(3);
}
