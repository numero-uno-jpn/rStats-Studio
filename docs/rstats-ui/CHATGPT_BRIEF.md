# ChatGPT への作業の決まり: 生成フォームのバインディング

rStats Studio (Vue 3 の統計アプリ) は、rStats.js の関数の設定画面を rstats-ui のメタデータから自動で作ります。関数ごとに小さな「バインディング」のファイル (データだけの JavaScript) を 1 つ書くと、その関数が分析のカタログに出て、Studio で実行できるようになります。あなたの仕事は、このバインディングを書くことです。

計画の全体は `docs/rstats-ui/PLAN.ja.md`、対象の関数の一覧は `docs/rstats-ui/FUNCTIONS.md` にあります。

## ブランチ

- 作業は `work/rstats-ui` ブランチで行い、このブランチにコミットする。ほかのブランチ、特に `main` には触らない
- push の前に、変更したファイルの一覧を報告する

## 触ってよいファイル

- 追加: `src/generated/bindings/<分野>/<関数名>.js` (1 関数 1 ファイル)
- 変更: `src/generated/bindings/index.js` (import と配列に 1 行ずつ足す。アルファベット順)
  - import は 1 行に 1 つ。本当の改行で区切る。`\n` という 2 文字をファイルに書かない (前の回にこれで構文エラーになった)
  - 書き終えたら、`index.js` を読み直して、どの行も `import ... from '...';` の 1 文だけか確かめる
- 変更: `docs/rstats-ui/FUNCTIONS.md` (作った関数の「状態」の欄を `済` などにする)
- 変更: `docs/rstats-ui/CHATGPT_LOG.md` (一括作業の記録。`CHATGPT_BULK.md` の 4 節)

これ以外のファイルは変えない。特に次は禁止です。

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

## 調べるもの: rstats-ui のメタデータ

npm で公開されているファイルを読みます (リポジトリには入っていません)。`https://cdn.jsdelivr.net/npm/@numero-uno-jpn/rstats-ui@0.2.0/metadata/index.json` と、同じ場所の `<file>` (例: `.../metadata/tests.json`)。版は 0.2.0 に固定です。

- `index.json` の `functions[]`: 関数ごとに `name`、`file` (どのメタデータのファイルにあるか)、`uiRole`、`overloads` (ID の一覧)
- `<file>` (例: `tests.json`) の `functions[]`: 関数ごとに `description`、`overloads[]`
  - `overloads[].id` (`sig-01` など)、`signature` (TypeScript の宣言)
  - `overloads[].controls[]`: 欄ごとに `path` (`x`、`formula`、`options.weights` など)、`widget`、`label`、`help`、`required`、`semanticRole`、`acceptedScales`
  - `overloads[].columnRoles` (式の形だけ): 式のどこにどの役割の列が来るか (`role`: response、group、time、event、predictor など)
  - `overloads[].contractArguments` の `options` の `levels`: 2 値・順序の指定 (Studio が自動で扱うので、バインディングには書かない)

`area` (バインディングの欄) は、`index.json` の `file` から `.json` を除いた名前です (`lm` は `tests.json` にあるので `area: 'tests'`)。フォルダーも同じ名前にします。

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
  models: { object: ['lm', 'glm'] },              // model-result-picker の欄と、受け取れる当てはめ結果の関数名
  hidden: ['options.contrasts'],                  // Studio で出さない欄
}
```

- **見せる overload**: 利用者がデータの列から使えるものだけ。行列そのもの・数を手で並べる形・関数を渡す形は、ほかの形があれば入れない。迷ったら式の形 (`formula` と `data`) を先にする
- **`formula`**: 枠の `role` は、その overload の `columnRoles[].role` から選ぶ (列の候補が尺度で絞られる)。`columnRoles` にない枠 (共変量など) は `role` を書かない。`template` は R の書き方そのまま (`Surv({time}, {event}) ~ {covariates}`)。
- **`columns`**: 欄の path → 渡し方。
  - `'values'`: 列の値の配列を渡す (`numeric-vector-input`、`array-input` で、データの 1 列に当たる欄。重み・ID・群など)
  - `'name'`: 列の名前 1 つ (文字列) を渡す
  - `'names'`: 列の名前の配列を渡す (emmeans の `specs` のような「変数の名前」の欄)
- **`models`**: `widget` が `model-result-picker` の欄に書く。受け取れる関数名は、その欄の `help` と関数の `description` から拾う
- **`data-frame-picker`・`data-frame-input`** の欄は書かない (Studio が「今のデータ」を自動で渡す)
- **`options.levels`** は書かない (Studio がカテゴリの順とイベントの値を自動で渡す)
- **`hidden`**: `record-input`・`union-input` で中身が関数・行列・入れ子の object になる欄、Studio の列やデータと関係がない内部の欄。迷ったら隠さない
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

`title` は短い一般名 (英語は先頭だけ大文字。人名の対は en dash: `Kruskal–Wallis test`)。日本語は統計の教科書でふつうに使う語にします。半角の括弧・コロンを使い、括弧の外側にだけ空白を入れます。

## 終わったら報告すること

1. 作った関数の一覧 (関数名、分類、overload の数)
2. 判断に迷ったところ (どの overload を外したか、何を隠したか、その理由)
3. 作れなかった関数と理由 (列から使える形がない、など)

テストは Claude Code がまとめて実行します。あなたは実行しなくてかまいません。
