<script setup>
// Under the run button while an analysis takes longer than a moment: how long it has been, and a button that stops it.
import { onBeforeUnmount, ref } from 'vue';
import { runStatusMessages } from '../i18n/app-copy.js';

const props = defineProps({ locale: { type: String, required: true } });
const emit = defineEmits(['cancel']);
const started = performance.now();
const seconds = ref(0);
const shown = ref(false);
const timer = setInterval(() => {
  shown.value = true;
  seconds.value = Math.floor((performance.now() - started) / 1000);
}, 500);
onBeforeUnmount(() => clearInterval(timer));
const copy = () => runStatusMessages[props.locale] ?? runStatusMessages.en;
</script>

<template>
  <div v-if="shown" class="run-progress">
    <span class="ui-help">{{ copy().running }} <span aria-hidden="true">{{ copy().seconds.replace('{n}', seconds) }}</span></span>
    <button type="button" class="ui-button ui-button--secondary" @click="emit('cancel')">{{ copy().stop }}</button>
  </div>
</template>

<style scoped>
.run-progress { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px 12px; margin-top: 10px; }
</style>
