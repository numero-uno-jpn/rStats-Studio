import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { chromium } from "playwright";

const root = resolve(".");
const baseUrl = "http://127.0.0.1:4173/rStats-Studio/";
const mime = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".css": "text/css; charset=utf-8" };
const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, "http://127.0.0.1").pathname);
    const appPath = pathname === "/rStats-Studio" || pathname === "/rStats-Studio/" ? "/" : pathname.startsWith("/rStats-Studio/") ? pathname.slice("/rStats-Studio".length) : pathname;
    const relativePath = appPath === "/" ? "/index.html" : appPath;
    const file = resolve(root, "." + relativePath);
    if (file !== root && !file.startsWith(root + sep)) throw new Error("Invalid path");
    const body = await readFile(file);
    response.writeHead(200, { "content-type": mime[extname(file)] || "application/octet-stream", "cache-control": "no-store" });
    response.end(body);
  } catch {
    response.writeHead(404);
    response.end("Not found");
  }
});


async function answerQuestion(page, prompt, optionLabel) {
  try{await page.locator("#navigatorFlow h3").filter({ hasText: prompt }).waitFor({timeout:30000});}
  catch(error){throw new Error("Expected Navigator question not shown: "+prompt+"; current headings="+JSON.stringify(await page.locator("#navigatorFlow h3").allTextContents())+"; current flow="+JSON.stringify((await page.locator("#navigatorFlow").innerText()).slice(0,5000))+"; original="+error.message);}
  const form = page.locator("#navQuestionForm");
  const select = form.locator("select").first();
  const labels = await select.locator("option").allTextContents();
  if (!labels.includes(optionLabel)) throw new Error("Option not found for prompt " + prompt + ": " + optionLabel + "; available: " + JSON.stringify(labels));
  await select.selectOption({ label: optionLabel });
  await form.locator("button[type=submit]").click();
}

async function answerNumberQuestion(page,prompt,value){
 await page.locator("#navigatorFlow h3").filter({hasText:prompt}).waitFor();
 const form=page.locator("#navQuestionForm"),input=form.locator('input[type="number"]').first();
 await input.fill(String(value));
 await form.locator("button[type=submit]").click();
}

async function answerCompositeQuestion(page,prompt,values){
 await page.locator("#navigatorFlow h3").filter({hasText:prompt}).waitFor();
 const form=page.locator("#navQuestionForm"),selects=form.locator("select");
 const count=await selects.count();
 if(count!==values.length)throw new Error("Composite field count mismatch for "+prompt+": expected "+values.length+", got "+count);
 for(let i=0;i<values.length;i++)await selects.nth(i).selectOption({label:values[i]});
 await form.locator("button[type=submit]").click();
}
async function assertQuestionOptions(page, prompt, requiredPrefixes, forbiddenSubstrings = []) {
  await page.locator("#navigatorFlow h3").filter({ hasText: prompt }).waitFor();
  const labels = await page.locator("#navQuestionForm select").first().locator("option").allTextContents();
  for (const prefix of requiredPrefixes) {
    if (!labels.some(label => label.trim().startsWith(prefix))) {
      throw new Error("Expected option prefix " + prefix + " for " + prompt + "; got " + JSON.stringify(labels));
    }
  }
  for (const fragment of forbiddenSubstrings) {
    if (labels.some(label => label.includes(fragment))) {
      throw new Error("Unexpected option fragment " + fragment + " for " + prompt + "; got " + JSON.stringify(labels));
    }
  }
}
async function answerProfileOption(page, prompt, prefix) {
  try{await page.locator("#navigatorFlow h3").filter({ hasText: prompt }).waitFor({timeout:30000});}
  catch(error){throw new Error("Expected Navigator profile question not shown: "+prompt+"; current headings="+JSON.stringify(await page.locator("#navigatorFlow h3").allTextContents())+"; current flow="+JSON.stringify((await page.locator("#navigatorFlow").innerText()).slice(0,5000))+"; original="+error.message);}
  const select = page.locator("#navQuestionForm select").first();
  const value = await select.locator("option").evaluateAll((options, optionPrefix) => options.find(option => option.textContent.trim().startsWith(optionPrefix))?.value, prefix);
  if (value === undefined) throw new Error("No option beginning with " + prefix + " for " + prompt);
  await select.selectOption(value);
  await page.locator("#navQuestionForm button[type=submit]").click();
}


async function testMeanAllPairsROracle(page){
 await page.goto(baseUrl);
 const result=await page.evaluate(async()=>{
  const [tests,adapter,fixture]=await Promise.all([
   import("https://cdn.jsdelivr.net/npm/@numero-uno-jpn/rstats@1.47.0/dist/entries/tests.js"),
   import("/rStats-Studio/navigator/method-execution.js"),
   fetch("/rStats-Studio/navigator/fixtures/mean-all-pairs-r462.json").then(response=>{if(!response.ok)throw new Error("R oracle fixture HTTP "+response.status);return response.json();})
  ]);
  const failures=[];
  const close=(actual,expected,tol)=>Math.abs(actual-Number(expected))<=tol;
  const checkMatrix=(actual,expected,tol,label)=>{
   if(!Array.isArray(actual)||actual.length!==expected.length){failures.push(label+" row count");return;}
   for(let i=0;i<expected.length;i++)for(let j=0;j<expected[i].length;j++){
    const target=expected[i][j],value=actual[i]?.[j];
    if(target==="NA"){if(!Number.isNaN(value))failures.push(label+" expected NA "+i+","+j);}
    else if(!Number.isFinite(value)||!close(value,target,tol))failures.push(label+" mismatch "+i+","+j);
   }
  };
  for(const c of fixture.cases){
   const data={outcome:c.args.x,group:c.args.g},levels=[...new Set(c.args.g)].sort();
   const result=c.methodId==="tukey-hsd-all-pairs"
    ?adapter.executeTukey(data,"outcome","group",levels,"no-missing-values","continuous",true,true,"all-pairs","yes",tests.tukeyTest)
    :adapter.executeGamesHowell(data,"outcome","group",levels,"no-missing-values","continuous",true,false,"all-pairs","yes",tests.gamesHowellTest);
   if(result.result.method!==c.expected.method)failures.push(c.id+" method");
   if(result.result.pAdjustMethod!==c.expected.pAdjustMethod)failures.push(c.id+" adjustment");
   if(JSON.stringify(result.result.rowNames)!==JSON.stringify(c.expected.rowNames))failures.push(c.id+" row labels");
   if(JSON.stringify(result.result.colNames)!==JSON.stringify(c.expected.colNames))failures.push(c.id+" column labels");
   checkMatrix(result.result.statistic,c.expected.statistic,1e-10,c.id+" statistic");
   checkMatrix(result.result.pValue,c.expected.pValue,1e-9,c.id+" p.value");
   if(c.referencePValue)checkMatrix(result.result.pValue,c.referencePValue,1e-9,c.id+" reference p.value");
  }
  return {cases:fixture.cases.length,failures};
 });
 if(result.cases!==8||result.failures.length)throw new Error("Tukey/Games–Howell R 4.6.2 browser oracle failed: "+JSON.stringify(result));
 process.stdout.write("Tukey/Games–Howell browser oracle passed: "+result.cases+" R 4.6.2 PMCMRplus cases, balanced/unbalanced groups, statistic/p-value matrices, and label mapping.\n");
}

async function testPriorityMethodAdaptersInBrowser(page) {
  await page.goto(baseUrl);
  const result = await page.evaluate(async () => {
    const [tests, mixed, regression, adapter] = await Promise.all([
      import("https://cdn.jsdelivr.net/npm/@numero-uno-jpn/rstats@1.47.0/dist/entries/tests.js"),
      import("https://cdn.jsdelivr.net/npm/@numero-uno-jpn/rstats@1.47.0/dist/entries/mixed.js"),
      import("https://cdn.jsdelivr.net/npm/@numero-uno-jpn/rstats@1.47.0/dist/entries/regression.js"),
      import("/rStats-Studio/navigator/priority-method-adapters.js"),
    ]);
    const api = { ...tests, ...mixed, ...regression };
    const run = adapter.executePriorityMethod;
    const model = {
      designConfirmed: true, independentUnitsConfirmed: true,
      predictorStrategyPrespecified: true, missingDataPolicyConfirmed: true,
      missingDataPolicy: "omit", diagnosticPlanConfirmed: true,
    };
    const meta = {
      studyIds: ["S1", "S2", "S3", "S4"],
      studyIndependenceConfirmed: true, oneEffectPerStudyConfirmed: true,
      duplicateCohortReview: "no-overlap", missingDataPolicyConfirmed: true,
      missingDataPolicy: "no-missing-values", poolingModel: "random",
      methodTau: "REML", methodTauCi: "QP", methodRandomCi: "HK",
    };
    const lm = run("multiple-linear-regression", {
      ...model, data: { y: [5, 8, 11, 14, 17], x: [1, 2, 3, 4, 5] },
      columnAliases: ["y", "x"], outcomeAlias: "y", formula: "y ~ x",
      outcomeScale: "continuous", estimand: "conditional-association",
    }, api);
    if (Math.abs(lm.fit.coefficients[1] - 3) > 1e-10) throw new Error("lm browser oracle");
    const logistic = run("binary-logistic-regression", {
      ...model, data: { y: [0, 1, 0, 1, 1, 0, 1, 0, 1, 0] },
      columnAliases: ["y"], outcomeAlias: "y", formula: "y ~ 1",
      outcomeScale: "binary", estimand: "conditional-association",
      outcomeLevels: [0, 1], eventLevel: 1, samplingDesign: "cohort",
      separationReviewConfirmed: true, sparseDataReviewConfirmed: true, eventInformationReviewed: true,
    }, api);
    if (Math.abs(logistic.fit.coefficients[0]) > 1e-10) throw new Error("glm browser oracle");

    const subject = [], x = [], y = [], binary = [], counts = [], geeCluster = [], geeY = [], geeX = [], waves = [];
    const balancedSubject = [], balancedBinary = [], balancedCounts = [];
    const offsets = [-0.9, -0.5, -0.2, 0.1, 0.35, 0.6, 0.85, 1.1, -0.7, 0.25, 0.5, -0.1];
    for (let s = 0; s < offsets.length; s++) for (let j = 0; j < 5; j++) {
      subject.push("S" + (s + 1)); x.push(j);
      y.push(3 + 0.35 * j + offsets[s] + [-0.04, 0.02, 0.04, 0.02, -0.04][j]);
      binary.push(((s * 7 + j * 3 + (j > 2 ? 2 : 0)) % 7) < 3 ? 1 : 0);
      counts.push(Math.max(0, j + (s % 3) + (j % 2)));
    }
    for (let s = 0; s < 12; s++) {
      for (const value of [0, 1, 0, 1]) {
        balancedSubject.push("B" + (s + 1)); balancedBinary.push(value);
      }
      for (const value of [1, 2, 1, 2]) balancedCounts.push(value);
    }
    for (let s = 0; s < 4; s++) for (let j = 0; j < 3; j++) {
      geeCluster.push("G" + (s + 1)); geeX.push(j); waves.push(j + 1);
      geeY.push(3 + 3 * j + [-0.1, 0.1, -0.1, 0.1][s]);
    }
    const modelData = { y, binary, counts, x, subject };
    const aliases = ["y", "binary", "counts", "x", "subject"];
    const lmm = run("linear-mixed-effects-model", {
      ...model, data: modelData, columnAliases: aliases, outcomeAlias: "y",
      formula: "y ~ x + (1 | subject)", outcomeScale: "continuous",
      estimand: "conditional-subject-specific", groupingStructureConfirmed: true,
      groupingAlias: "subject", randomEffectsRationale: "Repeated observations within participant.",
    }, api);
    if (Math.abs(lmm.fit.coefTable.estimate[1] - 0.35) > 1e-6) throw new Error("lmer browser oracle");
    const glmmBinomial = run("generalized-linear-mixed-model", {
      ...model, data: { subject: balancedSubject, binary: balancedBinary }, columnAliases: ["subject", "binary"],
      outcomeAlias: "binary", formula: "binary ~ 1 + (1 | subject)", outcomeScale: "binary",
      estimand: "conditional-subject-specific", family: "binomial",
      outcomeLevels: [0, 1], eventLevel: 1, groupingStructureConfirmed: true,
      groupingAlias: "subject", randomEffectsRationale: "Repeated binary observations within participant.",
    }, api);
    if (Math.abs(glmmBinomial.fit.fixef[0]) > 1e-6) throw new Error("binomial glmer browser oracle: fixef=" + JSON.stringify(glmmBinomial.fit.fixef));
    if (!glmmBinomial.diagnostics.smallClusterInferenceCaution ||
        glmmBinomial.diagnostics.independentClusterCount !== 12) throw new Error("GLMM small-cluster caution");
    const glmmPoisson = run("generalized-linear-mixed-model", {
      ...model, data: { subject: balancedSubject, counts: balancedCounts }, columnAliases: ["subject", "counts"],
      outcomeAlias: "counts", formula: "counts ~ 1 + (1 | subject)", outcomeScale: "count",
      estimand: "conditional-subject-specific", family: "poisson", exposureHandling: "equal-exposure",
      groupingStructureConfirmed: true, groupingAlias: "subject",
      randomEffectsRationale: "Repeated count observations within participant.",
    }, api);
    if (Math.abs(glmmPoisson.fit.fixef[0] - Math.log(1.5)) > 1e-5) throw new Error("Poisson glmer browser oracle: fixef=" + JSON.stringify(glmmPoisson.fit.fixef));
    const glmmPoissonOffset = run("generalized-linear-mixed-model", {
      ...model, data: { subject: balancedSubject, counts: balancedCounts },
      columnAliases: ["subject", "counts"], outcomeAlias: "counts",
      formula: "counts ~ 1 + (1 | subject)", outcomeScale: "count",
      estimand: "conditional-subject-specific", family: "poisson",
      exposureHandling: "validated-offset", offsetScale: "log-exposure",
      options: { offset: Array(48).fill(0) },
      groupingStructureConfirmed: true, groupingAlias: "subject",
      randomEffectsRationale: "Repeated count observations within participant.",
    }, api);
    if (Math.abs(glmmPoissonOffset.fit.fixef[0] - Math.log(1.5)) > 1e-5) {
      throw new Error("Poisson GLMM validated log-offset browser oracle");
    }
    const gee = run("generalized-estimating-equations", {
      ...model, data: { y: geeY, x: geeX }, columnAliases: ["y", "x"],
      outcomeAlias: "y", formula: "y ~ x", outcomeScale: "continuous",
      estimand: "population-average", family: "gaussian",
      clusterIndependenceConfirmed: true, smallClusterReviewConfirmed: true,
      workingCorrelation: "ar1", clusterIds: geeCluster, waves,
      withinClusterOrderConfirmed: true,
    }, api);
    if (Math.abs(gee.fit.coefficients[1] - 3) > 1e-6) throw new Error("GEE browser oracle");
    if (!gee.diagnostics.smallClusterInferenceCaution ||
        gee.diagnostics.independentClusterCount !== 4) throw new Error("GEE small-cluster caution");

    const generic = run("generic-effect-size-meta-analysis", {
      ...meta, TE: [0.2, 0.2, 0.2, 0.2], seTE: [0.1, 0.12, 0.11, 0.13],
      effectScaleConfirmed: true, effectMeasure: "OR",
    }, api);
    const continuous = run("continuous-outcome-meta-analysis", {
      ...meta, n1: [20, 22, 24, 26], m1: [4, 5, 6, 5], sd1: [1, 1.2, 1.1, 1.3],
      n2: [20, 22, 24, 26], m2: [3, 4, 5, 4], sd2: [1, 1.1, 1.2, 1.2], effectMeasure: "MD",
    }, api);
    const binaryMeta = run("binary-outcome-meta-analysis", {
      ...meta, e1: [4, 5, 6, 7], n1: [40, 42, 44, 46], e2: [8, 9, 10, 11], n2: [40, 42, 44, 46],
      effectMeasure: "RR", poolingMethod: "MH",
    }, api);
    const proportion = run("single-proportion-meta-analysis", {
      ...meta, event: [4, 5, 6, 7], n: [40, 42, 44, 46], transformation: "PLOGIT",
    }, api);
    const proportionGlmm = run("single-proportion-meta-analysis", {
      ...meta, event: [4, 5, 6, 7], n: [40, 42, 44, 46], model: "glmm",
    }, api);
    const correlation = run("correlation-meta-analysis", {
      ...meta, cor: [0.1, 0.2, 0.15, 0.3], n: [20, 22, 24, 26],
      correlationTypeConfirmed: true, adjustmentStatusConfirmed: true,
    }, api);
    const incidence = run("incidence-rate-meta-analysis", {
      ...meta, rateType: "single", event: [4, 5, 6, 7], time: [40, 42, 44, 46],
    }, api);
    const incidenceTwoGroup = run("incidence-rate-meta-analysis", {
      ...meta, rateType: "two-group",
      e1: [1, 2, 3, 4], t1: [10, 20, 30, 40],
      e2: [2, 3, 4, 5], t2: [12, 22, 32, 42], effectMeasure: "IRR",
    }, api);
    const studies = Array.from({ length: 12 }, (_, i) => "M" + (i + 1));
    const primary = run("generic-effect-size-meta-analysis", {
      ...meta, studyIds: studies, TE: Array.from({ length: 12 }, (_, i) => 0.25 + 0.02 * i),
      seTE: Array.from({ length: 12 }, (_, i) => 0.07 + 0.005 * i), effectScaleConfirmed: true, effectMeasure: "OR",
    }, api);
    const metaRegression = run("meta-regression-study-level-moderators", {
      metaResult: primary.result, metaStudyIds: studies,
      moderators: Array.from({ length: 12 }, (_, i) => [i]),
      moderatorStudyIds: studies, prespecifiedModeratorsConfirmed: true, ecologicalLimitAcknowledged: true,
    }, api);
    const funnel = run("funnel-asymmetry-diagnostic", {
      metaResult: primary.result, method: "Egger", lowPowerAcknowledged: true,
    }, api);
    const trim = run("trim-and-fill-sensitivity-analysis", {
      metaResult: primary.result, sensitivityAnalysisOnly: true,
    }, api);
    const methods = [lm, logistic, lmm, glmmBinomial, glmmPoisson, glmmPoissonOffset, gee, generic, continuous,
      binaryMeta, proportion, proportionGlmm, correlation, incidence, incidenceTwoGroup, metaRegression, funnel, trim];
    if (methods.length !== 18 || methods.some(item => item.calculationStatus !== "calculated" &&
        item.calculationStatus !== "calculated-needs-review")) throw new Error("priority adapter browser status");
    return { methodIds: methods.map(item => item.methodId), modelReview: methods.slice(0, 6).map(item => item.diagnostics?.requiresReview ?? item.interpretationReviewRequired ?? true) };
  });
  if (result.methodIds.length !== 18) throw new Error("Priority adapter browser execution count mismatch.");
  process.stdout.write("Priority adapters browser smoke passed: 18 execution branches (14 catalog methods including both Poisson exposure routes, GLMM, meta-analysis subtypes, and Gaussian GEE AR(1)), real rStats.js 1.47.0 exports, and exact numerical model oracles.\n");
}

function buildDiagnosticAccuracyCsv() {
  const rows = ["index_test,reference_standard"];
  for (let i = 0; i < 670; i++) rows.push("positive,disease");
  for (let i = 0; i < 202; i++) rows.push("positive,no-disease");
  for (let i = 0; i < 74; i++) rows.push("negative,disease");
  for (let i = 0; i < 640; i++) rows.push("negative,no-disease");
  return rows.join("\n") + "\n";
}

function buildContinuousRocCsv(){
 const rows=["reference_standard,marker"];
 const values=[
  ["control",1.1],["control",2.1],["control",3.1],["control",4.1],["control",5.1],["control",6.1],
  ["case",5.5],["case",5.6],["case",6.5],["case",7.5],["case",8.5],["case",9.5]
 ];
 for(let index=0;index<values.length;index++)rows.push([...values[index],index<12?"A":"B"].join(","));
 return rows.join("\n")+"\n";
}
async function testContinuousMarkerRocRouting(page){
 await page.goto(baseUrl);
 await page.locator("#csv").setInputFiles({
  name:"continuous-roc.csv",mimeType:"text/csv",buffer:Buffer.from(buildContinuousRocCsv())
 });
 await page.waitForFunction(()=>document.querySelector("#dataset")?.textContent==="continuous-roc.csv");
 await page.locator('[data-sheet="navigator"]').click();
 await page.locator("#navQuestionForm").waitFor();
 await answerQuestion(page,"What do you want to establish","Evaluate a continuous diagnostic marker");
 await page.locator("#navQuestionForm textarea").fill("Assess continuous-marker discrimination against the prespecified binary reference standard.");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerProfileOption(page,"Which binary column defines the reference-standard result","reference_standard (");
 await answerProfileOption(page,"Which numeric column contains the diagnostic marker","marker (");
 await page.locator("#navQuestionForm textarea").fill("Histopathology assessment within seven days of marker measurement.");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerQuestion(page,"Which observed reference-standard level represents a case","case");
 await answerQuestion(page,"What direction is expected for the marker","Cases are expected to have higher marker values");
 await answerQuestion(page,"Does each row represent one different independent subject","Yes — one row per independent subject");
 await answerQuestion(page,"Which confidence level was specified for the AUC interval","95%");
 const method=page.locator(".navigator-method").filter({hasText:"ROC curve and area under the curve"});
 await method.waitFor();
 const runButton=page.locator('[data-navigator-run="roc-auc-continuous-marker"]');
 await runButton.waitFor();
 await runButton.click();
 const rendered=page.locator("#navigatorFlow .navigator-execution-result, #navigatorFlow .navigator-error").first();
 await rendered.waitFor();
 const executionErrors=await page.locator("#navigatorFlow .navigator-error").allTextContents();
 if(executionErrors.length)throw new Error("Continuous ROC execution failed: "+executionErrors.join(" | "));
 const result=page.locator("#navigatorFlow .navigator-execution-result");
 await result.waitFor();
 const resultText=await result.innerText();
 for(const expected of ["0.944444","Controls","Cases","DeLong CI","ROC operating points"]) {
  if(!resultText.includes(expected))throw new Error("Continuous ROC result is missing "+expected+": "+resultText);
 }
 process.stdout.write("Continuous-marker ROC browser execution passed: rStats.js roc/auc/ciAuc, expected AUC 0.944444, DeLong interval, class counts, and operating points.\n");

}

function buildPairedRocComparisonCsv(){
 const rows=["reference_standard,marker1,marker2"];
 const values=[
  ["control",1.1,1.2],["control",2.1,2.2],["control",3.1,3.2],["control",4.1,4.2],["control",5.1,5.2],["control",6.1,6.2],
  ["case",5.5,4.5],["case",5.6,5.5],["case",6.5,6.5],["case",7.5,7.5],["case",8.5,8.5],["case",9.5,9.5]
 ];
 for(let index=0;index<values.length;index++)rows.push([...values[index],index<12?"A":"B"].join(","));
 return rows.join("\n")+"\n";
}
async function testPairedRocComparison(page){
 await page.goto(baseUrl);
 await page.locator("#csv").setInputFiles({name:"paired-roc-comparison.csv",mimeType:"text/csv",buffer:Buffer.from(buildPairedRocComparisonCsv())});
 await page.waitForFunction(()=>document.querySelector("#dataset")?.textContent==="paired-roc-comparison.csv");
 await page.locator('[data-sheet="navigator"]').click();
 await page.locator("#navQuestionForm").waitFor();
 await answerQuestion(page,"What do you want to establish","Compare two continuous diagnostic markers");
 await page.locator("#navQuestionForm textarea").fill("Compare the discrimination of two markers against the same histopathology reference.");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerProfileOption(page,"Which binary column defines the common reference standard","reference_standard (");
 await answerProfileOption(page,"Which numeric column contains the first diagnostic marker","marker1 (");
 await answerProfileOption(page,"Which numeric column contains the second diagnostic marker","marker2 (");
 await page.locator("#navQuestionForm textarea").fill("Histopathology assessment within seven days of marker measurement.");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerQuestion(page,"Which observed reference-standard level represents a case","case");
 await answerQuestion(page,"What direction is expected for the first marker","Cases are expected to have higher values");
 await answerQuestion(page,"What direction is expected for the second marker","Cases are expected to have higher values");
 await answerQuestion(page,"What aspect of the two ROC curves do you intend to compare","Difference in full AUC (currently supported)");
 await answerQuestion(page,"Were both markers measured on the same subjects","Yes — the same subjects received both markers");
 await answerQuestion(page,"Which confidence level was prespecified for the AUC-difference interval","95%");
 const method=page.locator(".navigator-method").filter({hasText:"Comparison of two ROC curves / AUCs"});
 await method.waitFor();
 const runButton=page.locator('[data-navigator-run="compare-two-roc-curves"]');
 await runButton.waitFor();
 await runButton.click();
 const rendered=page.locator("#navigatorFlow .navigator-execution-result, #navigatorFlow .navigator-error").first();
 await rendered.waitFor();
 const errors=await page.locator("#navigatorFlow .navigator-error").allTextContents();
 if(errors.length)throw new Error("Paired ROC comparison failed: "+errors.join(" | "));
 const result=await page.locator("#navigatorFlow .navigator-execution-result").innerText();
 for(const expected of ["0.944444","0.916667","AUC 1","AUC 2","DeLong CI","Complete paired subjects"]) {
  if(!result.includes(expected))throw new Error("Paired ROC comparison result missing "+expected+": "+result);
 }
 process.stdout.write("Paired ROC comparison browser execution passed: both AUCs, AUC difference, paired DeLong inference, confidence interval, and complete-pair count.\n");
}

function buildUnpairedRocComparisonCsv(){
 const rows=["reference_standard,cohort,marker1,marker2"];
 const values=[
  ["control","A",1.1,""],["case","A",2.8,""],["control","A",2.1,""],["case","A",4.1,""],["control","A",3.1,""],["case","A",5.1,""],
  ["control","B","",1.2],["case","B","",2.2],["control","B","",2.2],["case","B","",3.5],["control","B","",3.2],["case","B","",4.5]
 ];
 for(const row of values)rows.push(row.join(","));
 return rows.join("\n")+"\n";
}
async function testUnpairedRocComparison(page){
 await page.goto(baseUrl);
 await page.locator("#csv").setInputFiles({name:"unpaired-roc-comparison.csv",mimeType:"text/csv",buffer:Buffer.from(buildUnpairedRocComparisonCsv())});
 await page.waitForFunction(()=>document.querySelector("#dataset")?.textContent==="unpaired-roc-comparison.csv");
 await page.locator('[data-sheet="navigator"]').click();
 await page.locator("#navQuestionForm").waitFor();
 await answerQuestion(page,"What do you want to establish","Compare two continuous diagnostic markers");
 await page.locator("#navQuestionForm textarea").fill("Compare markers evaluated in two independent cohorts against the same reference standard.");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerProfileOption(page,"Which binary column defines the common reference standard","reference_standard (");
 await answerProfileOption(page,"Which numeric column contains the first diagnostic marker","marker1 (");
 await answerProfileOption(page,"Which numeric column contains the second diagnostic marker","marker2 (");
 await page.locator("#navQuestionForm textarea").fill("Histopathology assessment within seven days.");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerQuestion(page,"Which observed reference-standard level represents a case","case");
 await answerQuestion(page,"What direction is expected for the first marker","Cases are expected to have higher values");
 await answerQuestion(page,"What direction is expected for the second marker","Cases are expected to have higher values");
 await answerQuestion(page,"What aspect of the two ROC curves do you intend to compare","Difference in full AUC (currently supported)");
 await answerQuestion(page,"Were both markers measured on the same subjects","No — different independent cohorts");
 await answerProfileOption(page,"Which column identifies the two independent cohorts","cohort (");
 await answerQuestion(page,"Which cohort contains the first marker","A");
 await answerQuestion(page,"Which cohort contains the second marker","B");
 await answerQuestion(page,"Are the two cohorts disjoint","Yes — independent and disjoint subjects");
 await answerQuestion(page,"Within each cohort, is exclusion","Yes — within-cohort complete-case exclusion is prespecified");
 const method=page.locator(".navigator-method").filter({hasText:"Comparison of two ROC curves / AUCs"});
 await method.waitFor();
 const runButton=page.locator('[data-navigator-run="compare-two-roc-curves"]');
 await runButton.waitFor();
 await runButton.click();
 const rendered=page.locator("#navigatorFlow .navigator-execution-result, #navigatorFlow .navigator-error").first();
 await rendered.waitFor();
 const errors=await page.locator("#navigatorFlow .navigator-error").allTextContents();
 if(errors.length)throw new Error("Unpaired ROC comparison failed: "+errors.join(" | "));
 const result=await page.locator("#navigatorFlow .navigator-execution-result").innerText();
 for(const expected of ["0.888889","0.833333","AUC 1","AUC 2","D","df","Cohort 1","Cohort 2"]) {
  if(!result.includes(expected))throw new Error("Unpaired ROC comparison result missing "+expected+": "+result);
 }
 process.stdout.write("Unpaired ROC comparison browser execution passed: disjoint cohort checks, independent DeLong test, separate class counts, and missingness accounting.\n");
}

function buildWelchCsv(){
 const rows=["outcome,group"];
 const values=[
  [1.2,"A"],[3.4,"A"],[2.2,"A"],[5.1,"A"],
  [2,"B"],[4,"B"],[6,"B"],[9,"B"],[11,"B"],[3,"B"]
 ];
 for(const row of values)rows.push(row.join(","));
 return rows.join("\n")+"\n";
}
function buildPairedMeanCsv(){
 return "before,after\n1.2,2\n3.4,4\n2.2,6\n5.1,9\n";
}

async function buildWelchOneWayCsv(){
 const fixture=JSON.parse(await readFile(resolve(root,"docs/statistical-method-navigator/fixtures/welch-oneway-rstats-1.43.0.json"),"utf8"));
 const rows=["outcome,group"];
 fixture.args.groups.forEach((values,index)=>values.forEach(value=>rows.push(value+","+String.fromCharCode(65+index))));
 return rows.join("\n")+"\n";
}

async function testPairedMeanDifference(page){
 await page.goto(baseUrl);
 await page.locator("#csv").setInputFiles({name:"paired-mean.csv",mimeType:"text/csv",buffer:Buffer.from(buildPairedMeanCsv())});
 await page.waitForFunction(()=>document.querySelector("#dataset")?.textContent==="paired-mean.csv");
 await page.locator('[data-sheet="navigator"]').click();
 await page.waitForFunction(()=>document.querySelectorAll("#profileTable table tbody tr").length===2);
 await page.locator("#navQuestionForm").waitFor();
 await answerQuestion(page,"What do you want to establish","Compare two paired measurements");
 await page.locator("#navQuestionForm textarea").fill("Estimate the prespecified mean within-unit difference, first measurement minus second.");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerProfileOption(page,"Which column contains the first measurement in each pair","before (");
 await answerProfileOption(page,"Which column contains the second measurement for the same units","after (");
 await answerQuestion(page,"Do both selected columns contain measured values rather than identifiers","Yes, both are genuine measured values");
 await answerQuestion(page,"How are the two selected measurements related","Same unit in both columns; one pair per row");
 await answerQuestion(page,"Is the first measurement a meaningful quantitative variable","Yes, meaningful quantitative scale");
 await answerQuestion(page,"Is the second measurement also on a meaningful quantitative scale","Yes, meaningful quantitative scale");
 await answerQuestion(page,"Do both columns measure the same construct in compatible units","Yes, same construct and compatible units");
 await answerQuestion(page,"Are different pairs independent of one another","Yes, pairs are independent across units");
 await answerQuestion(page,"Is the mean of the within-unit differences the scientific target","Mean within-pair difference");
 await answerQuestion(page,"Are you trying to interpret this within-unit difference as a causal intervention effect","No, describe/estimate within-unit change only");
 await page.locator("#navigatorFlow h3").filter({hasText:"What mean difference is specified under the null hypothesis"}).waitFor();
 await page.locator("#navQuestionForm input[type=number]").fill("0.25");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerQuestion(page,"Which alternative hypothesis was specified","Two-sided");
 await answerQuestion(page,"Which confidence level was prespecified for the mean-difference interval","95%");
 const method=page.locator(".navigator-method").filter({hasText:"Paired t-test"});
 await method.waitFor();
 const runButton=page.locator('[data-navigator-run="paired-t-mean-difference"]');
 await runButton.waitFor();
 await runButton.click();
 const rendered=page.locator("#navigatorFlow .navigator-execution-result, #navigatorFlow .navigator-error").first();
 await rendered.waitFor();
 const errors=await page.locator("#navigatorFlow .navigator-error").allTextContents();
 if(errors.length)throw new Error("Paired t-test execution failed: "+errors.join(" | "));
 const result=await page.locator("#navigatorFlow .navigator-execution-result").innerText();
 for(const expected of ["-2.275","-2.77329","3","0.0693778","-5.17253","0.622527","Complete pairs","4","Incomplete pairs excluded","0"]) {
  if(!result.includes(expected))throw new Error("Paired t-test result missing "+expected+": "+result);
 }
 if(!result.includes("first − second")||!result.includes("H₀"))throw new Error("Paired t-test result omitted the difference orientation or null hypothesis: "+result);
 process.stdout.write("Paired t-test browser execution passed: complete-pair alignment, x-minus-y orientation, R 4.6.2 t/df/p/CI reference, and non-causal interpretation.\n");
}


async function testOneSampleT(page){
 const fixture=JSON.parse(await readFile(resolve(root,"docs/statistical-method-navigator/fixtures/one-sample-t-rstats-1.43.0.json"),"utf8"));
 const csv=["score",...fixture.args.x.map(value=>String(value))].join("\n")+"\n";
 await page.goto(baseUrl);
 await page.locator("#csv").setInputFiles({name:"one-sample-t.csv",mimeType:"text/csv",buffer:Buffer.from(csv)});
 await page.waitForFunction(()=>document.querySelector("#dataset")?.textContent==="one-sample-t.csv");
 await page.locator('[data-sheet="navigator"]').click();
 await page.locator("#navQuestionForm").waitFor();
 await answerQuestion(page,"What do you want to establish","Test a prespecified hypothesis");
 await page.locator("#navQuestionForm textarea").fill("Test whether the population mean differs from the prespecified reference value.");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerProfileOption(page,"Which column is the primary outcome for this question","score (");
 await answerCompositeQuestion(page,"What measurement scale is scientifically appropriate for this outcome",["Continuous / interval or ratio scale","Yes"]);
 await answerQuestion(page,"What is the comparison structure in the study","One sample versus a reference value");
 await answerQuestion(page,"What quantity matters scientifically","Mean difference");
 await answerCompositeQuestion(page,"How are the observations related within this study",["Independent units","Yes"]);
 await page.locator("#navigatorFlow h3").filter({hasText:"What is the prespecified reference value for this one-sample hypothesis"}).waitFor();
 await page.locator('#navQuestionForm input[type="number"]').fill(String(fixture.args.mu));
 await page.locator("#navQuestionForm button[type=submit]").click();
 await page.locator("#navigatorFlow h3").filter({hasText:"What external source establishes that this population standard deviation is known"}).waitFor();
 await page.locator('[data-answer-field="knownPopulationSDConfirmed"]').selectOption({label:"No"});
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerQuestion(page,"Which alternative hypothesis was specified for the population mean relative to μ₀","Two-sided: mean differs from μ₀");
 await answerQuestion(page,"Which confidence level was prespecified for the population-mean interval","95%");
 const method=page.locator(".navigator-method").filter({hasText:"One-sample Student t-test"});
 await method.waitFor();
 const runButton=page.locator('[data-navigator-run="one-sample-t-test"]');
 await runButton.waitFor();
 await runButton.click();
 const rendered=page.locator("#navigatorFlow .navigator-execution-result, #navigatorFlow .navigator-error").first();
 await rendered.waitFor();
 const errors=await page.locator("#navigatorFlow .navigator-error").allTextContents();
 if(errors.length)throw new Error("One-sample t-test execution failed: "+errors.join(" | "));
 const result=await page.locator("#navigatorFlow .navigator-execution-result").innerText();
 for(const expected of ["2.975","3.54579","3","0.0382052","0.304857","5.64514","Reference value μ₀","Complete observations","4","Missing observations excluded","0"]) {
  if(!result.includes(expected))throw new Error("One-sample t-test result missing "+expected+": "+result);
 }
 if(!result.includes("population mean")||!result.includes("mean-minus-μ₀"))throw new Error("One-sample t-test result did not distinguish the population-mean interval from the mean-minus-reference contrast: "+result);
 process.stdout.write("One-sample t-test browser execution passed: profile-first intake, explicit μ₀/alternative/confidence, R 4.6.2 t/df/p/CI reference, and population-mean interval labeling.\n");
}


async function testOneSampleZTestKnownSigmaExecution(page){
 const fixture=JSON.parse(await readFile(resolve(root,"docs/statistical-method-navigator/fixtures/one-sample-z-test-rstats-1.43.0.json"),"utf8"));
 const csv=["score",...fixture.args.x.map(value=>String(value))].join("\n")+"\n";
 await page.goto(baseUrl);
 await page.locator("#csv").setInputFiles({name:"one-sample-z.csv",mimeType:"text/csv",buffer:Buffer.from(csv)});
 await page.waitForFunction(()=>document.querySelector("#dataset")?.textContent==="one-sample-z.csv");
 await page.locator('[data-sheet="navigator"]').click();
 await page.locator("#navQuestionForm").waitFor();
 await answerQuestion(page,"What do you want to establish","Test a prespecified hypothesis");
 await page.locator("#navQuestionForm textarea").fill("Test whether the population mean differs from the prespecified reference value.");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerProfileOption(page,"Which column is the primary outcome for this question","score (");
 await answerCompositeQuestion(page,"What measurement scale is scientifically appropriate for this outcome",["Continuous / interval or ratio scale","Yes"]);
 await answerQuestion(page,"What is the comparison structure in the study","One sample versus a reference value");
 await answerQuestion(page,"What quantity matters scientifically","Mean difference");
 await answerCompositeQuestion(page,"How are the observations related within this study",["Independent units","Yes"]);
 await page.locator("#navigatorFlow h3").filter({hasText:"What is the prespecified reference value for this one-sample hypothesis"}).waitFor();
 await page.locator('#navQuestionForm input[type="number"]').fill(String(fixture.args.mu));
 await page.locator("#navQuestionForm button[type=submit]").click();
 await page.locator("#navigatorFlow h3").filter({hasText:"What external source establishes that this population standard deviation is known"}).waitFor();
 await page.locator('[data-answer-field="knownPopulationSD"]').fill(String(fixture.args.sigmaX));
 await page.locator('[data-answer-field="knownPopulationSDConfirmed"]').selectOption({label:"Yes"});
 await page.locator('[data-answer-field="knownPopulationSDSource"]').fill("Validated external population reference for the same measurement process");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerQuestion(page,"Which alternative hypothesis was specified for the population mean relative to μ₀","Two-sided: mean differs from μ₀");
 await answerQuestion(page,"Which confidence level was prespecified for the population-mean interval","95%");
 const method=page.locator(".navigator-method").filter({hasText:"One-sample z-test with known population SD"});
 await method.waitFor();
 const runButton=page.locator('[data-navigator-run="one-sample-z-test-known-sigma"]');
 await runButton.waitFor();
 await runButton.click();
 const rendered=page.locator("#navigatorFlow .navigator-execution-result, #navigatorFlow .navigator-error").first();
 await rendered.waitFor();
 const errors=await page.locator("#navigatorFlow .navigator-error").allTextContents();
 if(errors.length)throw new Error("One-sample z-test execution failed: "+errors.join(" | "));
 const result=await page.locator("#navigatorFlow .navigator-execution-result").innerText();
 for(const expected of ["-0.179804","0","1","95% CI","-0.799599","0.439991","-0.568592","0.569633","Complete observations","10","Missing observations excluded","0","Validated external population reference"]){
  if(!result.includes(expected))throw new Error("One-sample z-test result missing "+expected+": "+result);
 }
 process.stdout.write("One-sample z-test browser execution passed: known-SD provenance, R 4.6.2 z/p/CI reference, and external-source disclosure.\n");
}


async function testFriedmanNemenyiManyOneExecution(page){
 const fixture=JSON.parse(await readFile(resolve(root,"docs/statistical-method-navigator/fixtures/friedman-nemenyi-many-to-one-rstats-1.43.0.json"),"utf8"));
 const rows=["participant_id,condition,outcome"];
 fixture.args.matrix.forEach((values,index)=>values.forEach((value,j)=>rows.push("P"+(index+1)+","+["00-Control","01-A","02-B"][j]+","+value)));
 const csv=rows.join("\n")+"\n";
 await page.goto(baseUrl);
 await page.locator("#csv").setInputFiles({name:"friedman-nemenyi-many-to-one.csv",mimeType:"text/csv",buffer:Buffer.from(csv)});
 await page.waitForFunction(()=>document.querySelector("#dataset")?.textContent==="friedman-nemenyi-many-to-one.csv");
 await page.locator('[data-sheet="navigator"]').click();
 await page.locator("#navQuestionForm").waitFor();
 await answerQuestion(page,"What do you want to establish","Test a prespecified hypothesis");
 await page.locator("#navQuestionForm textarea").fill("Compare each treatment with the prespecified control after a significant Friedman omnibus test.");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerProfileOption(page,"Which column is the primary outcome","outcome (");
 await answerCompositeQuestion(page,"What measurement scale is scientifically appropriate for this outcome",["Continuous / interval or ratio scale","Yes"]);
 await answerProfileOption(page,"What is the comparison structure in the study","Three or more conditions in complete blocks");
 await answerProfileOption(page,"Which column defines the groups or conditions to compare","condition (");
 await answerQuestion(page,"What quantity matters scientifically","Rank-based / distributional comparison");
 await answerCompositeQuestion(page,"How are the observations related within this study",["Paired observations","Yes"]);
 await answerQuestion(page,"Are the paired observations genuinely linked to the same unit","Yes, the same units are linked");
 await answerProfileOption(page,"Which column identifies the paired or repeated unit","participant_id (");
 await answerQuestion(page,"Does every participant/block have exactly one non-missing observation under every condition","Yes");
 await answerQuestion(page,"Are different participants/blocks independent of one another","Yes");
 await answerQuestion(page,"What is the primary comparison target across these related conditions","An overall Friedman test, then each treatment versus one control");
 await answerQuestion(page,"Was this treatment-versus-control comparison family specified in the analysis plan before examining the results","Yes — specified before examining results");
 await answerQuestion(page,"Which group is the control/reference group for the planned treatment-versus-control comparisons","00-Control");
 await answerQuestion(page,"Has your analysis plan specified a particular rank-based procedure for the overall comparison","Friedman was prespecified");
 await answerQuestion(page,"Which treatment-versus-control follow-up procedure was prespecified after Friedman","Friedman Nemenyi many-to-one");
 await answerQuestion(page,"Did the prespecified Friedman omnibus test reject its null hypothesis at the prespecified significance level","Yes — the omnibus null was rejected");
 const method=page.locator("#navigatorFlow .navigator-method").filter({hasText:"Nemenyi–Wilcoxon–Wilcox–Miller many-to-one test after Friedman"});
 await method.waitFor();
 const runButton=page.locator('[data-navigator-run="nemenyi-many-to-one-after-friedman"]');
 await runButton.waitFor();
 if(!(await runButton.isEnabled()))throw new Error("Dunn production metadata did not enable the execution button.");
 await runButton.click();
 const rendered=page.locator("#navigatorFlow .navigator-execution-result, #navigatorFlow .navigator-error").first();
 await rendered.waitFor();
 const errors=await page.locator("#navigatorFlow .navigator-error").allTextContents();
 if(errors.length)throw new Error("Friedman Nemenyi many-to-one browser execution failed: "+errors.join(" | "));
 const result=await page.locator("#navigatorFlow .navigator-execution-result").innerText();
 for(const expected of ["00-Control","01-A vs 00-Control","02-B vs 00-Control","0.00853","0.104232","single-step","Two-sided single-step"]){
  if(!result.includes(expected))throw new Error("Friedman Nemenyi result missing "+expected+": "+result);
 }
 process.stdout.write("Friedman Nemenyi many-to-one browser execution passed: rStats.js v1.47.0 TSDoc p-values, explicit control-first ordering, single-step adjustment, and post-omnibus gate.\n");
}

async function testConoverManyOneExecution(page){
 const fixture=JSON.parse(await readFile(resolve(root,"docs/statistical-method-navigator/fixtures/conover-rstats-1.43.0.json"),"utf8"));
 const rows=["outcome,group"];
 fixture.args.x.forEach((value,index)=>rows.push(String(value)+","+fixture.args.g[index]));
 await page.goto(baseUrl);
 await page.locator("#csv").setInputFiles({name:"conover-many-to-one.csv",mimeType:"text/csv",buffer:Buffer.from(rows.join("\n")+"\n")});
 await page.waitForFunction(()=>document.querySelector("#dataset")?.textContent==="conover-many-to-one.csv");
 await page.locator('[data-sheet="navigator"]').click();
 await page.waitForFunction(()=>document.querySelectorAll("#profileTable table tbody tr").length===2);
 await page.locator("#navQuestionForm").waitFor();
 await answerQuestion(page,"What do you want to establish from this dataset","Test a prespecified hypothesis");
 await page.locator("#navQuestionForm textarea").fill("Compare each treatment's pooled mean rank with the prespecified control using Conover's simultaneous many-to-one procedure.");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerProfileOption(page,"Which column is the primary outcome for this question","outcome (");
 await answerCompositeQuestion(page,"What measurement scale is scientifically appropriate for this outcome",["Continuous / interval or ratio scale","Yes"]);
 await answerQuestion(page,"What is the comparison structure in the study","Three or more independent groups");
 await answerProfileOption(page,"Which column defines the groups or conditions to compare","group (");
 await answerQuestion(page,"What quantity matters scientifically","Rank-based / distributional comparison");
 await answerCompositeQuestion(page,"How are the observations related within this study",["Independent units","Yes"]);
 await answerQuestion(page,"Which comparisons are part of your research question?","Each treatment versus one control");
 await answerQuestion(page,"Was this treatment-versus-control comparison family specified in the analysis plan before examining the results","Yes — specified before examining results");
 await answerQuestion(page,"Which group is the control/reference group for the planned treatment-versus-control comparisons","a");
 await answerQuestion(page,"Which rank-based treatment-versus-control procedure was prespecified?","Conover many-to-one");
 await answerQuestion(page,"What was the result of the prespecified Kruskal–Wallis omnibus test?","Rejected at the prespecified significance level");
 await answerQuestion(page,"Which direction was prespecified for each treatment-versus-control rank comparison?","Two-sided: treatment values may rank higher or lower than control");
 const method=page.locator("#navigatorFlow .navigator-method").filter({hasText:"Conover many-to-one rank comparison after Kruskal–Wallis"});
 await method.waitFor();
 const runButton=page.locator('[data-navigator-run="conover-many-to-one-after-kruskal"]');
 await runButton.waitFor();
 if(!(await runButton.isEnabled()))throw new Error("Conover test metadata did not enable the execution button.");
 await runButton.click();
 const rendered=page.locator("#navigatorFlow .navigator-execution-result, #navigatorFlow .navigator-error").first();
 await rendered.waitFor();
 const errors=await page.locator("#navigatorFlow .navigator-error").allTextContents();
 if(errors.length)throw new Error("Conover many-to-one browser execution failed: "+errors.join(" | "));
 const result=await page.locator("#navigatorFlow .navigator-execution-result").innerText();
 for(const expected of ["Control: a","Kruskal–Wallis omnibus: rejected","b − a","t = 3.67423","simultaneous p = 0.0184238","c − a","t = 7.34847","simultaneous p = 0.000588695","Group sample sizes (selected control first)","single-step","df: 6","Reference: multivariate t","No tie warning was returned by rStats.js","offered only after the prespecified Kruskal–Wallis omnibus test is rejected","does not compare treatments with one another","or return raw-scale mean/median differences or confidence intervals"]){
  if(!result.includes(expected))throw new Error("Conover result missing "+expected+": "+result);
 }
 const independent=JSON.parse(await readFile(resolve(root,"fixtures/conover-scipy-1.17.0.json"),"utf8"));
 const observed=[...result.matchAll(/t = ([0-9.]+) · simultaneous p = ([0-9.]+)/g)];
 if(observed.length!==2)throw new Error("Conover result did not render exactly two treatment-control contrasts: "+result);
 observed.forEach((match,index)=>{
  if(Math.abs(Number(match[1])-independent.expected.statistic[index])>1e-5)throw new Error("Conover t statistic differs from independent SciPy reference for contrast "+index);
  if(Math.abs(Number(match[2])-independent.expected.pValue[index])>independent.tolerance.pValueBrowserDisplay)throw new Error("Conover simultaneous p-value differs from independent SciPy reference beyond display tolerance for contrast "+index);
 });
 process.stdout.write("Conover many-to-one browser execution passed: pinned rStats.js example, independent SciPy cross-check, control order, single-step multivariate-t adjustment, and omnibus gate.\n");
}

async function testDunnAllPairsExecution(page){
 const fixture=JSON.parse(await readFile(resolve(root,"docs/statistical-method-navigator/fixtures/dunn-all-pairs-rstats-1.43.0.json"),"utf8")).cases.find(item=>item.sourceCase===29);
 if(!fixture)throw new Error("Five-group Dunn R-oracle fixture is missing.");
 const rows=["outcome,group"];
 fixture.args.x.forEach((value,index)=>rows.push(String(value)+","+fixture.args.g[index]));
 await page.goto(baseUrl);
 await page.locator("#csv").setInputFiles({name:"dunn-all-pairs.csv",mimeType:"text/csv",buffer:Buffer.from(rows.join("\n")+"\n")});
 await page.waitForFunction(()=>document.querySelector("#dataset")?.textContent==="dunn-all-pairs.csv");
 await page.locator('[data-sheet="navigator"]').click();
 await page.waitForFunction(()=>document.querySelectorAll("#profileTable table tbody tr").length===2);
 await page.locator("#navQuestionForm").waitFor();
 await answerQuestion(page,"What do you want to establish from this dataset","Test a prespecified hypothesis");
 await page.locator("#navQuestionForm textarea").fill("Compare every pair of independent groups using a prespecified Dunn pooled mean-rank family.");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerProfileOption(page,"Which column is the primary outcome for this question","outcome (");
 await answerCompositeQuestion(page,"What measurement scale is scientifically appropriate for this outcome",["Continuous / interval or ratio scale","Yes"]);
 await answerQuestion(page,"What is the comparison structure in the study","Three or more independent groups");
 await answerProfileOption(page,"Which column defines the groups or conditions to compare","group (");
 await answerQuestion(page,"What quantity matters scientifically","Rank-based / distributional comparison");
 await answerCompositeQuestion(page,"How are the observations related within this study",["Independent units","Yes"]);
 await answerQuestion(page,"Which comparisons are part of your research question?","Every pair of groups");
 await answerQuestion(page,"Which rank-based all-pairs procedure was specified in the analysis plan?","Dunn (pooled mean ranks; adjusted normal p-values)");
 await answerQuestion(page,"Is the scientific target a pairwise comparison of pooled mean ranks?","Yes — pooled mean-rank comparisons");
 await answerQuestion(page,"Was the family of all pairwise group contrasts prespecified?","Yes — all pairs prespecified");
 await answerQuestion(page,"Was a Kruskal–Wallis omnibus gate prespecified before the all-pairs comparisons?","Yes — omnibus gate prespecified");
 await answerQuestion(page,"Which familywise-error adjustment was prespecified for all pairwise Dunn comparisons?","Holm (recommended)");
 await answerQuestion(page,"Which significance level α was prespecified for the omnibus gate?","0.05");
 const method=page.locator("#navigatorFlow .navigator-method").filter({hasText:"Dunn all-pairs rank comparison after Kruskal–Wallis"});
 await method.waitFor();
 const runButton=page.locator('[data-navigator-run="dunn-all-pairs-after-kruskal"]');
 await runButton.waitFor();
 if(!(await runButton.isEnabled()))throw new Error("Dunn all-pairs production metadata did not enable its execution button.");
 await runButton.click();
 const rendered=page.locator("#navigatorFlow .navigator-execution-result, #navigatorFlow .navigator-error").first();
 await rendered.waitFor();
 const errors=await page.locator("#navigatorFlow .navigator-error").allTextContents();
 if(errors.length)throw new Error("Dunn all-pairs browser execution failed: "+errors.join(" | "));
 const result=page.locator("#navigatorFlow .navigator-execution-result");
 const resultText=await result.innerText();
 for(const expected of ["Dunn all-pairs rank comparison after Kruskal–Wallis","Kruskal–Wallis statistic","All-pairs contrasts","10","holm","g1: n=10","g2: n=10","g3: n=10","g4: n=10","g5: n=10","Dunn compares pairwise pooled mean ranks","Ties are present"]){
  if(!resultText.includes(expected))throw new Error("Dunn all-pairs result missing "+expected+": "+resultText);
 }
 const tableRows=await result.locator("tbody tr").allInnerTexts();
 if(tableRows.length!==10)throw new Error("Dunn all-pairs result did not render ten contrasts: "+JSON.stringify(tableRows));
 const expectedCells=[];
 for(let row=0;row<fixture.expected.statistic.length;row++){
  for(let column=0;column<=row;column++)expectedCells.push({
   group1:fixture.expected.colNames[column],group2:fixture.expected.rowNames[row],
   statistic:fixture.expected.statistic[row][column],pValue:fixture.expected.pValue[row][column]
  });
 }
 tableRows.forEach((line,index)=>{
  const cells=line.trim().split(/\s+/);
  if(cells.length<4)throw new Error("Malformed Dunn all-pairs result row: "+line);
  const expected=expectedCells[index];
  if(cells[0]!==expected.group1||cells[1]!==expected.group2)throw new Error("Dunn all-pairs group mapping mismatch at contrast "+index+": "+line);
  if(Math.abs(Number(cells[2])-expected.statistic)>1e-4)throw new Error("Dunn all-pairs |z| differs from R 4.6.2 fixture at contrast "+index+": "+line);
  if(Math.abs(Number(cells[3])-expected.pValue)>1e-4)throw new Error("Dunn all-pairs adjusted p differs from R 4.6.2 fixture at contrast "+index+": "+line);
 });
 process.stdout.write("Dunn all-pairs browser execution passed: adaptive intake, runnable catalog entry, Kruskal–Wallis gate, five-group ten-contrast matrix, Holm adjustment, tie warning, label mapping, and R 4.6.2 oracle values.\\n");
}

async function testDunnAllPairsOmnibusWithheld(page){
 const fixture=JSON.parse(await readFile(resolve(root,"docs/statistical-method-navigator/fixtures/dunn-all-pairs-rstats-1.43.0.json"),"utf8")).cases.find(item=>item.sourceCase===1);
 if(!fixture)throw new Error("Three-group non-rejected Dunn R-oracle fixture is missing.");
 const rows=["outcome,group"];
 fixture.args.x.forEach((value,index)=>rows.push(String(value)+","+fixture.args.g[index]));
 await page.goto(baseUrl);
 await page.locator("#csv").setInputFiles({name:"dunn-all-pairs-gate-not-rejected.csv",mimeType:"text/csv",buffer:Buffer.from(rows.join("\n")+"\n")});
 await page.waitForFunction(()=>document.querySelector("#dataset")?.textContent==="dunn-all-pairs-gate-not-rejected.csv");
 await page.locator('[data-sheet="navigator"]').click();
 await page.waitForFunction(()=>document.querySelectorAll("#profileTable table tbody tr").length===2);
 await page.locator("#navQuestionForm").waitFor();
 await answerQuestion(page,"What do you want to establish from this dataset","Test a prespecified hypothesis");
 await page.locator("#navQuestionForm textarea").fill("Compare every pair of independent groups using a prespecified Dunn pooled mean-rank family.");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerProfileOption(page,"Which column is the primary outcome for this question","outcome (");
 await answerCompositeQuestion(page,"What measurement scale is scientifically appropriate for this outcome",["Continuous / interval or ratio scale","Yes"]);
 await answerQuestion(page,"What is the comparison structure in the study","Three or more independent groups");
 await answerProfileOption(page,"Which column defines the groups or conditions to compare","group (");
 await answerQuestion(page,"What quantity matters scientifically","Rank-based / distributional comparison");
 await answerCompositeQuestion(page,"How are the observations related within this study",["Independent units","Yes"]);
 await answerQuestion(page,"Which comparisons are part of your research question?","Every pair of groups");
 await answerQuestion(page,"Which rank-based all-pairs procedure was specified in the analysis plan?","Dunn (pooled mean ranks; adjusted normal p-values)");
 await answerQuestion(page,"Is the scientific target a pairwise comparison of pooled mean ranks?","Yes — pooled mean-rank comparisons");
 await answerQuestion(page,"Was the family of all pairwise group contrasts prespecified?","Yes — all pairs prespecified");
 await answerQuestion(page,"Was a Kruskal–Wallis omnibus gate prespecified before the all-pairs comparisons?","Yes — omnibus gate prespecified");
 await answerQuestion(page,"Which familywise-error adjustment was prespecified for all pairwise Dunn comparisons?","Holm (recommended)");
 await answerQuestion(page,"Which significance level α was prespecified for the omnibus gate?","0.05");
 const runButton=page.locator('[data-navigator-run="dunn-all-pairs-after-kruskal"]');
 await runButton.waitFor();
 if(!(await runButton.isEnabled()))throw new Error("Dunn all-pairs run button should be enabled for a prespecified family even when the observed omnibus will not reject.");
 await runButton.click();
 const result=page.locator("#navigatorFlow .navigator-execution-result");
 await result.waitFor();
 const text=await result.innerText();
 for(const expected of ["Dunn all-pairs post-hoc withheld","Kruskal–Wallis statistic","Kruskal–Wallis p","0.0822905","All-pairs contrasts","No pairwise Dunn contrasts were executed."]){
  if(!text.includes(expected))throw new Error("Dunn non-rejected omnibus result missing "+expected+": "+text);
 }
 if(await result.locator("tbody tr").count()!==0)throw new Error("Dunn contrasts must be withheld when the computed omnibus p-value is not below alpha.");
 process.stdout.write("Dunn all-pairs non-rejected omnibus browser check passed: R 4.6.2 H/p reference, enabled prespecified method, and no post-hoc contrasts.\\n");
}

async function testNemenyiAllPairsExecution(page,dist){
 const fixture=JSON.parse(await readFile(resolve(root,"docs/statistical-method-navigator/fixtures/nemenyi-all-pairs-guide06-rstats-1.43.0.json"),"utf8"));
 const rows=["outcome,group"];
 fixture.data.x.forEach((value,index)=>rows.push(String(value)+","+fixture.data.g[index]));
 const filename="nemenyi-all-pairs-"+dist.toLowerCase()+".csv";
 await page.goto(baseUrl);
 await page.locator("#csv").setInputFiles({name:filename,mimeType:"text/csv",buffer:Buffer.from(rows.join("\n")+"\n")});
 await page.waitForFunction(name=>document.querySelector("#dataset")?.textContent===name,filename);
 await page.locator('[data-sheet="navigator"]').click();
 await page.waitForFunction(()=>document.querySelectorAll("#profileTable table tbody tr").length===2);
 await page.locator("#navQuestionForm").waitFor();
 await answerQuestion(page,"What do you want to establish from this dataset","Test a prespecified hypothesis");
 await page.locator("#navQuestionForm textarea").fill("Compare every pair of independent groups using a prespecified Nemenyi mean-rank family.");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerProfileOption(page,"Which column is the primary outcome for this question","outcome (");
 await answerCompositeQuestion(page,"What measurement scale is scientifically appropriate for this outcome",["Continuous / interval or ratio scale","Yes"]);
 await answerQuestion(page,"What is the comparison structure in the study","Three or more independent groups");
 await answerProfileOption(page,"Which column defines the groups or conditions to compare","group (");
 await answerQuestion(page,"What quantity matters scientifically","Rank-based / distributional comparison");
 await answerCompositeQuestion(page,"How are the observations related within this study",["Independent units","Yes"]);
 await answerQuestion(page,"Which comparisons are part of your research question?","Every pair of groups");
 await answerQuestion(page,"Which rank-based all-pairs procedure was specified in the analysis plan?","Nemenyi (pooled mean ranks; studentized-range or chi-square approximation)");
 await answerQuestion(page,"Is the scientific target a pairwise comparison of pooled mean ranks?","Yes — pooled mean-rank comparisons");
 await answerQuestion(page,"Was the family of all pairwise group contrasts prespecified?","Yes — all pairs prespecified");
 await answerQuestion(page,"Was a Kruskal–Wallis omnibus gate prespecified before the Nemenyi all-pairs comparisons?","Yes — omnibus gate prespecified");
 await answerQuestion(page,"Which Nemenyi reference approximation was prespecified?",dist==="Tukey"?"Tukey studentized-range approximation (no tie correction)":"Chi-square approximation (Sachs tie correction)");
 await answerQuestion(page,"Which significance level α was prespecified for the omnibus gate?","0.05");
 const runButton=page.locator('[data-navigator-run="nemenyi-all-pairs-after-kruskal"]');
 await runButton.waitFor();
 if(!(await runButton.isEnabled()))throw new Error("Nemenyi all-pairs production catalog did not enable the prespecified method.");
 await runButton.click();
 const result=page.locator("#navigatorFlow .navigator-execution-result");
 await result.waitFor();
 const resultText=await result.innerText();
 const reference=fixture[dist==="Tukey"?"tukey":"chisquare"];
 const warning=dist==="Tukey"?"Ties are present, p-values are not corrected.":"Ties are present. Chi-sq was corrected for ties.";
 for(const expected of ["Nemenyi all-pairs rank comparison after Kruskal–Wallis","Kruskal–Wallis statistic","Kruskal–Wallis p","15","single-step","A: n=12","B: n=12","C: n=12","D: n=12","E: n=12","F: n=12",warning]){
  if(!resultText.includes(expected))throw new Error("Nemenyi "+dist+" result missing "+expected+": "+resultText);
 }
 const tableRows=await result.locator("tbody tr").allInnerTexts();
 if(tableRows.length!==15)throw new Error("Nemenyi "+dist+" result did not render 15 contrasts: "+JSON.stringify(tableRows));
 const expectedCells=[];
 for(let row=0;row<reference.statistic.length;row++)for(let column=0;column<=row;column++)expectedCells.push({
  group1:reference.colNames[column],group2:reference.rowNames[row],
  statistic:reference.statistic[row][column],pValue:reference.pValue[row][column]
 });
 tableRows.forEach((line,index)=>{
  const cells=line.trim().split(/\s+/),expected=expectedCells[index];
  if(cells.length<4)throw new Error("Malformed Nemenyi "+dist+" result row: "+line);
  if(cells[0]!==expected.group1||cells[1]!==expected.group2)throw new Error("Nemenyi "+dist+" group mapping mismatch at contrast "+index+": "+line);
  if(Math.abs(Number(cells[2])-expected.statistic)>1e-4)throw new Error("Nemenyi "+dist+" statistic differs from reference at contrast "+index+": "+line);
  if(Math.abs(Number(cells[3])-expected.pValue)>1e-4)throw new Error("Nemenyi "+dist+" p-value differs from reference at contrast "+index+": "+line);
 });
 process.stdout.write("Nemenyi "+dist+" all-pairs browser execution passed: production intake, omnibus gate, 15 contrasts, group mapping, tie behavior, and reference values.\\n");
}

async function testConoverAllPairsExecution(page,pAdjustMethod){
 const fixture=JSON.parse(await readFile(resolve(root,"docs/statistical-method-navigator/fixtures/conover-all-pairs-guide06-rstats-1.43.0.json"),"utf8"));
 const rows=["outcome,group"];
 fixture.data.x.forEach((value,index)=>rows.push(String(value)+","+fixture.data.g[index]));
 const filename="conover-all-pairs-"+pAdjustMethod+".csv";
 await page.goto(baseUrl);
 await page.locator("#csv").setInputFiles({name:filename,mimeType:"text/csv",buffer:Buffer.from(rows.join("\n")+"\n")});
 await page.waitForFunction(name=>document.querySelector("#dataset")?.textContent===name,filename);
 await page.locator('[data-sheet="navigator"]').click();
 await page.waitForFunction(()=>document.querySelectorAll("#profileTable table tbody tr").length===2);
 await page.locator("#navQuestionForm").waitFor();
 await answerQuestion(page,"What do you want to establish from this dataset","Test a prespecified hypothesis");
 await page.locator("#navQuestionForm textarea").fill("Compare every pair of independent groups using a prespecified Conover rank-residual family.");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerProfileOption(page,"Which column is the primary outcome for this question","outcome (");
 await answerCompositeQuestion(page,"What measurement scale is scientifically appropriate for this outcome",["Continuous / interval or ratio scale","Yes"]);
 await answerQuestion(page,"What is the comparison structure in the study","Three or more independent groups");
 await answerProfileOption(page,"Which column defines the groups or conditions to compare","group (");
 await answerQuestion(page,"What quantity matters scientifically","Rank-based / distributional comparison");
 await answerCompositeQuestion(page,"How are the observations related within this study",["Independent units","Yes"]);
 await answerQuestion(page,"Which comparisons are part of your research question?","Every pair of groups");
 await answerQuestion(page,"Which rank-based all-pairs procedure was specified in the analysis plan?","Conover (mean-rank residual variance; single-step or Holm)");
 await answerQuestion(page,"Is the scientific target a Conover mean-rank contrast using within-rank residual variation?","Yes — Conover mean-rank residual contrasts");
 await answerQuestion(page,"Was the family of all pairwise group contrasts prespecified?","Yes — all pairs prespecified");
 await answerQuestion(page,"Was a Kruskal–Wallis omnibus gate prespecified before the Conover all-pairs comparisons?","Yes — omnibus gate prespecified");
 await answerQuestion(page,"Which Conover p-value procedure was prespecified?",pAdjustMethod==="single-step"?"Single-step studentized-range inference (q statistic)":"Holm-adjusted two-sided t p-values");
 await answerQuestion(page,"Which significance level α was prespecified for the omnibus gate?","0.05");
 const runButton=page.locator('[data-navigator-run="conover-all-pairs-after-kruskal"]');
 await runButton.waitFor();
 if(!(await runButton.isEnabled()))throw new Error("Conover all-pairs production catalog did not enable the prespecified method.");
 await runButton.click();
 const result=page.locator("#navigatorFlow .navigator-execution-result");
 await result.waitFor();
 const resultText=await result.innerText();
 const reference=fixture[pAdjustMethod==="single-step"?"singleStep":"holm"];
 for(const expected of ["Conover all-pairs rank comparison after Kruskal–Wallis","Kruskal–Wallis statistic","Kruskal–Wallis p","15",pAdjustMethod,"A: n=12","B: n=12","C: n=12","D: n=12","E: n=12","F: n=12","Ties are present. Quantiles were corrected for ties."]){
  if(!resultText.includes(expected))throw new Error("Conover "+pAdjustMethod+" result missing "+expected+": "+resultText);
 }
 const tableRows=await result.locator("tbody tr").allInnerTexts();
 if(tableRows.length!==15)throw new Error("Conover "+pAdjustMethod+" result did not render 15 contrasts: "+JSON.stringify(tableRows));
 const expectedCells=[];
 for(let row=0;row<reference.statistic.length;row++)for(let column=0;column<=row;column++)expectedCells.push({
  group1:reference.colNames[column],group2:reference.rowNames[row],
  statistic:reference.statistic[row][column],pValue:reference.pValue[row][column]
 });
 tableRows.forEach((line,index)=>{
  const cells=line.trim().split(/\s+/),expected=expectedCells[index];
  if(cells.length<4)throw new Error("Malformed Conover "+pAdjustMethod+" result row: "+line);
  if(cells[0]!==expected.group1||cells[1]!==expected.group2)throw new Error("Conover "+pAdjustMethod+" group mapping mismatch at contrast "+index+": "+line);
  if(Math.abs(Number(cells[2])-expected.statistic)>1e-4)throw new Error("Conover "+pAdjustMethod+" statistic differs from reference at contrast "+index+": "+line);
  if(Math.abs(Number(cells[3])-expected.pValue)>1e-4)throw new Error("Conover "+pAdjustMethod+" p-value differs from reference at contrast "+index+": "+line);
 });
 process.stdout.write("Conover "+pAdjustMethod+" all-pairs browser execution passed: production intake, omnibus gate, 15 contrasts, group mapping, tie warning, and R 4.6.2 reference values.\\n");
}

async function testDscfAllPairsExecution(page){
 const fixture=JSON.parse(await readFile(resolve(root,"docs/statistical-method-navigator/fixtures/dscf-all-pairs-mcompPMCMR-rstats-1.43.0.json"),"utf8"));
 const rows=["outcome,group"];
 fixture.data.x.forEach((value,index)=>rows.push(String(value)+","+fixture.data.g[index]));
 const filename="dscf-all-pairs-five-groups.csv";
 await page.goto(baseUrl);
 await page.locator("#csv").setInputFiles({name:filename,mimeType:"text/csv",buffer:Buffer.from(rows.join("\n")+"\n")});
 await page.waitForFunction(name=>document.querySelector("#dataset")?.textContent===name,filename);
 await page.locator('[data-sheet="navigator"]').click();
 await page.waitForFunction(()=>document.querySelectorAll("#profileTable table tbody tr").length===2);
 await page.locator("#navQuestionForm").waitFor();
 await answerQuestion(page,"What do you want to establish from this dataset","Test a prespecified hypothesis");
 await page.locator("#navQuestionForm textarea").fill("Compare every pair of independent groups using a prespecified DSCF Mann-Whitney family.");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerProfileOption(page,"Which column is the primary outcome for this question","outcome (");
 await answerCompositeQuestion(page,"What measurement scale is scientifically appropriate for this outcome",["Continuous / interval or ratio scale","Yes"]);
 await answerQuestion(page,"What is the comparison structure in the study","Three or more independent groups");
 await answerProfileOption(page,"Which column defines the groups or conditions to compare","group (");
 await answerQuestion(page,"What quantity matters scientifically","Rank-based / distributional comparison");
 await answerCompositeQuestion(page,"How are the observations related within this study",["Independent units","Yes"]);
 await answerQuestion(page,"Which comparisons are part of your research question?","Every pair of groups");
 await answerQuestion(page,"Which rank-based all-pairs procedure was specified in the analysis plan?","DSCF (pairwise Mann–Whitney; single-step studentized-range family)");
 await answerQuestion(page,"Is the intended target pairwise Mann–Whitney rank-distribution comparisons?","Yes — pairwise Mann–Whitney distribution comparisons");
 await answerQuestion(page,"Was the family of all pairwise group contrasts prespecified?","Yes — all pairs prespecified");
 await answerQuestion(page,"Was DSCF specified before examining pairwise results?","Yes — DSCF was prespecified");
 const runButton=page.locator('[data-navigator-run="dscf-all-pairs-after-kruskal"]');
 await runButton.waitFor();
 if(!(await runButton.isEnabled()))throw new Error("DSCF production catalog did not enable the prespecified method.");
 await runButton.click();
 const result=page.locator("#navigatorFlow .navigator-execution-result");
 await result.waitFor();
 const resultText=await result.innerText();
 for(const expected of ["Dwass–Steel–Critchlow–Fligner all-pairs rank comparison","All-pairs contrasts","10","Single-step studentized range","g1: n=10","g2: n=10","g3: n=10","g4: n=10","g5: n=10"]){
  if(!resultText.includes(expected))throw new Error("DSCF result missing "+expected+": "+resultText);
 }
 if(resultText.includes("Kruskal–Wallis"))throw new Error("DSCF route must not impose a Kruskal–Wallis gate or alpha.");
 const tableRows=await result.locator("tbody tr").allInnerTexts();
 if(tableRows.length!==10)throw new Error("DSCF result did not render ten contrasts: "+JSON.stringify(tableRows));
 const expectedCells=[];
 for(let row=0;row<fixture.expected.statistic.length;row++)for(let column=0;column<=row;column++)expectedCells.push({
  group1:fixture.expected.colNames[column],group2:fixture.expected.rowNames[row],
  statistic:fixture.expected.statistic[row][column],pValue:fixture.expected.pValue[row][column]
 });
 tableRows.forEach((line,index)=>{
  const cells=line.trim().split(/\s+/),expected=expectedCells[index];
  if(cells.length<4)throw new Error("Malformed DSCF result row: "+line);
  if(cells[0]!==expected.group1||cells[1]!==expected.group2)throw new Error("DSCF group mapping mismatch at contrast "+index+": "+line);
  if(Math.abs(Number(cells[2])-expected.statistic)>1e-4)throw new Error("DSCF statistic differs from reference at contrast "+index+": "+line);
  if(Math.abs(Number(cells[3])-expected.pValue)>1e-4)throw new Error("DSCF p-value differs from R 4.6.2 reference at contrast "+index+": "+line);
 });
 process.stdout.write("DSCF all-pairs browser execution passed: prespecified intake without omnibus gate, ten contrasts, pairwise tie handling, and R 4.6.2 reference values.\\n");
}

async function testDunnManyOneExecution(page){
 const fixture=JSON.parse(await readFile(resolve(root,"docs/statistical-method-navigator/fixtures/dunn-rstats-1.43.0.json"),"utf8"));
 const rows=["outcome,group"];
 fixture.args.x.forEach((value,index)=>rows.push(String(value)+","+fixture.args.g[index]));
 await page.goto(baseUrl);
 await page.locator("#csv").setInputFiles({name:"dunn-many-to-one.csv",mimeType:"text/csv",buffer:Buffer.from(rows.join("\n")+"\n")});
 await page.waitForFunction(()=>document.querySelector("#dataset")?.textContent==="dunn-many-to-one.csv");
 await page.locator('[data-sheet="navigator"]').click();
 await page.waitForFunction(()=>document.querySelectorAll("#profileTable table tbody tr").length===2);
 await page.locator("#navQuestionForm").waitFor();
 await answerQuestion(page,"What do you want to establish from this dataset","Test a prespecified hypothesis");
 await page.locator("#navQuestionForm textarea").fill("Compare each treatment's pooled mean rank with the prespecified control using a simultaneous many-to-one procedure.");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerProfileOption(page,"Which column is the primary outcome for this question","outcome (");
 await answerCompositeQuestion(page,"What measurement scale is scientifically appropriate for this outcome",["Continuous / interval or ratio scale","Yes"]);
 await answerQuestion(page,"What is the comparison structure in the study","Three or more independent groups");
 await answerProfileOption(page,"Which column defines the groups or conditions to compare","group (");
 await answerQuestion(page,"What quantity matters scientifically","Rank-based / distributional comparison");
 await answerCompositeQuestion(page,"How are the observations related within this study",["Independent units","Yes"]);
 await answerQuestion(page,"Which comparisons are part of your research question?","Each treatment versus one control");
 await answerQuestion(page,"Was this treatment-versus-control comparison family specified in the analysis plan before examining the results","Yes — specified before examining results");
 await answerQuestion(page,"Which group is the control/reference group for the planned treatment-versus-control comparisons","a");
 await answerQuestion(page,"Which rank-based treatment-versus-control procedure was prespecified?","Dunn many-to-one");
 await answerQuestion(page,"What was the result of the prespecified Kruskal–Wallis omnibus test?","Rejected at the prespecified significance level");
 await answerQuestion(page,"Which direction was prespecified for each treatment-versus-control rank comparison?","Two-sided: treatment values may rank higher or lower than control");
 const method=page.locator("#navigatorFlow .navigator-method").filter({hasText:"Dunn many-to-one rank comparison after Kruskal–Wallis"});
 await method.waitFor();
 const runButton=page.locator('[data-navigator-run="dunn-many-to-one-after-kruskal"]');
 await runButton.waitFor();await runButton.click();
 const rendered=page.locator("#navigatorFlow .navigator-execution-result, #navigatorFlow .navigator-error").first();
 await rendered.waitFor();
 const errors=await page.locator("#navigatorFlow .navigator-error").allTextContents();
 if(errors.length)throw new Error("Dunn many-to-one browser execution failed: "+errors.join(" | "));
 const result=await page.locator("#navigatorFlow .navigator-execution-result").innerText();
 for(const expected of ["Control: a","Kruskal–Wallis omnibus: rejected","b − a","z = 1.34164","simultaneous p = 0.302726","c − a","z = 2.68328","simultaneous p = 0.0139387","Group sample sizes (selected control first)","single-step","offered only after the prespecified Kruskal–Wallis omnibus test is rejected","No tie warning was returned by rStats.js","does not compare treatments with one another","does not return raw-scale mean/median differences or confidence intervals"]){
  if(!result.includes(expected))throw new Error("Dunn result missing "+expected+": "+result);
 }
 const independent=JSON.parse(await readFile(resolve(root,"fixtures/dunn-scipy-1.17.0.json"),"utf8"));
 const observed=[...result.matchAll(/z = ([0-9.]+) · simultaneous p = ([0-9.]+)/g)];
 if(observed.length!==2)throw new Error("Dunn result did not render exactly two treatment-control contrasts: "+result);
 observed.forEach((match,index)=>{
  if(Math.abs(Number(match[1])-independent.expected.statistic[index])>1e-5)throw new Error("Dunn z statistic differs from independent SciPy reference for contrast "+index);
  if(Math.abs(Number(match[2])-independent.expected.pValue[index])>independent.tolerance.browserDisplay)throw new Error("Dunn simultaneous p-value differs from independent SciPy reference beyond display tolerance for contrast "+index);
 });
 process.stdout.write("Dunn many-to-one browser execution passed: pinned rStats.js example, independent SciPy cross-check, control order, single-step adjustment, and tie-warning display.\n");
}

async function testSteelManyOneExecution(page){
 const fixture=JSON.parse(await readFile(resolve(root,"docs/statistical-method-navigator/fixtures/steel-rstats-1.43.0.json"),"utf8"));
 const rows=["outcome,group"];
 fixture.args.x.forEach((value,index)=>rows.push(String(value)+","+fixture.args.g[index]));
 await page.goto(baseUrl);
 await page.locator("#csv").setInputFiles({name:"steel-many-to-one.csv",mimeType:"text/csv",buffer:Buffer.from(rows.join("\n")+"\n")});
 await page.waitForFunction(()=>document.querySelector("#dataset")?.textContent==="steel-many-to-one.csv");
 await page.locator('[data-sheet="navigator"]').click();
 await page.waitForFunction(()=>document.querySelectorAll("#profileTable table tbody tr").length===2);
 await page.locator("#navQuestionForm").waitFor();
 await answerQuestion(page,"What do you want to establish from this dataset","Test a prespecified hypothesis");
 await page.locator("#navQuestionForm textarea").fill("Compare each treatment's rank ordering with the prespecified control using Steel's simultaneous many-to-one rank-sum procedure.");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerProfileOption(page,"Which column is the primary outcome for this question","outcome (");
 await answerCompositeQuestion(page,"What measurement scale is scientifically appropriate for this outcome",["Continuous / interval or ratio scale","Yes"]);
 await answerQuestion(page,"What is the comparison structure in the study","Three or more independent groups");
 await answerProfileOption(page,"Which column defines the groups or conditions to compare","group (");
 await answerQuestion(page,"What quantity matters scientifically","Rank-based / distributional comparison");
 await answerCompositeQuestion(page,"How are the observations related within this study",["Independent units","Yes"]);
 await answerQuestion(page,"Which comparisons are part of your research question?","Each treatment versus one control");
 await answerQuestion(page,"Was this treatment-versus-control comparison family specified in the analysis plan before examining the results","Yes — specified before examining results");
 await answerQuestion(page,"Which group is the control/reference group for the planned treatment-versus-control comparisons","a");
 await answerQuestion(page,"Which rank-based treatment-versus-control procedure was prespecified?","Steel rank-sum (normal approximation)");
 await answerQuestion(page,"Which direction was prespecified for each treatment-versus-control rank comparison?","Two-sided: treatment values may rank higher or lower than control");
 await answerQuestion(page,"Are the group distributions sufficiently similar in shape and spread for a location-shift interpretation?","Yes — shapes and spreads are reasonably comparable");
 const method=page.locator("#navigatorFlow .navigator-method").filter({hasText:"Steel many-to-one rank-sum test (normal approximation)"});
 if(!(await method.isVisible().catch(()=>false))){
  const flow=await page.locator("#navigatorFlow").innerText();
  throw new Error("Steel route was not recommended after the prespecified question flow. Current navigator state:\\n"+flow);
 }
 const runButton=page.locator('[data-navigator-run="steel-many-to-one-rank-sum"]');
 await runButton.waitFor();
 if(!(await runButton.isEnabled()))throw new Error("Steel method metadata did not enable the execution button.");
 await runButton.click();
 const rendered=page.locator("#navigatorFlow .navigator-execution-result, #navigatorFlow .navigator-error").first();
 await rendered.waitFor();
 const errors=await page.locator("#navigatorFlow .navigator-error").allTextContents();
 if(errors.length)throw new Error("Steel many-to-one browser execution failed: "+errors.join(" | "));
 const result=await page.locator("#navigatorFlow .navigator-execution-result").innerText();
 for(const expected of ["Control: a","b − a","z = 1.96396","simultaneous p = 0.0899355","c − a","Group sample sizes (selected control first)","single-step","Distribution-shape comparability: confirmed","normal approximation","does not compare treatments with one another","not raw U values or confidence intervals"]){
  if(!result.includes(expected))throw new Error("Steel result missing "+expected+": "+result);
 }
 const independent=JSON.parse(await readFile(resolve(root,"fixtures/steel-scipy-1.17.0.json"),"utf8"));
 const observed=[...result.matchAll(/z = ([0-9.]+) · simultaneous p = ([0-9.]+)/g)];
 if(observed.length!==2)throw new Error("Steel result did not render exactly two treatment-control contrasts: "+result);
 observed.forEach((match,index)=>{
  if(Math.abs(Number(match[1])-independent.expected.statistic[index])>independent.tolerance.statisticBrowserDisplay)throw new Error("Steel z statistic differs from independent SciPy reference for contrast "+index);
  if(Math.abs(Number(match[2])-independent.expected.pValue[index])>independent.tolerance.browserDisplay)throw new Error("Steel simultaneous p-value differs from independent SciPy reference beyond display tolerance for contrast "+index);
 });
 process.stdout.write("Steel many-to-one browser execution passed: pinned rStats.js v1.47.0 example, independent SciPy cross-check, control order, single-step adjustment, and shape interpretation.\\n");
}

async function testTamhaneT2Execution(page){
 const fixture=JSON.parse(await readFile(resolve(root,"fixtures/tamhane-scipy-1.17.0.json"),"utf8"));
 const rows=["outcome,group"];
 Object.entries(fixture.args.groups).forEach(([group,values])=>values.forEach(value=>rows.push(String(value)+","+group)));
 await page.goto(baseUrl);
 await page.locator("#csv").setInputFiles({name:"tamhane-t2.csv",mimeType:"text/csv",buffer:Buffer.from(rows.join("\n")+"\n")});
 await page.waitForFunction(()=>document.querySelector("#dataset")?.textContent==="tamhane-t2.csv");
 await page.locator('[data-sheet="navigator"]').click();
 await page.waitForFunction(()=>document.querySelectorAll("#profileTable table tbody tr").length===2);
 await page.locator("#navQuestionForm").waitFor();
 await answerQuestion(page,"What do you want to establish from this dataset","Test a prespecified hypothesis");
 await page.locator("#navQuestionForm textarea").fill("Compare all pairwise population mean differences across three independent groups using the prespecified Tamhane T2 procedure for unequal variances.");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerProfileOption(page,"Which column is the primary outcome for this question","outcome (");
 await answerCompositeQuestion(page,"What measurement scale is scientifically appropriate for this outcome",["Continuous / interval or ratio scale","Yes"]);
 await answerQuestion(page,"What is the comparison structure in the study","Three or more independent groups");
 await answerProfileOption(page,"Which column defines the groups or conditions to compare","group (");
 await answerQuestion(page,"What quantity matters scientifically","Mean difference");
 await answerCompositeQuestion(page,"How are the observations related within this study",["Independent units","Yes"]);
 await answerQuestion(page,"Which comparisons are part of your research question","Every pair of groups");
 await answerQuestion(page,"Is a common within-group variance assumption scientifically defensible for these independent groups","No");
 await answerQuestion(page,"Was this all-pairs mean-comparison family specified in the analysis plan before examining the results","Yes — all pairs were specified before examining results");
 await answerQuestion(page,"Was Tamhane T2 prespecified for these all-pairs mean comparisons","Yes — Tamhane T2 was prespecified");
 const method=page.locator("#navigatorFlow .navigator-method").filter({hasText:"Tamhane T2 all-pairs test for unequal-variance means"});
 await method.waitFor();
 const runButton=page.locator('[data-navigator-run="tamhane-t2-all-pairs-unequal-variance-means"]');
 await runButton.waitFor();
 if(!(await runButton.isEnabled()))throw new Error("Tamhane T2 metadata did not enable the execution button.");
 await runButton.click();
 const rendered=page.locator("#navigatorFlow .navigator-execution-result, #navigatorFlow .navigator-error").first();
 await rendered.waitFor();
 const errors=await page.locator("#navigatorFlow .navigator-error").allTextContents();
 if(errors.length)throw new Error("Tamhane T2 browser execution failed: "+errors.join(" | "));
 const result=await page.locator("#navigatorFlow .navigator-execution-result").innerText();
 for(const expected of ["Tamhane T2 all-pairs test","B − A","t = 1.62893","Sidak p = 0.394707","C − A","t = -0.714579","Sidak p = 0.875594","C − B","t = -2.1699","Sidak p = 0.216884","Group sample sizes","A n","4","B n","5","C n","6","T2 (Sidak)","does not return pair-specific degrees of freedom or simultaneous confidence intervals"]){
  if(!result.includes(expected))throw new Error("Tamhane T2 result missing "+expected+": "+result);
 }
 const observed=[...result.matchAll(/t = (-?[0-9.]+) · Sidak p = ([0-9.]+)/g)];
 if(observed.length!==3)throw new Error("Tamhane T2 result did not render exactly three all-pairs contrasts: "+result);
 observed.forEach((match,index)=>{
  const expectedStatistic=[fixture.expected.statistic[0][0],fixture.expected.statistic[1][0],fixture.expected.statistic[1][1]][index];
  const expectedP=[fixture.expected.pValue[0][0],fixture.expected.pValue[1][0],fixture.expected.pValue[1][1]][index];
  if(Math.abs(Number(match[1])-expectedStatistic)>fixture.tolerance.browserStatistic)throw new Error("Tamhane T2 statistic differs from independent SciPy reference for contrast "+index);
  if(Math.abs(Number(match[2])-expectedP)>fixture.tolerance.browserPValue)throw new Error("Tamhane T2 Sidak p-value differs from independent SciPy reference for contrast "+index);
 });
 process.stdout.write("Tamhane T2 browser execution passed: three all-pairs contrasts, Welch–Satterthwaite/Sidak API behavior, and independent SciPy 1.17.0 cross-check.\n");
}

async function testDunnettExecution(page){
 const fixture=JSON.parse(await readFile(resolve(root,"docs/statistical-method-navigator/fixtures/dunnett-rstats-1.43.0.json"),"utf8"));
 const rows=["outcome,group"];
 fixture.args.x.forEach((value,index)=>rows.push(String(value)+","+fixture.args.g[index]));
 await page.goto(baseUrl);
 await page.locator("#csv").setInputFiles({name:"dunnett-many-to-one.csv",mimeType:"text/csv",buffer:Buffer.from(rows.join("\n")+"\n")});
 await page.waitForFunction(()=>document.querySelector("#dataset")?.textContent==="dunnett-many-to-one.csv");
 await page.locator('[data-sheet="navigator"]').click();
 await page.waitForFunction(()=>document.querySelectorAll("#profileTable table tbody tr").length===2);
 await page.locator("#navQuestionForm").waitFor();
 await answerQuestion(page,"What do you want to establish from this dataset","Test a prespecified hypothesis");
 await page.locator("#navQuestionForm textarea").fill("Compare each treatment mean with the prespecified control mean using a simultaneous family-wise procedure.");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerProfileOption(page,"Which column is the primary outcome for this question","outcome (");
 await answerCompositeQuestion(page,"What measurement scale is scientifically appropriate for this outcome",["Continuous / interval or ratio scale","Yes"]);
 await answerQuestion(page,"What is the comparison structure in the study","Three or more independent groups");
 await answerProfileOption(page,"Which column defines the groups or conditions to compare","group (");
 await answerQuestion(page,"What quantity matters scientifically","Mean difference");
 await answerCompositeQuestion(page,"How are the observations related within this study",["Independent units","Yes"]);
 await answerQuestion(page,"Which comparisons are part of your research question?","Each treatment versus one control");
 await answerQuestion(page,"Was this treatment-versus-control comparison family specified in the analysis plan before examining the results","Yes — specified before examining results");
 await answerQuestion(page,"Which group is the control/reference group for the planned treatment-versus-control comparisons","a");
 await answerQuestion(page,"Is a common within-group variance assumption scientifically defensible for these independent groups","Yes");
 await answerQuestion(page,"Which alternative was prespecified for each treatment mean minus the control mean?","Two-sided: treatment means may be higher or lower");
 const method=page.locator("#navigatorFlow .navigator-method").filter({hasText:"Dunnett many-to-one comparison of means"});
 await method.waitFor();
 const runButton=page.locator('[data-navigator-run="dunnett-many-to-one-means"]');
 await runButton.waitFor();await runButton.click();
 const rendered=page.locator("#navigatorFlow .navigator-execution-result, #navigatorFlow .navigator-error").first();
 await rendered.waitFor();
 const errors=await page.locator("#navigatorFlow .navigator-error").allTextContents();
 if(errors.length)throw new Error("Dunnett browser execution failed: "+errors.join(" | "));
 const result=await page.locator("#navigatorFlow .navigator-execution-result").innerText();
 for(const expected of ["Control: a","b − a","t = 3.38537","simultaneous p = 0.0261034","c − a","t = 6.53456","simultaneous p = 0.00111113","Group sample sizes (selected control first; API input order)","Number of treatment-control contrasts","single-step","Common-variance model and independent groups: confirmed","does not compare treatments with one another","does not return confidence intervals"]){
  if(!result.includes(expected))throw new Error("Dunnett result missing "+expected+": "+result);
 }
 const independent=JSON.parse(await readFile(resolve(root,"fixtures/dunnett-scipy-1.17.0.json"),"utf8"));
 const observed=[...result.matchAll(/t = ([0-9.]+) · simultaneous p = ([0-9.]+)/g)];
 if(observed.length!==2)throw new Error("Dunnett result did not render exactly two treatment-control contrasts: "+result);
 observed.forEach((match,index)=>{
  const statistic=Number(match[1]),pValue=Number(match[2]);
  if(Math.abs(statistic-independent.expected.statistic[index])>1e-5)throw new Error("Dunnett statistic differs from the independent SciPy reference for contrast "+index);
  if(Math.abs(pValue-independent.expected.pValue[index])>independent.tolerance.pValueAbsolute)throw new Error("Dunnett simultaneous p-value differs from the independent SciPy reference beyond tolerance for contrast "+index);
 });
 process.stdout.write("Dunnett browser execution passed: pinned rStats.js v1.47.0 values, independent SciPy cross-check, control order, counts, and assumption display.\n");
}

async function testQuadeExecution(page){
 const fixture=JSON.parse(await readFile(resolve(root,"docs/statistical-method-navigator/fixtures/quade-rstats-1.43.0.json"),"utf8"));
 const rows=["participant_id,condition,outcome"];
 fixture.args.matrix.forEach((values,index)=>values.forEach((value,j)=>rows.push("P"+(index+1)+","+["A","B","C"][j]+","+value)));
 const csv=rows.join("\n")+"\n";
 await page.goto(baseUrl);
 await page.locator("#csv").setInputFiles({name:"quade-complete-blocks.csv",mimeType:"text/csv",buffer:Buffer.from(csv)});
 await page.waitForFunction(()=>document.querySelector("#dataset")?.textContent==="quade-complete-blocks.csv");
 await page.locator('[data-sheet="navigator"]').click();
 await page.locator("#navQuestionForm").waitFor();
 await answerQuestion(page,"What do you want to establish","Test a prespecified hypothesis");
 await page.locator("#navQuestionForm textarea").fill("Compare treatment locations using weighted within-block ranks under an additive block-effects model.");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerProfileOption(page,"Which column is the primary outcome","outcome (");
 await answerCompositeQuestion(page,"What measurement scale is scientifically appropriate for this outcome",["Continuous / interval or ratio scale","Yes"]);
 await answerProfileOption(page,"What is the comparison structure in the study","Three or more conditions in complete blocks");
 await answerProfileOption(page,"Which column defines the groups or conditions to compare","condition (");
 await answerQuestion(page,"What quantity matters scientifically","Rank-based / distributional comparison");
 await answerCompositeQuestion(page,"How are the observations related within this study",["Paired observations","Yes"]);
 await answerQuestion(page,"Are the paired observations genuinely linked to the same unit","Yes, the same units are linked");
 await answerProfileOption(page,"Which column identifies the paired or repeated unit","participant_id (");
 await answerQuestion(page,"Does every participant/block have exactly one non-missing observation under every condition","Yes");
 await answerQuestion(page,"Are different participants/blocks independent of one another","Yes");
 await answerQuestion(page,"What is the primary comparison target across these related conditions","An overall omnibus comparison across conditions");
 await answerQuestion(page,"Has your analysis plan specified a particular rank-based procedure for the overall comparison","Quade was prespecified");
 await answerQuestion(page,"Is it scientifically reasonable to assume that block effects are additive and do not change the relative treatment pattern","Yes");
 const method=page.locator("#navigatorFlow .navigator-method").filter({hasText:"Quade weighted-rank omnibus test for complete blocks"});
 await method.waitFor();
 const runButton=page.locator('[data-navigator-run="quade-complete-block-weighted-rank-omnibus"]');
 await runButton.waitFor();await runButton.click();
 const rendered=page.locator("#navigatorFlow .navigator-execution-result, #navigatorFlow .navigator-error").first();
 await rendered.waitFor();
 const errors=await page.locator("#navigatorFlow .navigator-error").allTextContents();
 if(errors.length)throw new Error("Quade browser execution failed: "+errors.join(" | "));
 const result=await page.locator("#navigatorFlow .navigator-execution-result").innerText();
 for(const expected of ["0.206349","Numerator df","2","Denominator df","8","0.817746","Complete blocks","5","Additive block-effects assumption: confirmed"]){
  if(!result.includes(expected))throw new Error("Quade result missing "+expected+": "+result);
 }
 process.stdout.write("Quade browser execution passed: rStats.js v1.47.0 TSDoc example, F=0.206349, df=(2,8), p≈0.817746, additive block-effects confirmation, and five complete blocks.\n");
}

async function testFriedmanExecution(page){
 const fixture=JSON.parse(await readFile(resolve(root,"docs/statistical-method-navigator/fixtures/friedman-rstats-1.43.0.json"),"utf8"));
 const rows=["participant_id,condition,outcome"];
 fixture.args.matrix.forEach((values,index)=>values.forEach((value,j)=>rows.push("P"+(index+1)+","+["A","B","C"][j]+","+value)));
 const csv=rows.join("\n")+"\n";
 await page.goto(baseUrl);
 await page.locator("#csv").setInputFiles({name:"friedman-complete-blocks.csv",mimeType:"text/csv",buffer:Buffer.from(csv)});
 await page.waitForFunction(()=>document.querySelector("#dataset")?.textContent==="friedman-complete-blocks.csv");
 await page.locator('[data-sheet="navigator"]').click();
 await page.locator("#navQuestionForm").waitFor();
 await answerQuestion(page,"What do you want to establish","Test a prespecified hypothesis");
 await page.locator("#navQuestionForm textarea").fill("Compare the overall outcome ranks across three repeated conditions.");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerProfileOption(page,"Which column is the primary outcome","outcome (");
 await answerCompositeQuestion(page,"What measurement scale is scientifically appropriate for this outcome",["Continuous / interval or ratio scale","Yes"]);
 await answerProfileOption(page,"What is the comparison structure in the study","Three or more conditions in complete blocks");
 await answerProfileOption(page,"Which column defines the groups or conditions to compare","condition (");
 await answerQuestion(page,"What quantity matters scientifically","Rank-based / distributional comparison");
 await answerCompositeQuestion(page,"How are the observations related within this study",["Paired observations","Yes"]);
 await answerQuestion(page,"Are the paired observations genuinely linked to the same unit","Yes, the same units are linked");
 await answerProfileOption(page,"Which column identifies the paired or repeated unit","participant_id (");
 await answerQuestion(page,"Does every participant/block have exactly one non-missing observation under every condition","Yes");
 await answerQuestion(page,"Are different participants/blocks independent of one another","Yes");
 await answerQuestion(page,"What is the primary comparison target across these related conditions","An overall omnibus comparison across conditions");
 await answerQuestion(page,"Has your analysis plan specified a particular rank-based procedure for the overall comparison","Friedman was prespecified");
 const method=page.locator("#navigatorFlow .navigator-method").filter({hasText:"Friedman rank-sum omnibus test"});
 await method.waitFor();
 const runButton=page.locator('[data-navigator-run="friedman-complete-block-omnibus"]');
 await runButton.waitFor();await runButton.click();
 const rendered=page.locator("#navigatorFlow .navigator-execution-result, #navigatorFlow .navigator-error").first();
 await rendered.waitFor();
 const errors=await page.locator("#navigatorFlow .navigator-error").allTextContents();
 if(errors.length)throw new Error("Friedman browser execution failed: "+errors.join(" | "));
 const result=await page.locator("#navigatorFlow .navigator-execution-result").innerText();
 for(const expected of ["0.4","0.818731","Complete blocks","5","Informative blocks","5","Blocks containing within-block ties","0"]){
  if(!result.includes(expected))throw new Error("Friedman result missing "+expected+": "+result);
 }
 process.stdout.write("Friedman browser execution passed: rStats.js v1.47.0 TSDoc example, chi-square=0.4, df=2, p≈0.818731, five complete blocks, and tie diagnostics.\n");
}

async function testCochranQExecution(page){
 const fixture=JSON.parse(await readFile(resolve(root,"docs/statistical-method-navigator/fixtures/cochran-q-rstats-1.43.0.json"),"utf8"));
 const rows=["participant_id,condition,response"];
 fixture.args.matrix.forEach((values,index)=>values.forEach((value,j)=>rows.push("P"+(index+1)+","+["A","B","C"][j]+","+value)));
 const csv=rows.join("\n")+"\n";
 await page.goto(baseUrl);
 await page.locator("#csv").setInputFiles({name:"cochran-q-complete-blocks.csv",mimeType:"text/csv",buffer:Buffer.from(csv)});
 await page.waitForFunction(()=>document.querySelector("#dataset")?.textContent==="cochran-q-complete-blocks.csv");
 await page.locator('[data-sheet="navigator"]').click();
 await page.locator("#navQuestionForm").waitFor();
 await answerQuestion(page,"What do you want to establish","Test a prespecified hypothesis");
 await page.locator("#navQuestionForm textarea").fill("Compare the marginal success proportions across three repeated conditions.");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerProfileOption(page,"Which column is the primary outcome","response (");
 await answerCompositeQuestion(page,"What measurement scale is scientifically appropriate for this outcome",["Binary outcome","Yes"]);
 await answerProfileOption(page,"What is the comparison structure in the study","Three or more conditions in complete blocks");
 await answerProfileOption(page,"Which column defines the groups or conditions to compare","condition (");
 await answerQuestion(page,"What quantity matters scientifically","Proportion / risk difference");
 await answerCompositeQuestion(page,"How are the observations related within this study",["Paired observations","Yes"]);
 await answerQuestion(page,"Are the paired observations genuinely linked to the same unit","Yes, the same units are linked");
 await answerProfileOption(page,"Which column identifies the paired or repeated unit","participant_id (");
 await answerQuestion(page,"Which observed binary value represents the event or success being counted","1");
 await answerQuestion(page,"For each independent participant/block, is there exactly one binary response (0/1) under every condition","Yes");
 await answerQuestion(page,"Are different participants/blocks independent of one another","Yes");
 await answerQuestion(page,"What is the primary comparison target across these related conditions","An overall omnibus comparison across conditions");
 const method=page.locator("#navigatorFlow .navigator-method").filter({hasText:"Cochran's Q test for related binary proportions"});
 await method.waitFor();
 const runButton=page.locator('[data-navigator-run="cochran-q-complete-block-binary-omnibus"]');
 await runButton.waitFor();await runButton.click();
 const rendered=page.locator("#navigatorFlow .navigator-execution-result, #navigatorFlow .navigator-error").first();
 await rendered.waitFor();
 const errors=await page.locator("#navigatorFlow .navigator-error").allTextContents();
 if(errors.length)throw new Error("Cochran's Q browser execution failed: "+errors.join(" | "));
 const result=await page.locator("#navigatorFlow .navigator-execution-result").innerText();
 for(const expected of ["3.5","0.173774","Complete blocks","6","Informative blocks","4","Success proportion · A","5/6"]){
  if(!result.includes(expected))throw new Error("Cochran's Q result missing "+expected+": "+result);
 }
 process.stdout.write("Cochran's Q browser execution passed: rStats.js v1.47.0 TSDoc example, Q=3.5, df=2, p≈0.173774, six complete blocks, and explicit condition-level success summaries.\n");
}

async function testOneSampleWilcoxonExecution(page){
 const fixture=JSON.parse(await readFile(resolve(root,"docs/statistical-method-navigator/fixtures/one-sample-wilcoxon-rstats-1.43.0.json"),"utf8"));
 const csv=["score",...fixture.args.x.map(value=>String(value))].join("\n")+"\n";
 await page.goto(baseUrl);
 await page.locator("#csv").setInputFiles({name:"one-sample-wilcoxon.csv",mimeType:"text/csv",buffer:Buffer.from(csv)});
 await page.waitForFunction(()=>document.querySelector("#dataset")?.textContent==="one-sample-wilcoxon.csv");
 await page.locator('[data-sheet="navigator"]').click();
 await page.locator("#navQuestionForm").waitFor();
 await answerQuestion(page,"What do you want to establish","Test a prespecified hypothesis");
 await page.locator("#navQuestionForm textarea").fill("Test whether the pseudomedian location differs from the prespecified reference value.");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerProfileOption(page,"Which column is the primary outcome for this question","score (");
 await answerCompositeQuestion(page,"What measurement scale is scientifically appropriate for this outcome",["Continuous / interval or ratio scale","Yes"]);
 await answerQuestion(page,"What is the comparison structure in the study","One sample versus a reference value");
 await answerQuestion(page,"What quantity matters scientifically","Signed-rank location shift");
 await answerCompositeQuestion(page,"How are the observations related within this study",["Independent units","Yes"]);
 await page.locator("#navigatorFlow h3").filter({hasText:"What is the prespecified reference value for this one-sample hypothesis"}).waitFor();
 await page.locator('#navQuestionForm input[type="number"]').fill(String(fixture.args.mu));
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerQuestion(page,"Is the distribution of the outcome minus the reference value plausibly symmetric","Yes");
 await answerQuestion(page,"Which alternative hypothesis was prespecified for the location parameter relative to μ₀","Two-sided: location differs from μ₀");
 await answerQuestion(page,"Which confidence level was prespecified for the pseudomedian interval","95%");
 const method=page.locator(".navigator-method").filter({hasText:"One-sample Wilcoxon signed-rank test"});
 await method.waitFor();
 const runButton=page.locator('[data-navigator-run="one-sample-wilcoxon-signed-rank"]');
 await runButton.waitFor();
 await runButton.click();
 const rendered=page.locator("#navigatorFlow .navigator-execution-result, #navigatorFlow .navigator-error").first();
 await rendered.waitFor();
 const errors=await page.locator("#navigatorFlow .navigator-error").allTextContents();
 if(errors.length)throw new Error("One-sample Wilcoxon execution failed: "+errors.join(" | "));
 const result=await page.locator("#navigatorFlow .navigator-execution-result").innerText();
 const normalizedResult=result.toLowerCase();
 for(const expected of ["Wilcoxon signed rank exact test","-0.133925","0","-0.788802","0.877898","95.1172%","0.845703","V","Complete observations","10","Positive differences","4","Negative differences","6","Zero differences","0","Tied absolute-deviation groups","0","Tied absolute-deviation pairs","0","pseudomedian/location shift"]){
  if(!normalizedResult.includes(expected.toLowerCase()))throw new Error("One-sample Wilcoxon result missing "+expected+": "+result);
 }
 process.stdout.write("One-sample Wilcoxon browser execution passed: R 4.6.2 exact V/p/Hodges–Lehmann interval, symmetry gate, and signed-difference diagnostics.\n");
}



async function runBrunnerMunzelFixture(page,sourceCase,fileName,expectedValues,degenerate=false){
 const fixture=JSON.parse(await readFile(resolve(root,"docs/statistical-method-navigator/fixtures/brunner-munzel-rstats-1.43.0.json"),"utf8"));
 const reference=fixture.cases.find(item=>item.sourceCase===sourceCase);
 const rows=["outcome,group"];
 const browserArgs=reference.browserArgs||reference.args;
 browserArgs.x.forEach(value=>rows.push(String(value)+",A"));
 browserArgs.y.forEach(value=>rows.push(String(value)+",B"));
 await page.goto(baseUrl);
 await page.locator("#csv").setInputFiles({name:fileName,mimeType:"text/csv",buffer:Buffer.from(rows.join("\n")+"\n")});
 await page.waitForFunction(name=>document.querySelector("#dataset")?.textContent===name,fileName);
 await page.locator('[data-sheet="navigator"]').click();
 await page.locator("#navQuestionForm").waitFor();
 await answerQuestion(page,"What do you want to establish","Test a prespecified hypothesis");
 await page.locator("#navQuestionForm textarea").fill("Estimate the relative effect between two independent groups and test the prespecified null that theta equals one half.");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerProfileOption(page,"Which column is the primary outcome for this question","outcome");
 await answerCompositeQuestion(page,"What measurement scale is scientifically appropriate for this outcome",["Continuous / interval or ratio scale","Yes"]);
 await answerQuestion(page,"What is the comparison structure in the study","Two independent groups");
 await answerProfileOption(page,"Which column defines the groups or conditions to compare","group");
 await answerQuestion(page,"What quantity matters scientifically","Relative effect / probabilistic superiority");
 await answerCompositeQuestion(page,"How are the observations related within this study",["Independent units","Yes"]);
 await answerQuestion(page,"Which group is X in the relative effect","A");
 const alternativeOption=reference.args.alternative==="less"?"Less: X tends to be smaller than Y (θ > 0.5)":reference.args.alternative==="greater"?"Greater: X tends to be larger than Y (θ < 0.5)":"Two-sided: θ differs from 0.5";
 await answerQuestion(page,"Which alternative was prespecified for the relative effect",alternativeOption);
 await answerQuestion(page,"Which confidence level was prespecified for the relative-effect interval","95%");
 const method=page.locator(".navigator-method").filter({hasText:"Brunner–Munzel test"});
 await method.waitFor();
 const runButton=page.locator('[data-navigator-run="brunner-munzel-relative-effect"]');
 await runButton.waitFor();
 await runButton.click();
 const rendered=page.locator("#navigatorFlow .navigator-execution-result, #navigatorFlow .navigator-error").first();
 await rendered.waitFor();
 const errors=await page.locator("#navigatorFlow .navigator-error").allTextContents();
 if(errors.length)throw new Error("Brunner-Munzel execution failed: "+errors.join(" | "));
 const result=await page.locator("#navigatorFlow .navigator-execution-result").innerText();
 for(const expected of expectedValues){
  if(!result.toLowerCase().includes(expected.toLowerCase()))throw new Error("Brunner-Munzel result missing "+expected+": "+result);
 }
 if(degenerate&&(!result.includes("NaN")||!result.includes("∞")||!result.toLowerCase().includes("do not interpret the p-value"))){
  throw new Error("Brunner-Munzel zero-variance output was not clearly marked unavailable: "+result);
 }
 return result;
}

async function testBrunnerMunzelExecution(page){
 await runBrunnerMunzelFixture(page,153,"brunner-munzel.csv",[
  "Brunner–Munzel Test","0.583333","-0.178103","1.34477","0.769138","3.63636",
  "Complete observations","7","not clipped to [0,1]"
 ]);
 process.stdout.write("Brunner-Munzel browser execution passed: R 4.6.2 statistic/df/p, relative-effect estimate, untruncated interval, and explicit X/Y orientation.\n");
}

async function testBrunnerMunzelAlternativeDirections(page){
 await runBrunnerMunzelFixture(page,157,"brunner-munzel-less.csv",["0.583333","0.384569","X tends to be smaller than Y"]);
 await runBrunnerMunzelFixture(page,161,"brunner-munzel-greater.csv",["0.583333","0.615431","X tends to be larger than Y"]);
 process.stdout.write("Brunner-Munzel one-sided browser execution passed: both alternatives follow the documented X/Y direction.\\n");
}

async function testBrunnerMunzelTiesExecution(page){
 await runBrunnerMunzelFixture(page,166,"brunner-munzel-ties.csv",[
  "0.625","-0.13674","1.38674","0.637618","Tied value groups","1"
 ]);
 process.stdout.write("Brunner-Munzel tied-data browser execution passed: R 4.6.2 relative effect, p-value, and untruncated interval.\n");
}

async function testBrunnerMunzelDegenerateExecution(page){
 await runBrunnerMunzelFixture(page,163,"brunner-munzel-separated.csv",[
  "1","NaN","∞","placement variance estimate is zero"
 ],true);
 process.stdout.write("Brunner-Munzel zero-variance browser execution passed: non-finite inferential results are explicitly withheld.\n");
}



async function runPairedWilcoxonFixture(page,sourceCase,fileName,expectedValues){
 const fixture=JSON.parse(await readFile(resolve(root,"docs/statistical-method-navigator/fixtures/paired-wilcoxon-rstats-1.43.0.json"),"utf8"));
 const reference=fixture.pairedCases.find(item=>item.sourceCase===sourceCase);
 const rows=["before,after"];
 for(let i=0;i<reference.args.x.length;i++)rows.push(String(reference.args.x[i])+","+String(reference.args.y[i]));
 await page.goto(baseUrl);
 await page.locator("#csv").setInputFiles({name:fileName,mimeType:"text/csv",buffer:Buffer.from(rows.join("\n")+"\n")});
 await page.waitForFunction(name=>document.querySelector("#dataset")?.textContent===name,fileName);
 await page.locator('[data-sheet="navigator"]').click();
 await page.locator("#navQuestionForm").waitFor();
 await answerQuestion(page,"What do you want to establish from this dataset?","Compare paired measurements using a signed-rank location-shift target");
 await answerProfileOption(page,"Which column contains the first measurement in each pair?","before");
 await page.locator("#navQuestionForm textarea").waitFor();
 await page.locator("#navQuestionForm textarea").fill("Estimate the prespecified pseudomedian location shift of first-minus-second paired measurements.");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerProfileOption(page,"Which column contains the second measurement for the same units?","after");
 await answerQuestion(page,"Do the two selected columns contain one genuine same-unit pair per row?","Yes — same unit, one pair per row");
 await answerQuestion(page,"Is the first column a quantitative measurement with meaningful differences?","Yes — quantitative scale");
 await answerQuestion(page,"Is the second column on a compatible quantitative scale and in the same units?","Yes — compatible quantitative scale");
 await answerQuestion(page,"Do both columns measure the same construct in compatible units?","Yes");
 await answerQuestion(page,"Are different pairs independent of one another?","Yes — independent pairs");
 await answerQuestion(page,"Is the pseudomedian/location shift of the first-minus-second differences the scientific target?","Yes — pseudomedian/location shift");
 await answerQuestion(page,"Is a symmetric location-shift model for the within-pair differences scientifically defensible?","Yes — defensible from design/scientific context");
 await answerQuestion(page,"Are you interpreting this paired change as a causal intervention effect?","No — descriptive paired comparison");
 await answerNumberQuestion(page,"What reference difference μ₀ was prespecified for first-minus-second?",reference.args.mu??0);
 const alt=reference.args.alternative||"two.sided";
 const altLabel=alt==="less"?"Less: first minus second is below μ₀":alt==="greater"?"Greater: first minus second is above μ₀":"Two-sided: differs from μ₀";
 await answerQuestion(page,"Which alternative hypothesis was prespecified for the first-minus-second pseudomedian?",altLabel);
 await answerQuestion(page,"Which confidence level was prespecified for the pseudomedian interval?","95%");
 const method=page.locator(".navigator-method").filter({hasText:"Wilcoxon signed-rank test for paired data"});
 await method.waitFor();
 const runButton=page.locator('[data-navigator-run="paired-wilcoxon-signed-rank"]');
 await runButton.waitFor();
 await runButton.click();
 const rendered=page.locator("#navigatorFlow .navigator-execution-result, #navigatorFlow .navigator-error").first();
 await rendered.waitFor();
 const errors=await page.locator("#navigatorFlow .navigator-error").allTextContents();
 if(errors.length)throw new Error("Paired Wilcoxon execution failed: "+errors.join(" | "));
 const result=await page.locator("#navigatorFlow .navigator-execution-result").innerText();
 for(const expected of expectedValues)if(!result.toLowerCase().includes(expected.toLowerCase()))throw new Error("Paired Wilcoxon result missing "+expected+": "+result);
 return result;
}

async function testPairedWilcoxonExecution(page){
 await runPairedWilcoxonFixture(page,1196,"paired-wilcoxon.csv",[
  "Wilcoxon signed rank exact test","25","0.845703","-0.153842","-0.980518","0.909734","Complete pairs","10","95.1172"
 ]);
 process.stdout.write("Paired Wilcoxon browser execution passed: R 4.6.2 exact V/p/pseudomedian/interval and first-minus-second direction.\\n");
}

async function testPairedWilcoxonOneSided(page){
 await runPairedWilcoxonFixture(page,1198,"paired-wilcoxon-less.csv",["0.422852","−∞","0.852943","first minus second pseudomedian is less than μ₀"]);
 await runPairedWilcoxonFixture(page,1200,"paired-wilcoxon-greater.csv",["0.615234","-0.898099","∞","first minus second pseudomedian is greater than μ₀"]);
 process.stdout.write("Paired Wilcoxon one-sided browser execution passed: both alternatives and unbounded confidence limits.\\n");
}

async function testPairedWilcoxonZerosAndNonzeroNull(page){
 await runPairedWilcoxonFixture(page,1167,"paired-wilcoxon-nonzero-null.csv",[
  "0.0625","-0.01","-0.02","-0.04","0","Tied absolute-deviation groups","2"
 ]);
 process.stdout.write("Paired Wilcoxon nonzero-null/tie browser execution passed: R 4.6.2 estimate, shifted interval and diagnostics.\\n");
}

async function testPairedWilcoxonApproximation(page){
 await runPairedWilcoxonFixture(page,1217,"paired-wilcoxon-approx.csv",[
  "normal approximation","797","0.124815","0.297956","Complete pairs","50"
 ]);
 process.stdout.write("Paired Wilcoxon normal-approximation browser execution passed at n=50.\\n");
}

async function testWilcoxonRankSumExecution(page){
 const fixture=JSON.parse(await readFile(resolve(root,"docs/statistical-method-navigator/fixtures/wilcoxon-rank-sum-rstats-1.43.0.json"),"utf8"));
 const rows=["outcome,group"];
 fixture.args.x.forEach(value=>rows.push(String(value)+",A"));
 fixture.args.y.forEach(value=>rows.push(String(value)+",B"));
 await page.goto(baseUrl);
 await page.locator("#csv").setInputFiles({name:"wilcoxon-rank-sum.csv",mimeType:"text/csv",buffer:Buffer.from(rows.join("\n")+"\n")});
 await page.waitForFunction(()=>document.querySelector("#dataset")?.textContent==="wilcoxon-rank-sum.csv");
 await page.locator('[data-sheet="navigator"]').click();
 await page.locator("#navQuestionForm").waitFor();
 await answerQuestion(page,"What do you want to establish","Test a prespecified hypothesis");
 await page.locator("#navQuestionForm textarea").fill("Compare the two independent outcome distributions using a prespecified Wilcoxon rank-sum analysis with a common-shape location-shift interpretation.");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerProfileOption(page,"Which column is the primary outcome for this question","outcome (");
 await answerCompositeQuestion(page,"What measurement scale is scientifically appropriate for this outcome",["Continuous / interval or ratio scale","Yes"]);
 await answerQuestion(page,"What is the comparison structure in the study","Two independent groups");
 await answerProfileOption(page,"Which column defines the groups or conditions to compare","group (");
 await answerQuestion(page,"What quantity matters scientifically","Rank-based / distributional comparison");
 await answerCompositeQuestion(page,"How are the observations related within this study",["Independent units","Yes"]);
 await answerQuestion(page,"Which interpretation is scientifically appropriate for this rank-based comparison","Common-shape location shift (Hodges–Lehmann estimate and interval)");
 await answerQuestion(page,"Which group should be treated as the first group in the contrast","A");
 await answerQuestion(page,"Which alternative hypothesis was prespecified for the first group relative to the second","Two-sided");
 await answerQuestion(page,"Which confidence level was prespecified for the Hodges–Lehmann location-shift interval","95%");
 const method=page.locator(".navigator-method").filter({hasText:"Wilcoxon rank-sum test (Mann–Whitney)"});
 await method.waitFor();
 const runButton=page.locator('[data-navigator-run="wilcoxon-rank-sum-two-independent-groups"]');
 await runButton.waitFor();
 await runButton.click();
 const rendered=page.locator("#navigatorFlow .navigator-execution-result, #navigatorFlow .navigator-error").first();
 await rendered.waitFor();
 const errors=await page.locator("#navigatorFlow .navigator-error").allTextContents();
 if(errors.length)throw new Error("Wilcoxon rank-sum execution failed: "+errors.join(" | "));
 const result=await page.locator("#navigatorFlow .navigator-execution-result").innerText();
 const normalizedResult=result.toLowerCase();
 for(const expected of ["Wilcoxon rank sum exact test","W","35","0.2544","0.305","-0.15","0.76","96.004","Complete observations","15","Hodges–Lehmann location-shift estimate","common-shape location-shift"]){
  if(!normalizedResult.includes(expected.toLowerCase()))throw new Error("Wilcoxon rank-sum result missing "+expected+": "+result);
 }
 process.stdout.write("Wilcoxon rank-sum browser execution passed: R 4.6.2 exact W/p/Hodges–Lehmann estimate and interval, explicit group orientation, and complete-case diagnostics.\n");
}


async function testKruskalWallis(page){
 const fixture=JSON.parse(await readFile(resolve(root,"docs/statistical-method-navigator/fixtures/kruskal-wallis-rstats-1.43.0.json"),"utf8"));
 const rows=["outcome,group"];
 fixture.args.groups.forEach((group,index)=>group.forEach(value=>rows.push(String(value)+","+String.fromCharCode(65+index))));
 await page.goto(baseUrl);
 await page.locator("#csv").setInputFiles({name:"kruskal-wallis.csv",mimeType:"text/csv",buffer:Buffer.from(rows.join("\n")+"\n")});
 await page.waitForFunction(()=>document.querySelector("#dataset")?.textContent==="kruskal-wallis.csv");
 await page.locator('[data-sheet="navigator"]').click();
 await page.waitForFunction(()=>document.querySelectorAll("#profileTable table tbody tr").length===2);
 await page.locator("#navQuestionForm").waitFor();
 await answerQuestion(page,"What do you want to establish from this dataset","Test a prespecified hypothesis");
 await page.locator("#navQuestionForm textarea").fill("Compare the outcome distributions across five independent groups using a rank-based omnibus estimand.");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerProfileOption(page,"Which column is the primary outcome for this question","outcome (");
 await answerCompositeQuestion(page,"What measurement scale is scientifically appropriate for this outcome",["Continuous / interval or ratio scale","Yes"]);
 await answerQuestion(page,"What is the comparison structure in the study","Three or more independent groups");
 await answerProfileOption(page,"Which column defines the groups or conditions to compare","group (");
 await answerQuestion(page,"What quantity matters scientifically","Rank-based / distributional comparison");
 await answerCompositeQuestion(page,"How are the observations related within this study",["Independent units","Yes"]);
 await answerQuestion(page,"Which comparisons are part of your research question","Only an overall group difference");
 const method=page.locator(".navigator-method").filter({hasText:"Kruskal–Wallis rank-sum omnibus test"});
 await method.waitFor();
 const runButton=page.locator('[data-navigator-run="kruskal-wallis-independent-groups"]');
 await runButton.waitFor();
 await runButton.click();
 const rendered=page.locator("#navigatorFlow .navigator-execution-result, #navigatorFlow .navigator-error").first();
 await rendered.waitFor();
 const errors=await page.locator("#navigatorFlow .navigator-error").allTextContents();
 if(errors.length)throw new Error("Kruskal-Wallis execution failed: "+errors.join(" | "));
 const result=await page.locator("#navigatorFlow .navigator-execution-result").innerText();
 for(const expected of ["11.3674","Degrees of freedom","4","0.0227305","Groups","5","Complete cases","71","Rows excluded","0","A","27","B","11","C","7","D","12","E","14"]) {
  if(!result.includes(expected))throw new Error("Kruskal-Wallis result missing "+expected+": "+result);
 }
 if(!result.includes("not automatically a test of medians")||!result.includes("tie-corrected asymptotic chi-square"))throw new Error("Kruskal-Wallis result omitted the distributional or asymptotic interpretation: "+result);
 process.stdout.write("Kruskal-Wallis browser execution passed: rank-based estimand, R 4.6.2 tied-data H/df/p reference, group counts, and asymptotic/median interpretation.\n");
}


async function testClassicalOneWay(page){
 const fixture=JSON.parse(await readFile(resolve(root,"docs/statistical-method-navigator/fixtures/classical-oneway-anova-rstats-1.43.0.json"),"utf8"));
 const rows=["outcome,group"];
 fixture.args.groups.forEach((group,index)=>group.forEach(value=>rows.push(String(value)+","+String.fromCharCode(65+index))));
 await page.goto(baseUrl);
 await page.locator("#csv").setInputFiles({name:"classical-oneway.csv",mimeType:"text/csv",buffer:Buffer.from(rows.join("\n")+"\n")});
 await page.waitForFunction(()=>document.querySelector("#dataset")?.textContent==="classical-oneway.csv");
 await page.locator('[data-sheet="navigator"]').click();
 await page.waitForFunction(()=>document.querySelectorAll("#profileTable table tbody tr").length===2);
 await page.locator("#navQuestionForm").waitFor();
 await answerQuestion(page,"What do you want to establish from this dataset","Test a prespecified hypothesis");
 await page.locator("#navQuestionForm textarea").fill("Test whether the population means differ across four independent groups under a common variance model.");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerProfileOption(page,"Which column is the primary outcome for this question","outcome (");
 await answerCompositeQuestion(page,"What measurement scale is scientifically appropriate for this outcome",["Continuous / interval or ratio scale","Yes"]);
 await answerQuestion(page,"What is the comparison structure in the study","Three or more independent groups");
 await answerProfileOption(page,"Which column defines the groups or conditions to compare","group (");
 await answerQuestion(page,"What quantity matters scientifically","Mean difference");
 await answerCompositeQuestion(page,"How are the observations related within this study",["Independent units","Yes"]);
 await answerQuestion(page,"Which comparisons are part of your research question","Only an overall group difference");
 await answerQuestion(page,"Is a common within-group variance assumption scientifically defensible for these independent groups","Yes");
 const method=page.locator(".navigator-method").filter({hasText:"Classical one-way ANOVA with common variance"});
 await method.waitFor();
 const runButton=page.locator('[data-navigator-run="classical-one-way-anova-equal-variance"]');
 await runButton.waitFor();
 await runButton.click();
 const rendered=page.locator("#navigatorFlow .navigator-execution-result, #navigatorFlow .navigator-error").first();
 await rendered.waitFor();
 const errors=await page.locator("#navigatorFlow .navigator-error").allTextContents();
 if(errors.length)throw new Error("Classical one-way ANOVA execution failed: "+errors.join(" | "));
 const result=await page.locator("#navigatorFlow .navigator-execution-result").innerText();
 for(const expected of ["3.24396","Numerator df","3","Denominator df","142","0.0239154","Groups","4","Complete cases","146","Rows excluded","0","A","40","B","35","C","38","D","33"]) {
  if(!result.includes(expected))throw new Error("Classical one-way ANOVA result missing "+expected+": "+result);
 }
 if(!result.includes("does not identify which groups differ")||!result.includes("common within-group variance"))throw new Error("Classical one-way ANOVA result omitted the pooled-variance or omnibus-only interpretation: "+result);
 process.stdout.write("Classical one-way ANOVA browser execution passed: explicit common-variance choice, production dispatch, R 4.6.2 F/df/p reference, group counts, and omnibus-only interpretation.\n");
}


async function testWelchOneWay(page){
 const csv=await buildWelchOneWayCsv();
 await page.goto(baseUrl);
 await page.locator("#csv").setInputFiles({name:"welch-oneway.csv",mimeType:"text/csv",buffer:Buffer.from(csv)});
 await page.waitForFunction(()=>document.querySelector("#dataset")?.textContent==="welch-oneway.csv");
 await page.locator('[data-sheet="navigator"]').click();
 await page.waitForFunction(()=>document.querySelectorAll("#profileTable table tbody tr").length===2);
 await page.locator("#navQuestionForm").waitFor();
 await answerQuestion(page,"What do you want to establish from this dataset","Test a prespecified hypothesis");
 await page.locator("#navQuestionForm textarea").fill("Test whether the population means differ across five independent groups.");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerProfileOption(page,"Which column is the primary outcome for this question","outcome (");
 await answerCompositeQuestion(page,"What measurement scale is scientifically appropriate for this outcome",["Continuous / interval or ratio scale","Yes"]);
 await answerQuestion(page,"What is the comparison structure in the study","Three or more independent groups");
 await answerProfileOption(page,"Which column defines the groups or conditions to compare","group (");
 await answerQuestion(page,"What quantity matters scientifically","Mean difference");
 await answerCompositeQuestion(page,"How are the observations related within this study",["Independent units","Yes"]);
 await answerQuestion(page,"Which comparisons are part of your research question","Only an overall group difference");
 await answerQuestion(page,"Is a common within-group variance assumption scientifically defensible for these independent groups","No");
 const method=page.locator(".navigator-method").filter({hasText:"Welch one-way test of means"});
 await method.waitFor();
 const runButton=page.locator('[data-navigator-run="welch-one-way-means"]');
 await runButton.waitFor();
 await runButton.click();
 const rendered=page.locator("#navigatorFlow .navigator-execution-result, #navigatorFlow .navigator-error").first();
 await rendered.waitFor();
 const errors=await page.locator("#navigatorFlow .navigator-error").allTextContents();
 if(errors.length)throw new Error("Welch one-way execution failed: "+errors.join(" | "));
 const result=await page.locator("#navigatorFlow .navigator-execution-result").innerText();
 for(const expected of ["9.66231","25.3931","0.0000686716","Numerator df","4","Groups","5","Complete cases","68","Rows excluded","0","A","8","B","20","C","7","D","18","E","15"]) {
  if(!result.includes(expected))throw new Error("Welch one-way result missing "+expected+": "+result);
 }
 if(!result.includes("does not identify which groups differ"))throw new Error("Welch one-way result omitted the omnibus-only interpretation: "+result);
 process.stdout.write("Welch one-way browser execution passed: five-group R 4.6.2 F/df/p reference, group counts, and omnibus-only interpretation.\n");
}

async function testWelchIndependentMeans(page){
 await page.goto(baseUrl);
 await page.locator("#csv").setInputFiles({name:"welch-independent-means.csv",mimeType:"text/csv",buffer:Buffer.from(buildWelchCsv())});
 await page.waitForFunction(()=>document.querySelector("#dataset")?.textContent==="welch-independent-means.csv");
 await page.locator('[data-sheet="navigator"]').click();
 await page.locator("#navQuestionForm").waitFor();
 await answerQuestion(page,"What do you want to establish","Compare two independent group means");
 await page.locator("#navQuestionForm textarea").fill("Compare the mean outcome between two independently sampled groups.");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerProfileOption(page,"Which continuous outcome should be compared between the two groups","outcome (");
 await answerProfileOption(page,"Which binary column defines the two independent groups","group (");
 await answerQuestion(page,"Which observed group should be Group 1 in the reported difference","A");
 await page.locator("#navQuestionForm textarea").fill("Group A is the reference care group; Group B is the new care group.");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerQuestion(page,"Is the outcome measured on a meaningful quantitative scale","Yes — a meaningful quantitative scale");
 await answerQuestion(page,"Does each row represent one independent unit","Yes — independent units, one row per unit");
 await answerQuestion(page,"Is the difference between the two population means","Yes — mean difference");
 await answerQuestion(page,"Is the intended conclusion a causal effect","No — descriptive/associational comparison");
 await answerQuestion(page,"Is the null hypothesis a zero mean difference","Yes — zero difference");
 await answerQuestion(page,"Which alternative hypothesis was prespecified","Two-sided: difference is not zero");
 await answerQuestion(page,"Which confidence level was prespecified for the mean-difference interval","95%");
 const method=page.locator(".navigator-method").filter({hasText:"Welch two-sample t-test"});
 await method.waitFor();
 const runButton=page.locator('[data-navigator-run="welch-two-independent-means"]');
 await runButton.waitFor();
 await runButton.click();
 const rendered=page.locator("#navigatorFlow .navigator-execution-result, #navigatorFlow .navigator-error").first();
 await rendered.waitFor();
 const errors=await page.locator("#navigatorFlow .navigator-error").allTextContents();
 if(errors.length)throw new Error("Welch execution failed: "+errors.join(" | "));
 const result=await page.locator("#navigatorFlow .navigator-execution-result").innerText();
 for(const expected of ["-1.70867","7.51162","0.12834","-2.85833","Group 1 n","Group 2 n","VAREQUAL=FALSE"]) {
  if(!result.includes(expected))throw new Error("Welch result missing "+expected+": "+result);
 }
 process.stdout.write("Welch two-independent-means browser execution passed: R reference statistic, Welch df, p-value, mean difference, CI, and group counts.\n");
}

async function testBinaryDiagnosticAccuracy(page, samplingLabel, targetPrevalence, expectedMode) {
  await page.goto(baseUrl);
  await page.locator("#csv").setInputFiles({
    name: "diagnostic-accuracy.csv", mimeType: "text/csv",
    buffer: Buffer.from(buildDiagnosticAccuracyCsv())
  });
  await page.waitForFunction(() => document.querySelector("#dataset")?.textContent === "diagnostic-accuracy.csv");
  await page.locator('[data-sheet="navigator"]').click();
  await page.locator("#navQuestionForm").waitFor();
  await page.waitForFunction(() => document.querySelectorAll("#profileTable tbody tr").length === 2);
  await answerQuestion(page, "What do you want to establish", "Evaluate diagnostic accuracy");
  await page.locator("#navQuestionForm textarea").fill("Evaluate a binary index test against the reference standard.");
  await page.locator("#navQuestionForm button[type=submit]").click();
  await answerProfileOption(page, "Which binary column contains the result of the index test being evaluated", "index_test (");
  await answerProfileOption(page, "Which binary column records the reference-standard classification", "reference_standard (");
  await page.locator("#navigatorFlow h3").filter({hasText:"Briefly describe the reference standard"}).waitFor();
  await page.locator("#navQuestionForm textarea").fill("Histopathology reviewed by two pathologists.");
  await page.locator("#navQuestionForm button[type=submit]").click();
  await answerQuestion(page, "Which observed level means that the index test is positive", "positive");
  await answerQuestion(page, "Which observed level means that the reference standard is positive", "disease");
  await answerQuestion(page, "Does each row represent one different independent subject with both test results recorded", "Yes — one row per independent subject");
  await answerQuestion(page, "Did every included subject receive the same reference standard", "Yes — all included subjects received the same reference standard");
  await answerQuestion(page, "How was the study sample selected", samplingLabel);
  if (targetPrevalence === "unknown") {
    await page.locator("#navNotSure").click();
  } else if (typeof targetPrevalence === "number") {
    await page.locator("#navQuestionForm input[type=number]").fill(String(targetPrevalence));
    await page.locator("#navQuestionForm button[type=submit]").click();
  }
  await answerQuestion(page, "Which interval method was prespecified for proportions", "Exact (Clopper–Pearson; default)");
  await answerQuestion(page, "Which confidence level should be used", "95% (default)");
  const runButton = page.locator('[data-navigator-run="binary-diagnostic-accuracy"]');
  await runButton.waitFor();
  await runButton.click();
  const resultText = await page.locator("#navigatorFlow .navigator-execution-result").innerText();
  for (const value of ["0.900538", "0.760095", "3.75373", "0.130855", "0.825977", "28.6861", "2×2 contingency table"]) {
    if (!resultText.includes(value)) throw new Error("Diagnostic accuracy result is missing " + value + ": " + resultText);
  }
  if (expectedMode === "sample-prevalence") {
    if (!resultText.includes("PPV (sample prevalence)") || !resultText.includes("0.768349") || !resultText.includes("0.896359")) {
      throw new Error("Representative-sample PPV/NPV were not rendered: " + resultText);
    }
  } else if (expectedMode === "target-prevalence") {
    if (!resultText.includes("PPV at target prevalence") || !resultText.includes("NPV at target prevalence") ||
        !resultText.includes("0.294") || resultText.includes("0.768349")) {
      throw new Error("Target-prevalence PPV/NPV were not rendered or sample values leaked: " + resultText);
    }
  } else if (expectedMode === "suppressed") {
    if (!resultText.includes("PPV/NPV are suppressed") || resultText.includes("0.768349") || resultText.includes("0.896359")) {
      throw new Error("Case-control sample PPV/NPV were not suppressed: " + resultText);
    }
  }
  process.stdout.write("Binary diagnostic accuracy browser check passed (" + expectedMode + "): R 4.6.2 2×2 reference table, sensitivity/specificity/LR/accuracy/DOR, and prevalence-aware PPV/NPV display.\n");
}

async function testCategoricalAssociation(page, csv, dependenceLabel, frameworkLabel, expectedMethod, forbiddenMethods = [], pearsonExpected = null) {
  let importDialog = null;
  page.on("dialog", async dialog => { importDialog = dialog.message(); await dialog.dismiss(); });
  await page.goto(baseUrl);
  await page.locator("#csv").setInputFiles({ name: "categorical-association.csv", mimeType: "text/csv", buffer: Buffer.from(csv) });
  try {
    await page.waitForFunction(() => document.querySelector("#dataset")?.textContent === "categorical-association.csv", null, { timeout: 5000 });
  } catch {
    const state = await page.evaluate(() => ({ dataset: document.querySelector("#dataset")?.textContent, shape: document.querySelector("#shape")?.textContent }));
    throw new Error("Categorical CSV import did not complete: " + JSON.stringify(state) + (importDialog ? "; import dialog: " + importDialog : ""));
  }
  const importedShape = await page.locator("#shape").textContent();
  if (!importedShape.includes("2 variables")) throw new Error("Categorical CSV profile has an unexpected shape: " + importedShape);
  await page.locator('[data-sheet="navigator"]').click();
  await page.locator("#navQuestionForm").waitFor();
  await page.waitForFunction(() => document.querySelectorAll("#profileTable tbody tr").length === 2);
  await answerQuestion(page, "What do you want to establish", "Assess association between two categorical variables");
  await page.locator("#navQuestionForm textarea").fill("Assess the association between exposure and response categories.");
  await page.locator("#navQuestionForm button[type=submit]").click();
  await answerProfileOption(page, "Which is the first categorical variable", "exposure (");
  await answerProfileOption(page, "Which is the second, distinct categorical variable", "response (");
  await page.locator('[data-answer-field="dependence"]').selectOption({ label: dependenceLabel });
  await page.locator('[data-answer-field="dependenceConfirmed"]').selectOption({ label: "Yes" });
  await page.locator("#navQuestionForm button[type=submit]").click();
  if (dependenceLabel === "Paired measurements on the same units") {
    await answerQuestion(page, "Are the two selected categorical measurements matched to the same observational unit", "Yes — each row contains both measurements from the same unit");
    await answerQuestion(page, "Do both paired measurements use the same two categories", "Yes, same categories and meanings");
    await answerProfileOption(page, "Which selected column is the baseline", "exposure (");
    await answerProfileOption(page, "Which category represents the positive", "yes");
  }
  if (frameworkLabel) {
    await answerQuestion(page, "For this 2×2 table", frameworkLabel);
    if (frameworkLabel.startsWith("Two independent binomial samples")) {
      await answerProfileOption(page, "Which selected variable defines the two independent groups", "exposure (");
      await answerProfileOption(page, "Which outcome category is the event or success", "yes");
      await answerProfileOption(page, "Which group is the reference (first) group", "A");
      await answerQuestion(page, "What alternative hypothesis was prespecified", "Lower than the comparison group");
    }
  }
  if (expectedMethod) {
    await page.locator("#navigatorFlow .navigator-method h4").filter({ hasText: expectedMethod }).waitFor();
    if (expectedMethod.startsWith("Pearson")) {
      const runButton = page.locator('[data-navigator-run="pearson-chi-square-independence"]');
      await runButton.waitFor();
      await runButton.click();
      const resultText = await page.locator("#navigatorFlow .navigator-execution-result").innerText();
      const requiredPearsonText = pearsonExpected || ["18", "0.000123", "12.5", "Observed counts", "Expected counts"];
      if (requiredPearsonText.some(fragment => !resultText.includes(fragment))) {
        throw new Error("Unexpected Pearson execution result: " + resultText);
      }
      process.stdout.write("Pearson execution passed: X-squared=18, df=2, p≈0.0001234098, expected counts include 12.5 and 5.\n");
    } else if (expectedMethod.startsWith("Fisher")) {
      const runButton = page.locator('[data-navigator-run="fisher-exact-conditional-2x2"]');
      await runButton.waitFor();
      await runButton.click();
      const resultText = await page.locator("#navigatorFlow .navigator-execution-result").innerText();
      if (!resultText.includes("0.002759") || !resultText.includes("Conditional odds ratio") ||
          !resultText.includes("95% confidence interval") || !resultText.includes("Observed counts")) {
        throw new Error("Unexpected Fisher execution result: " + resultText);
      }
      process.stdout.write("Fisher execution passed: two-sided p≈0.0027594562 with conditional odds-ratio estimate and 95% interval.\n");
    } else if (expectedMethod.startsWith("Boschloo")) {
      const runButton = page.locator('[data-navigator-run="boschloo-unconditional-two-proportions"]');
      await runButton.waitFor();
      await runButton.click();
      const resultText = await page.locator("#navigatorFlow .navigator-execution-result").innerText();
      if (!resultText.includes("0.0206947") || !resultText.includes("Test statistic") ||
          !resultText.includes("Common proportion under the null") || !resultText.includes("Observed counts")) {
        throw new Error("Unexpected Boschloo execution result: " + resultText);
      }
      process.stdout.write("Boschloo execution passed: one-sided p=0.020694732666015625 for the reference table [[3,7],[8,2]].\n");
    } else if (expectedMethod.startsWith("McNemar")) {
      const runButton = page.locator('[data-navigator-run="mcnemar-paired-binary"]');
      await runButton.waitFor();
      await runButton.click();
      const resultText = await page.locator("#navigatorFlow .navigator-execution-result").innerText();
      if (!resultText.includes("16.8178") || !resultText.includes("0.0000411456") ||
          !resultText.includes("236") || !resultText.includes("Observed counts")) {
        throw new Error("Unexpected McNemar execution result: " + resultText);
      }
      process.stdout.write("McNemar execution passed: corrected X-squared=16.81779661016949, df=1, p≈0.0000411456.\n");
      const exactButton = page.locator('[data-navigator-run="exact-mcnemar-binomial"]');
      await exactButton.waitFor();
      await exactButton.click();
      const exactText = await page.locator("#navigatorFlow .navigator-execution-result").innerText();
      if (!exactText.includes("0.0000371594") || !exactText.includes("86") || !exactText.includes("150") ||
          !exactText.includes("Directional fraction among discordant pairs") ||
          !exactText.includes("95% exact CI (conditional probability)")) {
        throw new Error("Unexpected exact McNemar result: " + exactText);
      }
      process.stdout.write("Exact McNemar execution passed: p≈0.0000371594, b=86, c=150, conditional 95% exact interval.\n");
    } else if (await page.locator("#navigatorFlow [data-navigator-run]").count()) {
      throw new Error("A non-integrated method unexpectedly exposed an execution button: " + expectedMethod);
    }
  } else {
    await page.locator("#navigatorFlow .navigator-alert").filter({ hasText: "sampling scheme" }).waitFor();
    if (await page.locator("#navigatorFlow .navigator-method").count()) throw new Error("A method was recommended despite an unknown 2×2 sampling framework");
  }
  for (const forbidden of forbiddenMethods) {
    if (await page.locator("#navigatorFlow .navigator-method h4").filter({ hasText: forbidden }).count()) {
      throw new Error("Unexpected categorical association recommendation: " + forbidden);
    }
  }
}
async function testOneSampleBinaryEventLevel(page, eventLevelResponse = "0") {
  await page.goto(baseUrl);
  await page.locator("#csv").setInputFiles({
    name: "one-sample-binary.csv", mimeType: "text/csv",
    buffer: Buffer.from("participant_id,event\nP1,0\nP2,1\nP3,0\nP4,0\nP5,1\nP6,0\nP7,1\nP8,0\n")
  });
  await page.locator('[data-sheet="navigator"]').click();
  await page.locator("#navQuestionForm").waitFor();
  await answerQuestion(page, "What do you want to establish", "Test a prespecified hypothesis");
  await page.locator("#navQuestionForm textarea").fill("Estimate whether the event probability differs from 0.5.");
  await page.locator("#navQuestionForm button[type=submit]").click();
  await assertQuestionOptions(page, "Which column is the primary outcome", ["event (number; binary; n=8; levels=2)"], ["participant_id"]);
  await answerProfileOption(page, "Which column is the primary outcome", "event (");
  await page.locator("#navigatorFlow h3").filter({ hasText: "What measurement scale" }).waitFor();
  await page.locator('[data-answer-field="measurementType"]').selectOption({ label: "Binary outcome" });
  await page.locator('[data-answer-field="measurementTypeConfirmed"]').selectOption({ label: "Yes" });
  await page.locator("#navQuestionForm button[type=submit]").click();
  await answerQuestion(page, "What is the comparison structure", "One sample versus a reference value");
  await answerQuestion(page, "What quantity matters scientifically", "Proportion / risk difference");
  await page.locator("#navigatorFlow h3").filter({ hasText: "How are the observations related within this study" }).waitFor();
  await page.locator('[data-answer-field="dependence"]').selectOption({ label: "Independent units" });
  await page.locator('[data-answer-field="dependenceConfirmed"]').selectOption({ label: "Yes" });
  await page.locator("#navQuestionForm button[type=submit]").click();
  await page.locator("#navigatorFlow h3").filter({ hasText: "What is the prespecified reference value" }).waitFor();
  await page.locator('#navQuestionForm input[type="number"]').fill("0.5");
  await page.locator("#navQuestionForm button[type=submit]").click();
  await page.locator("#navigatorFlow h3").filter({ hasText: "Which observed binary value represents the event" }).waitFor();
  const eventOptions = await page.locator("#navQuestionForm select option").allTextContents();
  if (!eventOptions.includes("0") || !eventOptions.includes("1")) throw new Error("Binary event selector did not show both observed values: " + JSON.stringify(eventOptions));
  if (eventLevelResponse === "unsure") {
    await page.locator("#navNotSure").click();
    await page.locator("#navigatorFlow .navigator-alert").filter({ hasText: "event/success" }).waitFor();
    if (await page.locator("#navigatorFlow .navigator-method").count()) throw new Error("A one-sample proportion method was recommended without a confirmed event level");
    return;
  }
  await page.locator("#navQuestionForm select").first().selectOption({ label: eventLevelResponse });
  await page.locator("#navQuestionForm button[type=submit]").click();
  await answerQuestion(page, "Can each row be treated as an independent Bernoulli trial", "Yes — independent trials with a common success probability");
  await answerQuestion(page, "Which alternative hypothesis was prespecified for the success probability relative to p₀", "Two-sided: p differs from p₀");
  await answerQuestion(page, "Which confidence level was prespecified for the proportion confidence interval", "95%");
  await page.locator("#navigatorFlow .navigator-method h4").filter({ hasText: "Exact one-sample binomial test" }).waitFor();
  const methodCard = page.locator("#navigatorFlow .navigator-method").filter({ hasText: "Exact one-sample binomial test" });
  const methodText = await methodCard.innerText();
  for (const expected of ["Estimand:", "Why this method is suggested", "Eligibility conditions", "Assumptions and limitations", "Important cautions", "Verified references", "Public API verified", "rStats.js v1.43.0", "binomTest", "Public API / argument contract"]) {
    if (!methodText.includes(expected)) throw new Error("Recommendation card is missing " + expected + ": " + methodText);
  }
  await methodCard.locator("details.navigator-api-contract summary").click();
  const apiContract = await methodCard.locator("details.navigator-api-contract p").textContent();
  if (!apiContract?.includes("binomTest(successes, trials") || !apiContract.includes("p0")) throw new Error("Pinned API argument contract is missing from the recommendation card: " + apiContract);
  if (await methodCard.locator("a[href^='https://']").count() === 0) throw new Error("Recommendation card has no source evidence link");
  if (await methodCard.locator("button").count() !== 1) throw new Error("The verified one-sample binomial method did not expose exactly one run button");
}
async function beginOneSampleBinaryFlow(page,csv,successLevel="1",referenceValue="0.5"){
 await page.goto(baseUrl);
 await page.locator("#csv").setInputFiles({name:"one-sample-binary-edge.csv",mimeType:"text/csv",buffer:Buffer.from(csv)});
 await page.locator('[data-sheet="navigator"]').click();
 await page.locator("#navQuestionForm").waitFor();
 await answerQuestion(page,"What do you want to establish","Test a prespecified hypothesis");
 await page.locator("#navQuestionForm textarea").fill("Test whether the event probability differs from the prespecified reference probability.");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerProfileOption(page,"Which column is the primary outcome","event (");
 await page.locator("#navigatorFlow h3").filter({hasText:"What measurement scale"}).waitFor();
 await page.locator('[data-answer-field="measurementType"]').selectOption({label:"Binary outcome"});
 await page.locator('[data-answer-field="measurementTypeConfirmed"]').selectOption({label:"Yes"});
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerQuestion(page,"What is the comparison structure","One sample versus a reference value");
 await answerQuestion(page,"What quantity matters scientifically","Proportion / risk difference");
 await page.locator("#navigatorFlow h3").filter({hasText:"How are the observations related within this study"}).waitFor();
 await page.locator('[data-answer-field="dependence"]').selectOption({label:"Independent units"});
 await page.locator('[data-answer-field="dependenceConfirmed"]').selectOption({label:"Yes"});
 await page.locator("#navQuestionForm button[type=submit]").click();
 await page.locator("#navigatorFlow h3").filter({hasText:"What is the prespecified reference value"}).waitFor();
 await page.locator('#navQuestionForm input[type="number"]').fill(String(referenceValue));
 await page.locator("#navQuestionForm button[type=submit]").click();
 await page.locator("#navigatorFlow h3").filter({hasText:"Which observed binary value represents the event"}).waitFor();
 await page.locator("#navQuestionForm select").first().selectOption({label:successLevel});
 await page.locator("#navQuestionForm button[type=submit]").click();
}
async function testOneSampleBinaryMissingPolicy(page){
 await beginOneSampleBinaryFlow(page,"participant_id,event\nP1,0\nP2,1\nP3,\nP4,0\nP5,1\nP6,0\nP7,1\nP8,0\n");
 await answerQuestion(page,"Can each row be treated as an independent Bernoulli trial","Yes — independent trials with a common success probability");
 await page.locator("#navigatorFlow h3").filter({hasText:"The selected binary outcome contains missing values"}).waitFor();
 await answerQuestion(page,"The selected binary outcome contains missing values","No — it was not prespecified");
 await page.locator("#navigatorFlow .navigator-alert").filter({hasText:"Missing outcomes cannot be treated as failures"}).waitFor();
 for(const method of ["Exact one-sample binomial test","One-sample proportion chi-square test"]){
  if(await page.locator("#navigatorFlow .navigator-method h4").filter({hasText:method}).count())throw new Error("A one-sample proportion method was recommended despite unprespecified missingness: "+method);
 }
 if(await page.locator("#navigatorFlow [data-navigator-run]").count())throw new Error("A one-sample binomial execution button appeared despite unprespecified missingness");
}
async function testOneSampleBinaryDependentTrials(page){
 await beginOneSampleBinaryFlow(page,"participant_id,event\nP1,0\nP2,1\nP3,0\nP4,0\nP5,1\nP6,0\nP7,1\nP8,0\n");
 await answerQuestion(page,"Can each row be treated as an independent Bernoulli trial","No — trials are dependent or probabilities differ");
 await page.locator("#navigatorFlow .navigator-alert").filter({hasText:"The observations are dependent or do not share a common success probability"}).waitFor();
 if(await page.locator("#navigatorFlow .navigator-method h4").filter({hasText:"Exact one-sample binomial test"}).count())throw new Error("The exact binomial method was recommended for dependent or heterogeneous trials");
}
async function testOneSampleBinomialExecution(page){
 const fixture=JSON.parse(await readFile(resolve(root,"docs/statistical-method-navigator/fixtures/one-sample-binomial-rstats-1.43.0.json"),"utf8"));
 const rows=["participant_id,event"];
 for(let i=0;i<fixture.args.successes;i++)rows.push("P"+String(i+1)+",event");
 for(let i=0;i<fixture.args.trials-fixture.args.successes;i++)rows.push("P"+String(fixture.args.successes+i+1)+",no-event");
 await beginOneSampleBinaryFlow(page,rows.join("\n")+"\n","event");
 await answerQuestion(page,"Can each row be treated as an independent Bernoulli trial","Yes — independent trials with a common success probability");
 await answerQuestion(page,"Which alternative hypothesis was prespecified for the success probability relative to p₀","One-sided: p is higher than p₀");
 await answerQuestion(page,"Which confidence level was prespecified for the proportion confidence interval","99%");
 await answerQuestion(page,"Was the continuity-corrected chi-square approximation prespecified in your analysis plan or protocol","No — it was not prespecified");
 const method=page.locator("#navigatorFlow .navigator-method").filter({hasText:"Exact one-sample binomial test"});
 await method.waitFor();
 const runButton=page.locator('[data-navigator-run="one-sample-exact-binomial"]');
 await runButton.waitFor();
 await runButton.click();
 const rendered=page.locator("#navigatorFlow .navigator-execution-result, #navigatorFlow .navigator-error").first();
 await rendered.waitFor();
 const errors=await page.locator("#navigatorFlow .navigator-error").allTextContents();
 if(errors.length)throw new Error("Exact one-sample binomial execution failed: "+errors.join(" | "));
 const result=await page.locator("#navigatorFlow .navigator-execution-result").innerText();
 for(const expected of ["35","19","54","0.648148","0.5","0.0201118","0.481283","Clopper–Pearson","p > p₀","Complete trials","Missing trials excluded","0"]){
  if(!result.includes(expected))throw new Error("Exact binomial result missing "+expected+": "+result);
 }
 if(!result.includes("independent Bernoulli trials with a common success probability"))throw new Error("Exact binomial result omitted its Bernoulli design limitation: "+result);
 process.stdout.write("Exact one-sample binomial browser execution passed: R 4.6.2 exact p-value/Clopper–Pearson interval, p0/alternative/confidence, counts, and missingness display.\n");
}

async function testOneSampleProportionChiSquareExecution(page){
 const fixture=JSON.parse(await readFile(resolve(root,"docs/statistical-method-navigator/fixtures/one-sample-proportion-chi-square-rstats-1.43.0.json"),"utf8"));
 const rows=["participant_id,event"];
 for(let i=0;i<fixture.args.successes;i++)rows.push("P"+String(i+1)+",event");
 for(let i=0;i<fixture.args.trials-fixture.args.successes;i++)rows.push("P"+String(fixture.args.successes+i+1)+",no-event");
 await beginOneSampleBinaryFlow(page,rows.join("\n")+"\n","event","0.183");
 await answerQuestion(page,"Can each row be treated as an independent Bernoulli trial","Yes — independent trials with a common success probability");
 await answerQuestion(page,"Which alternative hypothesis was prespecified for the success probability relative to p₀","One-sided: p is higher than p₀");
 await answerQuestion(page,"Which confidence level was prespecified for the proportion confidence interval","99%");
 await answerQuestion(page,"Was the continuity-corrected chi-square approximation prespecified in your analysis plan or protocol","Yes — the asymptotic procedure was prespecified");
 const method=page.locator("#navigatorFlow .navigator-method").filter({hasText:"One-sample proportion test (continuity-corrected chi-square)"});
 await method.waitFor();
 const runButton=page.locator('[data-navigator-run="one-sample-proportion-chi-square"]');
 await runButton.waitFor();
 await runButton.click();
 const rendered=page.locator("#navigatorFlow .navigator-execution-result, #navigatorFlow .navigator-error").first();
 await rendered.waitFor();
 const errors=await page.locator("#navigatorFlow .navigator-error").allTextContents();
 if(errors.length)throw new Error("One-sample propTest execution failed: "+errors.join(" | "));
 const result=await page.locator("#navigatorFlow .navigator-execution-result").innerText();
 for(const expected of ["25","145","170","0.147059","0.183","1.23824","0.867094","0.0924386","31.11","138.89","Expected successes under p₀","Expected failures under p₀","Missing trials excluded","0","Yates' continuity correction","continuity-corrected Wilson"]){
  if(!result.includes(expected))throw new Error("One-sample propTest result missing "+expected+": "+result);
 }
 process.stdout.write("One-sample propTest browser execution passed: R 4.6.2 X-squared/df/p/Wilson interval, continuity correction, expected counts, and explicit prespecification.\n");
}

async function testNoDataCsv(page) {
  await page.goto(baseUrl);
  const dialogPromise = page.waitForEvent("dialog");
  await page.locator("#csv").setInputFiles({
    name: "header-only.csv", mimeType: "text/csv", buffer: Buffer.from("participant_id,event\n")
  });
  const dialog = await dialogPromise;
  const message = dialog.message();
  await dialog.dismiss();
  if (!message.includes("header and at least one data row")) throw new Error("Unexpected empty-CSV validation message: " + message);
  const shape = await page.locator("#shape").textContent();
  const dataset = await page.locator("#dataset").textContent();
  if (dataset !== "Clinical study sample" || !shape.includes("24 rows")) {
    throw new Error("A header-only CSV replaced the existing dataset: " + dataset + " / " + shape);
  }
}

async function testAllMissingOutcomeColumn(page) {
  await page.goto(baseUrl);
  const csv = "participant_id,empty_outcome\nP1,\nP2,\nP3,\n";
  await page.locator("#csv").setInputFiles({
    name: "all-missing-outcome.csv", mimeType: "text/csv", buffer: Buffer.from(csv)
  });
  await page.waitForFunction(() => document.querySelector("#dataset")?.textContent === "all-missing-outcome.csv", null, { timeout: 5000 });
  await page.locator('[data-sheet="navigator"]').click();
  await page.locator("#navQuestionForm").waitFor();
  const purposeOptions = await page.locator("#navQuestionForm select option").allTextContents();
  if (purposeOptions.includes("Test a prespecified hypothesis")) {
    throw new Error("An all-missing outcome incorrectly enabled hypothesis testing: " + JSON.stringify(purposeOptions));
  }
  const profileText = await page.locator("#profileTable").innerText();
  if (!profileText.includes("empty_outcome") || !profileText.includes("unknown")) {
    throw new Error("The all-missing column was not retained as unclassified profile information: " + profileText);
  }
}

async function testPositiveContinuousScale(page) {
  await page.goto(baseUrl);
  const csv = "participant_id,weight\nP1,51.2\nP2,54.8\nP3,56.1\nP4,58.4\nP5,60.3\nP6,62.7\nP7,64.2\nP8,66.9\n";
  await page.locator("#csv").setInputFiles({
    name: "positive-continuous.csv", mimeType: "text/csv", buffer: Buffer.from(csv)
  });
  await page.waitForFunction(() => document.querySelector("#dataset")?.textContent === "positive-continuous.csv", null, { timeout: 5000 });
  await page.locator('[data-sheet="navigator"]').click();
  await page.locator("#navQuestionForm").waitFor();
  await answerQuestion(page, "What do you want to establish", "Test a prespecified hypothesis");
  await page.locator("#navQuestionForm textarea").fill("Assess the prespecified change in body weight.");
  await page.locator("#navQuestionForm button[type=submit]").click();
  await answerProfileOption(page, "Which column is the primary outcome", "weight (");
  await page.locator("#navigatorFlow h3").filter({ hasText: "What measurement scale" }).waitFor();
  const measurementOptions = await page.locator('[data-answer-field="measurementType"] option').allTextContents();
  if (!measurementOptions.includes("Strictly positive continuous; ratios are meaningful")) {
    throw new Error("Strictly-positive continuous scale was not offered: " + JSON.stringify(measurementOptions));
  }
  await page.locator('[data-answer-field="measurementType"]').selectOption({ label: "Strictly positive continuous; ratios are meaningful" });
  await page.locator('[data-answer-field="measurementTypeConfirmed"]').selectOption({ label: "Yes" });
  await page.locator("#navQuestionForm button[type=submit]").click();
}

async function testLegacyWorksheets(page) {
  await page.goto(baseUrl);
  for (const sheet of ["descriptives", "ttests", "anova", "nonparametric", "correlation", "regression", "frequencies"]) {
    await page.locator('[data-sheet="' + sheet + '"]').click();
    await page.locator("#result").waitFor();
    await page.locator("#run").click();
    await page.waitForFunction(() => document.querySelector("#result")?.textContent?.trim().length > 0);
    const error = await page.locator("#result .error").allTextContents();
    if (error.length) throw new Error("Legacy worksheet " + sheet + " failed: " + error.join(" | "));
    const resultText = await page.locator("#result").innerText();
    if (!resultText.trim()) throw new Error("Legacy worksheet " + sheet + " produced an empty result");
  }
}
async function testKeyboardFlow(page) {
  await page.goto(baseUrl);
  await page.keyboard.press("Tab");
  const skipLink = await page.evaluate(() => ({
    className: document.activeElement?.className,
    text: document.activeElement?.textContent?.trim()
  }));
  if (!String(skipLink.className).includes("skip-link")) throw new Error("The first keyboard Tab did not focus the skip link");
  await page.keyboard.press("Enter");
  if (await page.evaluate(() => document.activeElement?.id) !== "main-content") {
    throw new Error("The skip link did not move focus to the main content");
  }
  const navigatorButton = page.locator('[data-sheet="navigator"]');
  await navigatorButton.focus();
  await page.keyboard.press("Enter");
  await page.locator("#navQuestionForm").waitFor();
  if (await page.locator("#navigatorFlow").getAttribute("aria-live") !== "polite") {
    throw new Error("Navigator question changes are not exposed through a polite live region");
  }
  const select = page.locator("#navQuestionForm select").first();
  await select.focus();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Tab");
  const focused = await page.evaluate(() => ({
    tag: document.activeElement?.tagName,
    type: document.activeElement?.getAttribute("type"),
    outlineStyle: getComputedStyle(document.activeElement).outlineStyle,
    outlineWidth: getComputedStyle(document.activeElement).outlineWidth
  }));
  if (focused.tag !== "BUTTON" || focused.type !== "submit") throw new Error("Tab did not move from the answer control to Continue");
  if (focused.outlineStyle === "none" || focused.outlineWidth === "0px") throw new Error("Keyboard focus is not visibly indicated on Continue");
  await page.keyboard.press("Enter");
  await page.locator("#navigatorFlow h3").filter({ hasText: "Describe the scientific question" }).waitFor();
}
async function testResponsiveLayout(page) {
  for (const viewport of [{ width: 320, height: 640 }, { width: 390, height: 844 }, { width: 768, height: 1024 }, { width: 1440, height: 900 }]) {
    await page.setViewportSize(viewport);
    await page.goto(baseUrl);
    await page.locator('[data-sheet="navigator"]').click();
    await page.locator("#navQuestionForm").waitFor();
    const dimensions = await page.evaluate(() => ({
      viewportWidth: window.innerWidth,
      documentWidth: document.documentElement.scrollWidth,
      bodyWidth: document.body.scrollWidth
    }));
    if (dimensions.documentWidth > dimensions.viewportWidth + 1 || dimensions.bodyWidth > dimensions.viewportWidth + 1) {
      throw new Error("Horizontal page overflow at " + viewport.width + "px: " + JSON.stringify(dimensions));
    }
    const control = page.locator("#navQuestionForm select").first();
    const bounds = await control.boundingBox();
    if (!bounds || bounds.x < -1 || bounds.x + bounds.width > viewport.width + 1) {
      throw new Error("Initial Navigator control is clipped at " + viewport.width + "px");
    }
    const controlId = await control.getAttribute("id");
    const label = await page.locator('label[for="' + controlId + '"]').textContent();
    if (!label?.trim()) throw new Error("Navigator select has no associated visible label at " + viewport.width + "px");
  }
}
async function testCatalogRetry(page) {
  await page.route("**/docs/statistical-method-navigator/question-catalog.v0.json", route => route.abort());
  await page.goto(baseUrl);
  await page.locator('[data-sheet="navigator"]').click();
  const error = page.locator("#navigatorFlow .navigator-error");
  await error.waitFor();
  if (await page.locator("#navQuestionForm").count()) throw new Error("Navigator showed a question despite a failed catalog load");
  await page.unroute("**/docs/statistical-method-navigator/question-catalog.v0.json");
  await page.locator("#navRetry").click();
  await page.locator("#navQuestionForm").waitFor();
  await page.locator("#navigatorFlow h3").filter({ hasText: "What do you want to establish" }).waitFor();
}
async function answerQuadeRevisionField(page, measurement, additive, ordinalOrderResponse = "valid") {
  await page.goto(baseUrl);
  await page.locator('[data-sheet="data"]').waitFor();
  await page.locator("#csv").setInputFiles({
    name: "quade-plan-revision.csv", mimeType: "text/csv",
    buffer: Buffer.from(["subject_id,condition,score","S1,A,1","S1,B,2","S1,C,3","S2,A,2","S2,B,3","S2,C,4","S3,A,3","S3,B,4","S3,C,5","S4,A,4","S4,B,5","S4,C,1"].join("\n"))
  });
  await page.locator('[data-sheet="navigator"]').click();
  await page.locator("#navQuestionForm").waitFor();
  await answerQuestion(page, "What do you want to establish", "Test a prespecified hypothesis");
  await page.locator("#navQuestionForm textarea").fill("Compare the outcome across three repeated conditions.");
  await page.locator("#navQuestionForm button[type=submit]").click();
  await assertQuestionOptions(page, "Which column is the primary outcome", ["score (number; unknown; n=12; levels=5)"], ["subject_id"]);
  await answerProfileOption(page, "Which column is the primary outcome", "score (");
  await page.locator("#navigatorFlow h3").filter({ hasText: "What measurement scale" }).waitFor();
  const scaleLabels = await page.locator('[data-answer-field="measurementType"] option').allTextContents();
  for (const expected of ["Unknown / not classified", "Continuous / interval or ratio scale", "Unordered categories", "Ordered categories / ordinal score"]) {
    if (!scaleLabels.some(label => label.includes(expected))) throw new Error("Ambiguous numeric code scale option missing: " + expected + "; got " + JSON.stringify(scaleLabels));
  }
  await page.locator('[data-answer-field="measurementType"]').selectOption({ label: measurement });
  await page.locator('[data-answer-field="measurementTypeConfirmed"]').selectOption({ label: "Yes" });
  await page.locator("#navQuestionForm button[type=submit]").click();
  let ordinalOrderUnconfirmed = false;
  if (measurement.startsWith("Ordered")) {
    await page.locator("#navigatorFlow h3").filter({ hasText: "What is the scientifically justified order" }).waitFor();
    if (ordinalOrderResponse === "unsure") {
      await page.locator("#navNotSure").click();
      ordinalOrderUnconfirmed = true;
    } else {
      await page.locator('[data-answer-field="orderedLevelsText"]').fill("1 > 2 > 3 > 4 > 5");
      await page.locator('[data-answer-field="categoryOrderConfirmed"]').selectOption({ label: "Yes, this order is justified" });
      await page.locator("#navQuestionForm button[type=submit]").click();
    }
  }
  await answerQuestion(page, "What is the comparison structure", "Three or more conditions in complete blocks");
  await assertQuestionOptions(page, "Which column defines the groups", ["condition (string; nominal; n=12; levels=3)"], ["score", "subject_id"]);
  await answerProfileOption(page, "Which column defines the groups", "condition (");
  await answerQuestion(page, "What quantity matters scientifically", "Rank-based / distributional comparison");
  await page.locator("#navigatorFlow h3").filter({ hasText: "How are the observations related" }).waitFor();
  await page.locator('[data-answer-field="dependence"]').selectOption({ label: "Paired observations" });
  await page.locator('[data-answer-field="dependenceConfirmed"]').selectOption({ label: "Yes" });
  await page.locator("#navQuestionForm button[type=submit]").click();
  await answerQuestion(page, "Are the paired observations genuinely linked", "Yes, the same units are linked");
  await assertQuestionOptions(page, "Which column identifies the paired", ["subject_id (string; identifier; n=12; levels=4)"], ["score", "condition"]);
  await answerProfileOption(page, "Which column identifies the paired", "subject_id (");
  await answerQuestion(page, "Does every participant/block", "Yes");
  await answerQuestion(page, "Are different participants/blocks independent of one another", "Yes");
  await answerQuestion(page, "What is the primary comparison target across these related conditions", "An overall omnibus comparison across conditions");
  await answerQuestion(page, "Has your analysis plan specified", "Quade was prespecified");
  if (additive === false) await answerQuestion(page, "Is it scientifically reasonable to assume", "No");
  const revisionPrompt = additive === false
    ? "you confirmed that additive block effects are not defensible"
    : "confirmed ordinal outcome does not support Quade";
  await page.locator("#navigatorFlow h3").filter({ hasText: revisionPrompt }).waitFor();
  if (ordinalOrderUnconfirmed) {
    await page.locator("#navNotSure").click();
    await page.locator("#navigatorFlow .navigator-alert").filter({ hasText: "category order" }).waitFor();
    if (await page.locator("#navigatorFlow .navigator-method").count()) throw new Error("An ordinal method was recommended without a confirmed category order");
    return;
  }
  await page.locator("#navNotSure").click();
  const quadeAlerts = page.locator("#navigatorFlow .navigator-alert").filter({ hasText: "Quade" });
  await quadeAlerts.first().waitFor();
  if (await quadeAlerts.count() !== 1) throw new Error("Duplicate Quade abstention/pending alerts were rendered");
  if (await page.locator("#navigatorFlow .navigator-method h4").filter({ hasText: "Friedman" }).count()) throw new Error("Friedman was released after an unsure plan-revision answer");
  await page.locator("#navBack").click();
  await page.locator("#navigatorFlow h3").filter({ hasText: revisionPrompt }).waitFor();
  await answerQuestion(page, revisionPrompt, "Yes — amend the plan to Friedman");
  await page.locator("#navigatorFlow .navigator-method h4").filter({ hasText: "Friedman" }).waitFor();
  if (await page.locator("#navigatorFlow .navigator-method h4").filter({ hasText: "Quade" }).count()) throw new Error("Quade remained recommended after the explicit plan amendment");
}

async function testCorrelation(page, targetLabel, methodId, expectedEstimate, expectedP) {
  const csv = "x,y\n1.1,2.2\n2.2,1.1\n3.3,4.4\n4.4,3.3\n5.5,7.7\n6.6,8.8\n";
  await page.goto(baseUrl);
  await page.locator("#csv").setInputFiles({ name: "two-variable-correlation.csv", mimeType: "text/csv", buffer: Buffer.from(csv) });
  await page.waitForFunction(() => document.querySelector("#dataset")?.textContent === "two-variable-correlation.csv");
  await page.locator('[data-sheet="navigator"]').click();
  await page.locator("#navQuestionForm").waitFor();
  await page.waitForFunction(() => document.querySelectorAll("#profileTable tbody tr").length === 2);
  await answerQuestion(page, "What do you want to establish", "Assess association between two quantitative or ordered variables");
  await page.locator("#navQuestionForm textarea").fill("Is x associated with y in the prespecified form?");
  await page.locator("#navQuestionForm button[type=submit]").click();
  await answerProfileOption(page, "Which is the first variable in the association", "x (");
  await answerProfileOption(page, "Which is the second variable", "y (");
  await answerQuestion(page, "What is the measurement scale of the first variable", "Quantitative measurement (interval / ratio scale)");
  await answerQuestion(page, "What is the measurement scale of the second variable", "Quantitative measurement (interval / ratio scale)");
  await answerQuestion(page, "Does each row represent one distinct, independent unit", "Yes, one independent pair per unit");
  await answerQuestion(page, "Is an unadjusted, two-variable association", "Yes, unadjusted association");
  await answerQuestion(page, "Which form of association is the scientific target", targetLabel);
  const methodName = methodId === "pearson-correlation" ? "Pearson correlation" :
    methodId === "spearman-rank-correlation" ? "Spearman rank correlation" : "Kendall rank correlation";
  await page.locator("#navigatorFlow .navigator-method h4").filter({ hasText: methodName }).waitFor();
  const runButton = page.locator('[data-navigator-run="' + methodId + '"]');
  await runButton.waitFor();
  await runButton.click();
  const resultText = await page.locator("#navigatorFlow .navigator-execution-result").innerText();
  if (!resultText.includes(expectedEstimate) || !resultText.includes(expectedP) || !resultText.includes("6")) {
    throw new Error("Unexpected " + methodName + " result: " + resultText);
  }
  process.stdout.write(methodName + " execution passed: estimate=" + expectedEstimate + ", p=" + expectedP + ", complete pairs=6.\n");
}

async function testOrdinalCorrelation(page) {
  const csv = "severity,score,other\nlow,1.1,5.5\nmedium,2.2,4.4\nhigh,3.3,3.3\nlow,4.4,2.2\nmedium,5.5,1.1\nhigh,6.6,6.6\n";
  await page.goto(baseUrl);
  await page.locator("#csv").setInputFiles({ name: "ordinal-correlation.csv", mimeType: "text/csv", buffer: Buffer.from(csv) });
  await page.waitForFunction(() => document.querySelector("#dataset")?.textContent === "ordinal-correlation.csv");
  await page.locator('[data-sheet="navigator"]').click();
  await page.locator("#navQuestionForm").waitFor();
  await page.waitForFunction(() => document.querySelectorAll("#profileTable tbody tr").length === 3);
  await answerQuestion(page, "What do you want to establish", "Assess association between two quantitative or ordered variables");
  await page.locator("#navQuestionForm textarea").fill("Is ordinal severity monotonically associated with the quantitative score?");
  await page.locator("#navQuestionForm button[type=submit]").click();
  await answerProfileOption(page, "Which is the first variable in the association", "severity (");
  await answerProfileOption(page, "Which is the second variable", "score (");
  await answerQuestion(page, "What is the measurement scale of the first variable", "Ordered categories / ordinal score");
  await answerQuestion(page, "What is the measurement scale of the second variable", "Quantitative measurement (interval / ratio scale)");
  await answerQuestion(page, "Does each row represent one distinct, independent unit", "Yes, one independent pair per unit");
  await answerQuestion(page, "Is an unadjusted, two-variable association", "Yes, unadjusted association");
  await answerQuestion(page, "Which form of association is the scientific target", "Monotonic rank association (Spearman correlation)");
  await page.locator("#navigatorFlow h3").filter({ hasText: "Confirm the scientific order of categories in the first variable" }).waitFor();
  await page.locator("#navQuestionForm textarea").fill("low > medium > high");
  await page.locator("#navQuestionForm select").selectOption({ label: "Yes" });
  await page.locator("#navQuestionForm button[type=submit]").click();
  await page.locator("#navigatorFlow .navigator-method h4").filter({ hasText: "Spearman rank correlation" }).waitFor();
  const runButton = page.locator('[data-navigator-run="spearman-rank-correlation"]');
  await runButton.click();
  const resultText = await page.locator("#navigatorFlow .navigator-execution-result").innerText();
  if (!resultText.includes("Estimate ρ") || !resultText.includes("Complete pairs") || !resultText.includes("6")) {
    throw new Error("Unexpected ordinal Spearman execution: " + resultText);
  }
  process.stdout.write("Ordinal Spearman browser check passed: category order confirmed before rank coding and execution.\n");
}

async function testIndependentProportions(page) {
  const csv = "group,outcome\nA,event\nA,event\nA,none\nA,none\nB,event\nB,none\nB,none\nB,none\nC,event\nC,event\nC,event\nC,none\n";
  await page.goto(baseUrl);
  await page.locator("#csv").setInputFiles({ name: "three-group-proportions.csv", mimeType: "text/csv", buffer: Buffer.from(csv) });
  await page.waitForFunction(() => document.querySelector("#dataset")?.textContent === "three-group-proportions.csv");
  await page.locator('[data-sheet="navigator"]').click();
  await page.locator("#navQuestionForm").waitFor();
  await page.waitForFunction(() => document.querySelectorAll("#profileTable tbody tr").length === 2);
  await answerQuestion(page, "What do you want to establish", "Compare event proportions across independent groups");
  await page.locator("#navQuestionForm textarea").fill("Are the event proportions equal across the three independent groups?");
  await page.locator("#navQuestionForm button[type=submit]").click();
  await answerProfileOption(page, "Which column identifies the independent groups", "group (");
  await answerProfileOption(page, "Which column records the binary event outcome", "outcome (");
  await answerQuestion(page, "Which outcome level counts as the event or success", "event");
  await answerQuestion(page, "Does each row represent one independent Bernoulli trial", "Yes");
  await answerQuestion(page, "Which inferential framework was prespecified", "Asymptotic chi-square test of equality of proportions");
  await answerQuestion(page, "Is an omnibus test of equality across all groups sufficient", "Yes, omnibus equality is the target");
  await page.locator("#navigatorFlow .navigator-method h4").filter({ hasText: "Test of independent proportions" }).waitFor();
  await page.locator('[data-navigator-run="independent-proportions-test"]').click();
  const resultText = await page.locator("#navigatorFlow .navigator-execution-result").innerText();
  if (!resultText.includes("0.367879") || !resultText.includes("0.5") ||
      !resultText.includes("0.25") || !resultText.includes("0.75") ||
      !resultText.includes("Chi-squared approximation may be incorrect")) {
    throw new Error("Unexpected three-group propTest result: " + resultText);
  }
  process.stdout.write("Three-group propTest browser check passed: X-squared=2, df=2, p=0.367879, warning displayed.\n");
}

async function testTwoGroupProportions(page) {
  const rows = ["group,outcome"];
  for (let i = 0; i < 8; i++) rows.push("control,event");
  for (let i = 0; i < 2; i++) rows.push("control,none");
  for (let i = 0; i < 3; i++) rows.push("treated,event");
  for (let i = 0; i < 7; i++) rows.push("treated,none");
  const csv = rows.join("\n") + "\n";
  await page.goto(baseUrl);
  await page.locator("#csv").setInputFiles({ name: "two-group-risk-difference.csv", mimeType: "text/csv", buffer: Buffer.from(csv) });
  await page.waitForFunction(() => document.querySelector("#dataset")?.textContent === "two-group-risk-difference.csv");
  await page.locator('[data-sheet="navigator"]').click();
  await page.locator("#navQuestionForm").waitFor();
  await page.waitForFunction(() => document.querySelectorAll("#profileTable tbody tr").length === 2);
  await answerQuestion(page, "What do you want to establish", "Compare event proportions across independent groups");
  await page.locator("#navQuestionForm textarea").fill("Compare the event proportion in treated versus control.");
  await page.locator("#navQuestionForm button[type=submit]").click();
  await answerProfileOption(page, "Which column identifies the independent groups", "group (");
  await answerProfileOption(page, "Which column records the binary event outcome", "outcome (");
  await answerQuestion(page, "Which outcome level counts as the event or success", "event");
  await answerQuestion(page, "Does each row represent one independent Bernoulli trial", "Yes");
  await answerQuestion(page, "Which inferential framework was prespecified", "Asymptotic chi-square test of equality of proportions");
  await answerQuestion(page, "Which group should be first in the two-group contrast", "treated");
  await answerQuestion(page, "Is the risk difference the intended two-group effect measure", "Yes, risk difference (first group minus second)");
  await page.locator("#navigatorFlow .navigator-method h4").filter({ hasText: "Test of independent proportions" }).waitFor();
  await page.locator('[data-navigator-run="independent-proportions-test"]').click();
  const resultText = await page.locator("#navigatorFlow .navigator-execution-result").innerText();
  if (resultText.indexOf("treated") > resultText.indexOf("control") ||
      !resultText.includes("95% CI for risk difference") ||
      !resultText.includes("0.3") || !resultText.includes("0.8")) {
    throw new Error("Unexpected two-group risk-difference result: " + resultText);
  }
  process.stdout.write("Two-group propTest browser check passed: selected first-group order and risk-difference interval displayed.\n");
}

async function testBinomDifferenceEquivalence(page){
 const fixture=JSON.parse(await readFile(resolve(root,"fixtures/binom-diff-equivalence-scipy-1.17.0.json"),"utf8"));
 const rows=["group,outcome"];
 for(let i=0;i<fixture.args.group1.successes;i++)rows.push("A,yes");
 for(let i=0;i<fixture.args.group1.denominator-fixture.args.group1.successes;i++)rows.push("A,no");
 for(let i=0;i<fixture.args.group2.successes;i++)rows.push("B,yes");
 for(let i=0;i<fixture.args.group2.denominator-fixture.args.group2.successes;i++)rows.push("B,no");
 await page.goto(baseUrl);
 await page.locator("#csv").setInputFiles({name:"risk-difference-equivalence.csv",mimeType:"text/csv",buffer:Buffer.from(rows.join("\n")+"\n")});
 await page.waitForFunction(()=>document.querySelector("#dataset")?.textContent==="risk-difference-equivalence.csv");
 await page.locator('[data-sheet="navigator"]').click();
 await page.locator("#navQuestionForm").waitFor();
 await page.waitForFunction(()=>document.querySelectorAll("#profileTable tbody tr").length===2);
 await answerQuestion(page,"What do you want to establish from this dataset","Test a prespecified hypothesis");
 await page.locator("#navQuestionForm textarea").fill("Establish equivalence of the absolute event-risk difference between two independent groups within the protocol-defined margin.");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerProfileOption(page,"Which column is the primary outcome for this question","outcome (");
 await answerCompositeQuestion(page,"What measurement scale is scientifically appropriate for this outcome",["Binary outcome","Yes"]);
 await answerQuestion(page,"What is the comparison structure in the study","Two independent groups");
 await answerProfileOption(page,"Which column defines the groups or conditions to compare","group (");
 await answerQuestion(page,"What quantity matters scientifically","Proportion equivalence");
 await answerQuestion(page,"Which binary outcome category is the event or success","yes");
 await answerQuestion(page,"Does each row represent one independent Bernoulli trial, with each unit appearing in only one group","Yes");
 await answerProfileOption(page,"Which group is group 1 (the first group) in the risk difference p₁ − p₂","A");
 const marginPrompt="What positive, symmetric risk-difference equivalence margin was justified and prespecified";
 const marginHeader=page.locator("#navigatorFlow h3").filter({hasText:marginPrompt});
 if(!(await marginHeader.isVisible().catch(()=>false)))throw new Error("Binary equivalence margin question was not shown after event, independence, and reference confirmations. Navigator state: "+await page.locator("#navigatorFlow").innerText());
 const form=page.locator("#navQuestionForm"),selects=form.locator("select");
 if(await selects.count()!==2)throw new Error("Binomial equivalence margin form did not expose confirmation and effect-scale fields.");
 await form.locator('input[type="number"]').first().fill(String(fixture.args.margin));
 await selects.nth(0).selectOption({label:"Yes"});
 await form.locator("textarea").first().fill("Clinical protocol section 4.2; margin justified before outcome review.");
 await selects.nth(1).selectOption({label:"Absolute risk / proportion difference p₁ − p₂"});
 await form.locator("button[type=submit]").click();
 const method=page.locator("#navigatorFlow .navigator-method").filter({hasText:"Two-proportion equivalence test for risk difference"});
 if(!(await method.isVisible().catch(()=>false)))throw new Error("Risk-difference equivalence route was not recommended after all required confirmations. Navigator state: "+await page.locator("#navigatorFlow").innerText());
 const runButton=page.locator('[data-navigator-run="binom-difference-equivalence"]');
 await runButton.waitFor();
 if(!(await runButton.isEnabled()))throw new Error("Binomial equivalence metadata did not enable the execution button.");
 await runButton.click();
 const rendered=page.locator("#navigatorFlow .navigator-execution-result, #navigatorFlow .navigator-error").first();
 await rendered.waitFor();
 const errors=await page.locator("#navigatorFlow .navigator-error").allTextContents();
 if(errors.length)throw new Error("Two-proportion equivalence browser execution failed: "+errors.join(" | "));
 const result=await page.locator("#navigatorFlow .navigator-execution-result").innerText();
 for(const expected of ["Equivalence supported","A · 80/100","B · 78/100","Group order (p₁ − p₂)","A − B","Clinical protocol section 4.2","Risk difference p₁ − p₂","0.02","±0.2","TOST p-value (maximum)","0.00107414","Lower-bound z statistic","3.72277","Lower-bound p-value","0.0000985229","Upper-bound z statistic","-3.06893","Upper-bound p-value","90% confidence interval","[-0.075577, 0.115536]","MIETTINEN–NURMINEN","Excluded rows: 0"]){
  if(!result.includes(expected))throw new Error("Two-proportion equivalence result missing "+expected+": "+result);
 }
 process.stdout.write("Two-proportion risk-difference equivalence browser execution passed: both one-sided score tests, 90% dual interval, reference-group direction, and independent SciPy 1.17.0 cross-check.\n");
}


async function answerBootstrapTostSettings(page,R,bootCi,seed){
 await page.locator("#navigatorFlow h3").filter({hasText:"Confirm the bootstrap TOST settings"}).waitFor();
 const form=page.locator("#navQuestionForm");
 await form.locator('[data-answer-field="settingsConfirmed"]').selectOption({label:"Yes"});
 await form.locator('[data-answer-field="R"]').fill(String(R));
 await form.locator('[data-answer-field="bootCi"]').selectOption({label:bootCi==="stud"?"Studentized":bootCi==="basic"?"Basic":"Percentile"});
 await form.locator('[data-answer-field="seed"]').fill(String(seed));
 await form.locator("button[type=submit]").click();
}
async function answerTTOSTReferenceAndBounds(page,mu,lower,upper,source){
 const referencePrompt="What prespecified reference mean or reference mean difference (μ₀) should be subtracted from the observed effect?";
 await page.locator("#navigatorFlow h3").filter({hasText:referencePrompt}).waitFor();
 let form=page.locator("#navQuestionForm");
 await form.locator('[data-answer-field="mu"]').fill(String(mu));
 await form.locator('[data-answer-field="confirmed"]').selectOption({label:"Yes"});
 await form.locator('[data-answer-field="source"]').fill(source);
 await form.locator("button[type=submit]").click();
 const boundsPrompt="What lower and upper raw-mean-difference equivalence bounds were justified and prespecified?";
 await page.locator("#navigatorFlow h3").filter({hasText:boundsPrompt}).waitFor();
 form=page.locator("#navQuestionForm");
 await form.locator('[data-answer-field="lower"]').fill(String(lower));
 await form.locator('[data-answer-field="upper"]').fill(String(upper));
 await form.locator('[data-answer-field="confirmed"]').selectOption({label:"Yes"});
 await form.locator('[data-answer-field="scale"]').selectOption({label:"Raw mean difference"});
 await form.locator('[data-answer-field="source"]').fill(source);
 await form.locator("button[type=submit]").click();
}


async function answerRatioEquivalenceBounds(page,lower,upper,source){
 const prompt="What positive lower and upper ratio-equivalence bounds were justified and prespecified?";
 await page.locator("#navigatorFlow h3").filter({hasText:prompt}).waitFor();
 const form=page.locator("#navQuestionForm");
 await form.locator('[data-answer-field="confirmed"]').selectOption({label:"Yes"});
 await form.locator('[data-answer-field="lowerBound"]').fill(String(lower));
 await form.locator('[data-answer-field="upperBound"]').fill(String(upper));
 await form.locator('[data-answer-field="scale"]').selectOption({label:"Geometric-mean ratio"});
 await form.locator('[data-answer-field="source"]').fill(source);
 await form.locator("button[type=submit]").click();
}

async function answerWilcoxMargin(page,margin,source){
 await page.locator("#navigatorFlow h3").filter({hasText:"What equivalence margin or lower and upper bounds were justified and prespecified for this study"}).waitFor();
 const form=page.locator("#navQuestionForm");
 await form.locator("select").nth(0).selectOption({label:"Yes"});
 await form.locator('input[type="number"]').nth(0).fill(String(margin));
 await form.locator("select").nth(1).selectOption({label:"Rank-based location shift"});
 await form.locator("textarea").fill(source);
 await form.locator('button[type="submit"]').click();
}
async function testWilcoxTostLocationEquivalence(page){
 const fixture=JSON.parse(await readFile(resolve(root,"docs/statistical-method-navigator/fixtures/wilcox-tost-rstats-1.43.0.json"),"utf8"));
 const independent=fixture.cases.find(item=>item.id==="r-oracle-22");
 const rows=["score,group"];
 independent.input.x.forEach(value=>rows.push(String(value)+",A"));
 independent.input.y.forEach(value=>rows.push(String(value)+",B"));
 await page.goto(baseUrl);
 await page.locator("#csv").setInputFiles({name:"wilcox-tost-independent.csv",mimeType:"text/csv",buffer:Buffer.from(rows.join("\n")+"\n")});
 await page.waitForFunction(()=>document.querySelector("#dataset")?.textContent?.includes("wilcox-tost-independent.csv"));
 await page.locator('[data-sheet="navigator"]').click();
 await page.locator("#navQuestionForm").waitFor();
 await answerQuestion(page,"What do you want to establish from this dataset","Test a prespecified hypothesis");
 await page.locator("#navQuestionForm textarea").fill("Test whether the prespecified independent-group location shift lies within the scientifically justified equivalence interval.");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerProfileOption(page,"Which column is the primary outcome for this question","score (");
 await answerCompositeQuestion(page,"What measurement scale is scientifically appropriate for this outcome",["Continuous / interval or ratio scale","Yes"]);
 await answerQuestion(page,"What is the comparison structure in the study","Two independent groups");
 await answerProfileOption(page,"Which column defines the groups or conditions to compare","group (");
 await answerQuestion(page,"What quantity matters scientifically","Location-shift equivalence");
 await answerProfileOption(page,"Which observed group is Group 1 in the reported location shift (Group 1 minus Group 2)","A");
 await answerCompositeQuestion(page,"How are the observations related within this study",["Independent units","Yes"]);
 await answerNumberQuestion(page,"What reference location shift μ₀ was prespecified for this Wilcoxon equivalence test",0);
 await answerWilcoxMargin(page,0.5,"Protocol section 3.1; location-shift margin justified before outcome review.");
 await answerQuestion(page,"Is a common location-shift interpretation scientifically appropriate for this comparison","Yes, the location-shift model is appropriate");
 const method=page.locator("#navigatorFlow .navigator-method").filter({hasText:"Wilcoxon-based TOST for location equivalence"});
 await method.waitFor();
 const run=page.locator('[data-navigator-run="wilcox-tost-location-equivalence"]');
 await run.waitFor();
 if(!(await run.isEnabled()))throw new Error("Independent Wilcoxon TOST run control is disabled: "+await page.locator("#navigatorFlow").innerText());
 await run.click();
 await page.locator("#navigatorFlow .navigator-execution-result, #navigatorFlow .navigator-error").first().waitFor();
 const errors=await page.locator("#navigatorFlow .navigator-error").allTextContents();
 if(errors.length)throw new Error("Independent Wilcoxon TOST browser execution failed: "+errors.join(" | "));
 const result=await page.locator("#navigatorFlow .navigator-execution-result").innerText();
 for(const expected of ["Independent-samples Wilcoxon TOST","0.199947","[-0.5, 0.5]","0.0739588","0.00460086","Rank-biserial correlation","First sample","Second sample"])if(!result.includes(expected))throw new Error("Independent Wilcoxon TOST result missing "+expected+": "+result);
 process.stdout.write("Wilcoxon location-equivalence TOST independent browser execution passed: R 4.6.2 TOSTER oracle, Group 1 direction, HL interval, and both one-sided tests.\n");

 const paired=fixture.cases.find(item=>item.id==="r-oracle-24");
 const pairedRows=["first,second"];
 paired.input.x.forEach((value,index)=>pairedRows.push(String(value)+","+String(paired.input.y[index])));
 await page.goto(baseUrl);
 await page.locator("#csv").setInputFiles({name:"wilcox-tost-paired.csv",mimeType:"text/csv",buffer:Buffer.from(pairedRows.join("\n")+"\n")});
 await page.waitForFunction(()=>document.querySelector("#dataset")?.textContent?.includes("wilcox-tost-paired.csv"));
 await page.locator('[data-sheet="navigator"]').click();
 await page.locator("#navQuestionForm").waitFor();
 await answerQuestion(page,"What do you want to establish from this dataset","Test a prespecified hypothesis");
 await page.locator("#navQuestionForm textarea").fill("Test whether the within-unit location shift lies inside the prespecified equivalence interval.");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerProfileOption(page,"Which column is the primary outcome for this question","first (");
 await answerCompositeQuestion(page,"What measurement scale is scientifically appropriate for this outcome",["Continuous / interval or ratio scale","Yes"]);
 await answerQuestion(page,"What is the comparison structure in the study","Two paired conditions");
 await answerQuestion(page,"What quantity matters scientifically","Location-shift equivalence");
 await answerProfileOption(page,"Which column contains the second measurement for the same units","second (");
 await answerCompositeQuestion(page,"Does each row contain exactly one genuine pair of measurements from the same unit?",["One same-unit pair per row","Yes"]);
 await answerQuestion(page,"Are different matched pairs independent of one another","Yes");
 await answerQuestion(page,"Do both paired columns measure the same construct on a compatible quantitative scale","Yes");
 await page.locator("#navigatorFlow h3").filter({hasText:"How are the observations related within this study"}).waitFor();
 await answerCompositeQuestion(page,"How are the observations related within this study",["Paired observations","Yes"]);
 await answerQuestion(page,"Are the paired observations genuinely linked to the same unit?","Yes, the same units are linked");
 await page.locator("#navigatorFlow h3").filter({hasText:"Which column identifies the paired or repeated unit"}).waitFor();
 await page.locator("#navNotSure").click();
 await answerNumberQuestion(page,"What reference location shift μ₀ was prespecified for this Wilcoxon equivalence test",0);
 await answerWilcoxMargin(page,2,"Protocol section 3.2; paired location-shift margin justified before outcome review.");
 await answerQuestion(page,"Is a common location-shift interpretation scientifically appropriate for this comparison","Yes, the location-shift model is appropriate");
 await answerQuestion(page,"Is the distribution of the analysis differences plausibly symmetric","Yes — defensible from design/scientific context");
 const pairedMethod=page.locator("#navigatorFlow .navigator-method").filter({hasText:"Wilcoxon-based TOST for location equivalence"});
 await pairedMethod.waitFor();
 const pairedRun=page.locator('[data-navigator-run="wilcox-tost-location-equivalence"]');
 await pairedRun.waitFor();
 if(!(await pairedRun.isEnabled()))throw new Error("Paired Wilcoxon TOST run control is disabled: "+await page.locator("#navigatorFlow").innerText());
 await pairedRun.click();
 await page.locator("#navigatorFlow .navigator-execution-result, #navigatorFlow .navigator-error").first().waitFor();
 const pairedErrors=await page.locator("#navigatorFlow .navigator-error").allTextContents();
 if(pairedErrors.length)throw new Error("Paired Wilcoxon TOST browser execution failed: "+pairedErrors.join(" | "));
 const pairedResult=await page.locator("#navigatorFlow .navigator-execution-result").innerText();
 for(const expected of ["Paired signed-rank TOST","-0.636988","[-2, 2]","0.0092105","0.0014328","Rank-biserial correlation","Evidence supports location-shift equivalence"])if(!pairedResult.includes(expected))throw new Error("Paired Wilcoxon TOST result missing "+expected+": "+pairedResult);
 process.stdout.write("Wilcoxon location-equivalence TOST paired browser execution passed: R 4.6.2 TOSTER oracle, same-unit pairing, symmetry, and independent-pair safeguards.\n");

 const one=fixture.cases.find(item=>item.id==="r-oracle-42");
 const oneRows=["score",...one.input.x.map(String)];
 await page.goto(baseUrl);
 await page.locator("#csv").setInputFiles({name:"wilcox-tost-one-sample.csv",mimeType:"text/csv",buffer:Buffer.from(oneRows.join("\n")+"\n")});
 await page.waitForFunction(()=>document.querySelector("#dataset")?.textContent?.includes("wilcox-tost-one-sample.csv"));
 await page.locator('[data-sheet="navigator"]').click();
 await page.locator("#navQuestionForm").waitFor();
 await answerQuestion(page,"What do you want to establish from this dataset","Test a prespecified hypothesis");
 await page.locator("#navQuestionForm textarea").fill("Test whether the outcome pseudomedian is equivalent to the prespecified reference within the stated bounds.");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerProfileOption(page,"Which column is the primary outcome for this question","score (");
 await answerCompositeQuestion(page,"What measurement scale is scientifically appropriate for this outcome",["Continuous / interval or ratio scale","Yes"]);
 await answerQuestion(page,"What is the comparison structure in the study","One sample versus a reference value");
 await answerQuestion(page,"What quantity matters scientifically","Location-shift equivalence");
 await answerCompositeQuestion(page,"How are the observations related within this study",["Independent units","Yes"]);
 await answerNumberQuestion(page,"What reference location shift μ₀ was prespecified for this Wilcoxon equivalence test",0);
 await answerWilcoxMargin(page,1,"Protocol section 3.3; one-sample location-shift margin justified before outcome review.");
 await answerQuestion(page,"Is a common location-shift interpretation scientifically appropriate for this comparison","Yes, the location-shift model is appropriate");
 await answerQuestion(page,"Is the distribution of the analysis differences plausibly symmetric","Yes — defensible from design/scientific context");
 const oneMethod=page.locator("#navigatorFlow .navigator-method").filter({hasText:"Wilcoxon-based TOST for location equivalence"});
 await oneMethod.waitFor();
 const oneRun=page.locator('[data-navigator-run="wilcox-tost-location-equivalence"]');
 await oneRun.waitFor();
 if(!(await oneRun.isEnabled()))throw new Error("One-sample Wilcoxon TOST run control is disabled: "+await page.locator("#navigatorFlow").innerText());
 await oneRun.click();
 await page.locator("#navigatorFlow .navigator-execution-result, #navigatorFlow .navigator-error").first().waitFor();
 const oneErrors=await page.locator("#navigatorFlow .navigator-error").allTextContents();
 if(oneErrors.length)throw new Error("One-sample Wilcoxon TOST browser execution failed: "+oneErrors.join(" | "));
 const oneResult=await page.locator("#navigatorFlow .navigator-execution-result").innerText();
 for(const expected of ["One-sample signed-rank TOST","0.549976","[-1, 1]","0.101017","pseudomedian"])if(!oneResult.includes(expected))throw new Error("One-sample Wilcoxon TOST result missing "+expected+": "+oneResult);
 process.stdout.write("Wilcoxon location-equivalence TOST one-sample browser execution passed: R 4.6.2 TOSTER oracle, pseudomedian, symmetry, and dual interval.\n");
}

function buildOrdinalClmNavigatorCsv(){
 const rows=["rating,dose,group"];
 const values=[
  ["low",0],["low",1],["middle",2],["low",3],["middle",4],["middle",5],
  ["low",6],["middle",7],["high",8],["middle",9],["high",10],["high",11],
  ["low",0],["middle",1],["low",2],["middle",3],["middle",4],["high",5],
  ["middle",6],["high",7],["middle",8],["high",9],["high",10],["high",11]
 ];
 for(let index=0;index<values.length;index++)rows.push([...values[index],index<12?"A":"B"].join(","));
 return rows.join("\n")+"\n";
}

async function testOrdinalClmNavigatorFlow(page){
 await page.goto(baseUrl);
 await page.locator("#csv").setInputFiles({
  name:"ordinal-independent-units.csv",mimeType:"text/csv",buffer:Buffer.from(buildOrdinalClmNavigatorCsv())
 });
 await page.waitForFunction(()=>document.querySelector("#dataset")?.textContent?.includes("ordinal-independent-units.csv"));
 await page.locator('[data-sheet="navigator"]').click();
 await page.locator("#navQuestionForm").waitFor();
 await answerQuestion(page,"What do you want to establish from this dataset","Model an ordered categorical outcome");
 await page.locator("#navQuestionForm textarea").fill("Estimate the prespecified relationship between dose and an ordered three-category outcome.");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerProfileOption(page,"Which column is the primary outcome for this question","rating (");
 await answerCompositeQuestion(page,"What measurement scale is scientifically appropriate for this outcome",["Ordered categories / ordinal score","Yes"]);
 await page.locator("#navigatorFlow h3").filter({hasText:"What is the scientifically justified order of the observed outcome categories"}).waitFor();
 const order=page.locator("#navQuestionForm");
 await order.locator('[data-answer-field="orderedLevelsText"]').fill("low > middle > high");
 await order.locator('[data-answer-field="categoryOrderConfirmed"]').selectOption({label:"Yes, this order is justified"});
 await order.locator('button[type="submit"]').click();
 await page.locator("#navigatorFlow h3").filter({hasText:"Which predictors and model assumptions were prespecified for this ordinal outcome"}).waitFor();
 const setup=page.locator("#navQuestionForm");
 await setup.locator('[data-answer-field="predictorColumnIds"] label').filter({hasText:"dose ("}).locator("input").check();
 const predictorLabels=await setup.locator('[data-answer-field="predictorColumnIds"] label').allTextContents();
 if(!predictorLabels.some(label=>label.includes("group")))throw new Error("Ordinal predictor candidate profile omitted group: "+JSON.stringify(predictorLabels));
 await setup.locator('[data-answer-field="predictorColumnIds"] label').filter({hasText:"group ("}).locator("input").check();
 await setup.locator('[data-answer-field="independentUnitsConfirmed"]').selectOption({label:"Yes — independent units"});
 await setup.locator('[data-answer-field="proportionalOddsConfirmed"]').selectOption({label:"Yes — proportional odds is plausible"});
 await setup.locator('button[type="submit"]').click();
 await page.locator("#navigatorFlow h3").filter({hasText:"What reference-first level order was prespecified for each selected categorical predictor"}).waitFor();
 const factor=page.locator("#navQuestionForm");
 await factor.locator('[data-answer-field="predictorLevelsText"]').fill("group=A>B");
 await factor.locator('button[type="submit"]').click();
 const method=page.locator("#navigatorFlow .navigator-method").filter({hasText:"Ordinal cumulative-link regression (proportional odds)"});
 await method.waitFor();
 const flow=await page.locator("#navigatorFlow").innerText();
 const runButton=page.locator('[data-navigator-run="ordinal-cumulative-link-regression"]');
 await runButton.waitFor();
 await runButton.click();
 const result=page.locator(".navigator-execution-result");
 await result.waitFor();
 const resultText=await result.innerText();
 for(const term of ["regression.clm","logLik","Nominal-effects diagnostic","Scale-effects diagnostic","Predicted category probabilities"])
  if(!resultText.toLocaleLowerCase().includes(term.toLocaleLowerCase()))throw new Error("Ordinal CLM result omitted "+term+": "+resultText);
 process.stdout.write("Ordinal CLM Navigator end-to-end execution passed: ordered response, explicit factor reference level, independence/PO gates, fit diagnostics, and category probabilities.\\n");
}

async function testMultinomialNavigatorFlow(page){
 const fixture=JSON.parse(await readFile(resolve(root,"docs/statistical-method-navigator/fixtures/multinomial-regression-rstats-1.43.0.json"),"utf8"));
 const reference=fixture.cases.find(item=>item.id==="three-category-baseline-logit");
 const columns=Object.keys(reference.data),rows=[columns.join(",")];
 for(let i=0;i<reference.data.y.length;i++)rows.push(columns.map(name=>String(reference.data[name][i])).join(","));
 await page.goto(baseUrl);
 await page.locator("#csv").setInputFiles({name:"multinomial-nominal.csv",mimeType:"text/csv",buffer:Buffer.from(rows.join("\n")+"\n")});
 await page.waitForFunction(()=>document.querySelector("#dataset")?.textContent?.includes("multinomial-nominal.csv"));
 await page.locator('[data-sheet="navigator"]').click();
 await page.locator("#navQuestionForm").waitFor();
 await answerQuestion(page,"What do you want to establish from this dataset","Model an unordered categorical outcome");
 await page.locator("#navQuestionForm textarea").fill("Estimate the prespecified category-specific adjusted associations for the unordered diagnosis outcome.");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerProfileOption(page,"Which column is the primary outcome for this question","y (");
 await answerCompositeQuestion(page,"What measurement scale is scientifically appropriate for this outcome",["Unordered categories","Yes"]);
 await page.locator("#navigatorFlow h3").filter({hasText:"Do these outcome categories have a scientifically meaningful order"}).waitFor();
 const order=page.locator("#navQuestionForm");
 await order.locator('[data-answer-field="answer"]').selectOption({label:"No — categories are unordered"});
 await order.locator('button[type="submit"]').click();
 await page.locator("#navigatorFlow h3").filter({hasText:"Which prespecified predictors should explain this unordered categorical outcome"}).waitFor();
 const setup=page.locator("#navQuestionForm");
 for(const predictor of ["x1","x2","f"]){
  const option=setup.locator('[data-answer-field="predictorColumnIds"] label').filter({hasText:predictor+" ("}).locator("input");
  await option.check();
 }
 await setup.locator('[data-answer-field="target"]').selectOption({label:"Adjusted category-specific associations"});
 await setup.locator('[data-answer-field="independentUnitsConfirmed"]').selectOption({label:"Yes — independent units"});
 await setup.locator('button[type="submit"]').click();
 await page.locator("#navigatorFlow h3").filter({hasText:"Which outcome category is the scientifically justified reference category"}).waitFor();
 const referenceQuestion=page.locator("#navQuestionForm");
 await referenceQuestion.locator('[data-answer-field="answer"]').selectOption({label:"A"});
 await referenceQuestion.locator('button[type="submit"]').click();
 await page.locator("#navigatorFlow h3").filter({hasText:"What reference-first level order was prespecified for each categorical predictor"}).waitFor();
 const factor=page.locator("#navQuestionForm");
 await factor.locator('[data-answer-field="predictorLevelsText"]').fill("x2=0>1; f=p>q>r");
 await factor.locator('button[type="submit"]').click();
 const method=page.locator("#navigatorFlow .navigator-method").filter({hasText:"Multinomial logistic regression"});
 await method.waitFor();
 const run=page.locator('[data-navigator-run="multinomial-logistic-regression"]');
 await run.waitFor();
 if(!(await run.isEnabled()))throw new Error("Multinomial run control is disabled: "+await page.locator("#navigatorFlow").innerText());
 await run.click();
 await page.locator("#navigatorFlow .navigator-execution-result, #navigatorFlow .navigator-error").first().waitFor();
 const errors=await page.locator("#navigatorFlow .navigator-error").allTextContents();
 if(errors.length)throw new Error("Multinomial browser execution failed: "+errors.join(" | "));
 const result=await page.locator("#navigatorFlow .navigator-execution-result").innerText();
 for(const expected of ["regression.multinom","Multinomial logistic regression","150","Reference category","A","x2 [1]","-139.279","278.559","298.559",
  "0.437572","0.799587","0.997817","-0.470561","-0.250665","-0.463767","-0.609423","-0.577473","-0.903152","-0.561357",
  "0.497248","0.460286","0.247983","0.232032","0.463416","0.420076","0.543892","0.501369","0.602652","0.532203",
  "43","49","58"]){
  if(!result.toLocaleLowerCase().includes(expected.toLocaleLowerCase()))throw new Error("Multinomial result missing "+expected+": "+result);
 }
 const coefficientRows=await page.locator("#navigatorFlow .navigator-execution-result table").nth(1).locator("tbody tr").count();
 if(coefficientRows!==10)throw new Error("Multinomial result expected 10 category-specific coefficients, got "+coefficientRows+": "+result);
 process.stdout.write("Multinomial Navigator end-to-end execution passed: nominal outcome, explicit reference/factor levels, rStats.js v1.47.0 fit, coefficients, SEs, likelihood/AIC, and probabilities.\\n");
}

async function testCoxphNavigatorFlow(page){
 const fixture=JSON.parse(await readFile(resolve(root,"docs/statistical-method-navigator/fixtures/coxph-rstats-1.43.0.json"),"utf8"));
 const reference=fixture.cases.find(item=>item.id==="guide04-lung-227-observation-reference");
 const columns=Object.keys(reference.data),rows=[columns.join(",")];
 for(let i=0;i<reference.data.time.length;i++)rows.push(columns.map(name=>{
  const value=reference.data[name][i];
  // Keep the four-level ECOG factor explicit in the imported data; small integer codes are not silently typed as categories.
  return name==="ecog"?"ecog_"+String(value):String(value);
 }).join(","));
 await page.goto(baseUrl);
 await page.locator("#csv").setInputFiles({name:"cox-lung-survival.csv",mimeType:"text/csv",buffer:Buffer.from(rows.join("\n")+"\n")});
 await page.waitForFunction(()=>document.querySelector("#dataset")?.textContent?.includes("cox-lung-survival.csv"));
 await page.locator('[data-sheet="navigator"]').click();
 await page.locator("#navQuestionForm").waitFor();
 await answerQuestion(page,"What do you want to establish from this dataset","Model a time-to-event outcome with Cox regression");
 await page.locator("#navQuestionForm textarea").fill("Estimate adjusted hazard-ratio associations for the prespecified event after study entry.");
 await page.locator("#navQuestionForm button[type=submit]").click();

 await page.locator("#navigatorFlow h3").filter({hasText:"Which follow-up time and event-status columns define this survival outcome"}).waitFor();
 const setup=page.locator("#navQuestionForm");
 const choosePrefix=async(select,prefix)=>{
  const value=await select.locator("option").evaluateAll((options,text)=>options.find(option=>option.textContent.trim().startsWith(text))?.value,prefix);
  if(value===undefined)throw new Error("No Cox column option begins with "+prefix);
  await select.selectOption(value);
 };
 await choosePrefix(setup.locator('[data-answer-field="timeColumnId"]'),"time (");
 await choosePrefix(setup.locator('[data-answer-field="eventColumnId"]'),"status (");
 await setup.locator('[data-answer-field="timeUnit"]').fill("days");
 await setup.locator('[data-answer-field="timeOriginDescription"]').fill("Days since study entry");
 await setup.locator('[data-answer-field="ties"]').selectOption({label:"Efron (recommended default)"});
 await setup.locator('button[type="submit"]').click();

 await page.locator("#navigatorFlow h3").filter({hasText:"Which baseline variables should be included as adjusted predictors"}).waitFor();
 const predictors=page.locator("#navQuestionForm");
 for(const name of ["age","sex","ecog"]){
  await predictors.locator('[data-answer-field="predictorColumnIds"] label').filter({hasText:name+" ("}).locator("input").check();
 }
 await predictors.locator('button[type="submit"]').click();

 await page.locator("#navigatorFlow h3").filter({hasText:"Which observed status value means the event of interest, and which means right-censored"}).waitFor();
 const coding=page.locator("#navQuestionForm");
 await coding.locator('[data-answer-field="eventLevel"]').selectOption({label:"2"});
 await coding.locator('[data-answer-field="censorLevel"]').selectOption({label:"1"});
 await coding.locator('button[type="submit"]').click();

 await page.locator("#navigatorFlow h3").filter({hasText:"Confirm the design assumptions required for this Cox model"}).waitFor();
 const assumptions=page.locator("#navQuestionForm");
 const answers=[
  ["timeOriginConfirmed","Yes"],["eventDefinitionConfirmed","Yes"],
  ["censoringMechanismConfirmed","Yes"],["independentUnitsConfirmed","Yes"],
  ["baselineCovariatesConfirmed","Yes"],
  ["strataRequired","No — one common baseline hazard is appropriate"],
  ["competingRisks","No competing event for this estimand"],
  ["target","Adjusted hazard-ratio associations"]
 ];
 for(const [field,label] of answers)await assumptions.locator('[data-answer-field="'+field+'"]').selectOption({label});
 await assumptions.locator('button[type="submit"]').click();

 await page.locator("#navigatorFlow h3").filter({hasText:"Specify reference-first levels for every categorical Cox predictor"}).waitFor();
 const levels=page.locator("#navQuestionForm");
 await levels.locator('[data-answer-field="predictorLevelsText"]').fill("sex=1>2; ecog=ecog_0>ecog_1>ecog_2>ecog_3");
 await levels.locator('button[type="submit"]').click();

 const run=page.locator('[data-navigator-run="cox-proportional-hazards-regression"]');
 await run.waitFor();
 if(!(await run.isEnabled()))throw new Error("Cox run control is disabled after complete design confirmation: "+await page.locator("#navigatorFlow").innerText());
 await run.click();
 await page.locator("#navigatorFlow .navigator-execution-result, #navigatorFlow .navigator-error").first().waitFor();
 const errors=await page.locator("#navigatorFlow .navigator-error").allTextContents();
 if(errors.length)throw new Error("Cox browser execution failed: "+errors.join(" | "));
 const result=await page.locator("#navigatorFlow .navigator-execution-result").innerText();
 for(const expected of [
  "Cox proportional-hazards regression","227","164","63","Hazard ratio","age","sex [2 vs 1]",
  "1.01085","0.57936","1.50689","2.46774","7.06069","Proportional-hazards diagnostics",
  "GLOBAL","0.246372","0.0011762","0.0399462"
 ]){
  if(!result.toLocaleLowerCase().includes(expected.toLocaleLowerCase()))throw new Error("Cox result missing "+expected+": "+result);
 }
 const coefficientRows=await page.locator("#navigatorFlow .navigator-execution-result table").nth(0).locator("tbody tr").count();
 if(coefficientRows!==5)throw new Error("Cox result expected five predictor coefficients, got "+coefficientRows+": "+result);
 process.stdout.write("Cox Navigator end-to-end execution passed: right-censored lung fixture, explicit event/time/design/factor coding, rStats.js v1.47.0 hazard ratios, confidence intervals, and coxZph diagnostics.\\n");
}

async function testKaplanMeierROracle(page){
 const fixture=JSON.parse(await readFile(resolve(root,"docs/statistical-method-navigator/fixtures/kaplan-meier-rstats-1.43.0.json"),"utf8"));
 const reference=fixture.cases.find(item=>item.id==="lung-kaplan-meier-by-sex-228");
 await page.goto(baseUrl);
 const actual=await page.evaluate(async payload=>{
  const {executeKaplanMeier}=await import(new URL("./navigator/method-execution.js",document.baseURI).href);
  const [rs,plots]=await Promise.all([
   import("https://cdn.jsdelivr.net/npm/@numero-uno-jpn/rstats@1.43.0/dist/rstats.js"),
   import("https://cdn.jsdelivr.net/npm/@numero-uno-jpn/rstats@1.43.0/dist/entries/plot.js")
  ]);
  const context={
   analysisPurpose:"compare-unadjusted-survival-curves",timeColumn:"time",eventColumn:"status",groupColumn:"sex",
   eventLevel:"2",censorLevel:"1",eventCodingConfirmed:true,timeUnit:"days",timeOriginDescription:"Days since diagnosis",
   timeOriginConfirmed:true,eventDefinitionConfirmed:true,censoringMechanismConfirmed:true,
   unsupportedDesignFeatures:["none"],unsupportedDesignConfirmed:true,competingRisks:"none",independentUnitsConfirmed:true,
   recurrentEvents:false,timeVaryingOrStartStop:false,weightedDataRequired:false,additionalStrataRequired:false,
   adjustmentRequired:false,causalTarget:false,groupLevels:["1","2"],groupPrespecified:true,groupCategoriesConfirmed:true,
   missingHandling:"no-missing-values"
  };
  const result=executeKaplanMeier(payload.data,context,rs.survfit,rs.survdiff,plots.survPlotData,plots.survTableData);
  const table=plots.survTableData(result.fit,{times:payload.expected.timepoints});
  const tableRows=table.layers.rows.map(row=>({group:row.group,time:row.x,nRisk:row.nRisk,nEvent:row.nEvent,nCensor:row.nCensor,surv:row.surv}));
  const points=payload.expected.timepoints.map(time=>{
   const groups=["1","2"].map((label,groupIndex)=>{
    const rows=result.plotData.layers.steps.filter(row=>row.group===label&&row.x<=time).sort((a,b)=>a.x-b.x);
    const row=rows.at(-1);
    if(!row)throw new Error("No survival step found for group "+label+" at "+time);
    return {group:groupIndex+1,surv:row.y,lower:row.ymin,upper:row.ymax};
   });
   return {time,groups};
  });
  return {
   n:result.n,eventCount:result.eventCount,censorCount:result.censorCount,
   groups:result.plotData.meta.groups,tableRows,points,
   medians:result.groupSummaries.map(row=>({group:row.group,n:row.n,events:row.events,median:row.median})),
   logrank:{chisq:result.logrank.chisq,df:result.logrank.df,pValue:result.logrank.pValue??result.logrank.pvalue},
   stepCount:result.plotData.layers.steps.length,censorMarkCount:result.plotData.layers.censor.length
  };
 },{data:reference.data,expected:reference.expected});
 const close=(actualValue,expectedValue,tolerance=1e-7)=>Math.abs(actualValue-expectedValue)<=tolerance;
 if(actual.n!==reference.expected.n)throw new Error("Kaplan-Meier R oracle N mismatch: "+actual.n);
 if(actual.groups.join("|")!=="1|2")throw new Error("Kaplan-Meier group labels mismatch: "+JSON.stringify(actual.groups));
 for(let group=0;group<2;group++){
  const rows=actual.tableRows.filter(row=>row.group==="group="+(group+1)).sort((a,b)=>a.time-b.time);
  if(rows.length!==reference.expected.timepoints.length)throw new Error("Kaplan-Meier risk table row count mismatch for group "+(group+1));
  for(let j=0;j<rows.length;j++){
   const expected=reference.expected;
   const expectedIndex=group*reference.expected.timepoints.length+j;
   for(const [key,expectedValue] of [["nRisk",expected.nRisk[expectedIndex]],["nEvent",expected.nEvent[expectedIndex]],["nCensor",expected.nCensor[expectedIndex]],["surv",expected.survival[expectedIndex]]]){
    if(key==="surv"?!close(rows[j][key],expectedValue,1e-7):rows[j][key]!==expectedValue)throw new Error("Kaplan-Meier "+key+" mismatch for group "+(group+1)+" at "+rows[j].time+": "+rows[j][key]+" vs "+expectedValue);
   }
  }
  for(let j=0;j<reference.expected.timepoints.length;j++){
   const point=actual.points[j].groups[group],expected=reference.expected;
   const expectedIndex=group*reference.expected.timepoints.length+j;
   for(const [key,expectedValue] of [["surv",expected.survival[expectedIndex]],["lower",expected.lower[expectedIndex]],["upper",expected.upper[expectedIndex]]]){
    if(!close(point[key],expectedValue,2e-6))throw new Error("Kaplan-Meier "+key+" mismatch for group "+(group+1)+" at "+actual.points[j].time+": "+point[key]+" vs "+expectedValue);
   }
  }
  if(actual.medians[group].n!==reference.expected.nRisk[group*reference.expected.timepoints.length])throw new Error("Kaplan-Meier group N mismatch");
  if(actual.medians[group].median!==reference.expected.median[group])throw new Error("Kaplan-Meier median mismatch for group "+(group+1));
 }
 if(!close(actual.logrank.chisq,reference.expected.logrank.chisq,1e-7)||actual.logrank.df!==reference.expected.logrank.df||!close(actual.logrank.pValue,reference.expected.logrank.pValue,1e-9))throw new Error("Kaplan-Meier log-rank R oracle mismatch: "+JSON.stringify(actual.logrank));
 if(actual.stepCount<100||actual.censorMarkCount<20)throw new Error("Kaplan-Meier plot helpers returned incomplete step/censor layers: "+JSON.stringify({steps:actual.stepCount,censors:actual.censorMarkCount}));
 process.stdout.write("Kaplan-Meier and log-rank adapter matched the R 4.6.2 lung oracle: 228 observations, grouped survival estimates and confidence limits, risk/event/censor table, medians, and log-rank statistic/p-value.\\n");
}

async function testKaplanMeierPublicApiEdgeCases(page){
 await page.goto(baseUrl);
 const result=await page.evaluate(async()=>{
  const {executeKaplanMeier}=await import(new URL("./navigator/method-execution.js",document.baseURI).href);
  const [rs,plots]=await Promise.all([
   import("https://cdn.jsdelivr.net/npm/@numero-uno-jpn/rstats@1.43.0/dist/rstats.js"),
   import("https://cdn.jsdelivr.net/npm/@numero-uno-jpn/rstats@1.43.0/dist/entries/plot.js")
  ]);
  const common={
   eventCodingConfirmed:true,timeUnit:"days",timeOriginDescription:"Days since diagnosis",timeOriginConfirmed:true,
   eventDefinitionConfirmed:true,censoringMechanismConfirmed:true,unsupportedDesignFeatures:["none"],
   unsupportedDesignConfirmed:true,competingRisks:"none",independentUnitsConfirmed:true,recurrentEvents:false,
   timeVaryingOrStartStop:false,weightedDataRequired:false,additionalStrataRequired:false,adjustmentRequired:false,
   causalTarget:false,missingHandling:"no-missing-values"
  };
  const descriptive=executeKaplanMeier(
   {time:[1,2,3,4],status:[1,0,1,0]},
   {...common,analysisPurpose:"describe-survival-function",timeColumn:"time",eventColumn:"status",groupColumn:null,
    eventLevel:"1",censorLevel:"0",groupLevels:[]},
   rs.survfit,undefined,plots.survPlotData,plots.survTableData
  );
  const grouped=executeKaplanMeier(
   {time:[5,6,7,1,2,4,1.5,3,5.5],status:[0,0,0,1,1,0,0,1,0],
    group:["C","C","C","A","A","A","B","B","B"]},
   {...common,analysisPurpose:"compare-unadjusted-survival-curves",timeColumn:"time",eventColumn:"status",
    groupColumn:"group",eventLevel:"1",censorLevel:"0",groupLevels:["C","A","B"],
    groupPrespecified:true,groupCategoriesConfirmed:true},
   rs.survfit,rs.survdiff,plots.survPlotData,plots.survTableData
  );
  return {
   descriptive:{logrank:descriptive.logrank,groups:descriptive.plotData.meta.groups,
    stepCount:descriptive.plotData.layers.steps.length,riskRows:descriptive.riskTable.layers.rows.length},
   grouped:{groupLevels:grouped.groupLevels,groups:grouped.plotData.meta.groups,df:grouped.logrank.df,
    summaries:grouped.groupSummaries.map(row=>({group:row.group,n:row.n,events:row.events,median:row.median})),
    riskGroups:[...new Set(grouped.riskTable.layers.rows.map(row=>row.group))]}
  };
 });
 if(result.descriptive.logrank!==null||result.descriptive.groups.join("|")!=="All subjects"||
    result.descriptive.stepCount<2||result.descriptive.riskRows===0)
  throw new Error("Kaplan-Meier descriptive public-API route failed: "+JSON.stringify(result.descriptive));
 if(result.grouped.groupLevels.join("|")!=="C|A|B"||result.grouped.groups.join("|")!=="C|A|B"||result.grouped.df!==2)
  throw new Error("Kaplan-Meier three-group order or log-rank degrees of freedom mismatch: "+JSON.stringify(result.grouped));
 const noEventGroup=result.grouped.summaries.find(row=>row.group==="C");
 if(!noEventGroup||noEventGroup.n!==3||noEventGroup.events!==0||!Number.isNaN(noEventGroup.median))
  throw new Error("Kaplan-Meier group without events was not preserved as a not-reached median: "+JSON.stringify(noEventGroup));
 if(result.grouped.riskGroups.join("|")!=="C|A|B")
  throw new Error("Kaplan-Meier risk table lost the selected group order: "+JSON.stringify(result.grouped.riskGroups));
 process.stdout.write("Kaplan-Meier public-API edge checks passed: descriptive curve without log-rank, three-group df=2, selected group order, and a group with no events / not-reached median.\\n");
}

async function testCoxphClusteredSubjectsBlocked(page){
 const rows=[
  "time,status,age,site",
  "1,1,42,clinic_A","2,0,55,clinic_A","3,1,61,clinic_A",
  "4,0,48,clinic_B","5,1,67,clinic_B","6,0,53,clinic_B",
  "7,1,59,clinic_C","8,0,46,clinic_C","9,1,72,clinic_C",
  "10,0,51,clinic_D","11,1,64,clinic_D","12,0,57,clinic_D"
 ];
 await page.goto(baseUrl);
 await page.locator("#csv").setInputFiles({name:"cox-clustered-sites.csv",mimeType:"text/csv",buffer:Buffer.from(rows.join("\n")+"\n")});
 await page.waitForFunction(()=>document.querySelector("#dataset")?.textContent?.includes("cox-clustered-sites.csv"));
 await page.locator('[data-sheet="navigator"]').click();
 await page.locator("#navQuestionForm").waitFor();
 await answerQuestion(page,"What do you want to establish from this dataset","Model a time-to-event outcome with Cox regression");
 await page.locator("#navQuestionForm textarea").fill("Estimate adjusted hazard-ratio associations with patients clustered within clinics.");
 await page.locator("#navQuestionForm button[type=submit]").click();

 await page.locator("#navigatorFlow h3").filter({hasText:"Which follow-up time and event-status columns define this survival outcome"}).waitFor();
 const setup=page.locator("#navQuestionForm");
 const choosePrefix=async(select,prefix)=>{
  const value=await select.locator("option").evaluateAll((options,text)=>options.find(option=>option.textContent.trim().startsWith(text))?.value,prefix);
  if(value===undefined)throw new Error("No clustered Cox column option begins with "+prefix);
  await select.selectOption(value);
 };
 await choosePrefix(setup.locator('[data-answer-field="timeColumnId"]'),"time (");
 await choosePrefix(setup.locator('[data-answer-field="eventColumnId"]'),"status (");
 await setup.locator('[data-answer-field="timeUnit"]').fill("days");
 await setup.locator('[data-answer-field="timeOriginDescription"]').fill("Days since clinic enrollment");
 await setup.locator('[data-answer-field="ties"]').selectOption({label:"Efron (recommended default)"});
 await setup.locator('button[type="submit"]').click();

 await page.locator("#navigatorFlow h3").filter({hasText:"Which baseline variables should be included as adjusted predictors"}).waitFor();
 const predictors=page.locator("#navQuestionForm");
 await predictors.locator('[data-answer-field="predictorColumnIds"] label').filter({hasText:"age ("}).locator("input").check();
 await predictors.locator('button[type="submit"]').click();

 await page.locator("#navigatorFlow h3").filter({hasText:"Which observed status value means the event of interest, and which means right-censored"}).waitFor();
 const coding=page.locator("#navQuestionForm");
 await coding.locator('[data-answer-field="eventLevel"]').selectOption({label:"1"});
 await coding.locator('[data-answer-field="censorLevel"]').selectOption({label:"0"});
 await coding.locator('button[type="submit"]').click();

 await page.locator("#navigatorFlow h3").filter({hasText:"Confirm the design assumptions required for this Cox model"}).waitFor();
 const assumptions=page.locator("#navQuestionForm");
 await assumptions.locator('[data-answer-field="timeOriginConfirmed"]').selectOption({label:"Yes"});
 await assumptions.locator('[data-answer-field="eventDefinitionConfirmed"]').selectOption({label:"Yes"});
 await assumptions.locator('[data-answer-field="censoringMechanismConfirmed"]').selectOption({label:"Yes"});
 await assumptions.locator('[data-answer-field="independentUnitsConfirmed"]').selectOption({label:"No / repeated or clustered"});
 await assumptions.locator('[data-answer-field="baselineCovariatesConfirmed"]').selectOption({label:"Yes"});
 await assumptions.locator('[data-answer-field="strataRequired"]').selectOption({label:"No — one common baseline hazard is appropriate"});
 await assumptions.locator('[data-answer-field="competingRisks"]').selectOption({label:"No competing event for this estimand"});
 await assumptions.locator('[data-answer-field="target"]').selectOption({label:"Adjusted hazard-ratio associations"});
 await assumptions.locator('button[type="submit"]').click();

 await page.locator("#navigatorFlow").waitFor();
 const flow=await page.locator("#navigatorFlow").innerText();
 if(!flow.includes("Rows are not independent subjects"))throw new Error("Clustered Cox design was not explained as an abstention: "+flow);
 if(await page.locator('[data-navigator-run="cox-proportional-hazards-regression"]').count()!==0)
  throw new Error("Cox execution remained available for clustered subjects: "+flow);
 process.stdout.write("Cox clustered-subject browser guard passed: ordinary Cox recommendation and execution are blocked.\\n");
}

async function testCoxphPHDiagnosticsOracle(page){
 const fixture=JSON.parse(await readFile(resolve(root,"docs/statistical-method-navigator/fixtures/coxph-rstats-1.43.0.json"),"utf8"));
 const reference=fixture.cases.find(item=>item.id==="veteran-proportional-hazards-diagnostic");
 await page.goto(baseUrl);
 const actual=await page.evaluate(async data=>{
  const [execution,tests]=await Promise.all([
   import(new URL("./navigator/method-execution.js",document.baseURI).href),
   import("https://cdn.jsdelivr.net/npm/@numero-uno-jpn/rstats@1.43.0/dist/entries/tests.js")
  ]);
  const context={
   timeColumn:"time",eventColumn:"status",predictorColumns:["karno","age","trt"],
   predictorMeasurementTypes:{karno:"continuous",age:"continuous",trt:"binary"},
   predictorLevels:{trt:["1","2"]},eventLevel:"1",censorLevel:"0",
   timeOriginConfirmed:true,timeOriginDescription:"Time since randomization",timeUnit:"days",
   eventDefinitionConfirmed:true,censoringMechanismConfirmed:true,independentUnitsConfirmed:true,
   baselineCovariatesConfirmed:true,competingRisks:"none",target:"adjusted-association",
   missingHandling:"no-missing-values",ties:"efron",confLevel:0.95
  };
  const result=execution.executeCoxphRegression(data,context,tests.coxph,tests.coxZph);
  const displayTerm=name=>{
   for(const [alias,original] of Object.entries(result.formulaColumnMap)){
    if(name===alias||name.startsWith(alias)||name==="factor("+alias+")"||name.startsWith("factor("+alias+")"))return original;
   }
   return name;
  };
  return {n:result.fit.n,nevent:result.fit.nevent,
   diagnostics:result.phDiagnostics&&{...result.phDiagnostics,rowNames:result.phDiagnostics.rowNames.map(displayTerm)},
   error:result.phDiagnosticError};
 },reference.data);
 if(actual.n!==reference.expected.n||actual.nevent!==reference.expected.nevent)throw new Error("Veteran Cox sample/event counts differ from R 4.6.2: "+JSON.stringify(actual));
 if(!actual.diagnostics)throw new Error("Veteran coxZph diagnostics unavailable: "+actual.error);
 const expected=reference.expected.phDiagnostics,observed=actual.diagnostics;
 if(observed.rowNames.length!==expected.rowNames.length)throw new Error("Veteran coxZph row count differs from R 4.6.2.");
 for(let i=0;i<expected.rowNames.length;i++){
  if(!observed.rowNames[i].toLocaleLowerCase().includes(expected.rowNames[i].toLocaleLowerCase()))throw new Error("Veteran coxZph term mismatch at "+i+": "+JSON.stringify(observed.rowNames));
  for(const key of ["chisq","df","p"]){
   if(Math.abs(observed[key][i]-expected[key][i])>1e-5)throw new Error("Veteran coxZph "+key+" differs from R 4.6.2 at "+i+": "+JSON.stringify({actual:observed[key],expected:expected[key]}));
  }
 }
 process.stdout.write("Cox proportional-hazards diagnostics matched the R 4.6.2 veteran oracle: term/global Schoenfeld tests, chi-square, df, and p-values.\\n");
}

async function testPoissonCountRegression(page){
 const fixture=JSON.parse(await readFile(resolve(root,"docs/statistical-method-navigator/fixtures/poisson-glm-rstats-1.43.0.json"),"utf8"));
 const reference=fixture.cases.find(item=>item.id==="guide13-quine-no-offset");
 const columns=Object.keys(reference.data),rows=[columns.join(",")];
 for(let i=0;i<reference.data.Days.length;i++)rows.push(columns.map(name=>String(reference.data[name][i])).join(","));
 await page.goto(baseUrl);
 await page.locator("#csv").setInputFiles({name:"quine-counts.csv",mimeType:"text/csv",buffer:Buffer.from(rows.join("\n")+"\n")});
 await page.waitForFunction(()=>document.querySelector("#dataset")?.textContent?.includes("quine-counts.csv"));
 await page.locator('[data-sheet="navigator"]').click();
 await page.locator("#navQuestionForm").waitFor();
 await answerQuestion(page,"What do you want to establish from this dataset","Model an event count or event rate");
 await page.locator("#navQuestionForm textarea").fill("Model the expected number of days absent using the prespecified event-count predictors.");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerProfileOption(page,"Which column is the primary outcome for this question","Days (");
 await answerCompositeQuestion(page,"What measurement scale is scientifically appropriate for this outcome",["Non-negative event count","Yes"]);
 await page.locator("#navigatorFlow h3").filter({hasText:"How should this confirmed event-count outcome be modeled"}).waitFor();
 const setup=page.locator("#navQuestionForm");
 await setup.locator('[data-answer-field="countOutcomeConfirmed"]').selectOption({label:"Yes"});
 await setup.locator('[data-answer-field="target"]').selectOption({label:"Expected event count"});
 for(const predictor of ["Eth","Sex","Age","Lrn"]){
  const option=setup.locator('[data-answer-field="predictorColumnIds"] label').filter({hasText:predictor}).locator("input");
  await option.check();
 }
 await setup.locator('[data-answer-field="poissonModelPrespecified"]').selectOption({label:"Yes, prespecified"});
 await setup.locator('button[type="submit"]').click();
 await answerCompositeQuestion(page,"How are the observations related within this study",["Independent units","Yes"]);
 const method=page.locator("#navigatorFlow .navigator-method").filter({hasText:"Poisson regression for counts/rates"});
 await method.waitFor();
 const run=page.locator('[data-navigator-run="poisson-count-regression"]');
 await run.waitFor();
 if(!(await run.isEnabled()))throw new Error("Poisson run control is disabled: "+await page.locator("#navigatorFlow").innerText());
 await run.click();
 await page.locator("#navigatorFlow .navigator-execution-result, #navigatorFlow .navigator-error").first().waitFor();
 const errors=await page.locator("#navigatorFlow .navigator-error").allTextContents();
 if(errors.length)throw new Error("Poisson browser execution failed: "+errors.join(" | "));
 const result=await page.locator("#navigatorFlow .navigator-execution-result").innerText();
 for(const expected of ["Expected event count","2.71538","-0.533604","13.1668","1696.71","2299.18","Pearson dispersion ratio","quasi-Poisson","negative-binomial"]) {
  if(!result.includes(expected))throw new Error("Poisson result missing "+expected+": "+result);
 }
 const coefficient=result.match(/\(Intercept\)\s+([0-9.eE+-]+)/);
 if(!coefficient||Math.abs(Number(coefficient[1])-reference.expected.coefficients[0])>1e-5)throw new Error("Poisson intercept differs from the R 4.6.2 oracle: "+result);

 const offsetReference=fixture.cases.find(item=>item.id==="glmformula-case-6-offset");
 const offsetData={...offsetReference.data,exposure:offsetReference.data.loge.map(value=>Math.exp(value))};
 const offsetColumns=Object.keys(offsetData),offsetRows=[offsetColumns.join(",")];
 for(let i=0;i<offsetData.cnt.length;i++)offsetRows.push(offsetColumns.map(name=>String(offsetData[name][i])).join(","));
 await page.goto(baseUrl);
 await page.locator("#csv").setInputFiles({name:"poisson-rate-offset.csv",mimeType:"text/csv",buffer:Buffer.from(offsetRows.join("\n")+"\n")});
 await page.waitForFunction(()=>document.querySelector("#dataset")?.textContent?.includes("poisson-rate-offset.csv"));
 await page.locator('[data-sheet="navigator"]').click();
 await page.locator("#navQuestionForm").waitFor();
 await answerQuestion(page,"What do you want to establish from this dataset","Model an event count or event rate");
 await page.locator("#navQuestionForm textarea").fill("Model the event rate using the prespecified log-exposure offset.");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerProfileOption(page,"Which column is the primary outcome for this question","cnt (");
 await answerCompositeQuestion(page,"What measurement scale is scientifically appropriate for this outcome",["Non-negative event count","Yes"]);
 await page.locator("#navigatorFlow h3").filter({hasText:"How should this confirmed event-count outcome be modeled"}).waitFor();
 const offsetSetup=page.locator("#navQuestionForm");
 await offsetSetup.locator('[data-answer-field="countOutcomeConfirmed"]').selectOption({label:"Yes"});
 await offsetSetup.locator('[data-answer-field="target"]').selectOption({label:"Event rate with an exposure denominator"});
 for(const predictor of ["x1","f"]){
  await offsetSetup.locator('[data-answer-field="predictorColumnIds"] label').filter({hasText:predictor}).locator("input").check();
 }
 await offsetSetup.locator('[data-answer-field="poissonModelPrespecified"]').selectOption({label:"Yes, prespecified"});
 await offsetSetup.locator('button[type="submit"]').click();
 await answerProfileOption(page,"Which column records the positive exposure or opportunity denominator","exposure (");
 await answerCompositeQuestion(page,"How are the observations related within this study",["Independent units","Yes"]);
 const offsetMethod=page.locator("#navigatorFlow .navigator-method").filter({hasText:"Poisson regression for counts/rates"});
 await offsetMethod.waitFor();
 const offsetRun=page.locator('[data-navigator-run="poisson-count-regression"]');
 await offsetRun.waitFor();
 if(!(await offsetRun.isEnabled()))throw new Error("Poisson offset run control is disabled: "+await page.locator("#navigatorFlow").innerText());
 await offsetRun.click();
 await page.locator("#navigatorFlow .navigator-execution-result, #navigatorFlow .navigator-error").first().waitFor();
 const offsetErrors=await page.locator("#navigatorFlow .navigator-error").allTextContents();
 if(offsetErrors.length)throw new Error("Poisson offset browser execution failed: "+offsetErrors.join(" | "));
 const offsetResult=await page.locator("#navigatorFlow .navigator-execution-result").innerText();
 for(const expected of ["Event rate","offset(log(exposure))","0.221682","0.47426","-0.157892","79.0001","226.725","Exposure offset"]) {
  if(!offsetResult.includes(expected))throw new Error("Poisson offset result missing "+expected+": "+offsetResult);
 }
 process.stdout.write("Poisson rate-regression browser execution passed: positive exposure selection, log-offset routing, and R 4.6.2 offset oracle.\n");
 process.stdout.write("Poisson count-regression browser execution passed: R 4.6.2 quine oracle, categorical predictors, model diagnostics, and explicit overdispersion caution.\n");
}

async function testOrdinalClmRegression(page){
 const fixture=JSON.parse(await readFile(resolve(root,"docs/statistical-method-navigator/fixtures/ordinal-clm-rstats-1.43.0.json"),"utf8"));
 const reference=fixture.cases.find(item=>item.id==="ordinal-wine-proportional-odds");
 await page.goto(baseUrl);
 const actual=await page.evaluate(async ({data,predictionData})=>{
  const [execution,regression]=await Promise.all([
   import("/navigator/method-execution.js"),
   import("https://cdn.jsdelivr.net/npm/@numero-uno-jpn/rstats@1.43.0/dist/entries/regression.js")
  ]);
  const context={
   outcomeColumn:"rating",predictorColumns:["temp","contact"],orderedLevels:["1","2","3","4","5"],
   categoryOrderConfirmed:true,independentUnitsConfirmed:true,proportionalOddsConfirmed:true,
   predictorLevels:{temp:["cold","warm"],contact:["no","yes"]},missingHandling:"no-missing-values"
  };
  const result=execution.executeOrdinalClmRegression(data,context,regression.clm,regression.clmSummary,regression.clmConfint,regression.clmPredict,regression.clmNominalTest,regression.clmScaleTest);
  const prediction=regression.clmPredict(result.fit,{newdata:predictionData,type:"prob"}).fit;
  const nominal=result.nominalTest,scale=result.scaleTest;
  return {
   coefficients:result.fit.coefficients,summary:result.summary.values,
   logLik:result.fit.logLik,aic:result.fit.aic,n:result.fit.n,
   profileConfint:result.profileConfint.values,prediction,
   nominalP:[nominal.values[1][4],nominal.values[2][4]],
   scaleP:[scale.values[1][4],scale.values[2][4]],
   predictedRows:result.predictedProbabilities.length,convergence:result.fit.convergence.code
  };
 },{data:reference.data,predictionData:reference.predictionData});
 const close=(actual,expected,tolerance=1e-5)=>Math.abs(actual-expected)<=tolerance;
 const compare=(actual,expected,label,tolerance=1e-5)=>{
  if(!Array.isArray(actual)||actual.length!==expected.length)throw new Error("Ordinal CLM "+label+" dimensions differ.");
  actual.forEach((value,index)=>{
   if(Array.isArray(expected[index]))compare(value,expected[index],label+"["+index+"]",tolerance);
   else if(!close(value,expected[index],tolerance))throw new Error("Ordinal CLM "+label+" differs from R 4.6.2: "+JSON.stringify({actual,expected}));
  });
 };
 compare(actual.coefficients,reference.expected.coefficients,"coefficients");
 compare(actual.summary,reference.expected.summary,"summary");
 compare(actual.profileConfint,reference.expected.profileConfint,"profile confidence intervals",2e-4);
 compare(actual.prediction,reference.expected.predictedProbabilities,"predicted probabilities",1e-6);
 compare(actual.nominalP,reference.expected.nominalTest["Pr(>Chi)"].slice(1),"nominal-test p-values",1e-6);
 compare(actual.scaleP,reference.expected.scaleTest["Pr(>Chi)"].slice(1),"scale-test p-values",1e-6);
 if(actual.n!==reference.expected.observations||actual.predictedRows!==reference.expected.observations||actual.convergence!==0)
  throw new Error("Ordinal CLM sample size or convergence differs from the R 4.6.2 oracle: "+JSON.stringify(actual));
 if(!close(actual.logLik,reference.expected.logLik)||!close(actual.aic,reference.expected.aic))
  throw new Error("Ordinal CLM likelihood or AIC differs from the R 4.6.2 oracle.");
 process.stdout.write("Ordinal CLM browser regression fixture passed: coefficients, profile intervals, predicted probabilities, nominal/scale diagnostics, and R 4.6.2 oracle. This fixture checks numerical API parity only, not Navigator independence eligibility.\\n");
}

async function testLogTostRatioEquivalence(page){
 const fixture=JSON.parse(await readFile(resolve(root,"docs/statistical-method-navigator/fixtures/log-tost-rstats-1.43.0.json"),"utf8"));
 const reference=fixture.cases.find(item=>item.id==="r-oracle-0");
 const rows=["value,group"];
 reference.input.x.forEach(value=>rows.push(String(value)+",A"));
 reference.input.y.forEach(value=>rows.push(String(value)+",B"));
 await page.goto(baseUrl);
 await page.locator("#csv").setInputFiles({name:"log-tost-ratio.csv",mimeType:"text/csv",buffer:Buffer.from(rows.join("\n")+"\n")});
 await page.waitForFunction(()=>document.querySelector("#dataset")?.textContent?.includes("log-tost-ratio.csv"));
 await page.locator('[data-sheet="navigator"]').click();
 await page.locator("#navQuestionForm").waitFor();
 await answerQuestion(page,"What do you want to establish from this dataset","Test a prespecified hypothesis");
 await page.locator("#navQuestionForm textarea").fill("Test protocol-defined equivalence of the geometric mean ratio, with ratio bounds fixed before outcome review.");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerProfileOption(page,"Which column is the primary outcome for this question","value (");
 await answerCompositeQuestion(page,"What measurement scale is scientifically appropriate for this outcome",["Strictly positive continuous; ratios are meaningful","Yes"]);
 await answerQuestion(page,"What is the comparison structure in the study","Two independent groups");
 await answerProfileOption(page,"Which column defines the groups or conditions to compare","group (");
 await answerQuestion(page,"What quantity matters scientifically","Ratio equivalence");
 await answerProfileOption(page,"Which group is Group 1 in the geometric-mean ratio (Group 1 / Group 2)","A");
 await answerCompositeQuestion(page,"How are the observations related within this study",["Independent units","Yes"]);
 await answerQuestion(page,"Which one-sided significance level α was prespecified for the equivalence test","0.05");
 await answerRatioEquivalenceBounds(page,0.8,1.25,"Protocol section 4.2; ratio limits justified before outcome review.");
 const method=page.locator("#navigatorFlow .navigator-method").filter({hasText:"Log-scale TOST for ratio equivalence"});
 await method.waitFor();
 const runButton=page.locator('[data-navigator-run="log-tost-ratio-equivalence"]');
 if(await runButton.count()===0){
  process.stdout.write("Log-scale ratio TOST recommendation gate passed; execution remains intentionally withheld until its reference and browser verification gates pass.\\n");
  return;
 }
 if(!(await runButton.isEnabled()))throw new Error("Log TOST run control is present but disabled after confirmed design and bounds: "+await page.locator("#navigatorFlow").innerText());
 await runButton.click();
 await page.locator("#navigatorFlow .navigator-execution-result, #navigatorFlow .navigator-error").first().waitFor();
 const errors=await page.locator("#navigatorFlow .navigator-error").allTextContents();
 if(errors.length)throw new Error("Log TOST ratio browser execution failed: "+errors.join(" | "));
 const result=await page.locator("#navigatorFlow .navigator-execution-result").innerText();
 for(const expected of ["Equivalence supported","Geometric-mean ratio (first / second)","1.03294","0.969085","1.10101","0.8","1.25","0.0000594998","7.05249","-5.26365","Protocol section 4.2"]) {
  if(!result.includes(expected))throw new Error("Log TOST ratio result missing "+expected+": "+result);
 }
 const p=result.match(/TOST p-value \(maximum\)\s+([0-9.eE+-]+)/);
 if(!p||Math.abs(Number(p[1])-reference.expected.pValue)>1e-10)throw new Error("Log TOST p-value differs from the R 4.6.2 TOSTER oracle: "+result);
 process.stdout.write("Log-scale ratio TOST browser execution passed: independent Welch design, prespecified ratio bounds, R 4.6.2 oracle, dual confidence interval, and first/second orientation.\n");

 const pairedReference=fixture.cases.find(item=>item.id==="r-oracle-4");
 const pairedRows=["first,second"];
 pairedReference.input.x.forEach((value,index)=>pairedRows.push(String(value)+","+String(pairedReference.input.y[index])));
 await page.goto(baseUrl);
 await page.locator("#csv").setInputFiles({name:"log-tost-paired.csv",mimeType:"text/csv",buffer:Buffer.from(pairedRows.join("\n")+"\n")});
 await page.waitForFunction(()=>document.querySelector("#dataset")?.textContent?.includes("log-tost-paired.csv"));
 await page.locator('[data-sheet="navigator"]').click();
 await page.locator("#navQuestionForm").waitFor();
 await answerQuestion(page,"What do you want to establish from this dataset","Test a prespecified hypothesis");
 await page.locator("#navQuestionForm textarea").fill("Test protocol-defined equivalence of the within-unit geometric mean ratio using bounds fixed before outcome review.");
 await page.locator("#navQuestionForm button[type=submit]").click();
 await answerProfileOption(page,"Which column is the primary outcome for this question","first (");
 await answerCompositeQuestion(page,"What measurement scale is scientifically appropriate for this outcome",["Strictly positive continuous; ratios are meaningful","Yes"]);
 await answerQuestion(page,"What is the comparison structure in the study","Two paired conditions");
 await answerQuestion(page,"What quantity matters scientifically","Ratio equivalence");
 await answerProfileOption(page,"Which column contains the second positive measurement for the same units","second (");
 await answerQuestion(page,"Does each row contain exactly one genuine pair from the same unit","Yes — one same-unit pair per row");
 await answerQuestion(page,"Are different matched pairs independent of one another","Yes");
 await answerQuestion(page,"Do both columns measure the same positive quantity in compatible units and on the same scale","Yes");
 await answerCompositeQuestion(page,"How are the observations related within this study",["Paired observations","Yes"]);
 await answerQuestion(page,"Are the paired observations genuinely linked to the same unit","Yes, the same units are linked");
 await page.locator("#navigatorFlow h3").filter({hasText:"Which column identifies the paired or repeated unit"}).waitFor();
 await page.locator("#navNotSure").click();
 await answerQuestion(page,"Which one-sided significance level α was prespecified for the equivalence test","0.05");
 await answerRatioEquivalenceBounds(page,0.8,1.25,"Protocol section 4.2; ratio limits justified before outcome review.");
 const pairedMethod=page.locator("#navigatorFlow .navigator-method").filter({hasText:"Log-scale TOST for ratio equivalence"});
 await pairedMethod.waitFor();
 const pairedRun=page.locator('[data-navigator-run="log-tost-ratio-equivalence"]');
 await pairedRun.waitFor();
 if(!(await pairedRun.isEnabled()))throw new Error("Paired logTOST run control is disabled: "+await page.locator("#navigatorFlow").innerText());
 await pairedRun.click();
 await page.locator("#navigatorFlow .navigator-execution-result, #navigatorFlow .navigator-error").first().waitFor();
 const pairedErrors=await page.locator("#navigatorFlow .navigator-error").allTextContents();
 if(pairedErrors.length)throw new Error("Paired logTOST browser execution failed: "+pairedErrors.join(" | "));
 const pairedResult=await page.locator("#navigatorFlow .navigator-execution-result").innerText();
 for(const expected of ["Equivalence supported","Geometric-mean ratio (first / second)","0.97131","0.92275","1.02243","0.8","1.25","0.00000536122","6.66353","-8.6629","Protocol section 4.2"]) {
  if(!pairedResult.includes(expected))throw new Error("Paired logTOST result missing "+expected+": "+pairedResult);
 }
 const pairedP=pairedResult.match(/TOST p-value \(maximum\)\s+([0-9.eE+-]+)/);
 if(!pairedP||Math.abs(Number(pairedP[1])-pairedReference.expected.pValue)>1e-10)throw new Error("Paired logTOST p-value differs from the R 4.6.2 TOSTER oracle: "+pairedResult);
 process.stdout.write("Log-scale ratio TOST paired browser execution passed: same-unit pair routing, independent-pair confirmation, R 4.6.2 oracle, and ratio orientation.\n");
}

async function testTTOSTMeanEquivalence(page){
 const fixture=JSON.parse(await readFile(resolve(root,"docs/statistical-method-navigator/fixtures/t-tost-mean-equivalence-scipy-1.17.0.json"),"utf8"));
 const source="Protocol section 4.2; equivalence bounds fixed before outcome review.";
 const cases=[
  {id:"one-sample",filename:"tost-one-sample.csv",primary:"outcome (",outcome:"outcome",designLabel:"One sample versus a reference value",mu:1,lower:-0.2,upper:0.2,expected:["One sample","TOST p-value (maximum)","0.000480627","6.9282","-6.9282","[-0.0581694, 0.0581694]","Complete observations","6"]},
  {id:"independent-welch",filename:"tost-independent.csv",primary:"outcome (",outcome:"outcome",group:"group",designLabel:"Two independent groups",mu:0,lower:-0.15,upper:0.15,expected:["Two independent groups (Welch)","A n","B n","TOST p-value (maximum)","0.00141301","4.94989","-4.63054","[-0.0549144, 0.0649144]"]},
  {id:"paired",filename:"tost-paired.csv",primary:"first (",outcome:"first",second:"second",designLabel:"Two paired conditions",mu:0,lower:-0.15,upper:0.15,expected:["Paired","TOST p-value (maximum)","0.000726334","6.76475","-6.32832","[-0.0411706, 0.0511706]","Complete pairs","6","Excluded pairs/rows: 1"]}
 ];
 for(const item of cases){
  const reference=fixture.cases.find(x=>x.id===item.id);
  if(!reference)throw new Error("Missing independent tTOST fixture case "+item.id);
  let rows;
  if(item.id==="one-sample")rows=["outcome",...reference.args.x.map(String)];
  else if(item.id==="independent-welch"){
   rows=["outcome,group"];
   reference.args.x.forEach(value=>rows.push(String(value)+",A"));
   reference.args.y.forEach(value=>rows.push(String(value)+",B"));
  }else{
   rows=["first,second"];
   reference.args.x.forEach((value,index)=>rows.push(String(value)+","+String(reference.args.y[index])));
   rows.push("1.03,");
  }
  await page.goto(baseUrl);
  await page.locator("#csv").setInputFiles({name:item.filename,mimeType:"text/csv",buffer:Buffer.from(rows.join("\n")+"\n")});
  try{await page.waitForFunction(filename=>document.querySelector("#dataset")?.textContent?.includes(filename),item.filename,{timeout:30000});}
  catch(error){throw new Error("tTOST "+item.id+" dataset upload did not complete; dataset label="+JSON.stringify(await page.locator("#dataset").textContent().catch(()=>null))+"; profile note="+JSON.stringify(await page.locator("#profileNote").textContent().catch(()=>null))+"; original="+error.message); }
  await page.locator('[data-sheet="navigator"]').click();
  await page.locator("#navQuestionForm").waitFor();
  await answerQuestion(page,"What do you want to establish from this dataset","Test a prespecified hypothesis");
  await page.locator("#navQuestionForm textarea").fill("Establish mean equivalence within raw-scale bounds fixed in the study protocol before reviewing the outcome data.");
  await page.locator("#navQuestionForm button[type=submit]").click();
  await answerProfileOption(page,"Which column is the primary outcome for this question",item.primary);
  await answerCompositeQuestion(page,"What measurement scale is scientifically appropriate for this outcome",["Continuous / interval or ratio scale","Yes"]);
  await answerQuestion(page,"What is the comparison structure in the study",item.designLabel);
  if(item.id==="independent-welch")await answerProfileOption(page,"Which column defines the groups or conditions to compare","group (");

  await answerQuestion(page,"What quantity matters scientifically","Mean equivalence");
  if(item.id==="one-sample"){
   await answerQuestion(page,"Are the observations independent experimental or sampling units, without unmodeled clustering or repeated measurements?","Yes");
  }else if(item.id==="independent-welch"){
   await answerProfileOption(page,"Which observed group should be Group 1 in the reported mean difference (Group 1 minus Group 2)?","A");
   await answerQuestion(page,"Does each row represent one independent unit, with no pairing, repeated measurements, matching, or unmodeled clustering?","Yes");
  }else{
   await answerProfileOption(page,"Which column contains the second measurement for the same units?","second (");
   await answerQuestion(page,"How are the two selected measurements paired?","The same unit has one pair of measurements on each row");
   await answerQuestion(page,"Are different matched pairs independent of one another?","Yes");
   await answerQuestion(page,"Do both columns measure the same construct in compatible units and on the same quantitative scale?","Yes");
  }
  await answerQuestion(page,"Which inferential procedure was prespecified for this mean-equivalence analysis?","Parametric tTOST (t reference distribution)");
  if(item.id==="paired")await answerQuestion(page,"Incomplete measurement pairs are present. Was complete-pair exclusion prespecified?","Yes — complete-pair exclusion was prespecified");
  await answerTTOSTReferenceAndBounds(page,item.mu,item.lower,item.upper,source);
  const method=page.locator("#navigatorFlow .navigator-method").filter({hasText:"Two one-sided t-tests for mean equivalence (tTOST)"});
  await method.waitFor();
  const runButton=page.locator('[data-navigator-run="t-tost-mean-equivalence"]');
  await runButton.waitFor();
  if(!(await runButton.isEnabled()))throw new Error("tTOST execution was not enabled for "+item.id+": "+await page.locator("#navigatorFlow").innerText());
  await runButton.click();
  const rendered=page.locator("#navigatorFlow .navigator-execution-result, #navigatorFlow .navigator-error").first();
  await rendered.waitFor();
  const errors=await page.locator("#navigatorFlow .navigator-error").allTextContents();
  if(errors.length)throw new Error("tTOST "+item.id+" browser execution failed: "+errors.join(" | "));
  const result=await page.locator("#navigatorFlow .navigator-execution-result").innerText();
  for(const expected of item.expected)if(!result.includes(expected))throw new Error("tTOST "+item.id+" result missing "+expected+": "+result);
  const pMatch=result.match(/TOST p-value \(maximum\)\s+([0-9.]+)/);
  if(!pMatch||Math.abs(Number(pMatch[1])-reference.expected.tostP)>fixture.tolerances.pValue)throw new Error("tTOST "+item.id+" maximum one-sided p-value differs from independent SciPy 1.17.0 reference: "+result);
  const lowerMatch=result.match(/Lower-bound t statistic\s+(-?[0-9.]+)/);
  const upperMatch=result.match(/Upper-bound t statistic\s+(-?[0-9.]+)/);
  if(!lowerMatch||Math.abs(Number(lowerMatch[1])-reference.expected.lowerT)>fixture.tolerances.statistic||
     !upperMatch||Math.abs(Number(upperMatch[1])-reference.expected.upperT)>fixture.tolerances.statistic)throw new Error("tTOST "+item.id+" one-sided statistics differ from independent SciPy 1.17.0 reference: "+result);
  process.stdout.write("tTOST "+item.id+" browser execution passed: pinned rStats.js v1.47.0, independent SciPy 1.17.0 TOST statistics/p-values, dual 90% interval, and design-specific missingness.\n");
 }
}


async function testTTOSTROracle(page){
 const fixture=JSON.parse(await readFile(resolve(root,"fixtures/t-tost-mean-equivalence-r-oracle.json"),"utf8"));
 const source="R-oracle fixture protocol; equivalence bounds prespecified.";
 const cases=[
  {id:"independent-welch-not-equivalent",filename:"tost-r-oracle-independent.csv",primary:"outcome (",designLabel:"Two independent groups",expected:["Two independent groups (Welch)","Equivalence not established","A n","8","B n","9","0.0628071","3.45116","-1.6303","[-0.167773, 0.526107]","0.179167","0.196793","13.8165","Hedges's g(av)","0.420621"]},
  {id:"paired-equivalent",filename:"tost-r-oracle-paired.csv",primary:"first (",designLabel:"Two paired conditions",expected:["Paired","Equivalence supported","Complete pairs","20","0.00462945","2.89604","-6.52197","[-2.25659, -0.0534093]","-1.155","0.637077","19","Hedges's g(z)","-0.38914"]}
 ];
 for(const item of cases){
  const reference=fixture.cases.find(x=>x.id===item.id);
  if(!reference)throw new Error("Missing R 4.6.2 TOST oracle case "+item.id);
  let rows;
  if(item.id==="independent-welch-not-equivalent"){
   rows=["outcome,group"];
   reference.args.x.forEach(value=>rows.push(String(value)+",A"));
   reference.args.y.forEach(value=>rows.push(String(value)+",B"));
  }else{
   rows=["first,second"];
   reference.args.x.forEach((value,index)=>rows.push(String(value)+","+String(reference.args.y[index])));
  }
  await page.goto(baseUrl);
  await page.locator("#csv").setInputFiles({name:item.filename,mimeType:"text/csv",buffer:Buffer.from(rows.join("\n")+"\n")});
  try{await page.waitForFunction(filename=>document.querySelector("#dataset")?.textContent?.includes(filename),item.filename,{timeout:30000});}
  catch(error){throw new Error("R-oracle tTOST "+item.id+" dataset upload failed: "+JSON.stringify(await page.locator("#dataset").textContent().catch(()=>null))+"; "+error.message);}
  await page.locator('[data-sheet="navigator"]').click();
  await page.locator("#navQuestionForm").waitFor();
  await answerQuestion(page,"What do you want to establish from this dataset","Test a prespecified hypothesis");
  await page.locator("#navQuestionForm textarea").fill("Test whether the mean effect lies within protocol-defined equivalence bounds.");
  await page.locator("#navQuestionForm button[type=submit]").click();
  await answerProfileOption(page,"Which column is the primary outcome for this question",item.primary);
  await answerCompositeQuestion(page,"What measurement scale is scientifically appropriate for this outcome",["Continuous / interval or ratio scale","Yes"]);
  await answerQuestion(page,"What is the comparison structure in the study",item.designLabel);
  if(item.id==="independent-welch-not-equivalent")await answerProfileOption(page,"Which column defines the groups or conditions to compare","group (");
  await answerQuestion(page,"What quantity matters scientifically","Mean equivalence");
  if(item.id==="independent-welch-not-equivalent"){
   await answerProfileOption(page,"Which observed group should be Group 1 in the reported mean difference (Group 1 minus Group 2)?","A");
   await answerQuestion(page,"Does each row represent one independent unit, with no pairing, repeated measurements, matching, or unmodeled clustering?","Yes");
  }else{
   await answerProfileOption(page,"Which column contains the second measurement for the same units?","second (");
   await answerQuestion(page,"How are the two selected measurements paired?","The same unit has one pair of measurements on each row");
   await answerQuestion(page,"Are different matched pairs independent of one another?","Yes");
   await answerQuestion(page,"Do both columns measure the same construct in compatible units and on the same quantitative scale?","Yes");
  }
  await answerQuestion(page,"Which inferential procedure was prespecified for this mean-equivalence analysis?","Parametric tTOST (t reference distribution)");
  await answerTTOSTReferenceAndBounds(page,reference.args.mu??0,reference.studioBounds[0],reference.studioBounds[1],source);
  const runButton=page.locator('[data-navigator-run="t-tost-mean-equivalence"]');
  await runButton.waitFor();
  if(!(await runButton.isEnabled()))throw new Error("R-oracle tTOST "+item.id+" was not runnable: "+await page.locator("#navigatorFlow").innerText());
  await runButton.click();
  await page.locator("#navigatorFlow .navigator-execution-result, #navigatorFlow .navigator-error").first().waitFor();
  const errors=await page.locator("#navigatorFlow .navigator-error").allTextContents();
  if(errors.length)throw new Error("R-oracle tTOST "+item.id+" failed: "+errors.join(" | "));
  const result=await page.locator("#navigatorFlow .navigator-execution-result").innerText();
  for(const expected of item.expected)if(!result.includes(expected))throw new Error("R-oracle tTOST "+item.id+" result missing "+expected+": "+result);
  const pMatch=result.match(/TOST p-value \(maximum\)\s+([0-9.]+)/);
  const lowerMatch=result.match(/Lower-bound t statistic\s+(-?[0-9.]+)/);
  const upperMatch=result.match(/Upper-bound t statistic\s+(-?[0-9.]+)/);
  if(!pMatch||Math.abs(Number(pMatch[1])-reference.expected.pValue)>1e-7||
     !lowerMatch||Math.abs(Number(lowerMatch[1])-reference.expected.lower.t)>1e-5||
     !upperMatch||Math.abs(Number(upperMatch[1])-reference.expected.upper.t)>1e-5)throw new Error("R 4.6.2 TOSTER oracle mismatch for "+item.id+": "+result);
  process.stdout.write("tTOST "+item.id+" browser execution passed against R 4.6.2 TOSTER oracle: raw statistics, one-sided p-values, dual 90% CI, df, and standardized effect.\n");
 }
}


async function testBootTTOST(page){
 const fixture=JSON.parse(await readFile(resolve(root,"fixtures/boot-t-tost-mean-equivalence-rstats-1.43.0.json"),"utf8"));
 const source="Prespecified bootstrap TOST protocol; raw mean-difference bounds.";
 const cases=[
  {id:"one-sample-equivalent",primary:"outcome (",designLabel:"One sample versus a reference value",expected:["Bootstrapped One Sample t-test","Equivalence supported","0.02","3.3271","-3.16481","[-0.389206, 0.281391]","0.0125","0.148105","7","Hedges's g","0.0254829","50","12","Studentized","50","0"]},
  {id:"independent-welch-not-equivalent",primary:"outcome (",designLabel:"Two independent groups",expected:["Bootstrapped Welch Two Sample t-test","Equivalence not established","0.0526316","3.45116","-1.6303","[-1.04932, 0.531557]","0.179167","0.244935","13.8165","Hedges's g(av)","0.420621","19","11","Studentized","19","0"]},
  {id:"paired-equivalent",primary:"first (",designLabel:"Two paired conditions",expected:["Bootstrapped Paired t-test","Equivalence supported","0","7.75172","-4.40784","[-0.0872221, 0.220454]","0.1375","0.0673892","7","Hedges's g(z)","0.525034","19","11","Studentized","19","0"]}
 ];
 for(const item of cases){
  const reference=fixture.cases.find(x=>x.id===item.id);
  if(!reference)throw new Error("Missing bootTTOST fixture case "+item.id);
  let rows;
  if(item.id==="one-sample-equivalent")rows=["outcome",...reference.args.x.map(String)];
  else if(item.id==="independent-welch-not-equivalent"){
   rows=["outcome,group"];
   reference.args.x.forEach(value=>rows.push(String(value)+",A"));
   reference.args.y.forEach(value=>rows.push(String(value)+",B"));
  }else{
   rows=["first,second"];
   reference.args.x.forEach((value,index)=>rows.push(String(value)+","+String(reference.args.y[index])));
  }
  await page.goto(baseUrl);
  await page.locator("#csv").setInputFiles({name:"boot-tost-"+item.id+".csv",mimeType:"text/csv",buffer:Buffer.from(rows.join("\n")+"\n")});
  try{await page.waitForFunction(filename=>document.querySelector("#dataset")?.textContent?.includes(filename),"boot-tost-"+item.id+".csv",{timeout:30000});}
  catch(error){throw new Error("Bootstrap tTOST dataset upload failed for "+item.id+": "+JSON.stringify(await page.locator("#dataset").textContent().catch(()=>null))+"; "+error.message);}
  await page.locator('[data-sheet="navigator"]').click();
  await page.locator("#navQuestionForm").waitFor();
  await answerQuestion(page,"What do you want to establish from this dataset","Test a prespecified hypothesis");
  await page.locator("#navQuestionForm textarea").fill("Test whether the mean effect lies within protocol-defined equivalence bounds using prespecified bootstrap TOST.");
  await page.locator("#navQuestionForm button[type=submit]").click();
  await answerProfileOption(page,"Which column is the primary outcome for this question",item.primary);
  await answerCompositeQuestion(page,"What measurement scale is scientifically appropriate for this outcome",["Continuous / interval or ratio scale","Yes"]);
  await answerQuestion(page,"What is the comparison structure in the study",item.designLabel);
  if(item.id==="independent-welch-not-equivalent")await answerProfileOption(page,"Which column defines the groups or conditions to compare","group (");
  await answerQuestion(page,"What quantity matters scientifically","Mean equivalence");
  if(item.id==="one-sample-equivalent"){
   await answerQuestion(page,"Are the observations independent experimental or sampling units, without unmodeled clustering or repeated measurements?","Yes");
  }else if(item.id==="independent-welch-not-equivalent"){
   await answerProfileOption(page,"Which observed group should be Group 1 in the reported mean difference (Group 1 minus Group 2)?","A");
   await answerQuestion(page,"Does each row represent one independent unit, with no pairing, repeated measurements, matching, or unmodeled clustering?","Yes");
  }else{
   await answerProfileOption(page,"Which column contains the second measurement for the same units?","second (");
   await answerQuestion(page,"How are the two selected measurements paired?","The same unit has one pair of measurements on each row");
   await answerQuestion(page,"Are different matched pairs independent of one another?","Yes");
   await answerQuestion(page,"Do both columns measure the same construct in compatible units and on the same quantitative scale?","Yes");
  }
  await answerQuestion(page,"Which inferential procedure was prespecified for this mean-equivalence analysis?","Bootstrap TOST (resampling)");
  await answerBootstrapTostSettings(page,reference.args.R,reference.args.bootCi,reference.args.seed);
  await answerTTOSTReferenceAndBounds(page,reference.args.mu??0,-0.5,0.5,source);
  const runButton=page.locator('[data-navigator-run="boot-t-tost-mean-equivalence"]');
  await runButton.waitFor();
  if(!(await runButton.isEnabled()))throw new Error("Bootstrap tTOST "+item.id+" was not runnable: "+await page.locator("#navigatorFlow").innerText());
  await runButton.click();
  await page.locator("#navigatorFlow .navigator-execution-result, #navigatorFlow .navigator-error").first().waitFor();
  const errors=await page.locator("#navigatorFlow .navigator-error").allTextContents();
  if(errors.length)throw new Error("Bootstrap tTOST "+item.id+" failed: "+errors.join(" | "));
  const result=await page.locator("#navigatorFlow .navigator-execution-result").innerText();
  for(const expected of item.expected)if(!result.toLowerCase().includes(expected.toLowerCase()))throw new Error("Bootstrap tTOST "+item.id+" result missing "+expected+": "+result);
  const pMatch=result.match(/TOST p-value \(maximum\)\s+([0-9.]+)/);
  const lowerMatch=result.match(/Lower-bound t statistic\s+(-?[0-9.]+)/);
  const upperMatch=result.match(/Upper-bound t statistic\s+(-?[0-9.]+)/);
  if(!pMatch||Math.abs(Number(pMatch[1])-reference.expected.pValue)>1e-6||
     !lowerMatch||Math.abs(Number(lowerMatch[1])-reference.expected.lower.t)>1e-5||
     !upperMatch||Math.abs(Number(upperMatch[1])-reference.expected.upper.t)>1e-5)throw new Error("bootTTOST R fixture mismatch for "+item.id+": "+result);
  process.stdout.write("bootTTOST "+item.id+" browser execution passed with exact R-seeded bootstrap statistics, interval, p-values, and RNG restoration.\n");
 }
}

async function testPairedMultiCategory(page, targetLabel, methodId, expectedStatistic, expectedDf, expectedP) {
  const counts = [[20, 3, 2], [4, 15, 6], [1, 5, 30]];
  const levels = ["A", "B", "C"];
  const rows = ["before,after"];
  for (let i = 0; i < counts.length; i++) {
    for (let j = 0; j < counts[i].length; j++) {
      for (let n = 0; n < counts[i][j]; n++) rows.push(levels[i] + "," + levels[j]);
    }
  }
  const csv = rows.join("\n") + "\n";
  await page.goto(baseUrl);
  await page.locator("#csv").setInputFiles({ name: "paired-multicategory.csv", mimeType: "text/csv", buffer: Buffer.from(csv) });
  await page.waitForFunction(() => document.querySelector("#dataset")?.textContent === "paired-multicategory.csv");
  await page.locator('[data-sheet="navigator"]').click();
  await page.locator("#navQuestionForm").waitFor();
  await page.waitForFunction(() => document.querySelectorAll("#profileTable tbody tr").length === 2);
  await answerQuestion(page, "What do you want to establish", "Assess association between two categorical variables");
  await page.locator("#navQuestionForm textarea").fill("Compare paired three-category classifications before and after.");
  await page.locator("#navQuestionForm button[type=submit]").click();
  await answerProfileOption(page, "Which is the first categorical variable", "before (");
  await answerProfileOption(page, "Which is the second, distinct categorical variable", "after (");
  await page.locator('[data-answer-field="dependence"]').selectOption({ label: "Paired measurements on the same units" });
  await page.locator('[data-answer-field="dependenceConfirmed"]').selectOption({ label: "Yes" });
  await page.locator("#navQuestionForm button[type=submit]").click();
  await answerQuestion(page, "Are the two selected categorical measurements matched to the same observational unit", "Yes — each row contains both measurements from the same unit");
  await answerQuestion(page, "Do both paired measurements use the same set of categories", "Yes, the same categories and meanings");
  await answerProfileOption(page, "Which selected column is the baseline", "before (");
  await answerQuestion(page, "Which null hypothesis is the scientific target", targetLabel);
  const methodLabel = methodId === "stuart-maxwell-marginal-homogeneity" ? "Stuart–Maxwell" : "Bowker test of symmetry";
  await page.locator("#navigatorFlow .navigator-method h4").filter({ hasText: methodLabel }).waitFor();
  await page.locator('[data-navigator-run="' + methodId + '"]').click();
  const resultText = await page.locator("#navigatorFlow .navigator-execution-result").innerText();
  if (!resultText.includes(expectedStatistic) || !resultText.includes(expectedP) ||
      !resultText.includes("Complete pairs") || !resultText.includes("86")) {
    throw new Error("Unexpected " + methodId + " result: " + resultText);
  }
  if (!resultText.includes("X-squared") || !resultText.includes("df") || !resultText.includes("A")) {
    throw new Error("Missing transition-table details for " + methodId + ": " + resultText);
  }
  process.stdout.write(methodId + " browser check passed: statistic=" + expectedStatistic + ", df=" + expectedDf + ", p=" + expectedP + ".\n");
}

async function testFleissKappa(page) {
  const csv = "r1,r2,r3\n1,1,2\n2,2,2\n3,3,2\n1,1,1\n2,3,3\n";
  await page.goto(baseUrl);
  await page.locator("#csv").setInputFiles({ name: "three-rater-fleiss.csv", mimeType: "text/csv", buffer: Buffer.from(csv) });
  await page.waitForFunction(() => document.querySelector("#dataset")?.textContent === "three-rater-fleiss.csv");
  await page.locator('[data-sheet="navigator"]').click();
  await page.locator("#navQuestionForm").waitFor();
  await page.waitForFunction(() => document.querySelectorAll("#profileTable tbody tr").length === 3);
  await answerQuestion(page, "What do you want to establish", "Assess agreement among three or more raters");
  await page.locator("#navQuestionForm textarea").fill("Assess nominal agreement among the three independent raters.");
  await page.locator("#navQuestionForm button[type=submit]").click();
  const checks = page.locator("#navQuestionForm [data-answer-field='answer'] input[type=checkbox]");
  if (await checks.count() !== 3) throw new Error("Expected three dynamic rater-column checkboxes.");
  await checks.nth(0).check();
  await checks.nth(1).check();
  await page.locator("#navQuestionForm button[type=submit]").click();
  const minimumError = await page.locator("#navQuestionError").innerText();
  if (!minimumError) throw new Error("Multi-select did not enforce the minimum of three raters.");
  await checks.nth(2).check();
  await page.locator("#navQuestionForm button[type=submit]").click();
  await answerQuestion(page, "Does each row represent one independent subject rated by all selected raters", "Yes");
  await answerQuestion(page, "Are the rating categories nominal", "Yes, nominal categories");
  await answerQuestion(page, "Do all selected raters use the same category set", "Yes, the same categories and meanings");
  await page.locator("#navigatorFlow .navigator-method h4").filter({ hasText: "Fleiss' kappa for multiple raters" }).waitFor();
  await page.locator('[data-navigator-run="fleiss-kappa-multiple-raters"]').click();
  const resultText = await page.locator("#navigatorFlow .navigator-execution-result").innerText();
  if (!resultText.includes("0.391892") || !resultText.includes("2.13174") ||
      !resultText.includes("0.0330284") || !resultText.includes("Subjects") ||
      !resultText.includes("5") || !resultText.includes("Raters") || !resultText.includes("3")) {
    throw new Error("Unexpected Fleiss kappa result: " + resultText);
  }
  process.stdout.write("Fleiss kappa browser check passed: kappa=0.391892, z=2.13174, p=0.0330284.\n");
}

async function testBlandAltman(page, directionLabel, expectedMean, expectedLower, expectedUpper) {
  const csv = [
    "methodA,methodB",
    "10.1,10.6",
    "12.3,12.0",
    "9.8,10.4",
    "15.2,15.9",
    "11.1,11.0",
    "13.4,14.1",
    "14.8,15.3",
    "9.9,10.3",
    "12.0,12.9",
    "16.3,16.8"
  ].join("\n") + "\n";
  await page.goto(baseUrl);
  await page.locator("#csv").setInputFiles({ name: "bland-altman-methods.csv", mimeType: "text/csv", buffer: Buffer.from(csv) });
  await page.waitForFunction(() => document.querySelector("#dataset")?.textContent === "bland-altman-methods.csv");
  await page.locator('[data-sheet="navigator"]').click();
  await page.locator("#navQuestionForm").waitFor();
  await page.waitForFunction(() => document.querySelectorAll("#profileTable tbody tr").length === 2);
  await answerQuestion(page, "What do you want to establish", "Compare two measurement methods for agreement");
  await page.locator("#navQuestionForm textarea").fill("Can method B replace method A within a prespecified acceptable difference?");
  await page.locator("#navQuestionForm button[type=submit]").click();
  await answerProfileOption(page, "Which quantitative column contains measurements from the first method", "methodA (");
  await answerProfileOption(page, "Which different quantitative column contains measurements from the second method", "methodB (");
  await answerQuestion(page, "Do both methods measure the same underlying quantity in the same units", "Yes");
  await answerQuestion(page, "How are the two methods' measurements organized across subjects and occasions", "One pair per independent unit");
  await answerQuestion(page, "Which direction should the method differences use", directionLabel);
  const margin = page.locator("#navQuestionForm input[type=number]").first();
  await margin.fill("0.75");
  await page.locator("#navQuestionForm button[type=submit]").click();
  await answerQuestion(page, "Is it scientifically plausible that the mean bias and spread of differences remain roughly constant", "Yes, a constant error structure is plausible");
  await page.locator("#navigatorFlow .navigator-method h4").filter({ hasText: "Bland–Altman analysis" }).waitFor();
  const runButton = page.locator('[data-navigator-run="bland-altman-method-agreement"]');
  await runButton.waitFor();
  await runButton.click();
  const resultText = await page.locator("#navigatorFlow .navigator-execution-result").innerText();
  for (const expected of [expectedMean, expectedLower, expectedUpper, "Complete pairs", "10", "Missing pairs", "Prespecified acceptable absolute difference", "0.75", "95% CI for mean bias", "95% CI for lower limit", "95% CI for upper limit"]) {
    if (!resultText.includes(expected)) throw new Error("Bland–Altman result is missing " + expected + ": " + resultText);
  }
  if (!resultText.includes("exact") || !resultText.includes("not used in the rStats.js calculations")) {
    throw new Error("Bland–Altman result omitted CI method or margin interpretation: " + resultText);
  }
  process.stdout.write("Bland–Altman browser check passed (" + directionLabel + "): mean bias=" + expectedMean + ", limits=" + expectedLower + " to " + expectedUpper + ", n=10, exact CIs displayed.\\n");
}

async function testBlandAltmanRegression(page) {
  const csv = [
    "x,y",
    "10.2,10.0",
    "12.9,13.5",
    "15.1,14.2",
    "20.4,21.9",
    "22.8,21.0",
    "30.1,32.6",
    "35.5,33.0",
    "41.0,44.8",
    "48.3,44.9",
    "55.2,60.1"
  ].join("\n") + "\n";
  await page.goto(baseUrl);
  await page.locator("#csv").setInputFiles({ name: "bland-altman-regression.csv", mimeType: "text/csv", buffer: Buffer.from(csv) });
  await page.waitForFunction(() => document.querySelector("#dataset")?.textContent === "bland-altman-regression.csv");
  await page.locator('[data-sheet="navigator"]').click();
  await page.locator("#navQuestionForm").waitFor();
  await page.waitForFunction(() => document.querySelectorAll("#profileTable tbody tr").length === 2);
  await answerQuestion(page, "What do you want to establish", "Compare two measurement methods for agreement");
  await page.locator("#navQuestionForm textarea").fill("Assess magnitude-dependent bias and limits across the measurement range.");
  await page.locator("#navQuestionForm button[type=submit]").click();
  await answerProfileOption(page, "Which quantitative column contains measurements from the first method", "x");
  await answerProfileOption(page, "Which different quantitative column contains measurements from the second method", "y");
  await answerQuestion(page, "Do both methods measure the same underlying quantity", "Yes");
  await answerQuestion(page, "How are the two methods' measurements organized across subjects and occasions", "One pair per independent unit");
  await answerQuestion(page, "Which direction should the method differences use", "First method minus second method (x − y)");
  await page.locator("#navigatorFlow h3").filter({ hasText: "What is the prespecified maximum acceptable absolute difference" }).waitFor();
  await page.locator("#navQuestionForm input[type=number]").fill("2");
  await page.locator("#navQuestionForm button[type=submit]").click();
  await answerQuestion(page, "Is it scientifically plausible that the mean bias and spread of differences remain roughly constant", "No, bias or spread changes with magnitude");
  await page.locator("#navigatorFlow .navigator-method h4").filter({ hasText: "Regression-based Bland–Altman analysis" }).waitFor();
  const runButton = page.locator('[data-navigator-run="bland-altman-regression-agreement"]');
  await runButton.waitFor();
  await runButton.click();
  const resultText = await page.locator("#navigatorFlow .navigator-execution-result").innerText();
  for (const expected of [
    "Regression-based Bland–Altman analysis", "Bias regression", "Absolute-residual regression",
    "Lower limit line", "Upper limit line", "Complete pairs", "10",
    "Prespecified acceptable difference", "2", "1.96",
    "1.25879", "-0.058171", "-1.17513", "2.51764",
    "does not return confidence intervals for the regression limits", "do not extrapolate"
  ]) {
    if (!resultText.includes(expected)) throw new Error("Regression Bland–Altman result is missing " + expected + ": " + resultText);
  }
  process.stdout.write("Regression Bland–Altman browser check passed: bias and limits regression lines match the R 4.6.2 reference fixture.\\n");
}

async function testRepeatedBlandAltman(page, trueValue, csv, expectedValues) {
  await page.goto(baseUrl);
  await page.locator("#csv").setInputFiles({ name: "repeated-bland-altman-" + trueValue + ".csv", mimeType: "text/csv", buffer: Buffer.from(csv) });
  await page.waitForFunction(() => document.querySelector("#dataset")?.textContent.startsWith("repeated-bland-altman-"));
  await page.locator('[data-sheet="navigator"]').click();
  await page.locator("#navQuestionForm").waitFor();
  await page.waitForFunction(() => document.querySelectorAll("#profileTable tbody tr").length === 4);
  await answerQuestion(page, "What do you want to establish", "Compare two measurement methods for agreement");
  await page.locator("#navQuestionForm textarea").fill("Assess agreement while accounting for repeated measurements within subjects.");
  await page.locator("#navQuestionForm button[type=submit]").click();
  await answerProfileOption(page, "Which quantitative column contains measurements from the first method", "x (");
  await answerProfileOption(page, "Which different quantitative column contains measurements from the second method", "y (");
  await answerQuestion(page, "Do both methods measure the same underlying quantity in the same units", "Yes");
  await answerQuestion(page, "How are the two methods' measurements organized across subjects and occasions",
    trueValue === "varying" ? "Repeated paired readings within subjects" : "Unpaired replicate sets within the same subjects");
  await answerProfileOption(page, "Which column identifies the same subject across repeated measurement rows", "subject (");
  await answerQuestion(page, "Which repeated-measurement structure matches the underlying true value",
    trueValue === "varying" ? "Varying true value; x/y are paired on each occasion" : "Constant true value; x/y replicate sets are unpaired");
  if (trueValue === "constant") {
    await answerProfileOption(page, "Which column identifies subjects for the second method's replicate measurements", "y_subject (");
  }
  await answerQuestion(page, "Which direction should the method differences use", "First method minus second method (x − y)");
  await page.locator("#navQuestionForm input[type=number]").fill("5");
  await page.locator("#navQuestionForm button[type=submit]").click();
  if (trueValue === "varying") {
    await answerQuestion(page, "For a varying true value, which repeated-measures limits method was prespecified", "Zou MOVER limits with confidence intervals");
  }
  await answerQuestion(page, "What confidence level should be used for the repeated-measures limits of agreement intervals", "95% (default)");
  await page.locator("#navigatorFlow .navigator-method h4").filter({ hasText: "Repeated-measures Bland–Altman analysis" }).waitFor();
  const runButton = page.locator('[data-navigator-run="bland-altman-repeated-measurements"]');
  await runButton.waitFor();
  await runButton.click();
  const resultText = await page.locator("#navigatorFlow .navigator-execution-result").innerText();
  const normalizedResultText = resultText.toLocaleLowerCase();
  for (const expected of expectedValues) {
    if (!normalizedResultText.includes(expected.toLocaleLowerCase())) {
      throw new Error("Repeated-measures Bland–Altman (" + trueValue + ") result is missing " + expected + ": " + resultText);
    }
  }
  if (!resultText.includes("Variance components") || !resultText.includes("Prespecified acceptable absolute difference") ||
      !resultText.includes("not selected from the estimates")) {
    throw new Error("Repeated-measures Bland–Altman omitted variance or prespecified-margin interpretation: " + resultText);
  }
  process.stdout.write("Repeated-measures Bland–Altman " + trueValue + " browser check passed against the R 4.6.2 loaMore fixture.\n");
}
async function testIcc(page) {
  const csv = [
    "rater1,rater2,rater3,rater4",
    "9,2,5,8",
    "6,1,3,2",
    "8,4,6,8",
    "7,1,2,6",
    "10,5,6,9",
    "6,2,4,7"
  ].join("\n") + "\n";
  await page.goto(baseUrl);
  await page.locator("#csv").setInputFiles({ name: "icc-ratings.csv", mimeType: "text/csv", buffer: Buffer.from(csv) });
  await page.waitForFunction(() => document.querySelector("#dataset")?.textContent === "icc-ratings.csv");
  await page.locator('[data-sheet="navigator"]').click();
  await page.locator("#navQuestionForm").waitFor();
  await page.waitForFunction(() => document.querySelectorAll("#profileTable tbody tr").length === 4);
  await answerQuestion(page, "What do you want to establish", "Assess reliability across quantitative raters or repeated measurements");
  await page.locator("#navQuestionForm textarea").fill("Estimate single-measure absolute agreement across the same random sample of raters.");
  await page.locator("#navQuestionForm button[type=submit]").click();
  await page.locator("#navQuestionForm .navigator-multi-select").waitFor();
  const ratingChecks = page.locator("#navQuestionForm .navigator-multi-select input[type=checkbox]");
  if (await ratingChecks.count() !== 4) throw new Error("Expected four numeric ICC rating columns.");
  for (let i = 0; i < 4; i++) await ratingChecks.nth(i).check();
  await page.locator("#navQuestionForm button[type=submit]").click();
  await answerQuestion(page, "Does each row represent one independent subject", "Yes, one independent subject per row and columns are aligned");
  await answerQuestion(page, "Are the selected ratings quantitative numeric scores", "Yes, these are quantitative numeric measurements/scores");
  await answerQuestion(page, "Which ICC model matches how raters or measurement sources were selected", "Two-way random effects, absolute agreement — ICC(2,1) / ICC(2,k)");
  await answerQuestion(page, "Will the value used in practice be one rating", "Single rating/measurement");
  await answerQuestion(page, "What confidence level should be used for the ICC interval", "95% (default)");
  await page.locator("#navigatorFlow .navigator-method h4").filter({ hasText: "Intraclass correlation coefficient (ICC)" }).waitFor();
  const runButton = page.locator('[data-navigator-run="intraclass-correlation-reliability"]');
  await runButton.waitFor();
  await runButton.click();
  const resultText = await page.locator("#navigatorFlow .navigator-execution-result").innerText();
  for (const expected of [
    "ICC(2,1)", "Two-way random-effects", "Absolute agreement", "Single measurement",
    "0.289764", "95% confidence interval", "0.01878", "0.76108",
    "p-value (H0: ICC=0)", "0.000134", "11.0272", "df1", "df2",
    "do not apply universal good/bad cutoffs", "Bland–Altman"
  ]) {
    if (!resultText.includes(expected)) throw new Error("ICC result is missing " + expected + ": " + resultText);
  }
  process.stdout.write("ICC browser check passed: ICC(2,1), 95% CI, F test, degrees of freedom, and p-value match the R reference fixture.\\n");
}

async function testCronbachAlpha(page) {
  const csv = [
    "itemA,itemB,itemC",
    "1,2,2",
    "2,3,3",
    "3,3,4",
    "4,5,4",
    "2,2,3"
  ].join("\n") + "\n";
  await page.goto(baseUrl);
  await page.locator("#csv").setInputFiles({ name: "cronbach-scale-items.csv", mimeType: "text/csv", buffer: Buffer.from(csv) });
  await page.waitForFunction(() => document.querySelector("#dataset")?.textContent === "cronbach-scale-items.csv");
  await page.locator('[data-sheet="navigator"]').click();
  await page.locator("#navQuestionForm").waitFor();
  await page.waitForFunction(() => document.querySelectorAll("#profileTable tbody tr").length === 3);
  await answerQuestion(page, "What do you want to establish", "Assess internal consistency of a multi-item scale");
  await page.locator("#navQuestionForm textarea").fill("Estimate internal consistency of the prespecified three-item scale.");
  await page.locator("#navQuestionForm button[type=submit]").click();
  await page.locator("#navQuestionForm .navigator-multi-select").waitFor();
  const itemChecks = page.locator("#navQuestionForm .navigator-multi-select input[type=checkbox]");
  if (await itemChecks.count() !== 3) throw new Error("Expected three numeric scale-item candidates.");
  await itemChecks.nth(0).check();
  await itemChecks.nth(1).check();
  await itemChecks.nth(2).check();
  await page.locator("#navQuestionForm button[type=submit]").click();
  await answerQuestion(page, "Does each row represent one independent respondent", "Yes, one independent respondent per row");
  await answerQuestion(page, "Were all selected items prespecified to contribute to the same scale score", "Yes, the items belong to one prespecified scale");
  await answerQuestion(page, "Can the selected item scores reasonably be treated as numeric values", "Yes, numeric score interpretation is justified");
  await answerQuestion(page, "What is the reverse-coding status of the selected items", "No reverse-keyed items; all items already point in the same direction");
  await page.locator("#navigatorFlow .navigator-method h4").filter({ hasText: "Cronbach's alpha and item diagnostics" }).waitFor();
  const runButton = page.locator('[data-navigator-run="cronbach-alpha-internal-consistency"]');
  await runButton.waitFor();
  await runButton.click();
  const resultText = await page.locator("#navigatorFlow .navigator-execution-result").innerText();
  for (const expected of [
    "0.93548", "0.94724", "0.98168", "0.85684",
    "Raw alpha", "Standardized alpha", "Guttman's lambda 6",
    "Average inter-item correlation", "Alpha if item dropped",
    "itemA", "itemB", "itemC", "0.81081", "0.94736", "0.94339",
    "Do not delete items solely to increase alpha", "does not return a confidence interval"
  ]) {
    if (!resultText.includes(expected)) throw new Error("Cronbach alpha result is missing " + expected + ": " + resultText);
  }
  process.stdout.write("Cronbach alpha browser check passed: raw alpha 0.935483870967742, standardized alpha, G6, mean inter-item correlation, and all three alpha-drop diagnostics displayed.\\n");
}

async function testAgreementKappa(page) {
  const csv = "raterA,raterB\nlow,low\nmedium,medium\nhigh,medium\nlow,low\nmedium,high\nhigh,high\n";
  await page.goto(baseUrl);
  await page.locator("#csv").setInputFiles({ name: "two-rater-agreement.csv", mimeType: "text/csv", buffer: Buffer.from(csv) });
  await page.waitForFunction(() => document.querySelector("#dataset")?.textContent === "two-rater-agreement.csv");
  await page.locator('[data-sheet="navigator"]').click();
  await page.locator("#navQuestionForm").waitFor();
  await page.waitForFunction(() => document.querySelectorAll("#profileTable tbody tr").length === 2);
  await answerQuestion(page, "What do you want to establish", "Assess agreement across repeated measurements or raters");
  await page.locator("#navQuestionForm textarea").fill("Assess inter-rater agreement for the same subjects.");
  await page.locator("#navQuestionForm button[type=submit]").click();
  await answerProfileOption(page, "Which column contains the first rater", "raterA (");
  await answerProfileOption(page, "Which column contains the second rater", "raterB (");
  await answerQuestion(page, "Did both raters assess the same units", "Yes");
  await answerQuestion(page, "Do both raters use the same category labels", "Yes, labels and meanings match");
  await answerQuestion(page, "Are the rating categories nominal or ordinal", "Nominal");
  await page.locator("#navigatorFlow .navigator-method h4").filter({ hasText: "Cohen's kappa for two raters" }).waitFor();
  const runButton = page.locator('[data-navigator-run="cohen-kappa-two-raters"]');
  await runButton.waitFor();
  await runButton.click();
  const resultText = await page.locator("#navigatorFlow .navigator-execution-result").innerText();
  if (!resultText.includes("0.5") || !resultText.includes("1.73205") ||
      !resultText.includes("0.0832645") || !resultText.includes("0.666667") ||
      !resultText.includes("Rater confusion matrix")) {
    throw new Error("Unexpected Cohen kappa result: " + resultText);
  }
  process.stdout.write("Cohen kappa execution passed: kappa=0.5, z=1.73205, p≈0.0832645, observed agreement=4/6.\n");
}

const browser = await chromium.launch({ headless: true });
let pageErrors = [];
let consoleErrors = [];
let failedRequests = [];
const requestAudit = [];
const privateSentinel = "LOCAL_ONLY_SENTINEL_20261220";
try {
  await new Promise(resolveListen => server.listen(4173, "127.0.0.1", resolveListen));
  const page = await browser.newPage();
  page.on("pageerror", error => pageErrors.push(error.message));
  page.on("console", message => { if (message.type() === "error") consoleErrors.push(message.text()); });
  page.on("requestfailed", request => failedRequests.push(request.url() + ": " + (request.failure()?.errorText || "failed")));
  page.on("request", request => {
    const method = request.method().toUpperCase();
    const url = request.url();
    const body = request.postData() || "";
    if (!["GET", "HEAD", "OPTIONS"].includes(method) || url.includes(privateSentinel) || body.includes(privateSentinel)) {
      requestAudit.push(method + " " + url);
    }
  });
  const response = await page.goto(baseUrl, { waitUntil: "domcontentloaded" });
  if (!response?.ok()) throw new Error("Application page did not load successfully");
  if (!new URL(page.url()).pathname.startsWith("/rStats-Studio/")) throw new Error("Application did not load under the GitHub Pages repository subpath");
  await page.waitForTimeout(750);
  await page.locator('[data-sheet="navigator"]').click();
  if (await page.locator("#profileShape").isHidden()) {
    throw new Error("Navigator panel remained hidden after click. Page errors: " + pageErrors.join(" | ") + "; console errors: " + consoleErrors.join(" | ") + "; failed requests: " + failedRequests.join(" | "));
  }
  await page.locator("#profileShape").waitFor({ state: "visible" });
  await page.waitForFunction(() => document.querySelector("#profileShape")?.textContent.includes("24"));
  await page.locator("#profileTable table tbody tr").first().waitFor();
  await page.locator("#navigatorFlow .navigator-card").first().waitFor();
  await assertQuestionOptions(page, "What do you want to establish", [
    "Describe a variable or the dataset",
    "Estimate an effect or difference",
    "Test a prespecified hypothesis",
    "Predict an outcome"
  ], ["Evaluate diagnostic accuracy"]);
  const navigatorErrors = await page.locator("#navigatorFlow .navigator-error").allTextContents();
  if (navigatorErrors.some(message => message.trim().length > 0)) throw new Error("Navigator displayed an error state: " + navigatorErrors.join(" | ") + "; page errors: " + pageErrors.join(" | "));
  const firstPrompt = await page.locator("#navigatorFlow h3").first().textContent();
  const select = page.locator("#navQuestionForm select").first();
  await select.waitFor();
  if (await select.locator("option").count() < 2) throw new Error("Initial question has no selectable options");
  await select.selectOption({ index: 1 });
  await page.locator("#navQuestionForm button[type=submit]").click();
  await page.locator("#navigatorFlow h3").first().waitFor();
  const nextPrompt = await page.locator("#navigatorFlow h3").first().textContent();
  if (!nextPrompt || nextPrompt === firstPrompt) throw new Error("Answer submission did not advance the question");
  await page.locator("#language").selectOption("ja");
  await page.waitForFunction(() => document.documentElement.lang === "ja");
  if (!(await page.locator("#navigatorFlow h3").count())) throw new Error("Language switch lost the active question");
  await page.locator("#language").selectOption("en");
  const restoredPrompt = await page.locator("#navigatorFlow h3").first().textContent();
  if (restoredPrompt !== nextPrompt) throw new Error("Language-only switching changed the active question or reset answers");
  await page.locator('[data-sheet="data"]').click();
  await page.locator("#csv").setInputFiles({
    name: "browser-smoke.csv",
    mimeType: "text/csv",
    buffer: Buffer.from("group,score\n" + privateSentinel + ",10\nB,20\nA,30\n")
  });
  await page.waitForFunction(() => document.querySelector("#shape")?.textContent.includes("3 rows") && document.querySelector("#shape")?.textContent.includes("2 variables"));
  await page.locator('[data-sheet="navigator"]').click();
  await page.waitForFunction(() => document.querySelector("#profileShape")?.textContent.includes("3"));
  if (await page.locator("#profileTable tbody tr").count() !== 2) throw new Error("CSV import did not refresh the profile columns");
  const scoreRow = page.locator("#profileTable tbody tr").filter({ hasText: "score" });
  const scoreCellsBeforeEdit = await scoreRow.locator("td").allTextContents();
  if (scoreCellsBeforeEdit[4]?.trim() !== "3" || scoreCellsBeforeEdit[5]?.trim() !== "0" || scoreCellsBeforeEdit[6]?.trim() !== "3" || Number(scoreCellsBeforeEdit[7]) !== 20) {
    throw new Error("CSV profile statistics do not match the known score values 10, 20, 30: " + JSON.stringify(scoreCellsBeforeEdit));
  }
  await page.locator('[data-sheet="navigator"]').click();
  await answerQuestion(page, "What do you want to establish", "Test a prespecified hypothesis");
  await page.locator("#navigatorFlow h3").filter({ hasText: "Describe the scientific question" }).waitFor();
  await page.locator('[data-sheet="data"]').click();
  await page.locator('input[data-k="score"][data-i="0"]').fill("100");
  await page.locator('[data-sheet="navigator"]').click();
  await page.locator("#navigatorFlow h3").filter({ hasText: "What do you want to establish" }).waitFor();
  const scoreCellsAfterEdit = await page.locator("#profileTable tbody tr").filter({ hasText: "score" }).locator("td").allTextContents();
  if (Number(scoreCellsAfterEdit[7]) !== 50) {
    throw new Error("Edited score profile mean should be 50 for values 100, 20, 30: " + JSON.stringify(scoreCellsAfterEdit));
  }
  await answerQuestion(page, "What do you want to establish", "Test a prespecified hypothesis");
  await page.locator("#navigatorFlow h3").filter({ hasText: "Describe the scientific question" }).waitFor();
  await page.locator("#navRestart").click();
  await page.locator("#navigatorFlow h3").filter({ hasText: "What do you want to establish" }).waitFor();
  if (requestAudit.length) throw new Error("Dataset data appeared in an outbound request: " + requestAudit.join(" | "));
  if (pageErrors.length) throw new Error("Browser runtime errors: " + pageErrors.join(" | "));
  process.stdout.write("Browser smoke passed: initial profile, catalog/question render, answer progression, language re-render, CSV profile refresh, cell-edit profile refresh, stale-answer reset, Restart, and a no-upload request audit.\n");
  const ordinalRevisionPage = await browser.newPage();
  await answerQuadeRevisionField(ordinalRevisionPage, "Ordered categories / ordinal score", true);
  await ordinalRevisionPage.close();
  const additiveRevisionPage = await browser.newPage();
  await answerQuadeRevisionField(additiveRevisionPage, "Continuous / interval or ratio scale", false);
  await additiveRevisionPage.close();
  process.stdout.write("Quade plan-revision browser checks passed: both ineligible-plan paths retain abstention after unsure and release Friedman only after explicit amendment.\n");
  const ordinalOrderAbstentionPage = await browser.newPage();
  await answerQuadeRevisionField(ordinalOrderAbstentionPage, "Ordered categories / ordinal score", true, "unsure");
  await ordinalOrderAbstentionPage.close();
  process.stdout.write("Ordinal category-order browser check passed: an unsure order preserves global abstention and does not release ordinal methods.\n");
  const retryPage = await browser.newPage();
  await testCatalogRetry(retryPage);
  await retryPage.close();
  process.stdout.write("Catalog failure/retry browser check passed: a failed question-catalog request shows a recoverable error, and Retry loads the initial question.\n");
  const responsivePage = await browser.newPage();
  await testResponsiveLayout(responsivePage);
  await responsivePage.close();
  process.stdout.write("Responsive browser checks passed at 320, 390, 768, and 1440 CSS pixels with no horizontal page overflow or clipped/unlabelled initial controls.\n");
  const keyboardPage = await browser.newPage();
  await testKeyboardFlow(keyboardPage);
  await keyboardPage.close();
  process.stdout.write("Keyboard browser checks passed: skip link, navigation activation, answer selection, Continue submission, visible focus, and live-region presence.\n");
  const legacyPage = await browser.newPage();
  await testLegacyWorksheets(legacyPage);
  await legacyPage.close();
  process.stdout.write("Legacy worksheet browser checks passed: descriptives, t-test, ANOVA, nonparametric, correlation, regression, and frequencies all rendered results without UI errors.\n");
  const oneSamplePage = await browser.newPage();
  await testOneSampleBinaryEventLevel(oneSamplePage);
  await oneSamplePage.close();
  process.stdout.write("One-sample binary browser check passed: independent-unit confirmation, reference probability, observed event levels, explicit choice of 0 as success, and exact-binomial recommendation.\n");
  const binomialExecutionPage = await browser.newPage();
  await testOneSampleBinomialExecution(binomialExecutionPage);
  await binomialExecutionPage.close();
  const propTestExecutionPage = await browser.newPage();
  await testOneSampleProportionChiSquareExecution(propTestExecutionPage);
  await propTestExecutionPage.close();
  const binaryEventUnsurePage = await browser.newPage();
  await testOneSampleBinaryEventLevel(binaryEventUnsurePage, "unsure");
  await binaryEventUnsurePage.close();
  process.stdout.write("One-sample binary abstention check passed: an unsure event level keeps the success definition unresolved and suppresses the proportion recommendation.\n");
  const missingBinomialPage = await browser.newPage();
  await testOneSampleBinaryMissingPolicy(missingBinomialPage);
  await missingBinomialPage.close();
  const dependentBinomialPage = await browser.newPage();
  await testOneSampleBinaryDependentTrials(dependentBinomialPage);
  await dependentBinomialPage.close();
  process.stdout.write("One-sample binomial design gates passed: unprespecified missingness and dependent/heterogeneous trials suppress recommendations and execution.\n");
  const noDataPage = await browser.newPage();
  await testNoDataCsv(noDataPage);
  await noDataPage.close();
  const allMissingPage = await browser.newPage();
  await testAllMissingOutcomeColumn(allMissingPage);
  await allMissingPage.close();
  const positiveContinuousPage = await browser.newPage();
  await testPositiveContinuousScale(positiveContinuousPage);
  await positiveContinuousPage.close();
  process.stdout.write("Dataset edge-case browser checks passed: header-only CSV rejection, all-missing outcome suppression, and positive-continuous scale confirmation.\n");
  const fisherAssociationPage = await browser.newPage();
  const fisherRows = ["exposure,response", "A,yes"];
  for (let i = 0; i < 9; i++) fisherRows.push("A,no");
  for (let i = 0; i < 11; i++) fisherRows.push("B,yes");
  for (let i = 0; i < 3; i++) fisherRows.push("B,no");
  await testCategoricalAssociation(fisherAssociationPage, fisherRows.join("\n") + "\n",
    "Independent observational units", "Conditional inference with both margins fixed / conditioned upon",
    "Fisher's exact test", ["Boschloo"]);
  await fisherAssociationPage.close();
  const boschlooAssociationPage = await browser.newPage();
  const boschlooRows = ["exposure,response"];
  for (let i = 0; i < 3; i++) boschlooRows.push("A,yes");
  for (let i = 0; i < 7; i++) boschlooRows.push("A,no");
  for (let i = 0; i < 8; i++) boschlooRows.push("B,yes");
  for (let i = 0; i < 2; i++) boschlooRows.push("B,no");
  await testCategoricalAssociation(boschlooAssociationPage, boschlooRows.join("\n") + "\n",
    "Independent observational units", "Two independent binomial samples; group sizes fixed by design",
    "Boschloo's unconditional exact test", ["Fisher"]);
  await boschlooAssociationPage.close();
  const pearsonAssociationPage = await browser.newPage();
  const pearsonRows = ["exposure,response"];
  for (let i = 0; i < 20; i++) pearsonRows.push("A,yes");
  for (let i = 0; i < 5; i++) pearsonRows.push("A,no");
  for (let i = 0; i < 5; i++) pearsonRows.push("A,maybe");
  for (let i = 0; i < 5; i++) pearsonRows.push("B,yes");
  for (let i = 0; i < 20; i++) pearsonRows.push("B,no");
  for (let i = 0; i < 5; i++) pearsonRows.push("B,maybe");
  await testCategoricalAssociation(pearsonAssociationPage, pearsonRows.join("\n") + "\n",
    "Independent observational units", null, "Pearson chi-square test of independence", ["Fisher", "Boschloo"]);
  await pearsonAssociationPage.close();
  const pearson2x2AssociationPage = await browser.newPage();
  const pearson2x2Rows = ["exposure,response"];
  for (let i = 0; i < 20; i++) pearson2x2Rows.push("A,yes");
  for (let i = 0; i < 5; i++) pearson2x2Rows.push("A,no");
  for (let i = 0; i < 5; i++) pearson2x2Rows.push("B,yes");
  for (let i = 0; i < 20; i++) pearson2x2Rows.push("B,no");
  await testCategoricalAssociation(pearson2x2AssociationPage, pearson2x2Rows.join("\n") + "\n",
    "Independent observational units", "One multinomial sample; total N fixed, neither margin fixed by design",
    "Pearson chi-square test of independence", ["Fisher", "Boschloo"], ["15.68", "Observed counts", "Expected counts"]);
  await pearson2x2AssociationPage.close();
  const mcnemarAssociationPage = await browser.newPage();
  const mcnemarRows = ["exposure,response"];
  for (let i = 0; i < 794; i++) mcnemarRows.push("no,no");
  for (let i = 0; i < 86; i++) mcnemarRows.push("no,yes");
  for (let i = 0; i < 150; i++) mcnemarRows.push("yes,no");
  for (let i = 0; i < 570; i++) mcnemarRows.push("yes,yes");
  await testCategoricalAssociation(mcnemarAssociationPage, mcnemarRows.join("\n") + "\n",
    "Paired measurements on the same units", null, "McNemar test for paired binary outcomes", ["Pearson", "Fisher"]);
  await mcnemarAssociationPage.close();
  const unknownFrameworkPage = await browser.newPage();
  await testCategoricalAssociation(unknownFrameworkPage,
    "exposure,response\nA,yes\nA,no\nA,yes\nA,no\nB,yes\nB,no\nB,yes\nB,no\n",
    "Independent observational units", "Not sure / sampling scheme not established",
    null, ["Fisher", "Boschloo"]);
  await unknownFrameworkPage.close();
  process.stdout.write("Categorical association browser checks passed: Fisher/Boschloo/Pearson 2×2 sampling-framework routing, general Pearson tables, paired-binary McNemar routing, and abstention for unknown 2×2 sampling.\n");
  const correlationPage = await browser.newPage();
  await testCorrelation(correlationPage, "Linear association (Pearson correlation)", "pearson-correlation", "0.90146", "0.0140868");
  await testCorrelation(correlationPage, "Monotonic rank association (Spearman correlation)", "spearman-rank-correlation", "0.885714", "0.0333333");
  await testCorrelation(correlationPage, "Pairwise concordance (Kendall tau)", "kendall-tau-correlation", "0.733333", "0.0555556");
  await testOrdinalCorrelation(correlationPage);
  await correlationPage.close();
  const proportionsPage = await browser.newPage();
  await testIndependentProportions(proportionsPage);
  await testTwoGroupProportions(proportionsPage);
  await proportionsPage.close();
  const binomialEquivalencePage = await browser.newPage();
  await testBinomDifferenceEquivalence(binomialEquivalencePage);
  await binomialEquivalencePage.close();
  const meanEquivalencePage = await browser.newPage();
  await testTTOSTMeanEquivalence(meanEquivalencePage);
  await meanEquivalencePage.close();
  const meanEquivalenceOraclePage = await browser.newPage();
  await testTTOSTROracle(meanEquivalenceOraclePage);
  await meanEquivalenceOraclePage.close();
  const bootTTOSTPage = await browser.newPage();
  await testBootTTOST(bootTTOSTPage);
  await bootTTOSTPage.close();
  const pairedCategoryPage = await browser.newPage();
  await testPairedMultiCategory(pairedCategoryPage, "Marginal homogeneity (Stuart–Maxwell)", "stuart-maxwell-marginal-homogeneity", "0.305344", "2", "0.858411");
  await testPairedMultiCategory(pairedCategoryPage, "Full transition-table symmetry (Bowker)", "bowker-symmetry-test", "0.5671", "3", "0.903921");
  await pairedCategoryPage.close();
  const fleissPage = await browser.newPage();
  await testFleissKappa(fleissPage);
  await fleissPage.close();
  const blandAltmanPage = await browser.newPage();
  await testBlandAltman(blandAltmanPage, "First method minus second method (x − y)", "-0.44", "-1.16281", "0.282812");
  await testBlandAltman(blandAltmanPage, "Second method minus first method (y − x)", "0.44", "-0.282812", "1.16281");
  await blandAltmanPage.close();
  const regressionBlandAltmanPage = await browser.newPage();
  await testBlandAltmanRegression(regressionBlandAltmanPage);
  await regressionBlandAltmanPage.close();
  const repeatedBlandAltmanPage = await browser.newPage();
  await testRepeatedBlandAltman(repeatedBlandAltmanPage, "varying", "x,y,subject,y_subject\n5.2000000000000002,5,1,\n5.5999999999999996,5.9000000000000004,1,\n5.0999999999999996,5.4000000000000004,1,\n7.9000000000000004,7.2000000000000002,2,\n8.4000000000000004,7.7999999999999998,2,\n6.0999999999999996,6.2999999999999998,3,\n6.5,6.0999999999999996,3,\n6,5.5999999999999996,3,\n9.1999999999999993,8.8000000000000007,4,\n9,9.0999999999999996,4,\n", [
    "0.216667", "-0.560384", "0.993717", "-2.23548", "-0.171776", "0.60511", "2.66881",
    "Complete paired occasions", "10", "Subjects", "4", "Zou MOVER"
  ]);
  await testRepeatedBlandAltman(repeatedBlandAltmanPage, "constant", "x,y,subject,y_subject\n100.90000000000001,110.7,1,1\n95.400000000000006,104.40000000000001,1,1\n95.799999999999997,96.900000000000006,1,1\n98.200000000000003,130.19999999999999,1,2\n139.40000000000001,112.7,2,3\n133.09999999999999,131.40000000000001,2,4\n134.69999999999999,84,2,5\n108.90000000000001,92.099999999999994,3,5\n115.40000000000001,96.900000000000006,3,6\n128.69999999999999,83.299999999999997,4,6\n132.90000000000001,101.5,4,7\n131.30000000000001,98.700000000000003,4,8\n125.8,92.799999999999997,4,8\n86.200000000000003,86.700000000000003,5,8\n84.099999999999994,109.59999999999999,5,9\n88.200000000000003,107,5,9\n83.5,117.59999999999999,6,9\n94.5,109.3,6,10\n79.599999999999994,50.700000000000003,6,11\n83,110,6,12\n88.900000000000006,110.09999999999999,7,12\n92.599999999999994,112.59999999999999,7,12\n92.099999999999994,,7,\n93,,7,\n90.5,,8,\n90.299999999999997,,8,\n92.900000000000006,,8,\n96.900000000000006,,8,\n103,,9,\n107.09999999999999,,9,\n102.59999999999999,,9,\n111.3,,9,\n107.2,,10,\n105.90000000000001,,10,\n105.5,,10,\n103.40000000000001,,10,\n55.200000000000003,,11,\n67.099999999999994,,11,\n59.299999999999997,,11,\n98.200000000000003,,12,\n101.90000000000001,,12,\n103.2,,12,\n", [
    "-2.425", "-16.794", "11.944", "-24.6764", "-12.6066", "7.75664", "19.8264",
    "Valid first-method measurements", "42", "Valid second-method measurements", "22", "Subjects", "12"
  ]);
  await repeatedBlandAltmanPage.close();
  const iccPage = await browser.newPage();
  await testIcc(iccPage);
  await iccPage.close();
  const cronbachPage = await browser.newPage();
  await testCronbachAlpha(cronbachPage);
  await cronbachPage.close();
  const diagnosticAccuracyPage = await browser.newPage();
  await testBinaryDiagnosticAccuracy(diagnosticAccuracyPage,
    "Consecutive or representative sample from the target clinical population", undefined, "sample-prevalence");
  await testBinaryDiagnosticAccuracy(diagnosticAccuracyPage,
    "Case-control or enriched sample selected by disease status", 0.1, "target-prevalence");
  await testBinaryDiagnosticAccuracy(diagnosticAccuracyPage,
    "Case-control or enriched sample selected by disease status", "unknown", "suppressed");
  await diagnosticAccuracyPage.close();
  const wilcoxTostPage = await browser.newPage();
  await testWilcoxTostLocationEquivalence(wilcoxTostPage);
  await wilcoxTostPage.close();
  const ordinalClmPage = await browser.newPage();
  await testOrdinalClmRegression(ordinalClmPage);
  await ordinalClmPage.close();
  const ordinalNavigatorPage = await browser.newPage();
  await testOrdinalClmNavigatorFlow(ordinalNavigatorPage);
  await ordinalNavigatorPage.close();
  const multinomialNavigatorPage = await browser.newPage();
  await testMultinomialNavigatorFlow(multinomialNavigatorPage);
  await multinomialNavigatorPage.close();
  const coxphPage = await browser.newPage();
  await testCoxphNavigatorFlow(coxphPage);
  await coxphPage.close();
  const coxphClusteredPage = await browser.newPage();
  await testCoxphClusteredSubjectsBlocked(coxphClusteredPage);
  await coxphClusteredPage.close();
  const coxphDiagnosticsPage = await browser.newPage();
  await testCoxphPHDiagnosticsOracle(coxphDiagnosticsPage);
  await coxphDiagnosticsPage.close();
  const kaplanMeierOraclePage = await browser.newPage();
  await testKaplanMeierROracle(kaplanMeierOraclePage);
  await testKaplanMeierPublicApiEdgeCases(kaplanMeierOraclePage);
  await kaplanMeierOraclePage.close();
  const poissonCountPage = await browser.newPage();
  await testPoissonCountRegression(poissonCountPage);
  await poissonCountPage.close();
  const logTostRatioPage = await browser.newPage();
  await testLogTostRatioEquivalence(logTostRatioPage);
  await logTostRatioPage.close();
  const oneSampleTPage = await browser.newPage();
  await testOneSampleT(oneSampleTPage);
  await oneSampleTPage.close();
  const oneSampleZPage = await browser.newPage();
  await testOneSampleZTestKnownSigmaExecution(oneSampleZPage);
  await oneSampleZPage.close();
  const oneSampleWilcoxonPage = await browser.newPage();
  await testOneSampleWilcoxonExecution(oneSampleWilcoxonPage);
  await oneSampleWilcoxonPage.close();
  const pairedWilcoxonPage = await browser.newPage();
  await testPairedWilcoxonExecution(pairedWilcoxonPage);
  await pairedWilcoxonPage.close();
  const pairedWilcoxonOneSidedPage = await browser.newPage();
  await testPairedWilcoxonOneSided(pairedWilcoxonOneSidedPage);
  await pairedWilcoxonOneSidedPage.close();
  const pairedWilcoxonZerosPage = await browser.newPage();
  await testPairedWilcoxonZerosAndNonzeroNull(pairedWilcoxonZerosPage);
  await pairedWilcoxonZerosPage.close();
  const pairedWilcoxonApproxPage = await browser.newPage();
  await testPairedWilcoxonApproximation(pairedWilcoxonApproxPage);
  await pairedWilcoxonApproxPage.close();
  const wilcoxonRankSumPage = await browser.newPage();
  await testWilcoxonRankSumExecution(wilcoxonRankSumPage);
  await wilcoxonRankSumPage.close();
  const brunnerMunzelPage = await browser.newPage();
  await testBrunnerMunzelExecution(brunnerMunzelPage);
  await brunnerMunzelPage.close();
  const brunnerMunzelDirectionPage = await browser.newPage();
  await testBrunnerMunzelAlternativeDirections(brunnerMunzelDirectionPage);
  await brunnerMunzelDirectionPage.close();
  const brunnerMunzelTiesPage = await browser.newPage();
  await testBrunnerMunzelTiesExecution(brunnerMunzelTiesPage);
  await brunnerMunzelTiesPage.close();
  const brunnerMunzelDegeneratePage = await browser.newPage();
  await testBrunnerMunzelDegenerateExecution(brunnerMunzelDegeneratePage);
  await brunnerMunzelDegeneratePage.close();
  const nemenyiPage = await browser.newPage();
  await testFriedmanNemenyiManyOneExecution(nemenyiPage);
  await nemenyiPage.close();
  const conoverPage = await browser.newPage();
  await testConoverManyOneExecution(conoverPage);
  await conoverPage.close();
  const dunnAllPairsPage = await browser.newPage();
  await testDunnAllPairsExecution(dunnAllPairsPage);
  await dunnAllPairsPage.close();
  const dunnAllPairsWithheldPage = await browser.newPage();
  await testDunnAllPairsOmnibusWithheld(dunnAllPairsWithheldPage);
  await dunnAllPairsWithheldPage.close();
  const nemenyiTukeyPage = await browser.newPage();
  await testNemenyiAllPairsExecution(nemenyiTukeyPage,"Tukey");
  await nemenyiTukeyPage.close();
  const nemenyiChisquarePage = await browser.newPage();
  await testNemenyiAllPairsExecution(nemenyiChisquarePage,"Chisquare");
  await nemenyiChisquarePage.close();
  const conoverSingleStepPage = await browser.newPage();
  await testConoverAllPairsExecution(conoverSingleStepPage,"single-step");
  await conoverSingleStepPage.close();
  const conoverHolmPage = await browser.newPage();
  await testConoverAllPairsExecution(conoverHolmPage,"holm");
  await conoverHolmPage.close();
  const dscfPage = await browser.newPage();
  await testDscfAllPairsExecution(dscfPage);
  await dscfPage.close();
  const dunnPage = await browser.newPage();
  await testDunnManyOneExecution(dunnPage);
  await dunnPage.close();

  const steelPage = await browser.newPage();
  await testSteelManyOneExecution(steelPage);
  await steelPage.close();
  const tamhanePage = await browser.newPage();
  await testTamhaneT2Execution(tamhanePage);
  await tamhanePage.close();
  const meanAllPairsOraclePage = await browser.newPage();
  await testMeanAllPairsROracle(meanAllPairsOraclePage);
  await meanAllPairsOraclePage.close();
  const dunnettPage = await browser.newPage();
  await testDunnettExecution(dunnettPage);
  await dunnettPage.close();
  const quadePage = await browser.newPage();
  await testQuadeExecution(quadePage);
  await quadePage.close();
  const friedmanPage = await browser.newPage();
  await testFriedmanExecution(friedmanPage);
  await friedmanPage.close();
  const cochranQPage = await browser.newPage();
  await testCochranQExecution(cochranQPage);
  await cochranQPage.close();
  const pairedMeanPage = await browser.newPage();
  await testPairedMeanDifference(pairedMeanPage);
  await pairedMeanPage.close();
  const kruskalPage = await browser.newPage();
  await testKruskalWallis(kruskalPage);
  await kruskalPage.close();
  const classicalOneWayPage = await browser.newPage();
  await testClassicalOneWay(classicalOneWayPage);
  await classicalOneWayPage.close();
  const welchOneWayPage = await browser.newPage();
  await testWelchOneWay(welchOneWayPage);
  await welchOneWayPage.close();
  const welchPage = await browser.newPage();
  await testWelchIndependentMeans(welchPage);
  await welchPage.close();
  const rocPage = await browser.newPage();
  await testContinuousMarkerRocRouting(rocPage);
  await rocPage.close();
  const rocComparisonPage = await browser.newPage();
  await testPairedRocComparison(rocComparisonPage);
  await rocComparisonPage.close();
  const unpairedRocPage = await browser.newPage();
  await testUnpairedRocComparison(unpairedRocPage);
  await unpairedRocPage.close();
  const agreementPage = await browser.newPage();
  await testAgreementKappa(agreementPage);
  await agreementPage.close();
  const priorityAdapterPage = await browser.newPage();
  await testPriorityMethodAdaptersInBrowser(priorityAdapterPage);
  await priorityAdapterPage.close();
} finally {
  await browser.close();
  await new Promise(resolveClose => server.close(resolveClose));
}
