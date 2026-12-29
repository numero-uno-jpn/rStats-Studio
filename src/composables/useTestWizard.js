import { computed, nextTick, ref, shallowRef, toRaw } from 'vue';
import { buildAnalysisDataset } from '../services/data-definitions.js';
import { bindingFor } from '../generated/catalog.js';
import { exampleFormState } from '../generated/examples.js';
import { modelSpec, overloadBinding } from '../generated/form-state.js';
import { categoriesAsked, withCurrentOrders } from '../services/test-wizard/kept-answers.js';
import { notify } from './useNotifications.js';

/**
 * The wizard that finds a test (components/TestWizard.vue): its dialog, and putting its conclusion into the settings of
 * the analysis that runs it, which is then opened or run. Nothing changes before that.
 */
export function useTestWizard({ analysisOptionRefs, dataset, navigate, runAndShowResults, updateVariableDefinition }) {
  const testWizardOpen = ref(false);
  // The answers stay while the data have the same columns, so that looking something up does not lose them.
  const kept = shallowRef({ columns: '', answers: {}, categories: {} });
  const columns = () => JSON.stringify([dataset.value.id, dataset.value.variables.map((item) => [item.id, item.type])]);
  const testWizardAnswers = computed(() => (kept.value.columns === columns() ? withCurrentOrders(kept.value.answers, kept.value.categories, testWizardData.value) : {}));
  const keep = (answers = {}) => { kept.value = { columns: columns(), answers: toRaw(answers), categories: categoriesAsked(toRaw(answers), testWizardData.value) }; };
  function closeTestWizard(answers) { keep(answers); testWizardOpen.value = false; }
  // The data as analyses see them; an invalid row filter is reported when the wizard is opened.
  const testWizardData = computed(() => {
    if (!testWizardOpen.value) return dataset.value;
    try { return buildAnalysisDataset(dataset.value).dataset; } catch { return dataset.value; }
  });

  function openTestWizard() {
    try { buildAnalysisDataset(dataset.value); } catch (error) { notify(error.message || String(error), { tone: 'error' }); return; }
    testWizardOpen.value = true;
  }

  async function generatedForm({ section, key, example }) {
    const [{ loadUiManifest }, { formDefinition }] = await Promise.all([import('../generated/ui-metadata.js'), import('../generated/definition.js')]);
    const binding = bindingFor(section);
    const overload = overloadBinding(binding, key);
    const definition = formDefinition(await loadUiManifest(binding.area), binding.fn, overload.id);
    return exampleFormState({ definition, overload, example, variables: dataset.value.variables });
  }

  async function applyTestWizard(analysis) {
    try {
      // Loaded first: when that fails, or the wizard is cancelled meanwhile, nothing has been changed.
      const state = analysis.example ? await generatedForm(analysis) : null;
      if (!testWizardOpen.value) return;
      // What was answered about the columns (level, order of the categories): the forms and the analysis go by it.
      for (const [id, patch] of Object.entries(analysis.definitions ?? {})) {
        const variable = dataset.value.variables.find((item) => item.id === id);
        if (variable && Object.entries(patch).some(([name, value]) => JSON.stringify(variable[name]) !== JSON.stringify(value))) updateVariableDefinition(patch, id);
      }
      await nextTick();
      // The wizard went by all rows of the data.
      const { [analysis.section]: _condition, ...conditions } = toRaw(analysisOptionRefs.analysisRowFilters.value);
      analysisOptionRefs.analysisRowFilters.value = conditions;
      if (analysis.settings) {
        // The wizard reads the data: not a table typed by hand before.
        if (analysis.section === 'contingency') analysisOptionRefs.contingencySource.value = 'data';
        for (const [name, value] of Object.entries(analysis.settings)) analysisOptionRefs[name].value = value;
      } else if (analysis.example) {
        // Kept as plain JSON data, as the forms themselves do (cards copy them with structuredClone).
        analysisOptionRefs.generatedForms.value = JSON.parse(JSON.stringify({ ...toRaw(analysisOptionRefs.generatedForms.value), [analysis.section]: state }));
      }
    } catch (error) {
      notify(error.message || String(error), { tone: 'error' });
      return;
    }
    closeTestWizard(analysis.answers);
    navigate(analysis.section);
    if (analysis.run) await runAndShowResults();
  }

  /** The settings of a generated analysis for a model of another card, and the analysis opened with them. `path`: null when the reader has to choose its field. */
  async function openWithModel({ section, key, path, card, columns = {} }) {
    try {
      const state = await generatedForm({ section, key, example: { columns } });
      const spec = path && modelSpec(overloadBinding(bindingFor(section), key), path);
      if (spec) state.values[path] = spec.multiple ? { cards: [card] } : { card };
      analysisOptionRefs.generatedForms.value = JSON.parse(JSON.stringify({ ...toRaw(analysisOptionRefs.generatedForms.value), [section]: state }));
    } catch (error) {
      notify(error.message || String(error), { tone: 'error' });
      return;
    }
    navigate(section);
  }

  return { openWithModel, testWizardOpen, testWizardData, testWizardAnswers, openTestWizard, closeTestWizard, applyTestWizard };
}
