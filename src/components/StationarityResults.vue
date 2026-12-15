<script setup>
import { computed } from 'vue';
import { createTranslator } from '../i18n/messages.js';
const props=defineProps({
  d:{type:Number,required:true},D:{type:Number,required:true},frequency:{type:Number,required:true},
  observed:{type:Number,required:true},missing:{type:Number,required:true},tests:{type:Object,required:true},
  orderName:{type:String,default:''},onApply:{type:Function,default:null},locale:{type:String,default:'en'},
});
const t=computed(()=>createTranslator(props.locale));
const dTest=computed(()=>({kpss:'KPSS',adf:'ADF',pp:'Phillips–Perron'}[props.tests.d]||props.tests.d));
const seasonalTest=computed(()=>({seas:t.value('stationSeasonalityStrength'),ocsb:'OCSB'}[props.tests.seasonal]||t.value('stationNotSeasonal')));
</script>
<template>
  <section class="station-results" aria-labelledby="station-results-title">
    <h3 id="station-results-title">{{ t('stationResultsTitle') }}</h3>
    <p class="station-hint">{{ t('stationInterpretationHint') }}</p>
    <dl class="station-stats">
      <div><dt>{{ t('stationNonseasonalD') }}</dt><dd>{{ d }}</dd></div>
      <div><dt>{{ t('stationSeasonalD') }}</dt><dd>{{ D }}</dd></div>
      <div><dt>{{ t('etsFrequency') }}</dt><dd>{{ frequency }}</dd></div>
      <div><dt>{{ t('decompObservations') }}</dt><dd>{{ observed }}</dd></div>
      <div><dt>{{ t('stationMissingOmitted') }}</dt><dd>{{ missing }}</dd></div>
      <div><dt>{{ t('etsOrderVariable') }}</dt><dd>{{ orderName || t('arimaWorksheetOrder') }}</dd></div>
    </dl>
    <h4>{{ t('stationTestsUsed') }}</h4>
    <dl class="station-tests">
      <div><dt>{{ t('stationNonseasonalTest') }}</dt><dd>{{ dTest }} · {{ tests.type }} · α={{ tests.alpha }} · max d={{ tests.maxD }}</dd></div>
      <div><dt>{{ t('stationSeasonalTest') }}</dt><dd>{{ seasonalTest }} · max D={{ tests.maxSeasonalD }}</dd></div>
    </dl>
    <p class="station-hint">{{ t('stationOrderHint') }}</p>
    <button v-if="onApply" type="button" class="station-apply" @click="onApply({ d, D, frequency })">{{ t('stationApplyToArima') }}</button>
  </section>
</template>
<style scoped>
.station-results{margin-top:1.5rem;border-top:1px solid var(--border,#d8dee8);padding-top:1.25rem}
.station-results h3{margin:0;font-size:1rem}
.station-results h4{margin:1.25rem 0 .5rem;font-size:.9rem}
.station-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:.5rem;margin:1rem 0}
.station-stats div,.station-tests div{padding:.6rem;background:var(--surface-muted,#f5f7fa);border-radius:.45rem}
.station-stats dt,.station-tests dt{color:var(--muted,#586579);font-size:.875rem}
.station-stats dd,.station-tests dd{margin:.2rem 0 0;font-weight:650;font-variant-numeric:tabular-nums}
.station-tests{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:.5rem}
.station-hint{color:var(--muted,#586579);font-size:.875rem;line-height:1.5}\n.station-apply{margin-top:.5rem;padding:.6rem .9rem;border:1px solid var(--border,#d8dee8);border-radius:.45rem;background:var(--surface,#fff);color:var(--text,#243044);font-weight:600;cursor:pointer}
</style>
