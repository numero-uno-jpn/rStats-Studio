<script setup>
import { inject } from 'vue';

// Settings form moved unchanged from App.vue; values come from App's analysisContext.
const {
  dataset, multivariateCaAxis1, multivariateCaAxis2, multivariateCaColumns, multivariateCaCoordinateType, multivariateCaDimensions, multivariateCaNaAction, multivariateCaRows, multivariateCaSupColumns, multivariateCaSupRows, multivariateCenter, multivariateClusters, multivariateDiag, multivariateDistance, multivariateHang, multivariateHeight, multivariateKmeansAlgorithm, multivariateKmeansCenters, multivariateKmeansIterMax, multivariateKmeansNstart, multivariateKmeansX, multivariateKmeansY, multivariateLabelVariable, multivariateLdaCV, multivariateLdaDimen, multivariateLdaGrouping, multivariateLdaNaAction, multivariateLdaNewdata, multivariateLdaPredictors, multivariateLdaPrior, multivariateLdaTol, multivariateLinkage, multivariateManovaIntercept, multivariateManovaNaAction, multivariateManovaTol, multivariateMdsAdd, multivariateMdsDimensions, multivariateMdsDistance, multivariateMdsMinkowskiP, multivariateMdsXRet, multivariateMembers, multivariateMethod, multivariateMinkowskiP, multivariatePC1, multivariatePC2, multivariatePcBiplot, multivariatePlotScale, multivariatePredictors, multivariateRank, multivariateResponses, multivariateScale, multivariateSeed, multivariateSilhouette, multivariateTol, multivariateUpper, multivariateVariables, numericColumnVariables, t,
} = inject('analysisContext');
</script>

