import { ref, toRaw } from 'vue';
import { STUDIO_VERSION } from '../services/rstats.js';
import { appendDatasetAuditEntry, createDatasetAuditEntry } from '../services/dataset-audit.js';
import { createProjectSnapshot, parseProjectSnapshot } from '../services/project-file.js';
import { pruneVersions } from '../services/dataset-versions.js';
import { normalizeNotebookBlocksOnLoad } from '../services/notebook.js';
import { textFile } from '../services/text-export.js';
import { readYaml, writeYaml } from '../services/yaml.js';
import { validateDataset } from '../data/validation.js';
import { notify } from './useNotifications.js';
import { resetUndoDomain } from './useUndoHistory.js';

// The checksum at the end of the file is of its content: a file changed by hand is refused.
const PROJECT_NOTE = 'rStats Studio project. Open it in rStats Studio: Work menu > Open project file.\nA file whose content was changed by hand cannot be opened.';

/** YAML; JSON too, which the page at the former address writes (moved/index.html). */
async function readProjectText(text) {
  if (text.trimStart().startsWith('{')) {
    try { return JSON.parse(text); } catch { /* YAML in braces */ }
  }
  return readYaml(text);
}

/**
 * Project files (versioned; written as YAML), applying a loaded project to the app (also
 * used by "Resume", composables/useWorkSession.js), report drafts, and CSV/TSV export of the dataset.
 */
export function useProjectFiles(ctx) {
  const {
    analysisError, analysisHistory, analysisResult, analysisStatus, applyDatasetDefaults, dataset,
    datasetAudit, datasetHistory, datasetVersions, dropRuns = () => {}, locale, t,
  } = ctx;
  const reportDrafts = ref([]);

  /** Downloads the data as CSV, TSV, JSON or YAML (components/TextExportDialog.vue). */
  function exportTextFile(format, options) {
    const { filename, type, text } = textFile(dataset.value, format, options);
    const blob = new Blob([text], { type: type + ';charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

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

  /** Downloads the work as a project file (.yaml); true when it was written. */
  function downloadProject() {
    const errors = validateDataset(dataset.value, { allowEmpty: true });
    if (errors.length) { notify(t('datasetInvalid'), { tone: 'error' }); return false; }
    const project = currentProject();
    const blob = new Blob([writeYaml(project, { comment: PROJECT_NOTE })], { type: 'application/yaml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'rstats-studio-project.yaml';
    anchor.click();
    URL.revokeObjectURL(url);
    return true;
  }

  /**
   * Replaces the work with a loaded project (validated). fromFile: a project file, recorded in
   * the change history; a browser save brings its own history unchanged. check: false for the state of
   * this tab before a reload, which is taken as it was.
   */
  function applyProject(project, { fromFile = false, check = true } = {}) {
    const previousDataset = toRaw(dataset.value);
    const errors = check ? validateDataset(project.dataset, { allowEmpty: true }) : [];
    if (errors.length) throw new Error(errors.join(' '));
    dropRuns();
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
    // project.preferences.locale is kept in the file but not applied: the language is this browser's setting.
    applyDatasetDefaults(dataset.value);
    analysisResult.value = null;
    analysisError.value = '';
    analysisStatus.value = 'idle';
  }

  /** A project file chosen by the user, read and checked, with the work left as it is: { name, load }, or null when it cannot be opened. */
  async function readProjectFile(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return null;
    const invalid = () => { notify(t('projectInvalid'), { tone: 'error' }); };
    try {
      const project = parseProjectSnapshot(await readProjectText(await file.text()));
      if (validateDataset(project.dataset, { allowEmpty: true }).length) { invalid(); return null; }
      return {
        name: file.name,
        load() {
          try {
            applyProject(project, { fromFile: true });
            notify(t('projectLoaded'), { tone: 'success' });
            return true;
          } catch {
            invalid();
            return false;
          }
        },
      };
    } catch {
      invalid();
      return null;
    }
  }

  return {
    reportDrafts, exportTextFile,
    saveReportDrafts, currentProject, downloadProject, readProjectFile, applyProject,
  };
}
