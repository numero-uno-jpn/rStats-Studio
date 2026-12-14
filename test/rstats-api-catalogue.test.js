import test from 'node:test';
import assert from 'node:assert/strict';
import { apiAreas, apiFunctionIndex, apiFunctionCandidates, resolveApiFunction } from '../src/data/rstats-api-catalogue.js';
import { getApiMethodStatus } from '../src/data/rstats-api-status.js';
import { getOptionSchema } from '../src/data/rstats-option-schemas.js';
import { getApiSignature, getDefaultOverloadIndex, getGeneratedArgumentSchema, getGeneratedOptionSchema } from '../src/data/rstats-api-signatures.js';
import { apiSignatures } from '../src/data/rstats-api-signatures.generated.js';
import { executeApiExpression, executeApiFormula, parseApiCall, parseApiExpression } from '../src/services/formula.js';

test('the generated catalogue has every expected rStats.js entry point', () => {
  assert.deepEqual(apiAreas.map((area) => area.id), [
    'distributions', 'tests', 'linalg', 'descriptive', 'numerics', 'special',
    'mixed', 'regression', 'multivariate', 'timeseries', 'smoothing',
    'causal', 'plot', 'emmeans', 'io', 'format', 'locales',
  ]);
  assert.ok(apiFunctionIndex.size > 900);
  assert.ok(apiFunctionIndex.has('mean'));
  assert.ok(apiFunctionIndex.has('coxph'));
  assert.ok(apiFunctionIndex.has('rma'));
  assert.ok(apiFunctionIndex.has('survPlotData'));
  assert.deepEqual(apiFunctionCandidates.get('setWarningHandler'), ['distributions', 'tests', 'mixed']);
  assert.deepEqual(resolveApiFunction('mixed.setWarningHandler'), { area:'mixed', functionName:'setWarningHandler' });
});


test('rStats.js executes a named EffectSize option from the declaration union', async () => {
  const { pwrTTest } = await import('@numero-uno-jpn/rstats/tests');
  const result = pwrTTest({ n:20, d:'small' });
  assert.equal(typeof result.power, 'number');
  assert.ok(result.power > 0 && result.power < 1);
});

test('the declaration inventory matches callable runtime exports for every entry point', async () => {
  for (const area of apiAreas) {
    const module = await import(area.packagePath);
    const actual = Object.keys(module).filter((name) => typeof module[name] === 'function').sort();
    const declared = area.names.filter((name) => typeof module[name] === 'function').sort();
    assert.deepEqual(declared, actual, 'runtime export mismatch in /' + area.id);
    for (const name of actual) assert.ok(getApiSignature(area.id, name)?.signatures?.length, 'missing declaration signature for /' + area.id + '/' + name);
  }
});

test('parses nested calls, arrays, strings, and option objects', () => {
  const ast = parseApiCall('tTest(score, [1, 2, 3], { varEqual: false, note: "two groups" })');
  assert.equal(ast.type, 'call');
  assert.equal(ast.name, 'tTest');
  assert.equal(ast.args.length, 3);
  assert.equal(parseApiCall('pnorm(1, undefined, 2)').args[1].value, undefined);
  assert.equal(ast.args[0].name, 'score');
  assert.equal(ast.args[1].type, 'array');
  assert.equal(ast.args[2].type, 'object');
});

test('Formula AST preserves explicit null, false, zero, and undefined in nested values', () => {
  const ast = parseApiCall('tTest(score, [0, null, false, undefined], { varEqual: false, mu: 0, note: null })');
  const values = ast.args[1].items.map((node) => node.value);
  assert.equal(values[0], 0);
  assert.equal(values[1], null);
  assert.equal(values[2], false);
  assert.equal(values[3], undefined);
  const options = ast.args[2];
  assert.deepEqual(options.entries.map(([key, node]) => [key, node.value]), [
    ['varEqual', false],
    ['mu', 0],
    ['note', null],
  ]);

  const expression = parseApiExpression('{ nested: [null, false, 0] }');
  assert.deepEqual(expression.entries[0][1].items.map((node) => node.value), [null, false, 0]);
});

test('Formula object literals keep prototype-sensitive keys as own data properties', async () => {
  const value = await executeApiExpression('{"__proto__": { polluted: true }, "constructor": 0, "prototype": false}', {
    variables: [],
    rows: [],
  });
  assert.equal(Object.getPrototypeOf(value), Object.prototype);
  assert.equal(Object.hasOwn(value, '__proto__'), true);
  assert.deepEqual(value.__proto__, { polluted:true });
  assert.equal(Object.hasOwn(value, 'constructor'), true);
  assert.equal(value.constructor, 0);
  assert.equal(Object.hasOwn(value, 'prototype'), true);
  assert.equal(value.prototype, false);
  assert.equal({}.polluted, undefined);
});

