import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  applyQuestionAnswer,
  buildRecommendations,
  getNextQuestion,
  evaluateRules,
  getAnalysisPurposeCandidates,
  getPlanningTargetCandidates,
  resolveOptionsSource,
  getWelchOutcomeCandidates,
  getWelchGroupCandidates,
  getWelchGroupLevelCandidates
} from "./decision-engine.js";

const readCatalog = path => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const methods = readCatalog("../docs/statistical-method-navigator/method-knowledge.v0.json").methods;
const rules = readCatalog("../docs/statistical-method-navigator/decision-rules.v0.json").rules;
const questions = readCatalog("../docs/statistical-method-navigator/question-catalog.v0.json").questions;
const scenarios = readCatalog("../docs/statistical-method-navigator/decision-scenarios.v0.json").cases;
const byScenario = id => scenarios.find(item => item.id === id);
const recommend = id => buildRecommendations(methods, rules, byScenario(id).studyContext);

test("source-checked modern regression extensions remain explicitly non-runnable until integrated",()=>{
 const additions=["robust-m-estimation-regression","quantile-regression","elastic-net-regularized-regression"];
 for(const id of additions){
  const method=methods.find(item=>item.id===id);
  assert.ok(method,id+" knowledge record must exist");
  assert.equal(method.implementation.apiAvailability,"verified-public-export");
  assert.equal(method.implementation.status,"needs-integration");
  assert.equal(method.implementation.studioExecutionStatus,"not-integrated");
  assert.equal(rules.some(rule=>rule.methodIds?.includes(id)),false,
   id+" must not be routed or recommended before a verified Studio adapter exists");
 }
 const elastic=methods.find(item=>item.id==="elastic-net-regularized-regression");
 assert.ok(elastic.antiMisuse.some(item=>/statistically significant predictors|confirmatory significance/i.test(item)));
 assert.ok(elastic.eligibility.requiredContext.some(item=>/validation/i.test(item)));
 const quantile=methods.find(item=>item.id==="quantile-regression");
 assert.ok(quantile.antiMisuse.some(item=>/marginal median/i.test(item)));
 const robust=methods.find(item=>item.id==="robust-m-estimation-regression");
 assert.ok(robust.antiMisuse.some(item=>/high-leverage/i.test(item)));
});

test("priority regression, mixed-model, GEE, and meta-analysis records match rStats.js 1.47.0 public subpaths",()=>{
 const expected={
  "multiple-linear-regression":["tests","lm"],
  "binary-logistic-regression":["tests","glm"],
  "linear-mixed-effects-model":["mixed","lmer, lmerSummary, lmerAnova"],
  "generalized-linear-mixed-model":["mixed","glmer"],
  "generalized-estimating-equations":["regression","geeglm, geeSummary, geeVcov, geeQIC"],
  "generic-effect-size-meta-analysis":["tests","metagen"],
  "continuous-outcome-meta-analysis":["tests","metacont"],
  "binary-outcome-meta-analysis":["tests","metabin"],
  "single-proportion-meta-analysis":["tests","metaprop / metapropGlmm"],
  "correlation-meta-analysis":["tests","metacor"],
  "incidence-rate-meta-analysis":["tests","metarate / metainc"],
  "meta-regression-study-level-moderators":["tests","metareg"],
  "funnel-asymmetry-diagnostic":["tests","metabias"],
  "trim-and-fill-sensitivity-analysis":["tests","trimfill"]
 };
 for(const [id,[entry,exportName]] of Object.entries(expected)){
  const method=methods.find(item=>item.id===id);
  assert.ok(method,id+" method record must exist");
  assert.equal(method.implementation.entry,entry,id+" must use the real package subpath");
  assert.equal(method.implementation.export,exportName,id+" export contract must be explicit");
  assert.equal(method.implementation.verifiedVersion,"1.47.0",id+" must be source-checked against the pinned version");
  assert.ok(method.implementation.verifiedSource.includes("/blob/v1.47.0/"),id+" source URL must pin v1.47.0");
  assert.equal(method.implementation.apiAvailability,"verified-public-export");
  assert.equal(method.implementation.status,"needs-integration");
  assert.equal(method.implementation.studioExecutionStatus,"not-integrated");
  const guardedCandidateRules={
   "generic-effect-size-meta-analysis":"meta-generic-effect-se-pooling-eligible",
   "multiple-linear-regression":"multiple-linear-regression-confirmed-independent-model",
   "binary-logistic-regression":"binary-logistic-regression-confirmed-independent-model",
   "linear-mixed-effects-model":"linear-mixed-model-conditional-gaussian-candidate",
   "generalized-linear-mixed-model":"glmm-binomial-conditional-candidate",
   "generalized-estimating-equations":"gee-gaussian-population-average-candidate",
   "continuous-outcome-meta-analysis":"meta-continuous-two-group-pooling-candidate",
   "binary-outcome-meta-analysis":"meta-binary-two-group-pooling-candidate",
   "single-proportion-meta-analysis":"meta-single-proportion-pooling-candidate",
   "correlation-meta-analysis":"meta-correlation-pooling-candidate",
   "incidence-rate-meta-analysis":"meta-single-incidence-rate-pooling-candidate",
   "meta-regression-study-level-moderators":"meta-regression-study-level-moderators-candidate",
   "funnel-asymmetry-diagnostic":"funnel-asymmetry-diagnostic-candidate",
   "trim-and-fill-sensitivity-analysis":"trim-and-fill-sensitivity-only-candidate"
  };
  if(guardedCandidateRules[id]){
   assert.ok(rules.some(rule=>rule.id===guardedCandidateRules[id]&&rule.action==="prefer"&&rule.methodIds?.includes(id)),
    id+" may be a guarded candidate only after its dedicated intake and abstention gates");
  }else{
   assert.equal(rules.some(rule=>rule.methodIds?.includes(id)),false,
    id+" must not be recommended until dedicated intake, rules, scenarios, and execution validation exist");
  }
 }
});

