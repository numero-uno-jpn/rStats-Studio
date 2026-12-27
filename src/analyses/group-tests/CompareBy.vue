<script setup>
// Means or ranks, and why an ordered scale has ranks only.
import ChoiceField from '../../components/fields/ChoiceField.vue';

defineProps({ by: { type: String, required: true }, values: { type: Array, required: true }, rankOnly: { type: Boolean, default: false }, O: { type: Function, required: true } });
defineEmits(['update:by']);
</script>

<template>
  <ChoiceField id="compare-by" :model-value="by" :label-text="O('label.compareBy')" help="compareBy" set="compareBy" :values="values" @update:model-value="$emit('update:by', $event)">
    <p v-if="rankOnly && values.length === 1" class="option-field-note">{{ O('compareBy.rankOnly') }}</p>
  </ChoiceField>
</template>
