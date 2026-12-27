import { supportedLocales } from './messages.js';

const base = (tag) => String(tag).toLowerCase().split('-')[0];

/** The language to open in: the one chosen in the settings, else the first of the browser's that the app has, else English. */
export function firstLocale(chosen, browser = []) {
  const codes = supportedLocales.map(({ code }) => code);
  if (codes.includes(chosen)) return chosen;
  return browser.map((tag) => codes.find((code) => base(code) === base(tag))).find(Boolean) ?? 'en';
}
