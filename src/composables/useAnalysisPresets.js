import { computed, ref, toRaw, watch } from 'vue';
import { sampleDataMessages } from '../i18n/app-copy.js';
import {
  applyPresetColumns, builtinDatasets, presetLabel, presetsFor, resolvePresetSettings, sameDatasetContent,
} from '../data/analysis-presets.js';
import { chartExampleLabel, chartExampleRequest } from '../data/chart-examples.js';
import { exampleCard, exampleDataName } from '../data/example-cards.js';
import { presetDatasetToData, presetDatasets } from '../data/preset-datasets/index.js';
import { exampleFormState, generatedPresets, modelPreset } from '../generated/examples.js';
import { functionMetadata } from '../generated/run.js';
import { resetSectionOptions } from '../services/section-options.js';
import { settingsRestored } from '../services/settings-restored.js';
import { fetchSampleDataset, fillTemplate, findSampleEntry, sampleDataErrorMessage, sampleDatasetCached } from '../services/sample-datasets.js';
import { confirmDialog, notify } from './useNotifications.js';

/**
 * The rStats.js sample datasets (Data menu) and the examples for each analysis (data + settings,
 * data/analysis-presets.js) and each chart type (data/chart-examples.js). Loading replaces the data through
 * commitDatasetChange, so it is recorded in the change history and can be undone.
 */
