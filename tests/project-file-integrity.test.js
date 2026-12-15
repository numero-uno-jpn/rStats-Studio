import assert from 'node:assert/strict';
import test from 'node:test';
import { createProjectSnapshot, parseProjectSnapshot } from '../src/services/project-file.js';

const dataset = () => ({
  id: 'dataset-1', name: 'Reproducibility fixture', revision: 7,
  variables: [{ id: 'score-id', name: 'score', type: 'number', role: 'continuous' }],
  rows: [{ __rowId: 'row-1', score: 12 }],
});

test('project snapshots include a manifest and deterministic corruption checksum', () => {
  const project = createProjectSnapshot(dataset(), [
    { id: 'analysis-1', engineName: 'rStats.js', engineVersion: '1.44.0' },
  ], { locale: 'en', exportedAt: '2026-12-15T00:00:00.000Z', studioVersion: 'test' });
  assert.deepEqual(project.manifest, {
    schemaVersion: 1, createdAt: '2026-12-15T00:00:00.000Z',
    datasetId: 'dataset-1', datasetRevision: 7, rowCount: 1, variableCount: 1,
    notebookBlockCount: 1, engineNames: ['rStats.js'], engineVersions: ['1.44.0'],
  });
  assert.equal(project.integrity.algorithm, 'fnv1a-64');
  assert.match(project.integrity.checksum, /^[0-9a-f]{16}$/);
  assert.equal(parseProjectSnapshot(project).dataset.rows[0].score, 12);
});

test('project parsing rejects payload tampering and inconsistent manifests', () => {
  const project = createProjectSnapshot(dataset(), [], { exportedAt: '2026-12-15T00:00:00.000Z' });
  const tampered = structuredClone(project);
  tampered.dataset.rows[0].score = 999;
  assert.throws(() => parseProjectSnapshot(tampered), /integrity check failed/i);
  const inconsistent = structuredClone(project);
  delete inconsistent.integrity;
  inconsistent.manifest.rowCount += 1;
  assert.throws(() => parseProjectSnapshot(inconsistent), /manifest mismatch/i);
});

test('older schema-v1 files without manifest/checksum remain readable', () => {
  const project = createProjectSnapshot(dataset(), [], { exportedAt: '2026-12-15T00:00:00.000Z' });
  delete project.manifest;
  delete project.integrity;
  assert.equal(parseProjectSnapshot(project).dataset.rows[0].score, 12);
});