test("modern medical-statistics preferences are explicit and regression-protected",()=>{
 const welch=methods.find(item=>item.id==="welch-two-independent-means");
 assert.ok(welch,"Welch two-sample method must exist");
 assert.ok(welch.antiMisuse.some(item=>/Student's pooled-variance t-test as the default/i.test(item)),
  "pooled Student t must not be presented as the default");
 assert.equal(methods.some(item=>item.id==="student-pooled-t-as-default"),false,
  "the pooled Student two-sample test must not be an enabled recommendation method");
 assert.ok(rules.some(rule=>rule.id==="welch-independent-two-group-mean"&&rule.action==="prefer"&&
  rule.methodIds?.includes("welch-two-independent-means")),
  "the independent two-group mean route must prefer Welch");
 const eligibleWelchContext=structuredClone(byScenario("welch-mean-nonquantitative-scale").studyContext);
 eligibleWelchContext.welchMeanComparison.scaleConfirmation="meaningful-quantitative-scale";
 const eligibleWelch=buildRecommendations(methods,rules,eligibleWelchContext);
 assert.ok(eligibleWelch.recommendations.some(item=>item.methodId==="welch-two-independent-means"),
  "a confirmed independent two-group mean estimand must reach Welch");
 assert.equal(eligibleWelch.recommendations.some(item=>item.methodId==="student-pooled-t-as-default"),false);

 const rankSum=methods.find(item=>item.id==="wilcoxon-rank-sum-two-independent-groups");
 assert.ok(rankSum.antiMisuse.some(item=>/generic test of medians/i.test(item)));
 assert.ok(rankSum.alternatives.some(item=>item.methodId==="brunner-munzel-relative-effect"),
  "Brunner-Munzel must be available for its explicitly different relative-effect estimand");
 const brunnerScenario=byScenario("ordinal-independent-groups-relative-effect-unequal-shapes");
 assert.ok(brunnerScenario.expectedIncluded.includes("brunner-munzel-relative-effect"));

 const fisher=methods.find(item=>item.id==="fisher-exact-conditional-2x2");
 assert.ok(fisher.antiMisuse.some(item=>/universal small-sample replacement/i.test(item)));
 assert.ok(fisher.alternatives.some(item=>item.methodId==="boschloo-unconditional-two-proportions"));
 assert.ok(byScenario("nominal-two-variable-boschloo-binomial").expectedIncluded.includes("boschloo-unconditional-two-proportions"));
 assert.ok(byScenario("case-control-2x2-conditional-odds-ratio").expectedIncluded.includes("fisher-exact-conditional-2x2"));

 for(const id of ["multiple-linear-regression","binary-logistic-regression"]){
  const method=methods.find(item=>item.id===id);
  assert.ok(method?.antiMisuse.some(item=>id==="multiple-linear-regression"?/choose covariates|stepwise/i.test(item):/stepwise/i.test(item)),
   id+" must explicitly warn against data-driven predictor selection");
 }
 assert.equal(methods.some(item=>/stepwise/i.test(item.id)),false,
  "stepwise selection must not be an executable method recommendation");
});

test("generic inverse-variance meta-analysis is candidate-only after explicit design confirmation",()=>{
 const eligible=recommend("meta-generic-effect-se-eligible");
 const candidate=eligible.recommendations.find(item=>item.methodId==="generic-effect-size-meta-analysis");
 assert.ok(candidate,"confirmed generic effect/SE inputs should identify metagen as a candidate");
 assert.equal(candidate.runnable,false,"metagen must remain non-runnable before adapter and numerical/browser validation");
 assert.equal(candidate.integrationStatus,"not-integrated");
 assert.equal(eligible.recommendations.some(item=>item.methodId==="continuous-outcome-meta-analysis"),false);
 assert.ok(recommend("meta-multiple-effects-abstain").abstentions.some(item=>item.id==="meta-generic-effect-se-dependence-abstention"));
 assert.ok(recommend("meta-incompatible-effect-scales-abstain").abstentions.some(item=>item.id==="meta-generic-effect-se-scale-abstention"));
 for(const id of ["meta-analysis-effect-type","meta-analysis-study-count","meta-analysis-effect-estimate-column","meta-analysis-effect-se-column","meta-analysis-design-confirmation"]){
  assert.ok(questions.some(item=>item.id===id),"meta-analysis intake question "+id+" must exist");
 }
});


test("ordinary linear and logistic regression routes require explicit model and design confirmations",()=>{
 const lm=recommend("multiple-linear-regression-eligible");
 const lmCandidate=lm.recommendations.find(item=>item.methodId==="multiple-linear-regression");
 assert.ok(lmCandidate);
 assert.equal(lmCandidate.runnable,false);
 const glm=recommend("binary-logistic-regression-eligible");
 const glmCandidate=glm.recommendations.find(item=>item.methodId==="binary-logistic-regression");
 assert.ok(glmCandidate);
 assert.equal(glmCandidate.runnable,false);
 assert.ok(recommend("multiple-linear-regression-clustered-abstain").abstentions.some(item=>item.id==="ordinary-regression-dependent-design-abstention"));
 assert.ok(recommend("regression-posthoc-predictor-selection-abstain").abstentions.some(item=>item.id==="ordinary-regression-posthoc-predictor-selection-abstention"));
 for(const id of ["regression-predictor-columns","regression-model-assumptions","logistic-regression-event-level","logistic-regression-stability-review"])
  assert.ok(questions.some(item=>item.id===id));
});


test("mixed-model and GEE candidates preserve conditional versus marginal estimands",()=>{
 const lmm=recommend("linear-mixed-model-conditional-candidate").recommendations.find(item=>item.methodId==="linear-mixed-effects-model");
 assert.ok(lmm);
 assert.equal(lmm.runnable,false);
 const gee=recommend("gee-gaussian-population-average-candidate").recommendations.find(item=>item.methodId==="generalized-estimating-equations");
 assert.ok(gee);
 assert.equal(gee.runnable,false);
 assert.ok(recommend("mixed-model-population-average-abstain").abstentions.some(item=>item.id==="mixed-model-population-average-target-abstention"));
 assert.ok(recommend("gee-subject-specific-target-abstain").abstentions.some(item=>item.id==="gee-subject-specific-target-abstention"));
 assert.ok(recommend("gee-ar1-order-unconfirmed-abstain").abstentions.some(item=>item.id==="gee-ar1-without-order-abstention"));
 for(const id of ["mixed-model-effect-target","mixed-model-grouping-columns","mixed-model-random-effects-review","mixed-model-family","gee-effect-target","gee-cluster-columns","gee-working-correlation","gee-cluster-adequacy-review","gee-family"])
  assert.ok(questions.some(item=>item.id===id));
});


test("GLMM candidates require explicit binary event coding or Poisson exposure handling",()=>{
 for(const id of ["glmm-binomial-conditional-candidate","glmm-poisson-conditional-candidate"]){
  const candidate=recommend(id).recommendations.find(item=>item.methodId==="generalized-linear-mixed-model");
  assert.ok(candidate,id+" should identify a GLMM candidate");
  assert.equal(candidate.runnable,false);
 }
 for(const id of ["mixed-model-binomial-event-level","mixed-model-binomial-event-confirmation","mixed-model-count-exposure-offset"])
  assert.ok(questions.some(item=>item.id===id));
});


test("typed meta-analysis methods require their own summary-statistic contracts and remain non-runnable",()=>{
 const routes=[
  ["meta-continuous-two-group-eligible","continuous-outcome-meta-analysis"],
  ["meta-binary-two-group-eligible","binary-outcome-meta-analysis"],
  ["meta-single-proportion-eligible","single-proportion-meta-analysis"],
  ["meta-correlation-eligible","correlation-meta-analysis"],
  ["meta-single-incidence-rate-eligible","incidence-rate-meta-analysis"],
  ["meta-two-group-incidence-rate-eligible","incidence-rate-meta-analysis"]
 ];
 for(const [scenarioId,methodId] of routes){
  const candidate=recommend(scenarioId).recommendations.find(item=>item.methodId===methodId);
  assert.ok(candidate,scenarioId+" should identify "+methodId);
  assert.equal(candidate.runnable,false,scenarioId+" must remain non-runnable until its adapter and reference validation pass");
 }
 for(const id of ["meta-continuous-summary-inputs","meta-binary-summary-inputs","meta-single-proportion-summary-inputs","meta-correlation-summary-inputs","meta-single-rate-summary-inputs","meta-two-group-rate-summary-inputs","meta-generic-effect-measure","meta-binary-pooling-review","meta-proportion-model-review","meta-correlation-comparability-review","meta-rate-unit-review"])
  assert.ok(questions.some(item=>item.id===id),"typed meta-analysis intake "+id+" must exist");
});


test("secondary meta-analysis procedures remain distinct and guarded",()=>{
 for(const [scenarioId,methodId] of [
  ["meta-regression-prespecified-moderators-candidate","meta-regression-study-level-moderators"],
  ["funnel-asymmetry-ten-studies-candidate","funnel-asymmetry-diagnostic"],
  ["trimfill-sensitivity-only-candidate","trim-and-fill-sensitivity-analysis"]
 ]){
  const candidate=recommend(scenarioId).recommendations.find(item=>item.methodId===methodId);
  assert.ok(candidate,scenarioId+" should identify "+methodId);
  assert.equal(candidate.runnable,false);
 }
 assert.ok(recommend("meta-regression-few-studies-abstain").abstentions.some(item=>item.id==="meta-regression-few-studies-abstention"));
 assert.ok(recommend("funnel-asymmetry-few-studies-abstain").abstentions.some(item=>item.id==="funnel-asymmetry-few-studies-abstention"));
 for(const id of ["meta-analysis-primary-pooling-method","meta-analysis-secondary-purpose","meta-regression-moderator-columns","meta-regression-interpretation-review","meta-funnel-diagnostic-review","meta-trimfill-sensitivity-review"])
  assert.ok(questions.some(item=>item.id===id));
});

test("Tukey and Games-Howell are executable after R-oracle and Chromium verification",()=>{
 for(const methodId of ["tukey-hsd-all-pairs","games-howell-all-pairs"]){
  const method=methods.find(item=>item.id===methodId);
  assert.ok(method,methodId+" must exist in the method catalog");
  assert.equal(method.implementation.apiAvailability,"verified-public-export",methodId);
  assert.equal(method.implementation.status,"implemented",methodId);
  assert.equal(method.implementation.verifiedVersion,"1.43.0",methodId);
  assert.equal(method.implementation.studioExecutionStatus,"implemented-and-verified",methodId);
 }
});

test("all study-context scenarios match their declared recommendations, abstentions, and questions",()=>{
 const checked=scenarios.filter(s=>s.studyContext&&((s.expectedIncluded??[]).length||(s.expectedNotIncluded??[]).length||(s.expectedAbstentions??[]).length||(s.expectedQuestions??[]).length));
 for(const scenario of checked){
  const decision=buildRecommendations(methods,rules,scenario.studyContext);
  const recommended=new Set(decision.recommendations.map(item=>item.methodId));
  const abstained=new Set(decision.abstentions.map(rule=>rule.id));
  const asked=new Set(evaluateRules(rules.filter(rule=>rule.action==="ask"),scenario.studyContext).map(rule=>rule.questionId).filter(Boolean));
  for(const methodId of scenario.expectedIncluded??[])assert.ok(recommended.has(methodId),scenario.id+" must include "+methodId);
  for(const methodId of scenario.expectedNotIncluded??[])assert.equal(recommended.has(methodId),false,scenario.id+" must not include "+methodId);
  for(const ruleId of scenario.expectedAbstentions??[])assert.ok(abstained.has(ruleId),scenario.id+" must trigger abstention "+ruleId);
  for(const questionId of scenario.expectedQuestions??[])assert.ok(asked.has(questionId),scenario.id+" must ask "+questionId);
 }
 // Keep this assertion aligned with all scenario-backed method and abstention gates.
assert.equal(checked.length,329,"update this count when adding/removing study-context scenario expectations");
});

test("Kaplan-Meier descriptive and prespecified group scenarios reach only the intended route",()=>{
 const descriptive=recommend("kaplan-meier-lung-descriptive-228");
 assert.ok(descriptive.recommendations.some(item=>item.methodId==="kaplan-meier-survival-estimation"));
 const grouped=recommend("kaplan-meier-lung-by-sex-228");
 assert.ok(grouped.recommendations.some(item=>item.methodId==="kaplan-meier-survival-estimation"));
 assert.equal(grouped.abstentions.some(rule=>rule.id==="km-group-not-prespecified"),false);
 const allCensored={...byScenario("kaplan-meier-lung-descriptive-228").studyContext,
  kaplanMeier:{...byScenario("kaplan-meier-lung-descriptive-228").studyContext.kaplanMeier,eventCount:0}};
 const blocked=buildRecommendations(methods,rules,allCensored);
 assert.equal(blocked.recommendations.some(item=>item.methodId==="kaplan-meier-survival-estimation"),false);
 assert.ok(blocked.abstentions.some(rule=>rule.id==="km-no-observed-events"));
});


test("Kaplan-Meier abstains for every unsupported or incomplete design scenario",()=>{
 const cases=[
  ["km-time-origin-unconfirmed","km-time-origin-unconfirmed"],
  ["km-event-definition-unconfirmed","km-event-definition-unconfirmed"],
  ["km-censoring-assumption-unconfirmed","km-censoring-assumption-unconfirmed"],
  ["km-all-censored","km-no-observed-events"],
  ["km-event-coding-invalid","km-invalid-event-coding"],
  ["km-unsupported-design-selection-invalid","km-invalid-design-selection"],
  ["km-competing-risks","km-competing-risks"],
  ["km-dependent-subjects","km-dependent-subjects"],
  ["km-recurrent-events","km-recurrent-events"],
  ["km-time-varying-start-stop","km-time-varying-or-start-stop"],
  ["km-weighted-data","km-weighted-data"],
  ["km-additional-strata","km-additional-strata"],
  ["km-adjustment-required","km-adjustment-required"],
  ["km-causal-target","km-causal-target"],
  ["km-group-not-selected","km-group-not-selected"],
  ["km-group-count-insufficient","km-group-count-insufficient"],
  ["km-group-not-prespecified","km-group-not-prespecified"],
  ["km-group-categories-unconfirmed","km-group-categories-unconfirmed"],
  ["km-missing-policy","km-missing-policy-unprespecified"],
 ];
 for(const [scenarioId,ruleId] of cases){
  const scenario=byScenario(scenarioId);
  assert.ok(scenario?.studyContext,scenarioId+" must provide an executable scenario context");
  const decision=recommend(scenarioId);
  assert.equal(decision.recommendations.some(item=>item.methodId==="kaplan-meier-survival-estimation"),false,scenarioId);
  assert.ok(decision.abstentions.some(rule=>rule.id===ruleId),scenarioId+" must trigger "+ruleId);
 }
});

test("Cox and multinomial routes abstain for unsupported designs and incomplete context",()=>{
 const cases=[
  ["coxph-time-origin-unconfirmed","coxph-time-origin-unconfirmed","cox-proportional-hazards-regression"],
  ["coxph-event-definition-unconfirmed","coxph-event-definition-unconfirmed","cox-proportional-hazards-regression"],
  ["coxph-censoring-assumption-unconfirmed","coxph-censoring-assumption-unconfirmed","cox-proportional-hazards-regression"],
  ["coxph-dependent-subjects","coxph-dependent-subjects","cox-proportional-hazards-regression"],
  ["coxph-time-varying-covariates","coxph-time-varying-covariates","cox-proportional-hazards-regression"],
  ["coxph-competing-risks","coxph-competing-risks","cox-proportional-hazards-regression"],
  ["coxph-causal-target","coxph-causal-target","cox-proportional-hazards-regression"],
  ["coxph-event-coding-invalid","coxph-event-coding-invalid","cox-proportional-hazards-regression"],
  ["coxph-missing-policy","coxph-missing-policy-unprespecified","cox-proportional-hazards-regression"],
  ["coxph-stratified-baseline-hazards","coxph-stratified-baseline-hazards","cox-proportional-hazards-regression"],
  ["multinomial-dependent-outcome","multinomial-dependent-units-abstain","multinomial-logistic-regression"],
  ["multinomial-non-independent-abstain","multinomial-non-independent-abstain","multinomial-logistic-regression"],
  ["multinomial-missing-outcome-or-predictor","multinomial-missing-policy-abstain","multinomial-logistic-regression"],
  ["multinomial-ordered-outcome-abstain","multinomial-ordered-outcome-abstain","multinomial-logistic-regression"],
  ["multinomial-reference-unconfirmed-abstain","multinomial-reference-unconfirmed-abstain","multinomial-logistic-regression"],
  ["multinomial-factor-levels-unconfirmed-abstain","multinomial-factor-levels-unconfirmed-abstain","multinomial-logistic-regression"],
  ["multinomial-too-few-categories-abstain","multinomial-too-few-categories-abstain","multinomial-logistic-regression"],
  ["multinomial-causal-target","multinomial-causal-target-abstain","multinomial-logistic-regression"],
 ];
 for(const [scenarioId,ruleId,methodId] of cases){
  const scenario=byScenario(scenarioId);
  assert.ok(scenario?.studyContext,scenarioId+" must provide a study-context fixture");
  const decision=recommend(scenarioId);
  assert.equal(decision.recommendations.some(item=>item.methodId===methodId),false,scenarioId);
  assert.ok(decision.abstentions.some(rule=>rule.id===ruleId),scenarioId+" must trigger "+ruleId);
 }
});

test("Kaplan-Meier group comparison intake asks for event coding and design confirmations in order",()=>{
 const profile={rowCount:8,columns:[
  {id:"column:time",name:"time",storageType:"number",inferredMeasurement:"continuous",nValid:8,nMissing:0,nUnique:8,
   numericSummary:{min:0,max:21},nInfinite:0,possibleTimeSignals:["time-like-column-name"],possibleIdentifierSignals:[]},
  {id:"column:status",name:"status",storageType:"number",inferredMeasurement:"binary",nValid:8,nMissing:0,nUnique:2,
   observedLevels:[1,2],categoryCounts:{"1":4,"2":4},possibleIdentifierSignals:[]},
  {id:"column:sex",name:"sex",storageType:"number",inferredMeasurement:"binary",nValid:8,nMissing:0,nUnique:2,
   observedLevels:[1,2],categoryCounts:{"1":4,"2":4},possibleIdentifierSignals:[]}
 ],dataQuality:{}};
 let context={},answered=[];
 const step=(id,value)=>{
  const question=getNextQuestion(questions,rules,profile,context,answered);
  assert.equal(question?.id,id);
  const next=applyQuestionAnswer(context,question,value,profile,answered);
  context=next.studyContext;answered=next.answeredQuestionIds;
 };
 step("analysis-purpose","compare-unadjusted-survival-curves");
 step("research-question","Compare time to event between two prespecified groups.");
 step("km-time-event-setup",{timeColumnId:"column:time",eventColumnId:"column:status",timeUnit:"days",timeOriginDescription:"Days since diagnosis"});
 step("km-group-selection","column:sex");
 step("km-event-coding",{eventLevel:"2",censorLevel:"1"});
 step("km-study-assumptions",{timeOriginConfirmed:true,eventDefinitionConfirmed:true,censoringMechanismConfirmed:true,unsupportedDesignFeatures:["none"]});
 step("km-group-assumptions",{groupPrespecified:true,groupCategoriesConfirmed:true});
 assert.equal(context.kaplanMeier.eventCodingConfirmed,true);
 assert.equal(context.kaplanMeier.eventCount,4);
 assert.equal(context.kaplanMeier.groupCount,2);
 assert.equal(context.kaplanMeier.unsupportedDesignConfirmed,true);
 assert.equal(getNextQuestion(questions,rules,profile,context,answered),null);
 assert.ok(buildRecommendations(methods,rules,context).recommendations.some(item=>item.methodId==="kaplan-meier-survival-estimation"));
});

test("paired tTOST asks its distinct missing-pair policy and then reaches reference and bounds questions",()=>{
 const context=JSON.parse(JSON.stringify(byScenario("mean-equivalence-paired-complete-pair-exclusion").studyContext));
 delete context.tostMean.missingHandling;
 delete context.tostMean.muConfirmed;
 delete context.tostMean.boundsConfirmed;
 let asks=evaluateRules(rules.filter(rule=>rule.action==="ask"),context);
 assert.equal(asks.some(rule=>rule.id==="tost-mean-paired-missing-policy-needs-confirmation"),true);
 assert.equal(asks.some(rule=>rule.id==="tost-mean-missing-policy-needs-confirmation"),false);
 context.tostMean.missingHandling="exclude-complete-pairs-prespecified";
 asks=evaluateRules(rules.filter(rule=>rule.action==="ask"),context);
 assert.equal(asks.some(rule=>rule.id==="tost-mean-reference-value-needs-confirmation"),true);
 context.tostMean.muConfirmed=true;
 asks=evaluateRules(rules.filter(rule=>rule.action==="ask"),context);
 assert.equal(asks.some(rule=>rule.id==="tost-mean-bounds-needs-confirmation"),true);
});

test("paired tTOST accepts only the explicitly prespecified complete-pair exclusion policy",()=>{
 const result=recommend("mean-equivalence-paired-complete-pair-exclusion");
 assert.equal(result.recommendations.some(item=>item.methodId==="t-tost-mean-equivalence"&&item.runnable),true);
 assert.equal(result.abstentions.some(item=>item.id==="tost-mean-missing-policy-abstain"),false);
 const pairedRule=rules.find(rule=>rule.id==="t-tost-mean-equivalence-paired");
 const allowed=pairedRule.when.all.find(condition=>condition.path==="studyContext.tostMean.missingHandling").value;
 assert.deepEqual(allowed,["no-missing-values","exclude-complete-pairs-prespecified"]);
});



test("Cronbach alpha is preferred only for a complete, prespecified, independently sampled numeric scale", () => {
  const result = recommend("cronbach-alpha-scale-items-complete");
  assert.equal(result.recommendations[0]?.methodId, "cronbach-alpha-internal-consistency");
  assert.equal(result.recommendations[0]?.runnable, true);
  assert.equal(result.abstentions.length, 0);
});

for (const [scenarioId, ruleId] of [
  ["cronbach-alpha-missing-item-values", "scale-reliability-abstain-incomplete-items"],
  ["cronbach-alpha-repeated-respondents", "scale-reliability-abstain-dependent-respondents"],
  ["cronbach-alpha-scale-not-prespecified", "scale-reliability-abstain-scale-not-prespecified"],
  ["cronbach-alpha-numeric-spacing-not-justified", "scale-reliability-abstain-numeric-spacing-unjustified"],
  ["cronbach-alpha-reverse-coding-pending", "scale-reliability-abstain-reverse-coding-pending"],
  ["cronbach-alpha-item-selection-unsure", "scale-reliability-abstain-item-selection-uncertain"],
  ["cronbach-alpha-fewer-than-two-items", "scale-reliability-abstain-item-selection-uncertain"]
]) {
  test("Cronbach alpha abstains for " + scenarioId, () => {
    const result = recommend(scenarioId);
    assert.equal(result.recommendations.some(item => item.methodId === "cronbach-alpha-internal-consistency"), false);
    assert.equal(result.abstentions.some(item => item.id === ruleId), true);
  });
}

test("Cronbach scale questions are asked in profile-first order after purpose and research question are answered", () => {
  const scaleProfile = {
    rowCount: 5,
    columns: [
      { id: "column:item_1", name: "item_1", storageType: "number", inferredMeasurement: "ordinal", nValid: 5, nMissing: 0, nUnique: 5, observedLevels: [1, 2, 3, 4, 5], possibleIdentifierSignals: [], distributionSignals: [] },
      { id: "column:item_2", name: "item_2", storageType: "number", inferredMeasurement: "ordinal", nValid: 5, nMissing: 0, nUnique: 5, observedLevels: [1, 2, 3, 4, 5], possibleIdentifierSignals: [], distributionSignals: [] }
    ]
  };
  let context = { analysisPurpose: "internal-consistency" };
  const answered = ["analysis-purpose", "research-question"];
  let question = getNextQuestion(questions, rules, scaleProfile, context, answered);
  assert.equal(question?.id, "scale-reliability-item-columns");
  assert.equal(question.options.length, 2);
  context = applyQuestionAnswer(context, question, ["column:item_1", "column:item_2"], scaleProfile, answered).studyContext;
  answered.push(question.id);
  question = getNextQuestion(questions, rules, scaleProfile, context, answered);
  assert.equal(question?.id, "scale-reliability-respondent-structure");
  context = applyQuestionAnswer(context, question, true, scaleProfile, answered).studyContext;
  answered.push(question.id);
  question = getNextQuestion(questions, rules, scaleProfile, context, answered);
  assert.equal(question?.id, "scale-reliability-scale-definition");
  context = applyQuestionAnswer(context, question, true, scaleProfile, answered).studyContext;
  answered.push(question.id);
  question = getNextQuestion(questions, rules, scaleProfile, context, answered);
  assert.equal(question?.id, "scale-reliability-numeric-score-interpretation");
  context = applyQuestionAnswer(context, question, true, scaleProfile, answered).studyContext;
  answered.push(question.id);
  question = getNextQuestion(questions, rules, scaleProfile, context, answered);
  assert.equal(question?.id, "scale-reliability-reverse-coding-status");
});

test("nonconstant Bland–Altman error structure excludes fixed limits but preserves the regression candidate", () => {
  const result = recommend("bland-altman-proportional-bias");
  assert.equal(result.recommendations.some(item => item.methodId === "bland-altman-regression-agreement"), true);
  assert.equal(result.recommendations.some(item => item.methodId === "bland-altman-method-agreement"), false);
  assert.equal(result.recommendations.find(item => item.methodId === "bland-altman-regression-agreement")?.runnable, true);
  assert.equal(result.abstentions.some(item => item.id === "method-comparison-abstain-nonconstant-error-structure"), true);
});

test("uncertain Bland–Altman error structure does not trigger a global abstention", () => {
  const result = recommend("bland-altman-error-structure-uncertain");
  assert.equal(result.recommendations.length, 0);
  assert.equal(result.abstentions.some(item => item.id === "method-comparison-abstain-nonconstant-error-structure"), true);
});

test("repeated-measures Bland–Altman routes only supported subject and true-value structures", () => {
  for (const scenarioId of [
    "bland-altman-repeated-varying-anova",
    "bland-altman-repeated-varying-zou",
    "bland-altman-repeated-constant-unpaired"
  ]) {
    const result = recommend(scenarioId);
    assert.equal(result.recommendations.some(item => item.methodId === "bland-altman-repeated-measurements"), true, scenarioId);
    assert.equal(result.recommendations.some(item => item.methodId === "bland-altman-method-agreement"), false, scenarioId);
    assert.equal(result.recommendations.find(item => item.methodId === "bland-altman-repeated-measurements")?.runnable, true, scenarioId);
  }
});

test("repeated-measures Bland–Altman abstains for missing subject, unresolved model, and mismatched design", () => {
  for (const [scenarioId, ruleId] of [
    ["bland-altman-repeated-no-subject-id", "method-comparison-abstain-repeated-without-subject-id"],
    ["bland-altman-repeated-true-value-unknown", "method-comparison-abstain-repeated-true-value-unknown"],
    ["bland-altman-repeated-y-subject-unknown", "method-comparison-abstain-repeated-y-subject-unknown"],
    ["bland-altman-repeated-method-unknown", "method-comparison-abstain-repeated-method-unknown"],
    ["bland-altman-repeated-confidence-unknown", "method-comparison-abstain-repeated-confidence-unknown"],
    ["bland-altman-repeated-design-mismatch", "method-comparison-abstain-repeated-design-mismatch"]
  ]) {
    const result = recommend(scenarioId);
    assert.equal(result.recommendations.length, 0, scenarioId);
    assert.equal(result.abstentions.some(item => item.id === ruleId), true, scenarioId);
  }
});

test("ICC recommends only a supported model form with explicit single-or-average and confidence choices", () => {
  const result = recommend("icc-twoway-random-single-complete");
  assert.equal(result.recommendations[0]?.methodId, "intraclass-correlation-reliability");
  assert.equal(result.recommendations[0]?.runnable, true);
  assert.equal(result.abstentions.length, 0);
});

for (const [scenarioId, ruleId] of [
  ["icc-incomplete-ratings", "icc-abstain-incomplete-rating-matrix"],
  ["icc-unsupported-fixed-absolute-agreement", "icc-abstain-unsupported-model-form"],
  ["icc-row-alignment-unconfirmed", "icc-abstain-invalid-subject-row-structure"],
  ["icc-numeric-score-not-quantitative", "icc-abstain-nonquantitative-scores"],
  ["icc-fewer-than-two-raters", "icc-abstain-rating-selection-uncertain"],
  ["icc-unit-unsure", "icc-abstain-unit-or-confidence-unknown"],
  ["icc-confidence-unsure", "icc-abstain-unit-or-confidence-unknown"]
]) {
  test("ICC abstains for " + scenarioId, () => {
    const result = recommend(scenarioId);
    assert.equal(result.recommendations.some(item => item.methodId === "intraclass-correlation-reliability"), false);
    assert.equal(result.abstentions.some(item => item.id === ruleId), true);
  });
}

test("ICC questions require profile-first columns, subject alignment, model, unit, and confidence level", () => {
  const iccProfile = {
    rowCount: 6,
    columns: [
      { id: "column:rater_1", name: "rater_1", storageType: "number", inferredMeasurement: "continuous", nValid: 6, nMissing: 0, nUnique: 6, possibleIdentifierSignals: [], distributionSignals: [] },
      { id: "column:rater_2", name: "rater_2", storageType: "number", inferredMeasurement: "continuous", nValid: 6, nMissing: 0, nUnique: 6, possibleIdentifierSignals: [], distributionSignals: [] },
      { id: "column:rater_3", name: "rater_3", storageType: "number", inferredMeasurement: "continuous", nValid: 6, nMissing: 0, nUnique: 6, possibleIdentifierSignals: [], distributionSignals: [] }
    ]
  };
  let context = { analysisPurpose: "quantitative-reliability" };
  const answered = ["analysis-purpose", "research-question"];
  let question = getNextQuestion(questions, rules, iccProfile, context, answered);
  assert.equal(question?.id, "icc-rating-columns");
  assert.equal(question.options.length, 3);
  context = applyQuestionAnswer(context, question, ["column:rater_1", "column:rater_2", "column:rater_3"], iccProfile, answered).studyContext;
  answered.push(question.id);
  question = getNextQuestion(questions, rules, iccProfile, context, answered);
  assert.equal(question?.id, "icc-row-structure");
  context = applyQuestionAnswer(context, question, true, iccProfile, answered).studyContext;
  answered.push(question.id);
  question = getNextQuestion(questions, rules, iccProfile, context, answered);
  assert.equal(question?.id, "icc-score-interpretation");
  context = applyQuestionAnswer(context, question, true, iccProfile, answered).studyContext;
  answered.push(question.id);
  question = getNextQuestion(questions, rules, iccProfile, context, answered);
  assert.equal(question?.id, "icc-model-form");
  context = applyQuestionAnswer(context, question, "twoway-random-agreement", iccProfile, answered).studyContext;
  answered.push(question.id);
  question = getNextQuestion(questions, rules, iccProfile, context, answered);
  assert.equal(question?.id, "icc-measurement-unit");
  context = applyQuestionAnswer(context, question, "single", iccProfile, answered).studyContext;
  answered.push(question.id);
  question = getNextQuestion(questions, rules, iccProfile, context, answered);
  assert.equal(question?.id, "icc-confidence-level");
});

test("a prespecified Quade procedure is preferred only after additive block effects are confirmed", () => {
  const result = recommend("quade-additive-complete-block-confirmed");
  assert.equal(result.recommendations[0]?.methodId, "quade-complete-block-weighted-rank-omnibus");
  assert.equal(result.recommendations.some(item => item.methodId === "friedman-complete-block-omnibus"), false);
});

test("when neither blocked-rank procedure was prespecified, Friedman remains primary and Quade is an alternative", () => {
  const result = recommend("quade-additive-both-procedures-available");
  assert.equal(result.recommendations[0]?.methodId, "friedman-complete-block-omnibus");
  assert.equal(result.recommendations.some(item => item.methodId === "quade-complete-block-weighted-rank-omnibus"), true);
});

test("does not silently substitute Friedman when Quade was prespecified but additivity is unsupported", () => {
  const result = recommend("quade-additivity-not-supported-use-friedman");
  assert.equal(result.recommendations.length, 0);
  assert.equal(result.abstentions.some(item => item.id === "quade-prespecified-nonadditive-outcome-abstain"), true);
});

test("asks for explicit plan revision when prespecified Quade additivity is unsupported", () => {
  const context = byScenario("quade-additivity-not-supported-use-friedman").studyContext;
  const question = questions.find(item => item.id === "quade-additive-plan-revision-confirmation");
  assert.equal(getNextQuestion([question], rules, { columns: [] }, context)?.id, question.id);
});

test("an unsure response keeps the Quade additivity abstention active", () => {
  const context = byScenario("quade-additivity-not-supported-use-friedman").studyContext;
  const unsure = {
    ...context,
    multiplicityContext: { ...context.multiplicityContext, requestedRankOmnibusProcedure: "unsure" }
  };
  const result = buildRecommendations(methods, rules, unsure);
  assert.equal(result.recommendations.length, 0);
  assert.equal(result.abstentions.some(item => item.id === "quade-prespecified-nonadditive-outcome-abstain"), true);
});

test("an explicit plan amendment to Friedman releases Friedman after Quade additivity fails", () => {
  const context = byScenario("quade-additivity-not-supported-use-friedman").studyContext;
  const amended = {
    ...context,
    multiplicityContext: { ...context.multiplicityContext, requestedRankOmnibusProcedure: "friedman" }
  };
  const result = buildRecommendations(methods, rules, amended);
  assert.equal(result.recommendations[0]?.methodId, "friedman-complete-block-omnibus");
  assert.equal(result.abstentions.length, 0);
});

test("Friedman and Quade are both excluded when the design is confirmed incomplete", () => {
  const result = recommend("friedman-incomplete-block-confirmed");
  assert.equal(result.recommendations.some(item => item.methodId === "friedman-complete-block-omnibus"), false);
  assert.equal(result.recommendations.some(item => item.methodId === "quade-complete-block-weighted-rank-omnibus"), false);
});

test("does not silently substitute Friedman when Quade was prespecified for an ordinal outcome", () => {
  const result = recommend("quade-ordinal-outcome-ineligible-use-friedman");
  assert.equal(result.recommendations.length, 0);
  assert.equal(result.abstentions.some(item => item.id === "quade-prespecified-ordinal-outcome-abstain"), true);
});

test("asks for explicit plan revision when prespecified Quade is incompatible with an ordinal outcome", () => {
  const context = byScenario("quade-ordinal-outcome-ineligible-use-friedman").studyContext;
  const question = questions.find(item => item.id === "quade-ordinal-plan-revision-confirmation");
  assert.equal(getNextQuestion([question], rules, { columns: [] }, context)?.id, question.id);
});

test("an explicit plan amendment to Friedman releases the eligible Friedman recommendation", () => {
  const context = byScenario("quade-ordinal-outcome-ineligible-use-friedman").studyContext;
  const amended = {
    ...context,
    multiplicityContext: { ...context.multiplicityContext, requestedRankOmnibusProcedure: "friedman" }
  };
  const result = buildRecommendations(methods, rules, amended);
  assert.equal(result.recommendations[0]?.methodId, "friedman-complete-block-omnibus");
  assert.equal(result.abstentions.length, 0);
});

test("the navigator asks whether a blocked-rank procedure was prespecified when the design is otherwise eligible", () => {
  const context = byScenario("quade-procedure-unspecified-ask").studyContext;
  const question = questions.find(item => item.id === "rank-omnibus-procedure-preference");
  assert.equal(getNextQuestion([question], rules, { columns: [] }, context)?.id, question.id);
});

test("the navigator asks about additive block effects before including a requested Quade procedure", () => {
  const context = byScenario("quade-additivity-unknown-do-not-assume").studyContext;
  const question = questions.find(item => item.id === "additive-block-effects-confirmation");
  assert.equal(getNextQuestion([question], rules, { columns: [] }, context)?.id, question.id);
});

test("records an ordinal outcome's prespecified Quade plan and asks for explicit amendment", () => {
  const context = JSON.parse(JSON.stringify(byScenario("quade-ordinal-outcome-ineligible-use-friedman").studyContext));
  delete context.multiplicityContext.requestedRankOmnibusProcedure;
  context.researchQuestion = "Compare an ordinal outcome across repeated conditions.";
  context.design.comparisonStructure = "complete-block";
  context.measurementContext = { ...(context.measurementContext || {}), categoryOrderConfirmed: true, orderedLevels: [1, 2, 3, 4, 5] };

  const preference = getNextQuestion(questions, rules, { columns: [] }, context, ["ordinal-category-order-confirmation"]);
  assert.equal(preference?.id, "rank-omnibus-procedure-preference");

  const answered = applyQuestionAnswer(context, preference, "quade", { columns: [] }, ["ordinal-category-order-confirmation"]);
  const revision = getNextQuestion(questions, rules, { columns: [] }, answered.studyContext, [...answered.answeredQuestionIds, "ordinal-category-order-confirmation"]);
  assert.equal(revision?.id, "quade-ordinal-plan-revision-confirmation");

  const result = buildRecommendations(methods, rules, answered.studyContext);
  assert.equal(result.recommendations.length, 0);
  assert.equal(result.abstentions.some(item => item.id === "quade-prespecified-ordinal-outcome-abstain"), true);
});

test("ordinal outcomes require an exact user-confirmed order of all observed levels", () => {
  const question = questions.find(item => item.id === "ordinal-category-order-confirmation");
  const profile = {
    rowCount: 3,
    columns: [{
      id: "column:severity_code",
      name: "severity_code",
      storageType: "number",
      inferredMeasurement: "unknown",
      inferenceConfidence: "low",
      nValid: 3,
      nMissing: 0,
      nUnique: 3,
      observedLevels: [2, 1, 3],
      possibleIdentifierSignals: [],
      possibleRoleSignals: [],
      distributionSignals: []
    }],
    dataQuality: {}
  };
  const context = {
    contextVersion: "0.1",
    analysisPurpose: "test-hypothesis",
    primaryOutcome: {
      columnId: "column:severity_code",
      measurementType: "ordinal",
      measurementTypeConfirmed: true,
      roleConfirmed: true
    }
  };

  assert.equal(getNextQuestion([question], rules, profile, context)?.id, question.id);

  const valid = applyQuestionAnswer(context, question, {
    orderedLevelsText: "1 > 2 > 3",
    categoryOrderConfirmed: true
  }, profile);
  assert.equal(valid.studyContext.measurementContext.categoryOrderConfirmed, true);
  assert.deepEqual(valid.studyContext.measurementContext.orderedLevels, [1, 2, 3]);
  assert.equal(valid.studyContext.measurementContext.categoryOrderValidationStatus, "confirmed");

  const invalid = applyQuestionAnswer(context, question, {
    orderedLevelsText: "1 > 2",
    categoryOrderConfirmed: true
  }, profile);
  assert.equal(invalid.studyContext.measurementContext.categoryOrderConfirmed, false);
  assert.equal(invalid.studyContext.measurementContext.orderedLevels, undefined);
  const blocked = buildRecommendations(methods, rules, invalid.studyContext);
  assert.equal(blocked.recommendations.length, 0);
  assert.equal(blocked.abstentions.some(rule => rule.id === "ordinal-category-order-not-confirmed-abstain"), true);

  const unsure = applyQuestionAnswer(context, question, {}, profile);
  assert.equal(unsure.studyContext.measurementContext.categoryOrderConfirmed, false);
  assert.equal(buildRecommendations(methods, rules, unsure.studyContext).recommendations.length, 0);
});

test("confirms independent units for a one-sample design before binary proportion inference", () => {
  const dependenceQuestion = questions.find(item => item.id === "study-design-dependence");
  const context = {
    analysisPurpose: "test-hypothesis",
    design: { comparisonStructure: "one-sample-vs-reference" }
  };
  assert.equal(getNextQuestion([dependenceQuestion], rules, { columns: [] }, context)?.id, "study-design-dependence");
});

test("asks which observed binary level is the event for a one-sample proportion", () => {
  const question = questions.find(item => item.id === "one-sample-binary-positive-level");
  const profile = {
    rowCount: 8,
    columns: [{
      id: "column:event",
      name: "event",
      storageType: "number",
      inferredMeasurement: "binary",
      nValid: 8,
      nMissing: 0,
      nUnique: 2,
      observedLevels: [0, 1],
      possibleIdentifierSignals: [],
      possibleRoleSignals: [],
      distributionSignals: []
    }],
    dataQuality: {}
  };
  const context = {
    analysisPurpose: "test-hypothesis",
    estimand: { kind: "proportion-difference", referenceValue: 0.5 },
    primaryOutcome: {
      columnId: "column:event",
      roleConfirmed: true,
      measurementType: "binary",
      measurementTypeConfirmed: true
    },
    roleBindings: { outcomeColumnIds: ["column:event"] },
    design: {
      comparisonStructure: "one-sample-vs-reference",
      dependence: "independent-units",
      dependenceConfirmed: true,
      sampleSize: 8
    }
  };
  const next = getNextQuestion([question], rules, profile, context);
  assert.equal(next?.id, question.id);
  assert.deepEqual(next.options.map(option => option.value), [0, 1]);
});

test("method metadata separates verified public API availability from Studio execution", () => {
  assert.ok(methods.length > 0);
  for (const method of methods) {
    assert.equal(method.implementation.apiAvailability, "verified-public-export", method.id);
    const isIntegrated = ["pearson-chi-square-independence", "fisher-exact-conditional-2x2", "boschloo-unconditional-two-proportions", "mcnemar-paired-binary", "exact-mcnemar-binomial", "cohen-kappa-two-raters", "pearson-correlation", "spearman-rank-correlation", "kendall-tau-correlation", "independent-proportions-test", "stuart-maxwell-marginal-homogeneity", "bowker-symmetry-test", "fleiss-kappa-multiple-raters", "bland-altman-method-agreement", "cronbach-alpha-internal-consistency", "intraclass-correlation-reliability", "bland-altman-regression-agreement", "bland-altman-repeated-measurements", "binary-diagnostic-accuracy", "roc-auc-continuous-marker", "compare-two-roc-curves", "welch-two-independent-means", "paired-t-mean-difference", "welch-one-way-means", "one-sample-t-test", "classical-one-way-anova-equal-variance", "kruskal-wallis-independent-groups", "one-sample-exact-binomial", "one-sample-proportion-chi-square", "one-sample-z-test-known-sigma", "one-sample-wilcoxon-signed-rank", "cochran-q-complete-block-binary-omnibus", "friedman-complete-block-omnibus", "games-howell-all-pairs", "quade-complete-block-weighted-rank-omnibus", "nemenyi-many-to-one-after-friedman", "dunnett-many-to-one-means", "dunn-many-to-one-after-kruskal", "dunn-all-pairs-after-kruskal", "nemenyi-all-pairs-after-kruskal", "conover-all-pairs-after-kruskal", "dscf-all-pairs-after-kruskal", "conover-many-to-one-after-kruskal", "steel-many-to-one-rank-sum", "tamhane-t2-all-pairs-unequal-variance-means", "tukey-hsd-all-pairs", "binom-difference-equivalence", "t-tost-mean-equivalence", "boot-t-tost-mean-equivalence", "wilcoxon-rank-sum-two-independent-groups", "brunner-munzel-relative-effect", "paired-wilcoxon-signed-rank", "log-tost-ratio-equivalence", "poisson-count-regression", "wilcox-tost-location-equivalence", "ordinal-cumulative-link-regression", "multinomial-logistic-regression", "cox-proportional-hazards-regression", "kaplan-meier-survival-estimation"].includes(method.id);
    const expectedStudioStatus = isIntegrated ? "implemented-and-verified" :
      "not-integrated";
    assert.equal(method.implementation.studioExecutionStatus, expectedStudioStatus, method.id);
    assert.equal(method.implementation.status, isIntegrated ? "implemented" : "needs-integration", method.id);
    const expectedApiVersion = [
      "trialsize-two-independent-means-planning",
      "trialsize-two-independent-proportions-planning",
      "trialsize-exponential-survival-planning",
      "trialsize-cox-ph-planning",
      "trialsize-mcnemar-approximate-sample-size",
      "webpower-repeated-measures-anova-planning",
      "webpower-partial-correlation-planning",
      "phase-ii-randomized-multiarm-selection-design",
      "multiple-linear-regression",
      "binary-logistic-regression",
      "linear-mixed-effects-model",
      "generalized-linear-mixed-model",
      "generalized-estimating-equations",
      "generic-effect-size-meta-analysis",
      "continuous-outcome-meta-analysis",
      "binary-outcome-meta-analysis",
      "single-proportion-meta-analysis",
      "correlation-meta-analysis",
      "incidence-rate-meta-analysis",
      "meta-regression-study-level-moderators",
      "funnel-asymmetry-diagnostic",
      "trim-and-fill-sensitivity-analysis"
    ].includes(method.id) ? "1.47.0" : "1.43.0";
    assert.equal(method.implementation.verifiedVersion, expectedApiVersion, method.id);
    assert.ok(method.implementation.export, method.id + " has no public export name");
    assert.ok(method.implementation.verifiedSource, method.id + " has no pinned source reference");
  }

  const rule = {
    id: "runnable-gate-probe",
    action: "prefer",
    methodIds: ["runnable-gate-probe"],
    when: { all: [{ path: "studyContext.analysisPurpose", op: "eq", value: "test-hypothesis" }] }
  };
  const context = { analysisPurpose: "test-hypothesis" };
  const methodFor = implementation => ({
    id: "runnable-gate-probe",
    family: "validation",
    implementation
  });
  const base = {
    status: "implemented",
    apiAvailability: "verified-public-export",
    studioExecutionStatus: "implemented-and-verified"
  };
  assert.equal(buildRecommendations([methodFor(base)], [rule], context).recommendations[0].runnable, true);
  assert.equal(buildRecommendations([methodFor({ ...base, apiAvailability: "unverified" })], [rule], context).recommendations[0].runnable, false);
  assert.equal(buildRecommendations([methodFor({ ...base, studioExecutionStatus: "not-integrated" })], [rule], context).recommendations[0].runnable, false);
  assert.equal(buildRecommendations([methodFor({ ...base, status: "needs-integration" })], [rule], context).recommendations[0].runnable, false);
});


test("binary diagnostic accuracy is recommended only after all design and role questions are confirmed", () => {
  const result = recommend("binary-index-test-reference-standard-fixed-cutoff");
  assert.equal(result.recommendations[0]?.methodId, "binary-diagnostic-accuracy");
  assert.equal(result.recommendations[0]?.runnable, true);
  assert.equal(result.abstentions.length, 0);
});

test("case-control diagnostic accuracy warns when target prevalence is unavailable", () => {
  const result = recommend("binary-diagnostic-case-control-no-target-prevalence");
  assert.equal(result.recommendations.some(item => item.methodId === "binary-diagnostic-accuracy"), true);
  assert.equal(result.warnings.some(item => item.id === "diagnostic-accuracy-warn-case-control-prevalence"), true);
});

for (const [scenarioId, ruleId] of [
  ["binary-diagnostic-repeated-subjects", "diagnostic-accuracy-abstain-dependent-subjects"],
  ["binary-diagnostic-partial-verification", "diagnostic-accuracy-abstain-reference-verification"],
  ["binary-diagnostic-unknown-sampling", "diagnostic-accuracy-abstain-sampling-unknown"],
  ["binary-diagnostic-missing-unprespecified", "diagnostic-accuracy-abstain-missing-handling"],
  ["binary-diagnostic-reference-standard-unknown", "diagnostic-accuracy-abstain-reference-description"],
  ["binary-diagnostic-positive-level-unknown", "diagnostic-accuracy-abstain-positive-level"]
]) {
  test("binary diagnostic accuracy abstains for " + scenarioId, () => {
    const result = recommend(scenarioId);
    assert.equal(result.recommendations.some(item => item.methodId === "binary-diagnostic-accuracy"), false);
    assert.equal(result.abstentions.some(item => item.id === ruleId), true);
  });
}


const rocProfile = {
  rowCount: 6,
  columns: [
    { id: "column:status", name: "status", storageType: "string", inferredMeasurement: "binary", nValid: 6, nMissing: 0, nUnique: 2, observedLevels: ["control", "case"], possibleIdentifierSignals: [], distributionSignals: [] },
    { id: "column:marker", name: "marker", storageType: "number", inferredMeasurement: "continuous", nValid: 6, nMissing: 0, nUnique: 6, observedLevels: [1, 2, 3, 4, 5, 6], possibleIdentifierSignals: [], distributionSignals: [] },
    { id: "column:marker2", name: "marker2", storageType: "number", inferredMeasurement: "continuous", nValid: 6, nMissing: 0, nUnique: 6, observedLevels: [1.5, 2.5, 3.5, 4.5, 5.5, 6.5], possibleIdentifierSignals: [], distributionSignals: [] },
{ id: "column:cohort", name: "cohort", storageType: "string", inferredMeasurement: "binary", nValid: 6, nMissing: 0, nUnique: 2, observedLevels: ["A", "B"], possibleIdentifierSignals: [], possibleRoleSignals: ["name-suggests-group-or-condition"], distributionSignals: [] },
    { id: "column:status2", name: "status2", storageType: "string", inferredMeasurement: "binary", nValid: 6, nMissing: 0, nUnique: 2, observedLevels: ["control", "case"], possibleIdentifierSignals: [], distributionSignals: [] }
  ]
}

test("continuous-marker ROC purpose is offered only with a binary reference and numeric marker", () => {
  const candidates = getAnalysisPurposeCandidates(rocProfile);
  assert.equal(candidates.some(item => item.value === "roc-analysis"), true);
  const noNumericMarker = { ...rocProfile, columns: [rocProfile.columns[0]] };
  assert.equal(getAnalysisPurposeCandidates(noNumericMarker).some(item => item.value === "roc-analysis"), false);
});

test("ROC questions are profile-driven and require explicit reference, marker, case level, direction, and design", () => {
  let context = { analysisPurpose: "roc-analysis" };
  let answered = [];
  let question = getNextQuestion(questions, rules, rocProfile, context, answered);
  assert.equal(question?.id, "research-question");
  let result = applyQuestionAnswer(context, question, "Assess marker discrimination against pathology.", rocProfile, answered);
  context = result.studyContext; answered = result.answeredQuestionIds;
  question = getNextQuestion(questions, rules, rocProfile, context, answered);
  assert.equal(question?.id, "roc-reference-standard-column");
  result = applyQuestionAnswer(context, question, "column:status", rocProfile, answered);
  context = result.studyContext; answered = result.answeredQuestionIds;

  question = getNextQuestion(questions, rules, rocProfile, context, answered);
  assert.equal(question?.id, "roc-marker-column");
  result = applyQuestionAnswer(context, question, "column:marker", rocProfile, answered);
  context = result.studyContext; answered = result.answeredQuestionIds;

  question = getNextQuestion(questions, rules, rocProfile, context, answered);
  assert.equal(question?.id, "roc-reference-standard-definition");
  result = applyQuestionAnswer(context, question, "Histopathology within 7 days", rocProfile, answered);
  context = result.studyContext; answered = result.answeredQuestionIds;

  question = getNextQuestion(questions, rules, rocProfile, context, answered);
  assert.equal(question?.id, "roc-case-level");
  assert.deepEqual(question.options.map(option => option.value), ["control", "case"]);
  result = applyQuestionAnswer(context, question, "case", rocProfile, answered);
  context = result.studyContext; answered = result.answeredQuestionIds;

  question = getNextQuestion(questions, rules, rocProfile, context, answered);
  assert.equal(question?.id, "roc-marker-direction");
  result = applyQuestionAnswer(context, question, "<", rocProfile, answered);
  context = result.studyContext; answered = result.answeredQuestionIds;

  question = getNextQuestion(questions, rules, rocProfile, context, answered);
  assert.equal(question?.id, "roc-independent-subjects");
  result = applyQuestionAnswer(context, question, "independent-one-row-per-subject", rocProfile, answered);
  context = result.studyContext; answered = result.answeredQuestionIds;

  question = getNextQuestion(questions, rules, rocProfile, context, answered);
  assert.equal(question?.id, "roc-confidence-level");
  result = applyQuestionAnswer(context, question, 0.95, rocProfile, answered);
  context = result.studyContext; answered = result.answeredQuestionIds;

  const decision = buildRecommendations(methods, rules, context);
  assert.equal(decision.recommendations.some(item => item.methodId === "roc-auc-continuous-marker"), true);
  assert.equal(decision.recommendations.find(item => item.methodId === "roc-auc-continuous-marker")?.runnable, true);
});

test("ROC role changes invalidate downstream answers", () => {
  const context = {
    analysisPurpose: "roc-analysis",
    rocAnalysis: {
      referenceStandardColumnId: "column:status",
      markerColumnId: "column:marker",
      referenceStandardDefinition: "Pathology",
      caseLevel: "case",
      direction: "<",
      independentSubjectsConfirmed: "independent-one-row-per-subject",
      confLevel: 0.95
    }
  };
  const result = applyQuestionAnswer(context, {
    id: "roc-reference-standard-column",
    answerType: "single-select",
    studyContextPath: "studyContext.rocAnalysis.referenceStandardColumnId"
  }, "column:status2", rocProfile, [
    "roc-reference-standard-column", "roc-marker-column", "roc-reference-standard-definition",
    "roc-case-level", "roc-marker-direction", "roc-independent-subjects", "roc-confidence-level"
  ]);
  assert.equal(result.studyContext.rocAnalysis.referenceStandardColumnId, "column:status2");
  assert.equal(result.studyContext.rocAnalysis.markerColumnId, undefined);
  assert.equal(result.studyContext.rocAnalysis.direction, undefined);
  assert.equal(result.answeredQuestionIds.includes("roc-marker-column"), false);
  assert.equal(result.answeredQuestionIds.includes("roc-confidence-level"), false);
});

test("ROC recommendation abstains for unknown direction, dependent subjects, and unprespecified missingness", () => {
  const base = {
    analysisPurpose: "roc-analysis",
    rocAnalysis: {
      referenceStandardColumnId: "column:status", markerColumnId: "column:marker",
      referenceStandardDefinition: "Pathology", caseLevel: "case", direction: "<",
      independentSubjectsConfirmed: "independent-one-row-per-subject",
      hasMissingValues: false, missingHandling: "no-missing-values", confLevel: 0.95,
      columnsDistinct: true
    }
  };
  for (const [patch, expectedRule] of [
    [{ direction: "unsure" }, "roc-auc-abstain-unknown-direction"],
    [{ independentSubjectsConfirmed: "repeated-or-clustered" }, "roc-auc-abstain-dependent-subjects"],
    [{ hasMissingValues: true, missingHandling: "not-prespecified" }, "roc-auc-abstain-missing-not-prespecified"]
  ]) {
    const decision = buildRecommendations(methods, rules, { ...base, rocAnalysis: { ...base.rocAnalysis, ...patch } });
    assert.equal(decision.abstentions.some(rule => rule.id === expectedRule), true);
    assert.equal(decision.recommendations.some(item => item.methodId === "roc-auc-continuous-marker"), false);
  }
});


test("two-curve ROC comparison purpose requires two distinct continuous markers and a binary reference",()=>{
 const candidates=getAnalysisPurposeCandidates(rocProfile);
 assert.equal(candidates.some(item=>item.value==="roc-comparison"),true);
 const oneMarker={...rocProfile,columns:rocProfile.columns.filter(column=>column.id!=="column:marker2")};
 assert.equal(getAnalysisPurposeCandidates(oneMarker).some(item=>item.value==="roc-comparison"),false);
});

test("paired ROC comparison intake binds two markers, explicit case/directions, and subject pairing",()=>{
 let context={analysisPurpose:"roc-comparison"},answered=[];
 let question=getNextQuestion(questions,rules,rocProfile,context,answered);
 assert.equal(question?.id,"research-question");
 let result=applyQuestionAnswer(context,question,"Compare two continuous diagnostic markers against pathology.",rocProfile,answered);
 context=result.studyContext;answered=result.answeredQuestionIds;
 question=getNextQuestion(questions,rules,rocProfile,context,answered);
 assert.equal(question?.id,"roc-comparison-reference-standard-column");
 result=applyQuestionAnswer(context,question,"column:status",rocProfile,answered);context=result.studyContext;answered=result.answeredQuestionIds;
 question=getNextQuestion(questions,rules,rocProfile,context,answered);
 assert.equal(question?.id,"roc-comparison-marker1-column");
 result=applyQuestionAnswer(context,question,"column:marker",rocProfile,answered);context=result.studyContext;answered=result.answeredQuestionIds;
 question=getNextQuestion(questions,rules,rocProfile,context,answered);
 assert.equal(question?.id,"roc-comparison-marker2-column");
 assert.equal(question.options.some(option=>option.value==="column:marker"),false);
 result=applyQuestionAnswer(context,question,"column:marker2",rocProfile,answered);context=result.studyContext;answered=result.answeredQuestionIds;
 question=getNextQuestion(questions,rules,rocProfile,context,answered);
 assert.equal(question?.id,"roc-comparison-reference-standard-definition");
 result=applyQuestionAnswer(context,question,"Histopathology within seven days",rocProfile,answered);context=result.studyContext;answered=result.answeredQuestionIds;
 question=getNextQuestion(questions,rules,rocProfile,context,answered);
 assert.equal(question?.id,"roc-comparison-case-level");
 result=applyQuestionAnswer(context,question,"case",rocProfile,answered);context=result.studyContext;answered=result.answeredQuestionIds;
 question=getNextQuestion(questions,rules,rocProfile,context,answered);
 assert.equal(question?.id,"roc-comparison-marker1-direction");
 result=applyQuestionAnswer(context,question,"<",rocProfile,answered);context=result.studyContext;answered=result.answeredQuestionIds;
 question=getNextQuestion(questions,rules,rocProfile,context,answered);
 assert.equal(question?.id,"roc-comparison-marker2-direction");
 result=applyQuestionAnswer(context,question,"<",rocProfile,answered);context=result.studyContext;answered=result.answeredQuestionIds;
 question=getNextQuestion(questions,rules,rocProfile,context,answered);
 assert.equal(question?.id,"roc-comparison-target");
 result=applyQuestionAnswer(context,question,"auc-difference",rocProfile,answered);context=result.studyContext;answered=result.answeredQuestionIds;
 question=getNextQuestion(questions,rules,rocProfile,context,answered);
 assert.equal(question?.id,"roc-comparison-subject-design");
 result=applyQuestionAnswer(context,question,"same-subjects-paired",rocProfile,answered);context=result.studyContext;answered=result.answeredQuestionIds;
 question=getNextQuestion(questions,rules,rocProfile,context,answered);
 assert.equal(question?.id,"roc-comparison-confidence-level");
 result=applyQuestionAnswer(context,question,0.95,rocProfile,answered);context=result.studyContext;answered=result.answeredQuestionIds;
 const decision=buildRecommendations(methods,rules,context);
 assert.equal(decision.recommendations.some(item=>item.methodId==="compare-two-roc-curves"),true);
 assert.equal(decision.recommendations.find(item=>item.methodId==="compare-two-roc-curves")?.runnable,true);
});

test("ROC comparison abstains for independent cohorts, mixed pairing, and opposite directions",()=>{
 const base={analysisPurpose:"roc-comparison",rocComparison:{
  referenceStandardColumnId:"column:status",marker1ColumnId:"column:marker",marker2ColumnId:"column:marker2",
  referenceStandardDefinition:"Pathology",caseLevel:"case",marker1Direction:"<",marker2Direction:"<",comparisonTarget:"auc-difference",
  subjectDesign:"same-subjects-paired",hasMissingValues:false,missingHandling:"no-missing-values",confLevel:0.95,columnsDistinct:true
 }};
 for(const [patch,id] of [
  [{subjectDesign:"mixed-or-uncertain"},"roc-comparison-abstain-mixed-design"],
  [{marker1Direction:"<",marker2Direction:">"},"roc-comparison-abstain-directions-lower-higher"]
 ]){
  const decision=buildRecommendations(methods,rules,{...base,rocComparison:{...base.rocComparison,...patch}});
  assert.equal(decision.abstentions.some(rule=>rule.id===id),true);
  assert.equal(decision.recommendations.some(item=>item.methodId==="compare-two-roc-curves"),false);
 }
});

test("changing a ROC comparison marker invalidates dependent questions and answers",()=>{
 const context={analysisPurpose:"roc-comparison",rocComparison:{
  referenceStandardColumnId:"column:status",marker1ColumnId:"column:marker",marker2ColumnId:"column:marker2",
  referenceStandardDefinition:"Pathology",caseLevel:"case",marker1Direction:"<",marker2Direction:"<",
  subjectDesign:"same-subjects-paired",confLevel:0.95
 }};
 const result=applyQuestionAnswer(context,{id:"roc-comparison-marker1-column",answerType:"single-select",studyContextPath:"studyContext.rocComparison.marker1ColumnId"},
  "column:marker2",rocProfile,["roc-comparison-marker1-column","roc-comparison-marker2-column","roc-comparison-marker1-direction","roc-comparison-marker2-direction","roc-comparison-subject-design","roc-comparison-confidence-level"]);
 assert.equal(result.studyContext.rocComparison.marker1ColumnId,"column:marker2");
 assert.equal(result.studyContext.rocComparison.marker2ColumnId,undefined);
 assert.equal(result.studyContext.rocComparison.marker1Direction,undefined);
 assert.equal(result.answeredQuestionIds.includes("roc-comparison-confidence-level"),false);
});


const unpairedRocProfile = {
 ...rocProfile,
 rowCount: 8,
 columns: rocProfile.columns.map(column => {
  if(column.id==="column:marker"||column.id==="column:marker2")return {...column,nValid:4,nMissing:4};
  if(column.id==="column:status"||column.id==="column:status2"||column.id==="column:cohort")return {...column,nValid:8,nMissing:0};
  return column;
 })
};

test("unpaired ROC intake requires two disjoint cohorts and an explicit independence confirmation",()=>{
 let context={analysisPurpose:"roc-comparison"},answered=[];
 let question=getNextQuestion(questions,rules,unpairedRocProfile,context,answered);
 assert.equal(question?.id,"research-question");
 let result=applyQuestionAnswer(context,question,"Compare two markers from independent cohorts.",unpairedRocProfile,answered);
 context=result.studyContext;answered=result.answeredQuestionIds;
 question=getNextQuestion(questions,rules,unpairedRocProfile,context,answered);
 assert.equal(question?.id,"roc-comparison-reference-standard-column");
 result=applyQuestionAnswer(context,question,"column:status",unpairedRocProfile,answered);context=result.studyContext;answered=result.answeredQuestionIds;
 question=getNextQuestion(questions,rules,unpairedRocProfile,context,answered);
 assert.equal(question?.id,"roc-comparison-marker1-column");
 result=applyQuestionAnswer(context,question,"column:marker",unpairedRocProfile,answered);context=result.studyContext;answered=result.answeredQuestionIds;
 question=getNextQuestion(questions,rules,unpairedRocProfile,context,answered);
 assert.equal(question?.id,"roc-comparison-marker2-column");
 result=applyQuestionAnswer(context,question,"column:marker2",unpairedRocProfile,answered);context=result.studyContext;answered=result.answeredQuestionIds;
 question=getNextQuestion(questions,rules,unpairedRocProfile,context,answered);
 assert.equal(question?.id,"roc-comparison-reference-standard-definition");
 result=applyQuestionAnswer(context,question,"Pathology within seven days",unpairedRocProfile,answered);context=result.studyContext;answered=result.answeredQuestionIds;
 question=getNextQuestion(questions,rules,unpairedRocProfile,context,answered);
 assert.equal(question?.id,"roc-comparison-case-level");
 result=applyQuestionAnswer(context,question,"case",unpairedRocProfile,answered);context=result.studyContext;answered=result.answeredQuestionIds;
 question=getNextQuestion(questions,rules,unpairedRocProfile,context,answered);
 assert.equal(question?.id,"roc-comparison-marker1-direction");
 result=applyQuestionAnswer(context,question,"<",unpairedRocProfile,answered);context=result.studyContext;answered=result.answeredQuestionIds;
 question=getNextQuestion(questions,rules,unpairedRocProfile,context,answered);
 assert.equal(question?.id,"roc-comparison-marker2-direction");
 result=applyQuestionAnswer(context,question,"<",unpairedRocProfile,answered);context=result.studyContext;answered=result.answeredQuestionIds;
 question=getNextQuestion(questions,rules,unpairedRocProfile,context,answered);
 assert.equal(question?.id,"roc-comparison-target");
 result=applyQuestionAnswer(context,question,"auc-difference",unpairedRocProfile,answered);context=result.studyContext;answered=result.answeredQuestionIds;
 question=getNextQuestion(questions,rules,unpairedRocProfile,context,answered);
 assert.equal(question?.id,"roc-comparison-subject-design");
 result=applyQuestionAnswer(context,question,"separate-independent-cohorts",unpairedRocProfile,answered);context=result.studyContext;answered=result.answeredQuestionIds;
 question=getNextQuestion(questions,rules,unpairedRocProfile,context,answered);
 assert.equal(question?.id,"roc-comparison-cohort-column");
 result=applyQuestionAnswer(context,question,"column:cohort",unpairedRocProfile,answered);context=result.studyContext;answered=result.answeredQuestionIds;
 question=getNextQuestion(questions,rules,unpairedRocProfile,context,answered);
 assert.equal(question?.id,"roc-comparison-cohort1-level");
 result=applyQuestionAnswer(context,question,"A",unpairedRocProfile,answered);context=result.studyContext;answered=result.answeredQuestionIds;
 question=getNextQuestion(questions,rules,unpairedRocProfile,context,answered);
 assert.equal(question?.id,"roc-comparison-cohort2-level");
 result=applyQuestionAnswer(context,question,"B",unpairedRocProfile,answered);context=result.studyContext;answered=result.answeredQuestionIds;
 question=getNextQuestion(questions,rules,unpairedRocProfile,context,answered);
 assert.equal(question?.id,"roc-comparison-independent-cohorts");
 result=applyQuestionAnswer(context,question,"independent-disjoint-subjects",unpairedRocProfile,answered);context=result.studyContext;answered=result.answeredQuestionIds;
 question=getNextQuestion(questions,rules,unpairedRocProfile,context,answered);
 assert.equal(question?.id,"roc-comparison-unpaired-missing-policy");
 result=applyQuestionAnswer(context,question,"exclude-complete-pairs-prespecified",unpairedRocProfile,answered);context=result.studyContext;answered=result.answeredQuestionIds;
 assert.equal(getNextQuestion(questions,rules,unpairedRocProfile,context,answered),null);
 const decision=buildRecommendations(methods,rules,context);
 assert.equal(decision.recommendations.some(item=>item.methodId==="compare-two-roc-curves"),true);
 assert.equal(decision.recommendations.find(item=>item.methodId==="compare-two-roc-curves")?.runnable,true);
});

test("unpaired ROC route abstains when cohort independence or within-cohort missingness is unresolved",()=>{
 const base={analysisPurpose:"roc-comparison",rocComparison:{
  referenceStandardColumnId:"column:status",marker1ColumnId:"column:marker",marker2ColumnId:"column:marker2",
  referenceStandardDefinition:"Pathology",caseLevel:"case",marker1Direction:"<",marker2Direction:"<",comparisonTarget:"auc-difference",
  subjectDesign:"separate-independent-cohorts",cohortColumnId:"column:cohort",cohort1Level:"A",cohort2Level:"B",
  independentCohortsConfirmed:"independent-disjoint-subjects",hasMissingValues:true,
  missingHandling:"exclude-complete-pairs-prespecified",columnsDistinct:true
 }};
 for(const [patch,id] of [
  [{independentCohortsConfirmed:"overlap-or-uncertain"},"roc-comparison-abstain-cohort-overlap"],
  [{missingHandling:"not-prespecified"},"roc-comparison-abstain-unpaired-missing-policy"]
 ]){
  const decision=buildRecommendations(methods,rules,{...base,rocComparison:{...base.rocComparison,...patch}});
  assert.equal(decision.abstentions.some(rule=>rule.id===id),true);
  assert.equal(decision.recommendations.some(item=>item.methodId==="compare-two-roc-curves"),false);
 }
});


test("ROC comparison explicitly asks for the estimand and abstains from unsupported stochastic targets",()=>{
 const base={analysisPurpose:"roc-comparison",rocComparison:{
  referenceStandardColumnId:"column:status",marker1ColumnId:"column:marker",marker2ColumnId:"column:marker2",
  referenceStandardDefinition:"Pathology",caseLevel:"case",marker1Direction:"<",marker2Direction:"<",
  subjectDesign:"same-subjects-paired",comparisonTarget:"auc-difference",hasMissingValues:false,
  missingHandling:"no-missing-values",confLevel:0.95,columnsDistinct:true
 }};
 for(const [target,id] of [
  ["whole-curve","roc-comparison-abstain-whole-curve"],
  ["sensitivity-at-specificity","roc-comparison-abstain-fixed-specificity"],
  ["specificity-at-sensitivity","roc-comparison-abstain-fixed-sensitivity"],
  ["partial-auc","roc-comparison-abstain-partial-auc"]
 ]){
  const decision=buildRecommendations(methods,rules,{...base,rocComparison:{...base.rocComparison,comparisonTarget:target}});
  assert.equal(decision.abstentions.some(rule=>rule.id===id),true);
  assert.equal(decision.recommendations.some(item=>item.methodId==="compare-two-roc-curves"),false);
 }
});


const welchProfile={
 rowCount:10,
 columns:[
  {id:"column:outcome",name:"outcome",storageType:"number",inferredMeasurement:"continuous",nValid:10,nMissing:0,nUnique:10,observedLevels:[1,2,3,4,5,6,7,8,9,10],possibleIdentifierSignals:[],distributionSignals:[]},
  {id:"column:group",name:"group",storageType:"string",inferredMeasurement:"binary",nValid:10,nMissing:0,nUnique:2,observedLevels:["A","B"],categoryCounts:{'"A"':4,'"B"':6},possibleIdentifierSignals:[],possibleRoleSignals:["name-suggests-group-or-condition"],distributionSignals:[]}
 ]
};

test("Welch mean-comparison purpose requires a continuous outcome and two adequately populated independent groups",()=>{
 assert.equal(getAnalysisPurposeCandidates(welchProfile).some(item=>item.value==="compare-two-independent-means"),true);
 assert.deepEqual(getWelchOutcomeCandidates(welchProfile).map(item=>item.value),["column:outcome"]);
 assert.deepEqual(getWelchGroupCandidates(welchProfile).map(item=>item.value),["column:group"]);
 assert.deepEqual(getWelchGroupLevelCandidates(welchProfile,{welchMeanComparison:{groupColumnId:"column:group"}}).map(item=>item.value),["A","B"]);
 const tooSmall={...welchProfile,columns:welchProfile.columns.map(column=>column.id==="column:group"?{...column,categoryCounts:{'"A"':1,'"B"':9}}:column)};
 assert.equal(getAnalysisPurposeCandidates(tooSmall).some(item=>item.value==="compare-two-independent-means"),false);
});

test("Welch intake confirms quantitative scale, independence, mean estimand, zero null, and prespecified alternative",()=>{
 let context={analysisPurpose:"compare-two-independent-means"},answered=[];
 let question=getNextQuestion(questions,rules,welchProfile,context,answered);
 assert.equal(question?.id,"research-question");
 let result=applyQuestionAnswer(context,question,"Compare mean outcome between two independent groups.",welchProfile,answered);
 context=result.studyContext;answered=result.answeredQuestionIds;
 question=getNextQuestion(questions,rules,welchProfile,context,answered);assert.equal(question?.id,"welch-outcome-column");
 result=applyQuestionAnswer(context,question,"column:outcome",welchProfile,answered);context=result.studyContext;answered=result.answeredQuestionIds;
 question=getNextQuestion(questions,rules,welchProfile,context,answered);assert.equal(question?.id,"welch-group-column");
 result=applyQuestionAnswer(context,question,"column:group",welchProfile,answered);context=result.studyContext;answered=result.answeredQuestionIds;
 question=getNextQuestion(questions,rules,welchProfile,context,answered);assert.equal(question?.id,"welch-group1-level");
 result=applyQuestionAnswer(context,question,"A",welchProfile,answered);context=result.studyContext;answered=result.answeredQuestionIds;
 question=getNextQuestion(questions,rules,welchProfile,context,answered);assert.equal(question?.id,"welch-group-meaning");
 result=applyQuestionAnswer(context,question,"Group A is usual care; Group B is intervention.",welchProfile,answered);context=result.studyContext;answered=result.answeredQuestionIds;
 question=getNextQuestion(questions,rules,welchProfile,context,answered);assert.equal(question?.id,"welch-scale-confirmation");
 result=applyQuestionAnswer(context,question,"meaningful-quantitative-scale",welchProfile,answered);context=result.studyContext;answered=result.answeredQuestionIds;
 question=getNextQuestion(questions,rules,welchProfile,context,answered);assert.equal(question?.id,"welch-independence-confirmation");
 result=applyQuestionAnswer(context,question,"independent-one-row-per-unit",welchProfile,answered);context=result.studyContext;answered=result.answeredQuestionIds;
 question=getNextQuestion(questions,rules,welchProfile,context,answered);assert.equal(question?.id,"welch-mean-estimand-confirmation");
 result=applyQuestionAnswer(context,question,"mean-difference-intended",welchProfile,answered);context=result.studyContext;answered=result.answeredQuestionIds;
 question=getNextQuestion(questions,rules,welchProfile,context,answered);assert.equal(question?.id,"welch-causal-intent");
 result=applyQuestionAnswer(context,question,"descriptive-association",welchProfile,answered);context=result.studyContext;answered=result.answeredQuestionIds;
 question=getNextQuestion(questions,rules,welchProfile,context,answered);assert.equal(question?.id,"welch-null-difference");
 result=applyQuestionAnswer(context,question,"zero-difference",welchProfile,answered);context=result.studyContext;answered=result.answeredQuestionIds;
 question=getNextQuestion(questions,rules,welchProfile,context,answered);assert.equal(question?.id,"welch-alternative");
 result=applyQuestionAnswer(context,question,"two.sided",welchProfile,answered);context=result.studyContext;answered=result.answeredQuestionIds;
 question=getNextQuestion(questions,rules,welchProfile,context,answered);assert.equal(question?.id,"welch-confidence-level");
 result=applyQuestionAnswer(context,question,0.95,welchProfile,answered);context=result.studyContext;answered=result.answeredQuestionIds;
 assert.equal(getNextQuestion(questions,rules,welchProfile,context,answered),null);
 const decision=buildRecommendations(methods,rules,context);
 assert.equal(decision.recommendations.some(item=>item.methodId==="welch-two-independent-means"),true);
 assert.equal(decision.recommendations.find(item=>item.methodId==="welch-two-independent-means")?.runnable,true);
});

test("Welch routing abstains for nonquantitative, dependent, non-mean, causal, or unprespecified designs",()=>{
 const base={analysisPurpose:"compare-two-independent-means",welchMeanComparison:{
  outcomeColumnId:"column:outcome",groupColumnId:"column:group",group1Level:"A",groupMeaning:"Two groups",
  scaleConfirmation:"meaningful-quantitative-scale",independenceConfirmation:"independent-one-row-per-unit",
  meanEstimandConfirmation:"mean-difference-intended",causalIntent:"descriptive-association",nullDifferenceConfirmation:"zero-difference",
  alternative:"two.sided",hasMissingValues:false,missingHandling:"no-missing-values",confLevel:0.95
 }};
 for(const [patch,id] of [
  [{scaleConfirmation:"not-meaningful-or-ordinal"},"welch-abstain-nonquantitative"],
  [{independenceConfirmation:"paired-repeated-or-clustered"},"welch-abstain-dependent-units"],
  [{meanEstimandConfirmation:"other-estimand"},"welch-abstain-other-estimand"],
  [{causalIntent:"causal-effect-intended"},"welch-abstain-causal-intent"],
  [{nullDifferenceConfirmation:"nonzero-or-uncertain"},"welch-abstain-nonzero-null"],
  [{alternative:"unsure"},"welch-abstain-alternative-unknown"]
 ]){
  const decision=buildRecommendations(methods,rules,{...base,welchMeanComparison:{...base.welchMeanComparison,...patch}});
  assert.equal(decision.abstentions.some(rule=>rule.id===id),true);
  assert.equal(decision.recommendations.some(item=>item.methodId==="welch-two-independent-means"),false);
 }
});

test("Welch intake asks for complete-case policy when profile reports missing outcome values",()=>{
 const profile={...welchProfile,rowCount:10,columns:welchProfile.columns.map(column=>column.id==="column:outcome"?{...column,nValid:8,nMissing:2}:column)};
 let context={analysisPurpose:"compare-two-independent-means",welchMeanComparison:{outcomeColumnId:"column:outcome",groupColumnId:"column:group",group1Level:"A",groupMeaning:"Two groups",scaleConfirmation:"meaningful-quantitative-scale",independenceConfirmation:"independent-one-row-per-unit",meanEstimandConfirmation:"mean-difference-intended",causalIntent:"descriptive-association",nullDifferenceConfirmation:"zero-difference",alternative:"two.sided"}};
 let answered=["research-question","welch-outcome-column","welch-group-column","welch-group1-level","welch-group-meaning","welch-scale-confirmation","welch-independence-confirmation","welch-mean-estimand-confirmation","welch-causal-intent","welch-null-difference","welch-alternative"];
 const question=getNextQuestion(questions,rules,profile,context,answered);
 assert.equal(question?.id,"welch-missing-policy");
});


test("versioned navigator catalogs have unique IDs and closed cross-catalog references", () => {
  const uniqueIds = (items, label) => {
    const ids = items.map(item => item.id);
    assert.equal(new Set(ids).size, ids.length, label + " IDs must be unique");
    assert.ok(ids.every(id => typeof id === "string" && id.length > 0), label + " IDs must be non-empty strings");
    return new Set(ids);
  };

  const methodIds = uniqueIds(methods, "Method");
  const questionIds = uniqueIds(questions, "Question");
  const ruleIds = uniqueIds(rules, "Rule");
  const scenarioIds = uniqueIds(scenarios, "Scenario");
  for (const rule of rules) {
    for (const scenarioId of rule.testCaseIds ?? []) {
      assert.ok(scenarioIds.has(scenarioId), rule.id + " references unknown scenario " + scenarioId);
    }
  }

  for (const rule of rules) {
    if (rule.action === "prefer" || rule.action === "include") {
      assert.ok(Array.isArray(rule.methodIds) && rule.methodIds.length > 0, rule.id + " must identify candidate methods");
      assert.equal(new Set(rule.methodIds).size, rule.methodIds.length, rule.id + " must not repeat candidate methods");
    }
    for (const methodId of rule.methodIds ?? []) {
      assert.ok(methodIds.has(methodId), rule.id + " references unknown method " + methodId);
    }
    if (rule.action === "ask") {
      assert.ok(questionIds.has(rule.questionId), rule.id + " references unknown question " + rule.questionId);
    }
  }

  for (const scenario of scenarios) {
    for (const methodId of scenario.expectedIncluded ?? []) {
      assert.ok(methodIds.has(methodId), scenario.id + " expects unknown method " + methodId);
    }
    for (const methodId of scenario.expectedNotIncluded ?? []) {
      assert.ok(methodIds.has(methodId), scenario.id + " excludes unknown method " + methodId);
    }
    for (const ruleId of scenario.expectedAbstentions ?? []) {
      assert.ok(ruleIds.has(ruleId), scenario.id + " expects unknown abstention rule " + ruleId);
    }
    for (const questionId of scenario.expectedQuestions ?? []) {
      assert.ok(questionIds.has(questionId), scenario.id + " expects unknown question " + questionId);
    }
  }

  for (const method of methods) {
    if (method.implementation?.studioExecutionStatus === "implemented-and-verified") {
      assert.equal(method.implementation.status, "implemented", method.id + " must have implemented API status");
      assert.ok(typeof method.implementation.verifiedSource === "string" && method.implementation.verifiedSource.length > 0,
        method.id + " must retain its exact verified source reference");
    }
  }
});


function pairedMeanProfile(missingBefore=0,missingAfter=0){
 return {rowCount:8,columns:[
  {id:"column:before",name:"before",storageType:"number",inferredMeasurement:"continuous",nValid:8-missingBefore,nMissing:missingBefore,nUnique:7,observedLevels:[1,2,3,4,5,6,7],possibleIdentifierSignals:["all-present-values-unique"],possibleRoleSignals:[],distributionSignals:[]},
  {id:"column:after",name:"after",storageType:"number",inferredMeasurement:"continuous",nValid:8-missingAfter,nMissing:missingAfter,nUnique:7,observedLevels:[2,3,4,5,6,7,8],possibleIdentifierSignals:["all-present-values-unique"],possibleRoleSignals:[],distributionSignals:[]}
 ],dataQuality:{}};
}

test("paired mean intake asks design and estimand questions before an integrated candidate is shown",()=>{
 const profile=pairedMeanProfile();let context={},answered=[];
 const step=(id,value)=>{
  const question=getNextQuestion(questions,rules,profile,context,answered);
  assert.equal(question?.id,id);
  const result=applyQuestionAnswer(context,question,value,profile,answered);
  context=result.studyContext;answered=result.answeredQuestionIds;
 };
 step("analysis-purpose","compare-paired-means");
 step("research-question","Estimate the prespecified mean within-unit change.");
 step("paired-mean-first-column","column:before");
 step("paired-mean-second-column","column:after");
 step("paired-mean-measurement-values-confirmation",true);
 step("paired-mean-pairing-structure","same-unit-one-pair-per-row");
 step("paired-mean-first-scale-confirmation","meaningful-quantitative-scale");
 step("paired-mean-second-scale-confirmation","meaningful-quantitative-scale");
 step("paired-mean-same-construct-confirmation",true);
 step("paired-mean-independent-pairs-confirmation",true);
 step("paired-mean-estimand-confirmation","mean-difference");
 step("paired-mean-causal-intent","descriptive-association");
 step("paired-mean-null-difference",0);
 step("paired-mean-alternative","two.sided");
 step("paired-mean-confidence-level",0.95);
 assert.equal(getNextQuestion(questions,rules,profile,context,answered),null);
 const decision=buildRecommendations(methods,rules,context);
 const candidate=decision.recommendations.find(item=>item.methodId==="paired-t-mean-difference");
 assert.ok(candidate,"Paired candidate missing: "+JSON.stringify({context,matched:decision.matchedRules.map(rule=>rule.id),abstentions:decision.abstentions.map(rule=>rule.id)}));
 assert.equal(candidate.runnable,true);
 assert.equal(candidate.integrationStatus,"implemented-and-verified");
 assert.equal(decision.abstentions.some(rule=>rule.id.startsWith("paired-mean-abstain-")),false);
});

test("paired mean route abstains when row-wise pairing is not verified",()=>{
 const profile=pairedMeanProfile();let context={},answered=[];
 const answer=(id,value)=>{
  const question=getNextQuestion(questions,rules,profile,context,answered);
  assert.equal(question?.id,id);
  const result=applyQuestionAnswer(context,question,value,profile,answered);
  context=result.studyContext;answered=result.answeredQuestionIds;
 };
 answer("analysis-purpose","compare-paired-means");
 answer("research-question","Compare two measurements.");
 answer("paired-mean-first-column","column:before");
 answer("paired-mean-second-column","column:after");
 answer("paired-mean-measurement-values-confirmation",true);
 answer("paired-mean-pairing-structure","independent-units");
 assert.equal(getNextQuestion(questions,rules,profile,context,answered),null);
 const decision=buildRecommendations(methods,rules,context);
 assert.equal(decision.recommendations.some(item=>item.methodId==="paired-t-mean-difference"),false);
 assert.equal(decision.abstentions.some(rule=>rule.id==="paired-mean-abstain-unverified-pairing"),true);
});

test("paired mean route requires prespecified complete-pair exclusion when either column has missing values",()=>{
 const profile=pairedMeanProfile(1,0);let context={},answered=[];
 const answer=(id,value)=>{
  const question=getNextQuestion(questions,rules,profile,context,answered);
  assert.equal(question?.id,id);
  const result=applyQuestionAnswer(context,question,value,profile,answered);
  context=result.studyContext;answered=result.answeredQuestionIds;
 };
 answer("analysis-purpose","compare-paired-means");
 answer("research-question","Estimate mean paired change.");
 answer("paired-mean-first-column","column:before");
 answer("paired-mean-second-column","column:after");
 answer("paired-mean-measurement-values-confirmation",true);
 answer("paired-mean-pairing-structure","same-unit-one-pair-per-row");
 answer("paired-mean-first-scale-confirmation","meaningful-quantitative-scale");
 answer("paired-mean-second-scale-confirmation","meaningful-quantitative-scale");
 answer("paired-mean-same-construct-confirmation",true);
 answer("paired-mean-independent-pairs-confirmation",true);
 answer("paired-mean-estimand-confirmation","mean-difference");
 answer("paired-mean-causal-intent","descriptive-association");
 assert.equal(getNextQuestion(questions,rules,profile,context,answered)?.id,"paired-mean-missing-policy");
 const question=getNextQuestion(questions,rules,profile,context,answered);
 const result=applyQuestionAnswer(context,question,"not-prespecified",profile,answered);
 context=result.studyContext;answered=result.answeredQuestionIds;
 assert.equal(getNextQuestion(questions,rules,profile,context,answered),null);
 const decision=buildRecommendations(methods,rules,context);
 assert.equal(decision.recommendations.some(item=>item.methodId==="paired-t-mean-difference"),false);
 assert.equal(decision.abstentions.some(rule=>rule.id==="paired-mean-abstain-missing-policy"),true);
});

test("changing the first paired measurement clears all dependent design and inference answers",()=>{
 const profile=pairedMeanProfile();let context={},answered=[];
 const first=questions.find(question=>question.id==="paired-mean-first-column");
 let result=applyQuestionAnswer(context,first,"column:before",profile,answered);
 context=result.studyContext;answered=result.answeredQuestionIds;
 for(const [id,value] of [
  ["paired-mean-second-column","column:after"],
  ["paired-mean-measurement-values-confirmation",true],
  ["paired-mean-pairing-structure","same-unit-one-pair-per-row"],
  ["paired-mean-first-scale-confirmation","meaningful-quantitative-scale"],
  ["paired-mean-second-scale-confirmation","meaningful-quantitative-scale"],
  ["paired-mean-same-construct-confirmation",true],
  ["paired-mean-independent-pairs-confirmation",true],
  ["paired-mean-estimand-confirmation","mean-difference"]
 ]){
  const question=questions.find(item=>item.id===id);
  result=applyQuestionAnswer(context,question,value,profile,answered);
  context=result.studyContext;answered=result.answeredQuestionIds;
 }
 result=applyQuestionAnswer(context,first,"column:after",profile,answered);
 assert.equal(result.studyContext.primaryOutcome.columnId,"column:after");
 assert.equal(result.studyContext.pairedMeanComparison.secondColumnId,undefined);
 assert.equal(result.studyContext.pairedMeanComparison.measurementsAreValuesConfirmed,undefined);
 assert.equal(result.studyContext.pairedMeanComparison.pairingStructure,undefined);
 assert.equal(result.studyContext.estimand.kind,undefined);
 assert.equal(result.studyContext.design.dependence,undefined);
 assert.equal(result.answeredQuestionIds.includes("paired-mean-second-column"),false);
 assert.equal(result.answeredQuestionIds.includes("paired-mean-measurement-values-confirmation"),false);
 assert.equal(result.answeredQuestionIds.includes("paired-mean-pairing-structure"),false);
});


test("paired mean positive and negative scenarios match only their prespecified method gates",()=>{
 const ids=["paired-two-timepoints-mean-change","paired-mean-difference-confirmed","paired-mean-difference-not-paired",
  "paired-mean-difference-clustered-abstain","paired-mean-difference-causal-abstain",
  "paired-mean-difference-missing-not-prespecified-abstain","paired-mean-difference-incompatible-measurements-abstain",
  "paired-mean-difference-nonquantitative-abstain","paired-mean-difference-other-estimand-abstain",
  "paired-mean-difference-incomplete-plan-abstain","paired-mean-difference-identifier-or-code-abstain"];
 for(const id of ids){
  const scenario=byScenario(id);
  assert.ok(scenario?.studyContext,id+" must provide an executable study-context fixture");
  const decision=buildRecommendations(methods,rules,scenario.studyContext);
  const included=decision.recommendations.filter(item=>item.methodId==="paired-t-mean-difference").map(item=>item.methodId);
  assert.deepEqual(included,scenario.expectedIncluded.includes("paired-t-mean-difference")?["paired-t-mean-difference"]:[],id+" recommendation mismatch");
  for(const expected of scenario.expectedAbstentions||[]){
   assert.ok(decision.abstentions.some(rule=>rule.id===expected),id+" missing abstention "+expected);
  }
 }
});


test("Welch one-way scenarios require confirmed roles, omnibus scope, and a complete-case policy",()=>{
 for(const id of ["three-independent-groups-mean-unequal-spread","welch-oneway-when-heterogeneous-variance","welch-oneway-variance-not-assumed-explicitly"]){
  const scenario=byScenario(id);
  assert.ok(scenario?.studyContext,id+" must provide an executable context");
  const decision=buildRecommendations(methods,rules,scenario.studyContext);
  assert.ok(decision.recommendations.some(item=>item.methodId==="welch-one-way-means"),id+" should recommend Welch one-way");
 }
 const missing=byScenario("welch-oneway-missing-not-prespecified-abstain");
 const decision=buildRecommendations(methods,rules,missing.studyContext);
 assert.equal(decision.recommendations.some(item=>item.methodId==="welch-one-way-means"),false);
 assert.ok(decision.abstentions.some(rule=>rule.id==="multi-group-abstain-unprespecified-missingness"));
});


function welchOneWayProfile(){
 return {rowCount:90,columns:[
  {id:"column:outcome",name:"outcome",storageType:"number",inferredMeasurement:"continuous",nValid:90,nMissing:0,nUnique:90,observedLevels:[],possibleIdentifierSignals:[],possibleRoleSignals:[],distributionSignals:[]},
  {id:"column:group",name:"group",storageType:"string",inferredMeasurement:"nominal",nValid:90,nMissing:0,nUnique:3,observedLevels:["A","B","C"],possibleIdentifierSignals:[],possibleRoleSignals:["name-suggests-group-or-condition"],distributionSignals:[]}
 ],dataQuality:{}};
}

test("Welch one-way intake collects a confirmed omnibus independent-groups design",()=>{
 const profile=welchOneWayProfile();let context={},answered=[];
 const step=(id,value)=>{
  const question=getNextQuestion(questions,rules,profile,context,answered);
  assert.equal(question?.id,id,"Expected "+id+" but got "+question?.id+"; context="+JSON.stringify(context)+"; answered="+JSON.stringify(answered));
  const result=applyQuestionAnswer(context,question,value,profile,answered);
  context=result.studyContext;answered=result.answeredQuestionIds;
 };
 step("analysis-purpose","test-hypothesis");
 step("research-question","Test whether the population means differ across the three independent groups.");
 step("primary-outcome-column","column:outcome");
 step("outcome-measurement-type-confirmation",{measurementType:"continuous",measurementTypeConfirmed:true});
 step("comparison-structure","multiple-independent-groups");
 step("grouping-variable","column:group");
 step("estimand-kind","mean-difference");
 step("study-design-dependence",{dependence:"independent-units",dependenceConfirmed:true});
 step("multi-group-comparison-scope","omnibus");
 step("dunnett-common-variance-assumption",false);
 assert.equal(getNextQuestion(questions,rules,profile,context,answered),null);
 assert.equal(context.design.numberOfGroups,3);
 assert.deepEqual(context.design.groupLevelIds,["A","B","C"]);
 assert.equal(context.multiGroupComparison.missingHandling,"no-missing-values");
 const decision=buildRecommendations(methods,rules,context);
 assert.ok(decision.recommendations.some(item=>item.methodId==="welch-one-way-means"));
 assert.equal(decision.recommendations.some(item=>item.methodId==="classical-one-way-anova-equal-variance"),false);
});


test("one-sample t-test requires prespecified direction, missingness handling, and confidence level",()=>{
 const complete=byScenario("one-sample-mean-reference-unknown-sigma");
 assert.ok(buildRecommendations(methods,rules,complete.studyContext).recommendations.some(x=>x.methodId==="one-sample-t-test"));
 const missing=byScenario("one-sample-mean-missing-prespecified");
 assert.ok(buildRecommendations(methods,rules,missing.studyContext).recommendations.some(x=>x.methodId==="one-sample-t-test"));
 for(const [id,ruleId] of [
  ["one-sample-mean-missing-not-prespecified","one-sample-t-abstain-missing-policy"],
  ["one-sample-mean-alternative-unsure","one-sample-t-abstain-alternative"],
  ["one-sample-mean-dependent-observations","one-sample-t-abstain-dependent-observations"]
 ]){
  const scenario=byScenario(id);
  const decision=buildRecommendations(methods,rules,scenario.studyContext);
  assert.equal(decision.recommendations.some(x=>x.methodId==="one-sample-t-test"),false,id);
  assert.ok(decision.abstentions.some(x=>x.id===ruleId),id+" should trigger "+ruleId);
 }
});

test("one-sample t adaptive intake asks missingness, alternative, and confidence in order",()=>{
 const profile={rowCount:4,columns:[{
  id:"column:score",name:"score",storageType:"number",inferredMeasurement:"continuous",
  nValid:3,nMissing:1,nUnique:3,observedLevels:[],possibleIdentifierSignals:[],possibleRoleSignals:[],distributionSignals:[]
 }],dataQuality:{}};
 let context={
  analysisPurpose:"test-hypothesis",
  estimand:{kind:"mean-difference",referenceValue:5},
  primaryOutcome:{columnId:"column:score",roleConfirmed:true,measurementType:"continuous",measurementTypeConfirmed:true},
  roleBindings:{outcomeColumnIds:["column:score"]},
  design:{comparisonStructure:"one-sample-vs-reference",dependence:"independent-units",dependenceConfirmed:true,sampleSize:3},
  measurementContext:{knownPopulationSDConfirmed:false},
  analysisPlan:{hypothesisTiming:"specified-before-outcome-inspection",primaryOutcomeTiming:"specified-before-outcome-inspection",analysisPlanStatus:"written-before-analysis"}
 };
 let answered=["analysis-purpose","research-question","primary-outcome-column","outcome-measurement-type-confirmation","comparison-structure","estimand-kind","study-design-dependence","one-sample-reference-value","known-population-sd-provenance"];
 let question=getNextQuestion(questions,rules,profile,context,answered);
 assert.equal(question?.id,"one-sample-t-missing-policy");
 let result=applyQuestionAnswer(context,question,"exclude-complete-cases-prespecified",profile,answered);
 context=result.studyContext;answered=result.answeredQuestionIds;
 question=getNextQuestion(questions,rules,profile,context,answered);
 assert.equal(question?.id,"one-sample-t-alternative");
 result=applyQuestionAnswer(context,question,"two.sided",profile,answered);
 context=result.studyContext;answered=result.answeredQuestionIds;
 question=getNextQuestion(questions,rules,profile,context,answered);
 assert.equal(question?.id,"one-sample-t-confidence-level");
 result=applyQuestionAnswer(context,question,0.95,profile,answered);
 context=result.studyContext;answered=result.answeredQuestionIds;
 assert.equal(getNextQuestion(questions,rules,profile,context,answered),null);
 assert.ok(buildRecommendations(methods,rules,context).recommendations.some(x=>x.methodId==="one-sample-t-test"));
});


test("Kruskal-Wallis routing requires confirmed ordinal order and prespecified missingness",()=>{
 for(const id of ["kruskal-wallis-independent-ordinal-three-groups","kruskal-wallis-independent-missing-prespecified","kruskal-wallis-independent-continuous-omnibus"]){
  const scenario=byScenario(id);
  assert.ok(buildRecommendations(methods,rules,scenario.studyContext).recommendations.some(x=>x.methodId==="kruskal-wallis-independent-groups"),id);
 }
 for(const [id,ruleId] of [
  ["kruskal-wallis-independent-missing-not-prespecified","multi-group-abstain-unprespecified-missingness"],
  ["kruskal-wallis-ordinal-order-unconfirmed","ordinal-category-order-not-confirmed-abstain"]
 ]){
  const scenario=byScenario(id);
  const decision=buildRecommendations(methods,rules,scenario.studyContext);
  assert.equal(decision.recommendations.some(x=>x.methodId==="kruskal-wallis-independent-groups"),false,id);
  assert.ok(decision.abstentions.some(x=>x.id===ruleId),id+" should trigger "+ruleId);
 }
});


test("Cochran's Q requires explicit independence between complete blocks",()=>{
 const confirmed=recommend("cochran-q-three-related-binary-conditions");
 assert.equal(confirmed.recommendations.some(item=>item.methodId==="cochran-q-complete-block-binary-omnibus"),true);
 const unknown=byScenario("cochran-q-block-independence-unknown");
 const answered=questions.map(question=>question.id).filter(id=>id!=="blocks-independence-confirmation");
 const next=getNextQuestion(questions,rules,{rowCount:90,columns:[]},unknown.studyContext,answered);
 assert.equal(next?.id,"blocks-independence-confirmation");
 const dependent=structuredClone(unknown.studyContext);
 dependent.design.blocksIndependentConfirmed=false;
 const rejected=buildRecommendations(methods,rules,dependent);
 assert.equal(rejected.recommendations.some(item=>item.methodId==="cochran-q-complete-block-binary-omnibus"),false);
});

test("Cochran's Q asks whether the primary target is omnibus before recommending it",()=>{
 const unknown=byScenario("cochran-q-primary-scope-unknown");
 const answered=questions.map(question=>question.id).filter(id=>id!=="complete-block-primary-comparison-scope");
 const next=getNextQuestion(questions,rules,{rowCount:90,columns:[]},unknown.studyContext,answered);
 assert.equal(next?.id,"complete-block-primary-comparison-scope");
 const pairwise=structuredClone(unknown.studyContext);
 pairwise.multiplicityContext.requestedComparisonScope="selected-contrasts";
 const rejected=buildRecommendations(methods,rules,pairwise);
 assert.equal(rejected.recommendations.some(item=>item.methodId==="cochran-q-complete-block-binary-omnibus"),false);
});

test("Cochran's Q asks complete-block status before block independence and omnibus scope",()=>{
 const unknown=byScenario("cochran-q-complete-block-unknown");
 const answered=questions.map(question=>question.id).filter(id=>id!=="binary-complete-block-structure-confirmation");
 const next=getNextQuestion(questions,rules,{rowCount:90,columns:[]},unknown.studyContext,answered);
 assert.equal(next?.id,"binary-complete-block-structure-confirmation");
});

test("Cochran's Q asks for the positive outcome level before complete-block confirmation",()=>{
 const unknown=byScenario("cochran-q-positive-level-unknown");
 const answered=questions.map(question=>question.id).filter(id=>id!=="one-sample-binary-positive-level");
 const next=getNextQuestion(questions,rules,{rowCount:90,columns:[{id:"response",name:"response",storageType:"number",inferredMeasurement:"binary",nValid:90,nUnique:2,observedLevels:[0,1]}]},unknown.studyContext,answered);
 assert.equal(next?.id,"one-sample-binary-positive-level");
});

test("Friedman and Quade require independent blocks and an explicit omnibus scope",()=>{
 const independentUnknown=byScenario("friedman-block-independence-unknown");
 const answeredIndependence=questions.map(question=>question.id).filter(id=>id!=="blocks-independence-confirmation");
 const nextIndependence=getNextQuestion(questions,rules,{rowCount:90,columns:[]},independentUnknown.studyContext,answeredIndependence);
 assert.equal(nextIndependence?.id,"blocks-independence-confirmation");
 const scopeUnknown=byScenario("friedman-scope-unknown");
 const answeredScope=questions.map(question=>question.id).filter(id=>id!=="complete-block-primary-comparison-scope");
 const nextScope=getNextQuestion(questions,rules,{rowCount:90,columns:[]},scopeUnknown.studyContext,answeredScope);
 assert.equal(nextScope?.id,"complete-block-primary-comparison-scope");
 const dependent=structuredClone(byScenario("friedman-complete-block-ordinal-three-treatments").studyContext);
 dependent.design.blocksIndependentConfirmed=false;
 assert.equal(buildRecommendations(methods,rules,dependent).recommendations.some(item=>item.methodId==="friedman-complete-block-omnibus"),false);
});

test("Friedman Nemenyi many-to-one requires a rejected omnibus result",()=>{
 const positive=recommend("friedman-nemenyi-many-to-one-control");
 assert.equal(positive.recommendations.some(item=>item.methodId==="nemenyi-many-to-one-after-friedman"),true);
 const unknown=byScenario("friedman-nemenyi-omnibus-result-unknown");
 const answered=questions.map(question=>question.id).filter(id=>id!=="friedman-omnibus-result-confirmation");
 const next=getNextQuestion(questions,rules,{rowCount:96,columns:[]},unknown.studyContext,answered);
 assert.equal(next?.id,"friedman-omnibus-result-confirmation");
 const negative=buildRecommendations(methods,rules,byScenario("friedman-nemenyi-omnibus-not-significant").studyContext);
 assert.equal(negative.recommendations.some(item=>item.methodId==="nemenyi-many-to-one-after-friedman"),false);
});

test("Friedman Nemenyi asks for a registered post-hoc procedure before checking the omnibus result",()=>{
 const unknown=byScenario("friedman-nemenyi-posthoc-procedure-unknown");
 const answered=questions.map(question=>question.id).filter(id=>id!=="friedman-many-to-one-posthoc-procedure");
 const next=getNextQuestion(questions,rules,{rowCount:96,columns:[]},unknown.studyContext,answered);
 assert.equal(next?.id,"friedman-many-to-one-posthoc-procedure");
});

test("Friedman Nemenyi requires a fully prespecified many-to-one family",()=>{
 const unknown=byScenario("friedman-nemenyi-family-prespec-unknown");
 const answered=questions.map(question=>question.id).filter(id=>id!=="nemenyi-many-to-one-family-prespecification");
 const next=getNextQuestion(questions,rules,{rowCount:96,columns:[]},unknown.studyContext,answered);
 assert.equal(next?.id,"nemenyi-many-to-one-family-prespecification");
 const notPrespecified=buildRecommendations(methods,rules,byScenario("friedman-nemenyi-family-not-prespecified").studyContext);
 assert.equal(notPrespecified.recommendations.some(item=>item.methodId==="nemenyi-many-to-one-after-friedman"),false);
});


test("Dunnett adaptive intake asks for a family-level alternative only after control and variance confirmation",()=>{
 const context={analysisPurpose:"test-hypothesis",estimand:{kind:"mean-difference"},
  primaryOutcome:{roleConfirmed:true,measurementType:"continuous",measurementTypeConfirmed:true},
  design:{comparisonStructure:"multiple-independent-groups",dependence:"independent-units",numberOfGroups:3,controlGroupLevel:"A",commonVarianceAssumed:true},
  multiplicityContext:{requestedComparisonScope:"many-to-one",primaryComparisonFamilySpecified:"yes"}};
 const asks=evaluateRules(rules,context);
 assert.equal(asks.some(rule=>rule.id==="dunnett-many-to-one-alternative-needs-confirmation"),true);
 assert.equal(asks.some(rule=>rule.id==="dunnett-many-to-one-common-variance-means"),false);
});

test("Friedman Nemenyi asks for family prespecification before control and post-hoc selection",()=>{
 const context={analysisPurpose:"test-hypothesis",estimand:{kind:"rank-based-comparison"},
  primaryOutcome:{roleConfirmed:true,measurementType:"continuous",measurementTypeConfirmed:true},
  roleBindings:{outcomeColumnIds:["outcome"],groupColumnIds:["condition"]},
  design:{comparisonStructure:"complete-block",dependence:"paired",pairingConfirmed:true,dependenceConfirmed:true,completeBlockConfirmed:true,blocksIndependentConfirmed:true,numberOfGroups:3},
  multiplicityContext:{requestedComparisonScope:"many-to-one"}};
 const asks=evaluateRules(rules,context);
 assert.equal(asks.some(rule=>rule.id==="nemenyi-many-to-one-family-prespec-needs-confirmation"),true);
 assert.equal(asks.some(rule=>rule.id==="many-to-one-control-group-needs-confirmation"),false);
});

test("Dunnett asks for family prespecification before control selection and abstains when the family was not prespecified",()=>{
 const context={analysisPurpose:"test-hypothesis",estimand:{kind:"mean-difference"},
  primaryOutcome:{roleConfirmed:true,measurementType:"continuous",measurementTypeConfirmed:true},
  roleBindings:{outcomeColumnIds:["outcome"],groupColumnIds:["group"]},
  design:{comparisonStructure:"multiple-independent-groups",dependence:"independent-units",dependenceConfirmed:true,numberOfGroups:3},
  multiplicityContext:{requestedComparisonScope:"many-to-one"}};
 const asks=evaluateRules(rules,context);
 assert.equal(asks.some(rule=>rule.id==="dunnett-many-to-one-family-prespec-needs-confirmation"),true);
 const notPrespecified=recommend("dunnett-many-to-one-family-not-prespecified");
 assert.equal(notPrespecified.recommendations.some(item=>item.methodId==="dunnett-many-to-one-means"),false);
 assert.equal(notPrespecified.abstentions.some(item=>item.id==="dunnett-many-to-one-family-not-prespecified-abstain"),true);
});

test("Dunnett clarification scenarios resolve to their exact adaptive questions",()=>{
 for(const [scenarioId,ruleId] of [
  ["dunnett-many-to-one-family-prespec-needs-confirmation","dunnett-many-to-one-family-prespec-needs-confirmation"],
  ["dunnett-many-to-one-alternative-needs-confirmation","dunnett-many-to-one-alternative-needs-confirmation"]
 ]){
  const scenario=byScenario(scenarioId);
  const rule=rules.find(item=>item.id===ruleId);
  assert.ok(scenario);
  assert.ok(rule);
  assert.equal(evaluateRules(rules,scenario.studyContext).some(item=>item.id===ruleId),true);
  const question=questions.find(item=>item.id===rule.questionId);
  assert.equal(question?.prompt.en,scenario.expectedQuestion);
  assert.equal(recommend(scenarioId).recommendations.some(item=>item.methodId==="dunnett-many-to-one-means"),false);
 }
});

test("Dunn many-to-one requires a prespecified family and rank direction",()=>{
 const positive=recommend("dunn-many-to-one-control-rank");
 const dunn=positive.recommendations.find(item=>item.methodId==="dunn-many-to-one-after-kruskal");
 assert.ok(dunn);
 assert.equal(dunn.runnable,true);
 const familyAsk=byScenario("dunn-many-to-one-family-prespec-needs-confirmation");
 assert.equal(evaluateRules(rules,familyAsk.studyContext).some(rule=>rule.id==="dunn-many-to-one-family-prespec-needs-confirmation"),true);
 const familyNo=recommend("dunn-many-to-one-family-not-prespecified");
 assert.equal(familyNo.recommendations.some(item=>item.methodId==="dunn-many-to-one-after-kruskal"),false);
 assert.equal(familyNo.abstentions.some(item=>item.id==="dunn-many-to-one-family-not-prespecified-abstain"),true);
 const omnibusAsk=byScenario("dunn-many-to-one-omnibus-status-needs-confirmation");
 assert.equal(evaluateRules(rules,omnibusAsk.studyContext).some(rule=>rule.id==="dunn-kruskal-omnibus-status-needs-confirmation"),true);
 for(const scenarioId of ["dunn-many-to-one-omnibus-not-rejected","dunn-many-to-one-omnibus-not-run"]){
  const gated=recommend(scenarioId);
  assert.equal(gated.recommendations.some(item=>item.methodId==="dunn-many-to-one-after-kruskal"),false);
  assert.equal(gated.abstentions.some(item=>item.id==="dunn-kruskal-omnibus-not-rejected-abstain"),true);
 }
 const altAsk=byScenario("dunn-many-to-one-alternative-needs-confirmation");
 assert.equal(evaluateRules(rules,altAsk.studyContext).some(rule=>rule.id==="dunn-many-to-one-alternative-needs-confirmation"),true);
 const altQuestion=questions.find(item=>item.id==="many-to-one-rank-alternative");
 assert.equal(altQuestion?.studyContextPath,"studyContext.multiplicityContext.manyToOneRankAlternative");
 const altUnsure=recommend("dunn-many-to-one-alternative-unsure");
 assert.equal(altUnsure.recommendations.some(item=>item.methodId==="dunn-many-to-one-after-kruskal"),false);
 assert.equal(altUnsure.abstentions.some(item=>item.id==="dunn-many-to-one-alternative-unsure-abstain"),true);
});

test("Conover many-to-one requires prespecified family, omnibus rejection, and rank direction",()=>{
 const positive=recommend("conover-many-to-one-control-rank");
 const conover=positive.recommendations.find(item=>item.methodId==="conover-many-to-one-after-kruskal");
 assert.ok(conover);
 assert.equal(conover.runnable,true);
 const familyAsk=byScenario("conover-many-to-one-family-prespec-needs-confirmation");
 assert.equal(evaluateRules(rules,familyAsk.studyContext).some(rule=>rule.id==="conover-many-to-one-family-prespec-needs-confirmation"),true);
 const familyNo=recommend("conover-many-to-one-family-not-prespecified");
 assert.equal(familyNo.recommendations.some(item=>item.methodId==="conover-many-to-one-after-kruskal"),false);
 assert.equal(familyNo.abstentions.some(item=>item.id==="conover-many-to-one-family-not-prespecified-abstain"),true);
 const altAsk=byScenario("conover-many-to-one-alternative-needs-confirmation");
 assert.equal(evaluateRules(rules,altAsk.studyContext).some(rule=>rule.id==="conover-many-to-one-alternative-needs-confirmation"),true);
 const omnibusAsk=byScenario("conover-many-to-one-omnibus-status-needs-confirmation");
 assert.equal(evaluateRules(rules,omnibusAsk.studyContext).some(rule=>rule.id==="conover-kruskal-omnibus-status-needs-confirmation"),true);
 for(const scenarioId of ["conover-many-to-one-omnibus-not-rejected","conover-many-to-one-omnibus-not-run"]){
  const gated=recommend(scenarioId);
  assert.equal(gated.recommendations.some(item=>item.methodId==="conover-many-to-one-after-kruskal"),false);
  assert.equal(gated.abstentions.some(item=>item.id==="conover-kruskal-omnibus-not-rejected-abstain"),true);
 }
 const altUnsure=recommend("conover-many-to-one-alternative-unsure");
 assert.equal(altUnsure.recommendations.some(item=>item.methodId==="conover-many-to-one-after-kruskal"),false);
 assert.equal(altUnsure.abstentions.some(item=>item.id==="conover-many-to-one-alternative-unsure-abstain"),true);
 assert.equal(recommend("conover-many-to-one-control-not-first-sort-order").recommendations.some(item=>item.methodId==="conover-many-to-one-after-kruskal"),true);
});

test("Steel many-to-one requires a prespecified family and rank direction while qualifying median interpretation",()=>{
 const positive=recommend("steel-many-to-one-rank-sum-selected");
 const steel=positive.recommendations.find(item=>item.methodId==="steel-many-to-one-rank-sum");
 assert.ok(steel);
 assert.equal(steel.runnable,true);
 const familyAsk=byScenario("steel-many-to-one-family-prespec-needs-confirmation");
 assert.equal(evaluateRules(rules,familyAsk.studyContext).some(rule=>rule.id==="steel-many-to-one-family-prespec-needs-confirmation"),true);
 const familyNo=recommend("steel-many-to-one-family-not-prespecified");
 assert.equal(familyNo.recommendations.some(item=>item.methodId==="steel-many-to-one-rank-sum"),false);
 assert.equal(familyNo.abstentions.some(item=>item.id==="steel-many-to-one-family-not-prespecified-abstain"),true);
 const altAsk=byScenario("steel-many-to-one-alternative-needs-confirmation");
 assert.equal(evaluateRules(rules,altAsk.studyContext).some(rule=>rule.id==="steel-many-to-one-alternative-needs-confirmation"),true);
 const altUnsure=recommend("steel-many-to-one-alternative-unsure");
 assert.equal(altUnsure.recommendations.some(item=>item.methodId==="steel-many-to-one-rank-sum"),false);
 assert.equal(altUnsure.abstentions.some(item=>item.id==="steel-many-to-one-alternative-unsure-abstain"),true);
 const shapeAsk=byScenario("steel-many-to-one-shape-interpretation-needs-confirmation");
 assert.equal(evaluateRules(rules,shapeAsk.studyContext).some(rule=>rule.id==="steel-distribution-shape-interpretation-needs-confirmation"),true);
 assert.equal(recommend("steel-many-to-one-shape-not-comparable").recommendations.some(item=>item.methodId==="steel-many-to-one-rank-sum"),true);
 assert.equal(recommend("steel-many-to-one-control-not-first-sort-order").recommendations.some(item=>item.methodId==="steel-many-to-one-rank-sum"),true);
});

test("two-proportion equivalence requires a prespecified risk-difference margin and independent Bernoulli groups",()=>{
 const positive=recommend("proportion-equivalence-risk-difference");
 assert.ok(positive.recommendations.some(item=>item.methodId==="binom-difference-equivalence"));
 const dependent=recommend("proportion-equivalence-dependent-units");
 assert.equal(dependent.recommendations.some(item=>item.methodId==="binom-difference-equivalence"),false);
 assert.equal(dependent.abstentions.some(item=>item.id==="binom-difference-equivalence-dependent-units-abstain"),true);
 const invalidMargin=recommend("proportion-equivalence-margin-invalid");
 assert.equal(invalidMargin.recommendations.some(item=>item.methodId==="binom-difference-equivalence"),false);
 assert.equal(invalidMargin.abstentions.some(item=>item.id==="binom-difference-equivalence-margin-invalid-abstain"),true);
 const missingPolicy=recommend("proportion-equivalence-missing-not-prespecified");
 assert.equal(missingPolicy.recommendations.some(item=>item.methodId==="binom-difference-equivalence"),false);
 assert.equal(missingPolicy.abstentions.some(item=>item.id==="binom-difference-equivalence-missing-policy-abstain"),true);
 const paired=recommend("proportion-equivalence-paired-design");
 assert.equal(paired.recommendations.some(item=>item.methodId==="binom-difference-equivalence"),false);
 assert.equal(paired.abstentions.some(item=>item.id==="binom-difference-equivalence-paired-design-abstain"),true);
 const question=questions.find(item=>item.id==="binomial-equivalence-margin");
 assert.equal(question?.fields?.find(field=>field.id==="scale")?.options?.[0]?.value,"proportion-difference");
});

test("Tamhane T2 requires a confirmed all-pairs family and explicit method prespecification",()=>{
 const positive=recommend("tamhane-t2-all-pairs-unequal-variance");
 assert.ok(positive.recommendations.some(item=>item.methodId==="tamhane-t2-all-pairs-unequal-variance-means"));
 const familyAsk=byScenario("tamhane-t2-family-prespec-needs-confirmation");
 assert.equal(evaluateRules(rules,familyAsk.studyContext).some(rule=>rule.id==="tamhane-t2-all-pairs-family-prespec-needs-confirmation"),true);
 const familyNo=recommend("tamhane-t2-family-not-prespecified");
 assert.equal(familyNo.recommendations.some(item=>item.methodId==="tamhane-t2-all-pairs-unequal-variance-means"),false);
 assert.equal(familyNo.abstentions.some(item=>item.id==="tamhane-t2-all-pairs-family-not-prespecified-abstain"),true);
 const procedureAsk=byScenario("tamhane-t2-procedure-needs-confirmation");
 assert.equal(evaluateRules(rules,procedureAsk.studyContext).some(rule=>rule.id==="tamhane-t2-procedure-needs-confirmation"),true);
 const procedureNo=recommend("tamhane-t2-procedure-not-prespecified");
 assert.equal(procedureNo.recommendations.some(item=>item.methodId==="tamhane-t2-all-pairs-unequal-variance-means"),false);
 assert.equal(procedureNo.abstentions.some(item=>item.id==="tamhane-t2-procedure-not-prespecified-abstain"),true);
 const familyQuestion=questions.find(item=>item.id==="all-pairs-mean-family-prespecification");
 assert.equal(familyQuestion?.studyContextPath,"studyContext.multiplicityContext.primaryComparisonFamilySpecified");
 const methodQuestion=questions.find(item=>item.id==="tamhane-t2-procedure-prespecification");
 assert.equal(methodQuestion?.studyContextPath,"studyContext.multiplicityContext.requestedMeanPosthocProcedure");
 assert.deepEqual(methodQuestion?.options.map(item=>item.value),["tamhane-t2","not-prespecified","unsure"]);
});

test("Dunnett requires an explicitly prespecified treatment-minus-control alternative",()=>{
 const positive=recommend("dunnett-many-to-one-common-variance-control");
 const dunnett=positive.recommendations.find(item=>item.methodId==="dunnett-many-to-one-means");
 assert.ok(dunnett);
 assert.equal(dunnett.runnable,true);
 const unsure=recommend("dunnett-many-to-one-alternative-unsure");
 assert.equal(unsure.recommendations.some(item=>item.methodId==="dunnett-many-to-one-means"),false);
 assert.equal(unsure.abstentions.some(item=>item.id==="dunnett-many-to-one-alternative-unsure-abstain"),true);
 const question=questions.find(item=>item.id==="dunnett-many-to-one-alternative");
 assert.equal(question?.studyContextPath,"studyContext.multiplicityContext.manyToOneAlternative");
 assert.deepEqual(question?.options.map(item=>item.value),["two.sided","greater","less","unsure"]);
});

test("Wilcoxon rank-sum is preferred only for confirmed independent two-group rank targets", () => {
  const distributional = recommend("wilcoxon-rank-sum-two-independent-groups-distributional");
  assert.equal(distributional.recommendations.some(item => item.methodId === "wilcoxon-rank-sum-two-independent-groups"), true);
  assert.equal(distributional.recommendations.find(item => item.methodId === "wilcoxon-rank-sum-two-independent-groups")?.runnable, true);
  const locationShift = recommend("wilcoxon-rank-sum-two-independent-groups-location-shift");
  assert.equal(locationShift.recommendations.some(item => item.methodId === "wilcoxon-rank-sum-two-independent-groups"), true);
  assert.equal(locationShift.recommendations.find(item => item.methodId === "wilcoxon-rank-sum-two-independent-groups")?.runnable, true);
});

test("Wilcoxon rank-sum requires confirmed ordinal order and never treats ordinal codes as a location shift", () => {
  const ordinal = recommend("wilcoxon-rank-sum-ordinal-distributional-only");
  assert.equal(ordinal.recommendations.some(item => item.methodId === "wilcoxon-rank-sum-two-independent-groups"), true);
  const unconfirmed = recommend("wilcoxon-rank-sum-ordinal-order-unconfirmed");
  assert.equal(unconfirmed.recommendations.some(item => item.methodId === "wilcoxon-rank-sum-two-independent-groups"), false);
  const ordinalShift = recommend("wilcoxon-rank-sum-ordinal-location-shift-not-supported");
  assert.equal(ordinalShift.recommendations.some(item => item.methodId === "wilcoxon-rank-sum-two-independent-groups"), false);
  assert.ok(ordinalShift.abstentions.some(rule => rule.id === "wilcoxon-rank-sum-unresolved-target-or-direction-abstains"));
});

test("Wilcoxon rank-sum abstains when independent units are not confirmed", () => {
  const result = recommend("wilcoxon-rank-sum-independence-unsure");
  assert.equal(result.recommendations.some(item => item.methodId === "wilcoxon-rank-sum-two-independent-groups"), false);
  assert.ok(result.abstentions.some(rule => rule.id === "wilcoxon-rank-sum-uncertain-independence-abstains"));
});
test("Brunner-Munzel is routed for the relative-effect estimand, not a median target or paired design", () => {
  const ordinal = recommend("ordinal-independent-groups-relative-effect-unequal-shapes");
  const bm = ordinal.recommendations.find(item => item.methodId === "brunner-munzel-relative-effect");
  assert.ok(bm);
  assert.equal(bm.runnable, true);
  assert.equal(ordinal.recommendations.some(item => item.methodId === "wilcoxon-rank-sum-two-independent-groups"), false);
  const continuous = recommend("continuous-independent-groups-relative-effect-unequal-shapes");
  assert.equal(continuous.recommendations.some(item => item.methodId === "brunner-munzel-relative-effect"), true);
  const paired = recommend("paired-relative-effect-abstains-from-brunner-munzel");
  assert.equal(paired.recommendations.some(item => item.methodId === "brunner-munzel-relative-effect"), false);
  const median = recommend("median-difference-target-does-not-select-brunner-munzel");
  assert.equal(median.recommendations.some(item => item.methodId === "brunner-munzel-relative-effect"), false);
});
test("paired Wilcoxon signed-rank is preferred only for a confirmed pseudomedian location-shift design", () => {
  const valid = recommend("paired-signed-rank-pseudomedian-confirmed");
  const method = valid.recommendations.find(item => item.methodId === "paired-wilcoxon-signed-rank");
  assert.ok(method);
  assert.equal(method.runnable, true);
  for (const id of ["paired-signed-rank-mean-target-excluded","paired-signed-rank-symmetry-unconfirmed",
    "paired-signed-rank-dependent-pairs","paired-signed-rank-missing-policy-unknown"]) {
    const result = recommend(id);
    assert.equal(result.recommendations.some(item => item.methodId === "paired-wilcoxon-signed-rank"), false, id);
  }
});
test("Dunn all-pairs is recommended only for a prespecified pooled-rank family with independent groups", () => {
  const valid = recommend("dunn-all-pairs-prespecified-rank-family");
  const method = valid.recommendations.find(item => item.methodId === "dunn-all-pairs-after-kruskal");
  assert.ok(method);
  assert.equal(method.runnable, true);
  for (const id of ["dunn-all-pairs-median-target-excluded","dunn-all-pairs-family-not-prespecified",
    "dunn-all-pairs-dependent-groups-excluded","dunn-all-pairs-gate-not-prespecified","dunn-all-pairs-missing-policy-unsure"]) {
    const result = recommend(id);
    assert.equal(result.recommendations.some(item => item.methodId === "dunn-all-pairs-after-kruskal"), false, id);
  }
});

test("Dunn all-pairs adaptive intake confirms scope, target, family, omnibus gate, adjustment, and alpha",()=>{
 const profile=welchOneWayProfile();let context={},answered=[];
 const step=(id,value)=>{
  const question=getNextQuestion(questions,rules,profile,context,answered);
  assert.equal(question?.id,id,"Expected "+id+" but got "+question?.id+"; context="+JSON.stringify(context)+"; answered="+JSON.stringify(answered));
  const result=applyQuestionAnswer(context,question,value,profile,answered);
  context=result.studyContext;answered=result.answeredQuestionIds;
 };
 step("analysis-purpose","test-hypothesis");
 step("research-question","Compare every pair of independent groups using a prespecified pooled mean-rank family.");
 step("primary-outcome-column","column:outcome");
 step("outcome-measurement-type-confirmation",{measurementType:"continuous",measurementTypeConfirmed:true});
 step("comparison-structure","multiple-independent-groups");
 step("grouping-variable","column:group");
 step("estimand-kind","rank-based-comparison");
 step("study-design-dependence",{dependence:"independent-units",dependenceConfirmed:true});
 step("multi-group-comparison-scope","all-pairs");
 step("rank-all-pairs-procedure","dunn");
 step("dunn-all-pairs-target","pooled-mean-rank-comparison");
 step("dunn-all-pairs-family",true);
 step("dunn-all-pairs-omnibus-gate",true);
 step("dunn-all-pairs-adjustment","holm");
 step("dunn-all-pairs-alpha",0.05);
 assert.equal(getNextQuestion(questions,rules,profile,context,answered),null);
 assert.equal(context.dunnAllPairs.allPairsFamilyPrespecified,true);
 assert.equal(context.dunnAllPairs.kruskalGatePrespecified,true);
 assert.equal(context.dunnAllPairs.pAdjustMethod,"holm");
 assert.equal(context.dunnAllPairs.alpha,0.05);
 assert.deepEqual(context.dunnAllPairs.groupLevels,["A","B","C"]);
 const method=buildRecommendations(methods,rules,context).recommendations.find(item=>item.methodId==="dunn-all-pairs-after-kruskal");
 assert.ok(method);
 assert.equal(method.runnable,true,"Dunn all-pairs is runnable only after the production browser flow has been verified.");
});

test("Nemenyi all-pairs is recommended only when the procedure, family, target, gate, and approximation are prespecified",()=>{
 const valid=recommend("nemenyi-all-pairs-prespecified-rank-family");
 const method=valid.recommendations.find(item=>item.methodId==="nemenyi-all-pairs-after-kruskal");
 assert.ok(method);
 assert.equal(method.runnable,true,"Nemenyi is runnable after production-browser verification.");
 for(const id of ["nemenyi-all-pairs-median-target-excluded","nemenyi-all-pairs-family-not-prespecified",
  "nemenyi-all-pairs-dependent-groups-excluded","nemenyi-all-pairs-gate-not-prespecified","nemenyi-all-pairs-missing-policy-unsure"]){
  const result=recommend(id);
  assert.equal(result.recommendations.some(item=>item.methodId==="nemenyi-all-pairs-after-kruskal"),false,id);
 }
});

test("Nemenyi adaptive intake asks for the prespecified procedure and approximation",()=>{
 const profile=welchOneWayProfile();let context={},answered=[];
 const step=(id,value)=>{
  const question=getNextQuestion(questions,rules,profile,context,answered);
  assert.equal(question?.id,id,"Expected "+id+" but got "+question?.id+"; context="+JSON.stringify(context)+"; answered="+JSON.stringify(answered));
  const result=applyQuestionAnswer(context,question,value,profile,answered);
  context=result.studyContext;answered=result.answeredQuestionIds;
 };
 step("analysis-purpose","test-hypothesis");
 step("research-question","Compare every pair of independent groups using a prespecified Nemenyi mean-rank family.");
 step("primary-outcome-column","column:outcome");
 step("outcome-measurement-type-confirmation",{measurementType:"continuous",measurementTypeConfirmed:true});
 step("comparison-structure","multiple-independent-groups");
 step("grouping-variable","column:group");
 step("estimand-kind","rank-based-comparison");
 step("study-design-dependence",{dependence:"independent-units",dependenceConfirmed:true});
 step("multi-group-comparison-scope","all-pairs");
 step("rank-all-pairs-procedure","nemenyi");
 step("nemenyi-all-pairs-target","pooled-mean-rank-comparison");
 step("nemenyi-all-pairs-family",true);
 step("nemenyi-all-pairs-omnibus-gate",true);
 step("nemenyi-all-pairs-dist","Tukey");
 step("nemenyi-all-pairs-alpha",0.05);
 assert.equal(getNextQuestion(questions,rules,profile,context,answered),null);
 assert.equal(context.rankAllPairs.procedure,"nemenyi");
 assert.equal(context.nemenyiAllPairs.dist,"Tukey");
 assert.equal(context.nemenyiAllPairs.alpha,0.05);
 const method=buildRecommendations(methods,rules,context).recommendations.find(item=>item.methodId==="nemenyi-all-pairs-after-kruskal");
 assert.ok(method);
 assert.equal(method.runnable,true);
});

test("Conover all-pairs is recommended only for its prespecified rank-residual target and family",()=>{
 const valid=recommend("conover-all-pairs-prespecified-rank-family");
 const method=valid.recommendations.find(item=>item.methodId==="conover-all-pairs-after-kruskal");
 assert.ok(method);
 assert.equal(method.runnable,true);
 for(const id of ["conover-all-pairs-median-target-excluded","conover-all-pairs-family-not-prespecified",
  "conover-all-pairs-dependent-groups-excluded","conover-all-pairs-gate-not-prespecified","conover-all-pairs-missing-policy-unsure"]){
  assert.equal(recommend(id).recommendations.some(item=>item.methodId==="conover-all-pairs-after-kruskal"),false,id);
 }
});

test("Conover adaptive intake asks for the procedure, rank-residual target, and adjustment",()=>{
 const profile=welchOneWayProfile();let context={},answered=[];
 const step=(id,value)=>{
  const question=getNextQuestion(questions,rules,profile,context,answered);
  assert.equal(question?.id,id,"Expected "+id+" but got "+question?.id+"; context="+JSON.stringify(context)+"; answered="+JSON.stringify(answered));
  const result=applyQuestionAnswer(context,question,value,profile,answered);
  context=result.studyContext;answered=result.answeredQuestionIds;
 };
 step("analysis-purpose","test-hypothesis");
 step("research-question","Compare every pair of independent groups using a prespecified Conover rank-residual family.");
 step("primary-outcome-column","column:outcome");
 step("outcome-measurement-type-confirmation",{measurementType:"continuous",measurementTypeConfirmed:true});
 step("comparison-structure","multiple-independent-groups");
 step("grouping-variable","column:group");
 step("estimand-kind","rank-based-comparison");
 step("study-design-dependence",{dependence:"independent-units",dependenceConfirmed:true});
 step("multi-group-comparison-scope","all-pairs");
 step("rank-all-pairs-procedure","conover");
 step("conover-all-pairs-target","mean-rank-residual-contrast");
 step("conover-all-pairs-family",true);
 step("conover-all-pairs-omnibus-gate",true);
 step("conover-all-pairs-adjustment","single-step");
 step("conover-all-pairs-alpha",0.05);
 assert.equal(getNextQuestion(questions,rules,profile,context,answered),null);
 assert.equal(context.rankAllPairs.procedure,"conover");
 assert.equal(context.conoverAllPairs.pAdjustMethod,"single-step");
 const method=buildRecommendations(methods,rules,context).recommendations.find(item=>item.methodId==="conover-all-pairs-after-kruskal");
 assert.ok(method);
 assert.equal(method.runnable,true);
});

test("DSCF all-pairs is recommended only for a prespecified pairwise Mann-Whitney family",()=>{
 const valid=recommend("dscf-all-pairs-prespecified-family");
 const method=valid.recommendations.find(item=>item.methodId==="dscf-all-pairs-after-kruskal");
 assert.ok(method);
 assert.equal(method.runnable,true);
 for(const id of ["dscf-all-pairs-other-estimand","dscf-all-pairs-family-not-prespecified",
  "dscf-all-pairs-method-not-prespecified","dscf-all-pairs-missing-policy-unsure","dscf-all-pairs-dependent-groups-excluded"]){
  assert.equal(recommend(id).recommendations.some(item=>item.methodId==="dscf-all-pairs-after-kruskal"),false,id);
 }
});

test("DSCF adaptive intake does not invent a Kruskal-Wallis gate or alpha requirement",()=>{
 const profile=welchOneWayProfile();let context={},answered=[];
 const step=(id,value)=>{
  const question=getNextQuestion(questions,rules,profile,context,answered);
  assert.equal(question?.id,id,"Expected "+id+" but got "+question?.id+"; context="+JSON.stringify(context)+"; answered="+JSON.stringify(answered));
  const result=applyQuestionAnswer(context,question,value,profile,answered);
  context=result.studyContext;answered=result.answeredQuestionIds;
 };
 step("analysis-purpose","test-hypothesis");
 step("research-question","Compare every pair of independent groups using a prespecified DSCF Mann-Whitney family.");
 step("primary-outcome-column","column:outcome");
 step("outcome-measurement-type-confirmation",{measurementType:"continuous",measurementTypeConfirmed:true});
 step("comparison-structure","multiple-independent-groups");
 step("grouping-variable","column:group");
 step("estimand-kind","rank-based-comparison");
 step("study-design-dependence",{dependence:"independent-units",dependenceConfirmed:true});
 step("multi-group-comparison-scope","all-pairs");
 step("rank-all-pairs-procedure","dscf");
 step("dscf-all-pairs-target","pairwise-mann-whitney-distribution");
 step("dscf-all-pairs-family",true);
 step("dscf-all-pairs-prespecified",true);
 assert.equal(getNextQuestion(questions,rules,profile,context,answered),null);
 assert.equal(context.rankAllPairs.procedure,"dscf");
 assert.equal(context.dscfAllPairs.procedurePrespecified,true);
 assert.equal(Object.hasOwn(context.dscfAllPairs,"kruskalGatePrespecified"),false);
 assert.equal(Object.hasOwn(context.dscfAllPairs,"alpha"),false);
 const method=buildRecommendations(methods,rules,context).recommendations.find(item=>item.methodId==="dscf-all-pairs-after-kruskal");
 assert.ok(method);
 assert.equal(method.runnable,true);
});


test("Cox is recommended only through the fully confirmed survival intake",()=>{
 const legacyContext={
  analysisPurpose:"estimate",
  roleBindings:{timeColumnId:"followup",eventColumnId:"event"},
  design:{dependence:"independent-units",dependenceConfirmed:true}
 };
 const premature=buildRecommendations(methods,rules,legacyContext);
 assert.equal(premature.recommendations.some(item=>item.methodId==="cox-proportional-hazards-regression"),false);
 const confirmed=recommend("right-censored-survival-adjusted-hazard");
 const cox=confirmed.recommendations.find(item=>item.methodId==="cox-proportional-hazards-regression");
 assert.equal(cox?.runnable,true);
 assert.ok(cox.ruleIds.includes("coxph-right-censored-single-event"));
});

 
test("stratified baseline hazards abstain from the initial Cox route",()=>{
 const context={
  analysisPurpose:"model-survival-outcome",
  coxph:{
   timeColumnId:"time",eventColumnId:"status",predictorColumnIds:["age"],
   eventCodingConfirmed:true,eventLevel:"1",censorLevel:"0",
   timeOriginConfirmed:true,timeOriginDescription:"Since enrollment",timeUnit:"days",
   eventDefinitionConfirmed:true,censoringMechanismConfirmed:true,independentUnitsConfirmed:true,
   baselineCovariatesConfirmed:true,strataRequired:true,competingRisks:"none",
   target:"adjusted-association",predictorLevelsConfirmed:true,missingHandling:"no-missing-values"
  }
 };
 const result=buildRecommendations(methods,rules,context);
 assert.equal(result.recommendations.some(item=>item.methodId==="cox-proportional-hazards-regression"),false);
 assert.ok(result.abstentions.some(rule=>rule.id==="coxph-stratified-baseline-hazards"));
});


test("rStats.js 1.44 planning additions are catalogued but gated from recommendation and execution",()=>{
 const expected={
  "trialsize-two-independent-means-planning":["twoSampleMeanEquality","twoSampleMeanEquivalence","twoSampleMeanNis"],
  "trialsize-two-independent-proportions-planning":["twoSampleProportionEquality","twoSampleProportionEquivalence","twoSampleProportionNis"],
  "trialsize-exponential-survival-planning":["twoSampleSurvivalEquality","twoSampleSurvivalEquivalence","twoSampleSurvivalNis"],
  "trialsize-cox-ph-planning":["coxEquality","coxEquivalence","coxNis"],
  "trialsize-mcnemar-approximate-sample-size":["mcnemarSampleSize"],
  "webpower-repeated-measures-anova-planning":["wpRmanova"],
  "webpower-partial-correlation-planning":["wpCorrelation"],
  "phase-ii-randomized-multiarm-selection-design":["selectionDesign"]
 };
 for(const [id,exports] of Object.entries(expected)){
  const method=methods.find(item=>item.id===id);
  assert.ok(method,id+" knowledge record must exist");
  assert.equal(method.implementation.verifiedVersion,"1.47.0");
  assert.equal(method.implementation.apiAvailability,"verified-public-export");
  assert.equal(method.implementation.status,"needs-integration");
  assert.equal(method.implementation.studioExecutionStatus,"not-integrated");
  assert.equal(method.implementation.export,exports.join(", "));
  assert.equal(rules.some(rule=>rule.methodIds?.includes(id)),true,
   id+" must have a guarded prospective-planning route");
  const route=rules.find(rule=>rule.methodIds?.includes(id));
  assert.equal(route.action,"prefer");
 }
});


test("prospective planning routes require confirmed design, target, assumptions and source",()=>{
 const planningIds=["trialsize-two-independent-means-planning","trialsize-two-independent-proportions-planning","trialsize-exponential-survival-planning","trialsize-cox-ph-planning","trialsize-mcnemar-approximate-sample-size","webpower-repeated-measures-anova-planning","webpower-partial-correlation-planning","phase-ii-randomized-multiarm-selection-design"];
 for(const id of planningIds){
  const result=recommend("study-planning-"+id);
  const candidate=result.recommendations.find(item=>item.methodId===id);
  assert.ok(candidate,id+" should be recommended after complete prospective planning intake");
  assert.equal(candidate.runnable,false,id+" must remain non-runnable until its adapter is integrated");
  const scenario=byScenario("study-planning-"+id);
  const incomplete=structuredClone(scenario.studyContext);
  incomplete.planning.inputsAvailableConfirmed=false;
  assert.equal(buildRecommendations(methods,rules,incomplete).recommendations.some(item=>item.methodId===id),false,
   id+" must abstain when method-specific inputs are not available");
  const postHoc=structuredClone(scenario.studyContext);
  postHoc.planning.assumptionSource="observed-target-effect";
  assert.equal(buildRecommendations(methods,rules,postHoc).recommendations.some(item=>item.methodId===id),false,
   id+" must reject post-hoc target-effect assumptions");
 }
 const options=getAnalysisPurposeCandidates({columns:[]});
 assert.ok(options.some(option=>option.value==="plan-study-design"));
});


test("directional sample-size planning requires signed-margin confirmation while equality does not",()=>{
 const scenario=byScenario("study-planning-trialsize-two-independent-means-planning");
 const context=structuredClone(scenario.studyContext);
 context.planning.target="non-inferiority";
 delete context.planning.marginDirectionConfirmed;
 assert.equal(buildRecommendations(methods,rules,context).recommendations.some(item=>item.methodId==="trialsize-two-independent-means-planning"),false);
 context.planning.marginDirectionConfirmed=true;
 assert.equal(buildRecommendations(methods,rules,context).recommendations.some(item=>item.methodId==="trialsize-two-independent-means-planning"),true);
 const equality=structuredClone(scenario.studyContext);
 equality.planning.target="equality";
 delete equality.planning.marginDirectionConfirmed;
 assert.equal(buildRecommendations(methods,rules,equality).recommendations.some(item=>item.methodId==="trialsize-two-independent-means-planning"),true);
});


test("planning target choices are filtered to the selected design family",()=>{
 const means=getPlanningTargetCandidates({planning:{methodFamily:"trialsize-two-independent-means-planning"}});
 assert.deepEqual(means.map(x=>x.value),["equality","equivalence","non-inferiority","superiority"]);
 const repeated=getPlanningTargetCandidates({planning:{methodFamily:"webpower-repeated-measures-anova-planning"}});
 assert.deepEqual(repeated.map(x=>x.value),["repeated-between","repeated-within","repeated-interaction"]);
 const unsure=getPlanningTargetCandidates({planning:{methodFamily:"unsure"}});
 assert.deepEqual(unsure,[]);
});


test("planning target question resolves only options compatible with the selected method family",()=>{
 const question=questions.find(item=>item.id==="planning-method-target");
 assert.equal(question.optionsSource,"studyContext.planningTargetCandidates");
 const resolved=resolveOptionsSource(question.optionsSource,{}, {planning:{methodFamily:"trialsize-exponential-survival-planning"}});
 assert.deepEqual(resolved.map(item=>item.value),["equality","equivalence","non-inferiority","superiority"]);
 const unknown=resolveOptionsSource(question.optionsSource,{}, {planning:{methodFamily:"unsure"}});
 assert.deepEqual(unknown,[]);
});
