# 新しい分析を追加する手順

更新日: 2026-12-15。全体の構成は `docs/ARCHITECTURE.md` を参照してください。

ここでの「分析」は、分析カタログから選べて、設定フォームと実行ボタンを持ち、結果を Notebook に残せる専用ワークフローのことです。例として、分析 ID を `chisq` とします。

## 1. 前提の確認

- rStats.js の該当する関数が、固定しているバージョンに実在することを確かめる (`node_modules/@numero-uno-jpn/rstats/dist/entries/*.d.ts`、`docs/RSTATS_API_INVENTORY.md`)
- 引数、オプション、戻り値、欠損値の扱いを宣言ファイルで確かめる。統計計算は rStats.js に任せ、Studio では作り直さない

## 2. 設定値 — `src/composables/useAnalysisOptions.js`

- 設定値ごとに ref を追加し、集約オブジェクト `analysisOptionRefs` にも登録する
- ref の名前は、Notebook とプロジェクトファイルに保存されるキー名になる。分析 ID を接頭辞にした、ほかと衝突しない名前にする (例: `chisqRowVariable`)。一度公開した名前は変えない
- 設定値どうしの補正 (ある値を変えたら別の値を直す) が要るなら、ここに watch を書く

## 3. 実行 — `src/analyses/chisq/run.js`

```js
import { variableChecks } from '../require-variables.js';

export async function run({ executionDataset, executionLocale, getOption, rs, api, t, locale }) {
  const check = variableChecks({ executionDataset, getOption, t, executionLocale });
  // 第 2 引数はフォームの欄の名前の翻訳キー (Form.vue の <label> と同じもの)
  const rows = check.variable('chisqRowVariable', 'chisqRows');
  const columns = check.variable('chisqColumnVariable', 'chisqColumns'); // 前の欄と同じ列ならエラー
  // データを rStats.js の引数に変換して呼ぶ
  const values = api.tests.chisqTest(/* ... */);
  return { kind: 'chisq', values };
}
```

- `ctx` で使えるもの: `executionDataset` (実行時のデータのスナップショット)、`getOption(name)` (実行時の設定値)、`rs` (rStats.js の core)、`api` (rStats.js の各 entry point と `formatResult`)、`t` (翻訳)、`locale` (表示言語の ref)、`executionLocale`、`executionSection`、`executionOptions`、`numericColumnVariables`、`forecastCompareAvailableMethods`。不足があれば `useAnalysisNotebook.js` の `runAnalysis` で ctx に足す
- 画面の現在の状態ではなく、`executionDataset` と `getOption` を使う。Notebook の再実行やバックグラウンドの再計算でも同じ結果になるようにするため
- `executionDataset` には、データの定義 (欠損コード、解析に使う行の条件) が当てはめ済み。自分で欠損コードや条件を扱わない
- カテゴリの群や水準を並べるときは、変数の `levels` に従う (`orderedLevels(variable, values)`、`levelComparator(levels, fallback)`。`services/data-definitions.js`)。順序を決めていない列は、数なら小さい順、文字なら文字の順になる。データに出てきた順 (`[...new Set(...)]` のまま) は使わない
- 列の選び方の誤り (選んでいない、型が違う、同じ列、群の数) は `variableChecks` に任せる。欄の名前・問題・直し方が 8 言語で出る
- それ以外の入力の誤りは、利用者に分かる言葉で `Error` を投げる (文言は翻訳キーで、何をどう直すかまで書く)。rStats.js が投げた誤りは包み直さずにそのまま投げる (「rStats.js からのエラー」と表示される)
- 結果オブジェクトには `kind` を入れる。主な値は `values` に入れる (既定の整形が `api.formatResult(result.values, code)` を使うため)

## 4. 整形 (必要な場合だけ) — `src/analyses/chisq/format.js`

rStats.js の `formatResult(result.values)` で足りない場合だけ作ります。

```js
export function format(result, code, { api }) {
  return result.kind === 'chisq' ? /* 言語 code の文字列 */ : api.formatResult(result.values, code);
}
```

## 5. 設定フォーム — `src/analyses/chisq/Form.vue`

```vue
<script setup>
import ChoiceField from '../../components/fields/ChoiceField.vue';
import ColumnField from '../../components/fields/ColumnField.vue';
import MoreOptions from '../../components/fields/MoreOptions.vue';
</script>

<template>
  <ColumnField id="chisq-row-variable" name="chisqRowVariable" label="rowVariable" kind="category" required />
  <ChoiceField id="chisq-method" name="chisqMethod" label="chisqMethod" :values="['pearson', 'yates']" code />
  <MoreOptions><!-- 既定のままで正しく計算できる設定だけ --></MoreOptions>
</template>
```

- `name` は設定の ref の名前、`label` は `messages.js` のキー。普通の `<select>` や `<input>` は使わない (`tests/option-texts.test.js` が止める)
- (i) の説明と選択肢の名前は `src/i18n/options/<まとまり>.js` に 8 言語で書く (`field.<name>`、`.tip`、`choice.<name>.<値>`、`.note`)。rStats.js の説明と実際の動きで確かめてから書く。部品の一覧は仕様書 §33

- `analysisContext` には、全設定値と、App.vue の `provide('analysisContext', …)` に並べたもの (変数の一覧、式の組み立て、サンプル読み込みなど) が入っている。新しく必要なものは、その `provide` に足す
- 要素の id は e2e が使うので、分析 ID を接頭辞にした一意な名前にする

## 6. 登録

