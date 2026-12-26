// The data as a text file (docs/UI_SPECIFICATION.ja.md §77): CSV, TSV, JSON or YAML, and what each of them leaves out.
import { serializeCsv, serializeTsv } from '../data/csv.js';
import { writeYaml } from './yaml.js';
import { buildAnalysisDataset } from './data-definitions.js';
import { isComputed } from './transforms/derived-columns.js';

export const TEXT_FORMATS = ['csv', 'tsv', 'json', 'yaml'];
const TEMPORAL = ['date', 'datetime', 'time'];

/** The rows that the row filter leaves, with their values as they are in the data; null without a filter, or when it cannot be read. */
export function filteredRows(dataset) {
  if (!dataset.rowFilter?.expression?.trim()) return null;
  try {
    const used = new Set(buildAnalysisDataset(dataset).dataset.rows.map((row) => row.__rowId));
    return dataset.rows.filter((row) => used.has(row.__rowId));
  } catch { return null; }
}

/** What is not saved in a file of this format, as the keys of i18n/data-files.js ('lost.*'). Only what these data have. */
export function notSaved(dataset, format, { onlyFiltered = false } = {}) {
  const { variables, rowFilter } = dataset;
  const lost = {
    label: variables.some(({ name, label }) => label && label !== name),
    type: true,
    levels: variables.some(({ levels }) => levels?.length),
    missing: variables.some(({ missingCodes, missingRange }) => missingCodes?.length || missingRange),
    excluded: variables.some(({ excluded }) => excluded),
    computed: variables.some(isComputed),
    filter: !onlyFiltered && Boolean(rowFilter?.expression?.trim()),
    filteredOut: onlyFiltered,
  };
  const kept = ['json', 'yaml'].includes(format) ? ['label', 'type', 'levels', 'missing', 'excluded'] : [];
  return Object.keys(lost).filter((key) => lost[key] && !kept.includes(key));
}

/** The columns with their information, and the rows by column name. */
function describedData({ name, variables, rows }, { includeRowNames = false } = {}) {
  const columns = variables.map(({ name: column, label, type, role, levels, missingCodes, missingRange, excluded, source }) => ({
    name: column,
    label: label ?? column,
    type,
    measurementLevel: role,
    ...(TEMPORAL.includes(source?.type) && { valueType: source.type }),
    ...(levels?.length && { levels }),
    ...(missingCodes?.length && { missingValues: missingCodes }),
    ...(missingRange && { missingRange }),
    ...(excluded && { notUsed: true }),
  }));
  return {
    name,
    columns,
    ...(includeRowNames && { rowNames: rows.map((row) => row.__sourceRowName ?? null) }),
    rows: rows.map((row) => Object.fromEntries(variables.map(({ name: column }) => [column, row[column] ?? null]))),
  };
}
/** JSON has no NaN or Infinity: they are written as text. */
export const serializeJson = (dataset, options) => JSON.stringify(describedData(dataset, options), (_, value) => (typeof value === 'number' && !Number.isFinite(value) ? String(value) : value), 2);
export const serializeYaml = (dataset, options) => writeYaml(describedData(dataset, options));

/** The file: { filename, type, text }, of all rows or with `onlyFiltered` of those the row filter leaves. CSV and TSV begin with a byte order mark, by which Excel knows UTF-8. */
export function textFile(data, format, { onlyFiltered = false, ...options } = {}) {
  const rows = onlyFiltered ? filteredRows(data) : data.rows;
  if (!rows) throw new Error('The row filter cannot be read.');
  const dataset = { ...data, rows };
  if (format === 'json') return { filename: 'rstats-studio-data.json', type: 'application/json', text: serializeJson(dataset, options) };
  if (format === 'yaml') return { filename: 'rstats-studio-data.yaml', type: 'application/yaml', text: serializeYaml(dataset, options) };
  const [serialize, type] = format === 'tsv' ? [serializeTsv, 'text/tab-separated-values'] : [serializeCsv, 'text/csv'];
  return { filename: `rstats-studio-data.${format}`, type, text: '\ufeff' + serialize(dataset, options).join('\r\n') };
}
