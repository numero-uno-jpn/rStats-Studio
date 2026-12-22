// Data that are easy to get wrong, for the wizard (UI specification §31): writes the CSV files beside this script.
//   node tests/fixtures/wizard-traps/make-data.mjs
// Made up, the same on every run. What is tricky about each file, and what should come out, is in cases.mjs.
import { writeFileSync } from 'node:fs';

let state = 1;
const seed = (value) => { state = value; };
const uniform = () => { state = (state * 16807) % 2147483647; return state / 2147483647; };
const normal = () => Math.sqrt(-2 * Math.log(uniform())) * Math.cos(2 * Math.PI * uniform());
const range = (n, make) => Array.from({ length: n }, (_, i) => make(i));
const round = (value, digits = 1) => Number(value.toFixed(digits));
const quote = (value) => (/[",]/.test(String(value)) ? `"${String(value).replaceAll('"', '""')}"` : String(value));
function save(name, head, rows) {
  writeFileSync(new URL(`./${name}.csv`, import.meta.url), [head, ...rows].map((row) => row.map(quote).join(',')).join('\r\n') + '\r\n');
}

seed(101);
save('01-group-codes', ['患者 ID', '投与群 (1=対照)', '最高血圧 (mmHg)'], range(90, (i) => {
  const group = 1 + (i % 3);
  return [`P${i + 1}`, group, i === 7 ? 'NA' : i === 20 ? '' : round(130 + [0, -8, -15][group - 1] + 9 * normal())];
}));

seed(102);
save('02-dose-words', ['用量', '改善度'], range(60, (i) => { const k = i % 3; return [['5mg', '10mg', '20mg'][k], round(10 + 6 * k + 6 * normal())]; }));

seed(103);
save('03-skewed-crp', ['治療', 'CRP'], range(60, (i) => [i % 2 ? '新薬' : '従来', round(Math.exp(0.6 + 1.1 * normal() - (i % 2 ? 0.7 : 0)), 2)]));

seed(104);
save('04-code-999', ['性別', '身長'], range(60, (i) => [i % 2 ? '男' : '女', i % 20 === 3 ? 999 : round(i % 2 ? 171 + 6 * normal() : 158 + 5 * normal())]));

seed(105);
save('05-detection-limit', ['群', 'トロポニン', '脈拍'], range(50, (i) => [i % 2 ? 'A' : 'B', i % 6 === 0 ? '<0.01' : round(0.01 + 0.2 * uniform(), 3), i % 2 ? '７２' : '８' + String.fromCharCode(0xFF10 + (i % 10))]));

seed(106);
save('06-paired-missing', ['治療前', '治療後', '治療前の症状', '治療後の症状'], range(40, (i) => {
  const before = 150 + 10 * normal();
  return [i === 3 ? '' : round(before), [5, 9].includes(i) ? '' : round(before - 6 + 5 * normal()), i < 26 ? 'あり' : 'なし', i < 10 || i === 30 ? 'あり' : 'なし'];
}));

seed(107);
save('07-many-rows', ['患者番号', '薬', '測定回', '痛み'], range(20, (p) => { const own = 3 * normal(); return range(4, (k) => [p + 1, p % 2 ? 'A' : 'B', k + 1, round(50 + own - 2 * k + normal())]); }).flat());

save('08-uneven-groups', ['病棟', '合併症'], [['一般', 1000, 50], ['ICU', 30, 4], ['HCU', 10, 2]].flatMap(([ward, n, yes]) => range(n, (i) => [ward, i < yes ? 'あり' : 'なし'])));

save('09-zero-cell', ['治療', '再発'], [['A', 0], ['B', 5]].flatMap(([group, yes]) => range(12, (i) => [group, i < yes ? 1 : 0])));

seed(110);
save('10-falls', ['介入', '年齢', '観察月数', '転倒回数'], range(160, (i) => {
  const months = i % 2 ? 12 : 4;
  let count = 0;
  for (let t = -Math.log(uniform()); t < months * (i % 2 ? 0.05 : 0.1); t -= Math.log(uniform())) count += 1;
  return [i % 2 ? '運動' : '通常', round(75 + 6 * normal(), 0), months, count];
}));

seed(111);
save('11-separation', ['再入院', '在宅酸素', '年齢', 'BMI', '同居', '喫煙', '糖尿病', '高血圧'], range(60, (i) => {
  const back = i % 6 === 0;
  return [back ? 'あり' : 'なし', back ? '使用' : i % 7 === 1 ? '使用' : '不使用', round(70 + 8 * normal(), 0), round(23 + 3 * normal()), ...range(4, () => (uniform() < 0.5 ? 'はい' : 'いいえ'))];
}).map((row, i) => (row[0] === 'あり' ? row : [row[0], '不使用', ...row.slice(2)])));

seed(112);
save('12-survival-words', ['観察年数', '転帰', '治療'], range(80, (i) => {
  const time = Math.floor(-Math.log(uniform()) * (i % 2 ? 6 : 3));
  return [Math.min(time, 7), time < 7 && uniform() < 0.8 ? '死亡' : '生存', i % 2 ? '新' : '旧'];
}));

seed(113);
save('13-competing-codes', ['日数', '結果 (0=打切 1=再発 2=他因死)', '群'], range(120, (i) => {
  const [a, b, c] = [-Math.log(uniform()) * (i % 2 ? 60 : 25), -Math.log(uniform()) * 60, 80 * uniform()];
  const time = Math.min(a, b, c);
  return [round(time) + 0.1, time === a ? 1 : time === b ? 2 : 0, i % 2 ? '新' : '旧'];
}));

seed(114);
save('14-low-is-disease', ['貧血', 'Hb', '検査 (1=陽性 2=陰性)'], range(70, (i) => {
  const sick = i % 5 < 2;
  return [sick ? 'あり' : 'なし', round((sick ? 10 : 13.2) + 1.4 * normal()), sick ? (i % 10 === 0 ? 2 : 1) : (i % 14 === 3 ? 1 : 2)];
}));

seed(115);
save('15-two-raters', ['医師A', '医師B', '機器A', '機器B'], range(60, (i) => {
  const grade = 1 + (i % 3);
  const size = 10 + 90 * uniform();
  return [grade, i % 6 === 5 ? 4 : i % 7 === 0 ? Math.min(4, grade + 1) : grade, round(size + normal()), round(1.15 * size + 5 + normal())];
}));

save('16-meta-zeros', ['研究', '治療群 発生', '治療群 人数', '対照群 発生', '対照群 人数'], [
  ['佐藤 2010', 0, 40, 3, 41], ['鈴木 2012', 0, 25, 0, 24], ['高橋 2014', 4, 120, 11, 118], ['田中 2016', 7, 210, 15, 205], ['伊藤 2018', 2, 60, 6, 62], ['渡辺 2020', 9, 300, 20, 298],
]);
save('17-meta-impossible', ['研究', '発生', '人数'], [['A', 5, 40], ['B', 62, 55], ['C', 8, 70], ['D', 6, 66], ['E', 11, 90]]);

seed(118);
save('18-u-shape', ['年齢', '入院リスク'], range(80, (i) => { const age = 10 + i; return [age, round(20 + 0.03 * (age - 50) ** 2 + 4 * normal())]; }));

seed(119);
save('19-not-worse', ['薬', '痛み', '痛み2'], range(200, (i) => [i % 2 ? '新薬' : '標準薬', round((i % 2 ? 40.5 : 40) + 5 * normal()), round((i % 2 ? 46 : 40) + 5 * normal())]));

seed(120);
save('20-small-same', ['機種', '測定値'], range(12, (i) => [i % 2 ? '新' : '旧', round((i % 2 ? 101 : 100) + 12 * normal())]));

seed(121);
save('21-odd-columns', ['施設', '値', '値', '空の列', 'メモ', '群'], range(41, (i) => ['本院', round(10 + normal()), round(12 + normal()), '', `所見${i + 1}`, i === 40 ? 'C' : i % 2 ? 'A' : 'B']));

seed(122);
save('22-reversed-item', ['問1', '問2', '問3 (逆転)', '問4'], range(80, () => { const level = normal(); const item = (sign) => Math.min(5, Math.max(1, Math.round(3 + sign * level + 0.6 * normal()))); return [item(1), item(1), item(-1), item(1)]; }));

seed(123);
save('23-region-codes', ['地域 (1=東 2=西 3=南)', '喫煙', '満足度 (1-5)'], range(90, (i) => [1 + (i % 3), uniform() < [0.2, 0.5, 0.35][i % 3] ? 1 : 0, 1 + Math.floor(5 * uniform())]));
