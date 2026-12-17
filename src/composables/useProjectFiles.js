import { ref, toRaw } from 'vue';
import { STUDIO_VERSION } from '../services/rstats.js';
import { appendDatasetAuditEntry, createDatasetAuditEntry } from '../services/dataset-audit.js';
import { createProjectSnapshot, parseProjectSnapshot } from '../services/project-file.js';
import { pruneVersions } from '../services/dataset-versions.js';
import { normalizeNotebookBlocksOnLoad } from '../services/notebook.js';
import { serializeCsv, serializeTsv } from '../data/csv.js';
import { supportedLocales } from '../i18n/messages.js';
import { validateDataset } from '../data/validation.js';
import { notify } from './useNotifications.js';
import { resetUndoDomain } from './useUndoHistory.js';

/**
 * Project files (versioned .rstatsproj export/import), applying a loaded project to the app (also
 * used by "Resume", composables/useWorkSession.js), report drafts, and CSV/TSV export of the dataset.
 */
export function useProjectFiles(ctx) {
  const {
    analysisError, analysisHistory, analysisResult, analysisStatus, applyDatasetDefaults, dataset,
    datasetAudit, datasetHistory, datasetVersions, enqueueNotebookRecalculations, locale, refreshSelectedSummary, setLocale, t,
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
  // Reports are part of the work: saving one keeps it in the work (saved with it to the browser or a file).
  function saveReportDrafts(next) {
    reportDrafts.value = next;
  }

  function currentProject() {
    return createProjectSnapshot(dataset.value, analysisHistory.value, {
      locale: locale.value, studioVersion: STUDIO_VERSION, datasetHistory: datasetHistory.value, datasetAudit: datasetAudit.value, reports: reportDrafts.value,
      datasetVersions: pruneVersions(datasetVersions.value, analysisHistory.value),
    });
  }

  /** Downloads the work as a .rstatsproj file; true when it was written. */
  function downloadProject() {
    const errors = validateDataset(dataset.value);
    if (errors.length) { notify(t('datasetInvalid'), { tone: 'error' }); return false; }
    const project = currentProject();
    const blob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'rstats-studio-project.rstatsproj';
    anchor.click();
    URL.revokeObjectURL(url);
    return true;
  }

  /**
   * Replaces the work with a loaded project (validated). fromFile: a .rstatsproj import, recorded in
   * the change history; a browser save brings its own history unchanged.
   */
  function applyProject(project, { fromFile = false } = {}) {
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
    datasetAudit.value = fromFile
      ? appendDatasetAuditEntry(project.datasetAudit || [], createDatasetAuditEntry(previousDataset, toRaw(dataset.value), {
        action: 'project-import', forceReplace: true, timestamp: Date.now(), summary: { datasetReplaced: true },
      }))
      : (project.datasetAudit || []);
    analysisHistory.value = normalizeNotebookBlocksOnLoad(project.notebook, { datasetId: dataset.value.id, revision: dataset.value.revision });
    reportDrafts.value = Array.isArray(project.reports) ? project.reports : [];
    datasetVersions.value = project.datasetVersions || {};
    if (supportedLocales.some((item) => item.code === project.preferences.locale)) setLocale(project.preferences.locale);
    applyDatasetDefaults(dataset.value);
    analysisResult.value = null;
    analysisError.value = '';
    analysisStatus.value = 'idle';
    enqueueNotebookRecalculations(analysisHistory.value.filter((record) => record.status === 'stale' && !record.fixed && record.datasetId === dataset.value.id).map((record) => record.id));
    refreshSelectedSummary();
  }

  /** A .rstatsproj file chosen by the user; true when it was loaded. */
  async function importProjectFile(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return false;
    try {
      applyProject(parseProjectSnapshot(JSON.parse(await file.text())), { fromFile: true });
      notify(t('projectLoaded'), { tone: 'success' });
      return true;
    } catch {
      notify(t('projectInvalid'), { tone: 'error' });
      return false;
    }
  }

  return {
    includeSourceRowNames, reportDrafts, downloadDelimitedData, exportCsv, exportTsv,
    saveReportDrafts, currentProject, downloadProject, importProjectFile, applyProject,
  };
}
