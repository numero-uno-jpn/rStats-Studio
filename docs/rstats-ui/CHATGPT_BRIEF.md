# ChatGPT への作業の決まり: 生成フォームのバインディング

rStats Studio (Vue 3 の統計アプリ) は、rStats.js の関数の設定画面を rstats-ui のメタデータから自動で作ります。関数ごとに小さな「バインディング」のファイル (データだけの JavaScript) を 1 つ書くと、その関数が分析のカタログに出て、Studio で実行できるようになります。あなたの仕事は、このバインディングを書くことです。

計画の全体は `docs/rstats-ui/PLAN.ja.md`、対象の関数の一覧は `docs/rstats-ui/FUNCTIONS.md` にあります。

## ブランチ

- 作業は `work/rstats-ui` ブランチで行い、このブランチにコミットする。ほかのブランチ、特に `main` には触らない
- push の前に、変更したファイルの一覧を報告する

## 触ってよいファイル

- 追加: `src/generated/bindings/<分野>/<関数名>.js` (1 関数 1 ファイル。名前が大文字小文字だけ違う関数があるとき (`Anova` と `anova`) は、大文字を含むほうを `<関数名>.upper.js` にする。Windows ではファイル名の大文字小文字が区別されず、2 つのファイルが重なる)
- 変更: `src/generated/bindings/index.js` (import と配列に 1 行ずつ足す。アルファベット順)
  - import は 1 行に 1 つ。本当の改行で区切る。`\n` という 2 文字をファイルに書かない (前の回にこれで構文エラーになった)
  - 書き終えたら、`index.js` を読み直して、どの行も `import ... from '...';` の 1 文だけか確かめる
- 変更: `docs/rstats-ui/FUNCTIONS.md` (作った関数の「状態」の欄を `済` などにする)
- 変更: `docs/rstats-ui/CHATGPT_LOG.md` (一括作業の記録。`CHATGPT_BULK.md` の 4 節)

これ以外のファイルは変えない。特に次は禁止です。

- 外部のリポジトリやサービスへの書き込み (Issue・プルリクエスト・コメントの作成など)。気づいたことは記録に書けば、Claude がユーザーと相談して伝える

- `src/generated/` のほかのファイル (GeneratedForm.vue、form-state.js、run.js、catalog.js) の変更
- テスト (`tests/`、`e2e/`) の追加・変更、テストの実行
- 依存パッケージの追加 (`package.json`、`package-lock.json`)
- 統計の計算や結果の整形を書くこと (計算は rStats.js、表示は rStats.js の format() が行う)
- `node_modules/` などリポジトリの外のファイルの変更

## 手本 (この 4 つを必ず読んでから書く)

| ファイル | 何の手本か |
|---|---|
| `src/generated/bindings/tests/tTest.js` | overload が 2 つ。式 (列から作る) と、列の値をそのまま渡す形 |
| `src/generated/bindings/tests/coxph.js` | `Surv(...)` の式、複数の列を選ぶ枠、オプションの列 (重み・ID)、隠す欄 |
| `src/generated/bindings/tests/lm.js` | 当てはめ結果を作る関数 (`fits: true`) |
| `src/generated/bindings/emmeans/emmeans.js` | 当てはめ結果を選ぶ欄 (`models`)、列の名前を選ぶ欄 (`names`) |

## 調べるもの: rstats-ui のメタデータ (リポジトリ内の要約)

`docs/rstats-ui/metadata/` にあります (rstats-ui 0.2.0 のメタデータから、分析の関数とバインディングに要る項目だけを Claude が抜き出したもの)。外の URL (jsDelivr など) は読めないことがあるので使いません。

- `docs/rstats-ui/metadata/README.md`: 分野ごとに、どの関数がどのファイル (`tests-1.json` など) にあるかの目次
- 各ファイルの `functions[]`: 関数ごとに `name`、`description`、`overloads[]`
  - `overloads[].id` (`sig-01` など)、`signature` (TypeScript の宣言)
  - `overloads[].controls[]`: 欄ごとに `path` (`x`、`formula`、`options.weights` など)、`widget`、`label`、`help`、`required`、`semanticRole`、`acceptedScales`
  - `overloads[].columnRoles` (式の形だけ): 式のどこにどの役割の列が来るか (`role`: response、group、time、event、predictor など)
- `options.levels` (2 値・順序の指定) は Studio が自動で扱うので、バインディングには書かない

`area` (バインディングの欄) は分野の名前 (目次の見出し、ファイルの `area`) です。ファイルの番号は付けません (`tests-3.json` にある関数でも `area: 'tests'`)。フォルダーも同じ名前にします。

## バインディングの書き方

```js
// rStats.js <関数名> (rstats-ui metadata: <file>).
export default {
  fn: '<関数名>',               // rStats.js の関数名 (メタデータの name と同じ)
  area: '<file から .json を除いた名前>',
  category: '<Studio の分類>',  // 下の表から選ぶ
  title: { en: '<英語の名前>', ja: '<日本語の名前>' },
  terms: { en: ['検索語', ...], ja: ['検索語', ...] },   // 3〜8 語ずつ。関数名は自動で入るので書かない
  fits: true,                   // 当てはめ結果 (モデル) を返す関数だけ。ほかの関数の model-result-picker で選べるようになる
  overloads: [ /* 見せる overload を、よく使う順に */ ],
};
```

### overload ごとに書くもの