test('rejects arbitrary JavaScript and trailing statements', () => {
  assert.throws(() => parseApiCall('globalThis.alert(1)'), /Unknown|function call|Unexpected/);
  assert.throws(() => parseApiCall('mean([1, 2]); alert(1)'), /Unexpected character|trailing input/);
  assert.throws(() => parseApiCall('new Function("return 1")()'), /Expected|Unexpected|expression must/);
});

test('executes a direct rStats.js function call against dataset-column bindings', async () => {
  const dataset = {
    variables: [{ id: 'score', name: 'score', type: 'number', role: 'continuous' }],
    rows: [{ score: 1 }, { score: 2 }, { score: 3 }],
  };
  assert.equal(await executeApiFormula('mean(score)', dataset), 2);
  assert.equal(await executeApiFormula('sum([1, 2, 3])', dataset), 6);
});


test('supports nested API calls and the documented model-formula form', async () => {
  const dataset = {
    variables: [
      { id: 'score', name: 'score', type: 'number', role: 'continuous' },
      { id: 'age', name: 'age', type: 'number', role: 'continuous' },
    ],
    rows: [{ score: 2, age: 1 }, { score: 4, age: 2 }, { score: 6, age: 3 }, { score: 8, age: 4 }],
  };
  const nested = await executeApiFormula('mean(pnorm([0, 1]))', dataset);
  assert.ok(Math.abs(nested - (0.5 + 0.8413447460685429) / 2) < 1e-12);
  const fit = await executeApiFormula('lm("score ~ age", data)', dataset);
  assert.equal(fit.formula, 'score ~ age');
  assert.equal(fit.coefficients.length, 2);
  const interval = await executeApiFormula('confint(result)', dataset, fit);
  assert.ok(interval);
  const nestedInterval = await executeApiFormula('confint(lm("score ~ age", data))', dataset);
  assert.deepEqual(nestedInterval, interval, 'nested model calls must pass the original fitted object without cloning or flattening');
});

test('binds dataset columns with spaces through column()', async () => {
  const dataset = {
    variables: [{ id:'weight', name:'weight kg', type:'number', role:'continuous' }],
    rows: [{ 'weight kg':1 }, { 'weight kg':2 }, { 'weight kg':3 }],
  };
  assert.equal(await executeApiFormula('mean(column("weight kg"))', dataset), 2);
});

test('executes area-qualified function calls without ambiguity', async () => {
  const dataset = {
    variables: [{ id:'score', name:'score', type:'number', role:'continuous' }],
    rows: [{ score:1 }, { score:2 }, { score:3 }],
  };
  assert.equal(await executeApiFormula('descriptive.mean(score)', dataset), 2);
});

test('supports safe callbacks, arithmetic, vector indexing, and numerical methods', async () => {
  const dataset = { variables:[], rows:[] };
  const square = await executeApiExpression('x => x*x', dataset);
  assert.equal(square(3), 9);
  const integral = await executeApiFormula('integrate(x => Math.exp(-x*x), 0, 1)', dataset);
  assert.ok(Math.abs(integral.value - 0.7468241328124271) < 1e-6);
  const optimum = await executeApiFormula('optimize(x => (x - 1/3)^2, 0, 1)', dataset);
  assert.ok(Math.abs(optimum.optimum - 1/3) < 1e-5);
  const objective = await executeApiExpression('(x) => x[0]^2 + x[1]^2', dataset);
  assert.equal(objective([3,4]), 25);
});

test('preserves and invokes a previous callback result in chained formulas', async () => {
  const dataset = { variables:[], rows:[] };
  const increment = await executeApiExpression('x => x + 1', dataset);
  assert.equal(await executeApiFormula('mean([result(1), result(2), result(3)])', dataset, increment), 3);
});

test('the package root export surface is exactly covered by the six core areas', async () => {
  const root = await import('@numero-uno-jpn/rstats');
  const coreAreas = ['distributions','tests','linalg','descriptive','numerics','special'];
  const covered = new Set();
  for (const id of coreAreas) {
    const module = await import('@numero-uno-jpn/rstats/' + id);
    for (const name of Object.keys(module).filter((key) => typeof module[key] === 'function')) covered.add(name);
  }
  const actual = Object.keys(root).filter((key) => typeof root[key] === 'function').sort();
  assert.deepEqual([...covered].sort(), actual);
});

test('every catalogued method has an explicit capability status', () => {
  for (const area of apiAreas) {
    for (const name of area.names) assert.ok(['smokeTested','guided','generic'].includes(getApiMethodStatus(name)), area.id + '/' + name);
  }
  assert.equal(getApiMethodStatus('mean'), 'smokeTested');
  assert.equal(getApiMethodStatus('glm'), 'guided');
  assert.equal(getApiMethodStatus('rma'), 'generic');
});

