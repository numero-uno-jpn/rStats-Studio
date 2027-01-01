// Tables and figures added to the report from Table 1 and the chart builder (services/report-items.js, §103).
import test from 'node:test';
import assert from 'node:assert/strict';
import { REPORT_ITEM_TEXTS } from '../src/i18n/report-items.js';
import { RESULT_TABLE_LOCALES } from '../src/i18n/result-tables.js';
import { serializeReportHtml } from '../src/services/report-export.js';
import { isOfOtherData, itemSection, reportItem, tableOneItem } from '../src/services/report-items.js';
import { commonParts, partsOf } from '../src/services/report-outline.js';
import { createProjectSnapshot, parseProjectSnapshot } from '../src/services/project-file.js';
import { buildTableOne, defaultTableOneSettings, defaultTarget, levelItems } from '../src/services/table-one.js';
import { createTableOneFormatter } from '../src/services/table-one-format.js';
import { tableOneLabel } from '../src/i18n/table-one.js';
import * as causal from '@numero-uno-jpn/rstats/causal';
import * as descriptive from '@numero-uno-jpn/rstats/descriptive';
import * as tests from '@numero-uno-jpn/rstats/tests';

const dataset = {
  id: 'd', name: 'D', revision: 3,
  variables: [{ id: 'g', name: 'arm', type: 'text', role: 'nominal' }, { id: 'a', name: 'age', type: 'number', role: 'continuous' }, { id: 's', name: 'sex', type: 'text', role: 'nominal' }],
  rows: Array.from({ length: 20 }, (_, i) => ({ __rowId: 'r' + i, arm: i % 2 ? 'A' : 'B', age: 40 + ((i * 7) % 13), sex: i % 3 ? 'F' : 'M' })),
};
const valuesOf = ({ name }) => dataset.rows.map((row) => row[name]);
const [arm, age, sex] = dataset.variables;
const base = defaultTableOneSettings();
const model = buildTableOne(dataset, { ...base, grouping: { ...base.grouping, column: 'g', levels: levelItems(arm, valuesOf(arm)) }, targets: [age, sex].map((variable) => defaultTarget(variable, valuesOf(variable))), options: { ...base.options, showPValue: true } }, { tests, descriptive, causal });
const page = (sections, locale = 'en') => serializeReportHtml({ title: 'R', includeToc: true, sections }, locale);
const chart = (more = {}) => reportItem({ kind: 'chart', title: 'Histogram (age)', columns: ['age'], figures: [{ title: 'Histogram', svg: '<svg xmlns="http://www.w3.org/2000/svg"><circle r="3"/></svg>' }], notes: { en: ['All 20 rows.'] }, ...more }, dataset);

test('Table 1 is in the report with the cells of the screen, in the language of the report', () => {
  const item = reportItem(tableOneItem(model, { columns: ['arm', 'age', 'sex'], expression: 'age > 30 & sex == "F"' }), dataset);
  for (const locale of RESULT_TABLE_LOCALES) {
    const matrix = createTableOneFormatter({ locale, label: tableOneLabel(locale), options: model.options }).matrix(model);
    const [table] = item.tables[locale];
    assert.deepEqual(table.header, matrix.header);
    assert.deepEqual(table.body.map((row) => row.slice(1)), matrix.body.map((row) => row.slice(1)));
    assert.deepEqual(table.notes, matrix.notes);
  }
  const html = page([itemSection(item, dataset)]);
  for (const cell of item.tables.en[0].body.flat().filter((text) => /\d/.test(text))) assert.ok(html.includes(cell), cell);
  assert.match(html, /age &gt; 30 &amp; sex == &quot;F&quot;/);
  assert.match(html, /<th scope="row" class="text">\u00a0+F/);
  assert.doesNotMatch(html, /undefined|null|<caption>|<pre class="result">/);
  assert.match(page([itemSection(item, dataset)], 'ja'), /次の条件に合う行だけ/);
});

test('a figure is drawn safely, panels have their names, and the note says that the data have changed', () => {
  const html = page([itemSection(chart({ figures: [{ title: '<b>', svg: '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script><circle r="3" onload="x()"/></svg>' }, { title: 'sex: F', svg: '<svg xmlns="http://www.w3.org/2000/svg"/>' }], figuresFailed: 1 }), dataset)]);
  assert.match(html, /<figcaption>&lt;b&gt;<\/figcaption>/);
  assert.match(html, /<figcaption>sex: F<\/figcaption>/);
  assert.match(html, /could not be drawn: 1/);
  assert.doesNotMatch(html, /alert\(1\)|onload/);
  assert.match(page([itemSection(chart(), dataset)]), /1\. Histogram \(age\)<\/h2>.*All 20 rows/s);
  assert.doesNotMatch(page([itemSection(chart(), dataset)]), /figcaption>|data were changed/);
  const later = { ...dataset, revision: 4 };
  assert.ok(isOfOtherData(chart(), later));
  assert.match(page([itemSection(chart(), later)]), /the data were changed after this was made/);
});

test('it has no settings or result to choose, and goes through the project', () => {
  const section = itemSection(chart(), dataset);
  assert.deepEqual(partsOf(section).map(({ key }) => key), ['includeComment', 'includeProvenance']);
  assert.deepEqual(commonParts([section]).map(({ key }) => key), ['includeComment', 'includeProvenance']);
  const reportItems = [chart(), reportItem(tableOneItem(model, { columns: ['age'] }), dataset)];
  const report = { id: 'r', title: 'R', sections: reportItems.map((item) => itemSection(item, dataset)) };
  const restored = parseProjectSnapshot(JSON.parse(JSON.stringify(createProjectSnapshot(dataset, [], { reportItems, reports: [report] }))));
  assert.deepEqual(restored.reportItems, JSON.parse(JSON.stringify(reportItems)));
  assert.equal(page(restored.reports[0].sections), page(report.sections));
});

test('the words are there in all languages, with the same places to fill', () => {
  for (const [key, texts] of Object.entries(REPORT_ITEM_TEXTS)) {
    assert.equal(new Set(texts).size, 8, key);
    for (const text of texts) assert.deepEqual(text.match(/\{\w+\}/g), texts[0].match(/\{\w+\}/g), key);
  }
});
