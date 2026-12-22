// What should come out for the data of make-data.mjs. Written down before the wizard was tried on them.
//   file, trap (what is easy to get wrong), purpose, answers (columns by name)
//   test     the method that should be recommended, or a list of acceptable ones
//   stop     true: the wizard should not go on to a method here
//   says     a pattern that must appear in the Japanese text of the cards
//   absent   columns that must not be offered for the question `answers` stops at
//   check    ({ values, text, step, rows }, near) → checks of the numbers, computed here without the app's functions
const mean = (list) => list.reduce((sum, value) => sum + value, 0) / list.length;
const variance = (list) => { const m = mean(list); return list.reduce((sum, value) => sum + (value - m) ** 2, 0) / (list.length - 1); };
const numbers = (rows, name, test = () => true) => rows.filter((row) => row[name] !== null && test(row)).map((row) => Number(row[name]));
const groups = (outcome, group, rest = {}) => ({ outcome, design: 'groups', group, unit: 'one', ...rest });
/** The first number stored under one of some names, anywhere in a result. */
export function find(result, ...names) {
  const queue = [result];
  for (let i = 0; i < queue.length && i < 5000; i += 1) {
    const item = queue[i];
    if (!item || typeof item !== 'object') continue;
    for (const name of names) { const value = Array.isArray(item[name]) && item[name].length === 1 ? item[name][0] : item[name]; if (typeof value === 'number') return value; }
    queue.push(...Object.values(item));
  }
  return undefined;
}

