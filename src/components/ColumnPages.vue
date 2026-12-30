<script setup>
// The columns of a list in the page or in a dialog: few are shown as they are; many get a search by name, a frame that
// scrolls and a page of them at a time. The slot draws the `items` it is given.
import { computed } from 'vue';
import { columnPickerLabel } from '../i18n/column-picker.js';
import { MANY_COLUMNS } from '../services/many-columns.js';
import { useColumnPages } from '../composables/useColumnPages.js';

const props = defineProps({
  items: { type: Array, required: true },
  namesOf: { type: Function, default: (item) => [item.name, item.label] },
  locale: { type: String, default: 'en' },
  height: { type: String, default: '20rem' },
});
const L = computed(() => columnPickerLabel(props.locale));
const number = (value) => new Intl.NumberFormat(props.locale).format(value);
const { words, found, shown, next, more } = useColumnPages(() => props.items, (item) => props.namesOf(item));
</script>

<template>
  <slot v-if="items.length <= MANY_COLUMNS" :items="items" />
  <div v-else class="column-pages">
    <div class="column-pages-tools">
      <input v-model="words" type="search" class="ui-input" autocomplete="off" :aria-label="L('filter')" :placeholder="L('filter')" @keydown.enter.prevent>
      <span role="status">{{ L('found', { found: number(found.length), total: number(items.length) }) }}</span>
    </div>
    <div class="column-pages-list" :style="{ maxHeight: height }">
      <slot :items="shown" />
      <p v-if="!found.length">{{ L('noMatch') }}</p>
      <button v-if="next > 0" type="button" class="ui-button ui-button--secondary column-pages-more" @click="more">{{ L('more', { n: number(next) }) }}</button>
    </div>
  </div>
</template>

<style scoped>
.column-pages { display: grid; gap: 8px; min-width: 0; }
.column-pages-tools { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 12px; font-size: 14px; color: var(--theme-text-secondary); font-variant-numeric: tabular-nums; }
.column-pages-tools input { flex: 1 1 10rem; min-width: 0; }
.column-pages-list { min-width: 0; padding: 8px; overflow-y: auto; border: 1px solid var(--theme-input-border); border-radius: 8px; }
.column-pages-list p { margin: 0; color: var(--theme-text-secondary); }
.column-pages-more { display: block; margin: 8px auto 0; }
</style>
