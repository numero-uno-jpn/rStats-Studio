export const PROJECT_SCHEMA_VERSION = 1;
export const PROJECT_FORMAT = 'rstats-studio-project';

function cloneJson(value) {
  return JSON.parse(JSON.stringify(value));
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

export function createProjectSnapshot(dataset, notebook = [], {
  locale = 'en',
  exportedAt = new Date().toISOString(),
  studioVersion = null,
  datasetHistory = { undo: [], redo: [] },
} = {}) {
  assertDataset(dataset);
  if (!Array.isArray(notebook)) throw new TypeError('Project notebook must be an array.');
  if (!datasetHistory || !Array.isArray(datasetHistory.undo) || !Array.isArray(datasetHistory.redo)) {
    throw new TypeError('Project dataset history must contain undo and redo arrays.');
  }
  for (const entry of [...datasetHistory.undo, ...datasetHistory.redo]) {
    if (!entry || typeof entry !== 'object') throw new TypeError('Project history entries must be objects.');
    assertDataset(entry.before);
    assertDataset(entry.after);
  }
  if (typeof locale !== 'string' || !locale) throw new TypeError('Project locale must be a non-empty string.');
  return {
    format: PROJECT_FORMAT,
    schemaVersion: PROJECT_SCHEMA_VERSION,
    exportedAt,
    software: { name: 'rStats Studio', version: studioVersion },
    preferences: { locale },
    dataset: cloneJson(dataset),
    notebook: cloneJson(notebook),
    datasetHistory: cloneJson(datasetHistory),
  };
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
    project = cloneJson(value);
  } else {
    project = migrateLegacyProject(value);
  }
  assertDataset(project.dataset);
  if (!Array.isArray(project.notebook)) throw new TypeError('Project notebook must be an array.');
  if (!project.datasetHistory) project.datasetHistory = { undo: [], redo: [] };
  if (!Array.isArray(project.datasetHistory.undo) || !Array.isArray(project.datasetHistory.redo)) {
    throw new TypeError('Project dataset history must contain undo and redo arrays.');
  }
  for (const entry of [...project.datasetHistory.undo, ...project.datasetHistory.redo]) {
    if (!entry || typeof entry !== 'object') throw new TypeError('Project history entries must be objects.');
    assertDataset(entry.before);
    assertDataset(entry.after);
  }
  if (!project.preferences || typeof project.preferences !== 'object') project.preferences = { locale: 'en' };
  if (typeof project.preferences.locale !== 'string' || !project.preferences.locale) project.preferences.locale = 'en';
  return project;
}

export function serializeProjectSnapshot(dataset, notebook = [], options = {}) {
  return JSON.stringify(createProjectSnapshot(dataset, notebook, options), null, 2);
}
