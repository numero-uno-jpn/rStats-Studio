<script setup>
const props = defineProps({
  blocks: { type: Array, default: () => [] },
  locale: { type: String, default: 'en' },
});
function display(value) {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'number') {
    return new Intl.NumberFormat(props.locale, { maximumFractionDigits: 6 }).format(value);
  }
  return String(value);
}
</script>

<template>
  <div v-if="blocks.length" class="structured-results" aria-label="Statistical results">
    <template v-for="(block, index) in blocks" :key="index">
      <h3 v-if="block.type === 'title'" class="structured-result-title">{{ block.text }}</h3>
      <p v-else-if="block.type === 'line'" class="structured-result-line">{{ block.text }}</p>
      <section v-else-if="block.type === 'fields'" class="structured-result-fields">
        <h4 v-if="block.title">{{ block.title }}</h4>
        <dl><template v-for="(row, rowIndex) in block.rows || []" :key="rowIndex"><dt>{{ row.label }}</dt><dd>{{ display(row.value) }}</dd></template></dl>
      </section>
      <section v-else-if="block.type === 'table'" class="structured-result-table">
        <h4 v-if="block.title">{{ block.title }}</h4>
        <div class="result-table-wrap"><table class="result-table">
          <thead><tr><th v-if="block.rowNames?.length"></th><th v-for="(column, colIndex) in block.columns || []" :key="colIndex">{{ column }}</th></tr></thead>
          <tbody><tr v-for="(cells, rowIndex) in block.cells || []" :key="rowIndex"><th v-if="block.rowNames?.length" scope="row">{{ block.rowNames[rowIndex] }}</th><td v-for="(cell, colIndex) in cells" :key="colIndex">{{ display(cell) }}</td></tr></tbody>
        </table></div>
      </section>
      <section v-else-if="block.type === 'list'" class="structured-result-list">
        <h4 v-if="block.title">{{ block.title }}</h4><ul><li v-for="(item, itemIndex) in block.items || []" :key="itemIndex">{{ item }}</li></ul>
      </section>
      <p v-else-if="block.type === 'note'" class="structured-result-note">{{ block.text }}</p>
    </template>
  </div>
  <p v-else class="formatted-result-empty">No concise result is available for this output.</p>
</template>
