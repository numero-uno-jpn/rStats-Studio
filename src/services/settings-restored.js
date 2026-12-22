// Counts how often saved settings were put back (a Notebook card, a card run on other data). Fields that keep two settings
// together while the user edits them (components/fields/FormulaField.vue) leave restored settings as they were saved.
import { ref } from 'vue';

export const settingsRestored = ref(0);
