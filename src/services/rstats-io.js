import { defaultNumericRole } from './column-role.js';

const VERSION = '1.47.0';
const CDN = 'https://cdn.jsdelivr.net/npm/@numero-uno-jpn/rstats@' + VERSION;
let ioPromise;

async function loadIo() {
  if (!ioPromise) {
    ioPromise = import(/* @vite-ignore */ CDN + '/dist/entries/io.js').catch((error) => {
      ioPromise = undefined;
      throw new Error('rStats.js data readers could not be loaded: ' + error.message);
    });
  }
  return ioPromise;
}

function extensionOf(name) {
  const match = /\.([^.]+)$/.exec(name || '');
  return match ? match[1].toLowerCase() : '';
}

export function readByExtension(io, bytes, extension, options = {}) {
  switch (extension) {
    case 'csv': return { result: io.readCsv(bytes, options.delimited), format: 'CSV', kind: 'table' };
    case 'csv2': return { result: io.readCsv2(bytes, options.delimited), format: 'CSV (decimal comma)', kind: 'table' };
    case 'tsv': case 'tab': return { result: io.readDelim(bytes, options.delimited), format: 'TSV', kind: 'table' };
    case 'txt': return { result: io.readTable(bytes, options.delimited), format: 'Text table', kind: 'table' };
    case 'xlsx': return { result: io.readXlsx(bytes, { dates: 'iso', ...options.xlsx }), format: 'Excel workbook', kind: 'xlsx' };
    case 'sas7bdat': return { result: io.readSas(bytes, { dates: 'iso', ...options.statistical }), format: 'SAS data', kind: 'haven' };
    case 'xpt': return { result: io.readXpt(bytes, { dates: 'iso', ...options.statistical }), format: 'SAS transport', kind: 'haven' };
    case 'sav': case 'zsav': return { result: io.readSav(bytes, { dates: 'iso', ...options.statistical, userNa: true }), format: 'SPSS data', kind: 'haven' };
    case 'por': return { result: io.readPor(bytes, { dates: 'iso', ...options.statistical, userNa: true }), format: 'SPSS portable', kind: 'haven' };
    case 'dta': return { result: io.readDta(bytes, { dates: 'iso', ...options.statistical }), format: 'Stata data', kind: 'haven' };
    default: throw new Error('Unsupported file type: .' + extension + '. Supported: CSV, CSV2, TSV, TXT, XLSX, SAS7BDAT, XPT, SAV, ZSAV, POR, DTA.');
  }
}

function jsonSafeMetadata(value) {
  if (typeof value === 'number' && !Number.isFinite(value)) {
    return Number.isNaN(value) ? 'NaN' : value > 0 ? 'Infinity' : '-Infinity';
  }
  if (Array.isArray(value)) return value.map(jsonSafeMetadata);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, jsonSafeMetadata(item)]));
  }
  return value;
}

function sourceMetadata(meta) {
  const source = { ...meta };
  if (Array.isArray(source.missingTags)) {
    source.originalMissingTags = source.missingTags;
    delete source.missingTags;
  }
  return jsonSafeMetadata(source);
}

// Data definitions carried over from the file (services/data-definitions.js):
// factor levels of delimited files become the category order; SPSS user-missing values kept in
// the data (userNa) become missing codes, so analyses still treat them as missing.
function importedLevels(levels) {
  if (!Array.isArray(levels)) return null;
  const distinct = [...new Set(levels.map(String))];
  return distinct.length ? distinct : null;
}
function importedMissingDefinitions(userMissing, numeric) {
  const definitions = {};
  const codes = [...new Set((userMissing?.values || []).filter((value) => value !== null && value !== undefined).map(String))];
  if (codes.length) definitions.missingCodes = codes;
  const range = userMissing?.range;
  // SPSS "LO THRU x" / "x THRU HI" arrive as infinite bounds; the stored range keeps finite numbers.
  const bound = (value, fallback) => (value === Infinity || value === -Infinity ? fallback : value);
  if (numeric && Array.isArray(range) && range.length === 2) {
    const low = bound(range[0], -Number.MAX_VALUE);
    const high = bound(range[1], Number.MAX_VALUE);
    if (Number.isFinite(low) && Number.isFinite(high) && low <= high) definitions.missingRange = { low, high };
  }
  return definitions;
}

