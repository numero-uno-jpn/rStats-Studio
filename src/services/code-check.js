// "Check the code" of a result (components/CodeDialog.vue, docs/UI_SPECIFICATION.ja.md §82.2): the calculation in JavaScript
// and in R, to be copied. The R code has the values of the app beside each calculation, and small data in it, so that it runs
// as it is pasted. The data are those the result was calculated with, not those of the moment.
import { DATA_FILE, dataKeySteps } from './analysis-code.js';
import { buildAnalysisDataset } from './data-definitions.js';
import { READS_DATA, rKey, rValue } from './r-code.js';

const MOST_CELLS = 1500; // written into the code
const WIDTH = 100;
const STEP = 20000; // rows of a column written before the screen may move
// The file of larger data has each column once, as a list: less than half of the size of one with rows, and R reads it faster.
// Its name is not that of the exported data (services/text-export.js), which have rows.
const FILE = 'rstats-studio-code-data.json';
const READS_IN_JS = /^const data = JSON\.parse\(.*\)\.rows;$/m;
const FILE_IN_JS = `const { columns: saved } = JSON.parse(readFileSync('${FILE}', 'utf8'));
const data = Object.values(saved)[0].map((_, i) => Object.fromEntries(Object.entries(saved).map(([name, values]) => [name, values[i]])));`;
// Not in the folder R works in: R asks for the file.
const FILE_IN_R = `file <- "${FILE}"
if (!file.exists(file)) file <- file.choose() # choose the saved file
data <- data.frame(jsonlite::fromJSON(file)$columns, check.names = FALSE) # install.packages("jsonlite")`;

const LONG = 500; // characters of a text on one line: a character is written with up to six bytes
/** A long text in pieces, each on a line of its own. */
function pieces(value) {
  if (typeof value !== 'string' || value.length <= LONG) return rValue(value);
  const letters = Array.from(value);
  const parts = Array.from({ length: Math.ceil(letters.length / LONG) }, (_, i) => rValue(letters.slice(i * LONG, (i + 1) * LONG).join('')));
  return `paste0(\n      ${parts.join(',\n      ')})`;
}
/** c(...) over several lines: R takes no line of more than 4095 bytes at its prompt. */
function wrapped(values) {
  const lines = [''];
  values.forEach((value, i) => {
    const text = `${pieces(value)}${i < values.length - 1 ? ',' : ''}`;
    if (lines.at(-1) && lines.at(-1).length + text.length > WIDTH) lines.push('');
    lines[lines.length - 1] += `${lines.at(-1) ? ' ' : ''}${text}`;
  });
  return lines.length === 1 ? `c(${lines[0]})` : `c(\n${lines.map((line) => `    ${line}`).join('\n')}\n  )`;
}
const dataInR = (rows, columns) => `data <- data.frame(\n${[...columns.map((name) => `  ${rKey(name)} = ${wrapped(rows.map((row) => row[name]))}`), '  check.names = FALSE'].join(',\n')}\n)`;

const pause = () => new Promise((resolve) => { setTimeout(resolve); });
class Stopped extends Error {}

/** The rows as they were calculated; null when the record does not have them. `go`: waits for the screen, or stops. */
async function rowsOf(record, { columns, key }, go) {
  try {
    const { dataset } = buildAnalysisDataset(record.inputSnapshot.dataset);
    const steps = dataKeySteps(dataset, columns);
    for (;;) {
      const { done, value } = steps.next();
      if (done) return value === key ? dataset.rows : null;
      await go();
    }
  } catch (error) {
    if (error instanceof Stopped) throw error;
    return null;
  }
}

/** The text of the file in parts, for a Blob. */
async function fileParts(rows, columns, go) {
  const parts = ['{"columns":{'];
  for (const [at, name] of columns.entries()) {
    parts.push(`${at ? ',' : ''}${JSON.stringify(name)}:[`);
    for (let from = 0; from < rows.length; from += STEP) {
      if (from) await go();
      const values = JSON.stringify(rows.slice(from, from + STEP).map((row) => row[name] ?? null));
      parts.push(`${from ? ',' : ''}${values.slice(1, -1)}`);
    }
    parts.push(']');
  }
  return [...parts, '}}'];
}

/**
 * { js, r, rWithData, reasons, file, old, data } of a record, or null when it has no code. `r`: null when no calculation has
 * R code; `reasons`: { key: how many calculations have no R code }; `old`: made before the values of the app were written.
 * `data`: 'few' or 'many' when the code reads data, which `withData` then adds; null otherwise.
 */
export function codeToCheck(record) {
  const code = record?.result?.code;
  if (!code?.js) return null;
  const none = { rWithData: null, file: null, data: null };
  const { check } = code;
  if (!check) return { ...none, js: code.js, r: code.r?.code ?? null, reasons: {}, old: true };
  const saved = record.inputSnapshot?.dataset;
  const reads = code.js.includes(`${DATA_FILE}.json`) || READS_DATA.test(check.r ?? '');
  const made = { ...none, js: code.js, r: check.r, reasons: check.reasons, old: false };
  if (!reads || !check.columns.length || !saved) return made;
  return {
    ...made,
    js: code.js.replace(READS_IN_JS, () => FILE_IN_JS),
    r: check.r && check.r.replace(READS_DATA, () => FILE_IN_R),
    data: saved.rows.length * check.columns.length <= MOST_CELLS ? 'few' : 'many',
  };
}

/**
 * The same with the data: `rWithData`, the R code with small data in it, or null; `file`: { filename, parts } of the data that
 * the code reads. Large data are looked through in steps, between which the screen can move; null once `stopped()`.
 * Where the record no longer has the data of the calculation, neither is given.
 */
export async function withData(record, made, { stopped = () => false } = {}) {
  if (!made?.data) return made;
  const { js, check } = record.result.code;
  const go = async () => { await pause(); if (stopped()) throw new Stopped(); };
  try {
    const rows = await rowsOf(record, check, go);
    if (!rows) return { ...made, js, r: check.r, data: null };
    const small = rows.length * check.columns.length <= MOST_CELLS && READS_DATA.test(check.r ?? '');
    return {
      ...made,
      rWithData: small ? check.r.replace(READS_DATA, () => dataInR(rows, check.columns)) : null,
      file: { filename: FILE, parts: await fileParts(rows, check.columns, go) },
    };
  } catch (error) {
    if (error instanceof Stopped) return null;
    throw error;
  }
}
