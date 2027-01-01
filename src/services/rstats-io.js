import { isReservedName } from '../data/reserved-names.js';
import { defaultNumericRole } from './column-role.js';
import { formatOfSeparator, parseJson, readTableOf, separatorOf } from './pasted-data.js';
import { readYaml } from './yaml.js';
import { readInLanguage } from './file-encoding.js';
import { excelDateLayout, mixedExcelDates, timesOfDay } from './xlsx-dates.js';
import { mergedCells } from './xlsx-merged.js';

// The readers come with the app, not from another server: files open also where that one cannot be reached.
let ioPromise;

async function loadIo() {
  if (!ioPromise) {
    ioPromise = import('@numero-uno-jpn/rstats/io').catch((error) => {
      ioPromise = undefined;
      throw new Error('The file readers could not be loaded: ' + error.message);
    });
  }
  return ioPromise;
}

function extensionOf(name) {
  const match = /\.([^.]+)$/.exec(name || '');
  return match ? match[1].toLowerCase() : '';
}

// `reason`: said in the language of the screen (useDataImport.js).
const unreadable = (reason) => Object.assign(new Error('The file could not be read.'), { reason });
/** The table in the data of a JSON or YAML file. */
function describedTable(value, format) {
  const result = readTableOf(value);
  if (!result) throw unreadable('noTableInFile');
  return { result, format, kind: 'json' };
}
async function readYamlBytes(bytes) {
  let value;
  try { value = await readYaml(new TextDecoder().decode(bytes)); } catch { throw unreadable('badYamlFile'); }
  return describedTable(value, 'YAML');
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
    case 'json': {
      const value = parseJson(new TextDecoder().decode(bytes));
      if (value === undefined) throw unreadable('badJsonFile');
      return describedTable(value, 'JSON');
    }
    default: throw new Error('Unsupported file type: .' + extension + '. Supported: CSV, CSV2, TSV, TXT, JSON, YAML, XLSX, SAS7BDAT, XPT, SAV, ZSAV, POR, DTA.');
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

/** The header as it is in a delimited file: rStats.js reads names as R does ("a (b)" → "a..b."). It becomes the name of the column. */
export function originalNames(io, bytes, extension, options, result) {
  if (!['csv', 'csv2', 'tsv', 'tab', 'txt'].includes(extension)) return;
  try {
    const { columns } = readByExtension(io, bytes, extension, { ...options, delimited: { ...options.delimited, checkNames: false, nrows: 1 } }).result;
    // One more: the column that was added for values without a name.
    if (result.columns.length - columns.length === (result.added ? 1 : 0)) columns.forEach(({ name }, i) => { result.columns[i].label = name; });
  } catch { /* R's names */ }
}

export function makeVariables(parsed, kind, options = {}) {
  const used = new Set();
  const uniqueName = (raw, index) => {
    const base = String(raw || 'Variable ' + (index + 1)).trim() || 'Variable ' + (index + 1);
    let name = isReservedName(base) ? 'source_' + base : base;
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
      // Labels of missing values only (99 "Refused") do not make categories of a measurement.
      const labelled = Boolean(meta.valueLabels?.some(({ value }) => value !== null && value !== undefined && !matchesUserMissing(value, meta.userMissing)));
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
  // `definitions`: what a JSON file says of the column (services/pasted-data.js).
  return parsed.columns.map(({ definitions, ...meta }, index) => {
    const temporal = meta.type === 'date';
    const numeric = meta.type === 'numeric' || meta.type === 'integer' || (temporal && options.xlsx?.dates === 'number');
    const type = numeric ? (valuesAreNonInteger(parsed.data[meta.name] || []) ? 'number' : 'integer') : 'text';
    return {
      id: crypto.randomUUID(),
      // The header as the file has it (originalNames), not R's form of it: "a (kg)" and "a [kg]" would both be "a..kg.".
      name: uniqueName(meta.label || meta.name, index),
      sourceName: meta.name,
      label: meta.label || meta.name,
      type,
      role: numeric ? defaultNumericRole(parsed.data[meta.name] || []) : temporal ? 'ordinal' : 'nominal',
      source: sourceMetadata(meta.sourceType ? { ...meta, type: meta.sourceType } : meta),
      ...(!numeric && importedLevels(parsed.levels?.[meta.name]) ? { levels: importedLevels(parsed.levels[meta.name]) } : {}),
      ...definitions,
    };
  });
}

/**
 * The numbers of the lines with more values than there are names, when others have not: a slip, and no row names (with which
 * every line has one value more). Null otherwise, and where the lines cannot be told apart this simply.
 */
function widerLines(text, { sep, quote = '"', header = true, skip = 0, commentChar }, extension, names) {
  const separator = sep || { csv: ',', csv2: ';', tsv: '\t', tab: '\t' }[extension];
  if (!separator || separator.length !== 1 || quote !== '"' || !header || skip || commentChar) return null;
  const lines = []; // [number of the line, its values]
  let [line, start, values, quoted, blank] = [1, 1, 1, false, true];
  const end = () => { if (!blank) lines.push([start, values]); [start, values, blank] = [line, 1, true]; };
  for (let i = 0; i < text.length; i += 1) {
    const sign = text[i];
    if (sign === '\n') { line += 1; if (!quoted) { end(); continue; } }
    if (sign === '\r') continue;
    if (sign === '"') quoted = !quoted; else if (sign === separator && !quoted) values += 1;
    blank = false;
  }
  if (quoted) return null;
  end();
  const wide = lines.slice(1).filter(([, count]) => count > names);
  return wide.length && wide.length < lines.length - 1 ? wide.map(([number]) => number) : null;
}

const SEPARATORS = { csv: ',', csv2: ';', tsv: '\t', tab: '\t', txt: null };
/**
 * How a delimited file is read when its columns are not separated by what the ending of its name says: ".csv" with
 * semicolons (Excel where the comma is the decimal sign) or tabs, and ".txt" with any of the three. As text that is pasted.
 * { extension, options }; what was asked for is left alone.
 */
export function readAsSeparated(bytes, extension, options = {}) {
  const same = { extension, options };
  if (!(extension in SEPARATORS) || options.delimited?.sep !== undefined) return same;
  const whole = bytes.byteLength <= 262144;
  const start = new Uint8Array(bytes, 0, Math.min(bytes.byteLength, 262144));
  // The separators are the same bytes in every encoding but UTF-16.
  const encoding = start[0] === 0xFF && start[1] === 0xFE ? 'utf-16le' : start[0] === 0xFE && start[1] === 0xFF ? 'utf-16be' : 'utf-8';
  const decoded = new TextDecoder(encoding).decode(start);
  const text = whole ? decoded : decoded.slice(0, decoded.lastIndexOf('\n') + 1);
  const separator = separatorOf(text, { everywhere: true });
  const usual = SEPARATORS[extension];
  const [header = ''] = text.split(/\r?\n/).filter((line) => line.trim());
  if (!separator || separator === usual || (usual && header.includes(usual))) return same;
  // "1,5 2,5" in a text table: blanks between the columns, and the comma is the decimal sign.
  const blanks = text.split(/\r?\n/).filter((line) => line.trim()).slice(0, 50).map((line) => line.replace(/\s*([,;])\s*/g, '$1').trim().split(/\s+/).length);
  if (!usual && separator !== '\t' && blanks[0] > 1 && blanks.every((count) => count === blanks[0])) return same;
  const meant = formatOfSeparator(separator, text);
  // A text table need not have names: a number among them is a value.
  const unnamed = extension === 'txt' && options.delimited?.header === undefined
    && header.split(separator).some((cell) => /^"?\s*[-+]?(\d+[.,]?\d*|[.,]\d+)(e[-+]?\d+)?\s*"?$/i.test(cell));
  return { extension: meant.extension, options: { ...options, delimited: { ...meant.options.delimited, ...(unnamed ? { header: false } : {}), ...options.delimited } } };
}

const DELIMITED = ['csv', 'csv2', 'tsv', 'tab', 'txt'];
/**
 * A delimited file read again where R's rules would change the data without a word:
 * - every row ends with a separator too many ("1,2,3,"), or one of the first rows has a value too many: R takes the first
 *   column as row names and moves the names by one;
 * - whole numbers that are names: with leading zeros (0012), or longer than a number can hold (16 digits and more).
 * - T and F alone are read as TRUE and FALSE: F may be female.
 * What the reader was told (row names, column classes) is left alone. Returns the result, with a warning for each, and with
 * `naText` where a column of text has the letters NA, which are missing values unless `options.naText` keeps them.
 */
export function readDelimitedSafely(io, bytes, extension, options, first) {
  if (!DELIMITED.includes(extension)) return first;
  let result = first;
  let { delimited = {} } = options;
  const read = (more) => readByExtension(io, bytes, extension, { ...options, delimited: { ...delimited, ...more } }).result;
  const warnings = [];
  let source = null;
  const last = result.columns.at(-1);
  const blank = (value) => value === null || value === undefined || value === '';
  const empty = Boolean(last) && result.columns.length > 1 && result.data[last.name].every(blank);
  const wide = !empty && result.rowNames ? widerLines(textOfFile(bytes, result.encoding), delimited, extension, result.columns.length) : null;
  if (delimited.rowNames === undefined && result.rowNames && (empty || wide)) {
    // Without row names every name moves back to its column. The last one has no name: empty it is left out.
    const whole = read({ rowNames: null });
    if (whole.columns.length === result.columns.length + 1) {
      const names = result.columns.map(({ name }) => name);
      if (wide) names.push(`V${names.length + 1}${names.includes(`V${names.length + 1}`) ? '.1' : ''}`);
      const columns = names.map((name, index) => ({ ...whole.columns[index], name }));
      const levels = Object.fromEntries(names.flatMap((name, index) => (whole.levels?.[whole.columns[index].name] ? [[name, whole.levels[whole.columns[index].name]]] : [])));
      const data = Object.fromEntries(names.map((name, index) => [name, whole.data[whole.columns[index].name]]));
      // R reads row names as text: the first column by its values.
      const point = delimited.dec ?? (extension === 'csv2' ? ',' : '.');
      const texts = data[names[0]].map((value) => (blank(value) ? null : String(value).trim().replace(point, '.')));
      if (texts.some((text) => text !== null) && texts.every((text) => text === null || /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(text)) && !keepsText(texts)) {
        data[names[0]] = texts.map((text) => (text === null ? null : Number(text)));
        columns[0] = { ...columns[0], type: 'numeric' };
      }
      result = { ...whole, columns, data, levels, rowNames: null, ...(wide ? { added: true } : {}) };
      // The columns as they are called in this reading, for the one as text below.
      source = Object.fromEntries(names.map((name, index) => [name, whole.columns[index].name]));
      delimited = { ...delimited, rowNames: null };
      // In the words of the reader, which says it itself of a later line.
      warnings.push(wide ? `${wide.length === 1 ? 'line' : 'lines'} ${wide.slice(0, 5).join(', ')}${wide.length > 5 ? ` and ${wide.length - 5} more` : ''} ${wide.length === 1 ? 'has' : 'have'} more fields than the ${names.length - 1} columns: the columns ${names.at(-1)} were added` : 'Every row ends with a separator that the header does not have; the empty last column was left out.');
    }
  }
  const done = () => {
    if (delimited.naStrings === undefined) result = withNaText(result, () => read({ colClasses: 'character', naStrings: [] }).data, { bytes, source, keep: options.naText === true });
    return warnings.length ? { ...result, warnings: [...(result.warnings || []), ...warnings] } : result;
  };
  if (delimited.colClasses !== undefined) return done();
  const logical = result.columns.filter(({ type }) => type === 'logical').map(({ name }) => name);
  if (logical.length) {
    const texts = read({ colClasses: 'character' }).data;
    const letters = logical.map((name) => [name, texts[source?.[name] ?? name] ?? []]).filter(([, values]) => values.some((value) => /^\s*[TF]\s*$/.test(value ?? '')));
    const lettered = new Set(letters.map(([name]) => name));
    result = {
      ...result,
      columns: result.columns.map((column) => (lettered.has(column.name) ? { ...column, type: 'character' } : column)),
      data: { ...result.data, ...Object.fromEntries(letters.map(([name, values]) => [name, values.map((value) => (value?.trim() ? value.trim() : null))])) },
    };
  }
  const numeric = result.columns.filter(({ type }) => type === 'integer' || type === 'numeric');
  // Quick look first: most files have no such number.
  if (!numeric.length || !/(^|[^\d.])0\d|\d{16}/m.test(plainDigits(bytes, result.encoding))) return done();
  const text = read({ colClasses: 'character' });
  const textOf = (name) => text.data[source?.[name] ?? name] || [];
  const names = numeric.map(({ name }) => name).filter((name) => keepsText(textOf(name)));
  if (!names.length) return done();
  // Only these columns: the others stay as they were read, also one of the same name in the file.
  result = {
    ...result,
    columns: result.columns.map((column) => (names.includes(column.name) ? { ...column, type: 'character' } : column)),
    data: { ...result.data, ...Object.fromEntries(names.map((name) => [name, textOf(name)])) },
  };
  warnings.push('Kept as text, because numbers would lose leading zeros or digits: ' + names.join(', '));
  return done();
}
/** The letters NA in columns of text: { columns: [{ name, count }], kept }, as missing values or, with `keep`, as text. */
function withNaText(result, readTexts, { bytes, source, keep }) {
  const columns = result.columns.filter(({ name, type }) => ['character', 'factor'].includes(type) && result.data[name].includes(null));
  if (!columns.length || !/(^|[^\p{L}\p{N}_])NA($|[^\p{L}\p{N}_])/mu.test(textOfFile(bytes, result.encoding))) return result;
  const texts = readTexts();
  const isNa = ({ name }) => result.data[name].map((value, row) => value === null && texts[source?.[name] ?? name]?.[row] === 'NA');
  const found = columns.map((column) => ({ name: column.name, rows: isNa(column) })).filter(({ rows }) => rows.includes(true));
  if (!found.length) return result;
  const naText = { columns: found.map(({ name, rows }) => ({ name, count: rows.filter(Boolean).length })), kept: keep };
  if (!keep) return { ...result, naText };
  return {
    ...result, naText,
    data: { ...result.data, ...Object.fromEntries(found.map(({ name, rows }) => [name, result.data[name].map((value, row) => (rows[row] ? 'NA' : value))])) },
    ...(result.levels ? { levels: Object.fromEntries(Object.entries(result.levels).map(([name, levels]) => [name, found.some((item) => item.name === name) && Array.isArray(levels) ? [...levels, 'NA'] : levels])) } : {}),
  };
}
/** Whether these texts of whole numbers are names: 0012, or more digits than a number holds. Decimals (0012.5) are amounts. */
function keepsText(values) {
  const texts = values.map((value) => String(value ?? '').normalize('NFKC').trim()).filter(Boolean);
  return texts.every((text) => /^[-+]?\d+$/.test(text)) && texts.some((text) => /^0\d/.test(text) || (/\d{16}/.test(text) && !Number.isSafeInteger(Number(text))));
}
function textOfFile(bytes, encoding) {
  let decoder;
  try { decoder = new TextDecoder(encoding || 'utf-8'); } catch { decoder = new TextDecoder('utf-8'); }
  return decoder.decode(bytes);
}
/** The text of a file with ordinary digits, also from UTF-16 and from full-width digits. */
function plainDigits(bytes, encoding) {
  return textOfFile(bytes, encoding).replace(/[０-９]/g, (digit) => String.fromCharCode(digit.charCodeAt(0) - 0xFEE0));
}

/**
 * Excel dates without a time as dates only ("2024-01-06", not "2024-01-06T00:00:00Z"); columns with times are date-times.
 * Read as numbers, dates are days since 1970 and date-times are seconds, as from SPSS, Stata and SAS files.
 */
export function tidyExcelDates(result) {
  const data = { ...result.data };
  const columns = result.columns.map((column) => {
    if (column.type !== 'date') return column;
    if (column.sourceType === 'time') return column;
    const values = data[column.name] || [];
    if (values.some((value) => typeof value === 'number')) {
      if (values.some((value) => typeof value === 'number' && value % 86400 !== 0)) return { ...column, sourceType: 'datetime' };
      data[column.name] = values.map((value) => (typeof value === 'number' ? value / 86400 : value));
      return column;
    }
    if (!values.some((value) => typeof value === 'string' && value.includes('T'))) return column;
    if (values.every((value) => typeof value !== 'string' || /^\d{4}-\d{2}-\d{2}(T00:00:00(\.0+)?Z?)?$/.test(value))) {
      data[column.name] = values.map((value) => (typeof value === 'string' ? value.slice(0, 10) : value));
      return column;
    }
    return { ...column, sourceType: 'datetime' };
  });
  return { ...result, columns, data };
}

/**
 * Excel keeps dates and times as numbers of days, and only the format of a cell says which: columns of times are read as
 * times ("09:30:00", not a moment of 1899), and dates among text as dates ("2024-01-06", not "45297").
 */
export async function readExcelDates(io, bytes, options, first) {
  const layout = await excelDateLayout(bytes, first.sheet, options.xlsx);
  let result = timesOfDay(first, layout);
  if (options.xlsx?.colTypes === undefined && layout?.hasDates !== false && result.columns.some(({ type }) => type === 'text')) {
    // Every cell as it is, twice: a date is the cell that is text in one and a number in the other.
    const cells = (dates) => readByExtension(io, bytes, 'xlsx', { ...options, xlsx: { ...options.xlsx, colTypes: 'list', dates } }).result.data;
    result = mixedExcelDates(result, cells('iso'), cells('number'), layout);
  }
  return tidyExcelDates(result);
}

// The reader's warning of a date in a column of numbers, which is read as its serial number (45297).
const DATE_AS_NUMBER = /^Expecting numeric in ([A-Z]+[0-9]+) .*got a date$/;
/** The cells of dates in columns of numbers, and the other warnings. */
export function datesAmongNumbers(warnings = []) {
  const cells = warnings.map((warning) => DATE_AS_NUMBER.exec(warning)?.[1]).filter(Boolean);
  return { cells, others: warnings.filter((warning) => !DATE_AS_NUMBER.test(warning)) };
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

/** `locale`: the language of the screen, for text files that do not say their encoding. */
export async function readDataFile(file, options = {}, { locale } = {}) {
  if (!file) throw new Error('Choose a file to import.');
  let extension = extensionOf(file.name);
  // JSON and YAML are read here, without the readers.
  const isYaml = ['yaml', 'yml'].includes(extension);
  const io = isYaml || extension === 'json' ? null : await loadIo();
  const bytes = await file.arrayBuffer();
  const asked = options;
  ({ extension, options } = readAsSeparated(bytes, extension, options));
  const availableSheets = extension === 'xlsx' ? io.excelSheets(bytes) : null;
  let readOptions = extension === 'xlsx' && options.xlsx?.sheet === undefined && availableSheets?.length ? { ...options, xlsx: { ...options.xlsx, sheet: availableSheets[0] } } : options;
  const { result: read, format, kind } = isYaml ? await readYamlBytes(bytes) : readByExtension(io, bytes, extension, readOptions);
  const withEncoding = (encoding) => ({ ...readOptions, delimited: { ...readOptions.delimited, encoding } });
  const meant = kind === 'table'
    ? readInLanguage(bytes, read, { asked: asked.delimited?.encoding, locale, read: (encoding) => readByExtension(io, bytes, extension, withEncoding(encoding)).result })
    : { result: read };
  const first = meant.result;
  if (meant.encoding) readOptions = withEncoding(meant.encoding);
  const result = kind === 'xlsx' ? await readExcelDates(io, bytes, readOptions, first) : kind === 'table' ? readDelimitedSafely(io, bytes, extension, readOptions, first) : first;
  if (kind === 'table') originalNames(io, bytes, extension, readOptions, result);
  const variables = makeVariables(result, kind, readOptions);
  if (!variables.length) throw new Error('The selected file contains no columns.');
  const imported = buildImportedRows(result, variables, kind, readOptions);
  const rows = imported.rows;
  const { cells: dateCells, others: warnings } = datesAmongNumbers(result.warnings);
  const merged = kind === 'xlsx' ? await mergedCells(bytes, readOptions.xlsx?.sheet ?? availableSheets?.[0]) : [];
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
    warnings: [...warnings, ...imported.warnings],
    // Said in the language of the screen (i18n/data-reshape.js: importNotes); the encoding is offered for choice.
    ...(merged.length ? { mergedCells: { count: merged.length, ranges: merged.slice(0, 5) } } : {}),
    ...(dateCells.length ? { datesAsNumbers: { count: dateCells.length, cells: dateCells.slice(0, 5) } } : {}),
    ...(meant.choose ? { chooseEncoding: true } : {}),
    ...(result.naText ? { naText: { ...result.naText, columns: result.naText.columns.map(({ name, count }) => ({ name: result.columns.find((column) => column.name === name).label || name, count })) } } : {}),
  };
  return {
    id: crypto.randomUUID(),
    name: result.name || file.name.replace(/\.[^.]+$/, ''),
    variables,
    rows,
    revision: 0,
    importMetadata: metadata,
  };
}
