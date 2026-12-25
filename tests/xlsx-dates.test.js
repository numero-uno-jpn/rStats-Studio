// Dates and times in Excel files: tests/fixtures/reader/dates*.xlsx (see the README there).
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import * as io from '@numero-uno-jpn/rstats/io';
import { makeVariables, readByExtension, readExcelDates } from '../src/services/rstats-io.js';
import { numberFormatKind } from '../src/services/xlsx-dates.js';

async function read(name, xlsx = {}) {
  const file = Buffer.from(await readFile(new URL(`./fixtures/reader/${name}.xlsx.base64`, import.meta.url), 'utf8'), 'base64');
  const bytes = file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength);
  const result = await readExcelDates(io, bytes, { xlsx }, readByExtension(io, bytes, 'xlsx', { xlsx }).result);
  return { ...result, variables: makeVariables(result, 'xlsx', { xlsx }) };
}

test('number formats: a time has no day and no year', () => {
  for (const [id, code] of [[20], [46], [170, 'h:mm'], [170, '[h]:mm:ss'], [170, 'mm:ss.0'], [170, 'h"時"mm"分"'], [170, '[$-409]h:mm AM/PM;@']]) assert.equal(numberFormatKind(id, code), 'time', code ?? id);
  for (const [id, code] of [[14], [22], [170, 'yyyy-mm-dd h:mm'], [170, '[$-411]ggge"年"m"月"d"日"'], [170, 'mmm']]) assert.equal(numberFormatKind(id, code), 'date', code ?? id);
  for (const [id, code] of [[0], [2], [170, 'General'], [170, '0.00E+00'], [170, '#,##0"days"'], [170, '[Red]0.0']]) assert.equal(numberFormatKind(id, code), null, code ?? id);
});

for (const name of ['dates', 'dates1904']) {
  test(`${name}: dates among text stay dates, and the text stays as it is`, async () => {
    const { data } = await read(name);
    assert.deepEqual(data.mixdate, ['2024-01-06', '不明', null, '45']);
    assert.deepEqual(data.mixtime, ['09:30:00', '不明', null, '0.5']);
    assert.deepEqual(data.mixdt, ['2024-01-06T09:30:00Z', '不明', '2024-03-01T00:00:00Z', '7']);
    assert.deepEqual(data.jp, ['2024-01-06', '令和', null, 'TRUE']);
  });
  test(`${name}: columns of times are times, also beyond 24 hours`, async () => {
    const { data, variables } = await read(name);
    assert.deepEqual(data.dur, ['26:15:00', '30:00:00', null, '48:00:00']);
    // Past the 29 February 1900 of Excel, which never was. (An hour of that day cannot be read by the engine.)
    assert.deepEqual(data.longdur.filter((_, row) => row !== 2), ['1500:00:00', '1439:00:00', '01:00:00']);
    assert.equal(variables.find((variable) => variable.name === 'dur').source.type, 'time');
    // Moments of our days, shown without their date, are still moments.
    assert.equal(data.shown[0], '2024-01-06T09:30:00Z');
    assert.equal(variables.find((variable) => variable.name === 'shown').source.type, 'datetime');
  });
  test(`${name}: read as numbers, times are seconds`, async () => {
    const { data } = await read(name, { dates: 'number' });
    assert.deepEqual(data.dur, [94500, 108000, null, 172800]);
    assert.deepEqual(data.mixdate, ['2024-01-06', '不明', null, '45']);
  });
}

test('the types asked for in the settings are left alone', async () => {
  const { data } = await read('dates', { colTypes: 'text' });
  assert.equal(data.mixdate[0], '45297');
});
