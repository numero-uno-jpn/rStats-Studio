// Whether the page is being printed: what is folded on the screen is then shown whole (components/ResultTable.vue).
import { nextTick, ref } from 'vue';

export const printing = ref(false);
if (typeof window !== 'undefined') {
  window.addEventListener('beforeprint', () => { printing.value = true; });
  window.addEventListener('afterprint', () => { printing.value = false; });
}

/** Prints the page. It is drawn anew first: from a click, print() takes the page before a change made in `beforeprint`. */
export async function printPage() {
  printing.value = true;
  await nextTick();
  window.print();
}