| ファイル | 追加する内容 |
|---|---|
| `src/analyses/registry.js` | `'chisq': { run: chisqRun, format: chisqFormat }` (format がなければ run だけ)。結果の表は、`tables` がなければ自動で作られる (仕様書 §75) |
| `src/analyses/forms.js` | `'chisq': ChisqForm` |
| `src/data/analysis-catalogue.js` | 該当する分類の `methods` に `{ id: 'chisq', terms: [...] }`。terms には英語と日本語の検索語を入れる |
| `src/data/analysis-areas.js` | 「分析」の画面での場所。分野の小見出しに `@chisq` を 1 か所と、`COMMON` (よく使う分析) に置く |
| `src/i18n/messages.js` | 分析名 (キーは分析 ID) とフォームの文言を 8 言語で |
| `src/data/analysis-help.js` | 分析の説明を 8 言語で |
| `src/services/beginner-guides.js` | `DEDICATED_GUIDES` に、設定ごとの詳しい解説の概念 ID (合うものがなければ空) |
| `src/services/method-references.js` | `DEDICATED_FUNCTIONS` に、分析が呼ぶ rStats.js の関数。書いた後に `node scripts/method-references.mjs` |
| `src/services/analysis-dependencies.js` | `knownSections` に、どの列に依存するかを返す関数。登録しない場合はデータ全体に依存する扱いになり、どの列を変えても再計算される |
| `src/data/analysis-presets.js` | 例を 1 つ以上 (必須。`tests/analysis-presets.test.js` が確認する)。rStats.js のサンプルデータ (`data: { sample: '<id>' }`) で合うものがあればそれを使い、なければ `data/sample.js` に生成関数を足して `data: { builtin: '<key>' }`。設定値は ref 名で書き、列は `{ column: '列名' }` |

実行ボタンは、登録表 (`registry.js`) に載っている分析で自動的に有効になります。

## 7. 結果の表示

rStats.js の `format()` の出力は自動で表示されます。表や図を添える場合は、`src/components/` に結果用のコンポーネントを作り、`src/components/AnalysisResultsPanels.vue` から `kind` で出し分けます。図のデータは rStats.js の `/plot` の関数を使います。

### 結果に図を付ける
`src/analyses/<id>/figures.js` に `figures(record, { T, W, t })` を書き、`registry.js` の `figures` に登録する。図の配列を返し、先頭が初めに出る図になる。データは `rowsOf(record)`、列は `columnOf(record, id)` で取る (`figures-shared.js`)。図の名前は `src/i18n/result-figures.js` に 8 言語で足す。`tests/result-figures.test.js` に、R の値との比較と描画の確認を足す。

### 結果を続きの分析に渡す
当てはめたモデルを残差や予測などの分析でも使えるようにするには、`src/analyses/handed-on.js` の `MADE` に、モデルを作った関数の名前とモデルの場所を足す。関数の名前は、実際に呼んだものにする (続きの分析は、その名前で受け取れるかを決める)。渡した列とは別のデータを作って当てはめたときは、結果に `ownData: true` を入れる (渡されなくなる)。初めの設定でそのモデルができる画面なら、`NAMED` にも足すと、案内にその画面の名前が出る。確認は `tests/handed-on.test.js` (仕様書 §85)。

### 結果を列としてデータに戻す
行ごとの値を返す分析は、`src/analyses/result-columns.js` の `OUTPUTS` に、結果の `kind` をキーにして足す。
当てはめたモデルに聞かないと分からない値 (残差、てこ比など) は、`run.js` で `src/analyses/row-values.js` の `rowValues()` に渡して求める。欠損で除いた行と、重み 0 の行の扱いはそこで済む。

- `sources`: 分析が読む列の ID。このすべてに数がある行を「使った行」とみなす。行の外し方が違う分析 (文字の列も読むなど) では、下の `places` を渡す
- `places`・`total` (要るときだけ): 使った行の位置 (分析に渡した行の中の 0 からの番号) と、渡した行の数。計算のときに結果へ入れておく
- `outputs`: `{ id, name, what, type, role, chosen, values }` の配列。`values` は計算エンジンの結果から取った、使った行の順の値。使わなかった行を欠損でない値にするときは `elsewhere` に書く。Studio で計算し直さない。`name` は英語の短い名前
- 値の説明は `src/i18n/result-columns.js` に `what.<what>` と `what.<what>.note` を 8 言語で足す
- `tests/result-columns.test.js` に、欠損と行の絞り込みがあるデータで、値が正しい行に入り、計算エンジンを直接呼んだ値と一致する確認を足す

## 8. テスト

- `tests/`: `run()` がデータと設定から正しい引数を作って rStats.js を呼ぶこと (列の選択、欠損の除外、群の水準、オプション)。統計量そのものを独自の参照値と照合することはしない (計画書 §2)
- `e2e/`: カタログから選ぶ、設定する、実行する、結果が出る、Notebook に残る、の一連の流れ
- `npm test`、`npm run build`、`npm run test:e2e` を通す。翻訳キーの欠落は `tests/i18n.test.js` が検出する

## 今後

専用の画面の設定欄は、`src/data/engine-settings.js` に「設定の名前 → 関数の設定」を書き、`node scripts/engine-settings.mjs` を流します。欄を作らない設定は理由を `LEFT_OUT` に書きます (仕様書 §49)。

新しい分析は、まず関数ごとの自動生成の画面 (`src/generated/bindings/`) で足ります。専用の画面を作るのは、操作の流れや結果の見せ方に理由があるときだけです (仕様書 §48)。
