// The text of Table 1 (services/table-one.js): cells, headers and notes for the screen, and the same matrix for
// copying (TSV, Markdown, HTML) and CSV. `label(key, params)` gives the translated words (i18n keys tableOne*).
import { percent as levelText } from '../analyses/table-shared.js';
import { MISSING, OTHER, OVERALL, continuousColumnsOf, correlationMethodOf, defaultTableOneOptions, mergeLevelItems, resolveTest } from './table-one.js';

export const NAME_COLUMN = '__name__';
export const P_COLUMN = '__p__';
export const SMD_COLUMN = '__smd__';

// The marks of the tests, in the orders that journals ask for (looked up 2026-12-22). The names are the same in every
// language. ICMJE: the Uniform Requirements of 1997 (today's Recommendations leave the choice to the journal); Lancet: its
// guidance for meta-analyses; CDC: Emerging Infectious Diseases; letters: the AMA Manual of Style and Springer.
const symbols = (order) => (index) => order[index % order.length].repeat(Math.floor(index / order.length) + 1);
export const MARK_PRESETS = [
  { id: 'asterisks', name: '*, **, ***, …', mark: (index) => '*'.repeat(index + 1) },
  { id: 'letters', name: 'a, b, c, … (AMA / JAMA, Springer)', raised: true, mark: (index) => String.fromCharCode(97 + (index % 26)) },
  { id: 'symbols', name: '*, †, ‡, §, ‖, ¶, **, … (ICMJE 1997)', mark: symbols(['*', '†', '‡', '§', '‖', '¶']) },
  { id: 'lancet', name: '*, †, ‡, §, ¶, ‖, **, … (Lancet)', mark: symbols(['*', '†', '‡', '§', '¶', '‖']) },
  { id: 'cdc', name: '*, †, ‡, §, ¶, #, **, … (CDC EID)', mark: symbols(['*', '†', '‡', '§', '¶', '#']) },
  { id: 'numbers', name: '1, 2, 3, …', raised: true, mark: (index) => String(index + 1) },
];
const presetOf = (style) => MARK_PRESETS.find((preset) => preset.id === style) ?? MARK_PRESETS[0];

export function markFor(style, index) {
  return presetOf(style).mark(index);
}

/** Letters and numbers are set as superscripts: "0.2581" would be read as another p-value. */
export const isRaised = (style) => Boolean(presetOf(style).raised);

// The same in plain text (spreadsheets, CSV, Markdown); Unicode has no superscript q, which no table reaches.
const SUPERSCRIPTS = Object.fromEntries([...'0123456789abcdefghijklmnoprstuvwxyz'].map((c, at) => [c, [...'⁰¹²³⁴⁵⁶⁷⁸⁹ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖʳˢᵗᵘᵛʷˣʸᶻ'][at]]));
const raise = (text) => [...text].map((c) => SUPERSCRIPTS[c] ?? c).join('');

