import { computed, ref } from 'vue';
import { sampleDataMessages } from '../i18n/app-copy.js';
import { applyPresetColumns, builtinDatasets, presetLabel, presetsFor, resolvePresetSettings } from '../data/analysis-presets.js';
import { fetchSampleDataset, fillTemplate, findSampleEntry, sampleDataErrorMessage } from '../services/sample-datasets.js';
import { confirmDialog, notify } from './useNotifications.js';

/**
 * The rStats.js sample datasets (Data menu) and the examples for each analysis (data + settings,
 * data/analysis-presets.js). Loading replaces the data through commitDatasetChange, so it is
 * recorded in the change history and can be undone.
 */
export function useAnalysisPresets(ctx) {
  const {
    analysisError, analysisOptionRefs, analysisResult, analysisStatus, applyDatasetDefaults, builders,
    commitDatasetChange, dataset, locale, onSampleOpened, section, t,
  } = ctx;
  const copy = computed(() => sampleDataMessages[locale.value] || sampleDataMessages.en);
  const sampleDialogOpen = ref(false);
  const presetBusy = ref(false);
  const currentPresets = computed(() => presetsFor(section.value).map((preset) => ({ preset, label: presetLabel(preset, t) })));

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

  // The preset's data, before it replaces the current data. Downloads are confirmed first,
  // showing the licence (returns null when cancelled).
  async function presetDataset(preset) {
    if (preset.data.builtin) return builtinDatasets[preset.data.builtin]();
    const entry = await findSampleEntry(preset.data.sample);
    const confirmed = await confirmDialog({
      title: copy.value.confirmTitle,
      message: fillTemplate(copy.value.confirmMessage, { name: entry.name, license: entry.license }),
      confirmLabel: copy.value.open,
      cancelLabel: t('cancel'),
    });
    return confirmed ? fetchSampleDataset(entry) : null;
  }

  async function loadPreset(preset) {
    if (!preset || presetBusy.value) return;
    presetBusy.value = true;
    try {
      const loaded = await presetDataset(preset);
      if (!loaded) return;
      // Resolve everything before touching the app state, so a missing column changes nothing.
      const next = applyPresetColumns(preset, loaded);
      const settings = resolvePresetSettings(preset, next.variables);
      replaceDataset(next);
      for (const [key, value] of Object.entries(settings)) analysisOptionRefs[key].value = value;
      for (const name of preset.after || []) builders[name]();
      analysisResult.value = null;
      analysisError.value = '';
      analysisStatus.value = 'idle';
      notify(fillTemplate(copy.value.exampleLoaded, { name: presetLabel(preset, t) }), { tone: 'success' });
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