test('generated declaration metadata provides signatures and option fields', () => {
  assert.equal(Object.keys(apiSignatures).length, 17);
  const mean = getApiSignature('descriptive','mean');
  assert.ok(mean?.signatures?.length);
  assert.ok(mean.signatures[0].params.some((parameter) => parameter.name === 'x'));
  const tTestOptions = getOptionSchema('tTest');
  assert.ok(tTestOptions?.fields?.some((field) => field.key === 'varEqual'));
  const generatedTTestOptions = getGeneratedOptionSchema('tests','tTest');
  assert.ok(generatedTTestOptions === null || Array.isArray(generatedTTestOptions.fields));
  const optionMethod = apiAreas.flatMap((area) => area.names.map((name) => ({ area, name, schema:getGeneratedOptionSchema(area.id, name) })))
    .find((item) => item.schema?.fields?.length);
  assert.ok(optionMethod, 'generated option schemas must exist');
  const mergedFields = optionMethod.schema.fields;
  assert.equal(new Set(mergedFields.map((field) => field.key)).size, mergedFields.length, 'option fields must be deduplicated by key across overloads');
  assert.ok(mergedFields.every((field) => typeof field.optional === 'boolean' && typeof field.sourceType === 'string'));
  const nestedOptionMethod = apiAreas.flatMap((area) => area.names.map((name) => ({ area, name, schema:getGeneratedOptionSchema(area.id, name) })))
    .find((item) => item.schema?.fields?.some((field) => field.children?.length));
  assert.ok(nestedOptionMethod, 'nested option interfaces should be resolved from declarations');
  assert.ok(nestedOptionMethod.schema.fields.some((field) => field.type === 'object' && field.children.length));
  const assertUniqueNestedKeys = (fields, location) => {
    assert.equal(new Set(fields.map((field) => field.key)).size, fields.length, 'nested option keys must be unique at ' + location);
    for (const field of fields) if (field.children?.length) assertUniqueNestedKeys(field.children, location + '.' + field.key);
  };
  for (const area of apiAreas) for (const name of area.names) {
    const schema = getGeneratedOptionSchema(area.id, name);
    for (const field of schema?.fields || []) if (field.children?.length) assertUniqueNestedKeys(field.children, area.id + '/' + name + '.' + field.key);
  }
  assert.ok(getGeneratedOptionSchema('regression','nls')?.fields.find((field) => field.key === 'control')?.children?.some((field) => field.key === 'maxiter'), 'NlsControl child fields must be resolved');
  const glmOptions = getGeneratedOptionSchema('tests','glm');
  for (const key of ['contrasts','levels']) {
    const field = glmOptions?.fields.find((item) => item.key === key);
    assert.equal(field?.type, 'json', 'indexed Record option ' + key + ' must remain a JSON value');
    assert.equal(field?.children?.length || 0, 0, 'indexed access must not expose unrelated ModelMatrixOptions fields');
  }
  const splineControl = getGeneratedOptionSchema('smoothing','smoothSpline')?.fields.find((field) => field.key === 'controlSpar');
  assert.deepEqual(splineControl?.children?.map((field) => field.key), ['low','high','tol','eps','maxit'], 'SmoothSplineControl must expose only its declared control fields');
  const clogitControl = getGeneratedOptionSchema('tests','clogit')?.fields.find((field) => field.key === 'control');
  assert.equal(clogitControl?.type, 'object');
  assert.deepEqual(clogitControl?.children?.map((field) => field.key), ['eps','iterMax'], 'clogit inline control must expose its declared scalar fields');
  const coxmeControl = getGeneratedOptionSchema('mixed','coxme')?.fields.find((field) => field.key === 'control');
  assert.equal(coxmeControl?.type, 'object');
  assert.deepEqual(coxmeControl?.children?.map((field) => field.key), ['iterMax'], 'coxme inline control must expose its declared scalar field');
  const modelMatrixContrasts = getGeneratedOptionSchema('tests','modelMatrix')?.fields.find((field) => field.key === 'contrasts');
  assert.equal(modelMatrixContrasts?.type, 'record', 'Record<string, literal-union> options receive a typed key/value editor');
  assert.equal(modelMatrixContrasts?.valueKind, 'select');
  assert.deepEqual(modelMatrixContrasts?.valueOptions, ['contr.treatment','contr.sum','contr.helmert']);
  const modelMatrixLevels = getGeneratedOptionSchema('tests','modelMatrix')?.fields.find((field) => field.key === 'levels');
  assert.equal(modelMatrixLevels?.type, 'json', 'record values that are arrays retain the lossless JSON editor');
  const factanalControl = getGeneratedOptionSchema('tests','factanal')?.fields.find((field) => field.key === 'control');
  assert.deepEqual(factanalControl?.children?.map((field) => field.key), ['lower','start']);
  const factanalStart = factanalControl?.children?.find((field) => field.key === 'start');
  assert.equal(factanalStart?.type, 'array', 'homogeneous primitive arrays receive a typed list editor');
  assert.equal(factanalStart?.itemKind, 'number');
  const rmaMvControl = getGeneratedOptionSchema('tests','rmaMv')?.fields.find((field) => field.key === 'control');
  assert.deepEqual(rmaMvControl?.children?.map((field) => field.key), ['maxiter','sigma2Init','tau2Init','rhoInit','gamma2Init','phiInit']);
  const glmerStart = getGeneratedOptionSchema('mixed','glmer')?.fields.find((field) => field.key === 'start');
  assert.deepEqual(glmerStart?.children?.map((field) => field.key), ['theta','fixef']);
  const simulateLmerParams = getGeneratedOptionSchema('mixed','simulateLmer')?.fields.find((field) => field.key === 'newparams');
  assert.deepEqual(simulateLmerParams?.children?.map((field) => field.key), ['theta','beta','sigma']);
  const simulateGlmerParams = getGeneratedOptionSchema('mixed','simulateGlmer')?.fields.find((field) => field.key === 'newparams');
  assert.deepEqual(simulateGlmerParams?.children?.map((field) => field.key), ['theta','beta','sigma']);
  const optimControl = getGeneratedOptionSchema('numerics','constrOptim')?.fields.find((field) => field.key === 'control');
  for (const key of ['parscale','ndeps']) {
    const field = optimControl?.children?.find((item) => item.key === key);
    assert.equal(field?.type, 'numberOrArray', key + ' accepts either a scalar or a numeric vector');
    assert.equal(field?.itemKind, 'number');
  }
  const powerSampleSize = getGeneratedOptionSchema('tests','powerTTest')?.fields.find((field) => field.key === 'n');
  assert.equal(powerSampleSize?.type, 'nullableNumber');
  assert.equal(powerSampleSize?.optional, true);
  const powerEffectSize = getGeneratedOptionSchema('tests','pwrTTest')?.fields.find((field) => field.key === 'd');
  assert.equal(powerEffectSize?.type, 'nullableNumberOrString');
  assert.deepEqual(powerEffectSize?.suggestions, ['small','medium','large']);
  const powerAlternative = getGeneratedOptionSchema('tests','powerTTest')?.fields.find((field) => field.key === 'alternative');
  assert.equal(powerAlternative?.type, 'string', 'open string unions use a free-text control');
  assert.deepEqual(powerAlternative?.suggestions, ['two.sided','one.sided']);
  const openAliasAlternative = getGeneratedOptionSchema('tests','lblTest')?.fields.find((field) => field.key === 'alternative');
  assert.equal(openAliasAlternative?.type, 'string');
  assert.deepEqual(openAliasAlternative?.suggestions, ['two.sided','less','greater']);
  const survivalCtype = getGeneratedOptionSchema('tests','survfit')?.fields.find((field) => field.key === 'ctype');
  assert.equal(survivalCtype?.type, 'select', 'numeric literal unions use a typed select');
  assert.deepEqual(survivalCtype?.options.map((option) => option.value), [1,2]);
  const poissonTotal = getGeneratedOptionSchema('tests','poissonTest')?.fields.find((field) => field.key === 'T');
  assert.equal(poissonTotal?.type, 'numberOrArray');
  assert.equal(poissonTotal?.itemKind, 'number');
  const sampleOrColumn = getGeneratedOptionSchema('tests','aov')?.fields.find((field) => field.key === 'weights');
  assert.equal(sampleOrColumn?.type, 'numberArrayOrString');
  assert.equal(sampleOrColumn?.itemKind, 'number');
  const booleanOrVector = getGeneratedOptionSchema('linalg','prcomp')?.fields.find((field) => field.key === 'center');
  assert.equal(booleanOrVector?.type, 'booleanOrArray');
  assert.equal(booleanOrVector?.itemKind, 'number');
  const numericOrTextBandwidth = getGeneratedOptionSchema('descriptive','density')?.fields.find((field) => field.key === 'bw');
  assert.equal(numericOrTextBandwidth?.type, 'numberOrString');
  const densityKernel = getGeneratedOptionSchema('descriptive','density')?.fields.find((field) => field.key === 'kernel');
  assert.equal(densityKernel?.type, 'string');
  assert.ok(densityKernel?.suggestions?.includes('gaussian'));
  const densityPlotKernel = getGeneratedOptionSchema('plot','densityPlotData')?.fields.find((field) => field.key === 'kernel');
  assert.equal(densityPlotKernel?.type, 'string', 'imported DensityKernel | string remains an open string editor');
  assert.ok(densityPlotKernel?.suggestions?.includes('gaussian'));
  const aovEzEffectSizes = getGeneratedOptionSchema('tests','aovEz')?.fields.find((field) => field.key === 'es');
  assert.equal(aovEzEffectSizes?.type, 'stringOrArray');
  assert.equal(aovEzEffectSizes?.itemKind, 'string');
  assert.ok(aovEzEffectSizes?.suggestions?.includes('ges'));
  const rmaCorrectionTo = getGeneratedOptionSchema('tests','rmaMh')?.fields.find((field) => field.key === 'to');
  assert.equal(rmaCorrectionTo?.type, 'stringOrArray');
  assert.ok(rmaCorrectionTo?.suggestions?.includes('only0'));
  const rmaMvStruct = getGeneratedOptionSchema('tests','rmaMv')?.fields.find((field) => field.key === 'struct');
  assert.equal(rmaMvStruct?.type, 'stringOrArray');
  assert.ok(rmaMvStruct?.suggestions?.includes('UN'));
  const xlsxColTypes = getGeneratedOptionSchema('io','readXlsx')?.fields.find((field) => field.key === 'colTypes');
  assert.equal(xlsxColTypes?.type, 'stringOrArray');
  assert.ok(xlsxColTypes?.suggestions?.includes('numeric'));
  const xlsxColNames = getGeneratedOptionSchema('io','readXlsx')?.fields.find((field) => field.key === 'colNames');
  assert.equal(xlsxColNames?.type, 'booleanOrStringArray');
  assert.equal(xlsxColNames?.itemKind, 'string');
  const rmaDrop00 = getGeneratedOptionSchema('tests','rmaMh')?.fields.find((field) => field.key === 'drop00');
  assert.equal(rmaDrop00?.type, 'booleanOrBooleanArray');
  assert.equal(rmaDrop00?.itemKind, 'boolean');
  const glmerReForm = getGeneratedOptionSchema('mixed','glmerPredict')?.fields.find((field) => field.key === 'reForm');
  assert.equal(glmerReForm?.type, 'nullableStringOrFalse');
  const lmerReForm = getGeneratedOptionSchema('mixed','lmerPredict')?.fields.find((field) => field.key === 'reForm');
  assert.equal(lmerReForm?.type, 'nullableStringOrFalse');
  const rqTau = getGeneratedOptionSchema('regression','rq')?.fields.find((field) => field.key === 'tau');
  assert.equal(rqTau?.type, 'numberOrArray');
  assert.equal(rqTau?.itemKind, 'number');
  const covWtCenter = getGeneratedOptionSchema('multivariate','covWt')?.fields.find((field) => field.key === 'center');
  assert.equal(covWtCenter?.type, 'booleanOrArray');
  assert.equal(covWtCenter?.itemKind, 'number');
  const histBreaks = getGeneratedOptionSchema('descriptive','hist')?.fields.find((field) => field.key === 'breaks');
  assert.equal(histBreaks?.type, 'numberStringOrArray');
  assert.equal(histBreaks?.itemKind, 'number');
  assert.ok(histBreaks?.suggestions?.includes('Sturges'));
  const plotHistBreaks = getGeneratedOptionSchema('plot','histPlotData')?.fields.find((field) => field.key === 'breaks');
  assert.equal(plotHistBreaks?.type, 'numberStringOrArray');
  const rmaDfs = getGeneratedOptionSchema('tests','rmaMv')?.fields.find((field) => field.key === 'dfs');
  assert.equal(rmaDfs?.type, 'stringOrArray');
  assert.equal(rmaDfs?.itemKind, 'number');
  assert.ok(rmaDfs?.suggestions?.includes('residual'));
  const simpleSlopesValues = getGeneratedOptionSchema('causal','simSlopes')?.fields.find((field) => field.key === 'modxValues');
  assert.equal(simpleSlopesValues?.type, 'stringOrArray');
  assert.equal(simpleSlopesValues?.itemKind, 'number');
  const robustInit = getGeneratedOptionSchema('regression','rlm')?.fields.find((field) => field.key === 'init');
  assert.equal(robustInit?.type, 'stringOrArray');
  assert.equal(robustInit?.itemKind, 'number');
  assert.deepEqual(robustInit?.suggestions, ['ls','lts']);
  const bsBoundaryKnots = getGeneratedOptionSchema('smoothing','bs')?.fields.find((field) => field.key === 'boundaryKnots');
  assert.equal(bsBoundaryKnots?.type, 'array');
  assert.equal(bsBoundaryKnots?.itemKind, 'number');
  const nsBoundaryKnots = getGeneratedOptionSchema('smoothing','ns')?.fields.find((field) => field.key === 'boundaryKnots');
  assert.equal(nsBoundaryKnots?.type, 'array');
  assert.equal(nsBoundaryKnots?.itemKind, 'number');

  const lmerAnovaType = getGeneratedOptionSchema('mixed','lmerAnova')?.fields.find((field) => field.key === 'type');
  assert.equal(lmerAnovaType?.type, 'select');
  assert.deepEqual(lmerAnovaType?.options.map((option) => option.value), ['I','II','III',1,2,3]);
  const glmAnovaTest = getGeneratedOptionSchema('tests','glmAnova')?.fields.find((field) => field.key === 'test');
  assert.equal(glmAnovaTest?.type, 'select');
  assert.ok(glmAnovaTest?.options.some((option) => option.value === false));
  const rmaScale = getGeneratedOptionSchema('tests','rmaMv')?.fields.find((field) => field.key === 'Rscale');
  assert.equal(rmaScale?.type, 'select');
  assert.ok(rmaScale?.options.some((option) => option.value === false));
  assert.ok(rmaScale?.options.some((option) => option.value === 0));
  const wilcoxCorrection = getGeneratedOptionSchema('tests','wilcoxTest')?.fields.find((field) => field.key === 'correct');
  assert.equal(wilcoxCorrection?.type, 'select');
  assert.deepEqual(wilcoxCorrection?.options.map((option) => option.value), [true,false,0,1,2,3]);

  const distMethod = getGeneratedOptionSchema('multivariate','dist')?.fields.find((field) => field.key === 'method');
  assert.equal(distMethod?.type, 'string');
  assert.ok(distMethod?.suggestions?.includes('euclidean'));
  const hclustMethod = getGeneratedOptionSchema('multivariate','hclust')?.fields.find((field) => field.key === 'method');
  assert.equal(hclustMethod?.type, 'string');
  assert.ok(hclustMethod?.suggestions?.includes('ward.D2'));
  const stlWindow = getGeneratedOptionSchema('timeseries','stl')?.fields.find((field) => field.key === 'sWindow');
  assert.equal(stlWindow?.type, 'numberOrString');
  assert.ok(stlWindow?.suggestions?.includes('periodic'));
  const survfitRmean = getGeneratedOptionSchema('tests','survfit')?.fields.find((field) => field.key === 'rmean');
  assert.equal(survfitRmean?.type, 'numberOrString');
  assert.ok(survfitRmean?.suggestions?.includes('common'));



  const contrastInteraction = getGeneratedOptionSchema('emmeans','contrast')?.fields.find((field) => field.key === 'interaction');
  assert.equal(contrastInteraction?.type, 'stringOrArray');
  assert.equal(contrastInteraction?.itemKind, 'string');
  assert.ok(contrastInteraction?.suggestions?.includes('pairwise'));
  const aovEffectSizes = getGeneratedOptionSchema('tests','aovEz')?.fields.find((field) => field.key === 'es');
  assert.equal(aovEffectSizes?.type, 'stringOrArray');
  assert.ok(aovEffectSizes?.suggestions?.includes('ges'));
  const qccStdDev = getGeneratedOptionSchema('descriptive','qcc')?.fields.find((field) => field.key === 'stdDev');
  assert.equal(qccStdDev?.type, 'numberOrString');
  assert.ok(qccStdDev?.suggestions?.includes('UWAVE-R'));
  const nullableStringArray = getGeneratedOptionSchema('emmeans','contrast')?.fields.find((field) => field.key === 'by');
  assert.equal(nullableStringArray?.type, 'nullableStringOrArray');
  const lmWeights = getGeneratedOptionSchema('tests','lm')?.fields.find((field) => field.key === 'weights');
  assert.equal(lmWeights?.type, 'numberArrayOrString', 'compatible overloads retain the widest declared vector-or-column union');
  assert.equal(lmWeights?.itemKind, 'number');
  for (const method of ['survfit','coxph','survreg']) {
    const weights = getGeneratedOptionSchema('tests',method)?.fields.find((field) => field.key === 'weights');
    assert.equal(weights?.type, 'json', method + ' keeps nullable-number vector/string unions in the raw editor');
  }
  const tTestAlternative = getGeneratedOptionSchema('tests','tTest')?.fields.find((field) => field.key === 'alternative');
  assert.equal(tTestAlternative?.type, 'select');
  assert.deepEqual(tTestAlternative?.options.map((option) => option.value), ['two.sided','less','greater','two','l','g']);
  const lmNaAction = getGeneratedOptionSchema('tests','lm')?.fields.find((field) => field.key === 'naAction');
  assert.equal(lmNaAction?.type, 'select');
  assert.deepEqual(lmNaAction?.options.map((option) => option.value), ['omit','exclude','fail']);
  const smirnovAlternative = getGeneratedOptionSchema('distributions','psmirnov')?.fields.find((field) => field.key === 'alternative');
  assert.equal(smirnovAlternative?.type, 'select');
  assert.deepEqual(smirnovAlternative?.options.map((option) => option.value), ['two.sided','less','greater']);
  const rngKind = getGeneratedOptionSchema('distributions','RNGkind')?.fields.find((field) => field.key === 'kind');
  assert.equal(rngKind?.type, 'select');
  assert.deepEqual(rngKind?.options.map((option) => option.value), ['Mersenne-Twister',"L'Ecuyer-CMRG",'default']);
  const glmSchema = getGeneratedOptionSchema('tests','glm');
  assert.equal(glmSchema?.fields.find((field) => field.key === 'link')?.type, 'json', 'GlmLink object union must remain JSON');
  const correlationMethod = getGeneratedOptionSchema('tests','corTest')?.fields.find((field) => field.key === 'method');
  assert.equal(correlationMethod?.type, 'string', 'open string intersections use a free-text control');
  assert.deepEqual(correlationMethod?.suggestions, ['pearson','kendall','spearman']);
  const uniqueOptionFieldCount = apiAreas.reduce((sum, area) => sum + area.names.reduce((count, name) => count + (getGeneratedOptionSchema(area.id, name)?.fields.length || 0), 0), 0);
  const nestedObjectFieldCount = apiAreas.reduce((sum, area) => sum + area.names.reduce((count, name) => count + (getGeneratedOptionSchema(area.id, name)?.fields.filter((field) => field.type === 'object' && field.children?.length).length || 0), 0), 0);
  assert.equal(nestedObjectFieldCount, 18, 'all declaration-derived nested option fields must be exposed recursively');
  assert.equal(uniqueOptionFieldCount, 2541, 'deduplicated method/key option-field count for pinned rStats.js 1.44.0');
  const conflicts = Object.entries(apiSignatures).flatMap(([area, records]) => Object.values(records).flatMap((record) => {
    const byKey = new Map();
    for (const signature of record.signatures || []) for (const field of signature.optionFields || []) {
      if (!byKey.has(field.key)) byKey.set(field.key, new Set());
      byKey.get(field.key).add(field.kind || 'json');
    }
    return [...byKey].filter(([, kinds]) => kinds.size > 1).map(([key]) => ({ area, name:record.name, key }));
  }));
  for (const expected of ['tests/coxph.weights','tests/survfit.weights','tests/survreg.weights']) {
    assert.ok(conflicts.some(({ area, name, key }) => area + '/' + name + '.' + key === expected), 'array/Sample overload conflict must be identified: ' + expected);
  }
  for (const conflict of conflicts) {
    const mergedType = getGeneratedOptionSchema(conflict.area, conflict.name).fields.find((field) => field.key === conflict.key)?.type;
    if (conflict.area + '/' + conflict.name + '.' + conflict.key === 'tests/lm.weights') {
      assert.equal(mergedType, 'numberArrayOrString', 'Sample/vector-or-column overloads can be merged losslessly');
    } else {
      assert.equal(mergedType, 'json', 'nullable-item or otherwise ambiguous overloads must retain the lossless JSON editor');
    }
  }
  const declarationGuided = apiAreas.flatMap((area) => area.names.map((name) => ({ area, name })))
    .find(({ area, name }) => !['mean','sum','tTest','aov','kruskalTest','wilcoxTest','corTest','lm','confint','pnorm','integrate','optimize'].includes(name)
      && (getGeneratedArgumentSchema(area.id, name)?.length || getGeneratedOptionSchema(area.id, name)?.fields?.length));
  assert.ok(declarationGuided, 'at least one non-curated method must expose declaration-generated GUI guidance');
  assert.equal(getApiMethodStatus(declarationGuided.name, declarationGuided.area.id), 'guided');
  const optionalArguments = apiAreas.flatMap((area) => area.names.map((name) => ({ area, name, schema:getGeneratedArgumentSchema(area.id, name) })))
    .find((item) => item.schema?.some((parameter) => parameter.optional));
  assert.ok(optionalArguments, 'optional positional parameters must be exposed in generated GUI schemas');
  const quantileArguments = getGeneratedArgumentSchema('descriptive','quantile');
  assert.ok(['number','json'].includes(quantileArguments?.[1]?.kind), 'generated overload arguments retain a usable scalar/vector input kind');
  const allSignatures = Object.values(apiSignatures).flatMap((area) => Object.values(area)).flatMap((record) => record.signatures || []);
  const allParameters = allSignatures.flatMap((signature) => signature.params || []);
  const allOptionFields = allSignatures.flatMap((signature) => signature.optionFields || []);
  assert.ok(allParameters.length > 0 && allParameters.every((parameter) => typeof parameter.kind === 'string'));
  assert.ok(allOptionFields.every((field) => typeof field.kind === 'string'));
  assert.ok(allParameters.some((parameter) => ['number','boolean','string','enum','vector','matrix'].includes(parameter.kind)));
  const restMethod = Object.entries(apiSignatures).flatMap(([area, records]) => Object.values(records)
    .filter((record) => (record.signatures || []).some((signature) => signature.params.some((parameter) => parameter.rest)))
    .map((record) => ({ area, record })))[0];
  if (restMethod) assert.ok(getGeneratedArgumentSchema(restMethod.area, restMethod.record.name).some((parameter) => parameter.rest));
  assert.ok(getGeneratedArgumentSchema('regression','clmAnova').some((parameter) => parameter.rest), 'rest parameters whose element union includes an options type must remain visible');
  const integrateArguments = getGeneratedArgumentSchema('numerics','integrate');
  assert.equal(integrateArguments.find((parameter) => parameter.label === 'lower')?.kind, 'number');
  assert.equal(integrateArguments.find((parameter) => parameter.label === 'upper')?.kind, 'number');
  assert.equal(integrateArguments?.[0]?.kind, 'expression');
  assert.ok(integrateArguments.some((argument) => argument.label === 'lower'));
});

