import { ref } from 'vue';

// The column details (components/VariableInspectorDialog.vue): one dialog for the whole app, opened from the
// worksheet's right-click menu, the column pickers of the
// analysis settings and the cards of the data overview. App.vue mounts the dialog and follows the variable.
const state = {
  open: ref(false),
  variableId: ref(null),
};

/** Open the column details on a variable (App.vue also selects it in the worksheet). */
export function openVariableInspector(variableId) {
  if (!variableId) return;
  state.variableId.value = variableId;
  state.open.value = true;
}

export function closeVariableInspector() {
  state.open.value = false;
}

// True while the closing dialog gives the focus back to what opened it: nobody moved there with the keyboard.
let returning = false;
export const focusReturns = () => returning;
export function returnFocus(run) {
  returning = true;
  try { run(); } finally { returning = false; }
}

export function useVariableInspector() {
  return { inspectorOpen: state.open, inspectorVariableId: state.variableId };
}
