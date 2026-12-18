<script setup>
// "Resume…": the works saved in this browser, newest first. Each can be opened, renamed or deleted;
// the work open in this tab is marked. Opening or deleting is decided by the caller (useWorkSession).
import { computed, nextTick, ref, watch } from 'vue';
import { workMessages } from '../i18n/app-copy.js';
import { formatExactTime, formatRelativeTime } from '../services/relative-time.js';

const props = defineProps({
  open: { type: Boolean, default: false },
  works: { type: Array, default: () => [] },
  currentId: { type: String, default: null },
  locale: { type: String, default: 'en' },
});
const emit = defineEmits(['open-work', 'rename', 'delete', 'close']);
const copy = computed(() => workMessages[props.locale] || workMessages.en);
const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? '');
const element = ref(null);
const now = ref(Date.now());
const count = (value) => new Intl.NumberFormat(props.locale).format(value ?? 0);

watch(() => props.open, async (open) => {
  if (open) {
    now.value = Date.now();
    await nextTick();
    if (!element.value?.open) element.value?.showModal();
    element.value?.querySelector('.resume-open, .resume-close')?.focus();
  } else if (element.value?.open) {
    element.value.close();
  }
});

function rename(work, event) {
  emit('rename', work, event.target.value);
}
</script>

<template>
  <dialog ref="element" class="resume-dialog m-auto w-[min(44rem,calc(100vw-2rem))] rounded-xl border border-line bg-surface p-0 font-sans text-fg"
    aria-labelledby="resume-title" @cancel.prevent="emit('close')">
    <div v-if="open" class="flex h-[min(36rem,85vh)] flex-col gap-3 p-6">
      <h2 id="resume-title" class="m-0 text-xl font-bold leading-snug">{{ copy.resumeTitle }}</h2>
      <p class="m-0 ui-help">{{ works.length ? copy.resumeIntro : copy.resumeEmpty }}</p>
      <ul v-if="works.length" class="resume-list m-0 flex min-h-0 list-none flex-col gap-2 overflow-auto p-0">
        <li v-for="work in works" :key="work.id" class="resume-item rounded-md border border-line p-3" :class="{ 'resume-item--current': work.id === currentId }" :data-work-id="work.id">
          <div class="flex flex-wrap items-center gap-2">
            <label class="sr-only" :for="'resume-name-' + work.id">{{ copy.name }}</label>
            <input :id="'resume-name-' + work.id" class="resume-name ui-input min-w-0 flex-1" :value="work.name" maxlength="120" @change="rename(work, $event)">
            <span v-if="work.id === currentId" class="resume-current text-sm font-bold">{{ copy.current }}</span>
          </div>
          <p class="m-0 mt-1 text-sm text-fg-muted">
            {{ work.datasetName }} · {{ fill(copy.rowsColumns, { rows: count(work.rows), columns: count(work.columns) }) }} · {{ fill(copy.blocks, { n: count(work.blocks) }) }}
            · <time :datetime="work.savedAt" :title="formatExactTime(work.savedAt, locale)">{{ formatRelativeTime(work.savedAt, locale, now) }}<span class="sr-only"> ({{ formatExactTime(work.savedAt, locale) }})</span></time>
          </p>
          <div class="mt-2 flex justify-end gap-2">
            <button type="button" class="resume-delete ui-button ui-button--secondary" @click="emit('delete', work)">{{ copy.delete }}</button>
            <button type="button" class="resume-open ui-button ui-button--primary" @click="emit('open-work', work)">{{ copy.open }}</button>
          </div>
        </li>
      </ul>
      <div class="flex justify-end">
        <button type="button" class="resume-close ui-button ui-button--secondary" @click="emit('close')">{{ copy.close }}</button>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.resume-dialog { box-shadow: 0 24px 60px var(--theme-shadow-large); }
.resume-dialog::backdrop { background: rgb(13 28 47 / 0.45); }
.resume-item--current { border-color: var(--theme-brand-primary); background: color-mix(in srgb, var(--theme-brand-primary) 8%, var(--theme-bg-primary)); }
</style>
