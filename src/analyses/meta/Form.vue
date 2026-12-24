<script setup>
import { computed, inject } from 'vue';
import CheckField from '../../components/fields/CheckField.vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import ColumnField from '../../components/fields/ColumnField.vue';
import MoreOptions from '../../components/fields/MoreOptions.vue';
import NumberField from '../../components/fields/NumberField.vue';
import NumberListField from '../../components/fields/NumberListField.vue';
import TextField from '../../components/fields/TextField.vue';
import { optionText } from '../../i18n/options/index.js';

const context = inject('analysisContext');
const { locale, metaBinaryAdvancedOptionsJson, metaBinaryMeasure, metaBinaryMethod, metaBinaryPooledTo, metaBinaryTo, metaBinaryUseGroupSizes, metaEffectVariable, metaInputMode, metaSeVariable, metaStudyVariable } = context;
const O = computed(() => optionText(locale.value));
// The names of the correction above; its notes are about the results of single studies.
const pooledCorrections = computed(() => ['none', 'only0', 'if0all', 'all'].map((value) => ({ value, name: O.value(`choice.metaBinaryTo.${value}`) })));
// Written by hand in an earlier version: shown while it holds something, since it still counts.
const handWritten = computed(() => !['', '{}'].includes(metaBinaryAdvancedOptionsJson.value.trim()));
// The columns the chosen measure needs: the same rule as run.js.
const personTime = computed(() => metaBinaryMethod.value === 'MH' && ['IRR', 'IRD'].includes(metaBinaryMeasure.value));
const groupSizes = computed(() => metaBinaryMethod.value === 'MH' && !personTime.value && metaBinaryUseGroupSizes.value);
const columns = computed(() => (personTime.value ? ['X1', 'T1', 'X2', 'T2'] : groupSizes.value ? ['Ai', 'N1', 'Ci', 'N2'] : ['Ai', 'Bi', 'Ci', 'Di']));
const usedBeside = (column) => [...columns.value.filter((item) => item !== column).map((item) => context[`metaBinary${item}Variable`].value), metaStudyVariable.value].filter(Boolean);
</script>

<template>
  <p class="form-hint">{{ O('meta.missing') }}</p>
  <ChoiceField id="meta-input-mode" name="metaInputMode" label="metaInputMode" :values="['continuous', 'binary']" />
  <template v-if="metaInputMode === 'continuous'">
    <ColumnField id="meta-effect-variable" name="metaEffectVariable" label="metaEffectVariable" kind="numeric" required />
    <ColumnField id="meta-se-variable" name="metaSeVariable" label="metaSeVariable" kind="numeric" required :exclude="[metaEffectVariable]" />
    <ColumnField id="meta-study-variable" name="metaStudyVariable" label="metaStudyLabel" empty="automatic" :exclude="[metaEffectVariable, metaSeVariable]" />
    <ChoiceField id="meta-tau-method" name="metaTauMethod" label="metaTauMethod" :values="['REML', 'DL', 'PM', 'ML', 'SJ', 'HE', 'EB', 'HS']" code />
    <ChoiceField id="meta-random-ci" name="metaRandomCiMethod" label="metaRandomCiMethod" :values="['classic', 'HK']" code />
    <CheckField id="meta-exponentiate" name="metaExponentiate" label="metaExponentiate" help="exponentiate" />
    <CheckField id="meta-prediction" name="metaPrediction" label="metaPredictionInterval" />
    <NumberField id="meta-confidence" name="metaConfidence" label="metaConfidence" help="confidence" :min="0.5" :max="0.999" :step="0.01" level />
    <MoreOptions>
      <ChoiceField id="meta-tau-ci" name="metaTauCiMethod" label="metaTauCiMethod" :values="['QP', 'J', 'BJ']" code />
    </MoreOptions>
  </template>
  <template v-else>
    <ChoiceField id="meta-binary-method" name="metaBinaryMethod" label="metaBinaryMethod" :values="['MH', 'Peto']" />
    <ChoiceField v-if="metaBinaryMethod === 'MH'" id="meta-binary-measure" name="metaBinaryMeasure" label="metaBinaryMeasure" :values="['OR', 'RR', 'RD', 'IRR', 'IRD']" code />
    <CheckField v-if="metaBinaryMethod === 'MH' && !personTime" id="meta-binary-group-sizes" name="metaBinaryUseGroupSizes" label="metaBinaryUseGroupSizes" />
    <div class="option-grid">
      <ColumnField v-for="column in columns" :id="`meta-binary-${column.toLowerCase()}`" :key="column" :name="`metaBinary${column}Variable`" :label="`metaBinary${column}`" :help="`metaBinary${{ A: 'Events', C: 'Events', X: 'Events', B: 'NonEvents', D: 'NonEvents', N: 'Total', T: 'Time' }[column[0]]}`" kind="numeric" required :exclude="usedBeside(column)" />
    </div>
    <ColumnField id="meta-study-variable-binary" name="metaStudyVariable" label="metaStudyLabel" empty="automatic" :exclude="columns.map((column) => context[`metaBinary${column}Variable`].value)" />
    <NumberField id="meta-binary-level" name="metaBinaryLevel" label="metaBinaryLevel" help="confidence" :min="0.5" :max="0.999" :step="0.01" level />
    <MoreOptions>
      <ChoiceField id="meta-binary-to" name="metaBinaryTo" :label-text="O('label.metaBinaryTo')" :values="['only0', 'if0all', 'all', 'none']" code />
      <NumberField v-if="metaBinaryTo !== 'none'" id="meta-binary-add" name="metaBinaryAdd" :label-text="O('label.metaBinaryAdd')" :min="0" :step="0.1" />
      <CheckField id="meta-binary-drop00" name="metaBinaryDrop00" :label-text="O('label.metaBinaryDrop00')" />
      <ChoiceField id="meta-binary-pooled-to" name="metaBinaryPooledTo" :label-text="O('label.metaBinaryPooledTo')" :values="pooledCorrections" />
      <NumberField v-if="metaBinaryPooledTo !== 'none'" id="meta-binary-pooled-add" name="metaBinaryPooledAdd" :label-text="O('label.metaBinaryPooledAdd')" :min="0" :step="0.1" />
      <CheckField id="meta-binary-pooled-drop00" name="metaBinaryPooledDrop00" :label-text="O('label.metaBinaryPooledDrop00')" />
      <CheckField v-if="metaBinaryMethod === 'MH' && ['OR', 'IRR'].includes(metaBinaryMeasure)" id="meta-binary-correct" name="metaBinaryCorrect" label="metaBinaryCorrect" />
      <CheckField id="meta-binary-flip" name="metaBinaryFlip" label="metaBinaryFlip" />
      <NumberListField id="meta-binary-plim" name="metaBinaryPlim" :label-text="O('label.metaBinaryPlim')" :items="[O('metaBinaryPlim.min'), O('metaBinaryPlim.max')]" json />
      <TextField v-if="handWritten" id="meta-binary-options" name="metaBinaryAdvancedOptionsJson" label="metaBinaryAdvancedOptions" :rows="2" json />
    </MoreOptions>
  </template>
</template>