<template>
    <div class="form-field"><label for="multivariate-method">{{ t('multivariateMethod') }}</label><select id="multivariate-method" v-model="multivariateMethod"><option value="pca">{{ t('multivariatePca') }}</option><option value="cluster">{{ t('multivariateCluster') }}</option><option value="kmeans">{{ t('multivariateKmeans') }}</option><option value="manova">{{ t('multivariateManova') }}</option><option value="lda">{{ t('multivariateLda') }}</option><option value="ca">{{ t('multivariateCa') }}</option><option value="mds">{{ t('multivariateMds') }}</option></select></div>
    <fieldset v-if="!['manova','lda','ca'].includes(multivariateMethod)" class="form-field"><legend>{{ t('multivariateVariables') }}</legend><label v-for="v in numericColumnVariables.filter(v => v.role !== 'id')" :key="v.id" class="checkbox-field"><input v-model="multivariateVariables" type="checkbox" :value="v.id"> {{ v.label || v.name }}</label></fieldset>
    <p v-if="multivariateMethod!=='lda'" class="form-hint">{{ t('multivariateCompleteCaseHint') }}</p>
    <template v-if="multivariateMethod==='pca'">
      <label class="checkbox-field"><input v-model="multivariateCenter" type="checkbox"> {{ t('multivariateCenter') }}</label>
      <label class="checkbox-field"><input id="multivariate-scale" v-model="multivariateScale" type="checkbox"> {{ t('multivariateScale') }}</label>
      <div class="form-field"><label for="multivariate-rank">{{ t('multivariateRank') }}</label><input id="multivariate-rank" v-model="multivariateRank" type="number" min="1" step="1" :placeholder="t('automatic')"></div>
      <div class="form-field"><label for="multivariate-tol">{{ t('multivariateTolerance') }}</label><input id="multivariate-tol" v-model="multivariateTol" type="number" min="0" step="any" :placeholder="t('none')"></div>
      <div class="form-grid two-columns">
        <div class="form-field"><label for="multivariate-pc1">{{ t('multivariatePC1') }}</label><input id="multivariate-pc1" v-model.number="multivariatePC1" type="number" min="1" step="1"></div>
        <div class="form-field"><label for="multivariate-pc2">{{ t('multivariatePC2') }}</label><input id="multivariate-pc2" v-model.number="multivariatePC2" type="number" min="1" step="1"></div>
      </div>
      <div class="form-field"><label for="multivariate-plot-scale">{{ t('multivariatePlotScale') }}</label><input id="multivariate-plot-scale" v-model.number="multivariatePlotScale" type="number" step="any"></div>
      <label class="checkbox-field"><input v-model="multivariatePcBiplot" type="checkbox"> {{ t('multivariatePcBiplot') }}</label>
    </template>
    <template v-else-if="multivariateMethod==='cluster'">
      <div class="form-field"><label for="multivariate-label-variable">{{ t('multivariateLabelVariable') }}</label><select id="multivariate-label-variable" v-model="multivariateLabelVariable"><option value="">{{ t('automatic') }}</option><option v-for="v in dataset.variables.filter(v => !multivariateVariables.includes(v.id))" :key="v.id" :value="v.id">{{ v.label || v.name }}</option></select></div>
      <div class="form-field"><label for="multivariate-distance">{{ t('multivariateDistance') }}</label><select id="multivariate-distance" v-model="multivariateDistance"><option v-for="value in ['euclidean','maximum','manhattan','canberra','binary','minkowski']" :key="value" :value="value">{{ value }}</option></select></div>
      <div v-if="multivariateDistance==='minkowski'" class="form-field"><label for="multivariate-minkowski-p">{{ t('multivariateMinkowskiP') }}</label><input id="multivariate-minkowski-p" v-model.number="multivariateMinkowskiP" type="number" min="0.0000001" step="any"></div>
      <div class="form-field"><label for="multivariate-linkage">{{ t('multivariateLinkage') }}</label><select id="multivariate-linkage" v-model="multivariateLinkage"><option v-for="value in ['ward.D','ward.D2','single','complete','average','mcquitty','median','centroid']" :key="value" :value="value">{{ value }}</option></select></div>
      <div class="form-field"><label for="multivariate-clusters">{{ t('multivariateClusters') }}</label><input id="multivariate-clusters" v-model="multivariateClusters" type="number" min="1" step="1" :placeholder="t('none')"></div>
      <div class="form-field"><label for="multivariate-height">{{ t('multivariateHeight') }}</label><input id="multivariate-height" v-model="multivariateHeight" type="number" step="any" :placeholder="t('none')"></div>
      <div class="form-field"><label for="multivariate-members">{{ t('multivariateMembers') }}</label><input id="multivariate-members" v-model="multivariateMembers" type="text" placeholder="e.g. 2,1,3,1"></div>
      <div class="form-field"><label for="multivariate-hang">{{ t('multivariateHang') }}</label><input id="multivariate-hang" v-model.number="multivariateHang" type="number" step="any"></div>
      <label class="checkbox-field"><input v-model="multivariateDiag" type="checkbox"> {{ t('multivariateDiag') }}</label>
      <label class="checkbox-field"><input v-model="multivariateUpper" type="checkbox"> {{ t('multivariateUpper') }}</label>
      <label class="checkbox-field"><input v-model="multivariateSilhouette" type="checkbox"> {{ t('multivariateSilhouette') }}</label>
    </template>
    <template v-else-if="multivariateMethod==='kmeans'">
      <div class="form-grid two-columns">
        <div class="form-field"><label for="multivariate-kmeans-centers">{{ t('multivariateKmeansCenters') }}</label><input id="multivariate-kmeans-centers" v-model.number="multivariateKmeansCenters" type="number" min="1" step="1"></div>
        <div class="form-field"><label for="multivariate-kmeans-algorithm">{{ t('multivariateKmeansAlgorithm') }}</label><select id="multivariate-kmeans-algorithm" v-model="multivariateKmeansAlgorithm"><option v-for="value in ['Hartigan-Wong','Lloyd','Forgy','MacQueen']" :key="value" :value="value">{{ value }}</option></select></div>
      </div>
      <div class="form-grid two-columns">
        <div class="form-field"><label for="multivariate-kmeans-iter">{{ t('multivariateKmeansIterMax') }}</label><input id="multivariate-kmeans-iter" v-model.number="multivariateKmeansIterMax" type="number" min="1" step="1"></div>
        <div class="form-field"><label for="multivariate-kmeans-nstart">{{ t('multivariateKmeansNstart') }}</label><input id="multivariate-kmeans-nstart" v-model.number="multivariateKmeansNstart" type="number" min="1" step="1"></div>
      </div>
      <div class="form-field"><label for="multivariate-seed">{{ t('multivariateSeed') }}</label><input id="multivariate-seed" v-model="multivariateSeed" type="number" min="0" max="2147483647" step="1" :placeholder="t('automatic')"><small>{{ t('multivariateSeedHint') }}</small></div>
      <div class="form-grid two-columns">
        <div class="form-field"><label for="multivariate-kmeans-x">{{ t('xAxis') }}</label><select id="multivariate-kmeans-x" v-model="multivariateKmeansX"><option v-for="v in dataset.variables.filter(v => multivariateVariables.includes(v.id))" :key="v.id" :value="v.id">{{ v.label || v.name }}</option></select></div>
        <div class="form-field"><label for="multivariate-kmeans-y">{{ t('yAxis') }}</label><select id="multivariate-kmeans-y" v-model="multivariateKmeansY"><option v-for="v in dataset.variables.filter(v => multivariateVariables.includes(v.id))" :key="v.id" :value="v.id">{{ v.label || v.name }}</option></select></div>
      </div>
      <div class="form-field"><label for="multivariate-label-variable">{{ t('multivariateLabelVariable') }}</label><select id="multivariate-label-variable" v-model="multivariateLabelVariable"><option value="">{{ t('automatic') }}</option><option v-for="v in dataset.variables.filter(v => !multivariateVariables.includes(v.id))" :key="v.id" :value="v.id">{{ v.label || v.name }}</option></select></div>
      <label class="checkbox-field"><input v-model="multivariateSilhouette" type="checkbox"> {{ t('multivariateSilhouette') }}</label>
    </template>
