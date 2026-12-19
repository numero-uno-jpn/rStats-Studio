# 一括作業の指示書: 残りの全関数のバインディング

`docs/rstats-ui/FUNCTIONS.md` の「状態」が空欄の関数 (約 770) のバインディングを、できるところまで続けて書いてください。決まりは `docs/rstats-ui/CHATGPT_BRIEF.md` がすべて当てはまります。この文書は、その上に足す「一括で進めるときの決まり」と「記録の付け方」です。

作業を始める前と、途中で中断した後に再開するときは、必ず次の順に読んでください。

1. `docs/rstats-ui/CHATGPT_BRIEF.md` (決まり)
2. この文書
3. `docs/rstats-ui/CHATGPT_LOG.md` (記録。前回どこまで進んだか、何で止まったか)
4. `docs/rstats-ui/metadata/README.md` (メタデータの要約の目次。関数を書くときは、その関数が載っている要約のファイルを読む)
5. 手本: `src/generated/bindings/tests/tTest.js`、`coxph.js`、`lm.js`、`src/generated/bindings/emmeans/emmeans.js`。直された例: `wilcoxTest.js` (形を 2 つ見せる)、`corTest.js` (2 列の枠)、`onewayTest.js`

## 1. 進める順と単位

- 分野の順: `tests` → `descriptive` → `regression` → `mixed` → `multivariate` → `timeseries` → `smoothing` → `causal` → `emmeans` → `distributions`
- 分野の中は `FUNCTIONS.md` の表の順 (アルファベット順)
- **1 回のコミットは、同じ分野の 20 関数まで。** コミットのたびに記録 (4 節) を書き足し、記録も同じコミットに入れる
- コミットの見出し: `feat: generated bindings <分野> <最初の関数>..<最後の関数>`

## 2. 欄ごとの扱い (決まりの補足)

| 欄 | 扱い |
|---|---|
| データの 1 列に当たる値の欄 (`numeric-vector-input`、`array-input`、`factor-vector-input`、標本を受ける `union-input`。標本・群・重み・時間・ID など) | `columns` で `'values'` |
| 人が数を打つ欄 (確率・分位点・パラメータ・回数・閾値など。同じ widget でも) | 何も書かない (フォームの入力欄になる) |
| 変数の名前を受ける欄 (`specs`、`by`、`vars` など、文字列や文字列の配列) | `'name'` (1 つ) か `'names'` (複数) |
| 式 (`text-input` や `formula-input` の `formula`) | `formula` の枠 (`columnRoles` の役割) |
| `data-frame-picker`、`data-frame-input` | 書かない (今のデータが入る) |
| 当てはめ結果を受ける欄 (`model-result-picker` のほか、`help`・`signature` から当てはめ結果を受けるとわかる `union-input`・`array-input` など) | `models` に受け取れる関数名を書く。複数を受ける欄 (`...fits` などの残りの引数、配列) は `{ kinds: [...], multiple: true }`。当てはめ結果を返す関数 (`lm`、`glm`、`coxph`、`lmer`、`arima` など) には `fits: true` |
| データの列を並べた行列の欄 (`readonly (readonly number[])[]`。行が観測、列が変数: 項目の行列、共変量の行列など) | `columns` で `'matrix'` (利用者が複数の列を選ぶ) |
| `options.levels` | 書かない (Studio が自動で渡す) |
| **必須**の欄の widget が `matrix-picker`、`vector-or-matrix-picker`、`data-vector-or-matrix-input`、`numeric-vector-or-matrix-input`、`contingency-table-input`、`number-or-count-pair-input`、`numeric-vector-or-cdf-input`、`numeric-vector-or-options-input`、`select-or-object`、`select-or-number-input`、関数や object を受ける `record-input` | その overload は見せない。**ほかに見せられる overload がなければ、その関数は「対象外」** (記録の理由 N2) |
| **任意**の欄で上の widget | `hidden` に入れる |

- `models` の関数名は、まだバインディングがない関数でもかまいません (後で作られたときに候補に出ます)
- 分布の関数 (`distributions` の分野: `dnorm`、`pnorm`、`qnorm`、`rnorm` など) は、列を使わない計算の画面にします。値の欄は `columns` に書かず (人が数を打つ)、`category: 'describe'` にします
- 時系列の関数は、列の値の欄を `'values'` にするだけです (行の順は Studio が自動で守ります)

