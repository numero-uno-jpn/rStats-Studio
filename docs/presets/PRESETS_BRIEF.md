# ChatGPT への作業の決まり: 生成フォームの分析のプリセット (例)

rStats Studio (Vue 3 の統計アプリ) の分析には「例を読み込む」ボタンがあり、例のデータと設定を一度に入れて、すぐ実行できるようにします。rStats.js の関数から自動で作った「生成フォーム」の分析 (約 710 関数) には、まだ例がありません。あなたの仕事は、各関数の **バインディング** (`src/generated/bindings/<分野>/<関数名>.js`、データだけの JavaScript) に、例 (`example`) を書き足すことです。

計画は `docs/presets/PLAN.ja.md`。

## 1. ブランチと触ってよいファイル

- 作業は `work/presets` ブランチ。ほかのブランチには触らない。外部のリポジトリやサービスにも書き込まない (Issue なども作らない)。気づいたことは記録に書く
- 変更してよい: `src/generated/bindings/**/*.js` の **`example` の欄を足すことだけ** (ほかの欄 (`columns`、`formula`、`hidden` など) は変えない。間違いに気づいたら記録に書く)
- 追加してよい: `src/data/preset-datasets/<id>.js` (新しいデータ。4 節) と、その目次 `src/data/preset-datasets/index.js` への 1 行
- 変更してよい: `docs/presets/TARGETS.md` の状態の欄、`docs/presets/PRESETS_LOG.md` (記録)
- 禁止: ほかのファイルの変更、テストの追加・変更、依存の追加、統計の計算や画面の部品を書くこと

## 2. 読むもの・進める順

1. この文書
2. `docs/presets/PRESETS_LOG.md` (記録。どこまで進んだか)
3. `docs/presets/DATASETS.md` (使えるデータの一覧: 列の名前・型・尺度・カテゴリの値)
4. 手本 (例のある関数): `src/generated/bindings/tests/tTest.js`、`tests/coxph.js` (2 つの形)、`tests/lm.js`、`emmeans/emmeans.js` (当てはめ結果を使う)、`tests/kruskalTest.js`、`tests/pwrTTest.js` (データなし)、`tests/mcnemarTest.js` の `table` の形と `src/data/preset-datasets/paired-test-agreement.js` (新しいデータ)
5. バインディングの決まり: `docs/rstats-ui/CHATGPT_BRIEF.md` (欄の種類: `columns` の `values`・`name`・`names`・`matrix`・`data`、`models`、式の枠)。メタデータの要約: `docs/rstats-ui/metadata/`
6. 対象の一覧: `docs/presets/TARGETS.md`。分野の順: `tests` → `descriptive` → `regression` → `mixed` → `multivariate` → `timeseries` → `smoothing` → `causal` → `emmeans` → `distributions`。分野の中は表の順

## 3. 例の書き方

バインディングの `overloads` の **各項目 (形) に 1 つ** `example` を書きます (`key` のある見せ方も 1 つの形)。

```js
{
  id: 'sig-02',
  label: { ... }, formula: { ... },           // ← 既存の欄はそのまま
  example: {
    label: { en: '...', ja: '...' },          // 任意。例が何を示すかが一目でわからないとき (例: '1 標本: くちばしの長さの平均は 44 mm か')
    data: { sample: 'palmer-penguins' },      // データ (下の順で選ぶ)。数を打つだけの関数は書かない
    slots: { response: 'body_mass_g', group: 'sex' },          // 式の枠 → 列の名前 (multiple の枠は配列)
    columns: { x: 'bill_length_mm', specs: ['species'] },      // columns の欄 → 列の名前 (names・matrix は配列、values・name は 1 つ)
    values: { 'options.mu': 44, 'options.alternative': 'less' }, // 人が打つ欄 (path → 値)。必須の欄は必ず書く
    levels: { sex: ['female', 'male'] },      // 任意。カテゴリの順・イベントの値 (列の名前 → 値の並び。2 値のイベントは [0 の値, 1 の値])
    models: { object: 'lm' },                 // 当てはめ結果の欄 → その関数の名前 (その関数の例を先に実行してカードにする)
                                              // 複数のモデルを受ける欄 (バインディングで multiple: true) は名前の配列: { fits: ['lm'] }
    columnRoles: { treatment: 'nominal' },    // 任意。列の尺度を上書き (数値の 0/1 を群として使うときなど)
  },
}
```

- **列の名前は `DATASETS.md` のとおりに** (大文字小文字も同じ)。存在しない列はテストで落ちる
- **`columns` の値は列の名前**。バインディングの欄の種類 (`'matrix'`、`'values'`、`'names'`) を写さない。行列 (`matrix`) の欄は、行列の列にする列の名前の配列: `columns: { table: ['after_positive', 'after_negative'] }`
- 必須の欄は、列・式・当てはめ結果で埋まらなければ `values` に書く (書かないとテストで「値が必要」と落ちる)
- **データの選び方の順**
  1. rStats.js のサンプルデータ (`{ sample: '<id>' }`): 12 個。分析の意味に合う列を選ぶ。数万行のデータ (metro-interstate-traffic-volume、bank-marketing) は重いので、ほかに合うものがあればそちらを使う
  2. アプリの組み込みデータ (`{ builtin: '<名前>' }`): メタ分析・時系列などの 11 個
  3. 新しいデータ (`{ dataset: '<id>' }`): 1・2 に合うものがどうしてもないときだけ (4 節)
