const VERSION = '1.44.0';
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

function readByExtension(io, bytes, extension, options = {}) {
  switch (extension) {
    case 'csv': return { result: io.readCsv(bytes, options.delimited), format: 'CSV', kind: 'table' };
    case 'csv2': return { result: io.readCsv2(bytes, options.delimited), format: 'CSV (decimal comma)', kind: 'table' };
    case 'tsv': case 'tab': return { result: io.readDelim(bytes, options.delimited), format: 'TSV', kind: 'table' };
    case 'txt': return { result: io.readTable(bytes, options.delimited), format: 'Text table', kind: 'table' };
    case 'xlsx': return { result: io.readXlsx(bytes, { dates: 'iso', ...options.xlsx }), format: 'Excel workbook', kind: 'xlsx' };
    case 'sas7bdat': return { result: io.readSas(bytes, { dates: 'iso', ...options.statistical }), format: 'SAS data', kind: 'haven' };
    case 'xpt': return { result: io.readXpt(bytes, { dates: 'iso', ...options.statistical }), format: 'SAS transport', kind: 'haven' };
    case 'sav': case 'zsav': return { result: io.readSav(bytes, { dates: 'iso', ...options.statistical }), format: 'SPSS data', kind: 'haven' };
    case 'por': return { result: io.readPor(bytes, { dates: 'iso', ...options.statistical }), format: 'SPSS portable', kind: 'haven' };
    case 'dta': return { result: io.readDta(bytes, { dates: 'iso', ...options.statistical }), format: 'Stata data', kind: 'haven' };
    default: throw new Error('Unsupported file type: .' + extension + '. Supported: CSV, CSV2, TSV, TXT, XLSX, SAS7BDAT, XPT, SAV, ZSAV, POR, DTA.');
  }
}

function makeVariables(parsed, kind) {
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
      const numeric = meta.type === 'numeric';
      const labelled = Boolean(meta.valueLabels?.length);
      return {
        id: crypto.randomUUID(),
        name: uniqueName(meta.name, index),
        sourceName: meta.name,
        label: meta.label || meta.name,
        type: numeric ? (values.some((v) => v !== null && !Number.isInteger(v)) ? 'number' : 'integer') : 'text',
        role: numeric && !labelled ? 'continuous' : 'nominal',
        source: { ...meta },
      };
    });
  }
  return parsed.columns.map((meta, index) => {
    const values = parsed.data[meta.name] || [];
    const type = meta.type === 'numeric' || meta.type === 'integer' ? (values.some((v) => v !== null && !Number.isInteger(v)) ? 'number' : 'integer') : 'text';
    return {
      id: crypto.randomUUID(),
      name: uniqueName(meta.name, index),
      sourceName: meta.name,
      label: meta.name,
      type,
      role: type === 'text' ? 'nominal' : 'continuous',
      source: { ...meta },
    };
  });
}

function normalizeCell(value, variable) {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE';
  if (['number', 'integer'].includes(variable.type) && typeof value === 'number' && Number.isFinite(value)) return value;
  return String(value);
}

export async function readDataFile(file, options = {}) {
  if (!file) throw new Error('Choose a file to import.');
  const extension = extensionOf(file.name);
  const io = await loadIo();
  const bytes = await file.arrayBuffer();
  const availableSheets = extension === 'xlsx' ? io.excelSheets(bytes) : null;
  const readOptions = extension === 'xlsx' && options.xlsx?.sheet === undefined && availableSheets?.length ? { ...options, xlsx: { ...options.xlsx, sheet: availableSheets[0] } } : options;
  const { result, format, kind } = readByExtension(io, bytes, extension, readOptions);
  const variables = makeVariables(result, kind);
  if (!variables.length) throw new Error('The selected file contains no columns.');
  const rowCount = result.nrow ?? 0;
  const rows = Array.from({ length: rowCount }, (_, index) => {
    const row = { __rowId: crypto.randomUUID() };
    variables.forEach((variable) => {
      const column = result.data[variable.sourceName ?? variable.name] || [];
      row[variable.name] = normalizeCell(column[index], variable);
    });
    return row;
  });
  const metadata = {
    sourceFile: file.name,
    sourceFormat: format,
    importedAt: new Date().toISOString(),
    encoding: result.encoding ?? null,
    sheet: result.sheet ?? null,
    availableSheets,
    rowNames: result.rowNames ?? null,
    factorLevels: result.levels ?? null,
    fileLabel: result.label ?? null,
    warnings: [...(result.warnings || [])],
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