test('overloaded optional arguments preserve library defaults in Formula execution', async () => {
  const dataset = { variables:[], rows:[] };
  const signatures = getApiSignature('descriptive','quantile')?.signatures || [];
  assert.ok(signatures.length > 1, 'quantile must retain its overload signatures');
  const args = getGeneratedArgumentSchema('descriptive','quantile');
  assert.equal(args?.[1]?.optional, true, 'the optional probs argument must remain optional across overloads');

  const omitted = await executeApiFormula('quantile([1, 2, 3, 4])', dataset);
  const explicitUndefined = await executeApiFormula('quantile([1, 2, 3, 4], undefined)', dataset);
  assert.deepEqual(explicitUndefined, omitted, 'explicit undefined must preserve the engine default');
  const selected = await executeApiFormula('quantile([1, 2, 3, 4], [0.25, 0.75])', dataset);
  const { quantile } = await import('@numero-uno-jpn/rstats/descriptive');
  assert.deepEqual(selected, quantile([1, 2, 3, 4], [0.25, 0.75]));
});

test('Formula expands a real rest-parameter API call without changing its result', async () => {
  const dataset = { variables:[], rows:[] };
  const { cbind } = await import('@numero-uno-jpn/rstats/linalg');
  const direct = cbind([1, 2], [3, 4]);
  const throughFormula = await executeApiFormula('linalg.cbind([1, 2], [3, 4])', dataset);
  assert.deepEqual(throughFormula, direct);
});


