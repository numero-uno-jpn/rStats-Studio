<script setup>
// One of the app's icons by meaning (components/icons.js), hidden from assistive technology: the button or text
// next to it carries the name. It takes the size and colour of the text (1em, currentColor).
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { icons } from './icons.js';

defineProps({ name: { type: String, required: true } });
</script>

<template>
  <FontAwesomeIcon :icon="icons[name]" class="app-icon" aria-hidden="true" focusable="false" />
</template>

<style scoped>
.app-icon { width: 1em; height: 1em; vertical-align: -0.125em; }
</style>
