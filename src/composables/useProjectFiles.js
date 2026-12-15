import { ref, toRaw } from 'vue';
import { STUDIO_VERSION } from '../services/rstats.js';
import { appendDatasetAuditEntry, createDatasetAuditEntry } from '../services/dataset-audit.js';
import { createProjectSnapshot, parseProjectSnapshot } from '../services/project-file.js';
import { normalizeNotebookBlocksOnLoad } from '../services/notebook.js';
import { serializeCsv, serializeTsv } from '../data/csv.js';
import { supportedLocales } from '../i18n/messages.js';
import { validateDataset } from '../data/validation.js';
import { notify } from './useNotifications.js';
import { uiMessages } from '../i18n/app-copy.js';
import { resetUndoDomain } from './useUndoHistory.js';

/**
 * Saving and loading work: browser-local save/restore, versioned project file export/import,
 * report drafts, and CSV/TSV export of the dataset.
 */
export function useProjectFiles(ctx) {
  const {
    analysisError, analysisHistory, analysisResult, analysisStatus, applyDatasetDefaults, dataset,
    datasetAudit, datasetHistory, enqueueNotebookRecalculations, locale, refreshSelectedSummary, setLocale, t,
  } = ctx;
  const includeSourceRowNames = ref(false);

  const reportDrafts = ref([]);

  function downloadDelimitedData(lines, filename, mimeType) {
    const blob = new Blob(['\ufeff', lines.join('\r\n')], { type: mimeType + ';charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportCsv() { downloadDelimitedData(serializeCsv(dataset.value, { includeRowNames: includeSourceRowNames.value }), 'rstats-studio-data.csv', 'text/csv'); }

  function exportTsv() { downloadDelimitedData(serializeTsv(dataset.value, { includeRowNames: includeSourceRowNames.value }), 'rstats-studio-data.tsv', 'text/tab-separated-values'); }

  // A loaded project brings its own data history and Notebook: the undo timeline restarts from
  // the loaded data history (one dataset step per stored change) and drops earlier Notebook steps.
  function resetUndoTimeline() {
    resetUndoDomain('notebook');
    const seed = (steps) => (steps || []).map(() => ({ label: '' }));
    resetUndoDomain('dataset', { undo: seed(datasetHistory.value?.undo), redo: seed(datasetHistory.value?.redo) });
  }
  function saveLocal() {
    const errors = validateDataset(dataset.value);
    if (errors.length) { notify(t('datasetInvalid'), { tone: 'error' }); return; }
    try {
      const project = createProjectSnapshot(dataset.value, analysisHistory.value, { locale: locale.value, studioVersion: STUDIO_VERSION, datasetHistory: datasetHistory.value, datasetAudit: datasetAudit.value, reports: reportDrafts.value });
      localStorage.setItem('rStatsStudioProject', JSON.stringify(project));
      notify(t('saved'), { tone: 'success' });
    } catch {
      notify((uiMessages[locale.value] || uiMessages.en).storageUnavailable, { tone: 'error' });
    }
  }

  function saveReportDrafts(next) {
    reportDrafts.value = next;
    saveLocal();
  }

  function downloadProject() {
    const errors = validateDataset(dataset.value);
    if (errors.length) { notify(t('datasetInvalid'), { tone: 'error' }); return; }
    const project = createProjectSnapshot(dataset.value, analysisHistory.value, { locale: locale.value, studioVersion: STUDIO_VERSION, datasetHistory: datasetHistory.value, datasetAudit: datasetAudit.value, reports: reportDrafts.value });
    const blob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'rstats-studio-project.rstatsproj';
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function importProjectFile(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const project = parseProjectSnapshot(JSON.parse(await file.text()));
      const previousDataset = toRaw(dataset.value);
      const errors = validateDataset(project.dataset);
      if (errors.length) throw new Error(errors.join(' '));
      dataset.value = {
        ...project.dataset,
        id: project.dataset.id || crypto.randomUUID(),
        rows: project.dataset.rows.map((row, index) => ({ ...row, __rowId: row.__rowId || `imported-row-${index + 1}` })),
      };
      datasetHistory.value = project.datasetHistory;
      resetUndoTimeline();
      datasetAudit.value = appendDatasetAuditEntry(project.datasetAudit || [], createDatasetAuditEntry(previousDataset, toRaw(dataset.value), {
        action: 'project-import', forceReplace: true, timestamp: Date.now(), summary: { datasetReplaced: true },
      }));
      analysisHistory.value = normalizeNotebookBlocksOnLoad(project.notebook, { datasetId: dataset.value.id, revision: dataset.value.revision });
      reportDrafts.value = Array.isArray(project.reports) ? project.reports : [];
      if (supportedLocales.some((item) => item.code === project.preferences.locale)) setLocale(project.preferences.locale);
      applyDatasetDefaults(dataset.value);
      analysisResult.value = null;
      analysisError.value = '';
      analysisStatus.value = 'idle';
      enqueueNotebookRecalculations(analysisHistory.value.filter((record) => record.status === 'stale' && !record.fixed && record.datasetId === dataset.value.id).map((record) => record.id));
      refreshSelectedSummary();
      notify(t('projectLoaded'), { tone: 'success' });
    } catch {
      notify(t('projectInvalid'), { tone: 'error' });
    }
  }

  function loadLocal() {
    try {
      const raw = localStorage.getItem('rStatsStudioProject');
      if (!raw) return;
      const project = parseProjectSnapshot(JSON.parse(raw));
      const errors = validateDataset(project.dataset);
      if (errors.length) throw new Error(errors.join(' '));
      dataset.value = { ...project.dataset, id: project.dataset.id || crypto.randomUUID() };
      applyDatasetDefaults(dataset.value);
      if (Array.isArray(project.notebook)) analysisHistory.value = project.notebook;
      datasetHistory.value = project.datasetHistory;
      resetUndoTimeline();
      datasetAudit.value = project.datasetAudit || [];
      reportDrafts.value = Array.isArray(project.reports) ? project.reports : [];
      if (supportedLocales.some((item) => item.code === project.preferences.locale)) setLocale(project.preferences.locale);
    } catch {
      // Keep the stored file intact: a newer schema may become readable after an app upgrade.
    }
  }
  return {
    includeSourceRowNames, reportDrafts, downloadDelimitedData, exportCsv, exportTsv, saveLocal,
    saveReportDrafts, downloadProject, importProjectFile, loadLocal,
  };
}
