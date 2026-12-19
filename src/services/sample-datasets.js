import { sampleDataMessages } from '../i18n/app-copy.js';
import { readDataFile } from './rstats-io.js';

/**
 * rStats.js sample datasets, fetched from the rStats.js site only when the user chooses one
 * (they are not bundled). The catalog lists each dataset's file, size, licence and source;
 * the CSV is read with the same rStats.js reader as a user import.
 */
export const SAMPLE_DATASETS_BASE = 'https://numero-uno-jpn.github.io/rStats.js/datasets/';

export class SampleDatasetError extends Error {
  constructor(code, detail = '') {
    super(detail ? code + ': ' + detail : code);
    this.name = 'SampleDatasetError';
    this.code = code; // 'network' | 'http' | 'catalog' | 'unknown-dataset'
    this.detail = detail;
  }
}

let catalogPromise;
const metadataCache = new Map();
const textCache = new Map();

async function fetchFrom(path, fetchImpl, as) {
  let response;
  try {
    response = await fetchImpl(SAMPLE_DATASETS_BASE + path);
  } catch (error) {
    throw new SampleDatasetError('network', error?.message || String(error));
  }
  if (!response.ok) throw new SampleDatasetError('http', String(response.status));
  try {
    return as === 'json' ? await response.json() : await response.text();
  } catch (error) {
    throw new SampleDatasetError('catalog', error?.message || String(error));
  }
}

/** Check the catalog shape and keep the entries Studio can read (CSV with a file path). */
export function validateCatalog(catalog) {
  if (!catalog || catalog.schemaVersion !== 1 || !Array.isArray(catalog.datasets)) {
    throw new SampleDatasetError('catalog', 'schemaVersion ' + catalog?.schemaVersion);
  }
  return catalog.datasets.filter((entry) => entry && typeof entry.id === 'string' && typeof entry.file === 'string' && entry.format === 'csv');
}

export function fetchCatalog(fetchImpl = globalThis.fetch) {
  if (!catalogPromise) {
    catalogPromise = fetchFrom('catalog.json', fetchImpl, 'json').then(validateCatalog);
    catalogPromise.catch(() => { catalogPromise = undefined; });
  }
  return catalogPromise;
}

export async function findSampleEntry(id, fetchImpl = globalThis.fetch) {
  const entry = (await fetchCatalog(fetchImpl)).find((item) => item.id === id);
  if (!entry) throw new SampleDatasetError('unknown-dataset', id);
  return entry;
}

/** metadata.json (description, citation). Optional: a failure gives null, not an error. */
export async function fetchSampleMetadata(entry, fetchImpl = globalThis.fetch) {
  if (!entry.metadata) return null;
  if (!metadataCache.has(entry.id)) {
    metadataCache.set(entry.id, fetchFrom(entry.metadata, fetchImpl, 'json').catch(() => {
      metadataCache.delete(entry.id);
      return null;
    }));
  }
  return metadataCache.get(entry.id);
}

/** Who to credit: the fields the dataset dialog and the imported metadata show. */
export function sampleSource(entry) {
  return {
    id: entry.id,
    name: entry.name || entry.id,
    origin: entry.origin || null,
    license: entry.license || null,
    licenseUrl: entry.licenseUrl || null,
    sourceRepository: entry.sourceRepository || null,
    sourceDoi: entry.sourceDoi || null,
  };
}

/** Fetch the CSV and read it as an import would; the result records where it came from. */
export async function fetchSampleDataset(entry, { fetchImpl = globalThis.fetch, read = readDataFile } = {}) {
  if (!textCache.has(entry.id)) {
    const pending = fetchFrom(entry.file, fetchImpl, 'text');
    textCache.set(entry.id, pending);
    pending.catch(() => textCache.delete(entry.id));
  }
  const text = await textCache.get(entry.id);
  const imported = await read(new File([text], entry.id + '.csv', { type: 'text/csv' }));
  return {
    ...imported,
    name: entry.name || entry.id,
    importMetadata: { ...imported.importMetadata, sampleDataset: sampleSource(entry) },
  };
}

export const fillTemplate = (template, values) => template.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? '');

/** The message for a SampleDatasetError (or any other error) in one locale. */
export function sampleDataErrorMessage(error, locale) {
  const copy = sampleDataMessages[locale] || sampleDataMessages.en;
  const key = { network: 'errorNetwork', http: 'errorHttp', catalog: 'errorCatalog', 'unknown-dataset': 'errorUnknown' }[error?.code];
  return key ? fillTemplate(copy[key], { detail: error.detail }) : (error?.message || String(error));
}

/** Test hook: forget the cached catalog, metadata and files. */
export function clearSampleDatasetCache() {
  catalogPromise = undefined;
  metadataCache.clear();
  textCache.clear();
}

/** Whether a sample dataset was already downloaded in this tab (it opens again without asking). */
export const sampleDatasetCached = (id) => textCache.has(id);
