<script setup>
// The (i) of a setting outside the analysis forms (Table 1, charts); the texts are in i18n/setting-tips.js.
import InfoTip from './InfoTip.vue';
import { optionText } from '../i18n/options/index.js';
import { settingTip } from '../i18n/setting-tips.js';

defineProps({ name: { type: String, required: true }, label: { type: String, required: true }, locale: { type: String, default: 'en' } });
</script>

<template>
  <InfoTip :label="optionText(locale)('about', { name: label })" :text="settingTip(locale, name)" hover />
</template>