test('machine-readable API coverage ledger covers every pinned declaration export', async () => {
  const { apiCoverageRecords, apiCoverageSummary } = await import('../src/data/rstats-api-coverage.js');
  assert.equal(apiCoverageSummary.entryPointCount, 17);
  assert.equal(apiCoverageSummary.exportOccurrences, 927);
  assert.equal(apiCoverageSummary.uniqueExportNames, 923);
  assert.equal(apiCoverageSummary.duplicateExportOccurrences, 4);
  assert.equal(apiCoverageSummary.signatureCoverage, 927);
  assert.equal(apiCoverageSummary.plotApiCount, 29);
  assert.equal(apiCoverageRecords.length, 927);
  assert.ok(apiCoverageRecords.every((record) => record.signatureCount > 0));
  assert.ok(apiCoverageRecords.every((record) => record.apiWorkbench === 'available'));
  assert.ok(apiCoverageRecords.every((record) => ['smokeTested','guided','generic'].includes(record.capability)));
  assert.ok(apiCoverageRecords.every((record) => ['generated','generic-or-no-positional-arguments'].includes(record.argumentMetadata)));
  assert.ok(apiCoverageRecords.every((record) => ['generated','lossless-json-fallback'].includes(record.optionMetadata)));
  assert.equal(apiCoverageRecords.filter((record) => record.area === 'plot').length, 29);
  assert.ok(apiCoverageRecords.some((record) => record.area === 'plot' && record.name === 'predictionBandData'));
});