export function createTableOneFormatter({ locale = 'en', label, options }) {
  const cache = new Map();
  const fixed = (decimals) => {
    if (!cache.has(decimals)) cache.set(decimals, new Intl.NumberFormat(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals }));
    return cache.get(decimals);
  };
  const dash = '—';
  const number = (value, decimals) => (Number.isFinite(value) ? fixed(decimals).format(value) : dash);
  // Decimals for a summary: `digits` significant digits of its central value (at least 0, at most 6 decimals).
  const decimalsFor = (value) => {
    if (!Number.isFinite(value) || value === 0) return Math.max(0, options.digits - 1);
    return Math.min(6, Math.max(0, options.digits - 1 - Math.floor(Math.log10(Math.abs(value)))));
  };
  const pValue = (p) => {
    if (!Number.isFinite(p)) return dash;
    const floor = 10 ** -options.pDigits;
    return p < floor ? '< ' + fixed(options.pDigits).format(floor) : fixed(options.pDigits).format(p);
  };
  const percent = (n, denominator) => (denominator > 0 ? fixed(options.percentDigits).format((100 * n) / denominator) + '%' : '');

  function continuous(cell, target) {
    if (!cell || !cell.n) return dash;
    if (target.summary === 'median') {
      const d = decimalsFor(cell.median);
      let text = number(cell.median, d);
      if (target.dispersion === 'iqr') text += ` [${number(cell.q1, d)}, ${number(cell.q3, d)}]`;
      if (target.showRange) text += ` (${number(cell.min, d)}–${number(cell.max, d)})`;
      return text;
    }
    const d = decimalsFor(cell.mean);
    let text = number(cell.mean, d);
    if (target.dispersion === 'sd') text += ` (${number(cell.sd, d)})`;
    else if (target.dispersion === 'sem') text += ` (${number(cell.sem, d)})`;
    else if (target.dispersion === 'ci') text += ` [${number(cell.ci?.[0], d)}, ${number(cell.ci?.[1], d)}]`;
    if (target.showRange) text += ` (${number(cell.min, d)}–${number(cell.max, d)})`;
    return text;
  }

  function count(cell) {
    if (!cell) return dash;
    if (options.categoryFormat === 'percent-n-total') return cell.n ? `${percent(cell.n, cell.denominator)} (${cell.n}/${cell.denominator})` : `(0/${cell.denominator})`;
    return cell.n ? `${cell.n} (${percent(cell.n, cell.denominator)})` : '0';
  }

  /** The summary words after a row's name: "mean (SD)", "median [Q1, Q3]", "n (%)". */
  function summaryName(target) {
    if (target.type === 'categorical') return label(options.categoryFormat === 'percent-n-total' ? 'tableOneSummaryPercentN' : 'tableOneSummaryNPercent');
    if (target.summary === 'median') return label(target.dispersion === 'iqr' ? 'tableOneSummaryMedianIqr' : 'tableOneSummaryMedian') + (target.showRange ? ' ' + label('tableOneSummaryRange') : '');
    const key = { sd: 'tableOneSummaryMeanSd', sem: 'tableOneSummaryMeanSem', ci: 'tableOneSummaryMeanCi', none: 'tableOneSummaryMean' }[target.dispersion] ?? 'tableOneSummaryMean';
    return label(key, { level: levelText(options.confidenceLevel, locale) }) + (target.showRange ? ' ' + label('tableOneSummaryRange') : '');
  }

  function columnLabel(column, model) {
    if (column.key === OVERALL) return label('tableOneOverall');
    if (column.key === OTHER) return label('tableOneOther');
    if (column.key === MISSING) return label('tableOneMissing');
    if (column.continuousColumn) return column.variable.label || column.variable.name;
    return column.label ?? column.key;
  }

  function rowLabel(row) {
    if (row.kind === 'n') return 'N';
    if (row.kind === 'continuous-n') return '  N';
    if (row.kind === 'level') return '  ' + (row.missing ? label('tableOneMissing') : row.other ? label('tableOneOther') : row.label);
    if (row.kind === 'notice') return `${row.label}: ${label('tableOneTooManyLevels', { count: row.count })}`;
    return `${row.label}, ${summaryName(row.target)}`;
  }

  function cellText(row, column) {
    const cell = row.cells?.[column.key];
    if (row.kind === 'n') {
      return cell ? String(cell.n) : '';
    }
    if (row.kind === 'continuous-n') return cell ? (cell.missing ? `${cell.n} (${label('tableOneMissing')} ${cell.missing})` : String(cell.n)) : '';
    if (row.kind === 'continuous') {
      if (column.continuousColumn) return cell && Number.isFinite(cell.correlation) ? fixed(2).format(cell.correlation) : dash;
      return continuous(cell, row.target);
    }
    if (row.kind === 'level') {
      if (column.continuousColumn) return continuous(cell, { summary: 'mean', dispersion: 'sd' });
      return count(cell);
    }
    return '';
  }

  /** The p-value cell with the mark of its test (the marks follow the order of model.tests). */
  function pParts(row, model) {
    if (!row.result) return { value: '', mark: '' };
    const index = model.tests.indexOf(row.test);
    return { value: pValue(row.result.pValue), mark: index >= 0 && Number.isFinite(row.result.pValue) ? markFor(options.marks, index) : '' };
  }
  const raised = isRaised(options.marks);
  const plainMark = (mark) => (raised ? raise(mark) : mark);
  function pText(row, model) {
    const { value, mark } = pParts(row, model);
    return value + plainMark(mark);
  }

  const smdText = (row) => (row.smd ? number(row.smd.value, 3) : '');

  // The tests by mark; with several p-values also, without a mark, that they are not adjusted for each other.
  const severalP = (model) => model.rows.filter((row) => Number.isFinite(row.result?.pValue)).length > 1;
  /** Which correlation the numbers are: nothing else in the table says it. */
  function correlationNote(model) {
    const methods = new Set(model.rows.filter((row) => row.kind === 'continuous').flatMap((row) => Object.values(row.cells ?? {})).filter((cell) => Number.isFinite(cell?.correlation)).map((cell) => cell.method));
    if (!methods.size) return [];
    // In the same columns, the rows of the levels have means and SDs (cellText).
    const levels = model.rows.some((row) => row.kind === 'level') ? 'Levels' : '';
    return [methods.size > 1 ? label('tableOneNoteCorrelations' + levels) : label('tableOneNoteCorrelation' + levels, { method: methods.has('spearman') ? 'Spearman' : 'Pearson' })];
  }
  /** How the numbers were calculated, for the screen: the keys of the texts, only of what the table shows. */
  const methodNotes = (model, { showP, showSmd }) => [
    ...(model.rows.some((row) => row.kind === 'continuous' && row.target.summary === 'median' && row.target.dispersion === 'iqr') ? ['tableOneNoteQuartiles'] : []),
    ...(showSmd ? ['tableOneNoteSmd'] : []),
    ...(showP ? ['tableOneNoteNoGroup'] : []),
  ];
  const noteParts = (model) => [
    ...model.tests.map((test, index) => ({ mark: markFor(options.marks, index), text: label('tableOneTest.' + test) })),
    ...(severalP(model) ? [{ mark: '', text: label('tableOneUnadjusted') }] : []),
    ...correlationNote(model).map((text) => ({ mark: '', text })),
  ];
  const notes = (model) => noteParts(model).map(({ mark, text }) => `${plainMark(mark)} ${text}`.trim());

  /** The table as rows of text: the header first, then a row per model row, then the notes in the first column. */
  function matrix(model) {
    const showP = model.grouped && options.showPValue && model.rows.some((row) => row.result);
    const showSmd = model.grouped && options.showSMD && model.rows.some((row) => row.smd);
    const header = ['', ...model.columns.map((column) => columnLabel(column, model)), ...(showP ? [label('tableOnePValue')] : []), ...(showSmd ? ['SMD'] : [])];
    const body = model.rows.map((row) => [
      rowLabel(row),
      ...model.columns.map((column) => cellText(row, column)),
      ...(showP ? [pText(row, model)] : []),
      ...(showSmd ? [smdText(row)] : []),
    ]);
    // For HTML, where the marks are real superscripts: the p cells ({ value, mark }) by row, their column, and the notes.
    const marked = { raised, column: model.columns.length + 1, cells: showP ? model.rows.map((row) => pParts(row, model)) : [], notes: noteParts(model) };
    // The columns by name (their kept widths, components/TableOneBuilder.vue), and the rows whose name is bold.
    const columnKeys = [NAME_COLUMN, ...model.columns.map((column) => column.key), ...(showP ? [P_COLUMN] : []), ...(showSmd ? [SMD_COLUMN] : [])];
    const strong = model.rows.map((row) => ['n', 'continuous', 'categorical'].includes(row.kind));
    return { header, body, notes: notes(model), marked, methodNotes: methodNotes(model, { showP, showSmd }), columnKeys, strong, showP, showSmd };
  }

  return { number, pValue, percent, continuous, count, summaryName, columnLabel, rowLabel, cellText, pParts, pText, smdText, notes, matrix };
}