- **統計として意味のある例にする**: 結果の列は連続、群は名義か順序、2 群の検定は 2 値の群、対応のある検定は同じ対象の 2 つの列、生存時間は時間とイベントの列。例を実行すると、その関数がふつうに使われる場面の結果が出るようにする
- **数を打つだけの関数** (検出力・サンプルサイズ、分布の関数など): `data` を書かず `values` だけ。検出力の計算は、求めたい量 (例: n) を空けて残りを書く
- **当てはめ結果を使う関数** (`models` のある欄): `models: { <path>: '<当てはめる関数>' }`。**値は関数の名前 (文字列)、下の `{ fn, ... }`、またはその配列**。バインディングの `models` の書き方 (`{ kinds: [...], multiple: true }`) を写さない。**その関数にも例があり、同じデータを使うこと** (`emmeans` の例は `lm` の例と同じ palmer-penguins)。当てはめる関数にまだ例がなければ、**表の順が後の関数でも先にその関数に例を書き** (その回のファイル数に数え、記録に書く)、それを使う。「当てはめる関数に例がない」を理由に「なし」にしない
  当てはめる関数の例の式を変えたいときは `modelFormulas: { <path>: 'y ~ a * b' }` を足す (交互作用が要るときなど)
  同じ関数の別のモデルが要るとき (2 つのモデルの比較など) は、名前の代わりに `{ fn: '<関数>', overload: '<形>', slots, columns, values, levels, formula, ... }` と書く (2026-12-26〜)。`overload` のほかは、その関数の例の同じ欄を置き換える。`overload` を書かなければ最初の例を使う
- 1 つの形に 2 つ目の例を足すときは、`example` の隣に `moreExamples: [{ label: { en, ja }, data, ... }]` (2026-12-26〜。例: `mixed/lmer.js` の交互作用)。`label` は必ず書く (一覧で見分けるため)
- **`key` のある見せ方** (度数表など) にも例を 1 つ
- **例を作れない形**: 書かない。`TARGETS.md` を `なし` にし、記録に理由を書く (例: 必須の欄に人が JSON を書く必要がある)

## 4. 新しいデータを作るとき

- 1・2 に合うデータがどうしてもないときだけ (例: 2×2 の度数表、正方の距離行列、対応のあるカテゴリの組)
- `src/data/preset-datasets/<id>.js` に **データそのもの** を書く (プログラムで値を作らない)。手本は `paired-test-agreement.js`
  - `id` (ファイル名と同じ、英小文字とハイフン)、`name`・`description` (`en` と `ja`)、`license: 'CC0-1.0 (synthetic, made for rStats Studio)'`、`made` (どう作ったか)、`checked` (中身を確かめたこと: 合計、範囲、期待する結果の向きなど)
  - `variables`: `{ name, type: 'number' | 'integer' | 'text', role?, levels? }` (列の名前は英小文字と `_`)
  - `rows`: 行の配列 (各行は `variables` の順の値の配列)。**500 行まで**。欠測は `null`
- **中身を自分で確かめる**: 値の範囲・合計・行数が説明と合うか、例の関数で意味のある結果になるか (例: 有意になる / ならないのどちらを示したいか) を考えて `checked` に書く。実在の人や組織のデータを写さない (合成データ)
- 目次 `src/data/preset-datasets/index.js` に import を **1 行に 1 つ** 足し、配列にも足す
- 新しいデータは、最後にユーザーが確かめる。記録の回ごとに、作ったデータの一覧を書く

## 5. 自己点検 (1 ファイルごと)

- `example` は形ごとに **1 つ** (同じ項目に 2 つ書くと、後のほうしか残らない)。既存の欄を変えていない
- 列の名前が `DATASETS.md` (または新しいデータ) に実在する。式の枠の名前・`columns`・`models` の path がその形の欄にある
- `models` の関数に例があり、同じデータ
- 文字列の中に `'` があれば `"..."` で囲む。`\n` という 2 文字を書かない。括弧の対応
- 新しいデータ: 行の値の数が `variables` の数と同じ、500 行以下、`made`・`checked` がある

## 6. 進め方と記録 (`docs/presets/PRESETS_LOG.md`)

- **1 回のコミットは同じ分野の 20 ファイルまで**。見出し: `feat: presets <分野> <最初>..<最後>`
- コミットのたびに `PRESETS_LOG.md` に回の記録を足し、先頭の「全体の状況」の表を書き直す (形の数で数える)
  ```markdown
  ## 回 3 — tests (anova..cohensD)
  - コミット: feat: presets tests anova..cohensD
  - 済 (形 24): anova, Anova, ansariTest, ...
  - なし (形 2): aovEz sig-01 — 必須の欄に JSON の入力が要る
  - 新しいデータ: two-by-two-trial (2×2 の度数表、fisher 系に使う)
  - 迷ったこと: ...
  - 次: tests/coxEquality
  ```
- **止まる条件**: 同じ理由の「なし」や迷いが 5 件たまった / 決まりと手本が食い違う / 書き込み・コミットの失敗 / 会話で書ける量の終わりに近づいた。止まるときは記録に「止まった理由」と再開の位置を書き、そこまでをコミットして報告する
- **再開**: 記録の「次」から。決まりが直されていたら、それに従う
- 生成ファイルの構文検査と `node --test tests/generated-examples.test.js` を必ず実行し、両方成功したことを確認する

## 7. 報告

1. 全体の状況の表
2. この会話のコミットの一覧
3. 「なし」にした形と理由、作った新しいデータの一覧
4. 止まった場合はその理由
