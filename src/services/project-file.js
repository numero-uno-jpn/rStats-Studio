import { AUDIT_CHANGE_LIMIT, AUDIT_LOG_LIMIT } from './dataset-audit.js';

export const PROJECT_SCHEMA_VERSION = 1;
export const PROJECT_FORMAT = 'rstats-studio-project';

function cloneJson(value) {
  return JSON.parse(JSON.stringify(value));
}

// JSON has no infinite or undefined numbers (it would write null): in the results (of the cards, and of the cards in reports)
// they are written as { "$number": "Infinity" }, "-Infinity" or "NaN". Files saved before that hold null and are read as they are.
const NUMBERS = { Infinity, '-Infinity': -Infinity, NaN };
export const numbersText = (value) => JSON.stringify(value, (_, item) => (typeof item === 'number' && !Number.isFinite(item) ? { $number: String(item) } : item));
export const writeNumbers = (value) => JSON.parse(numbersText(value));
export function readNumbers(value) {
  if (Array.isArray(value)) return value.map(readNumbers);
  if (!value || typeof value !== 'object') return value;
  const keys = Object.keys(value);
  if (keys.length === 1 && keys[0] === '$number' && Object.hasOwn(NUMBERS, value.$number)) return NUMBERS[value.$number];
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, readNumbers(item)]));
}

function stableStringify(value) {
  if (Array.isArray(value)) return '[' + value.map((item) => item === undefined ? 'null' : stableStringify(item)).join(',') + ']';
  if (value && typeof value === 'object') {
    const keys = Object.keys(value).filter((key) => value[key] !== undefined).sort();
    return '{' + keys.map((key) => JSON.stringify(key) + ':' + stableStringify(value[key])).join(',') + '}';
  }
  return JSON.stringify(value);
}

// FNV-1a is an accidental-corruption checksum, not a cryptographic signature.
function projectChecksum(project) {
  const payload = Object.fromEntries(Object.entries(project).filter(([key]) => key !== 'integrity'));
  const bytes = new TextEncoder().encode(stableStringify(payload));
  let hash = 0xcbf29ce484222325n;
  for (const byte of bytes) {
    hash ^= BigInt(byte);
    hash = BigInt.asUintN(64, hash * 0x100000001b3n);
  }
  return hash.toString(16).padStart(16, '0');
}

function assertProjectManifest(project) {
  if (project.manifest === undefined) return;
  const manifest = project.manifest;
  if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) {
    throw new TypeError('Project manifest is malformed.');
  }
  const expected = {
    schemaVersion: project.schemaVersion,
    datasetId: project.dataset.id ?? null,
    datasetRevision: project.dataset.revision ?? null,
    rowCount: project.dataset.rows.length,
    variableCount: project.dataset.variables.length,
    notebookBlockCount: project.notebook.length,
    createdAt: project.exportedAt,
  };
  for (const [key, value] of Object.entries(expected)) {
    if (manifest[key] !== value) throw new TypeError(`Project manifest mismatch: ${key}.`);
  }
  if (!Array.isArray(manifest.engineNames) || !Array.isArray(manifest.engineVersions)
    || [...manifest.engineNames, ...manifest.engineVersions].some((value) => typeof value !== 'string')) {
    throw new TypeError('Project manifest engine list is malformed.');
  }
}

function assertDataset(dataset) {
  if (!dataset || typeof dataset !== 'object' || Array.isArray(dataset)) {
    throw new TypeError('Project dataset must be an object.');
  }
  if (!Array.isArray(dataset.variables) || !Array.isArray(dataset.rows)) {
    throw new TypeError('Project dataset must contain variables and rows arrays.');
  }
  const variableIds = new Set();
  const variableNames = new Set();
  for (const variable of dataset.variables) {
    if (!variable || typeof variable !== 'object' || typeof variable.id !== 'string' || !variable.id
      || typeof variable.name !== 'string' || !variable.name) {
      throw new TypeError('Every project variable must have a stable id and name.');
    }
    if (variableIds.has(variable.id) || variableNames.has(variable.name)) {
      throw new TypeError('Project variable ids and names must be unique.');
    }
    variableIds.add(variable.id);
    variableNames.add(variable.name);
  }
  const rowIds = new Set();
  for (const row of dataset.rows) {
    if (!row || typeof row !== 'object' || Array.isArray(row)) {
      throw new TypeError('Every project row must be an object.');
    }
    if (typeof row.__rowId !== 'string' || !row.__rowId || rowIds.has(row.__rowId)) {
      throw new TypeError('Every project row must have a unique stable __rowId.');
    }
    rowIds.add(row.__rowId);
  }
}


