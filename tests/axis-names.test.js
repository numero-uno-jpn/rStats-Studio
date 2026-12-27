// The names of the axes in the image (charts/axis-names.js). Without a browser the widths are the estimate of chart-names.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fitAxisNames, inLines } from '../src/charts/axis-names.js';
import { textWidth } from '../src/charts/chart-names.js';

test('a name stays in one line where it fits, takes two where it does not, and only then loses its end', () => {
  assert.equal(inLines('Age (years)', 12, 200), 'Age (years)');
  assert.equal(inLines('Mean of the systolic blood pressure', 12, 170), 'Mean of the systolic\nblood pressure');
  assert.equal(inLines('body_mass_after_the_first_visit', 12, 150), 'body_mass_after_\nthe_first_visit');
  // At a space rather than within a word.
  assert.equal(inLines('sex: male (基準: female)', 12, 120), 'sex: male\n(基準: female)');
  assert.match(inLines('収縮期血圧の治療前からの変化量', 12, 110), /^[^\n…]+\n[^\n…]+$/);
  for (const name of ['Donaudampfschifffahrtsgesellschaft', 'one two three four five six seven eight nine ten eleven twelve', '長い名前'.repeat(20)]) {
    const lines = inLines(name, 12, 100).split('\n');
    assert.ok(lines.length <= 2 && lines.every((line) => textWidth(line, 12) <= 100) && lines.at(-1).endsWith('…'), lines.join('|'));
  }
  assert.ok(!inLines('one two three four five', 12, 80, { most: 1 }).includes('\n'));
});

test('the second line gets its room, and a chart whose names fit is left as it is', () => {
  const size = { width: 354, height: 266 };
  const centred = { labelAnchor: 'center' };
  const options = { marginLeft: 72, marginBottom: 52, style: { fontSize: '12px' }, x: { ...centred, label: 'Group', labelOffset: 45 }, y: { ...centred, label: 'Quadratwurzel des absoluten standardisierten Residuums', labelOffset: 65 } };
  const fitted = fitAxisNames(options, size);
  assert.match(fitted.y.label, /^[^\n]+\n[^\n]+$/);
  assert.deepEqual([fitted.marginLeft - 72, fitted.y.labelOffset - 65], [15, 15]);
  assert.deepEqual([fitted.x, fitted.marginBottom], [options.x, 52]);
  const short = { ...options, y: { ...options.y, label: 'Score' } };
  assert.deepEqual(fitAxisNames(short, size), short);
  // Below the name of the x axis the numbers at risk: one line. No axis, or a name at its end: untouched.
  const long = 'a name of the axis that is much longer than there is room for in the image at this width';
  assert.ok(!fitAxisNames({ ...options, marginBottom: 130, x: { ...centred, label: long, labelOffset: 40 } }, size).x.label.includes('\n'));
  for (const y of [{ axis: null, label: long, ...centred }, { label: long }, { label: null, ...centred }]) assert.equal(fitAxisNames({ ...options, y }, size).y, y);
});
