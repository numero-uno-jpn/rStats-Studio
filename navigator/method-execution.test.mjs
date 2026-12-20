import test from "node:test";
import assert from "node:assert/strict";
import { executePearsonChiSquare } from "./method-execution.js";

test("delegates contingency statistics to rStats.js and normalizes category labels and missing values", () => {
  const data = {
    exposure: [1, 1, 2, 2, null, 2],
    response: ["yes", "no", "yes", "no", "", "yes"]
  };
  let call;
  const expected = { statistic: 2 / 3, parameter: 2, pValue: 0.7165313105737893 };
  const result = executePearsonChiSquare(data, "exposure", "response", (x, y, options) => {
    call = { x, y, options };
    return expected;
  });
  assert.deepEqual(call.x, ["1", "1", "2", "2", null, "2"]);
  assert.deepEqual(call.y, ["yes", "no", "yes", "no", null, "yes"]);
  assert.deepEqual(call.options, { correct: true });
  assert.equal(result.methodId, "pearson-chi-square-independence");
  assert.equal(result.result, expected);
  assert.deepEqual(data, {
    exposure: [1, 1, 2, 2, null, 2],
    response: ["yes", "no", "yes", "no", "", "yes"]
  });
});

test("rejects invalid columns and unavailable rStats.js exports before execution", () => {
  const chisqTest = () => ({});
  assert.throws(() => executePearsonChiSquare(null, "a", "b", chisqTest), /column-oriented dataset/);
  assert.throws(() => executePearsonChiSquare({ a: [1] }, "a", "a", chisqTest), /distinct categorical columns/);
  assert.throws(() => executePearsonChiSquare({ a: [1] }, "a", "b", chisqTest), /unavailable/);
  assert.throws(() => executePearsonChiSquare({ a: [1], b: [1, 2] }, "a", "b", chisqTest), /different row counts/);
  assert.throws(() => executePearsonChiSquare({ a: [1], b: [1] }, "a", "b", null), /chisqTest export/);
  assert.throws(() => executePearsonChiSquare({ a: [1], b: [1] }, "a", "b", () => null), /invalid result/);
});
