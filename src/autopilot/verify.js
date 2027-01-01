// Longer checks, each a step of its own ({ do: 'verify', what }): done again, undone, saved, read again, in another language.
import { differences, shownNumbers } from './checks.js';
import { HandError } from './hand.js';
import { pause, settled } from './settled.js';
import { find, findAll } from './targets.js';

const app = () => window.__rStatsStudioTest;
const problem = (kind, found) => (found.length ? [{ kind, text: found.join('\n') }] : []);
const workOf = ({ dataset, notebook, reports, reportItems, views, datasetHistory }) => ({ dataset, notebook, reports, reportItems, views, datasetHistory });

/** `reload(expected)` keeps the work that must be there again, and loads the page anew (explore.js goes on afterwards). */
export function createVerify({ go, outside, reload }) {
  const verify = {
    /** The open record calculated again with its own settings and data gives the same numbers. */
    async rerun() {
      const { notebook: before, dataset } = app().project();
      const open = [...document.querySelectorAll('.notebook-block')].findIndex((block) => block.classList.contains('active'));
      const card = before[open];
      // The app offers it only for the data the card was made from, as they were.
      if (!card?.result || card.status !== 'latest' || card.fixed || card.datasetId !== dataset.id || card.revision !== dataset.revision) return [];
      // Chance with a new number each time: other results are right.
      if (JSON.stringify(card.result.code ?? '').includes('setSeed(')) return [];
      await app().rerun();
      await settled();
      const after = app().project().notebook.find(({ id }) => id === card.id);
      if (!after) return [];
      return problem('rerun', differences(card.result, after.result).map((line) => `${card.section}: ${line}`));
    },
    /** A changed cell, undone and done again; an emptied one is missing. */
    async undo({ column, row, text }) {
      const rows = () => app().project().dataset.rows;
      const before = rows();
      const cell = `.worksheet-host tbody td[data-x="${column}"][data-y="${row}"]`;
      if (!find(cell)) return [];
      await go({ do: 'double', at: cell });
      const field = document.activeElement;
      if (!field?.closest('.worksheet-host') || !field.matches('input, textarea, select') || field.readOnly) return [];
      if (field.matches('input, textarea')) { field.select(); document.execCommand('insertText', false, text); }
      await go({ do: 'press', keys: 'Enter' });
      const changed = rows();
      const name = app().project().dataset.variables[column - 1]?.name;
      const kept = text === '' && find(cell) ? changed[row]?.[name] ?? null : null;
      const emptied = kept === null ? [] : problem('emptied', [`${name}: ${JSON.stringify(before[row]?.[name])} → ${JSON.stringify(kept)}`]);
      if (!differences(before, changed).length) return emptied;
      document.activeElement?.blur();
      await go({ do: 'press', keys: 'Control+z' });
      const undone = problem('undo', differences(before, rows()));
      await go({ do: 'press', keys: 'Control+y' });
      return [...emptied, ...undone, ...problem('redo', differences(changed, rows()))];
    },
    /** The numbers of the result are the same in another language; then back to the first. */
    async language({ to }) {
      const first = document.documentElement.lang;
      const before = shownNumbers();
      if (!before.length) return [];
      const turn = async (value) => { await go({ do: 'click', at: '.settings-button' }); await go({ do: 'choose', at: '#settings-locale', value }); await go({ do: 'press', keys: 'Escape' }); await settled(); };
      await turn(to);
      const other = shownNumbers();
      await turn(first);
      return problem('language', differences(before, other).map((line) => `${first} → ${to}: ${line}`));
    },
    /** The project file, read again, is the same work. */
    async file() {
      const before = workOf(app().project());
      outside.length = 0;
      // On a narrow screen the menu is in the drawer of the records.
      const drawer = find('.work-menu-button') ? null : find('.notebook-mobile-toggle[aria-expanded="false"]');
      if (drawer) { await go({ do: 'click', at: '.notebook-mobile-toggle' }); await settled(); }
      await go({ do: 'click', at: '.work-menu-button' });
      await go({ do: 'click', at: '.work-menu-list [data-action="export"]' });
      for (let tries = 0; tries < 50 && !outside.some(({ kind }) => kind === 'file'); tries += 1) await pause(50);
      const file = outside.find(({ kind }) => kind === 'file');
      if (!file) return [{ kind: 'file', text: 'no project file was made' }];
      await file.ready;
      const input = document.querySelector('.work-menu-file');
      const data = new DataTransfer();
      data.items.add(new File([file.blob], file.name));
      input.files = data.files;
      input.dispatchEvent(new Event('change', { bubbles: true }));
      await settled();
      for (let times = 0; times < 3 && find('.app-dialog-confirm'); times += 1) await go({ do: 'click', at: '.app-dialog-confirm' });
      await settled();
      if (drawer && find('.notebook-mobile-toggle[aria-expanded="true"]')) await go({ do: 'press', keys: 'Escape' });
      const after = workOf(app().project());
      // A file is noted in the history of the data, and gives the data a new history.
      delete before.datasetHistory;
      delete after.datasetHistory;
      return problem('file', differences(before, after));
    },
    /** The page loaded anew shows the same work. Goes on in explore.js. */
    async reload() {
      await pause(1500); // the tab writes itself down a moment after a change
      await reload(workOf(app().project()));
      return [];
    },
  };
  return async (step) => {
    if (!verify[step.what]) throw new HandError('choice', `no check "${step.what}"; there are ${Object.keys(verify).join(', ')}`);
    // Nothing of this is possible while something is open in front.
    if (findAll('dialog:modal, .report-builder-dialog, .settings-dialog, .import-dialog').length) return [];
    return verify[step.what](step);
  };
}
export const sameWork = (expected) => problem('reload', differences(expected, workOf(app().project())));