export function useAnalysisPresets(ctx) {
  const {
    analysisError, analysisOptionDefaults, analysisOptionRefs, analysisResult, analysisStatus, applyDatasetDefaults, builders,
    commitDatasetChange, dataset, goQuietly = (id) => { section.value = id; }, locale, onSampleOpened, runAnalysis, section, showChart, t,
  } = ctx;
  const copy = computed(() => sampleDataMessages[locale.value] || sampleDataMessages.en);
  const sampleDialogOpen = ref(false);
  const presetBusy = ref(false);
  // The names of the fields that an example without data fills in (generated analyses: the texts are loaded with the form).
  const controlNames = ref({});
  watch([section, locale], async ([id, code]) => {
    controlNames.value = {};
    const typed = presetsFor(id).filter((preset) => preset.generated && !preset.data);
    if (!typed.length) return;
    try {
      const { area, fn } = typed[0].generated.binding;
      const [{ loadUiManifest, loadUiTranslator }, { formDefinition }] = await Promise.all([import('../generated/ui-metadata.js'), import('../generated/definition.js')]);
      const [manifest, translator] = await Promise.all([loadUiManifest(area), loadUiTranslator(code, area)]);
      if (section.value !== id || locale.value !== code) return;
      controlNames.value = Object.fromEntries(typed.map((preset) => [preset.id, Object.fromEntries(formDefinition(manifest, fn, preset.generated.overload.id, translator).controls.map((control) => [control.path, control.label]))]));
    } catch { /* the names of the settings stand in; the form itself says that its texts could not be loaded */ }
  }, { immediate: true });
  const currentPresets = computed(() => presetsFor(section.value).map((preset) => {
    const label = presetLabel(preset, t, locale.value);
    return { preset, label, card: exampleCard(preset, label, locale.value, controlNames.value[preset.id]) };
  }));

  function replaceDataset(next) {
    commitDatasetChange(next, { auditAction: 'data-import' });
    applyDatasetDefaults(dataset.value);
  }

  async function openSampleDataset(entry) {
    if (!entry || presetBusy.value) return;
    presetBusy.value = true;
    try {
      replaceDataset(await fetchSampleDataset(entry));
      sampleDialogOpen.value = false;
      notify(fillTemplate(copy.value.opened, { name: entry.name }), { tone: 'success' });
      onSampleOpened?.();
    } catch (error) {
      notify(sampleDataErrorMessage(error, locale.value), { tone: 'error' });
    } finally {
      presetBusy.value = false;
    }
  }

  // The preset's data, before it replaces the current data. Downloads are confirmed first, showing the licence
  // (returns null when cancelled); a sample already downloaded in this tab is used again without asking.
  async function presetDataset(preset) {
    if (preset.data.builtin) return builtinDatasets[preset.data.builtin]();
    if (preset.data.dataset) return presetDatasetToData(presetDatasets[preset.data.dataset], locale.value);
    const entry = await findSampleEntry(preset.data.sample);
    if (sampleDatasetCached(entry.id)) return fetchSampleDataset(entry);
    const confirmed = await confirmDialog({
      title: copy.value.confirmTitle,
      message: fillTemplate(copy.value.confirmMessage, { name: entry.name, license: entry.license }),
      confirmLabel: copy.value.open,
      cancelLabel: t('cancel'),
    });
    return confirmed ? fetchSampleDataset(entry) : null;
  }

  // The form of a generated example: its form state from the loaded data, after running the examples of the
  // fitted models it uses (each becomes a Notebook card, chosen in the form).
  async function applyGeneratedExample(preset) {
    const { loadUiManifest } = await import('../generated/ui-metadata.js');
    const { formDefinition } = await import('../generated/definition.js');
    const formFor = async (binding, overload, example, modelCards) => {
      const manifest = await loadUiManifest(binding.area);
      const definition = formDefinition(manifest, binding.fn, overload.id);
      if (!functionMetadata(manifest, binding.fn)) throw new Error('Unknown function: ' + binding.fn);
      return exampleFormState({ definition, overload, example, variables: dataset.value.variables, modelCards });
    };
    // The forms are kept as plain JSON data (cards copy them with structuredClone; reactive copies cannot be).
    const setForm = (key, state) => {
      analysisOptionRefs.generatedForms.value = JSON.parse(JSON.stringify({ ...toRaw(analysisOptionRefs.generatedForms.value), [key]: state }));
    };
    const target = section.value;
    // The user went to another analysis meanwhile: they stay there, and the example is left.
    const stillAt = (id) => { if (section.value !== id) throw Object.assign(new Error('The example was left.'), { code: 'left' }); };
    // A model may need the result of another one itself (contrasts of the means of a linear model).
    const makeModels = async (example, depth = 0) => {
      if (depth > 3) throw new Error('The examples of the fitted models refer to each other.');
      const modelCards = {};
      for (const [path, names] of Object.entries(example.models ?? {})) {
        modelCards[path] = [];
        for (const fn of [names].flat()) {
          const model = modelPreset(example, path, fn);
          if (!model) throw new Error('No example for the fitted model: ' + fn);
          const state = await formFor(model.generated.binding, model.generated.overload, model.generated.example, await makeModels(model.generated.example, depth + 1));
          stillAt(target);
          goQuietly(model.section);
          setForm(model.section, state);
          await runAnalysis();
          stillAt(model.section);
          const card = analysisResult.value?.id;
          goQuietly(target);
          if (!card) throw new Error(analysisError.value || 'The fitted model could not be made: ' + fn);
          modelCards[path].push(card);
        }
      }
      return modelCards;
    };
    const modelCards = await makeModels(preset.generated.example);
    const state = await formFor(preset.generated.binding, preset.generated.overload, preset.generated.example, modelCards);
    stillAt(target);
    setForm(target, state);
    settingsRestored.value += 1;
  }

  /**
   * Bring in an example's data (unless they are the data already open) and give its settings with the columns' IDs;
   * null when the download was cancelled or the example left. Without data (typed values only) the current data stay.
   */
  async function bringPresetData(preset) {
    if (!preset.data) return { same: true, settings: resolvePresetSettings(preset, []) };
    const [at, data] = [section.value, dataset.value.id];
    const loaded = await presetDataset(preset);
    // Gone to another analysis or to other data while it was downloaded: they stay as they are.
    if (!loaded || section.value !== at || dataset.value.id !== data) return null;
    // Resolve everything before touching the app state, so a missing column changes nothing.
    const next = applyPresetColumns(preset, loaded);
    // The same data as now (rows, columns and values): only the settings are applied, the data stay as they are.
    const same = sameDatasetContent(dataset.value, next);
    const settings = resolvePresetSettings(preset, (same ? dataset.value : next).variables);
    if (!same) replaceDataset(next);
    resetSectionOptions({ section: preset.section, refs: analysisOptionRefs, defaults: analysisOptionDefaults, applyDatasetDefaults, dataset: dataset.value });
    return { same, settings };
  }

  /** Load an example, one at a time; what goes wrong is said in a toast. */
  async function loading(preset, load) {
    if (!preset || presetBusy.value) return;
    presetBusy.value = true;
    try {
      await load();
    } catch (error) {
      if (error?.code === 'left') return;
      const message = error?.code === 'missing-column'
        ? fillTemplate(copy.value.exampleMissingColumn, { column: error.column })
        : sampleDataErrorMessage(error, locale.value);
      notify(message, { tone: 'error' });
    } finally {
      presetBusy.value = false;
    }
  }
  const notifyLoaded = (same, name) => notify(fillTemplate(same ? copy.value.exampleSettingsLoaded : copy.value.exampleDataLoaded, { name }), { tone: 'success' });

  /** An example of a chart type; `currentOptions`: the type's settings now, whose looks are kept. */
  const loadChartExample = (example, currentOptions) => loading(example, async () => {
    const brought = await bringPresetData(example);
    if (!brought) return;
    showChart(chartExampleRequest(example, brought.settings, currentOptions));
    notifyLoaded(brought.same, example.data ? exampleDataName(example, locale.value) : chartExampleLabel(example, t, locale.value));
  });

  const loadPreset = (preset) => loading(preset, async () => {
    // A generated example without data keeps the current data (functions of typed values only).
    if (preset.generated && !preset.data) {
      await applyGeneratedExample(preset);
      notifyLoaded(true, exampleCard(preset, presetLabel(preset, t, locale.value), locale.value).title);
      return;
    }
    const brought = await bringPresetData(preset);
    if (!brought) return;
    const { same, settings } = brought;
    for (const [key, value] of Object.entries(settings)) analysisOptionRefs[key].value = value;
    // The forms keep settings that belong together, such as a column and the shares of its categories.
    settingsRestored.value += 1;
    for (const name of preset.after || []) builders[name]();
    if (preset.generated) await applyGeneratedExample(preset);
    // The cards of fitted models made for the example stay in the Notebook; the form starts without a result.
    analysisResult.value = null;
    analysisError.value = '';
    analysisStatus.value = 'idle';
    notifyLoaded(same, exampleDataName(preset, locale.value));
  });

  return { sampleDialogOpen, presetBusy, currentPresets, openSampleDataset, loadPreset, loadChartExample };
}
