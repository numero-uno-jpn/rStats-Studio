import { computed, nextTick, ref, toRaw } from 'vue';
import { buildAnalysisDataset } from '../services/data-definitions.js';
import { bindingFor } from '../generated/catalog.js';
import { exampleFormState } from '../generated/examples.js';
import { overloadBinding } from '../generated/form-state.js';
import { notify } from './useNotifications.js';

/**
 * The wizard that finds a test (components/TestWizard.vue): its dialog, and putting its conclusion into the settings of
 * the analysis that runs it, which is then opened or run. Nothing changes before that.
 */
export function useTestWizard({ analysisOptionRefs, dataset, navigate, runAndShowResults, updateVariableRole }) {
  const testWizardOpen = ref(false);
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
    const [{ loadUiManifest }, { resolveUiDefinition }] = await Promise.all([import('../generated/ui-metadata.js'), import('@numero-uno-jpn/rstats-ui')]);
    const binding = bindingFor(section);
    const overload = overloadBinding(binding, key);
    const definition = resolveUiDefinition(await loadUiManifest(binding.area), binding.fn, overload.id);
    return exampleFormState({ definition, overload, example, variables: dataset.value.variables });
  }

  async function applyTestWizard(analysis) {
    try {
      // What the numbers of a column stand for, as answered: the forms and the analysis go by it.
      for (const [id, role] of Object.entries(analysis.scales ?? {})) if (dataset.value.variables.find((item) => item.id === id)?.role !== role) updateVariableRole(role, id);
      await nextTick();
      if (analysis.settings) {
        for (const [name, value] of Object.entries(analysis.settings)) analysisOptionRefs[name].value = value;
      } else if (analysis.example) {
        // Kept as plain JSON data, as the forms themselves do (cards copy them with structuredClone).
        const state = await generatedForm(analysis);
        analysisOptionRefs.generatedForms.value = JSON.parse(JSON.stringify({ ...toRaw(analysisOptionRefs.generatedForms.value), [analysis.section]: state }));
      }
    } catch (error) {
      notify(error.message || String(error), { tone: 'error' });
      return;
    }
    testWizardOpen.value = false;
    navigate(analysis.section);
    if (analysis.run) await runAndShowResults();
  }

  return { testWizardOpen, testWizardData, openTestWizard, applyTestWizard };
}