test('generated argument schemas can be selected per overload without mixing parameters', () => {
  const sampleOverload = getGeneratedArgumentSchema('tests','tTest',0);
  const formulaOverload = getGeneratedArgumentSchema('tests','tTest',1);
  assert.deepEqual(sampleOverload.map((parameter) => parameter.label), ['x','y']);
  assert.equal(sampleOverload[1].optional, true);
  assert.deepEqual(formulaOverload.map((parameter) => parameter.label), ['formula','data']);
  assert.equal(formulaOverload[0].kind, 'formula');
  assert.equal(formulaOverload[1].kind, 'data');
  assert.equal(formulaOverload[1].optional, false, 'the data frame is required in the formula overload');
});


test('default overload selection preserves the most flexible valid positional form', () => {
  assert.equal(getDefaultOverloadIndex('descriptive','quantile'), 1);
  assert.equal(getDefaultOverloadIndex('tests','tTest'), 0);
});

test('conflicting option kinds merge only to a lossless primitive union or JSON fallback', () => {
  const lm = getGeneratedOptionSchema('tests','lm');
  assert.equal(lm?.fields.find((field) => field.key === 'weights')?.type, 'numberArrayOrString');
  for (const name of ['glm','survfit','coxph','survreg']) {
    const schema = getGeneratedOptionSchema('tests', name);
    assert.equal(schema?.fields.find((field) => field.key === 'weights')?.type, 'json', name + '.weights');
  }
  const glm = getGeneratedOptionSchema('tests','glm');
  assert.equal(glm?.fields.find((field) => field.key === 'offset')?.type, 'json');
});


test('unqualified Formula calls prefer the currently selected entry point for duplicate exports', () => {
  assert.deepEqual(resolveApiFunction('quantile','descriptive'), { area:'descriptive', functionName:'quantile' });
  assert.deepEqual(resolveApiFunction('tTest','tests'), { area:'tests', functionName:'tTest' });
  assert.deepEqual(resolveApiFunction('tests.tTest','descriptive'), { area:'tests', functionName:'tTest' });
});
