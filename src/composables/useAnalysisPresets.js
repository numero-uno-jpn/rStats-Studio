import { computed, ref, toRaw } from 'vue';
import { sampleDataMessages } from '../i18n/app-copy.js';
import {
  applyPresetColumns, builtinDatasets, presetDataName, presetLabel, presetsFor, resolvePresetSettings, sameDatasetContent,
} from '../data/analysis-presets.js';
import { presetDatasetToData, presetDatasets } from '../data/preset-datasets/index.js';
import { exampleFormState, generatedPresets } from '../generated/examples.js';
import { functionMetadata } from '../generated/run.js';
import { resetSectionOptions } from '../services/section-options.js';
import { fetchSampleDataset, fillTemplate, findSampleEntry, sampleDataErrorMessage, sampleDatasetCached } from '../services/sample-datasets.js';
import { confirmDialog, notify } from './useNotifications.js';

/**
 * The rStats.js sample datasets (Data menu) and the examples for each analysis (data + settings,
 * data/analysis-presets.js). Loading replaces the data through commitDatasetChange, so it is
 * recorded in the change history and can be undone.
 */
export function useAnalysisPresets(ctx) {
  const {
    analysisError, analysisOptionDefaults, analysisOptionRefs, analysisResult, analysisStatus, applyDatasetDefaults, builders,
    commitDatasetChange, dataset, locale, onSampleOpened, runAnalysis, section, t,
  } = ctx;
  const copy = computed(() => sampleDataMessages[locale.value] || sampleDataMessages.en);
  const sampleDialogOpen = ref(false);
  const presetBusy = ref(false);
  const currentPresets = computed(() => presetsFor(section.value).map((preset) => ({ preset, label: presetLabel(preset, t, locale.value) })));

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
    const { resolveUiDefinition } = await import('@numero-uno-jpn/rstats-ui');
    const formFor = async (binding, overload, example, modelCards) => {
      const manifest = await loadUiManifest(binding.area);
      const definition = resolveUiDefinition(manifest, binding.fn, overload.id);
      if (!functionMetadata(manifest, binding.fn)) throw new Error('Unknown function: ' + binding.fn);
      return exampleFormState({ definition, overload, example, variables: dataset.value.variables, modelCards });
    };
    // The forms are kept as plain JSON data (cards copy them with structuredClone; reactive copies cannot be).
    const setForm = (key, state) => {
      analysisOptionRefs.generatedForms.value = JSON.parse(JSON.stringify({ ...toRaw(analysisOptionRefs.generatedForms.value), [key]: state }));
    };
    const target = section.value;
    const modelCards = {};
    for (const [path, names] of Object.entries(preset.generated.example.models ?? {})) {
      modelCards[path] = [];
      for (const fn of [names].flat()) {
        const model = generatedPresets('rs:' + fn)[0];
        if (!model) throw new Error('No example for the fitted model: ' + fn);
        const state = await formFor(model.generated.binding, model.generated.overload, model.generated.example, {});
        section.value = model.section;
        setForm(model.section, state);
        await runAnalysis();
        const card = analysisResult.value?.id;
        section.value = target;
        if (!card) throw new Error(analysisError.value || 'The fitted model could not be made: ' + fn);
        modelCards[path].push(card);
      }
    }
    const state = await formFor(preset.generated.binding, preset.generated.overload, preset.generated.example, modelCards);
    setForm(target, state);
  }

  async function loadPreset(preset) {
    if (!preset || presetBusy.value) return;
    presetBusy.value = true;
    try {
      // A generated example without data keeps the current data (functions of typed values only).
      if (preset.generated && !preset.data) {
        await applyGeneratedExample(preset);
        notify(fillTemplate(copy.value.exampleSettingsLoaded, { name: presetLabel(preset, t, locale.value) }), { tone: 'success' });
        return;
      }
      const loaded = await presetDataset(preset);
      if (!loaded) return;
      // Resolve everything before touching the app state, so a missing column changes nothing.
      const next = applyPresetColumns(preset, loaded);
      // The same data as now (rows, columns and values): only the settings are applied, the data stay as they are.
      const same = sameDatasetContent(dataset.value, next);
      const settings = resolvePresetSettings(preset, (same ? dataset.value : next).variables);
      if (!same) replaceDataset(next);
      resetSectionOptions({ section: preset.section, refs: analysisOptionRefs, defaults: analysisOptionDefaults, applyDatasetDefaults, dataset: dataset.value });
      for (const [key, value] of Object.entries(settings)) analysisOptionRefs[key].value = value;
      for (const name of preset.after || []) builders[name]();
      if (preset.generated) await applyGeneratedExample(preset);
      // The cards of fitted models made for the example stay in the Notebook; the form starts without a result.
      analysisResult.value = null;
      analysisError.value = '';
      analysisStatus.value = 'idle';
      const name = presetDataName(preset, locale.value);
      notify(fillTemplate(same ? copy.value.exampleSettingsLoaded : copy.value.exampleDataLoaded, { name }), { tone: 'success' });
    } catch (error) {
      const message = error?.code === 'missing-column'
        ? fillTemplate(copy.value.exampleMissingColumn, { column: error.column })
        : sampleDataErrorMessage(error, locale.value);
      notify(message, { tone: 'error' });
    } finally {
      presetBusy.value = false;
    }
  }

  return { sampleDialogOpen, presetBusy, currentPresets, openSampleDataset, loadPreset };
}
