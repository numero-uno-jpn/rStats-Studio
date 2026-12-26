// What was done in the app since it was opened, to report a problem with (docs/UI_SPECIFICATION.ja.md §71). Kept in memory
// only: it leaves the app when the user copies or saves it. The rows of the data are never in it.
import { withTitles } from './report-options.js';

const MAX_ENTRIES = 600;
const MAX_VALUE = 400;

const isPlain = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const short = (value) => {
  const text = typeof value === 'string' ? JSON.stringify(value) : JSON.stringify(value) ?? '—';
  return text.length > MAX_VALUE ? `${text.slice(0, MAX_VALUE)}…` : text;
};

/** The settings as the log shows them: the names of the columns for their IDs, and no values typed by hand. */
export function loggedSettings(own, variables) {
  const { directTable, ...settings } = own ?? {};
  const titled = withTitles(settings, new Map(variables.map(({ id, name }) => [id, name])));
  return directTable === undefined ? titled : { ...titled, directTable: '(typed by hand)' };
}

/** What differs between two settings, as [{ path, before, after }]. */
export function settingDifferences(before, after, path = '') {
  if (isPlain(before) && isPlain(after)) {
    return [...new Set([...Object.keys(before), ...Object.keys(after)])]
      .flatMap((key) => settingDifferences(before[key], after[key], path ? `${path}.${key}` : key));
  }
  return JSON.stringify(before) === JSON.stringify(after) ? [] : [{ path, before, after }];
}

export const differenceLines = (differences) => differences.map(({ path, before, after }) => `${path}: ${short(before)} -> ${short(after)}`);

export function createOperationLog({ now = () => new Date() } = {}) {
  const entries = [];
  return {
    /** `section`: the analysis it was done in; null for what concerns all of them (the data, an error of the app). */
    add(section, what, detail = '') {
      entries.push({ at: now(), section, what, detail });
      if (entries.length > MAX_ENTRIES) entries.splice(0, entries.length - MAX_ENTRIES);
    },
    of: (section) => entries.filter((entry) => entry.section === null || entry.section === section),
  };
}

const two = (value) => String(value).padStart(2, '0');
const clock = (at) => `${two(at.getHours())}:${two(at.getMinutes())}:${two(at.getSeconds())}.${String(at.getMilliseconds()).padStart(3, '0')}`;

/** The log of one analysis as text. `facts`: [[heading, text or lines]], what holds now. */
export function operationLogText({ section, madeAt, facts, entries }) {
  const block = ([heading, text]) => `## ${heading}\n${[text].flat().join('\n') || '—'}`;
  const operations = entries.map(({ at, what, detail }) => `${clock(at)}  ${what}${detail ? `: ${detail.replaceAll('\n', '\n              ')}` : ''}`);
  return [`# rStats Studio: log of operations (${section})\n${madeAt.toISOString()}`, ...facts.map(block), block(['Operations, oldest first (local time)', operations])].join('\n\n') + '\n';
}