const escapeHtml = (text) => String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// A name with a tab or a line break would push the values after it into other cells.
const oneLine = (cell) => String(cell).replace(/\s*[\t\r\n]+\s*/g, ' ');

/** The table as text: tab-separated (spreadsheets), CSV, Markdown or HTML. */
export function tableOneClipboard({ header, body, notes, marked }, kind) {
  if (kind === 'csv') {
    const quote = (text) => (/[",\r\n]/.test(text) || text !== text.trim() ? '"' + text.replaceAll('"', '""') + '"' : text);
    return [header, ...body, ...notes.map((note) => [note])].map((cells) => cells.map((cell) => quote(String(cell))).join(',')).join('\r\n');
  }
  if (kind === 'markdown') {
    // Backslashes before a bar would take the one that keeps it from ending the cell.
    const line = (cells) => '| ' + cells.map((cell) => oneLine(cell).replace(/\\*\|/g, (bar) => bar.slice(0, -1).repeat(2) + '\\|')).join(' | ') + ' |';
    return [line(header), line(header.map(() => '---')), ...body.map(line), '', ...notes].join('\n');
  }
  if (kind === 'html') {
    const cellHtml = (cells, tag) => '<tr>' + cells.map((html) => `<${tag}>${html}</${tag}>`).join('') + '</tr>';
    const sup = (mark) => (marked?.raised && mark ? `<sup>${escapeHtml(mark)}</sup>` : escapeHtml(mark));
    const bodyRow = (row, at) => cellHtml(row.map((cell, i) => {
      const parts = i === marked?.column ? marked.cells[at] : null;
      return parts ? escapeHtml(parts.value) + sup(parts.mark) : escapeHtml(cell);
    }), 'td');
    const noteLines = marked ? marked.notes.map(({ mark, text }) => `${sup(mark)} ${escapeHtml(text)}`.trim()) : notes.map(escapeHtml);
    return `<table><thead>${cellHtml(header.map(escapeHtml), 'th')}</thead><tbody>${body.map(bodyRow).join('')}</tbody></table>` + (noteLines.length ? `<p>${noteLines.join('<br>')}</p>` : '');
  }
  return [header, ...body, ...notes.map((note) => [note])].map((cells) => cells.map(oneLine).join('\t')).join('\n');
}

/** The table as a text file: { text, type, extension }. A byte order mark lets spreadsheets read the letters rightly. */
export function tableOneFile(matrix, kind, { title = 'Table 1', lang = 'en' } = {}) {
  const text = tableOneClipboard(matrix, kind);
  if (kind === 'csv') return { text: '\ufeff' + text, type: 'text/csv', extension: 'csv' };
  if (kind === 'tsv') return { text: '\ufeff' + text, type: 'text/tab-separated-values', extension: 'tsv' };
  if (kind === 'markdown') return { text: text + '\n', type: 'text/markdown', extension: 'md' };
  const style = 'body{font-family:sans-serif;margin:24px}table{border-collapse:collapse;border-block:2px solid}th,td{padding:6px 10px;text-align:right}th:first-child,td:first-child{text-align:left;white-space:pre-wrap}thead th{border-bottom:1px solid}';
  const page = `<!DOCTYPE html>\n<html lang="${escapeHtml(lang)}"><head><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>${style}</style></head><body>\n${text}\n</body></html>\n`;
  return { text: page, type: 'text/html', extension: 'html' };
}

/**
 * The form of the table without numbers, for the wizard (the person chooses from the data's nature, not from the
 * results): the columns, and for each row its name, the pattern of its cells ("mean (SD)", "n (%)") and its test.
 * Rows and columns carry the variable or group they belong to, for highlighting the current step. `testOf(column, test)`
 * may replace a test by the one the data lead to (usedTest).
 */
export function tableOneSkeleton(dataset, settings, label, testOf = (column, test) => test) {
  const options = { ...defaultTableOneOptions(), ...(settings.options || {}) };
  const format = createTableOneFormatter({ label, options });
  const variableOf = (id) => dataset.variables.find((variable) => variable.id === id);
  const valuesOf = (variable) => dataset.rows.map((row) => row[variable.name]);
  const groupVariable = variableOf(settings.grouping?.column);
  const groupLevels = groupVariable ? mergeLevelItems(settings.grouping.levels, groupVariable, valuesOf(groupVariable)).filter((item) => item.enabled).map((item) => item.value) : [];
  const grouped = Boolean(groupVariable);
  const overall = { key: OVERALL, label: label('tableOneOverall') };
  const groupColumns = groupLevels.map((level) => ({ key: level, label: level, group: true }));
  // As in the table: the continuous columns after the whole sample.
  const across = continuousColumnsOf(dataset.variables, settings)
    .map((variable) => ({ key: 'cor:' + variable.id, label: variable.label || variable.name, continuousColumn: true }));
  const columns = !grouped ? [overall, ...across]
    : [...(options.showOverall && options.overallPosition !== 'right' ? [overall] : []), ...groupColumns, ...(options.showOverall && options.overallPosition === 'right' ? [overall] : [])];
  const showP = grouped && options.showPValue;
  const rows = [];
  if (options.showGroupN) rows.push({ kind: 'n', label: 'N', pattern: 'n' });
  for (const target of settings.targets || []) {
    const variable = variableOf(target.column);
    if (!variable) continue;
    const name = variable.label || variable.name;
    if (target.type === 'continuous') {
      const test = showP ? resolveTest(target, { groupCount: groupLevels.length, groupOrdered: settings.grouping.ordered, levelCount: 0, options }) : null;
      rows.push({ kind: 'continuous', column: target.column, label: `${name}, ${format.summaryName(target)}`, pattern: format.summaryName(target), across: correlationMethodOf(target, options) === 'spearman' ? 'ρ (Spearman)' : 'r (Pearson)', test });
      continue;
    }
    const levels = mergeLevelItems(target.levels, variable, valuesOf(variable)).filter((item) => item.enabled).map((item) => item.value);
    const levelCount = levels.length === 1 ? 2 : levels.length;
    const test = showP ? resolveTest(target, { groupCount: groupLevels.length, groupOrdered: settings.grouping.ordered, levelCount, options }) : null;
    const pattern = format.summaryName(target);
    rows.push({ kind: 'categorical', column: target.column, label: `${name}, ${pattern}`, test: testOf(target.column, test) });
    for (const level of levels) rows.push({ kind: 'level', column: target.column, label: '  ' + level, pattern, across: format.summaryName({ type: 'continuous', summary: 'mean', dispersion: 'sd' }) });
    // As in the table, the "Missing" row only when the variable has missing values.
    const blank = (value) => value === null || value === undefined || value === '' || (typeof value === 'number' && Number.isNaN(value));
    if (target.showMissing && valuesOf(variable).some(blank)) rows.push({ kind: 'level', column: target.column, label: '  ' + label('tableOneMissing'), pattern });
  }
  return { columns, rows, showP, testName: (test) => (test ? label('tableOneTest.' + test) : '') };
}