<template v-else-if="multivariateMethod==='mds'">
      <div class="form-field"><label for="multivariate-mds-distance">{{ t('multivariateMdsDistance') }}</label><select id="multivariate-mds-distance" v-model="multivariateMdsDistance"><option v-for="value in ['euclidean','maximum','manhattan','canberra','binary','minkowski']" :key="value" :value="value">{{ value }}</option></select></div>
      <div v-if="multivariateMdsDistance==='minkowski'" class="form-field"><label for="multivariate-mds-p">{{ t('multivariateMdsMinkowskiP') }}</label><input id="multivariate-mds-p" v-model.number="multivariateMdsMinkowskiP" type="number" min="0.0000001" step="any"></div>
      <div class="form-field"><label for="multivariate-mds-dimensions">{{ t('multivariateMdsDimensions') }}</label><input id="multivariate-mds-dimensions" v-model.number="multivariateMdsDimensions" type="number" min="1" step="1"></div>
      <div class="form-field"><label for="multivariate-label-variable">{{ t('multivariateLabelVariable') }}</label><select id="multivariate-label-variable" v-model="multivariateLabelVariable"><option value="">{{ t('automatic') }}</option><option v-for="v in dataset.variables.filter(v => !multivariateVariables.includes(v.id))" :key="v.id" :value="v.id">{{ v.label || v.name }}</option></select></div>
      <label class="checkbox-field"><input id="multivariate-mds-add" v-model="multivariateMdsAdd" type="checkbox"> {{ t('multivariateMdsAdd') }}</label>
      <label class="checkbox-field"><input id="multivariate-mds-xret" v-model="multivariateMdsXRet" type="checkbox"> {{ t('multivariateMdsXRet') }}</label>
      <p class="form-hint">{{ t('multivariateMdsHint') }}</p>
    </template>
    <template v-else-if="multivariateMethod==='ca'">
      <div class="form-field"><label for="multivariate-ca-rows">{{ t('multivariateCaRows') }}</label><select id="multivariate-ca-rows" v-model="multivariateCaRows"><option v-for="v in dataset.variables.filter(v => v.role !== 'id' && (v.role === 'nominal' || v.role === 'ordinal' || ['factor','text','boolean'].includes(v.type)))" :key="v.id" :value="v.id">{{ v.label || v.name }}</option></select></div>
      <div class="form-field"><label for="multivariate-ca-columns">{{ t('multivariateCaColumns') }}</label><select id="multivariate-ca-columns" v-model="multivariateCaColumns"><option v-for="v in dataset.variables.filter(v => v.id !== multivariateCaRows && v.role !== 'id' && (v.role === 'nominal' || v.role === 'ordinal' || ['factor','text','boolean'].includes(v.type)))" :key="v.id" :value="v.id">{{ v.label || v.name }}</option></select></div>
      <div class="form-field"><label for="multivariate-ca-na">{{ t('multivariateCaNaAction') }}</label><select id="multivariate-ca-na" v-model="multivariateCaNaAction"><option value="omit">omit</option><option value="fail">fail</option></select></div>
      <div class="form-field"><label for="multivariate-ca-dimensions">{{ t('multivariateCaDimensions') }}</label><input id="multivariate-ca-dimensions" v-model.number="multivariateCaDimensions" type="number" min="1" step="1"></div>
      <div class="form-field"><label for="multivariate-ca-coordinate-type">{{ t('multivariateCaCoordinateType') }}</label><select id="multivariate-ca-coordinate-type" v-model="multivariateCaCoordinateType"><option v-for="value in ['standard','principal','symmetric','rowprincipal','colprincipal','symbiplot','rowgab','colgab','rowgreen','colgreen']" :key="value" :value="value">{{ value }}</option></select></div>
      <div class="form-grid two-columns"><div class="form-field"><label for="multivariate-ca-axis1">{{ t('multivariateCaAxis1') }}</label><input id="multivariate-ca-axis1" v-model.number="multivariateCaAxis1" type="number" min="1" step="1"></div><div class="form-field"><label for="multivariate-ca-axis2">{{ t('multivariateCaAxis2') }}</label><input id="multivariate-ca-axis2" v-model="multivariateCaAxis2" type="number" min="1" step="1" :placeholder="t('automatic')"></div></div>
      <details class="advanced-options"><summary>{{ t('advancedOptions') }}</summary><div class="form-field"><label for="multivariate-ca-sup-rows">{{ t('multivariateCaSupRows') }}</label><input id="multivariate-ca-sup-rows" v-model="multivariateCaSupRows" type="text" placeholder="e.g. 3, 5"></div><div class="form-field"><label for="multivariate-ca-sup-columns">{{ t('multivariateCaSupColumns') }}</label><input id="multivariate-ca-sup-columns" v-model="multivariateCaSupColumns" type="text" placeholder="e.g. 2, 4"></div><small>{{ t('multivariateCaAdvancedHint') }}</small></details>
      <p class="form-hint">{{ t('multivariateCaHint') }}</p>
    </template>
    <template v-else-if="multivariateMethod==='lda'">
      <div class="form-field"><label for="multivariate-lda-grouping">{{ t('multivariateLdaGrouping') }}</label><select id="multivariate-lda-grouping" v-model="multivariateLdaGrouping"><option v-for="v in dataset.variables.filter(v => v.role !== 'id' && (v.role === 'nominal' || !['number','integer'].includes(v.type)))" :key="v.id" :value="v.id">{{ v.label || v.name }}</option></select></div>
      <fieldset class="form-field"><legend>{{ t('multivariateLdaPredictors') }}</legend><label v-for="v in numericColumnVariables.filter(v => v.id !== multivariateLdaGrouping && v.role !== 'id')" :key="v.id" class="checkbox-field"><input v-model="multivariateLdaPredictors" type="checkbox" :value="v.id"> {{ v.label || v.name }}</label></fieldset>
      <div class="form-field"><label for="multivariate-lda-tol">{{ t('multivariateLdaTolerance') }}</label><input id="multivariate-lda-tol" v-model="multivariateLdaTol" type="number" min="0.000000000001" step="any"></div>
      <div class="form-field"><label for="multivariate-lda-prior">{{ t('multivariateLdaPrior') }}</label><input id="multivariate-lda-prior" v-model="multivariateLdaPrior" type="text" placeholder="e.g. 0.5, 0.5"></div>
      <div class="form-field"><label for="multivariate-lda-na">{{ t('multivariateLdaNaAction') }}</label><select id="multivariate-lda-na" v-model="multivariateLdaNaAction"><option value="omit">omit</option><option value="exclude">exclude</option><option value="fail">fail</option></select></div>
      <div class="form-field"><label for="multivariate-lda-dimen">{{ t('multivariateLdaDimen') }}</label><input id="multivariate-lda-dimen" v-model="multivariateLdaDimen" type="number" min="1" step="1" :placeholder="t('automatic')"></div>
      <label class="checkbox-field"><input id="multivariate-lda-cv" v-model="multivariateLdaCV" type="checkbox"> {{ t('multivariateLdaCV') }}</label>
      <div class="form-field"><label for="multivariate-lda-newdata">{{ t('multivariateLdaNewdata') }}</label><textarea id="multivariate-lda-newdata" v-model="multivariateLdaNewdata" rows="4" spellcheck="false" :placeholder="t('multivariateLdaNewdataPlaceholder')"></textarea><small>{{ t('multivariateLdaNewdataHint') }} · {{ multivariateLdaPredictors.map(id => dataset.variables.find(v => v.id === id)).filter(Boolean).map(v => v.label || v.name).join(', ') }}</small></div>
      <p class="form-hint">{{ t('multivariateLdaHint') }}</p>
    </template>
    <template v-else>
      <fieldset class="form-field"><legend>{{ t('multivariateResponses') }}</legend><label v-for="v in numericColumnVariables.filter(v => v.role !== 'id')" :key="v.id" :for="'manova-response-' + v.id" class="checkbox-field"><input :id="'manova-response-' + v.id" v-model="multivariateResponses" type="checkbox" :value="v.id"> {{ v.label || v.name }}</label></fieldset>
      <fieldset class="form-field"><legend>{{ t('multivariatePredictors') }}</legend><label v-for="v in dataset.variables.filter(v => !multivariateResponses.includes(v.id) && v.role !== 'id')" :key="v.id" :for="'manova-predictor-' + v.id" class="checkbox-field"><input :id="'manova-predictor-' + v.id" v-model="multivariatePredictors" type="checkbox" :value="v.id"> {{ v.label || v.name }}</label></fieldset>
      <div class="form-field"><label for="multivariate-manova-tol">{{ t('multivariateManovaTolerance') }}</label><input id="multivariate-manova-tol" v-model="multivariateManovaTol" type="number" min="0" step="any"></div>
      <div class="form-field"><label for="multivariate-manova-na">{{ t('multivariateManovaNaAction') }}</label><select id="multivariate-manova-na" v-model="multivariateManovaNaAction"><option value="omit">omit</option><option value="exclude">exclude</option><option value="fail">fail</option></select></div>
      <label class="checkbox-field"><input v-model="multivariateManovaIntercept" type="checkbox"> {{ t('multivariateManovaIntercept') }}</label>
      <p class="form-hint">{{ t('multivariateManovaHint') }}</p>
    </template>

</template>
