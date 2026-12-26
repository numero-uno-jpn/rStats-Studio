// A report as R Markdown (docs/UI_SPECIFICATION.ja.md §82): the R code of each analysis, which R runs when the document is
// made, with the tables of the app to compare them with. The file works alone: it holds the columns the code reads.
import { reportCodeText } from '../i18n/report-code.js';
import { getResultText } from './report-export.js';
import { rText } from './analysis-code.js';

const FENCE = '```';
const csvCell = (value) => {
  if (value === null || value === undefined || Number.isNaN(value)) return '';
  return typeof value === 'number' || typeof value === 'boolean' ? String(value) : `"${String(value).replaceAll('"', '""')}"`;
};
// The day where the user is, not in Greenwich.
function dayOf(time) {
  const day = new Date(time ?? Date.now());
  return [day.getFullYear(), day.getMonth() + 1, day.getDate()].map((part) => String(part).padStart(2, '0')).join('-');
}
// Text that R would read as a number or as TRUE and FALSE ("001", "T") is said to be text.
const LIKE_OTHERS = /^\s*([-+]?[\d.]|(T|F|TRUE|FALSE|True|False|true|false|NA|NaN|Inf)\s*$)/;
function readsData({ rows }, names, text) {
  const asText = names.filter((name) => rows.some((row) => typeof row[name] === 'string' && LIKE_OTHERS.test(row[name])));
  const classes = asText.length ? `, colClasses = c(${asText.map((name) => `${rText(name)} = "character"`).join(', ')})` : '';
  return `data <- read.csv(text = ${rawText(text)}, check.names = FALSE, na.strings = "", blank.lines.skip = FALSE${classes})`;
}
const csvOf = ({ rows }, names) => [names.map(csvCell).join(','), ...rows.map((row) => names.map((name) => csvCell(row[name])).join(','))].join('\n');

/** A text in R as it is written (r"(…)", R 4.0), with as many dashes as keep its end out of the text. */
function rawText(text) {
  let dashes = '---';
  while (text.includes(`)${dashes}"`)) dashes += '-';
  return `r"${dashes}(${text})${dashes}"`;
}
const cell = (text) => String(text).replace(/\s*\n\s*/g, ' ').replace(/[\\|*_`<>[\]$]/g, '\\$&');
// Text of the user stays text: no chunk, no inline code, no heading.
const plain = (text) => String(text).replace(/[`*_$<[\]]/g, '\\$&').replace(/^(\s*)([#>~+-]|\d+[.)])/gm, '$1\\$2');
const tableText = ({ title, header, body, notes, text }) => [
  `**${cell(title)}**`, '',
  `| ${header.map((item) => cell(item) || ' ').join(' | ')} |`,
  `|${header.map((_, index) => (text[index] ? ':--' : '--:')).join('|')}|`,
  ...body.map((row) => `| ${row.map((item) => cell(item) || ' ').join(' | ')} |`),
  ...(notes.length ? ['', ...notes.map((note) => `${cell(note)}  `)] : []),
].join('\n');

/** `dataOf(section)`: the data a section was calculated with, or null when they are no longer kept. */
export function serializeRmd(report, { locale = 'en', dataOf }) {
  const say = reportCodeText(locale);
  const sections = (report.sections ?? []).filter((section) => section.included !== false);
  const packages = [...new Set(sections.flatMap(({ snapshot }) => snapshot?.code?.r?.packages ?? []))].sort();
  let loaded = '';
  const parts = sections.map((section, index) => {
    const { snapshot = {}, comment } = section;
    const code = snapshot.code?.r;
    const lines = report.single ? [] : [`# ${plain(section.title || snapshot.title || snapshot.section)}`, ''];
    if (section.includeComment !== false && comment) lines.push(plain(comment), '');
    if (!code?.any) lines.push(`*${say('noR')}*`, '');
    else {
      if (!code.complete) lines.push(`*${say('someR')}*`, '');
      const data = code.data ? dataOf?.(section) : null;
      const names = snapshot.code.columns;
      // Other rows than those of the run would give other results.
      const usable = data && data.rows.length === snapshot.code.rows && names.every((name) => data.variables.some((variable) => variable.name === name) || data.rows.some((row) => name in row));
      if (code.data && !usable) lines.push(`*${say('noData')}*`, '');
      if (usable) {
        const text = csvOf(data, names);
        if (text !== loaded || index === 0) lines.push(`${FENCE}{r data-${index + 1}, echo=FALSE}`, readsData(data, names, text), FENCE, '');
        // The code changes `data` (the order of categories): the next analysis begins from its own.
        loaded = /^data\$/m.test(code.code) ? '' : text;
      }
      lines.push(`${FENCE}{r analysis-${index + 1}${code.data && !usable ? ', eval=FALSE' : ''}}`, code.code, FENCE, '');
    }
    if (section.includeResult !== false) {
      const tables = snapshot.result?.tables?.[locale] ?? snapshot.result?.tables?.en ?? [];
      lines.push(`${report.single ? '#' : '##'} ${say('appResult')}`, '');
      if (tables.length) lines.push(tables.map(tableText).join('\n\n'), '');
      else lines.push(`${FENCE}{r result-${index + 1}, echo=FALSE, comment=NA}`, `cat(${rawText(getResultText(snapshot, locale))})`, FENCE, '');
    }
    return lines.join('\n');
  });
  const setup = [
    'knitr::opts_chunk$set(message = FALSE, warning = FALSE)',
    ...(packages.length ? [
      `needed <- c(${packages.map(rText).join(', ')})`,
      'missing <- setdiff(needed, rownames(installed.packages()))',
      'if (length(missing)) stop("Install these packages first: install.packages(c(", paste0("\\"", missing, "\\"", collapse = ", "), "))")',
    ] : []),
  ];
  return [
    '---', `title: ${JSON.stringify(report.title || 'Report')}`,
    ...(report.subtitle ? [`subtitle: ${JSON.stringify(report.subtitle)}`] : []), ...(report.author ? [`author: ${JSON.stringify(report.author)}`] : []),
    `date: ${JSON.stringify(dayOf(report.createdAt))}`, 'output:', '  html_document:', `    toc: ${Boolean(report.includeToc)}`, '---', '',
    `${FENCE}{r setup, include=FALSE}`, ...setup, FENCE, '',
    ...(report.introduction ? [plain(report.introduction), ''] : []),
    parts.join('\n'),
  ].join('\n');
}

export function downloadRmd(report, options, name = '') {
  const url = URL.createObjectURL(new Blob([serializeRmd(report, options)], { type: 'text/markdown;charset=utf-8' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${name || (report.title || 'rstats-studio-report').normalize('NFKD').replace(/[^\w-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70) || 'rstats-studio-report'}.Rmd`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
