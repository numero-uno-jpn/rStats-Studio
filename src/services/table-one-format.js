// The text of Table 1 (services/table-one.js): cells, headers and notes for the screen, and the same matrix for
// copying (TSV, Markdown, HTML) and CSV. `label(key, params)` gives the translated words (i18n keys tableOne*).
import { MISSING, OTHER, OVERALL, defaultTableOneOptions, mergeLevelItems, resolveTest } from './table-one.js';

const MARKS = {
  asterisks: (index) => '*'.repeat(index + 1),
  symbols: (index) => ['*', '†', '‡', '§', '‖', '¶'][index] ?? '*'.repeat(index - 4),
  numbers: (index) => String(index + 1),
  letters: (index) => String.fromCharCode(97 + (index % 26)),
};

export function markFor(style, index) {
  return (MARKS[style] ?? MARKS.asterisks)(index);
}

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
    return label(key, { level: Math.round(options.confidenceLevel * 100) }) + (target.showRange ? ' ' + label('tableOneSummaryRange') : '');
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
  function pText(row, model) {
    if (!row.result) return '';
    const index = model.tests.indexOf(row.test);
    return pValue(row.result.pValue) + (index >= 0 && Number.isFinite(row.result.pValue) ? markFor(options.marks, index) : '');
  }

  const smdText = (row) => (row.smd ? number(row.smd.value, 3) : '');

  function notes(model) {
    return model.tests.map((test, index) => `${markFor(options.marks, index)} ${label('tableOneTest.' + test)}`);
  }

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
    return { header, body, notes: notes(model), showP, showSmd };
  }

  return { number, pValue, percent, continuous, count, summaryName, columnLabel, rowLabel, cellText, pText, smdText, notes, matrix };
}

const escapeHtml = (text) => String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** Text to paste: tab-separated (spreadsheets), Markdown or HTML. */
export function tableOneClipboard({ header, body, notes }, kind) {
  if (kind === 'markdown') {
    const line = (cells) => '| ' + cells.map((cell) => String(cell).replace(/\|/g, '\\|')).join(' | ') + ' |';
    return [line(header), line(header.map(() => '---')), ...body.map(line), '', ...notes].join('\n');
  }
  if (kind === 'html') {
    const tr = (cells, tag) => '<tr>' + cells.map((cell) => `<${tag}>${escapeHtml(cell)}</${tag}>`).join('') + '</tr>';
    return `<table><thead>${tr(header, 'th')}</thead><tbody>${body.map((row) => tr(row, 'td')).join('')}</tbody></table>` + (notes.length ? `<p>${notes.map(escapeHtml).join('<br>')}</p>` : '');
  }
  return [header, ...body, ...notes.map((note) => [note])].map((cells) => cells.join('\t')).join('\n');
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
  const columns = !grouped ? [overall]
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
      rows.push({ kind: 'continuous', column: target.column, label: `${name}, ${format.summaryName(target)}`, pattern: format.summaryName(target), test });
      continue;
    }
    const levels = mergeLevelItems(target.levels, variable, valuesOf(variable)).filter((item) => item.enabled).map((item) => item.value);
    const levelCount = levels.length === 1 ? 2 : levels.length;
    const test = showP ? resolveTest(target, { groupCount: groupLevels.length, groupOrdered: settings.grouping.ordered, levelCount, options }) : null;
    const pattern = format.summaryName(target);
    rows.push({ kind: 'categorical', column: target.column, label: `${name}, ${pattern}`, test: testOf(target.column, test) });
    for (const level of levels) rows.push({ kind: 'level', column: target.column, label: '  ' + level, pattern });
    // As in the table, the "Missing" row only when the variable has missing values.
    const blank = (value) => value === null || value === undefined || value === '' || (typeof value === 'number' && Number.isNaN(value));
    if (target.showMissing && valuesOf(variable).some(blank)) rows.push({ kind: 'level', column: target.column, label: '  ' + label('tableOneMissing'), pattern });
  }
  return { columns, rows, showP, testName: (test) => (test ? label('tableOneTest.' + test) : '') };
}
