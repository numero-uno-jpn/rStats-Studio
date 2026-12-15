function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

function getResultText(snapshot, locale) {
  const result = snapshot?.result;
  if (!result) return 'No saved result is available for this block.';
  const formatted = result.formattedByLocale;
  if (typeof formatted === 'string') return formatted;
  if (formatted && typeof formatted === 'object') {
    const localized = formatted[locale] || formatted.en || Object.values(formatted).find((value) => typeof value === 'string');
    if (localized) return localized;
  }
  if (typeof result.formatted === 'string') return result.formatted;
  if (typeof result.text === 'string') return result.text;
  return JSON.stringify(result.summary ?? result, null, 2);
}

function renderSection(section, locale, index) {
  const snapshot = section.snapshot || {};
  const result = section.includeResult
    ? '<h3>Result</h3><pre class="result">' + escapeHtml(getResultText(snapshot, locale)) + '</pre>'
    : '';
  const comment = section.includeComment && section.comment
    ? '<h3>Commentary</h3><p class="comment">' + escapeHtml(section.comment) + '</p>'
    : '';
  const options = section.includeOptions && snapshot.options
    ? '<h3>Analysis settings</h3><pre>' + escapeHtml(JSON.stringify(snapshot.options, null, 2)) + '</pre>'
    : '';
  const provenance = section.includeProvenance
    ? '<h3>Reproducibility information</h3><dl>'
      + '<dt>Source block</dt><dd>' + escapeHtml(section.sourceBlockId) + '</dd>'
      + '<dt>Dataset revision</dt><dd>' + escapeHtml(section.sourceDatasetRevision ?? '—') + '</dd>'
      + '<dt>Engine</dt><dd>' + escapeHtml(snapshot.engineName || 'rStats.js') + ' ' + escapeHtml(snapshot.engineVersion || '—') + '</dd>'
      + '<dt>Run timestamp</dt><dd>' + escapeHtml(snapshot.runAt || snapshot.updatedAt || snapshot.createdAt || '—') + '</dd>'
      + '</dl>'
    : '';
  const plotNote = snapshot.result?.plotData
    ? '<p class="plot-note">Plot data is preserved in the report snapshot and remains available in the project Notebook; this HTML export currently includes the saved text/table output only.</p>'
    : '';
  return '<section class="report-section"><h2>' + (index + 1) + '. ' + escapeHtml(section.title || snapshot.title || snapshot.section || 'Analysis') + '</h2>'
    + '<p class="source">Source Notebook block: ' + escapeHtml(section.sourceBlockId) + '</p>'
    + result + comment + options + provenance + plotNote + '</section>';
}

export function serializeReportHtml(report, locale = 'en') {
  const sections = (report.sections || []).filter((section) => section.included !== false);
  const contents = sections.map((section, index) => renderSection(section, locale, index)).join('\n');
  const toc = report.includeToc
    ? '<nav class="toc"><h2>Contents</h2><ol>' + sections.map((section) => '<li>' + escapeHtml(section.title || section.snapshot?.title || section.snapshot?.section || 'Analysis') + '</li>').join('') + '</ol></nav>'
    : '';
  const dataset = report.includeDatasetSummary
    ? '<section class="dataset-summary"><h2>Dataset</h2><dl>'
      + '<dt>Name</dt><dd>' + escapeHtml(report.dataset?.name || '—') + '</dd>'
      + '<dt>Revision</dt><dd>' + escapeHtml(report.dataset?.revision ?? '—') + '</dd>'
      + '<dt>Rows</dt><dd>' + escapeHtml(report.dataset?.rows ?? '—') + '</dd>'
      + '<dt>Variables</dt><dd>' + escapeHtml(report.dataset?.variables ?? '—') + '</dd>'
      + '</dl></section>'
    : '';
  const author = report.author ? '<p class="author">' + escapeHtml(report.author) + '</p>' : '';
  const subtitle = report.subtitle ? '<p class="subtitle">' + escapeHtml(report.subtitle) + '</p>' : '';
  const introduction = report.introduction ? '<section class="introduction"><h2>Introduction</h2><p>' + escapeHtml(report.introduction) + '</p></section>' : '';
  return '<!doctype html><html lang="' + escapeHtml(locale) + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'
    + escapeHtml(report.title || 'Research report') + '</title><style>'
    + 'body{font:15px/1.6 system-ui,sans-serif;color:#182635;max-width:900px;margin:40px auto;padding:0 28px}h1{font-size:30px;line-height:1.2;margin:0 0 8px}h2{font-size:21px;margin:28px 0 10px;border-bottom:1px solid #d8e0e8;padding-bottom:6px}h3{font-size:14px;margin:18px 0 6px}p{white-space:pre-wrap}.subtitle{font-size:18px;color:#526477}.author,.source,.plot-note{font-size:12px;color:#64748b}pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#f5f7fa;border:1px solid #dce3ea;border-radius:6px;padding:12px;font:12px/1.55 ui-monospace,monospace}dl{display:grid;grid-template-columns:160px 1fr;gap:4px 12px;font-size:12px}dt{font-weight:700;color:#526477}dd{margin:0;overflow-wrap:anywhere}.report-section{break-inside:avoid-page;margin:30px 0}.report-section+.report-section{break-before:page}.toc{break-after:page}.result{max-height:none}.comment{border-left:3px solid #8ba8c3;padding-left:12px}.print-hint{font-size:11px;color:#64748b;margin-top:40px}@media print{body{max-width:none;margin:0;padding:0 12mm}a{color:inherit;text-decoration:none}.report-section{break-inside:avoid-page}.report-section+.report-section{break-before:page}}'
    + '</style></head><body><header><h1>' + escapeHtml(report.title || 'Research report') + '</h1>' + subtitle + author
    + '<p class="source">Created: ' + escapeHtml(report.createdAt || '—') + ' · Locale: ' + escapeHtml(locale) + '</p></header>'
    + dataset + introduction + toc + contents
    + '<p class="print-hint">To create a PDF, open the browser print dialog and choose “Save as PDF”.</p></body></html>';
}

export function downloadReportHtml(report, locale = 'en') {
  const html = serializeReportHtml(report, locale);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const filename = (report.title || 'rstats-studio-report').normalize('NFKD')
    .replace(/[^\w-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70) || 'rstats-studio-report';
  anchor.href = url;
  anchor.download = filename + '.html';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
