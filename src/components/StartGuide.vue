<script setup>
// The first screen, above the overview: the work saved last, and, until it is closed or data are brought in, what the
// app is for and how to begin (docs/UI_SPECIFICATION.ja.md §90).
import { computed } from 'vue';
import { startText } from '../i18n/start-guide.js';
import { formatExactTime, formatRelativeTime } from '../services/relative-time.js';
import AppIcon from './AppIcon.vue';

const props = defineProps({
  locale: { type: String, required: true },
  guide: { type: Boolean, default: false },
  // The saved works, the latest first: [{ id, name, savedAt }].
  works: { type: Array, default: () => [] },
});
const emit = defineEmits(['action', 'resume', 'others', 'close']);
const T = computed(() => startText(props.locale));
const last = computed(() => props.works[0] ?? null);
</script>

<template>
  <section class="start-guide" :aria-label="T(guide ? 'title' : 'last')">
    <button type="button" class="start-guide-close icon-close" :aria-label="T('close')" :title="T('close')" @click="emit('close')"><AppIcon name="close" /></button>
    <div v-if="last" class="start-guide-last">
      <p><strong>{{ T('last') }}</strong> {{ last.name }} <small :title="formatExactTime(last.savedAt, locale)">{{ formatRelativeTime(last.savedAt, locale) }}</small></p>
      <div class="start-guide-ways">
        <button type="button" class="ui-button ui-button--primary" data-start="resume" @click="emit('resume', last)">{{ T('resume') }}</button>
        <button v-if="works.length > 1" type="button" class="ui-button ui-button--text" data-start="others" @click="emit('others')">{{ T('others') }}</button>
      </div>
    </div>
    <div v-if="guide" class="start-guide-about">
      <h3>{{ T('title') }}</h3>
      <p>{{ T('about') }}</p>
      <p>{{ T('sampleNow') }}</p>
      <div class="start-guide-ways">
        <button type="button" class="ui-button" :class="last ? 'ui-button--secondary' : 'ui-button--primary'" data-start="file" @click="emit('action', 'import-data')">{{ T('file') }}</button>
        <button type="button" class="ui-button ui-button--secondary" data-start="paste" @click="emit('action', 'paste-data')">{{ T('paste') }}</button>
        <button type="button" class="ui-button ui-button--secondary" data-start="sample" @click="emit('action', 'try-sample')">{{ T('sample') }}</button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.start-guide { position: relative; margin-bottom: 20px; padding: 16px; border: 1px solid var(--theme-border-hover); border-radius: 8px; color: var(--theme-text-primary); font-size: 14px; line-height: 1.7; }
.start-guide-close { position: absolute; top: 8px; right: 8px; }
.start-guide p, .start-guide h3 { margin: 0; }
.start-guide h3 { margin-bottom: 4px; padding-right: 40px; font-size: 16px; }
.start-guide-last p { padding-right: 40px; overflow-wrap: anywhere; }
.start-guide-last strong { margin-right: 6px; }
.start-guide-last small { margin-left: 6px; color: var(--theme-text-secondary); font-size: 14px; }
.start-guide-last + .start-guide-about { margin-top: 16px; padding-top: 16px; border-top: 1px solid var(--theme-border); }
.start-guide-last + .start-guide-about h3 { padding-right: 0; }
.start-guide-ways { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
</style>
