// The behaviour shared by the dialogs that choose from many things (AnalysisBrowser.vue, ChartTypeBrowser.vue; their
// look is components/browser.css): the search box gets focus, ↓/↑ move through the choices, Enter takes the first one
// found, Escape or a click outside closes and returns to the button.
import { nextTick, ref, watch } from 'vue';

/**
 * @param onShow what to reset before it opens @param first the id Enter chooses, or undefined
 * @param choose (id) @param choices the selector of the buttons ↓/↑ move through @param first page's area id
 */
export function useBrowserDialog({ onShow = () => {}, first, choose, choices }) {
  const open = ref(false);
  const area = ref('common');
  const search = ref('');
  const trigger = ref(null);
  const searchInput = ref(null);
  const panel = ref(null);
  const content = ref(null);

  // The page scrolls beside the areas; on a narrow screen the whole dialog does.
  watch([area, search], () => { for (const element of [content.value, content.value?.parentElement]) if (element) element.scrollTop = 0; }, { flush: 'post' });

  let opener = null;
  /** `from`: the button that opened it, when it is not `trigger`: the focus goes back there. */
  async function show(from = null) {
    opener = from;
    search.value = '';
    area.value = 'common';
    onShow();
    open.value = true;
    await nextTick();
    if (!panel.value?.open) panel.value?.showModal();
    searchInput.value?.focus();
  }
  function hide() {
    if (!open.value) return;
    panel.value?.close();
    open.value = false;
    (opener?.isConnected ? opener : trigger.value)?.focus();
  }
  async function showArea(id) {
    search.value = '';
    area.value = id;
    await nextTick();
    // On a narrow screen the pressed button is gone: go on at the top of the new page.
    if (document.activeElement === document.body || !document.activeElement?.checkVisibility?.()) content.value?.focus({ preventScroll: true });
  }
  function moveFocus(event, step) {
    const list = [...(content.value?.querySelectorAll(choices) ?? [])];
    if (!list.length) return;
    event.preventDefault();
    const at = list.indexOf(document.activeElement);
    if (at === 0 && step < 0) { searchInput.value?.focus(); return; }
    list[at < 0 ? (step > 0 ? 0 : list.length - 1) : Math.min(list.length - 1, at + step)].focus();
  }
  function onKeydown(event) {
    if (event.isComposing) return; // the keys belong to the input method (Japanese, Chinese, Korean)
    if (event.key === 'ArrowDown') moveFocus(event, 1);
    else if (event.key === 'ArrowUp') moveFocus(event, -1);
    else if (event.key === 'Enter' && event.target === searchInput.value && first()) {
      event.preventDefault();
      choose(first());
    }
  }
  // A click on the backdrop reaches the dialog element itself (its content covers the rest).
  function onPanelClick(event) {
    if (event.target === panel.value) hide();
  }
  return { open, area, search, trigger, searchInput, panel, content, show, hide, showArea, onKeydown, onPanelClick };
}