/** The header as it is in a delimited file: rStats.js reads names as R does ("a (b)" → "a..b."). */
export function originalNames(io, bytes, extension, options, result) {
  if (!['csv', 'csv2', 'tsv', 'tab', 'txt'].includes(extension)) return;
  try {
    const { columns } = readByExtension(io, bytes, extension, { ...options, delimited: { ...options.delimited, checkNames: false, nrows: 1 } }).result;
    if (columns.length === result.columns.length) result.columns.forEach((column, i) => { column.label = columns[i].name; });
  } catch { /* R's names */ }
}

export function makeVariables(parsed, kind, options = {}) {
  const used = new Set();
  const uniqueName = (raw, index) => {
    const base = String(raw || 'Variable ' + (index + 1)).trim() || 'Variable ' + (index + 1);
    let name = base === '__rowId' ? 'source___rowId' : base;
    let suffix = 2;
    while (used.has(name)) name = base + '_' + suffix++;
    used.add(name);
    return name;
  };
  if (kind === 'haven') {
    return parsed.variables.map((meta, index) => {
      const values = parsed.data[meta.name] || [];
      const temporal = ['date', 'datetime', 'time'].includes(meta.type);
      const numeric = meta.type === 'numeric' || (temporal && options.statistical?.dates === 'number');
      const labelled = Boolean(meta.valueLabels?.length);
      return {
        id: crypto.randomUUID(),
        name: uniqueName(meta.name, index),
        sourceName: meta.name,
        label: meta.label || meta.name,
        type: numeric ? (values.some((v) => v !== null && !Number.isInteger(v)) ? 'number' : 'integer') : 'text',
        // Numeric columns: continuous or nominal by their values (services/column-role.js, as ReactiveStat).
        role: numeric && !labelled ? defaultNumericRole(values) : temporal ? 'ordinal' : 'nominal',
        source: sourceMetadata(meta),
        ...(options.statistical?.userNa === true ? importedMissingDefinitions(meta.userMissing, numeric) : {}),
      };
    });
  }
  return parsed.columns.map((meta, index) => {
    const temporal = meta.type === 'date';
    const numeric = meta.type === 'numeric' || meta.type === 'integer' || (temporal && options.xlsx?.dates === 'number');
    const type = numeric ? (valuesAreNonInteger(parsed.data[meta.name] || []) ? 'number' : 'integer') : 'text';
    return {
      id: crypto.randomUUID(),
      name: uniqueName(meta.name, index),
      sourceName: meta.name,
      label: meta.label || meta.name,
      type,
      role: numeric ? defaultNumericRole(parsed.data[meta.name] || []) : temporal ? 'ordinal' : 'nominal',
      source: sourceMetadata(meta),
      ...(!numeric && importedLevels(parsed.levels?.[meta.name]) ? { levels: importedLevels(parsed.levels[meta.name]) } : {}),
    };
  });
}

function valuesAreNonInteger(values) {
  return values.some((value) => value !== null && (typeof value !== 'number' || !Number.isInteger(value)));
}

export function normalizeCell(value, variable) {
  if (value === null || value === undefined) return null;
  if (value === '' && ['number', 'integer'].includes(variable.type)) return null;
  if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE';
  if (['number', 'integer'].includes(variable.type) && typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }
  return String(value);
}

function matchesUserMissing(value, userMissing) {
  if (value === null || value === undefined || !userMissing) return false;
  if ((userMissing.values || []).some((candidate) => Object.is(candidate, value) || String(candidate) === String(value))) return true;
  const range = userMissing.range;
  return Array.isArray(range) && typeof value === 'number' && value >= range[0] && value <= range[1];
}

