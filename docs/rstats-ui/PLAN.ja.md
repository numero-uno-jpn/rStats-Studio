# rStats.js 1.46.0 と rstats-ui 0.2.0 を使うアプリへの作り直し — rStats Studio

## Context
- 2026-12-17、rStats.js 1.46.0 (npm) と rstats-ui 0.2.0 (MIT、peer: rstats ^1.46.0) が公開された。計画書 §2.1 と Phase 5 の「入力画面は rStats-CS / rstats-ui から生成し、Studio 独自に引数定義を書き起こさない」「全統計検定を網羅する」を実行に移す
- ユーザーの決定 (2026-12-17)
  - 範囲: **今の Studio に組み込む** (ワークシート、Notebook、保存、図、レポートはそのまま。分析の設定フォームを rstats-ui から作る形にし、全関数を分析カタログから使えるようにする)
  - 分担: **私がサンプルを数個作り、専用ブランチに入れる。ChatGPT はサンプルのやり方に従って残りを作る**。ChatGPT にはテストを実行させず、最後にまとめて私が行う。最初は 1 つだけやらせて結果を確かめ、プロンプトを直し、最後は一気にやらせる
  - ブランチ: **work ブランチから新しく切る** (`work/rstats-ui`)。work/** なので今の CI (Pages 配置を含む) もそのまま動く
- rStats.js 本家からの回答 (format() の改善 6 件) は 1.46.0 に入っている (メタアナリシスの研究名 `studlab`、表示の整理、比の指標の指数変換など)。Studio 独自の整形 (GLM、競合リスク、ARIMA、ETS、影響分析、累積) は format() に戻せるか確かめる
- 調べてわかったこと (rstats-ui のメタデータ)
  - 関数ごと・overload ごとに欄 (`controls`: path、widget、label、help、既定値、選択肢、範囲、表示の条件) があり、8 言語の文がある。`uiRole` で分析 / 補助 / 開発者向けを分けている
  - 検定の入力の多くは数のベクトル (`tTest` の `x` は `numeric-vector-input`、tests だけで 82。`array-input` 338)。**Studio ではこれを「列を選ぶ」部品に置き換える必要がある** (アダプター)
  - データフレーム (`data-frame-picker` 83 関数)、当てはめ結果 (`model-result-picker` 196 関数)、record、行列はアプリのアダプターが要る
  - 事前確認 (`preflightUiFunction`) が levels・役割・尺度を確かめる

## 段階 A: 土台 (私、`work/rstats-ui`)
1. **ブランチと決まり**: `work/vue3-dashboard-foundation` から `work/rstats-ui` を切る。CLAUDE.md の「作業は work ブランチのみ」に、このブランチを例外として足す (区切りごとに work へマージ)
2. **依存の更新**: `@numero-uno-jpn/rstats` 1.44.7 → 1.46.0 (package.json と、CDN から読む `services/rstats.js` / `services/rstats-io.js` の版)、`@numero-uno-jpn/rstats-ui` 0.2.0 を追加 (版は固定、`package-lock.json` をコミット)。既存のテストを通す
3. **1.46.0 の取り込み**: 生存時間・Cox の 2 値は `services/event-coding.js` をやめて `levels` を渡す。カテゴリの順序 (`variable.levels`) も `levels` で渡す。format() の末尾の「n = … (除外 …)」は rStats.js の表示に任せる。Studio 独自の整形 6 つを format() に戻せるか確かめ、戻せるものは戻す
4. **生成フォームの仕組み** (`src/generated/`)
   - `GeneratedForm.vue`: rstats-ui の定義 (`resolveUiDefinition`) の欄を Studio の見た目で描く Vue の部品 (案内 §9 の「他のフレームワーク」の方法。表示の条件は `getVisibleUiControls`、文は 8 言語の locale、説明のコードは `splitUiInlineCode`)。入力エラーは `formatUiInputError`
   - アダプター (Vue の部品): ベクトルの欄 → 列を選ぶ (今の `AnalysisVariablePicker` を使う。数値・カテゴリを `semanticType` と尺度で絞る)、`data-frame-picker` → 今のデータ (データの定義を当てた後)、`model-result-picker` → Notebook のカードの当てはめ結果 (登録簿。種類 `fitClass` で絞る)、record・行列 → rstats-ui のサンプルのアダプターを移す
   - フォームの状態は保存できる形で持つ (列は列 ID、データフレームは「今のデータ」、当てはめ結果はカード ID)。実行の直前に値に直し、`preflightUiFunction` で確かめてから `invokeUiFunction` で呼ぶ
   - 実行の結果は今の Notebook のカードになる (section は `rs:<関数名>`、設定はフォームの状態、依存は選んだ列 ID)。表示は format() (8 言語) と `dataUsage`。署名・状態の帯・保存・レポートは今の仕組みがそのまま効く
5. **カタログ**: `listUiFunctions(metadata, 分野, "analysis")` から全分析関数を分析パネルに出す。Studio の 9 分類への割り当てと検索語は、関数ごとの「バインディング」(下) に書く
6. **バインディング** (関数ごとに 1 ファイル、`src/generated/bindings/<分野>/<関数名>.js`): 繰り返しの単位。書くのは次だけ
   - 見せる overload と、その順 (例: tTest は「2 群」「1 標本」「対応あり」)
   - 列を選ぶ欄の割り当て (どの欄を列にするか、数値 / カテゴリ / 2 値、群の列でベクトルを分けるか)
   - Studio の分類と検索語 (英語・日本語)
   - 結果の後に出す図 (rStats.js の `/plot` の関数があるとき)
   - 例 (`data/analysis-presets.js` と同じ形)
7. **サンプル 3 つ** (私が作る。ChatGPT の手本): 性質の違う 3 関数を選ぶ
   - `tTest` (ベクトル + 群の列、overload 3 つ)
   - `coxph` (式 + データフレーム + `levels`)
   - `emmeans` (当てはめ結果を選ぶ)
   - それぞれ単体テスト・E2E を付け、画面を撮影してユーザーに見てもらう

## 段階 B: 残りのバインディング (ChatGPT、`work/rstats-ui`)
- ブランチに入れておくもの (`docs/rstats-ui/`)
  - `PLAN.ja.md`: この計画
  - `CHATGPT_BRIEF.md`: ChatGPT への決まり (触ってよいファイル、手本の 3 ファイル、書き方、禁止事項: 依存の追加・統計の計算・テストの改変、終わったら一覧を報告)
  - `FUNCTIONS.md`: 対象の関数の一覧 (分野ごと、`uiRole: analysis`、Studio の分類の案、済み / 未着手の欄)。ChatGPT はここに済みの印を付ける
  - `PROMPT_TEMPLATE.md`: 1 回分の依頼の型 (分野と関数の範囲を入れ替えるだけ)
- 進め方: まず 1 関数だけ → 私が差分を見てプロンプトを直す → 1 分野 (例: tests の 10 関数) → 確かめる → 残りを一気に。ChatGPT はテストを実行しない
- バインディングはデータだけの小さいファイルにする (ロジックは段階 A の仕組みに置く)。ChatGPT の誤りが広がりにくく、確かめやすい

## 段階 C: まとめての確認 (私)
- ChatGPT の分を取り込み、バインディングの形を検査する単体テスト (全ファイルが読める、overload と欄の path がメタデータに実在、分類が既知、検索語が 2 言語) を走らせる
- 代表の関数を分野ごとに E2E で実行する (各分野 2〜3)。全件は CI
- 今の 28 の専用画面は残す (計画書 Phase 4: よく使う分析は専用画面)。生成フォームと重なる関数は、カタログでは専用画面を先に出す。専用画面の入力を生成フォームに寄せるかは、段階 C の後に決める

## 主に変更・追加するファイル
- 新規: `src/generated/` (GeneratedForm.vue、アダプター、runner、登録簿、bindings/)、`docs/rstats-ui/` (PLAN、CHATGPT_BRIEF、FUNCTIONS、PROMPT_TEMPLATE)、`tests/generated-*.test.js`、`e2e/generated.spec.js`
- 変更: `package.json` / `package-lock.json`、`services/rstats.js`、`services/rstats-io.js`、`services/event-coding.js` を使う生存時間・Cox、`components/AnalysisPicker.vue` と `data/analysis-catalogue.js`、`App.vue` (生成フォームの表示)、`CLAUDE.md` (ブランチの例外)
- 文書: `DEVELOPMENT_PLAN.md` (Phase 5 の進め方)、`docs/ARCHITECTURE.md`、`PROGRESS.md`

## 検証
- 段階 A の各区切りで `npm test`、`npm run build`、関係する E2E。サンプル 3 つは撮影してユーザーに確認してもらう
- 段階 B の各回は差分を私が読む (テストは走らせない)
- 段階 C で単体テスト (バインディングの形の検査) と E2E の代表、push して CI の全件