function assertDatasetAudit(entries) {
  if (!Array.isArray(entries) || entries.length > AUDIT_LOG_LIMIT) {
    throw new TypeError('Project dataset audit must be a bounded array.');
  }
  for (const entry of entries) {
    if (!entry || typeof entry !== 'object' || typeof entry.id !== 'string' || !entry.id
      || typeof entry.action !== 'string' || !entry.action
      || !Number.isFinite(entry.timestamp)
      || !Array.isArray(entry.changes) || entry.changes.length > AUDIT_CHANGE_LIMIT
      || !Number.isInteger(entry.totalChanges) || entry.totalChanges < entry.changes.length) {
      throw new TypeError('Project dataset audit entries are malformed.');
    }
    if (entry.changes.some((change) => !change || typeof change !== 'object' || typeof change.type !== 'string' || !change.type)) {
      throw new TypeError('Project dataset audit changes are malformed.');
    }
  }
}

// The figures stored with a section (report-section.js): the page reads the parts of each one.
const figuresAreReadable = ({ snapshot }) => snapshot.figures === undefined
  || (Array.isArray(snapshot.figures) && snapshot.figures.every((figure) => figure && typeof figure === 'object'
    && (typeof figure.svg === 'string' || typeof figure.picture?.src === 'string')));

function assertReports(reports) {
  if (!Array.isArray(reports) || reports.length > 100) {
    throw new TypeError('Project reports must be a bounded array.');
  }
  const ids = new Set();
  for (const report of reports) {
    if (!report || typeof report !== 'object' || typeof report.id !== 'string' || !report.id
      || typeof report.title !== 'string' || !Array.isArray(report.sections) || report.sections.length > 500) {
      throw new TypeError('Project report is malformed.');
    }
    if (ids.has(report.id)) throw new TypeError('Project report ids must be unique.');
    ids.add(report.id);
    if (report.versions !== undefined) {
      if (!Array.isArray(report.versions) || report.versions.length > 5
        || report.versions.some((version) => !version || typeof version.savedAt !== 'string'
          || !version.snapshot || typeof version.snapshot !== 'object' || Array.isArray(version.snapshot))) {
        throw new TypeError('Project report version history is malformed.');
      }
    }
    for (const section of report.sections) {
      if (!section || typeof section !== 'object' || typeof section.id !== 'string' || !section.id
        || typeof section.sourceBlockId !== 'string' || !section.sourceBlockId
        || !section.snapshot || typeof section.snapshot !== 'object' || Array.isArray(section.snapshot)) {
        throw new TypeError('Project report section is malformed.');
      }
      if (!figuresAreReadable(section)) throw new TypeError('Project report figure is malformed.');
    }
  }
}

