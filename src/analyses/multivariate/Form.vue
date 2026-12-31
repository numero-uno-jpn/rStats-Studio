<script setup>
import { computed, inject, ref, watch } from 'vue';
import CheckField from '../../components/fields/CheckField.vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import ColumnField from '../../components/fields/ColumnField.vue';
import IndexListField from '../../components/fields/IndexListField.vue';
import MoreOptions from '../../components/fields/MoreOptions.vue';
import NumberField from '../../components/fields/NumberField.vue';
import NumberListField from '../../components/fields/NumberListField.vue';
import TextField from '../../components/fields/TextField.vue';
import ColumnListPicker from '../../components/ColumnListPicker.vue';
import { optionText } from '../../i18n/options/index.js';
import { orderedLevels } from '../../services/data-definitions.js';
import { usedRows } from '../../services/used-rows.js';

const {
  dataset, locale, multivariateCanonicalFirst, multivariateCanonicalSecond, multivariateMcaSupplementary, multivariateMcaVariables, multivariateCaColumns, multivariateCaRows, multivariateClusters, multivariateDistance, multivariateHeight, multivariateKmeansX, multivariateKmeansY, multivariateLdaGrouping, multivariateLdaPredictors, multivariateMdsDistance, multivariateMethod, multivariatePredictors, multivariateResponses, multivariateVariables, t,
} = inject('analysisContext');
const O = computed(() => optionText(locale.value));
const DISTANCES = ['euclidean', 'manhattan', 'maximum', 'canberra', 'binary', 'minkowski'];
const nameOf = (variable) => variable.label || variable.name;
const columnsOf = (ids) => ids.map((id) => dataset.value.variables.find((variable) => variable.id === id)).filter(Boolean);
const methods = computed(() => [['pca', 'multivariatePca'], ['cluster', 'multivariateCluster'], ['kmeans', 'multivariateKmeans'], ['mds', 'multivariateMds'], ['ca', 'multivariateCa'], ['mca', ''], ['cancor', ''], ['lda', 'multivariateLda'], ['manova', 'multivariateManova']]
  .map(([value, key]) => ({ value, name: key ? t(key) : O.value(`choice.multivariateMethod.${value}`), note: O.value(`choice.multivariateMethod.${value}.note`) })));
const isCategory = (variable) => variable.role !== 'id' && (['nominal', 'ordinal'].includes(variable.role) || ['factor', 'text', 'boolean'].includes(variable.type));
const categories = computed(() => dataset.value.variables.filter(isCategory));
const groupings = computed(() => dataset.value.variables.filter((variable) => variable.role !== 'id' && (['nominal', 'ordinal'].includes(variable.role) || !['number', 'integer'].includes(variable.type))));
const unused = (ids) => dataset.value.variables.filter((variable) => !ids.includes(variable.id)).map((variable) => variable.id);

// The categories of one column in the order run.js numbers them, in the rows where both columns have a value.
const blank = (value) => value === null || value === undefined || value === '';
const caLevels = (id) => {
  const [rows, columns] = columnsOf([multivariateCaRows.value, multivariateCaColumns.value]);
  if (!rows || !columns) return [];
  const own = id === rows.id ? rows : columns;
  return orderedLevels(own, usedRows(dataset.value).filter((row) => !blank(row[rows.name]) && !blank(row[columns.name])).map((row) => row[own.name]));
};
const caRowLevels = computed(() => caLevels(multivariateCaRows.value));
const caColumnLevels = computed(() => caLevels(multivariateCaColumns.value));
const caAxes = computed(() => Math.max(1, Math.min(caRowLevels.value.length, caColumnLevels.value.length) - 1));
// The classes in the order lda() has them (the text of the values, sorted), which is that of the prior probabilities.
const classes = computed(() => {
  const [grouping] = columnsOf([multivariateLdaGrouping.value]);
  return grouping ? [...new Set(usedRows(dataset.value).map((row) => row[grouping.name]).filter((value) => !blank(value)).map(String))].sort() : [];
});
// A tree is cut by the number of groups or by a height: run.js takes exactly one of them.
const cutBy = ref(String(multivariateHeight.value ?? '') === '' ? 'k' : 'h');
watch([multivariateHeight, multivariateClusters], ([height, clusters]) => { if (String(height ?? '') !== '') cutBy.value = 'h'; else if (String(clusters ?? '') !== '') cutBy.value = 'k'; });
function chooseCut(value) {
  cutBy.value = value;
  if (value === 'h') multivariateClusters.value = '';
  else { multivariateHeight.value = ''; multivariateClusters.value = '3'; }
}
</script>

