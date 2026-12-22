<script setup>
// The tests that fit a Table 1 row as a list of choices: the recommended one first, those advised against in a group of
// their own at the end. The reason is shown under a discouraged test once it is chosen; choosing it is not hindered.
// Used behind a p-value (TestPicker) and in the wizard.
import { computed } from 'vue';
import { discouragedReason, testOptions } from '../services/table-one-wizard.js';

const props = defineProps({
  // The radio buttons' group name, unique in the page.
  name: { type: String, required: true },
  // testContext() of the row, and the test it uses now ('none' for no test).
  context: { type: Object, required: true },
  current: { type: String, default: 'none' },
  label: { type: Function, required: true },
});
const emit = defineEmits(['choose']);
const options = computed(() => testOptions(props.context, props.current));
const groups = computed(() => [
  { key: 'sound', tests: [...options.value.sound, 'none'] },
  { key: 'discouraged', title: props.label('tableOneDiscouraged'), tests: options.value.discouraged },
].filter((group) => group.tests.length));
const nameOf = (test) => props.label(test === 'none' ? 'tableOneTestNone' : 'tableOneTest.' + test);
const reasonOf = (test) => (test === props.current ? discouragedReason(test, props.context) : null);
</script>

<template>
  <div class="test-choices" role="radiogroup" :aria-label="label('tableOneTest')">
    <div v-for="group in groups" :key="group.key" class="test-choices-group" :data-group="group.key">
      <p v-if="group.title" class="test-choices-title">{{ group.title }}</p>
      <div v-for="test in group.tests" :key="test">
        <label class="test-choice"><input type="radio" :name="name" :value="test" :checked="test === current" @change="emit('choose', test)">
          <span>{{ nameOf(test) }} <strong v-if="test === options.recommended" class="test-choice-badge">{{ label('tableOneRecommended') }}</strong></span></label>
        <p v-if="reasonOf(test)" class="test-choice-reason" role="status">{{ label(reasonOf(test)) }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.test-choices { display: grid; gap: 6px; }
.test-choices p { margin: 0; }
.test-choices-group + .test-choices-group { padding-top: 6px; border-top: 1px solid var(--line); }
.test-choices-title { color: var(--theme-text-secondary); font-size: 13px; font-weight: 700; }
.test-choice { display: flex; align-items: flex-start; gap: 8px; padding: 5px 0; cursor: pointer; }
.test-choice input { flex: none; margin-top: 4px; }
.test-choice-badge { margin-left: 4px; padding: 1px 6px; border: 1px solid currentColor; border-radius: 999px; color: var(--theme-success); font-size: 12px; white-space: nowrap; }
.test-choice-reason { padding: 0 0 6px 24px; color: var(--theme-text-secondary); font-size: 13px; line-height: 1.5; }
</style>