```js
{
  id: 'sig-02',                                   // メタデータの overload の ID
  label: { en: '...', ja: '...' },                // overload が 2 つ以上のときだけ書く (選ぶときの名前)
  formula: {                                       // 式の欄 (text-input の formula) があるときだけ
    path: 'formula',
    template: '{response} ~ {group}',              // {枠の名前} が列の名前に置き換わる。複数の列は " + " でつながる
    slots: {
      response: { role: 'response', label: { en: 'Outcome', ja: '結果の列' } },
      group: { role: 'group', label: { en: 'Group', ja: '群の列' } },
      covariates: { multiple: true, label: { en: 'Covariates', ja: '共変量' } },  // 複数の列
    },
  },
  columns: { x: 'values', 'options.weights': 'values', specs: 'names' },
  models: { object: ['lm', 'glm'] },              // 当てはめ結果を受ける欄と、受け取れる当てはめ結果の関数名
  // 複数の当てはめ結果を受ける欄 (`...fits` のような残りの引数や配列): models: { fits: { kinds: ['lm'], multiple: true } }
  hidden: ['options.contrasts'],                  // Studio で出さない欄
}
```

- **見せる overload**: 利用者がデータの列から使えるものだけ。行列そのもの・数を手で並べる形・関数を渡す形は、ほかの形があれば入れない。迷ったら式の形 (`formula` と `data`) を先にする
- **`formula`**: 枠の `role` は、その overload の `columnRoles[].role` から選ぶ (列の候補が尺度で絞られる)。`columnRoles` にない枠 (共変量など) は `role` を書かない。`template` は R の書き方そのまま (`Surv({time}, {event}) ~ {covariates}`)。
- **`columns`**: 欄の path → 渡し方。
  - `'values'`: 列の値の配列を渡す (`numeric-vector-input`、`array-input` で、データの 1 列に当たる欄。重み・ID・群など)
  - `'name'`: 列の名前 1 つ (文字列) を渡す
  - `'names'`: 列の名前の配列を渡す (emmeans の `specs` のような「変数の名前」の欄)
  - `'matrix'`: 複数の列を選び、行ごとの数の配列 (行が観測、列が変数) を渡す (`readonly (readonly number[])[]` の欄。項目の行列、共変量の行列など)
- **`models`**: 当てはめ結果 (rStats.js の別の関数の結果) を受ける欄に書く。widget は問わない (`model-result-picker` のほか、`union-input`・`array-input` などでも、`help` や `signature` から当てはめ結果を受けるとわかる欄)。受け取れる関数名は、その欄の `help` と関数の `description` から拾う。複数を受ける欄は `{ kinds: [...], multiple: true }`
- **`data-frame-picker`・`data-frame-input`** の欄は書かない (Studio が「今のデータ」を自動で渡す)
- **`options.levels`** は書かない (Studio がカテゴリの順とイベントの値を自動で渡す)
- **`hidden`**: 関数・入れ子の object・Studio に部品のない行列**しか**受けない任意の欄と、Studio の列やデータと関係がない内部の欄。`union-input`・`composite-input`・`record-input` でも、文字列・数・数の配列も受けるなら隠さない (利用者が名前や数を打てる。p 値の調整法の名前など)。迷ったら隠さない
- **人が打つ数の配列は列にしない**: 評価する時点・評価点・ノット・既知の標準偏差など、観測ごとの値でない配列は `columns` に書かない
- **同じ overload を 2 通りに見せる** (`key`): 1 つの欄がベクトルと度数表の両方を受けるときなど。同じ `id` をもう一度書き、`key` (英小文字の短い名前) と `label` を付ける
  ```js
  { id: 'sig-01', label: { en: 'Counts', ja: '度数' }, columns: { x: 'values' } },
  { id: 'sig-01', key: 'table', label: { en: 'Table of counts', ja: '度数表' }, columns: { x: 'matrix' } },
  ```
- **自由に書く式**: 列の枠から作れない式 (nls の非線形式、getInitial の自己開始モデル) は `formula: { path: 'formula' }` (`template` なし)。利用者が式を書く
- **尺度の上書き**: メタデータの `acceptedScales` が明らかに誤っている列の欄だけ `scales: { x: ['continuous'] }` を書き、記録に理由を書く
- **`'data'`**: data-frame-picker ではないが、データフレームも受ける欄 (`newdata` など) に今のデータを渡すときは `columns: { newdata: 'data' }`
- 欄の表示名・説明・既定値・選択肢は書かない (rstats-ui のメタデータから 8 言語で出る)

### Studio の分類 (`category`)

| ID | 分類 | 例 |
|---|---|---|
| `describe` | データの記述 | 要約統計、度数、分布の当てはめ |
| `compare` | 群の比較 | t 検定、分散分析、ノンパラメトリック検定、多重比較 |
| `relationships` | 関係 | 相関、一致、分割表の関連 |
| `models` | 予測とモデル | 回帰、一般化線形モデル、混合モデル、推定周辺平均 |
| `meta-analysis` | メタアナリシス | |
| `time-series` | 時系列 | |
| `survival` | 生存時間 | |
| `multivariate` | 多変量 | 主成分、クラスター、判別 |
| `quality` | 品質管理 | 管理図、工程能力 |
| `causal` | 因果推論 | 傾向スコア、重み付け、マッチング、媒介分析、調整 (単純傾斜) |

平滑化 (loess、スプライン、カーネル平滑化など) は `models` にします (ユーザーの決定、2026-12-17)。

`title` は短い一般名 (英語は先頭だけ大文字。人名の対は en dash: `Kruskal–Wallis test`)。日本語は統計の教科書でふつうに使う語にします。半角の括弧・コロンを使い、括弧の外側にだけ空白を入れます。

## 終わったら報告すること

1. 作った関数の一覧 (関数名、分類、overload の数)
2. 判断に迷ったところ (どの overload を外したか、何を隠したか、その理由)
3. 作れなかった関数と理由 (列から使える形がない、など)

テストは Claude Code がまとめて実行します。あなたは実行しなくてかまいません。