<template>
  <ChoiceField id="multivariate-method" name="multivariateMethod" label="multivariateMethod" :values="methods" />
  <ColumnListPicker v-if="!['manova', 'lda', 'ca', 'mca', 'cancor'].includes(multivariateMethod)" id="multivariate-variables" v-model="multivariateVariables" kind="variables" :min="2" required :label="t('multivariateVariables')" :dataset="dataset" :locale="locale" />
  <template v-if="multivariateMethod === 'pca'">
    <CheckField id="multivariate-scale" name="multivariateScale" label="multivariateScale" />
    <div class="option-grid">
      <NumberField id="multivariate-pc1" name="multivariatePC1" label="multivariatePC1" :min="1" :step="1" />
      <NumberField id="multivariate-pc2" name="multivariatePC2" label="multivariatePC2" :min="1" :step="1" />
    </div>
    <MoreOptions>
      <CheckField id="multivariate-center" name="multivariateCenter" label="multivariateCenter" />
      <div class="option-grid">
        <NumberField id="multivariate-rank" name="multivariateRank" label="multivariateRank" :min="1" :step="1" empty="automatic" />
        <NumberField id="multivariate-tol" name="multivariateTol" label="multivariateTolerance" :min="0" empty="none" />
      </div>
      <NumberField id="multivariate-plot-scale" name="multivariatePlotScale" label="multivariatePlotScale" />
      <CheckField id="multivariate-pc-biplot" name="multivariatePcBiplot" label="multivariatePcBiplot" />
    </MoreOptions>
  </template>
  <template v-else-if="multivariateMethod === 'cluster'">
    <ChoiceField id="multivariate-distance" name="multivariateDistance" label="multivariateDistance" help="distance" set="distance" :values="DISTANCES" code />
    <NumberField v-if="multivariateDistance === 'minkowski'" id="multivariate-minkowski-p" name="multivariateMinkowskiP" label="multivariateMinkowskiP" help="minkowskiP" :min="0.0000001" />
    <ChoiceField id="multivariate-linkage" name="multivariateLinkage" label="multivariateLinkage" :values="['ward.D2', 'complete', 'average', 'single', 'mcquitty', 'median', 'centroid', 'ward.D']" code />
    <ChoiceField id="multivariate-cut-by" :model-value="cutBy" :label-text="O('label.cutBy')" help="cutBy" set="cutBy" :values="['k', 'h']" @update:model-value="chooseCut" />
    <NumberField v-if="cutBy === 'k'" id="multivariate-clusters" name="multivariateClusters" label="multivariateClusters" required :min="1" :step="1" />
    <NumberField v-else id="multivariate-height" name="multivariateHeight" label="multivariateHeight" required />
    <ColumnField id="multivariate-label-variable" name="multivariateLabelVariable" label="multivariateLabelVariable" :variables="dataset.variables" :exclude="multivariateVariables" empty="automatic" with-id />
    <CheckField id="multivariate-silhouette" name="multivariateSilhouette" label="multivariateSilhouette" />
    <MoreOptions>
      <NumberListField id="multivariate-members" name="multivariateMembers" label="multivariateMembers" example="2, 1, 3, 1" empty="none" />
      <NumberField id="multivariate-hang" name="multivariateHang" label="multivariateHang" />
      <CheckField id="multivariate-diag" name="multivariateDiag" label="multivariateDiag" />
      <CheckField id="multivariate-upper" name="multivariateUpper" label="multivariateUpper" />
    </MoreOptions>
  </template>
  <template v-else-if="multivariateMethod === 'kmeans'">
    <div class="option-grid">
      <NumberField id="multivariate-kmeans-centers" name="multivariateKmeansCenters" label="multivariateKmeansCenters" help="multivariateClusters" required :min="1" :step="1" />
      <NumberField id="multivariate-kmeans-nstart" name="multivariateKmeansNstart" label="multivariateKmeansNstart" :min="1" :step="1" />
    </div>
    <NumberField id="multivariate-seed" name="multivariateSeed" label="multivariateSeed" :min="0" :max="2147483647" :step="1" empty="automatic"><p class="option-field-note">{{ t('multivariateSeedHint') }}</p></NumberField>
    <ColumnField id="multivariate-kmeans-x" name="multivariateKmeansX" :label-text="O('label.multivariateKmeansX')" :variables="columnsOf(multivariateVariables)" :exclude="[multivariateKmeansY]" />
    <ColumnField id="multivariate-kmeans-y" name="multivariateKmeansY" :label-text="O('label.multivariateKmeansY')" :variables="columnsOf(multivariateVariables)" :exclude="[multivariateKmeansX]" />
    <ColumnField id="multivariate-label-variable" name="multivariateLabelVariable" label="multivariateLabelVariable" :variables="dataset.variables" :exclude="multivariateVariables" empty="automatic" with-id />
    <CheckField id="multivariate-silhouette" name="multivariateSilhouette" label="multivariateSilhouette" />
    <MoreOptions>
      <ChoiceField id="multivariate-kmeans-algorithm" name="multivariateKmeansAlgorithm" label="multivariateKmeansAlgorithm" :values="['Hartigan-Wong', 'Lloyd', 'Forgy', 'MacQueen']" />
      <NumberField id="multivariate-kmeans-iter" name="multivariateKmeansIterMax" label="multivariateKmeansIterMax" help="maxit" :min="1" :step="1" />
    </MoreOptions>
  </template>
  <template v-else-if="multivariateMethod === 'mds'">
    <ChoiceField id="multivariate-mds-distance" name="multivariateMdsDistance" label="multivariateMdsDistance" help="distance" set="distance" :values="DISTANCES" code />
    <NumberField v-if="multivariateMdsDistance === 'minkowski'" id="multivariate-mds-p" name="multivariateMdsMinkowskiP" label="multivariateMdsMinkowskiP" help="minkowskiP" :min="0.0000001" />
    <NumberField id="multivariate-mds-dimensions" name="multivariateMdsDimensions" label="multivariateMdsDimensions" :min="1" :step="1" />
    <ColumnField id="multivariate-label-variable" name="multivariateLabelVariable" label="multivariateLabelVariable" :variables="dataset.variables" :exclude="multivariateVariables" empty="automatic" with-id />
    <MoreOptions>
      <CheckField id="multivariate-mds-add" name="multivariateMdsAdd" label="multivariateMdsAdd" />
      <CheckField id="multivariate-mds-xret" name="multivariateMdsXRet" label="multivariateMdsXRet" />
    </MoreOptions>
  </template>
  <template v-else-if="multivariateMethod === 'ca'">
    <ColumnField id="multivariate-ca-rows" name="multivariateCaRows" label="multivariateCaRows" kind="category" :variables="categories" :exclude="[multivariateCaColumns]" required />
    <ColumnField id="multivariate-ca-columns" name="multivariateCaColumns" label="multivariateCaColumns" kind="category" :variables="categories" :exclude="[multivariateCaRows]" required />
    <NumberField id="multivariate-ca-dimensions" name="multivariateCaDimensions" label="multivariateCaDimensions" :min="1" :max="caAxes" :step="1" />
    <ChoiceField id="multivariate-ca-coordinate-type" name="multivariateCaCoordinateType" label="multivariateCaCoordinateType" :values="['symmetric', 'rowprincipal', 'colprincipal', 'symbiplot', 'principal', 'standard', 'rowgab', 'colgab', 'rowgreen', 'colgreen']" code />
    <div v-if="caAxes > 1" class="option-grid">
      <NumberField id="multivariate-ca-axis1" name="multivariateCaAxis1" label="multivariateCaAxis1" :min="1" :max="caAxes" :step="1" />
      <NumberField id="multivariate-ca-axis2" name="multivariateCaAxis2" label="multivariateCaAxis2" :min="1" :max="caAxes" :step="1" empty="automatic" />
    </div>
    <MoreOptions>
      <ChoiceField id="multivariate-ca-na" name="multivariateCaNaAction" label="multivariateCaNaAction" help="na" set="na" :values="['omit', 'fail']" code />
      <IndexListField id="multivariate-ca-sup-rows" name="multivariateCaSupRows" :label-text="O('label.caSupRows')" :items="caRowLevels" />
      <IndexListField id="multivariate-ca-sup-columns" name="multivariateCaSupColumns" :label-text="O('label.caSupColumns')" help="multivariateCaSupRows" :items="caColumnLevels" />
    </MoreOptions>
  </template>
  <template v-else-if="multivariateMethod === 'mca'">
    <ColumnListPicker id="multivariate-mca-variables" v-model="multivariateMcaVariables" kind="factors" :min="2" required :label="O('label.multivariateMcaVariables')" :hint="O('field.multivariateMcaVariables')" :dataset="dataset" :locale="locale" />
    <ColumnListPicker id="multivariate-mca-supplementary" v-model="multivariateMcaSupplementary" kind="factors" foldable :label="O('label.multivariateMcaSupplementary')" :hint="O('field.multivariateMcaSupplementary')" :accepts="{ ids: unused(multivariateMcaVariables), reason: 'used' }" :dataset="dataset" :locale="locale" />
    <NumberField id="multivariate-mca-dimensions" name="multivariateMcaDimensions" label="multivariateCaDimensions" help="multivariateCaDimensions" :min="1" :max="5" :step="1" />
    <MoreOptions>
      <ChoiceField id="multivariate-mca-lambda" name="multivariateMcaLambda" :label-text="O('label.multivariateMcaLambda')" :values="['adjusted', 'indicator', 'Burt']" />
    </MoreOptions>
  </template>
  <template v-else-if="multivariateMethod === 'cancor'">
    <ColumnListPicker id="multivariate-canonical-first" v-model="multivariateCanonicalFirst" kind="covariates" :min="1" required :label="O('label.multivariateCanonicalFirst')" :hint="O('field.multivariateCanonicalFirst')" :accepts="{ ids: unused(multivariateCanonicalSecond), reason: 'used' }" :dataset="dataset" :locale="locale" />
    <ColumnListPicker id="multivariate-canonical-second" v-model="multivariateCanonicalSecond" kind="covariates" :min="1" required :label="O('label.multivariateCanonicalSecond')" :hint="O('field.multivariateCanonicalSecond')" :accepts="{ ids: unused(multivariateCanonicalFirst), reason: 'used' }" :dataset="dataset" :locale="locale" />
  </template>
  <template v-else-if="multivariateMethod === 'lda'">
    <ColumnField id="multivariate-lda-grouping" name="multivariateLdaGrouping" label="multivariateLdaGrouping" kind="category" :variables="groupings" required />
    <ColumnListPicker id="multivariate-lda-predictors" v-model="multivariateLdaPredictors" kind="predictors" :min="1" required :label="t('multivariatePredictors')" :hint="O('field.multivariateLdaPredictors')" :accepts="{ ids: unused([multivariateLdaGrouping]), reason: 'used' }" :dataset="dataset" :locale="locale" />
    <CheckField id="multivariate-lda-cv" name="multivariateLdaCV" label="multivariateLdaCV" />
    <TextField id="multivariate-lda-newdata" name="multivariateLdaNewdata" label="multivariateLdaNewdata" :rows="4" :example="t('multivariateLdaNewdataPlaceholder')" :note="columnsOf(multivariateLdaPredictors).map(nameOf).join(', ')" />
    <MoreOptions>
      <NumberListField id="multivariate-lda-prior" name="multivariateLdaPrior" :label-text="O('label.ldaPrior')" :items="classes" />
      <NumberField id="multivariate-lda-dimen" name="multivariateLdaDimen" label="multivariateLdaDimen" :min="1" :step="1" empty="automatic" />
      <ChoiceField id="multivariate-lda-na" name="multivariateLdaNaAction" label="multivariateLdaNaAction" help="na" set="na" :values="['omit', 'exclude', 'fail']" code />
      <NumberField id="multivariate-lda-tol" name="multivariateLdaTol" label="multivariateLdaTolerance" :min="0.000000000001" />
    </MoreOptions>
  </template>
  <template v-else>
    <ColumnListPicker id="multivariate-responses" v-model="multivariateResponses" kind="variables" :min="2" required :label="t('multivariateResponses')" :dataset="dataset" :locale="locale" />
    <ColumnListPicker id="multivariate-predictors" v-model="multivariatePredictors" kind="predictors" order="sequential" :min="1" required :label="t('multivariatePredictors')" :accepts="{ ids: unused(multivariateResponses), reason: 'used' }" :dataset="dataset" :locale="locale" />
    <MoreOptions>
      <ChoiceField id="multivariate-manova-na" name="multivariateManovaNaAction" label="multivariateManovaNaAction" help="na" set="na" :values="['omit', 'exclude', 'fail']" code />
      <CheckField id="multivariate-manova-intercept" name="multivariateManovaIntercept" label="multivariateManovaIntercept" />
      <NumberField id="multivariate-manova-tol" name="multivariateManovaTol" label="multivariateManovaTolerance" :min="0" />
    </MoreOptions>
  </template>
  <p v-if="!['lda', 'mca'].includes(multivariateMethod)" class="form-hint">{{ t('multivariateCompleteCaseHint') }}</p>
</template>
