// A field that takes its value when the entry is finished (@change: Enter, or leaving the field) shows the stored value
// until then. When something else renders its form meanwhile (a figure drawn again, a calculation that ends), the stored
// value would replace what is being typed. Such a field writes :value="unlessTyping(id, value)".
let field = null;

const keyOf = ({ id, dataset }) => id || dataset?.cell;

/** The text being typed in the field with this id (or data-cell), else the value. */
export const unlessTyping = (key, value) => (field?.isConnected && keyOf(field) === key ? field.value : value);

/** Called once at the start. On the way down, so before the handlers of the field itself. */
export function watchTyping(root = document) {
  root.addEventListener('input', ({ target }) => { field = target; }, true);
  for (const end of ['change', 'blur']) root.addEventListener(end, () => { field = null; }, true);
}