// What the tables and figures put aside for reports are read by (report-section.js, report-export.js).
const REPORT_ITEM_KINDS = ['table-one', 'chart'];
const isList = (value, of = () => true) => Array.isArray(value) && value.every(of);
const tableIsReadable = (table) => table && typeof table === 'object' && isList(table.header) && isList(table.body, Array.isArray) && isList(table.notes) && isList(table.text);
function assertReportItems(items) {
  if (!isList(items) || items.length > 500) throw new TypeError('Project report items must be a bounded array.');
  const ids = new Set();
  for (const item of items) {
    if (!item || typeof item !== 'object' || typeof item.id !== 'string' || !item.id || ids.has(item.id)
      || !REPORT_ITEM_KINDS.includes(item.kind) || typeof item.title !== 'string' || typeof item.createdAt !== 'string'
      || !item.tables || typeof item.tables !== 'object' || !Object.values(item.tables).every((tables) => isList(tables, tableIsReadable))
      || !item.notes || typeof item.notes !== 'object' || !Object.values(item.notes).every((notes) => isList(notes, (note) => typeof note === 'string'))
      || !isList(item.figures) || !isList(item.columns) || !figuresAreReadable({ snapshot: item })) {
      throw new TypeError('Project report item is malformed.');
    }
    ids.add(item.id);
  }
}
// Table 1 and the chart are read setting by setting when they are opened (composables/useCentreSettings.js).
function assertViews(views) {
  const isObject = (value) => value && typeof value === 'object' && !Array.isArray(value);
  if (!isObject(views) || [views.tableOne, views.chart].some((view) => view !== undefined && !isObject(view))) throw new TypeError('Project views are malformed.');
}

export function createProjectSnapshot(dataset, notebook = [], {
  locale = 'en',
  exportedAt = new Date().toISOString(),
  studioVersion = null,
  datasetHistory = { undo: [], redo: [] },
  datasetAudit = [],
  reports = [],
  datasetVersions = {},
  views = undefined,
  reportItems = [],
} = {}) {
  assertDataset(dataset);
  assertDatasetVersions(datasetVersions);
  if (!Array.isArray(notebook)) throw new TypeError('Project notebook must be an array.');
  if (!datasetHistory || !Array.isArray(datasetHistory.undo) || !Array.isArray(datasetHistory.redo)) {
    throw new TypeError('Project dataset history must contain undo and redo arrays.');
  }
  for (const entry of [...datasetHistory.undo, ...datasetHistory.redo]) {
    if (!entry || typeof entry !== 'object') throw new TypeError('Project history entries must be objects.');
    assertDataset(entry.before);
    assertDataset(entry.after);
  }
  assertDatasetAudit(datasetAudit);
  assertReports(reports);
  assertReportItems(reportItems);
  if (views !== undefined) assertViews(views);
  if (typeof locale !== 'string' || !locale) throw new TypeError('Project locale must be a non-empty string.');
  const engineNames = [...new Set(notebook.map((block) => block?.engineName).filter((value) => typeof value === 'string' && value))].sort();
  const engineVersions = [...new Set(notebook.map((block) => block?.engineVersion).filter((value) => typeof value === 'string' && value))].sort();
  const project = {
    format: PROJECT_FORMAT,
    schemaVersion: PROJECT_SCHEMA_VERSION,
    exportedAt,
    software: { name: 'rStats Studio', version: studioVersion },
    preferences: { locale },
    dataset: cloneJson(dataset),
    notebook: writeNumbers(notebook),
    datasetHistory: cloneJson(datasetHistory),
    datasetAudit: cloneJson(datasetAudit),
    reports: writeNumbers(reports),
    // Optional (added 2026-12-17): the data each card was computed from (services/dataset-versions.js).
    datasetVersions: cloneJson(datasetVersions),
    // Optional (added 2027-01-01): the settings of Table 1 and of the chart, and what was put aside for reports.
    ...(views ? { views: cloneJson(views) } : {}),
    reportItems: writeNumbers(reportItems),
    manifest: {
      schemaVersion: PROJECT_SCHEMA_VERSION,
      createdAt: exportedAt,
      datasetId: dataset.id ?? null,
      datasetRevision: dataset.revision ?? null,
      rowCount: dataset.rows.length,
      variableCount: dataset.variables.length,
      notebookBlockCount: notebook.length,
      engineNames,
      engineVersions,
    },
  };
  project.integrity = { algorithm: 'fnv1a-64', checksum: projectChecksum(project) };
  return project;
}

function assertDatasetVersions(versions) {
  if (!versions || typeof versions !== 'object' || Array.isArray(versions)) throw new TypeError('Project dataset versions must be an object.');
  for (const version of Object.values(versions)) {
    if (!version || typeof version !== 'object' || typeof version.savedAt !== 'string') throw new TypeError('Project dataset version is malformed.');
    assertDataset(version.dataset);
  }
}