export function buildImportedRows(result, variables, kind, options = {}) {
  const rowCount = result.nrow ?? Math.max(0, ...Object.values(result.data || {}).map((column) => column.length));
  const keepUserMissing = options.statistical?.userNa === true;
  let nonFiniteCount = 0;
  let userMissingCount = 0;
  const rows = Array.from({ length: rowCount }, (_, index) => {
    const row = { __rowId: crypto.randomUUID() };
    const rowImportMeta = {};
    variables.forEach((variable, variableIndex) => {
      const column = result.data[variable.sourceName ?? variable.name] || [];
      const rawValue = column[index];
      const sourceMeta = kind === 'haven' ? result.variables?.[variableIndex] : null;
      const cellMeta = {};
      const missingTag = sourceMeta?.missingTags?.[index];
      if (missingTag !== null && missingTag !== undefined && missingTag !== '') cellMeta.missingTag = missingTag;
      const userMissing = matchesUserMissing(rawValue, sourceMeta?.userMissing);
      if (userMissing) {
        cellMeta.userMissing = true;
        cellMeta.userMissingValue = jsonSafeMetadata(rawValue);
      }
      let value = rawValue;
      if (userMissing && !keepUserMissing) {
        value = null;
        userMissingCount += 1;
      }
      if (typeof rawValue === 'number' && !Number.isFinite(rawValue) && ['number', 'integer'].includes(variable.type)) {
        cellMeta.nonFiniteValue = Number.isNaN(rawValue) ? 'NaN' : rawValue > 0 ? 'Infinity' : '-Infinity';
        value = null;
        nonFiniteCount += 1;
      }
      row[variable.name] = normalizeCell(value, variable);
      if (Object.keys(cellMeta).length) rowImportMeta[variable.id] = cellMeta;
    });
    if (Array.isArray(result.rowNames) && result.rowNames[index] !== null && result.rowNames[index] !== undefined) {
      row.__sourceRowName = String(result.rowNames[index]);
    }
    if (Object.keys(rowImportMeta).length) row.__importMeta = rowImportMeta;
    return row;
  });
  const warnings = [];
  if (userMissingCount) warnings.push(userMissingCount + ' user-missing value(s) were normalized to missing; original codes are retained in row import metadata.');
  if (nonFiniteCount) warnings.push(nonFiniteCount + ' non-finite numeric value(s) were converted to missing; original values are retained in row import metadata.');
  return { rows, warnings };
}

export function effectiveImportOptions(extension, options = {}) {
  const effective = { ...options };
  if (extension === 'xlsx') effective.xlsx = { dates: 'iso', ...(options.xlsx || {}) };
  if (['sas7bdat', 'xpt', 'sav', 'zsav', 'por', 'dta'].includes(extension)) {
    effective.statistical = { dates: 'iso', ...(options.statistical || {}) };
    if (['sav', 'zsav', 'por'].includes(extension)) {
      effective.statistical.userNa = options.statistical?.userNa === true;
    }
  }
  return jsonSafeMetadata(effective);
}

export async function readDataFile(file, options = {}) {
  if (!file) throw new Error('Choose a file to import.');
  const extension = extensionOf(file.name);
  const io = await loadIo();
  const bytes = await file.arrayBuffer();
  const availableSheets = extension === 'xlsx' ? io.excelSheets(bytes) : null;
  const readOptions = extension === 'xlsx' && options.xlsx?.sheet === undefined && availableSheets?.length ? { ...options, xlsx: { ...options.xlsx, sheet: availableSheets[0] } } : options;
  const { result, format, kind } = readByExtension(io, bytes, extension, readOptions);
  if (kind === 'table') originalNames(io, bytes, extension, readOptions, result);
  const variables = makeVariables(result, kind, readOptions);
  if (!variables.length) throw new Error('The selected file contains no columns.');
  const imported = buildImportedRows(result, variables, kind, readOptions);
  const rows = imported.rows;
  const metadata = {
    sourceFile: file.name,
    sourceFormat: format,
    importedAt: new Date().toISOString(),
    encoding: result.encoding ?? null,
    sheet: result.sheet ?? null,
    availableSheets,
    rowNames: result.rowNames ?? null,
    factorLevels: jsonSafeMetadata(result.levels ?? null),
    fileLabel: result.label ?? null,
    options: effectiveImportOptions(extension, readOptions),
    warnings: [...(result.warnings || []), ...imported.warnings],
  };
  return {
    id: crypto.randomUUID(),
    name: file.name.replace(/\.[^.]+$/, ''),
    variables,
    rows,
    revision: 0,
    importMetadata: metadata,
  };
}
