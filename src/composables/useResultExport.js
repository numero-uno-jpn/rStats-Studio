// What the "Save / copy" menu of a result does (components/ResultExportMenu.vue). The report of one analysis has the
// same content as its section in the report builder (services/report-section.js), figures included.
import { ref } from 'vue';
import { notify } from './useNotifications.js';
import { resultExportText } from '../i18n/result-export.js';
import { canCopyImage, svgToPngBlob, triggerChartDownload } from '../services/chart-export.js';
import { mountOffscreen } from '../services/pairs-grid-export.js';
import { downloadRmd } from '../services/report-rmd.js';
import { downloadReportHtml, reportPlainText, serializeReportHtml } from '../services/report-export.js';
import { singleReport } from '../services/report-section.js';

// The width of a figure pasted into a document, in CSS pixels.
const PASTED_WIDTH = 600;

const dataUrl = (blob) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = () => reject(reader.error);
  reader.readAsDataURL(blob);
});

// Word processors take a pasted picture, not an SVG drawing.
async function asPicture({ title, svg }) {
  const mounted = document.importNode(new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement, true);
  const unmount = mountOffscreen(mounted);
  try {
    const image = document.createElement('img');
    image.setAttribute('alt', title);
    image.setAttribute('width', String(Math.min(PASTED_WIDTH, Math.round(mounted.getBoundingClientRect().width) || PASTED_WIDTH)));
    image.setAttribute('src', await dataUrl(await svgToPngBlob(mounted, { scale: 2 })));
    return { title, svg: image.outerHTML };
  } finally { unmount(); }
}

export function useResultExport({ analysisResult, captureFigures, copyResults, dataOf, dataset, downloadResults, locale, operationLog, printResults, resultLocale, section }) {
  const exportBusy = ref(false);
  const say = (key, tone) => notify(resultExportText(locale.value)(key), { tone });

  async function makeReport(record) {
    const captured = await captureFigures([record]);
    return singleReport(record, { dataset: dataset.value, locale: locale.value, captured: captured.get(record.id) });
  }
  async function saveReport(record, language) {
    downloadReportHtml(await makeReport(record), language, `rstats-studio-${record.section}-report`);
  }
  // Its figures are drawn by R, not taken from the app.
  function saveRmd(record, language) {
    const report = singleReport(record, { dataset: dataset.value, locale: locale.value });
    downloadRmd(report, { locale: language, dataOf: () => dataOf(record) }, `rstats-studio-${record.section}-report`.replace(/[^\w-]+/g, '-'));
  }
  async function copyReport(record, language) {
    const report = makeReport(record);
    const plain = report.then((made) => reportPlainText(made, language));
    if (!canCopyImage()) { await navigator.clipboard.writeText(await plain); return; }
    const html = report.then(async (made) => {
      const { snapshot } = made.sections[0];
      const figures = await Promise.all((snapshot.figures ?? []).map(asPicture));
      return serializeReportHtml({ ...made, sections: [{ ...made.sections[0], snapshot: { ...snapshot, figures } }] }, language);
    });
    const blobOf = (text, type) => text.then((value) => new Blob([value], { type }));
    // Given as promises: the browser allows the copy only right after the click, and the figures take a moment.
    await navigator.clipboard.write([new window.ClipboardItem({ 'text/html': blobOf(html, 'text/html'), 'text/plain': blobOf(plain, 'text/plain') })]);
  }

  async function exportResult(kind) {
    if (kind === 'save-log') { triggerChartDownload(new Blob([operationLog()], { type: 'text/plain;charset=utf-8' }), `rstats-studio-${section.value}-log.txt`); return; }
    if (kind === 'copy-log') {
      try { await navigator.clipboard.writeText(operationLog()); say('logCopied', 'success'); } catch { say('copyFailed', 'error'); }
      return;
    }
    const record = analysisResult.value;
    if (!record || exportBusy.value) return;
    if (kind === 'print') { printResults(); return; }
    if (kind === 'save-result') { downloadResults(); return; }
    if (kind === 'copy-result') {
      try { await copyResults(); say('resultCopied', 'success'); } catch { say('copyFailed', 'error'); }
      return;
    }
    exportBusy.value = true;
    try {
      if (kind === 'copy-report') { await copyReport(record, resultLocale.value); say('reportCopied', 'success'); }
      else if (kind === 'save-rmd') saveRmd(record, resultLocale.value);
      else await saveReport(record, resultLocale.value);
    } catch {
      say(kind === 'copy-report' ? 'copyFailed' : 'reportFailed', 'error');
    } finally {
      exportBusy.value = false;
    }
  }
  return { exportBusy, exportResult };
}
