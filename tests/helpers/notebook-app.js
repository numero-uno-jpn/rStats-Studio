// The Notebook, the settings and the data editing as App.vue puts them together, without a screen.
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';

// ui-metadata.js finds the files of rstats-ui through Vite: here they are read from the disk.
const PACKAGE_FILES = new URL('../..', import.meta.url).href;
registerHooks({
  load(url, context, next) {
    if (!url.endsWith('/src/generated/ui-metadata.js')) return next(url, context);
    const source = readFileSync(new URL(url), 'utf8').replaceAll(/import\.meta\.glob\([^)]*\)/g, 'filesOnDisk');
    return { format: 'module', shortCircuit: true, source: `import { existsSync, readFileSync } from 'node:fs';
      const fileOf = (path) => new URL('.' + path, '${PACKAGE_FILES}');
      const filesOnDisk = new Proxy({}, { get: (_, path) => (existsSync(fileOf(path)) ? async () => JSON.parse(readFileSync(fileOf(path), 'utf8')) : undefined) });
      ${source}` };
  },
});
globalThis.window ??= { setTimeout, addEventListener() {}, removeEventListener() {} };
globalThis.document ??= { querySelector: () => null, createElement: () => ({}) };

const { computed, nextTick, ref } = await import('vue');
const { useAnalysisOptions } = await import('../../src/composables/useAnalysisOptions.js');
const { useAnalysisChoices } = await import('../../src/composables/useAnalysisChoices.js');
const { useAnalysisNotebook } = await import('../../src/composables/useAnalysisNotebook.js');
const { useDatasetEditing } = await import('../../src/composables/useDatasetEditing.js');
const { ownRowFilter } = await import('../../src/services/analysis-rows.js');
const { withReadableRows } = await import('../../src/services/used-rows.js');
const { classifyCard } = await import('../../src/services/analysis-signature.js');
const { createTranslator } = await import('../../src/i18n/messages.js');
const { notebookCopyMessages } = await import('../../src/i18n/app-copy.js');
const { createSampleDataset } = await import('../../src/data/sample.js');

const pause = () => new Promise((resolve) => { setTimeout(resolve, 2); });

export function notebookApp(data = createSampleDataset(), { cards = [], versions = {} } = {}) {
  const dataset = ref(data);
  const locale = ref('en');
  const section = ref('data');
  const selectedVariableId = ref(data.variables[0].id);
  const t = createTranslator('en');
  const options = useAnalysisOptions(dataset);
  const shown = computed(() => {
    const variables = dataset.value.variables.filter((variable) => !variable.excluded);
    return variables.length === dataset.value.variables.length ? dataset.value : { ...dataset.value, variables, allVariables: dataset.value.variables };
  });
  const formData = computed(() => withReadableRows(shown.value, ownRowFilter(section.value, { analysisRowFilters: options.analysisRowFilters.value, generatedForms: options.generatedForms.value, contingencySource: options.contingencySource.value })));
  const choices = useAnalysisChoices({ ...options, dataset: formData, locale, selectedVariableId });
  const notebookCopy = computed(() => notebookCopyMessages.en);
  const notebook = useAnalysisNotebook({
    ...options, closeMobileNavigation() {}, closeNotebookPanel() {}, dataset, locale, notebookCopy, numericColumnVariables: choices.numericColumnVariables, section, t,
  });
  notebook.analysisHistory.value = cards;
  notebook.datasetVersions.value = versions;
  const selectedVariable = computed(() => dataset.value.variables.find((variable) => variable.id === selectedVariableId.value));
  const editing = useDatasetEditing({
    dataset, locale, markBlocksStale: notebook.markBlocksStale, notebookCopy, scheduleRecalculation: notebook.scheduleRecalculation, section, selectedVariable, selectedVariableId, t, worksheetRef: ref(null),
  });
  const card = (id) => notebook.analysisHistory.value.find((record) => record.id === (id?.id ?? id));
  const settled = async () => {
    await nextTick();
    while (notebook.analysisStatus.value === 'running') await pause();
    await nextTick();
  };
  return {
    dataset, section, options, choices, notebook, editing, card, settled,
    error: () => notebook.analysisError.value,
    change: (next) => editing.commitDatasetChange(next),
    state: (id) => classifyCard(card(id), dataset.value, notebook.analysisHistory.value).state,
    async run(id, settings = {}) {
      section.value = id;
      // Twice: some settings follow others when those change.
      for (let time = 0; time < 2; time += 1) {
        for (const [name, value] of Object.entries(settings)) options[name].value = value;
        await nextTick();
      }
      await notebook.runAnalysis();
      return notebook.analysisStatus.value === 'done' ? notebook.analysisHistory.value[0] : null;
    },
    async rerun(id) {
      notebook.rerunNotebookBlock(card(id));
      await settled();
      return card(id);
    },
    async runAsNew(record, mapping = null) {
      if (!notebook.useCardSettings(record, mapping)) return null;
      await nextTick();
      await notebook.runAnalysis();
      return notebook.analysisHistory.value[0];
    },
  };
}

/** The data with a column put in at a place, or without a column. */
export const withColumn = (data, index, variable, valueOf) => ({
  ...data,
  variables: [...data.variables.slice(0, index), { missingCodes: [], ...variable }, ...data.variables.slice(index)],
  rows: data.rows.map((row, at) => ({ ...row, [variable.name]: valueOf(row, at) })),
});
export const withoutColumn = (data, id) => ({ ...data, variables: data.variables.filter((variable) => variable.id !== id) });
