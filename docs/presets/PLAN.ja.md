# 生成フォームの分析にプリセット (例) を用意する — rStats Studio

## Context
- 「例を読み込む」(`AnalysisPresetButton`) のプリセットは `src/data/analysis-presets.js` に 39 個 (専用画面の 28 分析) だけ。生成フォームの 711 関数には 1 つもない
- ユーザーの要望 (2026-12-19): できるだけ多くの分析にプリセットを用意する。数が多いので ChatGPT に頼む。作業用のブランチを切り、資料を用意して作業させる
- ユーザーの決定
  - 置き場所: 保守しやすいほう → **各関数のバインディングのファイルの中** (`overloads[].example`)。専用画面の 28 分析は今の `analysis-presets.js` のまま
  - データ: できるだけ既存のデータ (rStats.js のサンプル 12 個、アプリの組み込みデータ) を使う。どうしても必要なら **ChatGPT が新しい組み込みデータを作り、中身の確認も ChatGPT が行う**。ユーザーが最後に確認し、データの置き場所は後で整理する
  - 数: **見せている形 (overload、`key` の見せ方も) ごとに 1 つ**
- 既存のデータ: rStats.js のサンプル 12 個 (palmer-penguins、iris、wine-quality、student-performance、metro-interstate-traffic-volume、breast-cancer-wisconsin-diagnostic、bank-marketing、survival-cohort、longitudinal-mixed、meta-analysis、numerical-stress、air-quality-timeseries。メタデータに列の説明と「勧める分析」がある)、組み込み 11 個 (`builtinDatasets`: meta、arima など)

## ブランチ
- `work/presets` を `work/vue3-dashboard-foundation` から切る。CLAUDE.md の「ブランチと PR」に例外として 1 行足す (`work/rstats-ui` と同じ書き方)。区切りで `work/vue3-dashboard-foundation` にマージ。push はユーザーの確認後

## 段階 A: 仕組みと資料と手本 (Claude)
1. **例の形** (バインディングの overload に `example`)。列は名前で書く (読み込んだときに列 ID に直す。今のプリセットの `{ column }` と同じ考え)
   ```js
   example: {
     data: { sample: 'palmer-penguins' } | { builtin: 'meta' } | { dataset: '<新しいデータの id>' },  // 数を打つだけの関数は書かない
     slots: { response: 'body_mass_g', group: 'sex' },          // 式の枠 → 列の名前 (複数の枠は配列)
     columns: { x: 'bill_length_mm', specs: ['species'] },      // 列の欄 → 列の名前 (names・matrix は配列)
     values: { 'options.alternative': 'less', q: [1.96] },      // 人が打つ欄の値
     levels: { sex: ['female', 'male'] },                       // カテゴリの順・イベントの値 (列の名前 → 値の順)
     models: { object: 'lm' },                                   // 当てはめ結果の欄 → その関数の例を先に実行してできたカード
     columnRoles: { treatment: 'nominal' },                      // 列の尺度の上書き (今のプリセットの columns と同じ)
   }
   ```
2. **新しい組み込みデータ** (ChatGPT が作る場合): `src/data/preset-datasets/<id>.json` に **データそのもの** (列の定義と行。プログラムは書かない)、名前・説明・作り方・ライセンス (CC0、Studio のために作った合成データ)・確かめたこと を持つ。目次 `index.js`。行数は 500 行まで
3. **読み込み** (`useAnalysisPresets.js`・`analysis-presets.js`): `presetsFor(section)` が `rs:<関数>` の例も返す。例を選ぶと、データを読み込み、列の名前を ID に直して `generatedForms[section]` を作る。`models` があれば、その関数の例を先に Notebook のカードとして実行し、そのカードを選ぶ (同じデータであること)
4. **資料** (`docs/presets/`)
   - `DATASETS.md`: 12 のサンプルと組み込みデータの一覧 (行数、列の名前・型・Studio の初期の尺度・カテゴリの値・欠測、勧める分析)。Claude がスクリプトで作る
   - `PRESETS_BRIEF.md`: 決まり (例の形、データの選び方の順: サンプル → 組み込み → 新しいデータ、新しいデータの作り方と確かめ方、統計として意味のある例にすること、触ってよいファイル、禁止事項、自己点検)
   - `PRESETS_LOG.md`: 記録 (rstats-ui のときと同じ形: 全体の状況の表、回ごとの記録、止まった理由)
   - `PROMPT.md`: 依頼の文
5. **手本の例** (Claude): tTest (2 つの形)、coxph (2 つの形)、lm、emmeans (lm の例のカードを使う)、kruskalTest、pwrTTest (データなし)、mcnemarTest の度数表の形 (新しい組み込みデータを 1 つ作る手本)
6. **検査**: `tests/generated-examples.test.js`: すべての例について、データを読み込み (サンプルは初回にダウンロードして `node_modules/.cache` に置く)、列の名前が実在するか、呼び出しが rStats.js に受け付けられるかを確かめる。`models` の連鎖も実行する。E2E: 手本 2 つ (tTest、emmeans の連鎖) を「例を読み込む」から実行

## 段階 B: ChatGPT
- まず 1 分野の一部 (tests の 10 関数) → Claude が確かめ決まりを直す → 残りを一気に (止まる条件・再開は前回と同じ)。テストは実行させない

## 段階 C: 確かめと仕上げ (Claude)
- 検査のテストで全例を実行。失敗を直すか ChatGPT に戻す。新しいデータの一覧をユーザーに見せて最終確認。`work/vue3-dashboard-foundation` にマージ

## 検証
- `npm test` (例の検査を含む)、`npm run build`、手本の E2E、全件は CI。push はユーザーの確認後