## 3. 状態の欄の値 (`FUNCTIONS.md`)

| 値 | 意味 |
|---|---|
| `済` | バインディングを書いた |
| `対象外` | 書かない (理由は記録に) |
| `保留` | 判断できないので、質問として記録に残し、飛ばした |

`手本` の行は変えないでください。

## 4. 記録の付け方 (`docs/rstats-ui/CHATGPT_LOG.md`)

記録は追記だけです。前の回の記録は書き換えません (「全体の状況」の表だけは毎回書き直す)。

### 全体の状況 (ファイルの先頭の表。毎回書き直す)

```markdown
| 済 | 対象外 | 保留 | 残り | 最後に書いた関数 | 次に始める関数 |
|---:|---:|---:|---:|---|---|
| 120 | 8 | 3 | 637 | tests/zTest | descriptive/aggregate |
```

数は `FUNCTIONS.md` の状態の欄から数えます (`手本` は済に含めない)。

### 回ごとの記録 (コミットごとに 1 つ、ファイルの末尾に足す)

```markdown
## 回 12 — tests (kwAllPairsDunnTest..manyOneUTest)

- コミット: feat: generated bindings tests kwAllPairsDunnTest..manyOneUTest
- 済 (17): kwAllPairsDunnTest, kwAllPairsConoverTest, ...
- 対象外 (2):
  - kappamFleiss — N2: 必須の `ratings` が matrix-picker
  - ...
- 保留 (1):
  - mantelhaenTest — Q1: 3 次元の分割表を受ける形しかない。列 3 つから作る形を Studio に足すべきか
- 迷った判断:
  - kwAllPairsDunnTest — 形が 2 つあり、式の形を先にした
- 次: tests/mauchlyTest
```

### 理由の記号

| 記号 | 意味 |
|---|---|
| N1 | データの列から使える形がない (人が手で行列や表を打つしかない) |
| N2 | 必須の欄に Studio の部品がない (widget の名前を書く) |
| N3 | メタデータの不整合 (`FUNCTIONS.md` にあるのに要約にない、など。何がどう違うかを書く) |
| Q1 | 欄の扱いが決まりの表にない (欄の path と widget を書く) |
| Q2 | 分類・式の枠・見せる形の判断に迷った |
| Q3 | その他 (具体的に) |

## 5. 止まる条件

次のどれかに当たったら、新しい関数に進まず、そこまでをコミットして報告してください。

1. 同じ記号の保留が 5 件たまった (決まりが足りないしるし)
2. 決まりと手本が食い違っていて、どちらに従うか決められない
3. ファイルの書き込み・コミットが失敗した、またはメタデータが読めない
4. 1 回の会話で書ける量の終わりに近づいた

止まるときは、記録の末尾に次の節を足します。

```markdown
## 止まった理由 (回 12 の後)

- 条件: 1 (Q1 が 5 件)
- 詳しく: `contingency-table-input` の任意の欄が多く、hidden にするか迷った
- 再開の位置: tests/mauchlyTest
```

再開の指示を受けたら、記録の「止まった理由」と「次」を読み、決まりが直されていればそれに従って、再開の位置から続けます。前の回の保留は、決まりが直されて判断できるようになったものだけ書き直し、状態を `済` か `対象外` にして、記録の新しい回にそう書きます。

## 6. 1 ファイルごとの自己点検

書いた後に読み直して確かめてください。

- `fn` がメタデータの `name` と同じ。`area` が分野の名前 (ファイルの番号なし)。フォルダーも同じ
- `overloads[].id` がその関数の overload に実在する。`columns`・`models`・`hidden`・`formula.path` の path が、その overload の `controls[].path` に実在する
- 式の `template` の `{枠}` と `slots` の名前が 1 対 1
- `title`・`terms` に `en` と `ja` がある。overload が 2 つ以上なら、それぞれに `label` の `en` と `ja`
- `index.js` の import は 1 行に 1 文、配列にも足した、アルファベット順。`\n` という文字が入っていない
- 文字列の中に `'` があるときは `"..."` で囲んでいる (`"Cohen's d"`。`'Cohen's d'` は構文エラーになる)
- 統計の計算・整形・テストを書いていない。決まりの「触ってよいファイル」以外を変えていない

## 7. 報告 (会話の最後に)

1. 全体の状況の表
2. この会話でのコミットの一覧
3. 保留の一覧 (記号と質問)
4. 止まった場合はその理由
