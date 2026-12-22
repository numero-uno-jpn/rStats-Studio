<script setup>
// rstats-ui's help: plain text with `code` parts.
import { splitUiInlineCode } from '@numero-uno-jpn/rstats-ui';

defineProps({ text: { type: String, default: '' } });
</script>

<template><template v-for="(part, index) in splitUiInlineCode(text)" :key="index"><code v-if="part.code">{{ part.text }}</code><template v-else>{{ part.text }}</template></template></template>
