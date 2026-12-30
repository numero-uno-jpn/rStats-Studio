// A list of columns narrowed by name and drawn a page at a time (services/many-columns.js).
import { computed, ref, watch } from 'vue';
import { nameMatcher, PAGE } from '../services/many-columns.js';

/** `items`: a getter of the list; `namesOf(item)`: the names it is found by. */
export function useColumnPages(items, namesOf = (item) => [item.name, item.label]) {
  const words = ref('');
  const limit = ref(PAGE);
  const found = computed(() => {
    const matches = nameMatcher(words.value);
    return words.value.trim() ? items().filter((item) => matches(...namesOf(item))) : items();
  });
  watch(words, () => { limit.value = PAGE; });
  const shown = computed(() => (found.value.length > limit.value ? found.value.slice(0, limit.value) : found.value));
  const next = computed(() => Math.min(PAGE, found.value.length - shown.value.length));
  return { words, found, shown, next, more: () => { limit.value += PAGE; }, restart: () => { limit.value = PAGE; } };
}
