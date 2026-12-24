<script setup>
import { inject } from 'vue';
import ColumnField from '../../components/fields/ColumnField.vue';
import EngineFields from '../../components/fields/EngineFields.vue';

const { blandAltmanXVariable, blandAltmanYVariable } = inject('analysisContext');
</script>

<template>
  <ColumnField id="bland-altman-x" name="blandAltmanXVariable" label="blandAltmanMethodX" help="blandAltmanVariable" kind="numeric" required :exclude="[blandAltmanYVariable]" />
  <ColumnField id="bland-altman-y" name="blandAltmanYVariable" label="blandAltmanMethodY" help="blandAltmanVariable" kind="numeric" required :exclude="[blandAltmanXVariable]" />
  <EngineFields id="bland-altman" of="blandAltman" />
</template>
