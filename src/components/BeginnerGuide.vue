<script setup>
// A beginner guide to the method of the current analysis (src/data/beginner-guides/): what it answers and when
// to use it first, the rest folded. The texts of one language are one file, loaded when a guide is first shown.
import { computed, ref, useId, watch } from 'vue';
import { beginnerGuideMessages } from '../i18n/help/beginner-guide.js';
import { guideLocale } from '../services/beginner-guides.js';

const props = defineProps({
  /** Concept ids, the one that fits the settings first. */
  concepts: { type: Array, required: true },
  locale: { type: String, required: true },
});

const files = import.meta.glob('../data/beginner-guides/locales/*.json', { import: 'default' });
const copy = computed(() => beginnerGuideMessages[props.locale] ?? beginnerGuideMessages.en);
const fieldId = useId();
const entries = ref(null); // Map: concept id → texts, in the current language
const failed = ref(false);
const chosen = ref('');

watch(() => props.locale, async (locale) => {
  entries.value = null;
  failed.value = false;
  try {
    const { entries: list } = await files[`../data/beginner-guides/locales/${guideLocale(locale)}.json`]();
    if (props.locale === locale) entries.value = new Map(list.map((entry) => [entry.id, entry]));
  } catch {
    if (props.locale === locale) failed.value = true;
  }
}, { immediate: true });

// Other settings may call for another method: show that one.
watch(() => props.concepts.join(' '), () => { [chosen.value] = props.concepts; }, { immediate: true });

const entry = computed(() => entries.value?.get(chosen.value));
</script>

<template>
  <div class="beginner-guide" :data-concept="chosen">
    <p v-if="failed" role="alert">{{ copy.failed }}</p>
    <p v-else-if="!entry" role="status">{{ copy.loading }}</p>
    <template v-else>
      <div v-if="concepts.length > 1" class="beginner-guide-choice">
        <label :for="fieldId">{{ copy.method }}</label>
        <select :id="fieldId" v-model="chosen">
          <option v-for="id in concepts" :key="id" :value="id">{{ entries.get(id)?.title }}</option>
        </select>
      </div>
      <strong v-else class="beginner-guide-title">{{ entry.title }}</strong>
      <p>{{ entry.summary }}</p>
      <h4>{{ copy.question }}</h4>
      <p>{{ entry.question }}</p>
      <h4>{{ copy.whenToUse }}</h4>
      <ul><li v-for="item in entry.whenToUse" :key="item">{{ item }}</li></ul>
      <details v-for="part in ['assumptions', 'interpretation', 'cautions', 'alternatives']" :key="part" :data-part="part">
        <summary>{{ copy[part] }}</summary>
        <ul><li v-for="item in entry[part]" :key="item">{{ item }}</li></ul>
      </details>
    </template>
  </div>
</template>
