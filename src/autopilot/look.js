// The screen in words, for an AI that operates the app: what can be operated, with the selector for a step, and what the app
// says and shows. Names are in the language of the app; the selectors are the same in all.
import { CONTROLS, FORBIDDEN, findAll, frontDialog, isVisible, nameOf, reachable, selectorOf } from './targets.js';

const MOST_OPTIONS = 40;
const line = (text) => text.replace(/\s+/g, ' ').trim();
const shownText = (selector) => [...document.querySelectorAll(selector)].filter((element) => isVisible(element) && !element.closest(FORBIDDEN)).map((element) => line(element.innerText)).filter(Boolean);

function control(element) {
  const { localName, type } = element;
  const box = type === 'checkbox' || type === 'radio';
  const kind = box ? type : localName === 'input' ? type : element.getAttribute('role') ?? localName;
  const about = { at: selectorOf(element), kind, name: nameOf(element).slice(0, 120) };
  if (box) about.on = element.checked;
  else if ('value' in element && localName !== 'button') about.value = element.value;
  else if (element.dataset.value) about.value = element.dataset.value;
  if (localName === 'select') {
    about.options = [...element.options].slice(0, MOST_OPTIONS).map(({ value, label }) => ({ value, label }));
    if (element.options.length > MOST_OPTIONS) about.more = element.options.length - MOST_OPTIONS;
  }
  for (const [name, attribute] of [['expanded', 'aria-expanded'], ['pressed', 'aria-pressed'], ['selected', 'aria-selected']]) if (element.getAttribute(attribute) === 'true') about[name] = true;
  if (element.disabled || element.getAttribute('aria-disabled') === 'true') about.disabled = true;
  return about;
}
/** A table as rows of cells. */
const table = (element) => ({ title: line(element.caption?.innerText ?? element.closest('figure')?.querySelector('figcaption')?.innerText ?? ''), rows: [...element.rows].filter(isVisible).map((row) => [...row.cells].map((cell) => line(cell.innerText))) });

/** `within`: a selector, for a part of the screen only. */
export function look({ within } = {}) {
  const dialog = frontDialog();
  const scope = within ? document.querySelector(within) : dialog;
  const inScope = (element) => !scope || scope.contains(element);
  const work = window.__rStatsStudioTest?.project();
  return {
    language: document.documentElement.lang,
    view: document.querySelector('.centre-view-switch [aria-pressed="true"]')?.dataset.view ?? null,
    dialog: dialog ? { at: selectorOf(dialog), name: nameOf(dialog).slice(0, 200) } : null,
    data: work ? { name: work.dataset.name, rows: work.dataset.rows.length, columns: work.dataset.variables.map(({ id, name, label, type, role }) => ({ id, name, label, type, role })) } : null,
    notices: shownText('.app-toast p'),
    errors: shownText('.error-banner, .chart-error, [role="alert"]:not(.app-toast)'),
    // In the order of the page; the cells of the worksheet are not among them.
    controls: findAll(CONTROLS).filter((element) => reachable(element) && inScope(element) && !element.closest(`${FORBIDDEN}, .worksheet-host`)).map(control),
    tables: [...document.querySelectorAll('.results-card table, .table-one-table, dialog[open] table')].filter((element) => isVisible(element) && inScope(element)).map(table),
    records: work ? work.notebook.map(({ section, title, label, status }) => ({ section, title: title || label, status })) : [],
  };
}
