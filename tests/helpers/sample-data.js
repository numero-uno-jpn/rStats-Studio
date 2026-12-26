// The rStats.js sample datasets for the tests and the preset documents, read as Studio reads them (the same
// reader and import steps as services/rstats-io.js), from a local cache: the files are downloaded once into
// node_modules/.cache/rstats-samples (not in git).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import * as io from '@numero-uno-jpn/rstats/io';
import { buildImportedRows, makeVariables, originalNames, readByExtension } from '../../src/services/rstats-io.js';
import { SAMPLE_DATASETS_BASE } from '../../src/services/sample-datasets.js';

const CACHE = new URL('../../node_modules/.cache/rstats-samples/', import.meta.url);

async function cached(path, as) {
  const file = new URL(path.replace(/\//g, '__'), CACHE);
  if (!existsSync(file)) {
    mkdirSync(CACHE, { recursive: true });
    const response = await fetch(SAMPLE_DATASETS_BASE + path);
    if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
    writeFileSync(file, Buffer.from(await response.arrayBuffer()));
  }
  const bytes = readFileSync(file);
  return as === 'json' ? JSON.parse(bytes.toString('utf8')) : new Uint8Array(bytes);
}

export async function sampleCatalog() {
  return (await cached('catalog.json', 'json')).datasets.filter((entry) => entry.format === 'csv');
}

export async function sampleMetadata(entry) {
  return cached(entry.metadata, 'json');
}

/** A sample dataset as Studio data (variables with Studio's default types and roles, rows with row IDs). */
export async function sampleDataset(id) {
  const entry = (await sampleCatalog()).find((item) => item.id === id);
  if (!entry) throw new Error('Unknown sample dataset: ' + id);
  const bytes = await cached(entry.file);
  const { result, kind } = readByExtension(io, bytes, 'csv');
  originalNames(io, bytes, 'csv', {}, result);
  const variables = makeVariables(result, kind);
  const { rows } = buildImportedRows(result, variables, kind);
  return { id: 'sample-' + id, name: entry.name, revision: 0, variables, rows };
}
