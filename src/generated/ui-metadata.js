// rstats-ui's metadata and messages, loaded per area when a generated form needs them (Vite splits each
// JSON file into its own chunk; `tests` is about 1 MB). Pure functions that take a manifest are in
// form-state.js so the unit tests can load the JSON from disk instead.
import { createUiLocalizationCatalog, createUiTranslator } from '@numero-uno-jpn/rstats-ui';

const metadataFiles = import.meta.glob('/node_modules/@numero-uno-jpn/rstats-ui/metadata/*.json', { import: 'default' });
const localeFiles = import.meta.glob('/node_modules/@numero-uno-jpn/rstats-ui/locales/*/*.json', { import: 'default' });

// Studio's locale codes → rstats-ui's (the same as rStats.js /locales).
const UI_LOCALES = { zh: 'zh-Hans' };
export const uiLocale = (locale) => UI_LOCALES[locale] ?? locale;

/** Keeps what is loaded; a load that failed is tried again the next time. */
function keep(cache, key, loading) {
  cache.set(key, loading);
  loading.catch(() => { if (cache.get(key) === loading) cache.delete(key); });
}

const manifests = new Map();
/** The metadata of one area (`tests`, `emmeans`, …), as `metadata/<area>.json`. */
export function loadUiManifest(area) {
  if (!manifests.has(area)) {
    const load = metadataFiles[`/node_modules/@numero-uno-jpn/rstats-ui/metadata/${area}.json`];
    if (!load) throw new Error(`rstats-ui has no metadata for the area "${area}"`);
    keep(manifests, area, load());
  }
  return manifests.get(area);
}

// A few descriptions name the library ("rStats.js always works on the blocks"): the reader knows the app.
function withAppName(value) {
  if (typeof value === 'string') return value.replaceAll('rStats.js', 'rStats Studio');
  if (Array.isArray(value)) return value.map(withAppName);
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, withAppName(item)]));
  return value;
}
const resources = new Map();
function loadResource(locale, name) {
  const key = `${locale}/${name}`;
  if (!resources.has(key)) {
    const load = localeFiles[`/node_modules/@numero-uno-jpn/rstats-ui/locales/${key}.json`];
    keep(resources, key, load ? load().then(withAppName) : Promise.resolve(null));
  }
  return resources.get(key);
}

const translators = new Map();
/** A translator for the controls of one area and the renderer's own messages (English as the fallback). */
export function loadUiTranslator(locale, area) {
  const tag = uiLocale(locale);
  const key = `${tag}/${area}`;
  if (!translators.has(key)) {
    const names = [area, 'renderer'];
    const tags = tag === 'en' ? ['en'] : ['en', tag];
    keep(translators, key, Promise.all(tags.flatMap((item) => names.map((name) => loadResource(item, name))))
      .then((loaded) => createUiTranslator(createUiLocalizationCatalog(...loaded.filter(Boolean)), tag)));
  }
  return translators.get(key);
}
