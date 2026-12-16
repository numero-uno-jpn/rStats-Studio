import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SAMPLE_DATASETS_BASE, clearSampleDatasetCache, fetchCatalog, fetchSampleDataset, findSampleEntry,
  sampleDataErrorMessage, validateCatalog,
} from '../src/services/sample-datasets.js';

const entry = { id: 'iris', name: 'Iris', file: 'real/iris/data.csv', format: 'csv', rows: 2, columns: 2, license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/', origin: 'real', sourceDoi: '10.24432/C56C76' };
const catalog = { schemaVersion: 1, datasets: [entry, { id: 'other', file: 'x.parquet', format: 'parquet' }] };

function fakeFetch(routes, calls = []) {
  return async (url) => {
    calls.push(url);
    const body = routes[url.slice(SAMPLE_DATASETS_BASE.length)];
    if (body === undefined) return { ok: false, status: 404 };
    return { ok: true, status: 200, json: async () => body, text: async () => body };
  };
}

test('the catalog keeps CSV entries and rejects an unknown schema', () => {
  assert.deepEqual(validateCatalog(catalog).map((item) => item.id), ['iris']);
  assert.throws(() => validateCatalog({ schemaVersion: 2, datasets: [] }), (error) => error.code === 'catalog');
});

test('the catalog is fetched once and a failure is not cached', async () => {
  clearSampleDatasetCache();
  await assert.rejects(fetchCatalog(fakeFetch({})), (error) => error.code === 'http' && error.detail === '404');
  const calls = [];
  const fetchImpl = fakeFetch({ 'catalog.json': catalog }, calls);
  await fetchCatalog(fetchImpl);
  assert.equal((await findSampleEntry('iris', fetchImpl)).name, 'Iris');
  await assert.rejects(findSampleEntry('missing', fetchImpl), (error) => error.code === 'unknown-dataset');
  assert.equal(calls.length, 1);
});

test('a network failure becomes a "network" error', async () => {
  clearSampleDatasetCache();
  await assert.rejects(fetchCatalog(async () => { throw new TypeError('Failed to fetch'); }), (error) => error.code === 'network' && error.detail === 'Failed to fetch');
});

test('the CSV is read like an import and records its source and licence', async () => {
  clearSampleDatasetCache();
  let readName = '';
  const read = async (file) => {
    readName = file.name;
    assert.equal(await file.text(), 'a,b\n1,2\n');
    return { id: 'x', name: 'iris', variables: [], rows: [], revision: 0, importMetadata: { sourceFormat: 'CSV' } };
  };
  const dataset = await fetchSampleDataset(entry, { fetchImpl: fakeFetch({ 'real/iris/data.csv': 'a,b\n1,2\n' }), read });
  assert.equal(readName, 'iris.csv');
  assert.equal(dataset.name, 'Iris');
  assert.equal(dataset.importMetadata.sourceFormat, 'CSV');
  assert.deepEqual(dataset.importMetadata.sampleDataset, {
    id: 'iris', name: 'Iris', origin: 'real', license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/', sourceRepository: null, sourceDoi: '10.24432/C56C76',
  });
});

test('error messages are translated and carry the detail', () => {
  assert.match(sampleDataErrorMessage({ code: 'http', detail: '503' }, 'ja'), /503/);
  assert.match(sampleDataErrorMessage({ code: 'network', detail: 'offline' }, 'en'), /network connection.*offline/);
  assert.equal(sampleDataErrorMessage(new Error('plain'), 'en'), 'plain');
});