export const cases = [
  { file: '01-group-codes', trap: '群が 1・2・3 の数字、列名に空白と括弧、NA と空欄の欠測', purpose: 'groups', answers: groups('最高血圧 (mmHg)', '投与群 (1=対照)', { belief: 'symmetric', ordered: false, pairs: 'control', control: '1' }), test: 'dunnett',
    check({ text }, near, assert) { const [, two, three] = /statistic[^2]*2 +(-?[0-9.]+)[^3]*3 +(-?[0-9.]+)/.exec(text) ?? []; assert.ok(Number(two) < 0 && Number(three) < Number(two), 'groups 2 and 3 minus control 1 should be below 0'); } },
  { file: '02-dose-words', trap: '用量が文字 (文字順では 10mg, 20mg, 5mg)', purpose: 'groups', answers: groups('改善度', '用量', { belief: 'skewed', ordered: true }), test: 'jonckheere', says: /5mg.*10mg.*20mg/s },
  { file: '03-skewed-crp', trap: '右に長く偏った値で「わからない」', purpose: 'groups', answers: groups('CRP', '治療', { belief: 'unsure' }), test: 'brunner-munzel', says: /右/ },
  { file: '04-code-999', trap: '欠測の代わりの 999 が混ざる', purpose: 'groups', answers: groups('身長', '性別', { belief: 'unsure' }), test: 'brunner-munzel', says: /離れた値/ },
  { file: '05-detection-limit', trap: '「<0.01」や全角の数字で、列が文字になる', purpose: 'groups', answers: {}, absent: ['トロポニン'] },
  { file: '06-paired-missing', trap: '前後の片方だけ欠測', purpose: 'groups', answers: { outcome: '治療前', design: 'repeated', repeated: ['治療後'], unit: 'one', belief: 'symmetric' }, test: 'paired-t',
    check({ values, rows }, near) { const d = rows.filter((row) => row.治療前 !== null && row.治療後 !== null).map((row) => row.治療前 - row.治療後); near(Math.abs(find(values, 'statistic')), Math.abs(mean(d)) / Math.sqrt(variance(d) / d.length)); near(find(values, 'parameter', 'df'), d.length - 1); } },
  { file: '06-paired-missing', trap: '前後のあり・なし (変化は 17 人だけ)', purpose: 'groups', answers: { outcome: '治療前の症状', design: 'repeated', repeated: ['治療後の症状'], unit: 'one' }, test: 'mcnemar', says: /25/ },
  { file: '07-many-rows', trap: '1 人 4 行のデータを群で比べる', purpose: 'groups', answers: groups('痛み', '薬', { unit: 'many' }), stop: true },
  { file: '07-many-rows', trap: '1 人 4 行のデータの要因 (患者番号は数字)', purpose: 'regression', answers: { outcome: '痛み', unit: 'many', person: '患者番号', factors: ['薬', '測定回'], measure: 'amount' }, test: 'linear-mixed' },
  { file: '08-uneven-groups', trap: '群の人数が 1000・30・10', purpose: 'groups', answers: groups('合併症', '病棟', { ordered: false, pairs: 'overall' }), test: 'fisher', check({ values }, near) { near(find(values, 'pValue'), 0.0227, 0.002); } },
  { file: '09-zero-cell', trap: '片方の群は 0 人、値は 0/1', purpose: 'groups', answers: groups('再発', '治療'), test: 'n-1-chisq', check({ values }, near) { near(find(values, 'statistic'), (24 * (0 * 7 - 12 * 5) ** 2) / (12 * 12 * 5 * 19) * (23 / 24)); } },
  { file: '10-falls', trap: '回数が 0 から数回、観察の長さが群で違う (長さを無視すると向きが逆)', purpose: 'regression', answers: { outcome: '転倒回数', unit: 'one', factors: ['介入'], measure: 'count', exposure: 'different', length: '観察月数' }, scale: 'continuous', test: 'quasi-poisson',
    check({ text, rows }, near, assert) { const rate = (group) => numbers(rows, '転倒回数', (row) => row.介入 === group).reduce((a, b) => a + b, 0) / numbers(rows, '観察月数', (row) => row.介入 === group).reduce((a, b) => a + b, 0); const expected = Math.abs(Math.log(rate('運動') / rate('通常'))); near(Math.abs(Number(text.match(/運動\s+(-?[\d.]+)/)[1])), expected, 1e-3); } },
  { file: '11-separation', trap: '在宅酸素が再入院を完全に分ける', purpose: 'regression', answers: { outcome: '再入院', unit: 'one', factors: ['在宅酸素', '年齢'], event: 'あり', complete: 'yes' }, says: /在宅酸素.*(分かれ|一方|だけ|すべて|全員|0)/s, test: ['logistic-regression', 'blocked'] },
  { file: '11-separation', trap: '10 人の出来事に 6 つの要因', purpose: 'regression', answers: { outcome: '再入院', unit: 'one', factors: ['年齢', 'BMI', '同居', '喫煙', '糖尿病', '高血圧'], event: 'あり', complete: 'yes' }, says: /少な/, test: ['logistic-regression', 'blocked'] },
  { file: '12-survival-words', trap: '年単位の時間 (値が 8 種類、0 年を含む)、転帰が文字', purpose: 'survival', answers: { time: '観察年数', status: '転帰', event: '死亡', unit: 'one', goal: 'groups', group: '治療' }, test: 'logrank',
    check({ text, rows }, near) {
      // Log-rank by its definition.
      const all = rows.map((row) => [row.観察年数, row.転帰 === '死亡', row.治療 === '新']);
      let [difference, spread] = [0, 0];
      for (const time of new Set(all.filter((row) => row[1]).map((row) => row[0]))) {
        const risk = all.filter((row) => row[0] >= time); const n = risk.length; const n1 = risk.filter((row) => row[2]).length;
        const dead = risk.filter((row) => row[0] === time && row[1]); const d = dead.length;
        difference += dead.filter((row) => row[2]).length - (d * n1) / n;
        if (n > 1) spread += (d * (n1 / n) * (1 - n1 / n) * (n - d)) / (n - 1);
      }
      near(Number(/Chisq = ([0-9.]+)/.exec(text)?.[1]), difference ** 2 / spread, 0.001);
    } },
  { file: '13-competing-codes', trap: '0・1・2 の結果 (競合する出来事)', purpose: 'survival', answers: { time: '日数', status: '結果 (0=打切 1=再発 2=他因死)', event: '1', censor: '0', unit: 'one', goal: 'groups', group: '群' }, test: 'gray' },
  { file: '14-low-is-disease', trap: '低い値が病気、病気の値が五十音で先', purpose: 'diagnostic', answers: { truth: '貧血', disease: 'あり', markers: ['Hb'], unit: 'one', sampling: 'together', direction: '>' }, test: 'roc',
    check({ values, rows }, near) { const [sick, well] = ['あり', 'なし'].map((level) => numbers(rows, 'Hb', (row) => row.貧血 === level)); near(find(values, 'auc'), sick.reduce((sum, a) => sum + well.reduce((s, b) => s + (a < b ? 1 : a === b ? 0.5 : 0), 0), 0) / (sick.length * well.length)); } },
  { file: '14-low-is-disease', trap: '陽性が 1、陰性が 2', purpose: 'diagnostic', answers: { truth: '貧血', disease: 'あり', markers: ['検査 (1=陽性 2=陰性)'], unit: 'one', sampling: 'together', positive: '1' }, test: 'diagnostic-2x2',
    check({ step, rows }, near, assert) { const sick = rows.filter((row) => row.貧血 === 'あり'); const share = (100 * sick.filter((row) => row['検査 (1=陽性 2=陰性)'] === 1).length) / sick.length; const line = step.lines.find((item) => item.key === 'diagnosticSensitivity'); assert.ok(Math.abs(Number(line.params.value) - share) < 0.1 || Math.abs(Number(line.params.value) - share / 100) < 0.001, `sensitivity ${JSON.stringify(line.params)} should be ${share}`); } },
  { file: '15-two-raters', trap: '医師 B だけが 4 を使う (表が正方形にならない)', purpose: 'agreement', answers: { what: 'raters', columns: ['医師A', '医師B'], meaning: 'steps', unit: 'one' }, test: 'weighted-kappa',
    check({ values, rows }, near) {
      const pairs = rows.map((row) => [row.医師A, row.医師B]); const n = pairs.length; const w = (a, b) => (a - b) ** 2;
      const seen = pairs.reduce((sum, [a, b]) => sum + w(a, b), 0) / n;
      const chance = pairs.reduce((sum, [a]) => sum + pairs.reduce((s, [, b]) => s + w(a, b), 0), 0) / n ** 2;
      near(find(values, 'value', 'estimate', 'kappa'), 1 - seen / chance);
    } },
  { file: '15-two-raters', trap: '相関はほぼ 1、しかしずれが大きいほど広がる', purpose: 'agreement', answers: { what: 'methods', columns: ['機器A', '機器B'], unit: 'one', spread: 'unsure' }, test: 'bland-altman-regression' },
  { file: '16-meta-zeros', trap: '発生 0 の研究と、両群とも 0 の研究', purpose: 'meta', answers: { kind: 'counts', event1: '治療群 発生', n1: '治療群 人数', event2: '対照群 発生', n2: '対照群 人数', study: '研究', measure: 'followed' }, test: 'meta-rr', says: /0/,
    check({ values }, near, assert) { const te = find(values, 'TERandom', 'TE.random', 'teRandom'); assert.ok(te < 0, `log risk ratio ${te} should favour treatment`); } },
  { file: '17-meta-impossible', trap: '発生数が人数より多い研究', purpose: 'meta', answers: { kind: 'proportion', event: '発生', n: '人数', study: '研究' }, stop: true, blocked: true, says: /B/ },
  { file: '18-u-shape', trap: '途中で向きが変わる関係で「わからない」', purpose: 'relationship', answers: { first: '年齢', second: '入院リスク', unit: 'one', pattern: 'unsure' }, test: 'curve' },
  { file: '19-not-worse', trap: '小さい方が良い値、差は許容内 → 劣らないと言える', purpose: 'equivalence', answers: { ...groups('痛み', '薬'), goal: 'notWorse', better: 'low', newer: '新薬', margin: 3, belief: 'symmetric' }, test: 'noninferiority-welch',
    check({ values }, near, assert) { const p = find(values, 'pValue'); assert.ok(p < 0.025, `p = ${p}`); } },
  { file: '19-not-worse', trap: '小さい方が良い値、差は許容より大きい → 劣らないと言えない', purpose: 'equivalence', answers: { ...groups('痛み2', '薬'), goal: 'notWorse', better: 'low', newer: '新薬', margin: 3, belief: 'symmetric' }, test: 'noninferiority-welch',
    check({ values }, near, assert) { const p = find(values, 'pValue'); assert.ok(p > 0.5, `p = ${p}`); } },
  { file: '20-small-same', trap: '12 人で有意差なし。同じとは言えない', purpose: 'equivalence', answers: { ...groups('測定値', '機種'), goal: 'same', margin: 5, belief: 'symmetric' }, test: 'equivalence-welch',
    check({ values }, near, assert) { const interval = values?.confInt ?? Object.values(values).find((item) => item?.confInt)?.confInt; assert.ok(interval[0] < -5 || interval[1] > 5, `interval ${interval}`); } },
  { file: '21-odd-columns', trap: '値が 1 種類の列、空の列、全部違うメモ、同じ名前の列', purpose: 'groups', answers: {}, absent: ['施設', '空の列', 'メモ'], offered: ['値', '値.1'] },
  { file: '21-odd-columns', trap: '1 人しかいない群', purpose: 'groups', answers: groups('値', '群', { belief: 'symmetric', ordered: false, pairs: 'overall' }), says: /1 人|少な|n = 1/ },
  { file: '22-reversed-item', trap: '逆転項目を直していない質問紙', purpose: 'agreement', answers: { what: 'items', columns: ['問1', '問2', '問3 (逆転)', '問4'], unit: 'one' }, says: /問3 \(逆転\)/ },
  { file: '23-region-codes', trap: '地域の番号を平均しない', purpose: 'one-sample', answers: { outcome: '地域 (1=東 2=西 3=南)' }, scale: 'nominal', stop: true },
  { file: '23-region-codes', trap: '地域の番号と 0/1 の関係', purpose: 'relationship', answers: { first: '地域 (1=東 2=西 3=南)', second: '喫煙', unit: 'one', ordered: false }, scale: 'nominal', test: ['chisq', 'n-1-chisq'] },
  { file: '23-region-codes', trap: '1〜5 の満足度を段階として地域で比べる', purpose: 'groups', answers: groups('満足度 (1-5)', '地域 (1=東 2=西 3=南)', { ordered: false, pairs: 'overall' }), scale: 'ordinal', test: 'kruskal-wallis' },
];
