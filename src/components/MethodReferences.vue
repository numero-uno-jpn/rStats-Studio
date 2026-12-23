<script setup>
// The literature behind the current analysis (src/data/references/, from rStats.js), grouped by what each work is
// to the method. The works and the notes in the current language load when the list is first shown.
import { computed, ref, watch } from 'vue';
import { methodReferenceMessages } from '../i18n/help/method-references.js';
import { REFERENCE_ROLES, citation, workLinks } from '../services/method-references.js';

const props = defineProps({
  /** { id, role } of each work (referencesFor in services/method-references.js). */
  references: { type: Array, required: true },
  locale: { type: String, required: true },
});

const noteFiles = import.meta.glob('../data/references/notes/*.json', { import: 'default' });
const copy = computed(() => methodReferenceMessages[props.locale] ?? methodReferenceMessages.en);
const loaded = ref(null); // { works, notes }
const failed = ref(false);

watch(() => props.locale, async (locale) => {
  loaded.value = null;
  failed.value = false;
  try {
    const [{ default: works }, notes] = await Promise.all([import('../data/references/works.json'), noteFiles[`../data/references/notes/${locale}.json`]()]);
    if (props.locale === locale) loaded.value = { works, notes };
  } catch {
    if (props.locale === locale) failed.value = true;
  }
}, { immediate: true });

const groups = computed(() => REFERENCE_ROLES.map((role, index) => ({
  role, label: copy.value.roles[index], ids: props.references.filter((item) => item.role === role).map((item) => item.id),
})).filter((group) => group.ids.length));
// `code` in a note
const pieces = (note) => note.split('`').map((text, index) => ({ text, code: index % 2 === 1 }));
</script>

<template>
  <div class="method-references">
    <p v-if="failed" role="alert">{{ copy.failed }}</p>
    <p v-else-if="!loaded" role="status">{{ copy.loading }}</p>
    <template v-for="group in groups" v-else :key="group.role">
      <h4>{{ group.label }}</h4>
      <ul>
        <li v-for="id in group.ids" :key="id" :data-work="id">
          <span lang="en">{{ citation(loaded.works[id]) }}</span>
          <template v-for="link in workLinks(loaded.works[id])" :key="link.url">{{ ' ' }}<a :href="link.url" target="_blank" rel="noopener noreferrer">{{ link.label }}</a></template>
          <details v-if="loaded.notes[id]">
            <summary>{{ copy.about }}</summary>
            <p><template v-for="(piece, index) in pieces(loaded.notes[id])" :key="index"><code v-if="piece.code">{{ piece.text }}</code><template v-else>{{ piece.text }}</template></template></p>
          </details>
        </li>
      </ul>
    </template>
  </div>
</template>
