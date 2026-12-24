<script setup>
// Choosing several fitted models of the Notebook (anova of nested models): checkboxes, and the chosen ones in the order they
// are compared, reordered with SortableList. The value is the list of card IDs.
import { computed } from 'vue';
import SortableList from '../components/SortableList.vue';
import { columnPickerLabel } from '../i18n/column-picker.js';
import { moveItem } from '../services/sortable.js';

const props = defineProps({
  id: { type: String, required: true },
  modelValue: { type: Array, default: () => [] },
  models: { type: Array, required: true }, // { id, label }
  label: { type: String, required: true },
  goneLabel: { type: String, default: '' }, // stands for a chosen card that was deleted; it can only be taken out
  locale: { type: String, default: 'en' },
});
const emit = defineEmits(['update:modelValue']);
const L = computed(() => columnPickerLabel(props.locale));
const chosen = computed(() => props.modelValue.map((id) => props.models.find((model) => model.id === id)).filter(Boolean));
const gone = computed(() => props.modelValue.filter((id) => !props.models.some((model) => model.id === id)));
const toggle = (id) => emit('update:modelValue', props.modelValue.includes(id) ? props.modelValue.filter((item) => item !== id) : [...props.modelValue, id]);
</script>

<template>
  <div :id="id" class="model-list-picker" role="group" :aria-label="label">
    <label v-for="model in models" :key="model.id"><input type="checkbox" :value="model.id" :checked="modelValue.includes(model.id)" @change="toggle(model.id)"> <span>{{ model.label }}</span></label>
    <label v-for="id in gone" :key="id" class="model-gone"><input type="checkbox" checked @change="toggle(id)"> <span>{{ goneLabel }}</span></label>
    <template v-if="chosen.length > 1">
      <p><strong>{{ L('chosenModels') }}</strong> ({{ L('order.models') }})</p>
      <SortableList :items="chosen" :item-key="(model) => model.id" :item-label="(model) => model.label" :label="L('chosenModels')" :locale="locale"
        @move="(from, to) => emit('update:modelValue', moveItem(chosen.map((model) => model.id), from, to))">
        <template #default="{ item: model, index }"><span>{{ index + 1 }}. {{ model.label }}</span></template>
      </SortableList>
    </template>
  </div>
</template>

<style scoped>
.model-list-picker { max-width: 40rem; font-size: 14px; }
.model-list-picker label { display: flex; align-items: center; gap: 10px; min-height: 44px; margin: 0; font-weight: 400; overflow-wrap: anywhere; cursor: pointer; }
.model-list-picker input { flex: none; width: 20px; height: 20px; margin: 0; accent-color: var(--theme-brand-primary); }
.model-list-picker input:focus-visible { outline: 3px solid var(--dads-focus); outline-offset: 2px; }
.model-list-picker p { margin: 6px 0; }
</style>
