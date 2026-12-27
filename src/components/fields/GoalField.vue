<script setup>
// What is asked about three or more groups or measurements, one question at a time (docs/UI_SPECIFICATION.ja.md §86). What a goal needs
// (the group to compare with, the order) is asked for below it, in the slot of its name.
import FormField from './FormField.vue';
import { GROUP_GOALS } from '../../services/group-choices.js';

defineProps({ goal: { type: String, required: true }, words: { type: String, required: true }, O: { type: Function, required: true } });
defineEmits(['update:goal']);
</script>

<template>
  <FormField id="groups-goal" :label="O('label.groupsGoal')" help="groupsGoal" group>
    <div id="groups-goal" class="groups-goal">
      <div v-for="value in GROUP_GOALS" :key="value">
        <label>
          <input type="radio" name="groups-goal" :value="value" :checked="goal === value" @change="$emit('update:goal', value)">
          <span>{{ O(`goal.${words}.${value}`) }}<small>{{ O(`goal.${words}.${value}.note`) }}</small></span>
        </label>
        <div v-if="goal === value && $slots[value]" class="groups-goal-more"><slot :name="value" /></div>
      </div>
    </div>
  </FormField>
</template>

<style scoped>
.groups-goal label { display: flex; align-items: flex-start; gap: 8px; min-height: 44px; margin: 0; padding: 4px 0; color: var(--theme-text-primary); font-size: 14px; font-weight: 500; line-height: 1.6; }
.groups-goal input { flex: none; width: 18px; height: 18px; margin: 2px 0 0; }
.groups-goal small { display: block; color: var(--theme-text-secondary); font-size: 14px; font-weight: 400; }
.groups-goal-more { margin: 4px 0 8px 26px; }
</style>
