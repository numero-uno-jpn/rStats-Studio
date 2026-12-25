// The encoding of text files by the language of the screen, and what the import says of a sheet.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as io from '@numero-uno-jpn/rstats/io';
import { datesAsNumbersNote, encodingChoices, importNotes } from '../src/i18n/data-reshape.js';
import { readInLanguage } from '../src/services/file-encoding.js';
import { datesAmongNumbers, tidyExcelDates } from '../src/services/rstats-io.js';

const FILES = {
  korean: 'wMy4pyzB9r+qCrHowLrB1iy8rb/vCg==', // 이름,지역 / 김은주,서울 (EUC-KR)
  chinese: '0NXD+yy12Mf4CtXFzrAssbG+qQo=', // 姓名,地区 / 张伟,北京 (GB18030)
  japanese: 'joGWvCySbojmCo5Sk2Msk4yLngo=', // 氏名,地域 / 山田,東京 (Shift_JIS)
  german: 'R3L232UsU3RyYd9lCjEsTfxsbGVyCjIsSvZyZwo=', // Größe,Straße (windows-1252)
  unicode: Buffer.from('이름,지역\n김,서울\n').toString('base64'),
};
function read(name, locale, asked) {
  const file = Buffer.from(FILES[name], 'base64');
  const bytes = file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength);
  const readAs = (encoding) => io.readCsv(bytes, encoding ? { encoding } : {});
  const { result, choose } = readInLanguage(bytes, readAs(asked), { asked, locale, read: readAs });
  return { names: result.columns.map((column) => column.name).join(), encoding: result.encoding, choose, warnings: result.warnings };
}

test('each language of the screen reads the files of that language, without a question', () => {
  for (const [name, locale, names] of [['korean', 'ko', '이름,지역'], ['chinese', 'zh', '姓名,地区'], ['japanese', 'ja', '氏名,地域'], ['german', 'de', 'Größe,Straße']]) {
    const found = read(name, locale);
    assert.deepEqual([found.names, found.choose, found.warnings], [names, false, []], locale);
  }
});

test('in English, and for a file that cannot be of the language, the encoding is offered', () => {
  for (const name of ['korean', 'chinese', 'japanese', 'german']) assert.equal(read(name, 'en').choose, true, name);
  assert.equal(read('german', 'ja').choose, true);
  // Chosen: read so, and still open to another choice.
  const chosen = read('korean', 'en', 'euc-kr');
  assert.deepEqual([chosen.names, chosen.choose], ['이름,지역', true]);
});

test('Unicode is read as it is in every language', () => {
  for (const locale of ['en', 'ja', 'ko', 'zh', 'de']) assert.deepEqual([read('unicode', locale).names, read('unicode', locale).choose], ['이름,지역', false]);
});

test('the choices are named by language, with the present one among them', () => {
  const choices = encodingChoices('euc-kr', 'ja');
  assert.ok(choices.some(({ value, label }) => value === 'euc-kr' && label.startsWith('韓国語')));
  assert.equal(encodingChoices('windows-1251', 'en')[0].value, 'windows-1251');
});

test('dates among numbers are named by their cells, and leave the other warnings', () => {
  const { cells, others } = datesAmongNumbers(['Expecting numeric in E4 / R4C5: got a date', "Expecting numeric in B2 / R2C2: got 'a'"]);
  assert.deepEqual([cells, others.length], [['E4'], 1]);
  const metadata = { datesAsNumbers: { count: 7, cells: ['E4', 'E6'] } };
  assert.match(datesAsNumbersNote(metadata, 'ja'), /\(E4, E6, … \(7\)\)/);
  assert.equal(importNotes(metadata, 'en').length, 1);
  assert.deepEqual(importNotes({}, 'en'), []);
});

test('Excel dates as numbers are days, and date-times seconds, as from the other files', () => {
  const read2 = (values) => tidyExcelDates({ columns: [{ name: 'd', type: 'date' }], data: { d: values } });
  assert.deepEqual(read2([1704499200, null, 1706745600]).data.d, [19728, null, 19754]);
  const times = read2([1704533400, 1706745600]);
  assert.deepEqual([times.data.d, times.columns[0].sourceType], [[1704533400, 1706745600], 'datetime']);
});