function migrateLegacyProject(value) {
  const { notebook = [], ...dataset } = value;
  dataset.variables = Array.isArray(dataset.variables) ? dataset.variables.map((variable, index) => ({
    ...variable,
    id: variable.id || `legacy-variable-${index + 1}`,
  })) : dataset.variables;
  dataset.rows = Array.isArray(dataset.rows) ? dataset.rows.map((row, index) => ({
    ...row,
    __rowId: row.__rowId || `legacy-row-${index + 1}`,
  })) : dataset.rows;
  return {
    format: PROJECT_FORMAT,
    schemaVersion: PROJECT_SCHEMA_VERSION,
    exportedAt: null,
    software: { name: 'rStats Studio', version: null },
    preferences: { locale: 'en' },
    dataset,
    notebook: Array.isArray(notebook) ? notebook : [],
    datasetHistory: { undo: [], redo: [] },
    datasetAudit: [],
    reports: [],
  };
}

export function parseProjectSnapshot(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new TypeError('Project file must contain a JSON object.');
  }
  let project;
  if (value.format === PROJECT_FORMAT) {
    if (!Number.isInteger(value.schemaVersion) || value.schemaVersion < 1) {
      throw new TypeError('Project schema version is missing or invalid.');
    }
    if (value.schemaVersion > PROJECT_SCHEMA_VERSION) {
      throw new RangeError(`This project uses schema version ${value.schemaVersion}; this app supports up to ${PROJECT_SCHEMA_VERSION}.`);
    }
    if (value.schemaVersion !== PROJECT_SCHEMA_VERSION) {
      throw new RangeError(`No migration is available from project schema version ${value.schemaVersion}.`);
    }
    if (value.integrity !== undefined) {
      if (!value.integrity || value.integrity.algorithm !== 'fnv1a-64'
        || typeof value.integrity.checksum !== 'string'
        || projectChecksum(value) !== value.integrity.checksum) {
        throw new TypeError('Project integrity check failed.');
      }
    }
    project = cloneJson(value);
  } else {
    project = migrateLegacyProject(value);
  }
  assertDataset(project.dataset);
  if (!Array.isArray(project.notebook)) throw new TypeError('Project notebook must be an array.');
  assertProjectManifest(project);
  // A file from before the data had a count of their changes.
  if (!Number.isInteger(project.dataset.revision)) project.dataset = { ...project.dataset, revision: 0 };
  project.notebook = readNumbers(project.notebook);
  if (project.reports) project.reports = readNumbers(project.reports);
  if (!project.datasetHistory) project.datasetHistory = { undo: [], redo: [] };
  if (!project.datasetAudit) project.datasetAudit = [];
  if (!Array.isArray(project.datasetHistory.undo) || !Array.isArray(project.datasetHistory.redo)) {
    throw new TypeError('Project dataset history must contain undo and redo arrays.');
  }
  for (const entry of [...project.datasetHistory.undo, ...project.datasetHistory.redo]) {
    if (!entry || typeof entry !== 'object') throw new TypeError('Project history entries must be objects.');
    assertDataset(entry.before);
    assertDataset(entry.after);
  }
  assertDatasetAudit(project.datasetAudit);
  if (!project.reports) project.reports = [];
  assertReports(project.reports);
  if (!project.reportItems) project.reportItems = [];
  project.reportItems = readNumbers(project.reportItems);
  assertReportItems(project.reportItems);
  if (project.views !== undefined) assertViews(project.views);
  if (!project.datasetVersions) project.datasetVersions = {};
  assertDatasetVersions(project.datasetVersions);
  if (!project.preferences || typeof project.preferences !== 'object') project.preferences = { locale: 'en' };
  if (typeof project.preferences.locale !== 'string' || !project.preferences.locale) project.preferences.locale = 'en';
  return project;
}

export function serializeProjectSnapshot(dataset, notebook = [], options = {}) {
  return JSON.stringify(createProjectSnapshot(dataset, notebook, options), null, 2);
}
