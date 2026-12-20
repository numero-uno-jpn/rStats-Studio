import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  buildRecommendations,
  getNextQuestion
} from "./decision-engine.js";

const readCatalog = path => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const methods = readCatalog("../docs/statistical-method-navigator/method-knowledge.v0.json").methods;
const rules = readCatalog("../docs/statistical-method-navigator/decision-rules.v0.json").rules;
const questions = readCatalog("../docs/statistical-method-navigator/question-catalog.v0.json").questions;
const scenarios = readCatalog("../docs/statistical-method-navigator/decision-scenarios.v0.json").cases;
const byScenario = id => scenarios.find(item => item.id === id);
const recommend = id => buildRecommendations(methods, rules, byScenario(id).studyContext);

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

test("Quade is not recommended when additive block effects are explicitly unsupported", () => {
  const result = recommend("quade-additivity-not-supported-use-friedman");
  assert.equal(result.recommendations.some(item => item.methodId === "quade-complete-block-weighted-rank-omnibus"), false);
  assert.equal(result.recommendations.some(item => item.methodId === "friedman-complete-block-omnibus"), true);
});

test("Friedman and Quade are both excluded when the design is confirmed incomplete", () => {
  const result = recommend("friedman-incomplete-block-confirmed");
  assert.equal(result.recommendations.some(item => item.methodId === "friedman-complete-block-omnibus"), false);
  assert.equal(result.recommendations.some(item => item.methodId === "quade-complete-block-weighted-rank-omnibus"), false);
});

test("Quade is excluded for a purely ordinal outcome even when additive block effects are confirmed", () => {
  const result = recommend("quade-ordinal-outcome-ineligible-use-friedman");
  assert.deepEqual(result.recommendations.map(item => item.methodId), ["friedman-complete-block-omnibus"]);
});

test("the navigator does not ask about Quade/Friedman prespecification for a purely ordinal outcome", () => {
  const context = byScenario("quade-ordinal-outcome-ineligible-use-friedman").studyContext;
  const question = questions.find(item => item.id === "rank-omnibus-procedure-preference");
  assert.equal(getNextQuestion([question], rules, { columns: [] }, context), null);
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
