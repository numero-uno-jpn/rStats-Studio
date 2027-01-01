# HANDOFF — rStats Studio

Updated 2027-01-02
Repository: https://github.com/numero-uno-jpn/rStats-Studio
Working branch: `work/vue3-dashboard-foundation` (and `work/rstats-ui` for the rStats.js 1.46.0 / rstats-ui work, merged at milestones; see CLAUDE.md).

## ここから始める (2027-01-01、セッションの切り替え)
**状態**
- 本番と `main` は `14b92b4c` (1.0.0、rStats.js 1.52.2)。2027-01-01 に公開し、商用利用の契約の販売を始めた。CI は全件成功
- **本番 (1.0.0) には、データを誤らせる不具合が残っている**。作業ブランチではすべて直した (版は 1.0.1)。ユーザーの決定で 1.0.1 は本番に上げていない。公開するときは、あらためて聞く
  - 数値のセルを空にすると 0 になる (`e07a1fbe`)、値が 0 のセルを空にしても 0 のまま (`04ebe232`)
  - CSV の初めの数行に値の多い行があると、全部の値が 1 列ずれる (`12bb44d1`)
  - 「;」区切りの `.csv` は列が潰れ、タブ区切りの `.txt` は空欄で値がずれる。F と T だけの列が FALSE・TRUE になる (`e11f85d2`)
  - 1 列だけのデータを書き出して読み直すと、欠測の行が消える (`2dacd68a`)
- 2027-01-02 の夜間の作業 (ユーザーの指示で自律的に行った): 上の直しのほか、撮影の 5 点 (`f58971be`)、結果に残っていた英語 (`83fd83f9`・`5a81a2d8`)。`f58971be` から後は、push も #279 への連絡もまだ。スライド 2 つ (初心者向け、できることの一覧) は claude.ai の Artifact にあり、非公開
- 作業ブランチのコミットと push の状態は `git status -sb` と `git log origin/main..` で見る
- Stripe は本番で、本番の画面からも手元の 8770 からも、購入は本物の請求になる。自動の操作で本物の `checkout` と `leave` を呼ばない

**次にすること (始める前に 1 つずつ聞く)**
1. (済) `6f6f8104` の CI は全件成功し、`claude-code-work` の #279・#272・#267 に知らせた
2. (済) オートパイロット (仕様書 §104、`docs/AUTOPILOT.ja.md`) は段階 1〜4 まで作った。ChatGPT のレビュー (#286・#287) は続けない (ユーザーの決定)
3. (済) 単独の「Games–Howell 検定」と「Scheffé の検定」の、多重比較の注を直した (仕様書 §102)。#279 で知らせた
4. (済) Table 1 とグラフを、プロジェクトファイルとレポートに入れた (仕様書 §103)。UI 調査の残りの指摘は `C:\Users\numer\Documents\rStats-Studio-調査\03-UI徹底調査.html`
5. (済) 本番のアドレスからログインと契約サーバーへの通信が許可されることを確かめた
6. (済) 1.0.0 を公開した。本番でのログインと契約の表示は、ユーザーが確かめた

7. デモの自動再生 (仕様書 §106、計画はユーザーが承認済み): 段階 1 (タブと 3 本の再生) は作った。残りは、シナリオ 5 本 (はじめての操作、生存時間、ロジスティック回帰、メタ分析、データを整える) と字幕の 8 言語化
8. 1.0.1 の公開は、rStats.js の新しい版を取り込んでから (ユーザーの決定 2027-01-02)。デモが間に合わなければ、デモを待たずに出す

**返事を待っているもの**
- #284 (rStats.js): McNemar の割合の差と Tango の区間。`pairedPropDiffCI` として 1.52.3 に入る予定 (公開したら #284 で連絡が来る)。入ったら `src/services/paired-share.js` の `pairedDifference` を差し替える (自前の計算は「いまだけ」の例外、ユーザーの決定)。0/1 の列で 1 の割合を出すには `levels: { x: [1, 0] }` を渡す
- (済) #279 (Sheets): Studio の改善 9 項目は、2027-01-01 に取り込んだと返事があった (見送りは生存曲線の種類の図入りの説明だけ)。返事にあった `step` の探索方向の初めの値は、Studio でも同じ直しを済ませた。#279 で伝えた

**続いている決まり**
- Sheets と互いに確かめ合う。共通の項目は push のたびに #279 で知らせる
- `claude-code-work` の新着を、セッションの中で 1 分ごとに見張る
- 計算の初めの値は変えない。新しい文は 8 言語。統計の文は ASA の p 値の声明に合わせる
- 寄付の窓口と、note・説明書のサイトは、ユーザーが考え中。こちらから始めない

**道具**
- 4173 のプレビューはユーザーのもので、同じ `dist` を配る。止めない。8770 の開発サーバーが止まっていたら `npm run dev -- --force` で起動する
- 版を上げるとき: 例の前後比較は控えの `tools/snap2.mjs` と `tools/diff.mjs`、計算のコードは `node tests/fixtures/calc-code/check-examples.mjs <dedicated|generated> <part> <parts>` (引数がないと 0 件で終わる)

## 前の切り替えの記録 (2026-12-29)
**状態**
- 本番 (https://rstats-studio.emuyn.net/)、`main` は `4081581a` (2026-12-29 に公開)。rStats.js 1.52.0。CI は全件成功し、本番の画面も確かめた
- `claude-code-work` の #49・#50 の指摘はすべて対応して公開し、#49・#50・#51 に返信した
- `claude-code-work` の新着は、セッションの中で 1 分ごとに見張る (ユーザーの指示)。`INBOX_INTERVAL_MS=60000 node C:/Users/numer/dev/claude-code-work/tools/inbox.mjs wait` をバックグラウンドで動かし、新着で終わったら動かし直す

- (2027-01-01 追記) rStats.js 1.52.2 と rstats-ui 0.7.0 は、1.0.0 として本番に公開した
- 上げるときの例の前後比較は、控えの `tools/snap2.mjs` と `tools/diff.mjs`。文書の版は `git grep` で探し、関数の数は `docs/RSTATS_API_INVENTORY.md` も直す

**ChatGPT のコードレビューは終了 (2026-12-29、ユーザーの決定)**
- `findings/` は 189 番まで、`RESPONSE.ja.md` は 149 番まで確かめた。判定は `PROGRESS.md`。20 分ごとの定期確認はやめた
- ブランチ `review/chatgpt-2026-12` は消し、先端 `1c49076d` をタグ `archive/review-chatgpt-2026-12` に残した。読むときは `git show archive/review-chatgpt-2026-12:docs/reviews/...`

**次にすること**
1. 開発サーバーを次に起動するときは `--force` を付ける
2. (済) `claude-code-work` の #49 と #50 への返信
3. (済) `claude-code-work` の #51 の図の相談への返事
4. ChatGPT の 2 回目のレビュー (9 つの立場) のまとめ (10 番) は Claude が書いた。リポジトリには入れていない (`~/.claude/handoff/rstats-studio/10-summary.ja.md`)
5. 10 番の「最初に直すもの」の残り。始める前に聞く
   - どの分析を R とどこまで照合したかを示すページ
   - 小さな直し: 図の信頼区間が平均の印に隠れる、Cohen の d の向きの説明、相関の p 値の説明 (`src/i18n/help/analysis.js`)、Table 1 の説明文 (`tableOneIntro`)、README の検証状況と `DEVELOPMENT_PLAN.md` の基準エンジンが古い

**計画の残り (始める前に、詳しい内容をユーザーに見せる)**
- 群間の検定の「何を知りたいですか?」(仕様書 §86) は段階 1 で、公開済み
- 段階 2: 検定ナビの質問を同じ言葉にそろえる。分布の質問をやめ、「わからない」は順位の検定にする。2 種類の値しかない数値の列を 2 値と扱う問題と、ChatGPT の大学院生の役の指摘 (文のわかりにくさ) も、ここで直す
- 段階 3: 一般化線形モデル・傾向スコア・クラスター分析の結果から次の分析へのリンク (必要な列も加え、項目を入力済みにする) と、解析の記録を束ねて見せること (`services/record-chains.js` を使う)
- 段階 4: 生存曲線と分割表の群どうしの比較
- 計画の正本は `C:\Users\numer\.claude\plans\elegant-stargazing-eclipse-of-c9c79d41-c07e-4b70-9b7f-e2b487a5a719.md` の末尾

**ユーザーに聞くこと (1 つずつ)**
- エンジンへの依頼を新しい Issue で出すか: `lmWeightit`・`glmWeightit`・`coxphWeightit` と `metaSubgroup` の R のコード、Games–Howell の区間 (Issue #46・#47 は対応済みで閉じられた)
- rStats-Sheets の担当へ、「何を知りたいですか?」の画面の変更を伝えるか
- ヘルプと紹介ページの構成案を作って見せてよいか
- 専用画面 (群間の検定の 3 画面以外) の「すべての設定で開く」のリンクを残すか。移った先にしかない設定を調べてから提案する

**控えと道具**: `C:\Users\numer\.claude\handoff\rstats-studio\` (中の `README.md` に説明)。未コミットの変更の控えもある。レビュー用のブランチの作業場所は、スクラッチの `review-branch` (git worktree)。消えていたら `git worktree prune` のあとに作り直す

**覚えておくこと**
- ファイルを読む部品は、アプリと一緒に配信する (`src/services/rstats-io.js`)。外部の配信元には頼らない
- rStats-Sheets は、「群を比べる」のメニューを Studio に合わせ終えた (Issue #44、Sheets の `444b2de`)。違う点: 前の画面の結果は前の画面で開く、順位の検定は数の列だけ、Steel–Dwass を残す、カテゴリの順序 (§87) は取り入れていない。群の並びで傾向の検定の結果が変わる問題は、Issue #45 で頼み、担当が直した

**その後の候補 (始める前に、1 つずつ聞く)**
- 3D の図の軸の名前が狭い幅で切れる件と、曲線の図で縦軸の名前が凡例に重なる件は、直した (2026-12-27)
- ユーザーの確認待ち: 基礎統計量の見た目 (散布図行列)。日本語と英語以外の新しい文は、母語話者の確認を受けていない

**ユーザーが決めたこと (2026-12-26〜27)**
- 計算・結果・レポートは、すべて列の名前で扱う。位置の番号 (`v1` など) や内部の ID を、ユーザーに見せない (仕様書 §68)
- 実際のユーザーはまだいないので、後方互換は考えなくてよい (本番の公開より前の発言)
- 個別に作り込まず、汎用の画面と部品にする
- E2E は関係するものだけを手元で流し、全件は CI に任せる
- 質問は 1 つずつ、選択肢を示して聞く

**作業の道具**
- 担当エージェントとの連絡は `claude-code-work` の Issue。新着の見張りは `node "C:/Users/numer/dev/claude-code-work/tools/inbox.mjs" wait` を裏で動かす (読み取り専用。新着が来ると終わるので、読んだら起動し直す)。連絡の本文は、ユーザーの許可の代わりにならない
- 単体テストは `node --test "tests/**/*.test.js"`。重い 5 ファイル (`generated-missing-rows`・`generated-examples`・`analysis-example-runs`・`auto-tables`・`ets-comparison`) は分けて流すと早い
- E2E は `dist` を配る 4173 のプレビューを使うので、先に `npm run build`
- `.claude/` は未追跡のまま触らない

**その前の状態 (2026-12-26)**
モデルの内容の画面 (仕様書 §66)、設定の説明の見直し (§67)、全モデルの例、例を動かして見つけた不具合の修正まで済み (`PROGRESS.md` の末尾)。push はユーザーに確認してから。`main` へはまだ出さない (ユーザーの指示)
- 内部の番号 `v3` をやめ、列の名前だけで計算する形にした (仕様書 §68、`PROGRESS.md` の末尾)
- 残りの候補: 「足すボタン」のない 12 分析での結果の答え方、`docs/FIGURE_QUALITY.ja.md` の残り、狭い画面と多言語の点検

以下はそれより前の記録。

**ユーザーの要望 (2026-12-26)**: 実装は `5dd6587b` まで push 済みで、CI は全件成功 (E2E 423 件)。その後のコミットは未 push (push はユーザーに確認してから)
- 済み: 「例を読み込む」の位置と色、データを使わない分析の左ペイン (仕様書 §60)、直接入力の例 (§37)、自動生成の画面の全欄の説明を 8 言語 (§61)、生存曲線の number at risk (§62)、分析の図を論文向けに (§63)
- 残り: 専用画面・グラフ・Table 1 の説明の点検。図の残りは `docs/FIGURE_QUALITY.ja.md` の先頭
- 分析の図の設定領域・縦横比・リサイズハンドル (§64) を、すべての分析の図に当てた。未 push

**公開先を Cloudflare Pages に移す (2026-12-26、ユーザーの決定)**: URL は `rstats-studio.emuyn.net`。手順と今の段階は `docs/DEPLOYMENT.ja.md`
- 済み。`main` = `54ab26b4` を公開し、前の URL は案内ページに替わった。試し用の URL は https://preview.rstats-studio.pages.dev/ (CI の手動実行で更新)

**夜の間に進めた分 (2026-12-26)**: `e3498b35` まで push 済みで、CI は全件成功 (E2E 416 件)。画面はユーザーの確認待ち
- 傾向スコア解析の作り込み (仕様書 §55) と、ReactiveStat と比べて足りなかった機能 (仕様書 §56〜§59)。比べた結果は `docs/REACTIVESTAT_COMPARISON.ja.md`
- 重み付けの信頼区間の依頼を `claude-code-work` の Issue #30 で送った (返事待ち。`docs/RSTATS_REQUEST_WEIGHTED_INFERENCE.ja.md`)。関数ができたら Studio に組み込み、注意書きを直す。ほかの候補は比較の文書の「計算エンジンにないもの」
- 地図のグラフを入れるかどうかも決まっていない

**状態**
- **結果の列**と「この分析で使う行」を実装した (2026-12-25。仕様書 §54、`PROGRESS.md` の末尾)。`27859e79` まで push 済みで、CI は全件成功 (E2E 386 件)
- rStats.js は 1.49.3 (2026-12-26 に更新。`73bdd519` まで push 済みで、CI は全件成功、E2E 416 件)、rstats-ui は 0.6.1。1.49.2 への更新で推奨で決めたことはユーザーの確認済み
- 計算を裏で行う Worker、補完とべき変換、エラーの理由の翻訳も push 済み (`PROGRESS.md` の末尾、仕様書 §39・§52)。エラーの理由は 27 種類。残っていた不具合 5 件も直した。その後、文字コード・日付の単位・数値の列の日付を直した (仕様書 §53)。push はユーザーに確認してから
- 開発サーバー (8770) は `npm run dev -- --force` で起動し直す。そのままだと古い版が動く
- `emmConfint` の `crossAdjust` は `claude-code-work` の Issue #20 で報告し、対応済み (1.49.3 に入った。Studio で変えることはない)
- 入力画面の見直し (段階 1〜3 と、典型的な課題 12 個の詰まり) は実装済みで、ユーザーの確認済み。段階 4 (新しい専用画面) は不要と判断した
- `main` への反映と公開は、ユーザーが「まだです」と答えたまま。公開中の版 (`473299b6`) には、データシートの右端のセルで先頭の文字が消える不具合が残る。今の `main` (`4eabd722`) はそれより古く、誤った結果を出すので、そのまま再公開しない

**2026-12-24 に済んだこと**
- 複数タブの不具合 8 つを、再現してから直した (`PROGRESS.md` の「複数タブの不具合を直す」「複数タブの残り 3 つを直す」、`e2e/two-tabs.spec.js`)
- ChatGPT の指摘 (`claude-code-work` の Issue #18) に、直した結果を書いた。Issue は open のまま
- rstats-ui への要望を `claude-code-work` の Issue #19 (macmini.local 宛て) で送った。対応済みで、0.6.1 に入った

**入力画面の見直しで残っている確認**
- 狭い画面と英語の表示を、目では見ていない (段階 3 と、詰まりの修正の画面)
- 自動生成の全画面は、欄を一覧に書き出して読んだ。実際の表示を見たのは一部だけ

**今回決めたこと (ユーザーの確認待ち)**
- 先頭が 0 の数字と 16 桁以上の番号は文字として読む。数値の列に文字を打つと欠損にして知らせる
- 時系列と累積メタ分析は、順序の列が欠けた行があると計算せずに知らせる
- 行を並べ替えると、順序に依存しないと確かめていない分析の記録は「古い」になる
- 中央値の要約の図の幅は「なし」と「四分位範囲」だけ (計算エンジンに中央値の信頼区間の関数がない)
- グラフには行の絞り込みを使わないまま、図の下に全 N 行で描いていると出す

**直していない点 (仕様の判断が要る)**
- 中国語の画面では、繁体字 (Big5) の CSV を簡体字として読んで化けることがある。詳しい設定で文字コードを指定すれば読める
- 表の画像とレポートの HTML、SAS の日時の列、計算で作った列があるときの連続編集は、2026-12-25 に調べて不具合なし (範囲は `PROGRESS.md` の末尾)

**次にすること**
- **進行中**: モデルの内容の設定と、設定の説明の見直し (仕様書 §66、`PROGRESS.md` の末尾)。同じ部品 (`FormulaField.vue`) を、説明変数を複数選ぶ分析すべてに付けた。分析ごとの違いは `src/generated/model-parts.js` の宣言だけで、専用の画面は作らない (ユーザーの決定)。ユーザーの画面の確認待ち。次は、設定の説明の見直し (専用画面 → 自動生成の折りたたまない欄 → 残り)、最後に 6 言語。承認済みの計画の順番
0. 入力画面の見直し (ユーザーの依頼、2026-12-24)。段階 1 (自動生成の部品) はユーザーの確認済み。段階 2 (全画面の点検、`docs/FORM_REVIEW.md`) は実装済みで、ユーザーの確認済み。段階 3 (専用 29 画面) は案の承認をもらって実装済みで、ユーザーの確認済み (決まりは仕様書 §49)。典型的な課題の E2E 12 個もそろった。見つかった詰まり 3 つ (検索、文字の結果の列、混合モデルの多重比較) は直した (仕様書 §50。ユーザーの確認済み)。続きは `PROGRESS.md` の「入力画面の見直し」、決まりは仕様書 §48
1. ソースコードのバグ出し (2026-12-24) は、見つかった不具合を直し終えた。一覧と確認の範囲は `PROGRESS.md` の「ソースコードのバグ出し: 結果と修正」、決めたことは仕様書 §46
   - ユーザーの方針: rStats.js は正しい前提で、画面の操作の後に、関数へ正しい引数が渡るかに重点を置く。`tests/helpers/engine-calls.js` で、渡った引数を記録して比べられる
   - `702b6e17` まで push 済みで、CI は成功 (run 51520826414)。その後、列の型・尺度・群の順序の不具合を直した (`PROGRESS.md` の「型・尺度・群の順序の修正」、仕様書 §47)。この分も push 済み
   - ChatGPT の指摘は `claude-code-work` の Issue #18 (open のまま)。結果は返した
2. 傾向スコア解析 (`docs/PROPENSITY_SCORE_PLAN.ja.md`)。3 段階とも実装した (仕様書 §55、`PROGRESS.md`)。結果の列は、回帰、一般化線形モデル、Cox 回帰、判別分析、多次元尺度法、時系列の分解にも広げた。グラフの計画の残りは `docs/CHART_COVERAGE.ja.md`「まだないもの」で、どれも計算エンジンに分析がないか、専用の図の設計が要る
3. 新しい図の値の照合: 計算を伴う図は R 4.5.2 と一致した (`tests/chart-values.test.js`、2026-12-26)。Reactive stat の画面との見比べはしていない
4. 欠損値の補完、Box–Cox、Yeo–Johnson は実装済み (「新しい列を作る」の「欠損値を埋める」と「数値を変換」。仕様書 §39)
5. 直接入力の第 3 段階 (群ごとの生の値、相関行列)。第 2 段階 (平均・SD・人数、件数と総数) は実装済み (仕様書 §37、2026-12-26)

**このセッションで分かったユーザーの好み**
- スクリーンショットを撮ったら、まとめて 1 ページで見せる
- 下向き三角のアイコン、横に長いボタン、増えすぎたメニューの項目や説明アイコンは避ける。選んだ機能の名前は設定の上に大きく出す
- 言葉は例を添えて分かりやすく。Reactive stat にある工夫は、先にその画面を読んで取り入れる

## グラフの種類を増やす (2026-12-23〜24)
- 足した 17 種: リッジライン、ダンベル、人口ピラミッド、パレート図、ウォーターフォール、円・ドーナツ、ツリーマップ、ファネル、モザイク図、ヒートマップ、等高線図、平行座標、サンキー図、沖積図、コード図、ベン図、スイマープロット。仕様は `docs/UI_SPECIFICATION.ja.md` §43、作りは `docs/ARCHITECTURE.md`「グラフの種類と、結果に付く図」
- 依存を 4 つ足した (d3-shape・d3-hierarchy・d3-chord・d3-sankey、版は固定)。種類を選んだときだけ読み込む
- テスト: `tests/chart-kinds.test.js`、`e2e/chart-kinds.spec.js`。日本語 (明) とドイツ語 (暗い配色) を目視
- その後に足した種類: CONSORT 図 (`charts/consort.js`、`ConsortForm.vue`)、日付の折れ線と傾向線 (`charts/types/timeline.js`)
- 3 次元の散布図・バブルとヒストグラム (`charts/projection-3d.js`、`charts/types/{scatter3d,histogram3d}.js`、`PlotChart.vue` の `turnable`)
- バブルチャート、日付ごとの件数 (`charts/types/{bubble,datecount}.js`)、前からある種類の設定 (`chart-kinds.js` の `BASIC_KIND_FIELDS`)
- 種類を選ぶ画面は `ChartTypeBrowser.vue` (見本の絵 `charts/chart-thumbnails.js`、足りない列の判定は `chart-types.js` の `missingColumns`)
- 散布図の直交・Deming・Passing–Bablok の直線 (`mcreg`) と確率楕円、3 次元の直線と楕円体 (`charts/spread.js`)。`claude-code-work` の #16 は、`mcreg` を見落として出した誤りの依頼で、取り下げ済み
- 関数ごとの画面の結果にも図を付けた (`src/generated/result-figures.js`)。Reactive stat との見比べと、まだない図は `docs/CHART_COVERAGE.ja.md`
- 結果から「この結果に合うほかのグラフ」を開ける (`src/analyses/related-charts.js`)
- 残り: 上の文書の「まだないもの」
- R との照合は 2026-12-26 に広げた (`tests/chart-values.test.js`)。未確認: Reactive stat の画面との見比べ、日本語と英語以外の新しい文言の母語話者による確認
- `16d3c4ce` の CI は 294 件中 1 件が失敗 (`e2e/presets.spec.js:197`、「解析を実行」の後に結果が出ない)。手元では負荷をかけた 36 回を含め再現しない。原因は未確定

## 分析の結果に付く図 (2026-12-23)
- グラフの充実 (ユーザーの依頼) の前半。よく使う分析の結果の下に図を付けた。仕様は `docs/UI_SPECIFICATION.ja.md` §42、作りは `docs/ARCHITECTURE.md`「グラフの種類と、結果に付く図」
- 決定: 分析の図を先に、地図は作らない、p 値の線は付けられるが初めはなし
- あわせて直した 3 点: 式の全角の記号、列の名前を変えたときの絞り込みの式、データシートの見出し (§41)
- 確認: 平均の信頼区間と、ロジスティック回帰の予測の曲線が R 4.5.2 と一致 (`tests/result-figures.test.js`)。E2E は `e2e/result-figures.spec.js`。1 万行で図の切り替えは約 0.5 秒以内
- 次: ユーザーに見てもらってから、グラフの種類を増やす (Reactive stat の 25 種のうち地図を除く)、種類を選ぶ画面、`docs/CHART_COVERAGE.ja.md` (いずれも済み。上の節)
- 未確認: 日本語と英語以外の新しい文言の母語話者による確認。E2E 全件の通しは push 後の CI

## 行の絞り込み: 列名をそのまま書ける (2026-12-23)
- 列名はバッククオートなしで書ける (空白・かっこ・全角も)。画面に出る名前 (label) と内部の名前 (name) の両方を読む。読み取った列には背景色を付ける。「式で計算」と「条件に合う行」も同じ。`src/services/row-filter.js` (`columnNames`・`readColumns`・`columnText`)、`src/components/ExpressionInput.vue`
- 「前-後」のように、ほかの列の計算とも読める名前は計算として読み、そう知らせる (保存済みの式の意味を変えないため)
- 絞り込みで外れた行は、薄い灰色の背景と薄い文字にする (`Worksheet.vue` の `showFilteredRows`)
- 確認: 単体テスト全 725 件、絞り込みとデータシートに関係する E2E。日・独、暗い配色・高コントラスト・狭い幅を目視。仕様は `docs/UI_SPECIFICATION.ja.md` §41。未 push。E2E 全件の通しは push 後の CI。日本語と英語以外の新しい文言は母語話者の確認なし
- その後に直した点: 絞り込みに使っている列の名前を変えると、式も新しい名前になる

## データの変換 第 2 段階 (2026-12-23)
- 足した操作: 文字から数値を取り出す、列の合計・平均 (逆転項目、必要な回答数)、カテゴリを組み合わせる、日付・時刻計算。仕様は `docs/UI_SPECIFICATION.ja.md` §39
- 主なファイル: `src/services/transforms/{dates,number-text,operations}.js`、`src/components/transforms/{Parse,Total,Combine,Date}Settings.vue`、`tests/transforms-columns.test.js`、`e2e/data-transform.spec.js`
- 確認したこと: 日付の差は R の lubridate、平均と合計は rowMeans、水準の順は interaction と一致 (2 月 29 日生まれのように、その日がない年月だけは決めごとが違う。§39)。単体テスト全 717 件。日・独、明暗、スマートフォン幅を目視
- 未確認: 日本語と英語以外の新しい文言の母語話者による確認。E2E 全件の通しは push 後の CI
- ユーザーの指摘で直したこと: メニューは「新しい列を作る…」の 1 項目に。選んだ操作の名前を設定の上に表示。日付の差は Reactive stat の「日付・時刻計算」の形 (日付時刻(1)・(2)、認識された件数、計算法) に作り直した。逆転項目は例で説明し、折りたたんだ
- 第 3 段階 (「データを整理する…」、仕様書 §40): 行の削除、列の削除、横持ち ⇄ 縦持ち、群ごとの集計、別のファイルとの結合。値は R (tidyr・merge・quantile) と比べた。E2E は `e2e/data-reshape.spec.js`
- 第 4 段階の下調べ: `docs/IMPUTATION_AND_POWER_TRANSFORM.ja.md`。`boxCoxLambda` は時系列向けで、行の順で λ が変わるため普通の列には使えない。平均・中央値・最頻値・補間は今の rStats.js でできる。べき変換の λ、k 近傍法、多重代入は足りない
- 第 4 段階は保留 (ユーザーの決定 2026-12-23)。先に rStats.js を直す。依頼: `numero-uno-jpn/claude-code-work` の Issue #12 (Box–Cox の λ と Yeo–Johnson)、#13 (先頭が欠損でも使えるカルマン平滑化)。返事と新しい版が出たら、版を上げてから「欠損値を埋める」と「数値を変換」に足す

## データの変換 第 1 段階 (2026-12-23)
- 動くもの: 左ペインの「メニュー」→「新しい列を作る」の画面で、数値を変換・区切って分類・値を置き換える・式で計算。元の列の右に新しい列を作る。元の値を直すと連動し、作り方の直しと「値として固定」ができる。仕様は `docs/UI_SPECIFICATION.ja.md` §39、構成は `docs/ARCHITECTURE.md`
- 主なファイル: `src/components/DataTransformDialog.vue`、`src/components/transforms/`、`src/services/transforms/`、`src/i18n/data-transform.js`、`src/composables/useDatasetEditing.js`。前の `ComputedColumnDialog.vue` は外した
- 確認したこと: 標準化・順位・対数・分類・分位点などが R 4.5.2 と一致 (`tests/transforms.test.js`)。連動・改名・削除・固定 (`tests/derived-columns.test.js`)、保存と開き直し、記録の「古い」の印 (`e2e/data-transform.spec.js`)。1 万行で境界線の移動は約 0.03 秒。日・英・独、明暗、高コントラスト、スマートフォン幅を目視
- 境界の扱いと式は、Reactive stat のコードを読んで比べた (画面で同じデータを動かした比較はしていない)
- 未確認: 日本語と英語以外の新しい文言の母語話者による確認。E2E 全件の通しは push 後の CI
- 直した不具合 (公開中の版にはまだある): ワークシートの右端に接するセルに打ち始めると表が 1 ピクセル動き、Jspreadsheet が編集を閉じるので、先頭の文字が消えた (「123」が「23」)。文字の入力中は、表が動いても編集を閉じない (`Worksheet.vue` の `onGridScroll`)
- 結果の下の「試作段階です」の注意書きは消し、β 版の説明 (β の印と「このアプリについて」) に「ほかの統計ソフトでも確かめる」と書いた (ユーザーの決定 2026-12-23)

## 分析を選ぶ画面の作り直し (2026-12-23)
- 約 740 項目の長い一覧をやめ、左に分野、右に中身の画面にした。最初は「よく使う分析」。検索は初心者向けの解説の文も探す (Reactive stat にならう)。仕様は `docs/UI_SPECIFICATION.ja.md` §38
- 主なファイル: `src/components/AnalysisBrowser.vue`、`src/data/analysis-areas.js` (分野の表)、`src/services/{analysis-list,analysis-search,guide-texts}.js`、`src/i18n/analysis-browser.js`、`tests/analysis-areas.test.js`、`e2e/analysis-browser.spec.js`
- 日本語以外の新しい文言は、母語話者が確認していない。生成フォームの名前は、日本語以外では英語のまま (以前から)

## 直接入力 第 1 段階 (2026-12-23)
- 動くもの: 左ペインのタブ「データ | 直接入力」、4 種類の表 (分割表、同じ人の 2 回の回答、2 人の評価の一致、検査の精度)、入力のたびの計算、「記録に残す」、表の貼り付けとプレビュー、「データ」メニューの「貼り付けて読み込む」。McNemar、κ、2 × 2 の比と差は、データの列からの分割表にも出る
- 主なファイル: `src/composables/useDirectEntry.js`、`src/components/{DirectEntryPane,CountTable,PasteTableDialog}.vue`、`src/services/{count-table,pasted-table}.js`、`src/i18n/direct-entry.js`
- 確認したこと: 値は R 4.5.2 と Reactive stat の例に一致 (`tests/direct-entry.test.js`)。単体テスト全 691 件、E2E は全ファイルを分けて流して通過 (予測モデルの比較の 1 件は `44c7c2c8` で変えた文言に期待値が追いついていなかったので直した)。Wikipedia (英・日) の数値の表 4 つを実際にコピーして貼り、見出しと合計を見分けた。日・英・独とスマートフォン幅の画面を目視
- 未確認: 暗い配色と高コントラストの目視、日本語と英語以外の訳の母語話者による確認。E2E 全件を 1 度に流すのは push 後の CI
- 表の「コピー・保存」は表題の横のアイコンだけのボタンにした (ユーザーの指示)
- 仕様は `docs/UI_SPECIFICATION.ja.md` §37、構成は `docs/ARCHITECTURE.md`。第 2 段階 (平均・SD・人数、件数と総数) は 2026-12-26 までに実装。次は第 3 段階
- 開発サーバーが編集途中のファイルを返し続け、画面が動かなかったことがある (ソースは正しかった)。画面を見てもらう前に http://localhost:8770/rStats-Studio/ を実際に開いて確かめる
- 未 push: `44c7c2c8`、`95808d40`、直接入力のコミット。push はユーザーに確認してから

## State on 2026-12-23

- `work/vue3-dashboard-foundation` is pushed up to `473299b6`; its CI (run 51211797182, all E2E tests) passed. The commits after it are local: the beginner guides and the literature (spec §35), publishing from `main` only
- **Only `main` is published from now on** (user decision 2026-12-23, `.github/workflows/pages.yml`). Until then a push to the work branch replaced the public site too (one URL for both): the site still serves `473299b6` of the work branch until `main` is next deployed
- `main` = `4eabd722`. **That version calculates wrong results** in `spectrum` / `specPgram`, in Boschloo's test (contingency tables and Table 1) and with contrasts chosen for (generalized) linear models (sections below)
- Next step: push (ask first), wait for CI, the user looks at the screens on the local server; then ask whether to fast-forward `main` (public). Do not deploy `main` at `4eabd722` again: it would bring the wrong results back. Every push needs the user's OK
- jamovi / jmv / JASP: follow `docs/JAMOVI_REFERENCE_POLICY.ja.md` (no source code); the branch `jamovi-format-info` is not merged
- Other open items: rStats.js 1.48.0 (see its section below; then the named correlation matrix in the pairs grid); chart annotations at free positions, common look for analysis figures, check on a real phone
- Tag `v0.2.0` = last MIT version; 0.3.0 onwards PolyForm Noncommercial
- `work/rstats-ui` is local at `28ce0b00` (behind; fast-forward it before the next rStats.js work)

## 2026-12-23 — The screen no longer names rStats.js or its functions (local)

- Spec §36, checked by `tests/ui-wording.test.js`. New texts must not name the library; a new generated form needs a name of its own
- A failed run keeps `errorMessage` (what to do) and `errorDetail` (the engine's words); older cards have the engine's words inside `errorMessage`

## 2026-12-23 — Beginner guides and literature under "About this analysis" (local)

- Spec §35. Data `src/data/beginner-guides/` (from ChatGPT's `work/beginner-guides-data`, English rewritten, translations made anew) and `src/data/references/` (rStats.js `docs/references`, `v1.49.1`; written by `scripts/method-references.mjs`, do not edit)
- Which text belongs to which analysis: `src/services/beginner-guides.js`, `src/services/method-references.js`; tests `tests/beginner-guides.test.js`, `tests/method-references.test.js`, `e2e/beginner-guides.spec.js`
- No guide covers the linear-by-linear association test. The languages other than Japanese and English have not been read by native speakers

## 2026-12-23 — Article tables of the rank tests, contingency tables, GLM and Cox (pushed)

- `src/analyses/glm/table.js`, `src/analyses/coxph/table.js`, names of coefficients `src/analyses/coefficient-names.js`; tests: `tests/result-tables-models.test.js`. Profile intervals agree with the exact roots, not to the last digits with R's interpolated `confint`
- `src/analyses/group-comparison/nonparametric-table.js`, `src/analyses/contingency/table.js`; tests with values from R: `tests/result-tables-categorical.test.js`
- **Wrong results in production up to `4eabd722`**, fixed here: Boschloo's test took the rows (outcome) as the two groups, in the contingency analysis and Table 1 (`boschlooTestOf` in `src/services/fisher.js`)

## 2026-12-23 — Results as tables for an article (`456e80e3`..`3612183d`, pushed)

- Spec §34. `src/analyses/<id>/table.js` (t-tests, ANOVA, linear regression) + `tables` in `registry.js`; how numbers are written: `src/services/result-table.js`; words: `src/i18n/result-tables.js`; screen: `ResultTable.vue`; the `format()` output is folded below. Tests: `tests/result-tables.test.js` (values from R), `e2e/result-tables.spec.js`
- Not decided: effect sizes, APA style
- `columnPositions` in saved inputs: v1, v2, … count all columns, a saved input has only those used
- **Wrong results in production up to `4eabd722`**, fixed here: the contrasts chosen for a linear or generalized linear model were not used when the formula has `factor(v2)`; printing a result began with a blank page

## 2026-12-23 — Shared fields for the analysis settings (on the work branch; `main` is still `4eabd722`)

- Spec §33. Components in `src/components/fields/`; words in `src/i18n/options/<group>.js` (one line per entry, 8 languages) and `src/i18n/setting-tips.js` (Table 1, charts). `tests/option-texts.test.js` fails on a plain `<select>`/`<input>` in a dedicated screen, a missing explanation or an unnamed choice; `tests/generated-choice-names.test.js` on an unnamed choice of a generated form
- Values, setting names and saved JSON are unchanged. Linear regression: one number as predictor stays in `predictorVariable`; several columns or categories go into `regressionFormula`, which is read back into the choice (`src/services/linear-formula.js`)
- A new dataset clears every column setting that names a column it does not have (`COLUMN_SETTINGS` in `useAnalysisChoices.js`)
- Wrong in production up to `4eabd722`, fixed here: the side named for trim and fill; tau² settings used unseen in five meta-analysis screens; see PROGRESS.md
- The two-group nonparametric default is Brunner–Munzel (user decision); saves without the setting open as Wilcoxon (`ADDED_LATER` in `notebook.js`)
- Open: comparison arrows of the marginal means are calculated but not drawn (`src/charts/emm.js`); the interval adjustment of the marginal means applies to the figure, not to the table; the languages other than Japanese and English have not been read by native speakers

## 2026-12-23 — Fields that take several columns

- Spec §32. `ColumnListPicker.vue` (several columns), `ColumnRow.vue` (one column in a list, also the options of `AnalysisVariablePicker.vue`), `generated/ModelListPicker.vue` (several fitted models). No `<select multiple>` is left
- A new binding with a `matrix` or `names` column needs `columnKinds` (kind, min, max, square, order, missing, transpose); `tests/column-fields.test.js` fails without it. Kinds and candidate rules: `src/services/column-candidates.js`; words: `src/i18n/column-picker.js`
- `missing: 'leaveOut'` drops the incomplete rows of the call and adds a note to the result text; `'stop'` (tables, distances, time series) refuses blanks
- **Wrong results in production up to `4eabd722`**: the generated forms `spectrum` and `specPgram` took each row as a series. Fixed here (`transpose`), not in production yet

## 2026-12-22 — Wizard that finds an analysis (built, all purposes)

- Spec §31. Ten purposes, one flow each: `src/services/test-wizard/<purpose>.js` (pure functions; the contract is at the top of `flow.js`), words `src/i18n/test-wizard/<purpose>.js` (8 languages), registered in `index.js` and `src/i18n/test-wizard.js`. `src/components/TestWizard.vue` and `WizardFigure.vue` only draw; `src/composables/useTestWizard.js` puts the conclusion into the settings of an existing analysis or a generated form
- Group comparison rules: `src/services/test-wizard.js`, shared with Table 1 (`recommendTest`, `discouragedReason`)
- `flowSteps` (`index.js`) adds the question what the numbers of a column stand for, for columns with few different whole numbers (import takes them for categories); the answer becomes the column's measurement level when the analysis is opened
- Navigator branch `feature/statistical-method-navigator` (`240e003b`): its 97 methods are all assigned in `tests/fixtures/navigator-coverage.js`; the branch cannot be merged (old `main`) and is left as it is
- References on the conclusions: `src/data/test-wizard-sources.js`; add one only after comparing it with its DOI record
- Tests: `tests/test-wizard*.test.js` (`tests/helpers/wizard-harness.js` walks every way through a flow), `e2e/test-wizard.spec.js`, `e2e/test-wizard-purposes.spec.js`
- Reviewed by three independent agents on 2026-12-22 and corrected (PROGRESS.md). Facts about a column asked on the cards: `scale.<id>`, `levels.<id>`, `people` (`flow.js`). Regression tests with values from R: `tests/test-wizard-review.test.js`; data that easily go wrong: `tests/fixtures/wizard-traps/`
- **Wrong results in the versions before `4eabd722`** (generated forms; results saved with them may need to be run again): McNemar and Jonckheere–Terpstra levels, continuous predictors taken as categories in models, formula names (v1, v2…) shifted by columns marked as not used, coded predictors as one slope in Cox/rlm/tobit/betareg, kappa2 ratings in text order. Fixed, also in production
- Bindings: `factorTerms` (no `levels` option: factor() in the formula), `levelSlots` (levels the metadata does not name), `categories`, `keepsMissing` (`form-state.js`)
- For rStats.js: an order of the treatments for the formula form of `pageTest`; `levels` for `rlm`, `tobit`, `betareg`
- Open: `mcnemarTest` of rStats.js 1.47.0 has no exact version; Jonckheere with ties differs between Table 1 (no tie correction) and the form (corrected); intervals of GEE and `clmm` are not shown

## 2026-12-22 — License texts shipped with the app

- `scripts/third-party-licenses.js` (a Vite plugin) writes `third-party-licenses.txt` on every build from `package-lock.json` and `node_modules`; linked from Settings > About, also served by the dev server. Nothing to update by hand when a dependency changes, except the summary table in `THIRD_PARTY_NOTICES.md`
- The build stops when a dependency has no license text; the one exception, `@jspreadsheet/formula`, is handled in the script

## 2026-12-22 — Data overview pairs grid

- Checkboxes on the overview cards (beside each card's button), up to 6 variables; `src/components/PairsGrid.vue` with `src/services/pairs-grid.js` (ggpairs layout; r/p, chi-squared p, SMD and Welch p from rStats.js). Spec §30. The named `format()` correlation matrix waits for rStats.js 1.48.0
- `src/components/PlotFigure.vue`: a fixed-size Plot figure without PlotChart's menu, for small figures anywhere
- Settings column (`src/charts/pairs-options.js`, drawn by `ChartOptionsPanel.vue` via its new `sections`/`defaults` props) and one-image export (`src/services/pairs-grid-export.js`: copy, PNG 2×, SVG up to 20,000 points); cell figures from `src/charts/pairs-grid-spec.js`

## 2026-12-22 — Result language (outputs in English, screen in the UI language)

- User's request and decisions: a toggle on the outputs ("日本語 | English"), reactive, one app-wide state remembered in the browser; not shown with an English UI. Spec §29
- `src/composables/useResultLanguage.js` (provided by App.vue as 'resultLanguage'), `src/components/ResultLanguageToggle.vue`. Outputs following it: analysis results (text from `formattedByLocale`, headings, the 31 result components, numbers), copies, Table 1 (table, copies, wizard skeleton), chart texts, reports (preview, download, captured figures). UI chrome stays in the UI language (`AnalysisResultsPanels.vue` `uiT` for provenance and input snapshot)
- Data names (variables, categories) are shown as entered, in every language. No English labels: the user's decision (2026-12-22), people adjust them in the manuscript
- Also: report sections now use the shared SortableList (missed in the earlier replacement). SortableList scrolls its pane while dragging near an edge (spec §28)

## 2026-12-22 — License: PolyForm Noncommercial 1.0.0 from 0.3.0; beta

- User's decision: from the next push, rStats Studio 0.3.0+ is under PolyForm Noncommercial 1.0.0 (`LICENSE`: notices, then the official text). Free for personal use and noncommercial organizations; companies need a commercial license from EMUYN LLC <emuyn.llc@emuyn.net> (the product is managed by EMUYN LLC; the copyright holder stays numero-uno-jpn). Up to 0.2.0: MIT (tag `v0.2.0`). rStats.js and rstats-ui stay MIT. See CLAUDE.md "ライセンス"
- Version 0.3.0 (`package.json`, lockfile, `STUDIO_VERSION`); `"license": "SEE LICENSE IN LICENSE"`
- Beta: a mark next to the app's name in the top bar, and a line in Settings > About (with the license and the commercial contact), the footer and README

## 2026-12-22 — Reordering: one shared component

- User's instruction: every list reorder uses `src/components/SortableList.vue` (drag the ⋮⋮ handle with mouse, pen or finger via Pointer Events; Alt+arrows and Alt+Home/End on the handle; focus stays; moves announced with aria-live). No ↑↓ buttons. Arithmetic `src/services/sortable.js`, words `src/i18n/sortable.js`. Spec §28
- Used by Table 1 (rows, group levels, row levels, wizard orders), the variable's category order, the chart palette swatches (row; keys now Alt+←/→), the Notebook blocks (`moveNotebookBlockTo`, one undo step per move; the HTML-drag functions and `services/notebook.js` `moveNotebookBlock` removed)
- The component only emits `move(from, to)`; the owner moves its items. A custom handle binds the slot's `handleProps`
- E2E helper `dragHandle(page, handle, target, { horizontal, after })` in `e2e/dashboard.spec.js` and `e2e/table-one.spec.js`; a touch drag test uses CDP `Input.dispatchTouchEvent`

## 2026-12-22 — Table 1 with a wizard (built)

Committed on `work/vue3-dashboard-foundation` (b57b572d, b65826f5, 66a27640, and the docs commit); not pushed when written. Spec: `docs/UI_SPECIFICATION.ja.md` §27. Details: `PROGRESS.md` (2026-12-22, Table 1).

- User's decisions (2026-12-22): the table is assembled and drawn by Studio, not rStats.js (not a statistical method, and not a reproduction of R's tableone; an exception to showing `format()` output); every cell, p and SMD from rStats.js; SMD for 3+ groups is the mean of pairwise `tableOneSmd`; in the centre switch as a fourth view "Table 1"; scope as ReactiveStat's Table One without subgrouping; 2×2 default is the N−1 χ² (rStats.js `nMinus1`; Fisher when an expected count is below 1); the wizard describes what the data look like and asks, and chooses the summary from the shape only for the answer "not sure, use the recommendation" (no normality test). Tests advised against (Student's t, equal-variance ANOVA, Mann–Whitney, Yates) can be chosen and then show the reason
- Code: `src/services/table-one.js` (model: groups, rows, tests, SMD, limits), `src/services/table-one-format.js` (cell text, marks, copy formats), `src/components/TableOneBuilder.vue` (view and settings, localStorage `rStatsStudioTableOne` per dataset id), `src/services/table-one-wizard.js` (`describeShape` words only, `choiceFor` the answer, `recommendSummary`, `recommendTest`, `testOptions`, `discouragedReason`), `TestPicker.vue` and `TestChoices.vue` (press a p-value to change its test; same list in the wizard), `src/services/smooth-scroll.js`, `TableOneExportMenu.vue` (six formats, copy or save), `src/services/table-one-image.js` (the table as SVG and PNG), `ColumnResizer.vue` (drag a heading; `columnWidths` in the settings), words `src/i18n/table-one-tests.js`, `src/components/TableOneWizard.vue` with `WizardCard.vue` and `WizardDataFigure.vue` (every card holds the data its question needs: the user's rule), words `src/i18n/table-one.js` and `table-one-wizard.js` (8 languages)
- Design from the user's own ReactiveStat Table One (`C:\Users\numer\dev\EMUYN\ReactiveStat\scripts\TableOne\`); its AI suggestion is not used (data stay in the browser)
- Tests: unit `tests/table-one.test.js` (cells and p against direct rStats.js calls, test choice, SMD, limits, text, words in 8 languages, wizard rules); E2E `e2e/table-one.spec.js` (14); the Data menu keyboard test now expects "Table 1" last
- Not yet: settings are not in the Notebook or the project file; the sample data get a new id on reload, so their settings are not kept

## 2026-12-22 — rstats-ui 0.3.0

- `@numero-uno-jpn/rstats-ui` pinned to 0.3.0 (peer rStats.js `^1.47.0`). No Studio code change: metadata regenerated from rStats.js 1.47.0 (same format; `report` and `translateWarning` added, not shown as they have no binding), rewritten descriptions, `inferColumnScales` now treats 0/1 numeric columns as binary, count or nominal (low certainty), half-width punctuation in Simplified Chinese. Details: `PROGRESS.md` (2026-12-22, rstats-ui 0.3.0)
- Tests: unit 459/459; generated-form and preset E2E 23. Full E2E not run locally

## 2026-12-22 — To do when moving to rStats.js 1.48.0 (moved to 1.49.2 on 2026-12-25; netleague done)

rStats.js answered `docs/rstats-ui/FEEDBACK_1.47.0.ja.md`: all three points go into 1.48.0. Their records (branch `dev/1.48` of rStats.js): `experiments/w148-log.md` ("rStats Studio の 1.47.0 への意見"), `experiments/w148/request-agent-b9.ja.md`, the R check `experiments/w148/studio/01-grubbs-two-sided.txt`.

- **Done ahead (2026-12-22, user's decision: Studio side):** 1.48.0 makes `exponentiate` an error on results that do not support it. Each analysis's format now passes it only to the parts that take it: `formatAnalysisResult` (`src/analyses/registry.js`) gives `options` to the format modules and to the default `result.values`; meta-regression (`meta-regression/format.js`) and the metabias part of publication bias do not pass it; netmeta already gets it (1.47.0 ignores it, 1.48.0 uses it). On the upgrade, check that the meta-analysis E2E still pass and that the network meta-analysis output changes with the box. netleague/netsplit are not formatted by Studio (its own tables)
- **To do on the upgrade (rStats.js note 2026-12-22):** netleague takes `exponentiate` itself in 1.48.0 (its result is a table of text, so `format(netleague(fit), { exponentiate })` is an error). Pass `exponentiate: "always"` / `"never"` from the box to the `netleague` call in `src/analyses/network-meta/run.js` (not in 1.47.0, which may reject it). Today the league table stays on the log scale with the box checked while Studio exponentiates the netsplit table; this makes them agree. 1.48.0 netmeta also takes `sm` (a ratio measure shows the ratio scale under "auto"); Studio does not pass `sm`, so nothing changes
- grubbsTest: the two-sided p becomes min(1, 2 × one-sided) (R's outliers gives 0; an R error). Values change; fix any test that pins them
- cor/cov/covWt accept a data frame and return a named matrix (`rowNames`, `colNames`, `values`) that format() labels. Whether Studio shows a correlation matrix is to be decided then
- After the upgrade, restart a running dev server with `npm run dev -- --force` (its `.vite/deps` keeps the old version)
- **Pairs grid in the Data overview: built (2026-12-22, spec §30) except the named correlation matrix table, which waits for 1.48.0.** The plan as decided
  - Every variable card (`src/components/ColumnOverviewItem.vue`) gets a checkbox, drawn over a corner of the card's button as its sibling (not inside the button); checking does not open the variable inspector and is reachable by keyboard on its own
  - With two or more checked, a grid below the cards (like R's GGally `ggpairs`): numeric × numeric a scatter plot with the correlation and its p (`corTest`); categorical × categorical a cross-table heat map (`table` / `xtabs`) with the chi-squared p (`chisqTest`); numeric × categorical box plots by group with the SMD (`tableOneSmd`) and the p of a Welch t-test (2 levels) or Welch one-way ANOVA (3+); the diagonal the variable's distribution. With numeric variables only, also the correlation matrix from `format()` (a data frame to `cor`, named in 1.48.0). Method (Pearson / Spearman / Kendall) and missing values (pairwise by default) are `cor`'s options
  - SMD with 3+ groups: Studio calls `tableOneSmd` for each pair of levels and shows their mean, as tableone's `average` (user's decision 2026-12-22: an exception to not computing statistics in Studio; no request to rStats.js)
  - Not saved to the Notebook

## 2026-12-21 — rStats.js 1.47.0 (`work/rstats-ui`)

Committed on `work/rstats-ui` (fast-forwarded to `0ab98a5b` first) as `208fdcc7` and fast-forwarded into `work/vue3-dashboard-foundation`; pushed as `f7a90d01` (CI: one chart E2E failed, fixed in the next commit). Details: `PROGRESS.md` (2026-12-21, rStats.js 1.47.0).

- `@numero-uno-jpn/rstats` pinned to 1.47.0 (rstats-ui 0.2.0's peer `^1.46.0` is met; one copy in node_modules); version strings in `src/services/rstats.js`, `src/services/rstats-io.js` and four E2E expectations
- GLM shows only `format(glmSummary(fit))`, which now has the deviances, AIC and iterations (`src/analyses/glm/format.js` removed)
- The meta-analysis "exponentiate" box goes to format() as `exponentiate: "always"` / `"never"`: `formatAnalysisResult` in `src/analyses/registry.js` adds it to every format() of a result that has a boolean `exponentiate`. metareg, metabias and netmeta output does not change with it
- No Studio change needed for timepoints tables, metacum/metainf k < 2, or `forecastFromArima` (Studio passes `forecastArima` fits)
- Not answered in 1.47.0: items 6 (grubbsTest two-sided p) and 7 (cor/cov names, not sent) of `docs/rstats-ui/FEEDBACK_FORMAT_1.46.0.ja.md`; add that netmeta ignores `exponentiate` when writing next
- Tests: unit 459/459; related E2E 18 (GLM, meta-analysis, competing risks, version checks). Full E2E not run locally; not checked by eye in the browser

## 2026-12-21 — Chart builder: settings, group comparison, right-click menu

All committed and pushed (head `43aae1fb` on `work/vue3-dashboard-foundation`). Details: `PROGRESS.md` (2026-12-20 / 12-21), spec `docs/UI_SPECIFICATION.ja.md` §26.

- Code: `src/components/ChartBuilder.vue` (data per chart type, computed with rStats.js), `src/charts/chart-builder.js` (Plot options), `src/charts/chart-options.js` (setting definitions; the panel `ChartOptionsPanel.vue` is drawn from them), `src/components/PlotChart.vue` (drawing, "…" menu, right-click menu, legend placement, export), `src/services/chart-export.js`
- Added: right-click menu on bars/boxes/cells/points (mark or show rows, use the element's condition in the row filter; `src/charts/chart-targets.js`), horizontal bar/box/summary (`src/charts/chart-orientation.js`; axis settings keep the screen's meaning), legend top/bottom/right (also in saved images), point shapes, reference lines, saved image size and PNG resolution, the chart kept in view while the settings scroll (sticky when it fits)
- Group comparison: the column is named "Group comparison" (was "Group by") and sits above the chart; groups in the column's order in every type; density / ECDF / Q–Q compare groups; box plots take an X column (groups side by side within each category)
- Fixed: tooltips were white in the dark theme when the chart is in a `<figure>` (legend or title)
- Conventions found: a chart setting whose key ends in `Scale` is treated as an axis scale (its choices use `SCALE_LABELS`); Plot puts `stroke-dasharray` on the mark's `<g>`; a right-click must not reach Plot's pointerdown (it toggles the sticky tip and clears `value`)
- Tests: unit 457/457; chart-related E2E 43 (`dashboard.spec.js` chart tests, `charts.spec.js`, `variable-inspector.spec.js`, `phase7-responsive-performance.spec.js`). The full E2E suite was not run locally (CI runs it on push)
- Not yet: free-position text annotations; the common chart settings for the figures in analysis results (§26.3); manual check on a real phone (the sticky chart)

## 2026-12-18 — Generated forms from rstats-ui (Phase 5)

- Plan and status: `docs/rstats-ui/PLAN.ja.md`, `DEVELOPMENT_PLAN.md` Phase 5, `PROGRESS.md`
- Code: `src/generated/` (GeneratedForm.vue, GeneratedField.vue, form-state.js, run.js, catalog.js, ui-metadata.js, bindings/). Sections `rs:<function>`
- Bindings: 711 functions; rules for writing them in `docs/rstats-ui/CHATGPT_BRIEF.md`; the work log in `CHATGPT_LOG.md`; review in `REVIEW.md` and its fixes in `REVIEW_FIXES.md`
- Tests: `tests/generated-forms.test.js` (calls every binding; known sample-data mismatches are pinned), `e2e/generated.spec.js`, `e2e/generated-areas.spec.js`
- Feedback to send: `docs/rstats-ui/FEEDBACK_FORMAT_1.46.0.ja.md` (rStats.js format()), `FEEDBACK_RSTATS_UI_0.2.0.ja.md` (rstats-ui metadata)

PR #1: https://github.com/numero-uno-jpn/rStats-Studio/pull/1 (draft, do not merge without explicit authorization)
Public site: https://rstats-studio.emuyn.net/ (moved on 2026-12-26; https://numero-uno-jpn.github.io/rStats-Studio/ now only points there)

## 2026-12-15 — Handover from ChatGPT to Claude Code

Development is now continued by Claude Code; the ChatGPT work stream has ended. Project instructions for Claude Code live in `CLAUDE.md`. The canonical plan is `DEVELOPMENT_PLAN.md` (rewritten 2026-12-15; earlier plans moved to `docs/archive/`). Sections below this one are historical notes from the previous agent; where they conflict, newer entries and `PROGRESS.md` take precedence.

State at handover (base head `b1b810f`):
- CI run 49467640504 (head 52a848b): Node tests, build, Playwright 138/138 and Pages deploy succeeded.
- Local Windows check (Node 26, JST): `npm test` 341/341, `npm run build` OK, `npm run test:e2e` 138/138.

Repository maintenance in this handover commit:
- `package-lock.json` committed; CI uses `npm ci`.
- `src/data/rstats-api-signatures.generated.js` is no longer tracked (always regenerated by predev/pretest/prebuild).
- `test/temporal-display.test.js` no longer depends on the machine time zone (previously failed outside UTC).
- Vite dev server fixed to port 8770 (`strictPort`). Playwright still uses `vite preview` on 4173.
- Playwright output directories added to `.gitignore`.

Open items carried over: manual QA for pointer pane resizing, Notebook drag reorder, touch and screen readers.

### Phase 1 (foundation) — completed 2026-12-15

- rStats.js updated to 1.44.7; `test/` merged into `tests/`.
- `App.vue` split by function: per-analysis modules in `src/analyses/<id>/` (run, format, Form) registered in `registry.js` / `forms.js`; feature composables in `src/composables/` (options, choices, Notebook, dataset editing, import, column summary, project files, examples); the results area in `src/components/AnalysisResultsPanels.vue`; inline UI copy in `src/i18n/app-copy.js`. Behaviour unchanged (npm test 342/342, Playwright 138/138 at each step).
- Read `docs/ARCHITECTURE.md` for the structure and `docs/ADDING_AN_ANALYSIS.md` before adding an analysis. Details and the step log are in the latest `PROGRESS.md` entry.
- Next: Phase 2 (usability) in `DEVELOPMENT_PLAN.md`; confirm screen changes with the user via screenshots.

### Phase 2 (usability, data definitions) — in progress 2026-12-16 (local commits, not pushed)

- Data definitions layer: one source dataset plus definitions (missing codes/range, level order, excluded columns, one R-style row filter) applied by `buildAnalysisDataset` before every analysis. See `docs/ARCHITECTURE.md` (データの定義).
- Unified undo/redo timeline (`useUndoHistory`), toasts and in-app dialog (`useNotifications`; no alert/confirm), Tailwind CSS 4.3.5 foundation with four themes (`src/styles/app.css`, `theme.css`). `main.css` now uses the theme variables and the theme selector is enabled in Settings (Observable Plot colours in a few result components are still fixed).
- Survival/Cox event value picker; the long-term fix (an event-value option in rStats.js) was handed to the rStats.js agent by the user.
- Screen redesign (plan steps 1–6) done: categorised analysis picker (`AnalysisPicker.vue`), Notebook rail (`NotebookRail.vue`), theme colours in `main.css` with a theme setting, input errors via `analyses/require-variables.js` and rStats.js errors marked by `services/rstats-areas.js`. Remaining Phase 2 items are listed under Phase 2 in `DEVELOPMENT_PLAN.md`.
- 2026-12-16 later: one workspace (Data menu in the worksheet pane; no Data/Analysis tabs), API Lab is a link to the rStats.js demo (in-app workbench removed), Notebook details moved to the centre, independent pane scrolling, toasts, worksheet search, toggletips, report preview, versions in Settings > About. Decided 2026-12-17: `docs/NOTEBOOK_DATA_CHANGES.ja.md` §8 (not implemented yet). The data exchange format (7) was dropped.
- 2026-12-16 (H): rStats.js sample datasets are fetched only when chosen (Data menu > Open sample data…, `services/sample-datasets.js`), and every analysis has "Load example" presets (`data/analysis-presets.js`, `composables/useAnalysisPresets.js`; replaces `useExampleLoaders.js` and the per-form example buttons). See `docs/ARCHITECTURE.md` (サンプルデータと例).
- 2026-12-17 implemented: saving and resuming (browser saves in IndexedDB, opt-in autosave per work, "Work" menu and "Resume" in the Notebook pane, project export/import moved there, unsaved-changes warning, migration of the old localStorage save). See `docs/ARCHITECTURE.md` (保存と再開).
- 2026-12-17: every chart uses the shared `components/PlotChart.vue` (theme colours, save/copy/enlarge/table menu); reports store the figures as drawn. See `docs/ARCHITECTURE.md` (図).
- Details and the next steps: latest `PROGRESS.md` entry.

## Product direction
The goal is a multilingual browser-based statistical workbench and, importantly, a showcase for the full rStats.js capabilities. Prefer direct use of rStats.js public APIs, locale objects, formatted output, and plot-data functions. Avoid rebuilding library functionality in Studio unless there is a clear UX reason. Statistical correctness and transparent implementation status take precedence over the number of visible methods.

## Current stack
Vue 3.5.47, Vite 8.4.2, Jspreadsheet CE 5.0.4, jSuites 5.12.0, rStats.js 1.44.0, Observable Plot 0.6.19 (ISC). Eight locales: en, ja, zh, ko, es, de, pt-BR, fr. Static Pages deployment; data remains browser-local. Jspreadsheet Pro APIs are out of scope.

## Current implementation
- rStats.js /io readers wired for CSV/CSV2, TSV/TSV2, TXT, XLSX, SAS7BDAT, XPT, SAV, ZSAV, POR, DTA. Excel sheet selection; metadata preservation needs real format fixtures.
- Hierarchical method catalogue and intent/synonym search; currently seven executable analyses only. Expand from verified rStats.js API inventory.
- Worksheet summaries for numeric and categorical variables. Jspreadsheet selection range is captured and row-range summaries are implemented, but need browser interaction tests and sort/filter index verification.
- Observable Plot exploratory chart builder: histogram, bar/count, box, scatter, line.
- Regression uses rStats.js /plot lmDiagnosticsData and displays four diagnostic panels via Observable Plot.
- Primary result display uses rStats.js format() output directly. The wrapper builds output for all eight rStats.js locale objects; UI language selects the corresponding native formatter text. Preserve wording, headings, terminology, tables and spacing. Do not parse or re-render formatted output.
- The original result object remains available for JSON export and calculations. Do not derive values from the formatted text.
- `toBlocks()` fills in for analyses without tables of their own (`src/analyses/auto-tables/`, Spec §75, decided 2026-12-27; an earlier prototype had been removed). It does not replace the dedicated tables of §34.

## Latest work
- Native formatter integration: `2db961fb2b58251d7e8d57d77355f45951ec3ecc`
- Formatter browser test: `1daa64ab05ad9324613f7b5ef3b6419e370f3dac`
- Removed ResultBlocks: `9acf61a84936c2122303e48f206717401b2701c0`
- Capability matrix update: `3a0c7b80bb49203d62664d2342486072a666de1f`
- Plan: `09c00a39309152f7d2e80ae09b61137d2b8c5806`
- Progress: `f62909c8f5f04c0be7a01dc9afa8ddbd3950feeb`

## Validation
Latest Pages workflow on the work branch: run `48884993166` (pending at handoff update). Earlier native-output run `48884753388` passed npm tests and Vite build but was cancelled during Playwright browser installation when a newer push superseded it. Another PR run was similarly cancelled. Recheck latest Actions before claiming the browser test passed.

## Next autonomous work
1. Confirm latest Actions run, including Playwright tests and Pages deployment.
2. Expand the method catalogue from the pinned rStats.js README/API and ROADMAP: distributions, descriptive/statistical summaries, hypothesis tests, contingency tables, multiple comparisons, ANOVA, effect sizes/power, GLM, mixed models, survival, meta-analysis, multivariate, time series, causal inference, control charts, plot data. Label each accurately as integrated or available in engine but not yet wired into a Studio workflow.
3. Integrate more rStats.js functions directly: descriptive distributions, robust/paired/multiple-comparison tests, GLM, repeated/mixed models, survival, meta-analysis, multivariate, time series, power/sample size. Use the native formatter and native locale objects for results.
4. Showcase rStats.js /plot data functions beyond lm diagnostics: distribution/QQ, survival, forest, time series, Bland–Altman, control charts, as supported by pinned release.
5. Add real import fixtures for XLSX, SAS, SPSS, Stata and delimited edge cases; verify labels, formats, value labels, tagged/user missing values, row names, dates, encoding, sheet selection, warnings.
6. Add browser tests for worksheet editing, range selection, sorting/filtering, import formats, and locale switching.
7. Update DEVELOPMENT_PLAN.md, PROGRESS.md, HANDOFF.md after each meaningful unit.

## Constraints
- Work only on `work/vue3-dashboard-foundation`; never modify or push to `main`.
- Do not merge PR #1 without explicit authorization.
- Keep data in-browser; no telemetry or application-server uploads.
- Keep dependencies exact-pinned and preserve CE licensing.
- Showcase rStats.js itself; do not duplicate its formatting, statistical methods, or plot-data calculations in application code.
## Full API workbench — 2026-12-12

- Plan extension committed in DEVELOPMENT_PLAN.md: 31b22cb4c36a77b607bd1181b5a78581468525f6.
- API inventory generated from rStats.js 1.44.0 declaration entry points: 17 areas, 927 declared runtime export names across areas, 923 unique names before filtering.
- New files: src/data/rstats-api-catalogue.js, docs/RSTATS_API_INVENTORY.md, src/services/rstats-areas.js, src/services/formula.js, src/components/ApiWorkbench.vue, and test/rstats-api-catalogue.test.js.
- src/services/rstats.js now uses lazy package subpath imports rather than mixing the monolithic CDN bundle with a separate tests bundle. Existing workflows retain api.core, api.tests, formatResult, and plot loading.
- The new API Lab page provides method search, GUI argument rows, JSON options, file bytes, dataset/data-frame and previous-result bindings, plus a restricted nested-call Formula mode. It deliberately does not use eval/new Function.
- The inventory/runtime parity test and formula parser tests were added. Push run 48890765085 and PR run 48890772833 were still in progress at the time of this handoff.
- Known limitations: option controls are currently generic/lossless JSON rather than method-specific forms; callbacks and some opaque model objects need dedicated bindings; catalogue visibility is not a claim that every method has a validated workflow.

Next:
1. Read the GitHub Actions result for the latest commit and fix any build/test failures.
2. Verify the API catalogue/runtime parity test against every subpath.
3. Add per-function argument metadata and guided schemas, starting with high-value methods (distributions, tests, regression, survival, meta-analysis, time series, multivariate).
4. Add formula parity tests and preserve fitted-model object identity for chained calls.
5. Continue with representative binary import fixtures, plot-data showcases, and method-specific statistical validation.


## Continuation checkpoint — 2026-12-12

- Current branch: `work/vue3-dashboard-foundation`; PR #1 remains draft and must not be merged without explicit authorization. Do not modify/push main.
- Latest known API Workbench base: `be572da571d67a546591e6d690de3c60b0425236`.
- CI for that base failed in `test/rstats-api-catalogue.test.js`: 29/30 passed; ambient-global rejection assertion failed. Parser hardening was committed as `894b5f7315f7bd7f75ecf1de51345ed25603a31b`, rejecting ambient globals/constructors at identifier parsing. CI for this fix is pending and must be checked first.
- Current argument presets and option schemas are sparse curated metadata; generic GUI argument rows, nested JSON options, and Formula mode remain the universal fallback. Continue expanding schema coverage from verified declarations/JSDoc and preserve omission-vs-explicit-default semantics.
- The API inventory contains 17 package entry points and 923 unique declared names before runtime filtering. Catalogue presence is not a claim of guided or validated workflows.
- Next: verify new CI; then add guided schemas for high-value distributions, descriptive functions, hypothesis tests, regression/GLM, survival, meta-analysis, time series and multivariate methods. Add schema completeness/validity tests; keep full JSON options and Formula mode as escape hatches.
- Keep progress and handoff updated after each meaningful work unit. No merge, no main-branch writes.
## API Workbench follow-up — 2026-12-12

Current branch: work/vue3-dashboard-foundation
Current PR: #1 (draft; do not merge without explicit authorization)
Current head: c8ad8f396d85ae2ffefa893921d98a4944e3401f

The API Lab now includes:
- 17 entry points and a declaration/runtime parity test for the pinned rStats.js 1.44.0 package.
- Lazy subpath imports replacing the mixed CDN/core/tests bundle path.
- Guided positional inputs, method presets, typed generic options, curated option controls, and advanced JSON.
- Formula parser with nested API calls, qualified duplicate exports, data/data-frame and column bindings, previous result, file inputs in GUI, arithmetic, array indexing, and allowlisted callback expressions.
- GUI/Formula synchronization and browser smoke tests.
- docs/FORMULA_LANGUAGE.md and docs/RSTATS_API_INVENTORY.md.

Latest CI observation: run 48895114783 failed one Node test. The test expected a scalar callback to map an array in one call; the test now calls it separately for each scalar observation. The other API-workbench tests passed. The production build and browser tests were skipped because npm test failed. The corrected head c8ad8f396d85ae2ffefa893921d98a4944e3401f still needs a fresh CI run.

Next:
1. Verify npm test, Vite build, and the three new Playwright tests on the current head.
2. Fix any failures before adding more functionality.
3. Continue expanding method-specific option/argument schemas and data-type-aware controls.
4. Add dedicated result views for fitted models, diagnostics, survival curves, multivariate and time-series results.
5. Build import/export, project persistence, and statistical validation coverage until the plan's full completion criteria are met.
## Declaration-driven API GUI — latest follow-up

Latest branch head: 71125209270c6c23c19d54373398336be93b7134

New work after the earlier API Workbench checkpoint:
- `scripts/generate-rstats-api-metadata.mjs` reads the installed pinned rStats.js 1.44.0 declaration files and writes `src/data/rstats-api-signatures.generated.js`.
- `predev`, `pretest`, and `prebuild` run the generator.
- `src/data/rstats-api-signatures.js` exposes signatures, generic required-argument presets, and option-interface fields.
- The API Workbench displays signatures/overloads and merges generated option fields with curated controls.
- API Workbench is lazy-loaded to keep declaration metadata out of the initial app bundle.
- Added tests for generated signatures and option metadata.

Important next verification:
1. Run `npm test` (the `pretest` generator must complete and emit the 17-area metadata file).
2. Inspect generator counts and confirm mean, tTest, integrate signatures plus tTest option fields are extracted.
3. Run `npm run build`.
4. Run `npm run test:e2e` and fix any failures.
5. Review generated signatures for functions with const-callable declarations, inherited option interfaces, overloads, and inline option types.

No fresh CI result is currently attached to head 71125209270c6c23c19d54373398336be93b7134. Do not claim the generated metadata pipeline or latest browser tests have passed until they are run.


## Autonomous continuation checkpoint — 2026-12-12

Current branch: `work/vue3-dashboard-foundation`
Latest implementation head before this documentation checkpoint: `808f03f37ed1732092d6c6ff2cb29bafa87af1b4`
PR #1 remains draft; do not merge without explicit authorization. Do not modify or push `main`.

### Verified implementation and CI
- Declaration metadata generator for pinned rStats.js 1.44.0 now successfully extracts **17 areas, 927 exported names, 1,040 overload signatures, and 2,823 option fields**. The previous `parseField` regular-expression escaping bug was fixed.
- API Workbench uses declaration-generated argument/option schemas and now labels those methods as Guided. Curated controls still take precedence; generic typed options and raw JSON remain lossless fallbacks.
- Worksheet programmatic row insertion explicitly synchronizes the canonical dataset after Jspreadsheet's method returns.
- Playwright selectors now target the primary formatted result and regression navigation searches the catalogue before selecting the analysis.
- Latest validated implementation head `808f03f37ed1732092d6c6ff2cb29bafa87af1b4`: npm tests passed, production build passed, **13/13 browser tests passed**, Pages artifact upload and preview deployment passed. Runs: push `48899523641`, PR `48899529212`.
- Earlier push run `48899088121` had a flaky row-count assertion; the programmatic insertion synchronization was added afterward and the latest head passed the full suite.

### Next work — continue autonomously
1. Audit generated parameter kinds and option fields across the 17 areas; verify that generated fields preserve optionality, literal unions, defaults, nested types, and inherited interfaces.
2. Improve data-type-aware GUI renderers for vectors, matrices, data frames, formulas, callbacks, file inputs, and opaque fitted-model bindings. Never remove the generic typed options editor or raw JSON escape hatch.
3. Add GUI/Formula parity tests for equivalent calls and preserve fitted-model object identity through chained analyses.
4. Add specialist result views and statistical validation for survival, multivariate, time-series, meta-analysis, and regression workflows.
5. Expand import/export, project persistence, metadata, and missing-value tests.
6. Update `PROGRESS.md` and this handoff after each meaningful work unit; rerun CI after each coherent change.

Do not treat catalogue presence or generated metadata counts as proof that every method is fully integrated or statistically validated.


## Optional-argument implementation checkpoint — 2026-12-12

Latest validated implementation head: `f2832b62a701776a743df427c48181da56fe6069`.

- Generated argument schemas merge parameters by position across every overload, using optionality from any overload. Curated presets overlay the generated positional list rather than hiding later arguments.
- Optional GUI arguments have per-argument enable checkboxes in all eight locales. Disabled optional slots resolve to JavaScript `undefined`, preserving default-parameter behavior and positional alignment; they are not passed as `null`.
- Formula mode supports the safe `undefined` literal and round-trips omitted optional slots.
- The overloaded `quantile` API is covered by a browser test that switches GUI → Formula → GUI while preserving omitted optional `probs`.
- Generated metadata test asserts optional positional parameters exist; 14/14 Playwright tests passed, as did Node tests, production build, Pages artifact upload, and preview deployment. Push run `48900956383`; PR run `48900959831`.
- Zero-valued generated argument defaults now remain visible instead of being collapsed to empty strings.

### Next tasks
1. Add first-class rest-parameter handling, including safe Formula spread serialization and round-trip behavior. Until then, users can manually add positional rows with the universal Add argument control.
2. Improve generated parameter-kind inference and dedicated vector/matrix/data-frame/callback/file renderers; keep JSON available as a lossless fallback.
3. Add parity tests for optional arguments, rest arguments, and multiple overloads.
4. Continue specialist result renderers and statistical validation, then import/export and persistence coverage.

Do not claim every rStats.js argument or function is fully covered yet; the rest-parameter and specialized input workflows remain open.


## Rest parameters and typed GUI controls — 2026-12-12

Latest validated implementation head: `15fc0f996b88c7a80cd6019bc0afc27068622dfa`.

- Rest parameters are represented by a repeated-argument JSON array row. GUI execution spreads array elements into positional arguments. Formula serialization emits those elements as positional arguments; Formula-to-GUI gathers trailing nodes back into the rest row and preserves expression arrays.
- Generated argument-kind inference now distinguishes numeric, boolean, string, literal-union enum, vector, matrix, data frame, dataset sample/column, formula, callback, file, and generic JSON types.
- GUI controls now include number inputs, boolean selects, string inputs, enum selects, vector and matrix JSON editors, plus expression and generic JSON fallbacks. Formula-to-GUI restores the inferred typed controls.
- Enum defaults are raw UI values, not quoted JSON text. Numeric values are validated as finite numbers and empty numeric fields are rejected.
- Integration, optimize, and uniroot bounds use numeric GUI controls.
- Latest CI on head `15fc0f996b88c7a80cd6019bc0afc27068622dfa`: Node tests, production build, 15/15 browser tests, Pages artifact and preview deployment passed. Push run `48902409295`; PR run `48902420671`.

### Next tasks
1. Audit generated metadata by parameter kind and option-field kind across all 17 entry points; report counts and representative signatures.
2. Verify rest handling against a real exported rest-parameter method if one exists in the pinned declarations.
3. Add browser coverage for enum/vector/matrix controls and Formula round-trips.
4. Improve nested option editors and preserve defaults/optional semantics across overloads.
5. Continue specialist result views, statistical validation, and complete import/export/persistence work.

The generated kind is a UI hint, not a replacement for the rStats.js type contract. All calculations and authoritative validation remain in rStats.js.


## Full API declaration coverage checkpoint — 2026-12-12

Latest validated implementation head: `432785eeb20c8468203163b5ac10236f4a001d80`.

- 927/927 export occurrences across 17 entry points have extracted callable signatures; 923 unique function names and 1,040 overload signatures.
- Declaration audit counts 2,507 positional parameter occurrences and 2,823 option-field occurrences. Parameter-kind counts: JSON 1,124; column/sample 544; number 502; data frame 85; vector 66; formula 49; string 37; boolean 32; enum 20; expression 20; file 13; rest 15.
- 746 optional parameter occurrences (144 positional) and 15 rest occurrences across 13 functions.
- Rest-parameter arrays are exposed as repeated positional arguments. The `linalg.cbind` browser test proves GUI → Formula → GUI round-trip and executes the function. The filter was corrected so `regression.clmAnova` rest arrays are not lost merely because their element union contains an Options type.
- Every callable runtime export is now required to have generated signature metadata by test.
- Inventory audit is recorded in `docs/RSTATS_API_INVENTORY.md`.
- Latest head passed Node tests, production build, 16/16 Playwright tests, Pages artifact upload and preview deployment. Push run `48903836845`; PR run `48903841018`.

### Next work
1. Deduplicate option-field schemas per method across overloads; compare the 2,823 raw field occurrences with unique method/key counts.
2. Inspect the 284 generic/nested option fields and implement nested-object/discriminated-union editors without removing raw JSON.
3. Audit the 1,124 generic JSON positional parameters; improve type inference for unions, matrices, and typed arrays.
4. Add browser tests for enum/vector/matrix controls and additional rest APIs (`rbind`, `completeCases`, `anova`).
5. Continue specialist result renderers, statistical validation, and project import/export.

The inventory counts are overload occurrences, not unique semantic parameters. Do not equate signature extraction or a Guided badge with complete method correctness.


## Overload-aware option schema checkpoint — 2026-12-12

Latest validated implementation head: `14ee871ed438a4c4cefe5392310387ad030a099d`.

- Generated option schemas merge overloads by key, union literal choices, retain optionality and source types, and use JSON when overloads disagree on field kind.
- Raw option field occurrences: 2,823. Unique method/key fields: **2,373**. Repeated overload occurrences: 450. Conflicting kind keys: 2 (`tests.lm.weights`, `tests.survfit.id`), both safely rendered as JSON.
- Positional argument inventory excludes options/control objects: 1,846 occurrences, including 484 generic JSON and 15 rest parameters. Full parameter occurrences including options slots: 2,507.
- Inventory counts and rest examples are documented in `docs/RSTATS_API_INVENTORY.md`.
- Latest head passed Node tests, production build, 16/16 Playwright tests, Pages artifact upload, and preview deployment. Push run `48904802187`; PR run `48904812485`.

### Next tasks
1. Inspect `tests.lm.weights` and `tests.survfit.id` overload type conflicts; decide whether a more precise union control is safe or JSON is the right fallback.
2. Inspect representative nested JSON option fields among the 284 occurrences; add nested editors only where schemas are reliable, preserving raw JSON.
3. Add browser coverage for enum/vector/matrix inputs and additional rest methods.
4. Continue statistical result renderers and validation, then project import/export/persistence.

Do not claim all option types are specialized controls: 284 option-field occurrences are still generic JSON/nested objects, and 484 positional arguments remain generic JSON.


## Recursive option editor checkpoint — 2026-12-12

Latest implementation commits:
- `c73f538416b7bc0d406cd749e66c38fbb7c7f99d`: added `src/components/ApiOptionFields.vue`, a recursive declaration-driven option field editor.
- `e43385d496e5d239db16913195d83923798f0574`: integrated the recursive editor into `ApiWorkbench.vue`; arbitrary nested key paths flow through the existing typed option serializer.

The API Workbench now recursively renders nested object option schemas rather than stopping after one child level. It shows declaration source types, retains typed primitive controls, and leaves the raw JSON editor and generic key/value builder available. The two declaration-kind conflicts (`tests.lm.weights`, `tests.survfit.id`) remain JSON fallbacks because the overloads genuinely disagree; do not guess a narrower type.

**Verification is pending for this checkpoint.** The next action is to inspect CI on the current branch head, fix any failures, then add a Playwright interaction test for a declaration-derived nested option. Do not merge PR #1 or write to main.


## CI recovery checkpoint — 2026-12-12

Latest known commit: `9d9b82f095e19beaad2647af95606042f1b90043` (fix nested option CSS/test selector compatibility). Branch remains `work/vue3-dashboard-foundation`; main untouched; PR #1 remains draft and unmerged.

Previous run `48908165606` failed only at browser test `e2e/api-workbench.spec.js:79`: expected nested child selector `.api-option-child[data-option-key="maxiter"]`, while the recursive component exposed only `.api-option-field`. Node tests, Vite build, and 16 other browser tests passed. Fix: nested instances of `ApiOptionFields.vue` now add the compatibility class `.api-option-child` while retaining `.api-option-field`.

**Immediate resume procedure**
1. Fetch latest branch HEAD and check push workflow for commit `9d9b82f...`.
2. If CI is pending, do not assume success. Fetch jobs/logs after completion.
3. Confirm nested option test passes and deployment completes. If it fails, use the exact failing locator/log to make a minimal fix.
4. Update `PROGRESS.md` and this file before moving on.
5. Continue high-value API workflows and import fixtures only after this checkpoint is green.

Avoid losing work at token/session boundaries: each completed unit must be committed on this branch, and both progress files must record exact commit SHA, CI status/run ID, failure details, and one concrete next action. Do not modify main or merge PR #1.


## Session-resilient handoff — recursive options verified (2026-12-12)

### Exact repository state
- Repository: `numero-uno-jpn/rStats-Studio`
- Branch: `work/vue3-dashboard-foundation`
- Latest feature commit: `07eaf4b2c4c5944cc1d356a9d34c4b1adca36d61` — immediate nested scalar option propagation.
- Latest progress-record commit: `71026d9e1568a82807edefcd9ca1fbbe083ee3a7` — records the CI-verified milestone.
- Latest feature path: `src/components/ApiOptionFields.vue`; recursive child fields emit their full key path, and number/string controls now emit on `input`.
- PR #1 remains draft and unmerged. Do not modify or push `main`.

### Verification facts
- Run `48908483333` failed at `e2e/api-workbench.spec.js:90`: nested `control.maxiter` was visible but filling it left raw options JSON at `{}`. Node tests and build passed; 16/17 browser tests passed.
- Root cause addressed in `07eaf4b2`: scalar text/number controls now call the update handler on `input`, so the nested key path is serialized without waiting for a blur/change event.
- Run `48908677251` completed successfully. Build job `150418109665`: npm install, audit (0 vulnerabilities), Node tests, Vite build, and **17/17 Playwright tests** all passed; Pages artifact uploaded. Deploy job `150418435899` succeeded.
- The recursive nested-option interaction is now browser-verified. This does not imply every option or every rStats.js method is fully guided/validated.

### Immediate next action
1. Fetch the current branch head before writing. The progress-record commit is `71026d9e1568a82807edefcd9ca1fbbe083ee3a7`; verify no newer commit exists.
2. Audit generated option/argument kinds across all 17 rStats.js 1.44.0 entry points. Focus on nested JSON, arrays/unions, optionality, and literal enum/default semantics; retain JSON fallback for ambiguous overloads.
3. Add deterministic tests for representative nested option types and GUI ↔ Formula parity before expanding controls.
4. Continue specialist result/plot workflows and binary import fixtures from `PROGRESS.md` and `DEVELOPMENT_PLAN.md`.
5. After each meaningful milestone, update both `PROGRESS.md` and `HANDOFF.md` with exact commit/run IDs, outcomes, and one next action. Wait for CI before another push when practical to avoid cancelling deployment runs.

### Resume safety
- Start by checking branch HEAD and the latest push workflow; do not assume the previous deployment is still the latest if new commits exist.
- Use only the working branch. No merge, no main-branch writes, and no claims of complete API coverage based solely on generated metadata.


## GUI / Formula parity follow-up — 2026-12-12

### Exact state
- Repository: `numero-uno-jpn/rStats-Studio`
- Branch: `work/vue3-dashboard-foundation`
- Latest feature/test commit: `4508c295b40d1f39b6482f02f045befb42bb515d`.
- Changed files: `e2e/api-workbench.spec.js` and `docs/RSTATS_API_INVENTORY.md`.
- Previous implementation commit: `07eaf4b2c4c5944cc1d356a9d34c4b1adca36d61`.
- PR #1 remains draft and unmerged; do not modify `main`.

### Verified results
- The nested-option browser test now verifies the complete path: edit `nls.control.maxiter` in GUI, see the raw options JSON update, switch to Formula and verify the nested options literal, then switch back and verify the GUI value remains 200.
- Inventory correction: 2,823 raw option-field occurrences are split into number 1,397; boolean 524; string 332; select 284; generic JSON 277; nested object 9. These counts sum exactly to 2,823.
- Run `48909086473` succeeded end-to-end: Node tests, production build, **17/17 Playwright tests**, Pages artifact, and deployment. Build job `150419519305`; deploy job `150419895488`.
- This verifies the tested nested options workflow and GUI ↔ Formula serialization, not complete semantic coverage for every API method.

### Next action
1. Audit the remaining generic JSON option fields and positional arguments in the generated metadata. Focus on inline object types, arrays of option objects, unions/discriminated unions, and typed arrays.
2. Promote a field to a structured control only when its declaration semantics are unambiguous; keep JSON for ambiguous overloads and retain the raw options editor.
3. Add schema tests for the selected cases and browser tests for any new structured controls.
4. Continue specialist result/plot workflows and binary import fixtures. Update `PROGRESS.md` and `HANDOFF.md` after each meaningful unit.

Resume by fetching the branch ref before writing; use only `work/vue3-dashboard-foundation`. No main-branch writes and no PR merge.


## Latest verified metadata state — 2026-12-12

### Exact repository state
- Repository: `numero-uno-jpn/rStats-Studio`
- Branch: `work/vue3-dashboard-foundation`
- Latest implementation/test commit: `125007969bf9a27da416e11da16ff15c1f7a1fd8`.
- Previous implementation/parser commits: `48618df3c1eed3010119795610222926adbffa90`, `bf22063ddf6122bb9225c1fcdf4977ae35eaa244`, `892543abd81790dd3c33a0e128e567a3eecce08a`, `6d754e362e3181f474ea316d972d87046edfc424`.
- PR #1 remains unmerged. Do not modify `main`.

### Corrected declaration metadata
- Pinned package: `@numero-uno-jpn/rstats@1.44.0`; 17 areas; 927 callable exported names; 1,040 overload signatures.
- Raw option-field occurrences: **2,932**; unique method/key fields: **2,541**; repeated overload occurrences: **391**.
- Option kinds per overload: number 851; boolean 582; JSON 1,161; select 217; string 110; nested object 11.
- Exactly 11 nested-object fields are exposed recursively: `tests.coxph.control`, `tests.survreg.control`, `tests.rma.control`, `numerics.optim.control`, `numerics.nlminb.control`, `numerics.constrOptim.control`, `regression.nls.control`, `regression.tobit.control`, `regression.mle.control`, `timeseries.structTS.optimControl`, and `smoothing.smoothSpline.controlSpar`.
- The sole overload kind conflict is `tests.survfit.confType` (JSON vs select), and it remains JSON.
- `glm.contrasts` and `glm.levels` are indexed Record values, not nested `ModelMatrixOptions` objects. `OptimControl.parscale` and `ndeps` accept scalar or vector values and remain JSON. `SmoothSplineControl` exposes exactly `low`, `high`, `tol`, `eps`, and `maxit`.
- The old 2,823 / 2,373 / 450 inventory figures were superseded after the parser was corrected to ignore comments and preserve complex type shapes. The current inventory and tests contain the corrected counts.

### Verification
- Run `48910489385` succeeded: npm install/audit, Node tests, Vite build, **17/17 Playwright tests**, Pages artifact upload, and GitHub Pages deployment. Build job `150424277159`; deploy job `150424723842`.
- Failed intermediate runs `48909957711`, `48910021321`, and `48910381010` were test-driven corrections: first the new type assertions exposed indexed-access handling; then the parser's corrected output required updating the unique-field and overload-conflict expectations. Final run above is green.

### Immediate next action
1. Audit the 1,161 generic JSON option-field occurrences by source type: records/maps, arrays/tuples, unions, indexed access, inline objects, and named/opaque types.
2. Promote only semantically safe shapes to structured controls. Do not flatten a Record into a fixed schema, a scalar/vector union into a scalar, or overload-conflicting values into a lossy control.
3. Keep the raw JSON editor and advanced key/value builder available; add round-trip tests for any new editor.
4. Continue specialist result/plot workflows and binary import fixtures. Record each milestone in both progress and handoff files.

Resume by checking branch HEAD and latest workflow. Work only on `work/vue3-dashboard-foundation`; no main-branch writes and no PR merge.


## Inline object option milestone — 2026-12-12

### Exact state
- Repository: `numero-uno-jpn/rStats-Studio`
- Branch: `work/vue3-dashboard-foundation`
- Latest feature/test commit: `97e7fc334c6a8606e60738d12384888b4461b1ff`.
- Parser now handles named nested interfaces and inline object literals. It skips comments while balancing braces and does not flatten indexed access, records, arrays, or scalar/vector unions.
- PR #1 remains unmerged; do not modify `main`.

### Verified nested object fields
There are **18** nested option fields: `tests.coxph.control`, `tests.clogit.control`, `tests.factanal.control`, `tests.survreg.control`, `tests.rma.control`, `tests.rmaMv.control`, `numerics.optim.control`, `numerics.nlminb.control`, `numerics.constrOptim.control`, `mixed.glmer.start`, `mixed.simulateLmer.newparams`, `mixed.simulateGlmer.newparams`, `mixed.coxme.control`, `regression.nls.control`, `regression.tobit.control`, `regression.mle.control`, `timeseries.structTS.optimControl`, and `smoothing.smoothSpline.controlSpar`.

- Seven are inline object literals. Browser tests cover `clogit` scalar fields, `coxme`'s sole `iterMax` field, and `factanal`'s scalar plus JSON-array child.
- Node schema tests also verify `rmaMv`, `glmer.start`, `simulateLmer.newparams`, and `simulateGlmer.newparams`.
- Arrays remain JSON where a dedicated list editor could not preserve all shapes; scalar/vector unions `OptimControl.parscale` and `ndeps` remain JSON.

### Current option metadata counts
- Raw option-field occurrences: 2,932; unique method/key fields: 2,541; repeated overload occurrences: 391; kind conflicts: 1 (`tests.survfit.confType`, JSON fallback).
- Kinds per overload: number 851; boolean 582; JSON 1,154; select 217; string 110; nested object 18.
- JSON shapes: array/tuple 305; union 545; named/opaque 218; record/map 82; indexed access 4.

### Verification
- Run `48912057604` succeeded end-to-end. Node tests and Vite build passed; **20/20 Playwright tests** passed; Pages artifact uploaded and deployment succeeded. Build job `150429675125`; deploy job `150429979098`.
- A prior combined E2E test timed out because the `coxme` search matched `coxmePredict` and `coxmeAnova` too; it was split into independent tests and changed to select the exact `coxme Guided` button. The final suite is green.

### Immediate next action
1. Resolve named/opaque aliases and union members only when the declaration is a closed string-literal union; expose them as selects when safe.
2. Preserve JSON for open string intersections, object unions (e.g. `GlmLink`), nullable unions, scalar/vector unions, records, and indexed-access values.
3. Then review primitive array/list editing, keeping multidimensional matrices and heterogeneous tuples lossless.
4. Continue specialist result/plot workflows and real-file import fixtures. Keep `PROGRESS.md` and `HANDOFF.md` current after each milestone.

Resume from current branch HEAD; only work on `work/vue3-dashboard-foundation`. No main writes, no PR merge.

## Primitive option-array controls — 2026-12-12

### Current state
- Repository: `numero-uno-jpn/rStats-Studio`
- Working branch: `work/vue3-dashboard-foundation`
- PR #1 remains draft and unmerged. Do not modify `main`; do not merge without explicit authorization.
- Added safe typed list editing for homogeneous primitive option arrays. Declaration generator recognizes `number[]`, `readonly number[]`, `Array<number|string|boolean>`, and `ReadonlyArray<number|string|boolean>`.
- The generated option-schema merger preserves an `itemKind` only when overload variants agree; otherwise the editor remains JSON.
- Recursive option component supports adding, removing, and editing numeric/string/boolean list elements and emits the updated nested array.
- Unit fixture: `tests.factanal.control.start` is expected to become a numeric array editor. Browser test verifies list editing and GUI ↔ Formula parity.
- Safety boundary: tuples, multidimensional/nested arrays, object arrays, records/maps, nullable/mixed unions, scalar/vector unions, and ambiguous overloads remain JSON. Raw JSON is still available for all methods.

### Commits in this work unit
- Generator: `e6a4a5bfda7d150ea8a6ea7657138e947e14cb03`
- Overload merge: `d6228e3abf2c04ee1d81a779429a32f7223d157d`
- Recursive UI: `6e1fc3e8617411c010c6dbad059ecffb13dd5282`
- Schema test: `e5d5a3a390b54f3b599b307fdc3cf1e3dc5f9650`
- Browser test and assertion corrections: `c652858364ae8bba1c9fcf55c9c54745483b30c3`, `2390fd1c5b0167e4ac43b9599de21e19ccadacb7`, `ead0f5e8623a552b741f7c89859acde04952a3ad`
- Inventory/progress documentation: `d2311180c716ae68c85b0db73e04b4ddff7bb54d`, `221021ceca779e3358ab3764934af2533e5cdb40`

### Verification status
- CI has not yet been checked for the final documentation head. Do not claim tests or Pages deployment passed until the latest push run is inspected.
- Check latest branch-head Actions first; then inspect build/test/deploy jobs and logs. If green, append exact run and job IDs to this file and `PROGRESS.md`.

### Next autonomous work
1. Verify this change set end-to-end.
2. Continue type audit of remaining JSON option fields; only add a structured editor when the declaration is unambiguous and lossless.
3. Then prioritize specialist rStats.js result/plot showcases and real XLSX/SAS/SPSS/Stata import fixtures.

### Overload fallback audit correction — 2026-12-12

The first CI run for the primitive-array feature, `48915749837`, failed one Node assertion because the new primitive-array type correctly exposed three raw declaration conflicts that were previously hidden as generic JSON: `tests.coxph.weights`, `tests.survfit.weights`, and `tests.survreg.weights` (array vs opaque `Sample`). The merged GUI already falls back to JSON for these keys. The test now asserts these exact three conflicts and verifies the merged JSON fallback. Updated counts are number 851, boolean 582, string 110, select 401, primitive array 218, JSON 752, nested object 18. Corrective commits: `88d1a5647a5ef65e7e237e1e1180dc08b01a1d0e`, `48b352a60077e2117ad679de566be4704f35f42b`, `8457c755b7df13f8b30170dcaf80b3f8b1a5b6db`.

**Resume action:** inspect the newest push run for the current branch head. If the new conflict assertions pass, verify build and browser tests. Do not treat the typed-array milestone as complete until CI and deployment are green.

### Typed-array browser validation completed — 2026-12-12

The latest run `48916220030` (workflow run #757) is fully green: Node tests, production build, all 22 Playwright tests, Pages artifact upload, and deployment. Build job `150443771687` and deploy job `150444198328` both succeeded.

The browser test now verifies `factanal.control.start` as a typed numeric list, compares the options textarea by parsing its JSON value, checks the Formula text directly, and verifies switching back to GUI retains the edited value. The only intervening failure was a test assertion API misuse (`expect.poll().resolves`); fixed by using the supported direct matcher. Fix commits: `46789eef97f73b54ecff7f4666eee0b70e2b0a4b`, `77f021d83cba43bf41919e4939f90401d8c8d21b`, `5e573bd4d3a164c6daf1f842ee89078de1b33757`.

Resume with the remaining lossless option-editor opportunities; do not force ambiguous or structurally complex declarations into scalar controls. Then expand rStats.js `/plot` showcases using plot-ready data only.


### Distribution chart workflows — 2026-12-12

- Branch: work/vue3-dashboard-foundation
- Latest implementation commit: 3ec31f137e1f2b6ebd74088a3219d3e3dcd2b075
- ChartBuilder now includes rStats.js-backed density, ECDF, and normal Q–Q plots in addition to the existing histogram, bar, box, scatter, and line charts.
- The /plot module is loaded lazily through loadRStatsPlot(); Observable Plot renders the returned layers.curve, layers.steps, and layers.points/line. Data are filtered to finite numeric observations; at least two are required.
- Labels and validation messages were added for en, ja, zh, ko, es, de, fr, and pt-BR.
- Browser test added for the three chart types and Japanese option labels.
- Verification: CI run #788 (48917381200) passed completely. Node tests, Vite build, Playwright browser tests, Pages artifact upload, and deployment all succeeded. Build job 150447673161 and deploy job 150448125117 both concluded success.
- Resume: inspect run #776; repair any failures. After green, implement chart grouping/faceting and remaining configuration gaps, with tests and progress updates.


### Chart grouping follow-up

Scatter and line charts now expose an optional categorical Group by selector. Scatter points are colored by the selected category; line series are split by category. Numeric validation copy is generic and translated in all eight locales. Browser coverage checks grouped scatter and line rendering. Latest tested branch snapshot: c6f77e5376c1cbf5d4052c851127fd4718e2281c. CI run #788 (48917381200) passed Node tests, production build, Playwright, artifact upload, and Pages deployment.


### Verified chart workflows and next task

CI run #788 (48917381200) is fully green: build job 150447673161 and deploy job 150448125117 succeeded. The tested snapshot includes density, ECDF, normal Q–Q, and grouped scatter/line workflows. That follow-up is complete and verified by CI #817. Next, add specialist workflows only with complete input contracts: ROC from binary outcome + score, then ACF from an ordered numeric series. Survival and meta-analysis plots should be connected to their model workflows, not fabricated from arbitrary columns.


### Chart configuration and rStats.js plot-data parity — verified CI #817

- Latest tested branch head: c932932229eaf95c450bfb8f5e822f013d463e2a.
- Group by None remains selectable. Numeric X/Y scales: linear, log, sqrt, symlog; log axes reject non-positive plotted values.
- Scatter supports optional linear regression overlays and confidence bands, using rStats.js /tests lm() and /plot predictionBandData(); grouped fits are separate by category.
- Histogram binning now uses /plot histPlotData(). Boxplot quartiles, whiskers, and outliers now use /plot boxplotData() for both overall and grouped plots. Observable Plot only renders these rows.
- Eight locale translations and browser coverage were added.
- CI run #817 (48918487765) is fully green: Node tests, production build, all 27 Playwright tests, artifact upload, and Pages deployment. Build job 150451499909 and deploy job 150451965447 succeeded.
- Intermediate run #805 failed two browser assertions; both were addressed before #817. No outstanding test failures remain in the latest run.
- Next: implement specialist ROC and ACF workflows with explicit, validated input contracts; keep survival and meta-analysis charts tied to their corresponding model fit workflows.


### ROC chart workflow — verified CI #829

- Latest ROC implementation commit: 05f0c0218935be8a839b034ccf529109198e0132.
- Chart type ROC accepts a categorical binary outcome and numeric predictor. It validates exactly two observed levels, allows the user to choose the positive/case level and direction (auto, cases higher, cases lower), and displays the AUC.
- Statistical fit: rStats.js /tests roc(response, predictor, options); plotting data: /plot rocPlotData(fit). Draws the curve, chance diagonal, and Youden-optimal point.
- Labels/validation are localized across en, ja, zh, ko, es, de, fr, pt-BR. Browser coverage checks the workflow and Japanese labels.
- CI run #829 (48919116223) fully green: Node tests, production build, browser tests, artifact upload, deployment. Build job 150453540235 and deploy job 150453868351.
- Next: ACF/PACF from an explicitly chosen numeric series with a clear worksheet-order warning; then survival plots connected to fitted survival objects.


### ACF/PACF chart workflows — PR validation passed

- Commit: 58feaf137c98a76bc3ad02bb6a0c8952b2c531be.
- ACF/PACF use rStats.js /timeseries acf()/pacf() and /plot acfPlotData(). UI includes maximum lag, ACF correlation/covariance type, and missing policy (fail/pairwise omission).
- Shows observations used and warns that worksheet row order is treated as time order. ACF/PACF axes stay linear even if a previous chart had log scales selected.
- Eight locales translated; browser tests cover ACF/PACF and Japanese UI.
- PR validation run #844 (48919542892) passed Node tests, build, and browser tests (job 150455051013). Push run #843 (48919537735) is still pending, so do not claim Pages deployment for this commit yet.
- Next: add CCF for two numeric series with the same explicit assumptions and input policy; then investigate survival plots tied to fitted survival objects.


### ACF/PACF/CCF workflows — verified push CI #858

- Latest feature commit: ee2debb0de40dc71eaf265d6aac0ba741d5cd918.
- ACF/PACF use rStats.js /timeseries acf()/pacf() and /plot acfPlotData(); CCF uses ccf(x,y) for two distinct numeric series and the same plot-data adapter.
- Controls: maximum lag, correlation/covariance where applicable, missing policy (fail/pairwise omission), observations-used summary. Worksheet row order is explicitly stated as time order; correlation charts keep linear axes even when other chart scales were previously selected.
- All eight locales translated. Browser tests cover ACF, PACF, CCF, and Japanese controls.
- Push CI run #858 (48919962880) fully green: Node tests, production build, 30 Playwright tests, Pages artifact upload, and deployment. Build job 150456734717, deploy job 150457247782. PR run #859 (48919968972) also passed all 30 browser tests.
- Next: integrate survival plots with fitted survival-analysis result objects, using rStats.js survPlotData(); do not create survival curves from unvalidated arbitrary columns.


### Kaplan–Meier survival analysis — verified push CI #902

- Latest tested commit: 56d8f5e37c3bfee895fd89d86c24424c37e62160 (survival chart renderer accessibility fix).
- New analysis-catalogue method: survival. GUI selects numeric time, numeric event status (0/1), optional categorical stratification, and survival-curve transformation (surv/event/cumhaz/cloglog).
- Demo dataset now includes an explicit Event indicator; import defaults search event/status-named numeric variables first and avoid ID columns.
- Validates non-negative numeric time, binary event status, and usable rows; rows missing time/status/selected group are omitted together.
- Uses rStats.js survfit(time,status,{group}) and survPlotData(fit,{fun}); the component renders grouped step curves, confidence bands, censoring marks, and a risk table. Result summary includes per-stratum records, events, median confidence limits, and restricted mean.
- All eight locales translated.
- CI run #902 (48922171268) fully green: Node tests, build, 31 Playwright tests, Pages artifact upload, and deployment. Build job 150463781537; deploy job 150464266524.
- Earlier browser failures were test selectors/timing only; final run verified the plot and risk table.
- Next: Cox proportional-hazards model workflow (coxph) with covariate/formula controls and diagnostics, distinct from Kaplan–Meier estimation.


### Cox proportional-hazards workflow — verified CI #939

- Latest tested head: f1bfb11332596d7f58d0331c1203f5b218c3e540.
- New catalogue method `coxph`, separate from Kaplan–Meier `survival`.
- GUI controls: time, event status, covariates, optional strata, Efron/Breslow ties, confidence level, robust variance. Formula is generated from selections but remains directly editable.
- The rStats.js formula parser rejects backtick-quoted names. The app therefore maps each worksheet variable to a stable formula alias v1…vN and displays the alias-to-column mapping; the formula frame uses identical keys. This preserves support for arbitrary worksheet column names without relying on unsupported quoting.
- Fits via rStats.js coxph(); forest data via coxphForestData(). Dedicated component shows HR forest plot and coefficient/HR/CI/p table plus n/events.
- Eight locales covered.
- CI run #939 (48923848603) fully green: Node tests, build, all 32 Playwright tests, Pages artifact upload, deployment. Build job 150469384010; deploy job 150469770203.
- Next: add cox.zph proportional-hazards diagnostics from the fitted Cox result, with test table and residual visualization.


### Cox proportional-hazards diagnostics implementation — 2026-12-12

- Added the missing `CoxphZphDiagnostics.vue` component referenced by `App.vue`. It renders scaled Schoenfeld residuals against transformed event time using Observable Plot, and a term/global score-test table (chi-square, df, p-value).
- Displays diagnostic warnings and an explicit unavailable/error state; does not silently suppress coxZph failures.
- Added translated labels and cautious interpretation guidance for all eight locales (en, ja, zh, ko, es, de, fr, pt-BR).
- Added Playwright coverage for the Cox PH diagnostics plot, per-term/global table, and Japanese locale.
- The initial CI failure on commit `e7eb5e6` was due to the imported component being absent. Node tests passed; Vite build failed at unresolved import. Corrected by commits `ba725f7` (component), `be5b7d7` (translations), `ccd52dd` (browser test), and `be2e24d` (correct expected row count: one covariate term plus GLOBAL).
- Current branch head: `be2e24d0dbd80c4473b41a3aff0e9acb12d67a97`.
- Verification is pending for this exact head. Do not claim the browser suite or Pages deployment passes until the latest push CI is inspected.

Next: verify CI and fix any build/browser failures. If green, proceed to the next specialist analysis workflow with complete input and result contracts; maintain all eight locales and reference-based statistical validation.


### Cox PH diagnostics browser-test correction — 2026-12-12

- First verification on head `a7882f9`: Node tests and Vite build passed; Playwright found one test-only strict-mode issue because Observable Plot creates both a legend SVG and the chart SVG. The assertion now targets the final chart SVG (commit `c620670`).
- No application runtime failure was reported by this run; all other browser assertions in the run completed without reported failure.
- New exact-head CI is pending. Confirm browser suite, artifact upload, and Pages deployment before marking the milestone verified.


### Cox diagnostics SVG accessibility correction — 2026-12-12

- Second CI run on head `985259e`: Node tests and Vite build passed; the Cox diagnostics browser test reached the plot but found that the accessible role had been assigned to Observable Plot's wrapper rather than its nested chart SVG.
- Corrected `CoxphZphDiagnostics.vue` to identify the actual final SVG (the plot may include a separate legend SVG) and apply `role=img` and the localized accessible label to that element. Commit: `6d25c40`.
- Re-run full CI on the new branch head; browser suite and deployment remain unverified.


### Cox proportional-hazards diagnostics — fully verified CI and deployment (2026-12-12)

- Final tested implementation/documentation head: `a713c2b6a0576252551f0db23f02293dbe26d9a3`.
- Corrected the chart accessibility handling by assigning the image role and localized accessible name to the actual chart SVG rather than Observable Plot's wrapper. The browser assertion targets the final SVG when a legend is present.
- CI push run #968 (`48925889546`) fully passed: Node tests, Vite production build, all **33 Playwright tests**, Pages artifact upload, and deployment. Build job `150476155228`; deploy job `150476594148`.
- The first run failed only on the browser test's strict locator/role assertion; the final run verifies the diagnostic table, plot, and Japanese labels. No remaining CI failures on this implementation head.
- Cox PH assumption diagnostics are complete: rStats.js `coxZph()`, transformed-time scaled Schoenfeld residual plot, term/global score-test table, warnings/errors, and eight locales.

Next: continue specialist workflows in dependency order. Prioritize a generalized linear model workflow with explicit family/link controls and formula editing, using the pinned rStats.js GLM API; include missing-data and response-family validation, native formatted output, and regression tests. Keep the API Workbench as the complete fallback surface.


### Generalized linear model workflow — implementation in progress (2026-12-12)

- Added a dedicated GLM catalogue entry and guided controls for numeric response, selected predictors, family, family-compatible link, formula builder, and directly editable formula with visible variable aliases.
- Supported guided families: gaussian, binomial, quasibinomial, poisson, quasipoisson, Gamma, and inverse.gaussian. Family changes select a valid default link (identity, logit, log, inverse, or 1/mu^2 as appropriate). Advanced quasi-variance and negative-binomial shape specifications remain available through the full API Workbench rather than being flattened into an incomplete GUI.
- Added response-contract checks: binomial/quasibinomial require both 0 and 1 only; Poisson/quasi-Poisson require non-negative integer counts; Gamma/inverse Gaussian require positive responses. Fits use rStats.js `glm()` with `naAction: 'omit'`; coefficient inference uses `glmSummary()`.
- Added a dedicated results component with coefficient table, working-residual-versus-fitted plot, family/link, deviance, null deviance, residual df, AIC, iteration/convergence state, and warnings. It uses the rStats.js fit output; the residual plot is explicitly labeled as working residuals.
- Added UI translations for all eight locales and Playwright coverage for formula generation, coefficient/diagnostic rendering, locale switching, family/link changes, and binomial response validation.
- The GLM functions are exported from the pinned rStats.js `tests` area, not the separate `regression` area; the implementation calls them through the already-loaded core API. Do not add an unnecessary regression-area load.
- Commits in this work unit include component `a7774ed`, catalogue `58db17e`, GLM translations `26f00ed` / `6956613`, main workflow `26ff924`, API area correction `035d613`, and browser coverage `6373e81` (additional fixes may follow).
- Verification pending: run Node tests, Vite build, all Playwright tests, and Pages deployment on the final branch head before marking complete.

Next: inspect the first full CI run and fix failures. After green, continue to the next specialist workflow, with formula/GUI parity and family-specific reference checks.


### Generalized linear model workflow — verified CI and deployment (2026-12-12)

- Final tested head: `3001881f70179fd79fd1e711ac66960fa2fddd17`.
- CI push run #993 (`48926865372`) passed Node tests, Vite production build, all **35 Playwright tests**, Pages artifact upload, and GitHub Pages deployment. Build job `150479447961`; deploy job `150479874301`.
- Verified the guided Gaussian identity-link model on the demonstration data, coefficient table, residual plot, Japanese labels, family-to-link changes, and binary-response validation.
- The workflow uses the pinned rStats.js 1.44.0 `tests` entry point for `glm()` and `glmSummary()`; no separate regression-area load is needed. The API Workbench remains the universal surface for advanced GLM options and families not included in the guided form.
- This milestone is complete and deployed.

Next: add a dedicated meta-analysis workflow from study-level effect estimates and standard errors, with explicit model/method options and rStats.js-provided forest/funnel plot data. Preserve the API Workbench as the full advanced fallback; validate with deterministic reference examples before marking the method ready.


### Meta-analysis workflow — implementation in progress (2026-12-12)

- Added a dedicated Meta-analysis catalogue item and a synthetic eight-study example dataset (study label, log-effect estimate, standard error). Loading the example also refreshes defaults for the other analysis workflows.
- Guided inputs select effect estimate, standard error, optional study labels, τ² estimator (REML, DL, PM, ML, SJ, HE, EB, HS), random-effects CI method (classic or Hartung–Knapp), confidence level, exponentiation for ratio measures, and prediction interval display.
- The workflow uses rStats.js `metagen()`, `forestPlotData()`, and `funnelPlotData()`. Missing effect/SE pairs are omitted together; negative SEs are rejected; at least two studies with positive SEs are required. Ratio transformation is applied to the forest plot only; the funnel plot remains on the original effect scale and is labeled accordingly.
- Results include common-effect and random-effects estimates, confidence intervals, p-values, prediction interval, τ², I², Cochran's Q, forest plot, study weights, and funnel plot. UI strings have been translated into all eight supported locales.
- Added Playwright coverage for synthetic example loading, Hartung–Knapp selection, pooled/study tables, forest/funnel rendering, and Japanese localization.
- Verification pending on the final head: Node tests, production build, full Playwright suite, Pages artifact, and deployment. Fix any failures before marking complete.


### Meta-analysis workflow — verified CI and deployment (2026-12-12)

- Final tested head: `9d74365b82bdfe517612e58111ff3fa579df4a99`.
- CI push run #1048 (`48928233042`) passed Node tests, Vite production build, all Playwright browser tests (including the new meta-analysis path), Pages artifact upload, and GitHub Pages deployment. Build job `150483892352`; deploy job `150484380168`.
- Verified synthetic study example, REML model, Q-profile/Jackson τ² interval selection, classic/Hartung–Knapp random-effects intervals, exponentiated forest plot, untransformed funnel plot, study weights, pooled estimates, prediction interval, heterogeneity statistics, and Japanese labels.
- The workflow passes `methodTau`, `methodTauCi`, `methodRandomCi`, `level`, `levelMa`, `levelPredict`, and `levelHetstat` to rStats.js. Missing pairs are omitted together, negative SEs rejected, and at least two positive-SE studies required.
- This milestone is complete and deployed.

Next: expand the meta-analysis family with a guided network meta-analysis workflow using study-level treatment contrasts, reference treatment selection, rStats.js `netmeta()`, and `netgraphData()`. Verify the treatment graph and comparative estimates against deterministic synthetic data. Keep conventional meta-analysis and the full API Workbench intact.


### Network meta-analysis workflow — implementation in progress (2026-12-12)

- Added a dedicated network meta-analysis entry, a synthetic connected three-treatment/eight-study example, and guided controls for effect estimate, SE, treatment 1/2, study label, reference treatment, confidence level, and exponentiation of log effects.
- Uses rStats.js `netmeta()` and `netgraphData()`; results show treatment-versus-reference common/random network estimates, confidence and prediction intervals, network graph, study/contrast/treatment counts, τ², I², total Q, within-design heterogeneity Q, and between-design inconsistency Q.
- Validates positive SEs, distinct treatments, at least three treatments, reference membership, and complete study labels when a study-label column is selected. Maps disconnected-network errors to localized guidance. Same study labels must be reused for all contrasts from a multi-arm study.
- Exponentiation is applied only to effect estimates and their intervals; heterogeneity statistics remain on their original scale. All UI messages are localized in eight supported languages.
- Added Playwright coverage for the synthetic connected network, treatment comparison table, network graph, and Japanese localization.
- Verification pending on the final head: Node tests, production build, all Playwright tests, Pages artifact, and deployment. The API Workbench remains the advanced fallback for netrank, netsplit, netleague, and other network-meta functions.


### Network meta-analysis workflow — verified CI and deployment (2026-12-12)

- Final tested implementation head: `c229b10819eacec88fcad842a5e6cba883c9a19a`.
- CI push run #1086 (`48929392425`) passed Node tests, Vite production build, **37/37 Playwright tests**, Pages artifact upload, and GitHub Pages deployment. Build job `150487644220`; deploy job `150488033422`.
- The first browser run exposed only an ambiguous sidebar locator: the conventional Meta-analysis search result also matched Network meta-analysis. The test now selects the exact conventional item; both conventional and network meta-analysis tests pass.
- Verified the synthetic three-treatment/eight-study connected network, reference-treatment comparison matrix, common/random estimates, confidence and prediction intervals, treatment graph, exponentiated log effects, and Japanese labels. The disconnected-network error is mapped to localized guidance.
- This milestone is complete and deployed. The conventional meta-analysis workflow remains intact.

Next: continue expanding specialist workflows and verify each with deterministic examples. Candidate follow-on: meta-regression (moderators and meta-regression coefficients) or additional network-meta diagnostics (netrank, netsplit, league tables); advanced functions remain accessible in the API Workbench.


### Network meta-analysis diagnostics — verified and deployed (2026-12-12)

- Added treatment ranking with rStats.js `netrank()` (P-scores); users explicitly choose whether smaller or larger effects are desirable. Scores are ranked descending, with the direction passed to the library rather than recomputed in the UI.
- Added node-splitting diagnostics via `netsplit()`: direct and indirect estimates, their difference and confidence interval, p-value, and direct-evidence proportion for each treatment pair.
- Added a league table via `netleague()`: lower triangle shows network estimates and upper triangle direct estimates. The table is explicitly labeled as log-effect scale and remains untransformed even when ratio estimates elsewhere are exponentiated.
- Extended the network result component and all eight supported locales. Added Playwright assertions for treatment rankings, node-splitting rows, league-table rows, and Japanese labels.
- Fixed the E2E table selector to scope the reference-treatment estimates separately from the newly added tables.
- Final verified head: `166fb29c4a676964ecd232d8bfcd4c9a51b66b9f`. CI run #1102 (`48931720537`) passed Node tests, production build, all Playwright browser tests, Pages artifact upload, and GitHub Pages deployment.
- The network meta-analysis expansion is complete and deployed.

Next: add a guided meta-regression workflow for study-level moderators. Begin with one continuous moderator, using `metagen()` plus `metareg()`; expose the coefficient estimate, SE, confidence interval, p-value, residual heterogeneity, omnibus moderator test, and R-squared heterogeneity explained. Keep categorical/multiple moderators and the full option surface in the API Workbench until their design matrix and contrast handling are explicitly supported.


### Continuous meta-regression workflow — verified and deployed (2026-12-12)

- Added a guided meta-regression catalogue entry and a nine-study synthetic example with one continuous study-level moderator.
- GUI selects effect estimate, standard error, and moderator; offers REML, DL, PM, ML, SJ, HE, EB, HS heterogeneity estimators; offers classic or Hartung–Knapp coefficient inference; and optionally exponentiates coefficient estimates and confidence intervals for log-ratio effects.
- Uses rStats.js `metagen()` to create the study-level meta-analysis and `metareg()` for the moderator model. The workflow requires at least three complete studies, positive standard errors, and a moderator with at least two distinct values; missing effect/SE/moderator rows are omitted jointly.
- Results display intercept and moderator coefficients, SEs, z statistics, 95% CIs, p-values, residual heterogeneity QE/QEp, omnibus moderator QM/QMp, tau², I², and R² (percentage of between-study heterogeneity explained). R² is explicitly distinguished from patient-level outcome variance explained.
- Categorical and multiple moderators remain in the API Workbench; this guided form deliberately supports one continuous moderator rather than inventing unverified contrast coding.
- Added eight-language UI translations and Playwright coverage. The first browser run found that the main Run button's enabled-section guard omitted `meta-regression`; fixed the guard and reran the full suite.
- Final verified head: `fc64e891293f3fa02145e5a8a758f061cbca2e65`. CI run #1131 (`48932692804`) passed Node tests, Vite production build, **38/38 Playwright tests**, Pages artifact upload, and GitHub Pages deployment. The new meta-regression browser test passed in 794 ms.
- This meta-regression milestone is complete and deployed.

Next: add a guided categorical subgroup-analysis workflow using rStats.js `metaSubgroup()`, with a categorical study-level subgroup, subgroup pooled estimates, within-subgroup heterogeneity, and between-subgroup Q tests. Keep the full callback/refit and advanced options in the API Workbench.


### Categorical subgroup meta-analysis — verified and deployed (2026-12-12)

- Added a guided subgroup meta-analysis catalogue entry and a nine-study synthetic dataset with three categorical study-level subgroups.
- GUI selects effect estimate, standard error, and a distinct nominal/ordinal subgroup variable; offers the same eight τ² estimators used by the conventional meta-analysis, classic/Hartung–Knapp inference, a common-τ²-across-subgroups option, and optional exponentiation of pooled log-ratio estimates.
- Uses rStats.js `metagen()` for the overall model and `metaSubgroup()` for subgroup fits, within-subgroup Q, and between-subgroup common/random Q tests. The subgroup refit callback uses the original study indices supplied by rStats.js; no subgroup pooling formula is reimplemented in the UI.
- Missing effect/SE/subgroup rows are omitted jointly; included standard errors must be positive and at least two non-empty subgroups are required. The result table displays subgroup counts, common/random pooled estimates and SEs, τ², and within-subgroup Q; diagnostics show between-subgroup Q, df, and p-values.
- Added an explicit interpretation note that subgroup differences are observational and do not establish causal effect modification. Translations cover all eight supported locales.
- Added Playwright coverage for all three subgroup rows, between/within subgroup tests, and Japanese localization. The new test passed in 658 ms.
- Final verified head: `c2b742b942452924e8c7167e19f1ecc21f0ca8ee`. CI run #1149 (`48933152092`) passed Node tests, Vite production build, **39/39 Playwright tests**, Pages artifact upload, and GitHub Pages deployment.
- This subgroup-analysis milestone is complete and deployed.

Next: extend the meta-analysis family with publication-bias diagnostics (Egger/Begg/Thompson tests via `metabias()`) and optionally trim-and-fill via `trimfill()`. Expose method-specific input requirements and avoid presenting funnel asymmetry tests as proof of publication bias.


### Publication-bias diagnostics and trim-and-fill — verified and deployed (2026-12-12)

- Added a guided publication-bias diagnostics entry for continuous effect estimates and positive standard errors. Supports Egger regression, Begg rank correlation, and Thompson regression tests via rStats.js `metabias()`.
- Optional Duval–Tweedie trim-and-fill sensitivity analysis via `trimfill()`, with automatic/left/right filling side and a positive integer iteration limit. Displays estimated number of filled studies and common/random pooled estimates with confidence intervals.
- Test statistics, degrees of freedom, p-values, and method-specific estimate/uncertainty are displayed. The Begg output label explicitly distinguishes its standard deviation from a standard error.
- The UI explicitly warns that funnel asymmetry does not prove publication bias, that few studies reduce test power, and that trim-and-fill is a sensitivity analysis rather than a method to recover the true effect. Harbord and Peters require 2×2 counts and remain in the API Workbench.
- Added eight-language translations and Playwright coverage for Egger, Begg, trim-and-fill, and Japanese localization.
- Final verified head: `67747c4af76809521fe4b2a1ab07579b7f7bd5d9`. CI run #1170 (`48933757285`) passed Node tests, production build, **40/40 Playwright tests**, Pages artifact upload, and GitHub Pages deployment. Publication-bias browser test passed in 855 ms; the follow-up localization assertion also passed.
- This publication-bias milestone is complete and deployed.

Next: implement guided influence diagnostics for conventional meta-analysis using `metainf()` and `baujat()`, showing leave-one-out pooled estimates and each study's influence on heterogeneity and pooled effect. Keep advanced diagnostics and options available in the API Workbench.


### Meta-analysis influence diagnostics — verified and deployed (2026-12-12)

- Added guided leave-one-out and Baujat diagnostics for continuous-effect meta-analysis.
- Uses rStats.js `metainf()` for each leave-one-study-out pooled estimate, confidence interval, p-value, τ², and I². Users choose common-effect or random-effects pooling and can select the heterogeneity estimator and classic/Hartung–Knapp inference.
- Uses rStats.js `baujat()` for each study's contribution to Cochran's Q and influence on the common-effect estimate. Displays the Baujat scatter plot plus the exact coordinates in a table; the UI explicitly warns that influential points are review prompts, not automatic exclusion criteria.
- Study labels are carried through to both diagnostics. Requires at least three complete studies with positive standard errors.
- Added eight-language translations and Playwright coverage for eight leave-one-out rows, eight Baujat coordinates, plot accessibility, and Japanese localization.
- Final verified head: `6c27ed9a7dc98e1b7c7a4a2c4d8c0e7b13a4f881`. CI run #1192 (`48934530344`) passed Node tests, production build, **41/41 Playwright tests**, Pages artifact upload, and GitHub Pages deployment. Influence diagnostics browser test passed in 1.0 s.
- This influence-diagnostics milestone is complete and deployed.

Next: add cumulative meta-analysis via `metacum()`, with explicit study ordering (worksheet order by default, optional ascending order variable), common/random pooled estimates, and cumulative confidence intervals. Make the ordering assumption visible because cumulative estimates depend on study order.


### Cumulative meta-analysis — verified and deployed (2026-12-12)

- Added cumulative meta-analysis using rStats.js `metacum()`, with common-effect or random-effects pooling, the existing τ² estimator and classic/Hartung–Knapp inference controls, and optional exponentiation of pooled log-ratio estimates.
- Study order is explicit: worksheet row order by default, or ascending order by a selected variable (numeric ascending, text/date-like values using natural locale-aware ordering). The selected study labels are carried into each cumulative step.
- Displays the cumulative estimate, SE, confidence interval, p-value, τ², and I² at each step, plus an overall estimate and an accessible SVG trajectory with confidence intervals.
- The interface warns that intermediate cumulative estimates depend on study order while the final estimate does not. Requires at least two complete studies with positive standard errors.
- Added eight-language translations and Playwright coverage for variable-based ordering, all eight cumulative rows, plot accessibility, and Japanese localization.
- Final verified head: `6f7fdda6c8d613d65ec56b3bdfc9367a2bc49953`. CI run #1207 (`48934994994`) passed Node tests, production build, **42/42 Playwright tests**, Pages artifact upload, and GitHub Pages deployment. Cumulative meta-analysis browser test passed in 684 ms.
- This cumulative-analysis milestone is complete and deployed.

Next: expand the time-series analysis family with a guided ARIMA workflow. Inspect rStats.js time-series API and forecast semantics first; expose explicit observation order/frequency, model order and seasonal options, residual diagnostics, and prediction intervals. Do not infer a time index or seasonal frequency from arbitrary worksheet rows without making the assumption visible.


### Seasonal ARIMA forecasting — verified and deployed (2026-12-12)

- Added a guided ARIMA workflow using the lazy-loaded rStats.js `/timeseries` entry point. This keeps the large time-series module out of the initial core bundle and loads it only when needed.
- Supports explicit non-seasonal `(p,d,q)` and seasonal `(P,D,Q)[frequency]` orders; CSS-ML/ML/CSS estimation; observation frequency; forecast horizon; prediction interval level; mean/drift controls; automatic Box-Cox lambda; and back-transform bias adjustment.
- Users may select an optional ordering variable; otherwise worksheet row order is used. Sorting preserves missing-value time positions rather than dropping gaps. Seasonal terms require frequency above one, and automatic Box-Cox requires positive observed values.
- Uses rStats.js `forecastArima()`, `forecastFromArima()`, and `forecastPlotData()`. Results display model fit criteria (AICc, BIC, log-likelihood), innovation variance, convergence code, coefficient estimates/SEs, forecast table and prediction intervals, plus an accessible observed/forecast plot.
- Added a deterministic 48-month synthetic example and eight-language UI translations. The initial integration exposed that time-series is a separate rStats.js entry point rather than part of the default core API; added a dedicated lazy loader. The remaining test failure was an assertion against visible text instead of the SVG's accessible label and was corrected.
- Final verified head: `475d332f78b79f9809e1efa19011724d065c925e`. CI run #1232 (`48936414684`) passed Node tests, production build, **43/43 Playwright tests**, Pages artifact upload, and GitHub Pages deployment. Seasonal ARIMA browser test passed in 1.0 s.
- This manual seasonal ARIMA milestone is complete and deployed.

Next: extend the same workflow with automatic model selection via rStats.js `autoArima()`, exposing the information criterion, stepwise/exhaustive search, search bounds, differencing tests, and a concise model-search trace. Keep manual orders available as the current mode.


## Automatic ARIMA model selection — verified checkpoint (2026-12-12)

- Current branch: `work/vue3-dashboard-foundation`; PR #1 remains draft and unmerged. Never modify/push `main`; do not merge PR #1 without explicit authorization.
- Verified branch head: `d79a389eab902bb6f8ec0d9ac8060eddc5243f61`.
- Automatic ARIMA uses rStats.js 1.44.0 `/timeseries` `autoArima()`; GUI exposes information criterion, stepwise/exhaustive search, model/search bounds, differencing limits/tests, stationary/mean/drift controls, and Box–Cox options. Manual ARIMA remains intact.
- Results expose the engine's model search trace; no model selection algorithm is duplicated in Studio.
- Latest push CI run `48937103253` succeeded, including Node tests, Vite production build, Playwright browser suite, Pages artifact upload, and deployment. Build job `150512986957`; deploy job `150513441071`.
- Progress record updated in the same branch after this verification.

### Next autonomous task

Audit the pinned rStats.js 1.44.0 time-series API inventory and capability matrix. Select the next coherent workflow only after confirming its public function signatures, result shapes, missing-data behavior, and native plot-data support. Preserve the API Workbench as the advanced fallback, all eight locales, the browser-local data boundary, and method-specific reference/browser tests.


## Time-series API audit — next implementation target

The pinned rStats.js time-series inventory includes `ets`, `forecastEts`, `forecastPlotData`, `accuracy`, `tsCV`, `checkresiduals`, `stl`, and `mstl`. The next guided workflow selected is ETS:

- `ets()` fits/selects an exponential-smoothing state-space model; the fit exposes the selected model/specification, smoothing parameters and states, fitted values, residuals, information criteria, and warnings.
- `forecastEts()` supplies point forecasts and prediction intervals; `forecastPlotData()` should remain the source of forecast plot layers.
- Preserve automatic letter-based model selection and allow explicit model letters only when the input contract is valid. Multiplicative components need positive observations; do not silently coerce or discard invalid values.
- Verify the exact pinned 1.44.0 declarations and missing-value semantics before implementing. Do not expose fixed smoothing parameters as if they were estimated defaults.
- Keep the guided controls concise and retain the API Workbench as the lossless advanced surface.

After ETS, consider residual diagnostics and forecast accuracy/cross-validation workflows using the corresponding rStats.js APIs.


## Guided ETS forecasting — verified checkpoint (2026-12-12)

- Current branch: `work/vue3-dashboard-foundation`; PR #1 remains draft and unmerged. Never modify/push `main`; do not merge PR #1 without explicit authorization.
- Verified source head: `1cd2135a9927930a011f16f7a5484c7bc24e2dce`; documentation updates follow this source checkpoint.
- Guided ETS uses rStats.js 1.44.0 `ets()`, `forecastEts()`, and `forecastPlotData()`. It exposes all valid model codes, damping, selection/estimation criteria, additive/multiplicative constraints, Box–Cox, optional fixed smoothing parameters, and forecast simulation settings.
- Default model search is bounded (`ZZN`) for responsiveness; full automatic component selection (`ZZZ`) remains selectable. Positive-data validation protects fixed multiplicative components and Box–Cox.
- Browser results include the native forecast plot, interval table, fit criteria, smoothing parameters, and warnings. rStats.js `format()` remains authoritative; all eight locales are supported.
- Node tests, Vite build, 44/44 Playwright tests, Pages artifact upload, and GitHub Pages deployment passed in run `48940870523`. Build job `150525254582`; deploy job `150525705148`.
- ETS is complete and deployed. Manual/automatic ARIMA and earlier workflows remain intact.

### Next autonomous task

Audit and implement guided residual diagnostics using the pinned `checkresiduals()`, ACF/PACF, and `accuracy()` APIs. Confirm signatures, result shapes, and missing-data behavior from the published rStats.js 1.44.0 declarations/docs. Keep calculations in rStats.js, retain the API Workbench for advanced functions, and add reference Node tests plus localized Playwright coverage.


## ETS residual diagnostics — verified checkpoint (2026-12-12)

- Current branch: `work/vue3-dashboard-foundation`; PR #1 remains draft and unmerged. Never modify/push `main`; do not merge PR #1 without explicit authorization.
- Verified source head: `becdf22793adee3c60874fcdbfc5284eb99e5ea9`; documentation updates follow this checkpoint.
- ETS results now include rStats.js `checkresiduals()`, `acf()`, `pacf()`, and `accuracy()`. Displays Ljung–Box statistic/df/p/lag, in-sample ME/RMSE/MAE/MAPE/MASE/ACF1, and residual ACF/PACF plots. Missing-value behavior remains the library's: pairwise for ACF/PACF and trimming/interpolation for Ljung–Box.
- Node tests, Vite build, 44/44 Playwright tests, Pages artifact upload, and GitHub Pages deployment passed in run `48941399965`. Build job `150526996173`; deploy job `150527420495`.
- ETS forecasting and residual diagnostics are complete and deployed.

### Next autonomous task

Implement rolling-origin forecast validation using rStats.js `tsCV()` and `accuracy()`. Confirm the callback contract and early-origin/failure behavior from the pinned 1.44.0 source/docs. Keep all fitting and scoring in rStats.js; provide concise model/horizon/window controls and localized metrics, with reference Node tests and Playwright coverage.


## Rolling-origin ETS validation — verified checkpoint (2026-12-12)

- Current branch: `work/vue3-dashboard-foundation`; PR #1 remains draft and unmerged. Never modify/push `main`; do not merge PR #1 without explicit authorization.
- Verified source head: `b9938abbddc6bc6155509b8f4aa8f8311c47b7a7`; documentation updates follow this checkpoint.
- Guided rolling-origin validation uses rStats.js `tsCV()` and `accuracy()`. The callback refits ETS at each eligible origin using only the training prefix. Early origins return missing forecasts; failed fits are left missing. Horizon-specific ME/RMSE/MAE/MAPE/MASE are calculated by rStats.js, with MASE scaled from the initial training window.
- GUI exposes series/order, frequency, horizon, initial window, ETS model code, damping, information criterion, Box–Cox, additive-only and admissibility controls. Results show forecast count, RMSE by horizon, and a localized accuracy table.
- Node tests, Vite build, 45/45 Playwright tests, Pages artifact upload, and GitHub Pages deployment passed in run `48941973160`. Build job `150528870578`; deploy job `150529248791`.
- Rolling-origin ETS validation is complete and deployed.

### Next autonomous task

Implement guided seasonal decomposition using rStats.js `stl()` and/or `mstl()`. Confirm minimum series length, missing-value handling/interpolation, and full public options from pinned 1.44.0 source/docs. Expose STL windows, degrees, jumps, robust iterations and seasonal period in GUI; render observed/seasonal/trend/remainder components. Keep all decomposition calculations in rStats.js and add Node plus Playwright coverage.


## STL/MSTL seasonal decomposition — verified checkpoint (2026-12-12)

- Current branch: `work/vue3-dashboard-foundation`; PR #1 remains draft and unmerged. Never modify/push `main`; do not merge PR #1 without explicit authorization.
- Verified source head: `552cb6aa3e4d19164a019f25044b1bbd41044649`; documentation updates follow this checkpoint.
- Guided decomposition uses rStats.js `stl()` and `mstl()`. MSTL handles missing values via library interpolation; STL requires complete data and a series longer than two seasonal periods.
- STL GUI exposes every public option: s/t/l windows, degrees, jumps, robust flag, inner/outer iterations. MSTL exposes frequency, sWindow and robust. Results render observed, seasonal, trend, remainder and STL robustness weights.
- Node tests, Vite build, 46/46 Playwright tests, Pages artifact upload, and GitHub Pages deployment passed in run `48942661328`. Build job `150531498695`; deploy job `150531925066`.
- STL/MSTL decomposition is complete and deployed.

### Next autonomous task

Implement stationarity and differencing guidance using rStats.js `ndiffs()` and `nsdiffs()`. Verify tests/options and short-series/missing-value behavior in the pinned 1.44.0 API. Expose KPSS/ADF/PP and seasonal tests, maximum differencing, and return the library's suggested d/D without reimplementing tests. Add Node and localized Playwright coverage.


## Stationarity and differencing — verified checkpoint (2026-12-12)

- Current branch: `work/vue3-dashboard-foundation`; PR #1 remains draft and unmerged. Never modify/push `main`; do not merge PR #1 without explicit authorization.
- Verified source head: `515e0a9666eb37ce76fd75e42f2a2dbc71c2228d`; documentation updates follow this checkpoint.
- Guided analysis uses rStats.js `ndiffs()` (KPSS/ADF/PP, alpha, level/trend, max d) and `nsdiffs()` (seasonal strength/OCSB, max D). Missing observations are omitted by the library tests; gaps are not interpolated. At frequency 1, seasonal differencing is skipped.
- Results display d/D suggestions, tests, omitted-missing counts and interpretation caveats. The user can explicitly apply d/D/frequency/data columns to the manual ARIMA form; this changes no fitted model automatically.
- Node tests, Vite build, 47/47 Playwright tests, Pages artifact upload, and GitHub Pages deployment passed in run `48943858566`. Build job `150534979357`; deploy job `150535282759`.
- Stationarity/differencing guidance is complete and deployed.

### Next autonomous task

Extend rolling-origin validation to ARIMA. Audit pinned rStats.js `forecastArima()`, `autoArima()`, and their forecasting result APIs. Integrate them as selectable callback model families for `tsCV()`, keeping all fitting and accuracy calculations in rStats.js. Add manual/automatic model options, seasonal orders, reference Node tests, and localized Playwright coverage.


## Manual ARIMA rolling-origin validation — verified checkpoint (2026-12-12)

- Current branch: `work/vue3-dashboard-foundation`; PR #1 remains draft and unmerged. Never modify/push `main`; do not merge PR #1 without explicit authorization.
- Verified source head: `ec036c8277f8f43410bb0e10e58f95030a837e60`; documentation updates follow this checkpoint.
- Rolling-origin validation now supports ETS and manual ARIMA. ARIMA uses rStats.js `forecastArima()` plus `forecastFromArima()` inside `tsCV()`; it exposes p/d/q, P/D/Q, method, mean/drift, frequency, horizon, and initial window.
- ARIMA CV requires complete data; ETS CV retains its missing-value support. Horizon-specific metrics are scored by rStats.js `accuracy()`.
- Node tests, Vite build, 47/47 Playwright tests, Pages artifact upload, and GitHub Pages deployment passed in run `48944430048`. Build job `150536812122`; deploy job `150537265650`.
- Manual ARIMA rolling-origin validation is complete and deployed.

### Next autonomous task

Add automatic ARIMA rolling-origin validation using rStats.js `autoArima()` and `forecastFromArima()`. Bound each origin's search by default and expose the information criterion, stepwise/exhaustive mode, model count/order bounds, unit-root and seasonal tests, stationary constraint, and mean/drift permissions. Verify runtime, short-prefix failures, and the resulting `tsCV()` missing rows; add Node and localized browser tests.


## Automatic ARIMA rolling-origin validation — verified checkpoint (2026-12-12)

- Current branch: `work/vue3-dashboard-foundation`; PR #1 remains draft and unmerged. Never modify/push `main`; do not merge PR #1 without explicit authorization.
- Verified source head: `7bfa2d110670b964a1470389c835f4d3a62dd5a8`; this documentation checkpoint follows the implementation and verification.
- Rolling-origin validation now supports ETS, manual ARIMA, and automatic ARIMA. Automatic mode calls rStats.js 1.44.0 `autoArima()` at each origin, then `forecastFromArima()`; all fitting and forecasting remain in the engine.
- Search is bounded by default. GUI exposes AICc/AIC/BIC, stepwise/exhaustive selection, model count, nonseasonal/seasonal order bounds, differencing limits and tests, alpha, stationary restriction, mean/drift permissions, and Box–Cox.
- rStats.js `tsCV()` catches a failed origin fit/forecast and records missing forecasts for that origin. The UI separately leaves early origins missing until the configured initial window. The initial fit supplies the MASE scale; `accuracy()` calculates horizon-specific metrics.
- The result explicitly identifies automatic model selection, and that label remains reactive when switching among the eight supported locales. Node tests cover bounded automatic selection, forecast shape, horizon accuracy, and failed-origin behavior; Playwright covers automatic mode and Japanese localization.
- GitHub Actions run `48946737449` (build, Node tests, Vite build, browser suite, Pages artifact, deployment) succeeded. Run `48946741254` also passed the build and browser suite; its deploy job was correctly skipped for the pull-request event.
- Automatic ARIMA rolling-origin validation is implemented and deployed.

### Next autonomous task

Add guided ARIMA residual diagnostics to the ARIMA forecasting result. Use the pinned rStats.js 1.44.0 `checkresiduals()`, `armaCoefficients()`, `acf()`, `pacf()`, and `accuracy()` APIs. Confirm the model degrees-of-freedom contract and residual missing-value behavior; render Ljung–Box results, in-sample accuracy, and ACF/PACF plots. Do not recalculate any diagnostic statistic in Studio. Add reference Node tests and localized Playwright coverage.


## ARIMA residual diagnostics — verified checkpoint (2026-12-12)

- Verified implementation head: `1d86f5ab6e58e207c72732176be5bc5bea05e8f0`.
- ARIMA results now include Ljung–Box diagnostics, in-sample forecast accuracy, residual ACF, and residual PACF. All numerical results are produced by the pinned rStats.js 1.44.0 engine.
- The Ljung–Box test uses `checkresiduals()` with ARMA degrees of freedom calculated from the first four `fit.arma` entries (p + q + P + Q). The internal `armaCoefficients()` helper is not exported by the public timeseries entry point, so Studio deliberately does not import it.
- Accuracy uses `accuracy({ y: fit.series, fitted: fit.fitted }, { frequency })`. ACF/PACF use the fitted residuals with `naAction: 'pass'`; the engine's missing-pair policy is preserved. Diagnostic failures are isolated so they do not discard an otherwise successful forecast.
- Node coverage checks the Ljung–Box df, in-sample accuracy, ACF/PACF lengths, and a seasonal ARIMA fixture with finite residual correlation values. Playwright verifies both charts, diagnostic labels, and Japanese localization.
- GitHub Actions run `48947497861` passed Node tests, Vite build, browser tests, Pages artifact upload, and deployment. Run `48947501227` also passed Node tests, build, and browser tests.
- ARIMA residual diagnostics are implemented and deployed.

### Next autonomous task

Build a forecast benchmark/comparison workflow. Audit the pinned rStats.js 1.44.0 signatures for `meanf`, `rwf`, `naive`, `snaive`, `ses`, `holt`, `hw`, `thetaf`, `stlf`, `accuracy`, and `dmTest`. Provide a GUI to select baseline methods, training/holdout split, seasonal frequency, forecast horizon, and method-specific options. Keep all model fitting, forecasts, accuracy, and Diebold–Mariano tests in rStats.js; show horizon-aware comparisons and clearly handle methods that cannot fit the selected data.


## Rolling-origin baseline forecast comparison — verified checkpoint (2026-12-12)

- Verified implementation head: `e3bc497843c513688efddafb78d692df1030b8b7`.
- Added a dedicated comparison workflow for `meanf`, `rwf`, `naive`, `snaive`, `ses`, `holt`, `hw`, `thetaf`, and `stlf`. Each method is refitted at every rolling origin using the same initial window; future forecasts and prediction intervals are also shown.
- Method-specific GUI options include drift, SES alpha and initialization, Holt damping/exponential trend, Holt–Winters seasonal type/damping/initialization, frequency, horizon, and interval level.
- Per-horizon accuracy is calculated by rStats.js `accuracy()`; model comparisons use rStats.js `dmTest()` with the selected reference, alternative, and loss power. The DM test receives the longest consecutive common finite error segment, avoiding compression of internal gaps; it is skipped when the common segment is too short for the requested lead.
- Rolling errors are produced by rStats.js `tsCV()`. Failed model fits remain missing at their origins; one method's failure does not abort other methods. The result reports partial/unavailable methods and warnings.
- Added a localized synthetic monthly example and translated controls/results across all eight supported locales.
- Node tests exercise all nine forecast methods, rolling-origin errors, horizon-specific accuracy, and DM comparisons. Playwright covers the full workflow and Japanese localization.
- GitHub Actions run `48948634442` passed Node tests, Vite build, browser suite, Pages artifact upload, and deployment. Run `48948639566` passed the pull-request build and browser suite (deployment skipped as expected).
- Forecast model comparison is implemented and deployed.

### Next autonomous task

Audit and implement spectral analysis for time-series data. Start with the pinned rStats.js 1.44.0 `spec.pgram()` and `spectrum()` declarations and implementation. Expose all documented options in the GUI (including taper, detrending, demeaning, smoothing spans, fast/FFT choice, and log/plot settings where supported), plot the returned spectrum using engine-provided data, and report dominant frequencies/periods without recalculating spectral statistics in Studio.


## Spectral analysis — verified checkpoint (2026-12-12)

- Added a spectral-analysis workflow using the pinned rStats.js 1.44.0 APIs: `specPgram()`, `spectrum(method: "ar")`, `cpgram()`, and `kernel()`.
- Periodogram controls expose frequency (including fractional values), taper, zero padding, fast FFT length, demeaning, detrending, all four missing-value actions, and smoothing via raw periodogram, spans, Daniell/modified-Daniell/Dirichlet/Fejér kernels, or custom symmetric coefficients.
- AR-spectrum controls expose estimator (Yule–Walker, Burg, OLS, MLE), order including AR(0) or automatic selection, and number of frequency points.
- Multiple numeric series can be analyzed together with pairwise squared coherency and phase. Cumulative periodograms are computed separately per selected series. Dominant frequency and reciprocal period are reported from the engine's spectral density.
- Results visualize density, coherence, phase, and cumulative periodogram confidence bands. Log scaling is a presentation-only transform; all spectral estimates come from rStats.js.
- The cumulative-periodogram UI explicitly notes the engine's missing-value behavior (dropping missing observations). For `specPgram`, the four `naAction` choices are passed through unchanged.
- Added deterministic two-series monthly example, unit tests for periodogram, kernel smoothing, AR spectrum, cumulative periodogram, and missing-value policies, plus Playwright coverage for multivariate output and Japanese localization.
- Fixed the run-button allowlist so the new analysis can execute. GitHub Actions run `48950028682` passed Node tests, production build, browser suite, Pages artifact upload, and deployment. Run `48950032801` passed PR checks with deployment skipped.
- Verified branch head: `28da3f37820106758964a26bbbf13cecdcf7f277`. Spectral analysis is deployed.

### Next autonomous task

Extend forecast model comparison with Croston-family intermittent-demand forecasting. Audit and expose the exact `croston()` options (including method type `croston` / `sba` / `sbj`, alpha, horizon, and intervals), validate nonnegative demand data, isolate failures within rolling-origin evaluation, add a sparse/intermittent synthetic example, and test the bias-corrected variants. Do not treat ordinary continuous-series accuracy as a substitute for an intermittent-demand example.


## Croston-family intermittent-demand comparison — verified checkpoint (2026-12-12)

- Added Croston, SBA, and SBJ as selectable methods in the rolling-origin forecast comparison. The three GUI choices call the pinned rStats.js 1.44.0 `croston()` API with `type: "croston"`, `"sba"`, or `"sbj"`; the shared smoothing parameter alpha is configurable from 0 to 1.
- Exposed the common forecast horizon and included each variant in the same rolling-origin `tsCV()`, per-horizon `accuracy()`, and pairwise Diebold–Mariano comparison workflow as the existing baseline methods.
- Croston has a strict data guard in Studio: all observations must be present, finite, and non-negative; at least two non-zero demands must occur in the full series and in the initial training window. Rolling origins where the training data do not yet contain two demands are naturally isolated by rStats.js `tsCV()` as missing forecasts rather than aborting other origins.
- The rStats.js Croston API returns point forecasts only and has no prediction-interval output. The results table leaves interval cells blank and displays an explicit localized note; Studio does not fabricate intervals.
- Added a deterministic 60-month intermittent-demand dataset with sparse non-zero demand events, a dedicated load-example action, and a comparison preset using naive + all three Croston variants.
- Added unit tests for the Croston/SBA/SBJ correction factors, alpha boundaries, insufficient demand, missing input, constant multi-step forecasts, and rolling-origin error isolation. Added Playwright coverage for all three methods, interval disclosure, and Japanese localization.
- Translated new controls, validation guidance, and interval disclosure into all eight supported locales.
- GitHub Actions run `48951379246` passed PR Node tests, production build, and browser suite. Push run `48951375816` passed the same checks and GitHub Pages deployment.
- Verified implementation head before this documentation update: `42f1022eee4fb6e8ffdd0d21c0d7b058a9c296d8`. Croston-family intermittent-demand comparison is deployed.

### Next autonomous task

Add the rStats.js `tslm()` trend/season regression forecast to the rolling-origin comparison. Audit its exact options and returned forecast method, expose trend and seasonal-dummy toggles plus frequency, preserve prediction intervals from `fit.forecast()`, and handle missing observations / singular seasonal designs as method-specific failures. Add a deterministic trend-plus-season synthetic example and test the fitted/forecast contracts and horizon-specific comparison.


## TSLM trend/season regression forecasting — verified checkpoint (2026-12-12)

- Added `tslm` to the shared rolling-origin model comparison using the pinned rStats.js 1.44.0 `tslm()` API. Each fold fits a regression model and calls the returned `fit.forecast(h, [level])` method; forecasts and prediction intervals are preserved from the engine.
- GUI exposes the documented TSLM options: frequency (shared comparison setting), linear trend on/off, and seasonal dummy effects on/off. Seasonal TSLM is rejected when frequency is 1 or below; method-specific rank/fit errors are isolated by `tsCV()` and the direct forecast failure is reported independently.
- Added a deterministic 60-month trend-plus-season series and a dedicated example preset comparing `meanf`, `naive`, and `tslm`.
- Added tests for full trend-plus-season coefficients, trend-only and season-only specifications, invalid seasonal frequency, prediction intervals, and rolling-origin horizon accuracy / DM comparison.
- Added Playwright coverage for the TSLM preset, six future forecasts with lower/upper intervals, and localization. Updated the baseline comparison fixture for the additional default model.
- All new TSLM guidance and controls are translated across the eight supported locales.
- GitHub Actions run `48952318738` passed PR Node tests, Vite build, and browser suite. Push run `48952315386` passed the same checks and GitHub Pages deployment.
- Verified implementation head before this documentation update: `bb1559d82cae08a1b38afdbe5b765a8401e2e09d`. TSLM comparison is deployed.

### Next autonomous task

Extend rolling-origin comparison to the existing ETS model family. Audit `ets()` and `forecastEts()` options and fit-result contracts in rStats.js 1.44.0; add an ETS selectable method with model/damping/information-criterion/estimation-criterion controls (only the documented options relevant to fitting), preserve engine prediction intervals, and isolate fit failures per origin. Add a deterministic seasonal/trend dataset comparison and tests. Do not duplicate Studio's standalone ETS UI; share the same underlying options and maintain the standalone workflow.


## ETS rolling-origin comparison — verified checkpoint (2026-12-12)

- Added ETS as a selectable model in the shared rolling-origin comparison, implemented with rStats.js 1.44.0 `ets()` plus `forecastEts()` at every origin and for the final horizon.
- Reused the standalone ETS controls so the comparison exposes the complete documented fit/forecast configuration: model code (including automatic ZZZ), damping, information criterion, estimation criterion, nmse, Box–Cox lambda, fixed alpha/beta/gamma/phi, additive-only, multiplicative-trend allowance, restriction toggle, bias adjustment, simulation path count, and seed. Frequency, horizon, and interval level use the shared comparison controls.
- Added method-specific validation for model code, damped trend compatibility, multiplicative/Box–Cox positivity, nmse, fixed parameters, and simulation path/seed values. Seasonal ETS requires at least two seasonal cycles in the initial window. Failed origins remain isolated by `tsCV()`.
- Forecast output retains engine lower/upper prediction intervals. Result tables now display the fitted engine model name (for example, ETS(A,A,A)) alongside the selected method ID.
- Added a dedicated ETS comparison preset using the existing synthetic monthly ETS data, with a fixed additive error/trend/season model for reproducible browser coverage.
- Added tests for fit/forecast identity, interval ordering, fixed smoothing parameters, Box–Cox, deterministic seeded forecasts, rolling-origin horizon accuracy, DM comparison, and rejection of impossible multiplicative/non-finite options.
- Added Playwright coverage for six forecast horizons and lower/upper prediction intervals. CI browser workers are capped at two to avoid CPU contention among multiple computational forecast workflows.
- GitHub Actions run `48953750255` passed PR build/browser checks; push run `48953744770` passed Node tests, production build, browser suite, and GitHub Pages deployment.
- Verified implementation head before this documentation update: `c0760a9f08f53f785a8ed8fd94ccb2d821c13476`. ETS comparison is deployed.

### Next autonomous task

Add fixed-order ARIMA and automatic ARIMA as selectable rolling-origin comparison methods. Audit the exact `Arima()`, `autoArima()`, and `forecastArima()` contracts; expose nonseasonal and seasonal orders, drift/mean handling, stepwise/approximation/search bounds for auto selection, and preserve prediction intervals. Reuse existing standalone ARIMA option states where possible. Validate seasonal period and data requirements; isolate model-selection failures by origin. Add a synthetic ARIMA comparison example and tests for both fixed and automatic models.


## Fixed and automatic ARIMA rolling-origin comparison — verified checkpoint (2026-12-12)

- Added separate selectable `arima` (fixed order) and `auto-arima` methods to the shared rolling-origin comparison.
- Fixed ARIMA exposes p,d,q and P,D,Q; seasonal frequency; estimation method; mean/drift handling; an automatic/yes/no constant-term control; optional automatic Box–Cox transformation; and bias adjustment.
- Automatic ARIMA exposes information criterion, stepwise search, approximation, seasonal search, start p/q/P/Q, maximum p/q/P/Q/order/d/D, unit-root and seasonal tests, test alpha, stationary mode, allow-mean/drift, optional fixed d/D, Box–Cox, and bias adjustment.
- Both methods refit independently at each rolling origin and use `forecastFromArima()` for point forecasts and prediction intervals. The comparison rejects missing observations for ARIMA methods and validates seasonal period/order and search bounds before fitting.
- The worksheet does not yet provide future values for external regressors, so `xreg`/ `xregNames` are explicitly disclosed as not included; this is the next extension rather than silently fitting an incomplete regressor model.
- Added a deterministic 48-month ARIMA example and a dedicated preset comparing naive, fixed ARIMA, and automatic ARIMA.
- Added unit tests for fixed and automatic fit contracts, search trace, seasonal period, interval output, rolling-origin errors, horizon accuracy, and DM comparison. Added Playwright coverage for both ARIMA variants and interval output.
- GitHub Actions run `48955093039` passed PR Node tests, production build, and browser suite. Push run `48955088781` passed the same checks and GitHub Pages deployment.
- Verified implementation head before this documentation update: `2d3c9da7d3de78d60d453a08114867d8acc7a196`. Fixed and automatic ARIMA comparison is deployed.

### Next autonomous task

Add external-regressor (xreg) support to fixed and automatic ARIMA comparison. Let users select numeric worksheet columns as regressors and provide a future regressor matrix with one row per forecast horizon. For rolling-origin validation, slice historical regressors by training length and use the observed next-horizon regressor rows; for final forecasts, validate the user-supplied future matrix dimensions and finiteness. Pass matching `xreg`/ `xregNames` to fitting and forecasting, test both ARIMA modes, and make the absence of future regressors an explicit validation error when regressors are selected.


## ARIMA external-regressor comparison — implementation checkpoint (2026-12-12)

- Added worksheet-column selection for numeric external regressors shared by fixed-order ARIMA and auto.arima comparison methods.
- Rolling-origin folds fit with each selected regressor's historical prefix and forecast using the observed next-horizon regressor rows. Final forecasts use a user-entered future matrix with exactly one finite row per forecast step and one column per selected regressor.
- Passes matching `xreg` and `xregNames` to rStats.js `forecastArima()` / `autoArima()`, and future `xreg` to `forecastFromArima()`. Studio does not calculate regression coefficients or forecasts.
- Added a deterministic 48-month example with Marketing and Price regressors, engine-level Node tests for fixed/automatic fitting and rolling-origin slicing, and Playwright coverage of the full GUI workflow.
- Tightened input validation: numeric ID columns cannot be selected as regressors; incomplete historical columns and malformed future matrices are rejected. Blank rows inside the future matrix are no longer silently discarded. Localized the corrected xreg workflow guidance in all eight supported locales.
- Source commits: `e6679e67d04120077b5481f0231d941d9af1d0bf`, `cb2af1ebf5addc960ee3becab1ab76e2c8cc0c7b`, `dc29277791bb336face84b40b327f6b26775ed66`, `23676552e509918b44f90c5d7eccd3f0c88b163f`.
- GitHub Actions push run `48958284442` was pending at checkpoint time. Do not call this milestone CI-verified until Node tests, production build, full Playwright suite, and Pages deployment all pass.

### Next autonomous task

Continue the API Workbench completeness work identified in `DEVELOPMENT_PLAN.md`: audit the declaration-driven metadata for nested option objects and discriminated unions, then implement type-aware nested editors where they preserve the exact rStats.js 1.44.0 input contract. Keep the generic typed key/value editor and raw JSON editor as lossless fallbacks. Add representative round-trip and execution tests for nested objects, union branches, optional fields, and malformed inputs; keep statistical calculations in rStats.js.


## Optional and nested API option controls — implementation checkpoint (2026-12-12)

- The declaration-driven API Workbench now exposes an explicit enable/omit checkbox for optional option fields. Unchecked fields are absent from the options object, so rStats.js retains authority over defaults; checked fields are initialized with a type-appropriate value or the declared default.
- Optional nested objects can be enabled as empty objects and their optional child properties edited independently. Removing the last child cleans up the now-empty parent object. This preserves the distinction between an omitted option and an explicitly supplied false, zero, empty string, null, array, or object value.
- The optional-option label is localized in all eight supported UI locales.
- Added Playwright coverage for enabling an optional boolean option, executing pnorm with it, omitting it again and re-executing, plus round-tripping a nested SmoothSplineControl option using only declared child fields.
- Source commits: `c0640b48f76f30d4a932ba5354edefa68763856e`, `4fb32f076e684bf6a847ac8e69d4b02f7024eba9`, `790bf93f7222a982addf4cebce94fa8d46bfb828`, `4189eab27bed961e0ddf403ffc107ce29b1aa74a`, `4b857a1e615f684857d7ea3da43973e5fba8d04f`, `2f32fc9ca7c7a74d586d2240bb353550bfe7cf15`.
- The initial push run `48959887129` passed Node tests and production build before being superseded by the localization/test-selector correction. Latest push run `48960092276` is pending; do not claim browser-suite or deployment verification until it completes.

### Next autonomous task

Audit the remaining union-shaped option declarations from the pinned rStats.js 1.44.0 generator report. Implement a typed branch selector only for unions whose branches can be proven from declarations (especially discriminated object unions with a common literal discriminator). Preserve the original JSON editor for ambiguous scalar/array/opaque unions. Add parser/schema tests, UI round-trip and malformed-input tests, and at least one real engine execution test. Never guess a union branch or silently coerce between types.


## Declaration-proven discriminated unions — implementation checkpoint (2026-12-12)

- Added a declaration parser for inline object unions. It promotes a union to a typed branch editor only when every branch has the same discriminator property, each branch declares exactly one string-literal value for it, and all values are unique.
- Generated option metadata retains the discriminator, branch values, and recursively resolved branch fields. Overload merging combines fields by branch value and falls back to generic JSON if discriminator metadata conflicts.
- API Workbench displays a branch selector, initializes the selected branch with its discriminator, and exposes only the declared fields for that branch. Changing branches resets branch-specific values rather than carrying stale properties across incompatible shapes.
- Ambiguous scalar, array/tuple, named/opaque, and other unions remain on the lossless JSON editor. No type coercion or inferred branch is applied.
- Added unit tests for valid unique discriminators and rejection of overlapping/non-literal candidates. Added Playwright coverage for optional-option execution/omission, nested option round-trip, and malformed JSON rejection.
- Source commits: `32c1db189499510ce14f5b02f2d6233e5ead49ab`, `e5eb9cfb0eac14662b7b0b8262128051fe1ddca4`, `c77512b18cd30e3e4fd9d9af9986ee230ef38ba1`, `9d213824c8d6c5035beeadaa17c4f348a510f38e`, `df0131fcd8f9990ea43a09bb60934daaaa81b6c3`, `b6d1dace757dda495697782406478853a0b5b00d`.
- GitHub Actions run `48960302546` passed Node tests and production build; browser tests and Pages deployment were still running at the checkpoint. PR run `48960306942` had also passed Node tests/build and was running browser tests. Do not mark the milestone fully verified until both browser suites and the push deployment pass.

### Next autonomous task

Inspect the generated 1.44.0 metadata report for actual discriminated-union occurrences and add a browser test against a real exported method if one exists. Verify branch switching, nested branch fields, optional omission, raw-JSON round-trip, and engine execution. Then classify the remaining 545 union-shaped JSON fields by actual declaration shape and improve only cases whose alternatives can be represented losslessly; keep the generic JSON fallback for all ambiguous unions. Update the inventory counts and capability documentation from generated evidence.


## Declaration-driven union audit and primitive union controls — checkpoint (2026-12-12)

- Audited the pinned rStats.js 1.44.0 declaration metadata. No real exported option field is a discriminated object union with a common unique string-literal discriminator; the discriminator-based editor is retained as a safe future-proof capability, but there is no real API to use for a branch-editor engine test yet.
- Added lossless controls for nullable number/string/boolean fields, scalar-or-array number/string fields, Sample-or-column-name inputs, boolean-or-number and boolean-or-numeric-vector inputs, number-or-string inputs, and nullable string-or-array inputs. Numeric literal unions now use selects with numeric values preserved as numbers.
- Open string intersections such as `Alternative | (string & {})` use free-text input with declaration-derived datalist suggestions. The input remains unrestricted, preserving the open string contract rather than turning suggestions into a closed select.
- Real API examples are covered by metadata/E2E tests: `powerTTest.n`, `poissonTest.T`, `powerTTest.alternative`, `lblTest.alternative`, `survfit.ctype`, `aov.weights`, `prcomp.center`, `density.bw`, `qcc.stdDev`, and `contrast.by`. The `poissonTest` formula execution is also covered.
- The first union audit checkpoint found 153 unique remaining JSON union fields across 70 declaration types after nullable/scalar-array/open-string/numeric-literal promotion. A further conservative pass now handles additional mixed branches; exact post-pass counts must be taken from the latest CI generator output.
- `npm test` and production build passed on commit `edb56b7460570b7773943ad180fd8bdd6376c6d5`; its browser job was cancelled by the next push. The latest full successful Pages workflow is `48961753132` (all Node tests, build, browser tests, artifact upload, and deploy passed) but it predates the newest mixed-union extension. Latest workflow `48962834948` for branch head `3eef0334d5734b93d7020a63d712da18fad18c91` was pending when this checkpoint was written; recheck it before claiming current-head verification.
- Continue only with declaration-proven lossless patterns. Keep nested arrays, nullable array elements, opaque named unions, and complex object/scalar unions on JSON until their exact runtime representation can be represented without coercion.

### Next autonomous task

Verify the latest-head workflow. Fix any metadata, UI, or browser failures. Once green, update the inventory with the final generated option-kind/union counts, then continue auditing the remaining union types for a small number of safe, high-value editor patterns. Keep HANDOFF.md and PROGRESS.md synchronized after each completed milestone.


## Sample alias resolution and overload merging — checkpoint (2026-12-12)

- Added declaration-following for simple named type aliases. `Sample` is resolved through its import to the declared numeric-vector representation; it is not guessed from the name.
- Added lossless overload-kind merging where a narrower signature and a wider signature form an already-supported primitive union. `lm.weights` now merges `Sample` and `Sample | string` as `numberArrayOrString`. The nullable-item vector overloads in `survfit.weights`, `coxph.weights`, and `survreg.weights` remain JSON because representing their nullable elements as ordinary numeric arrays would be lossy.
- Latest pinned 1.44.0 generator audit: 2,932 option-field occurrences; 2,541 unique method/option-key fields; 18 nested-object fields. Kinds per overload: number 851, boolean 582, JSON 323, select 430, array 239, nullableBoolean 2, string 234, numberOrArray 64, numberArrayOrString 15, record 16, nullableNumber 90, stringOrArray 28, object 18, numberOrString 15, booleanOrNumber 9, booleanOrArray 6, nullableString 4, numberOrBoolean 2, nullableStringOrArray 4.
- Remaining JSON shape counts: union 112, array/tuple 87, record/map 66, named/opaque 54, indexed-access 4. The declaration audit reports 104 unique remaining JSON union fields across 58 declaration types. Six overload-kind conflicts remain; only `lm.weights` is promoted to a safe union editor, while conflicts involving nullable-item arrays and mixed/opaque forms remain JSON.
- Latest full workflow `48965112048` passed: Node tests 74/74, production build, browser smoke tests, Pages artifact upload, and deploy. No merge or push to `main` was performed.

### Next autonomous task

Continue the 104-field union audit from actual declarations. Prioritize `EffectSize | null`, `DensityKernel | string`, `ContrastMethod | readonly ContrastMethod[]`, `boolean | readonly string[]`, and `string | false | null`. Promote only cases whose aliases and element shapes can be proven lossless. Then update the generated inventory counts and this handoff again. Keep `number | readonly (number | null)[]`, nested arrays, mixed string/number arrays, and matrix/data-frame unions on JSON unless an editor can preserve their full semantics.


## API option Union audit continuation — 2026-12-12

Current branch remains `work/vue3-dashboard-foundation`; PR #1 remains draft. Never push to `main` or merge the PR without explicit authorization.

- Baseline audit is saved in `docs/API_UNION_AUDIT.md`: 104 unique option fields across 58 remaining JSON union declaration types (generator baseline run `48965112048`).
- Batch 1 implements declaration-proven controls for string-literal alias-or-array unions (`ContrastMethod`, `AovEzEffectSize`, `RmaCorrectionTo`, `RmaMvStruct`, `XlsxColType`), `DensityKernel | string`, boolean/string arrays, boolean arrays, `string | false | null`, number/string-literal unions, and imported `Sample` vector alternatives.
- `Sample` was checked against the exact rStats.js v1.44.0 declaration: `readonly number[] | Float64Array`. The Studio's ordinary numeric-array editor is a valid representation of that vector type. Heterogeneous and nullable-element vectors remain JSON.
- Tests added: union classifier tests, generated metadata tests for alias suggestions and kinds, direct rStats.js execution of `pwrTTest({ n: 20, d: "small" })`, and Playwright coverage for string and boolean arrays.
- The previous latest-head CI failure `48966657136` was one assertion: `emmeans/contrast.interaction` was JSON instead of `stringOrArray`. The generator's alias-array resolver was updated to follow aliases and attach suggestions after the type has been classified.
- Latest docs checkpoint commit: `fc7bd258e9bfd014b4d32e5a156e5c03615a77c6`. Full CI for the current branch head has not yet been confirmed.

### Resume sequence
1. Fetch PR #1 head SHA with `get_pr_info`; check push and pull-request Actions runs for that exact SHA.
2. If CI fails, inspect the job log and fix the specific failing declaration/parser/UI contract. Do not infer success from earlier runs.
3. Once green, read the generator's `Unique JSON union option fields by declaration type` output and update exact counts in the audit and inventory.
4. Continue with safe remaining aliases and mixed literal/vector unions. Add schema, UI round-trip, malformed-input, and real-engine tests for each batch.
5. Preserve JSON fallbacks for all shapes that cannot be edited without semantic loss. Keep the audit log and this handoff synchronized after each batch.


## API option Union audit — batch 2 resume checkpoint (2026-12-12)

- Full audit inventory and dispositions: `docs/API_UNION_AUDIT.md` (baseline 104 fields / 58 declaration types; exact reduced counts await current-head generator output).
- Batch 1: safe closed string alias arrays, open DensityKernel string, boolean/string and boolean/boolean arrays, nullable string/false, numeric string-literal unions, imported Sample vector unions.
- Batch 2: numeric scalar/string literal/vector `numberStringOrArray`; string-literal/numeric-vector unions; alias-verified `Sample` with `"ls" | "lts"`; mixed literal selects for `LmerAnovaType | 1 | 2 | 3`, `GlmAnovaTest | false`, and boolean plus numeric literals; open-string aliases `DistMethod | string` and `HclustMethod | string`.
- UI and metadata tests added, including Playwright branch switching and mixed-primitive value preservation. A direct rStats.js execution test uses `pwrTTest({ n: 20, d: "small" })`.
- Conservative JSON fallbacks remain for mixed `GeeId`/`GroupLabel` vectors, matrix/data-frame/family-spec unions, callbacks, tuples, nullable-element arrays, and nested matrices.
- Latest docs checkpoint commit: `03a3d174e7422d582c416ab050f84b48b7e12578`. Current-head Actions is pending; verify latest PR head, then fix failures before proceeding. Do not claim completion until the complete 104-field inventory has been reconciled against the regenerated audit and all current-head checks pass.


## API Union audit — batch 3 checkpoint (2026-12-12)

- Batch 3 collapses `readonly [number, number] | readonly number[]` to the equivalent numeric-array editor for `bs.boundaryKnots` and `ns.boundaryKnots`; a fixed tuple is a subset of the vector branch. Numeric item typing is explicit.
- Added classifier and metadata assertions for both methods.
- Latest source commit before this documentation checkpoint: `34cb2e3085e8c870ef81be90324e1b10f3668a9d`; latest docs checkpoint: `b99b9d83750dc5b1b7d808c87737757ea47d50ab`.
- Recheck current-head push and PR workflows. Prior head `33f6a871b125f281239c8aa0daf190c6b23a83c5` passed push tests/build/browser/deploy; PR browser job was still in progress. Do not mark the current head verified until it completes.



## API option Union audit — COMPLETE (2026-12-12)

The requested audit is complete. Do not restart the baseline audit.

- Baseline: 104 unique option fields across 58 declaration types; 112 raw union occurrences.
- Final: 54 unique JSON-fallback union fields across 27 declaration types; 58 raw union occurrences.
- 50 unique fields were promoted to declaration-aware typed controls. The two spline boundary-knot tuple/vector unions were also safely collapsed to numeric arrays because the tuple branch is a subset of the vector branch.
- Complete remaining-field inventory and per-type rationale: `docs/API_UNION_AUDIT.generated.json` and `docs/API_UNION_AUDIT.md`.
- Updated overall API snapshot and kind counts: `docs/RSTATS_API_INVENTORY.md`.
- All remaining JSON unions are intentionally retained for heterogeneous/nullable arrays, matrices and data frames, callbacks, tuples, and structured object alternatives. The JSON editor preserves the full API contract.
- Source implementation head `a678741c937e7a28e7431ccd01df2c0e887ebfa3` passed push run `48970036378` (Node tests, Vite build, Playwright, Pages deployment) and PR run `48970039913` (Node tests, build, Playwright).
- The branch is still `work/vue3-dashboard-foundation`; PR #1 is draft and unmerged. Never merge or push to `main` without explicit authorization.

### If continuing later
1. Check current PR head and latest Actions after the documentation-only commits.
2. Do not convert the 54 remaining JSON unions unless a dedicated editor can preserve every branch exactly.
3. If implementing such editors later, prioritize per-item nullable/mixed primitive arrays, fixed tuples, matrix inputs, and structured family/scope objects, with declaration, round-trip, malformed-input, and real-engine tests.


## Next-session master plan — 2026-12-13

- Read and follow [`docs/NEXT_WORK_PLAN.ja.md`](docs/NEXT_WORK_PLAN.ja.md) for the prioritized remaining work, acceptance criteria, and next-session startup instructions.
- The 104-field Union option audit is complete; do not repeat it. See `docs/API_UNION_AUDIT.md` and `docs/API_UNION_AUDIT.generated.json`.
- Baseline HEAD for the plan: `5db8ff3f3dfa01fe06eba2d2c5c578830e66fd7d`. Both push run `48970439082` and PR run `48970443391` passed on that HEAD. Always check for newer commits and workflow runs before resuming.
- Next planned work: Phase 0 current-head verification, then Phase 1A declaration metadata/runtime API parity. Keep PR #1 draft and do not merge or write to `main`.


## Continuation checkpoint — Formula overload/rest regression (2026-12-13)

- Working branch: `work/vue3-dashboard-foundation`; PR #1 remains Draft. Never modify `main` or merge.
- Test commit: `8bdd8160ab4013af072964f5c3b1dc92e42e8263` (`test: cover overloaded optional and rest Formula calls`).
- Added Node coverage for overloaded `descriptive.quantile`, optional `probs`, omitted-vs-explicit-`undefined` default semantics, explicit probability vectors, and real `linalg.cbind` rest-argument execution parity against the direct rStats.js call.
- CI runs for the test commit: push `48995288612`; pull_request `48995293718`. Node tests and Vite production build passed in both. At handoff update, browser smoke tests were still running; do not claim full CI success until both browser jobs finish and the push Pages deployment succeeds.
- Existing E2E coverage includes GUI/Formula optional-argument round-trip and rest-array `cbind` round-trip/execution.
- Immediate next action: poll the latest runs for the current branch head. If a browser suite fails, inspect the failed test/log and fix the underlying cause before proceeding.
- Then continue Phase 1A/1B/1C in order: metadata generation reproducibility and declaration/runtime drift; GUI/Formula parity and nested model identity; type-specific input semantics. Preserve JSON/Formula fallback, safe allowlist parser, and pinned engine.


## Continuation checkpoint — Phase 1A metadata reproducibility (2026-12-13)

- Current work branch remains `work/vue3-dashboard-foundation`; PR #1 remains Draft. No main push or merge.
- Implemented generator `--check` mode in commit `fe045facef199801a5868e75332e24ba2387b40d`; integrated `npm run check:api` after Node tests in `npm test` in commit `a531371a66c3fc62b57afade69d7e3ea5e5bbed3`.
- The check regenerates expected API metadata in memory from the pinned 1.44.0 declarations and byte-compares it with the generated runtime file. Normal `npm test` first runs existing `pretest` generation, then Node tests, then the reproducibility check.
- Existing tests already reconcile all 17 declaration entry points with runtime callable exports and require declaration signatures for every callable export, in addition to option/overload tests.
- Latest source HEAD at this checkpoint: `a531371a66c3fc62b57afade69d7e3ea5e5bbed3`. Push CI `48995679285`; PR CI `48995683897`. Both queued when checked. Confirm complete Node/build/browser results and push Pages deployment before marking the gate green.
- Progress details are appended to `PROGRESS.md`.
- Next: poll latest HEAD workflows. If green, continue Phase 1A declaration parser edge cases and Phase 1B null/false/zero preservation plus nested model identity. If failed, inspect logs and fix before proceeding.

## Phase 1B — Formula安全性・入れ子モデル連携テスト (2026-12-13)

- Current branch: `work/vue3-dashboard-foundation`; PR #1 remains Draft/open. Do not merge or push to `main`.
- Verified source HEAD `78ca018f02a239ba12a445cd0b52f1193f159ed6` and current PR head `3a3b284702ad1b787690372f21156ab90502597b` (one docs-only commit ahead; `docs/UI_SPECIFICATION.ja.md`).
- Added a regression test for Formula object keys `__proto__`, `constructor`, and `prototype`; the evaluator uses own data properties and must not mutate `Object.prototype`.
- Added Node and Playwright coverage for nested `confint(lm(...))`, confirming the fitted model passes directly into the downstream API call.
- Commits: `1f38e4ef741720f2e4753825db44a5f02c523cdb`, `78ca018f02a239ba12a445cd0b52f1193f159ed6`.
- Push run `48996392448`: build/test/browser smoke/Pages artifact/deploy all succeeded. PR run `48996397606`: build/test/browser smoke succeeded; deployment correctly skipped.
- Next: proceed to Phase 1C input-control semantics. Audit declared defaults vs omitted values, null/false/zero, typed arrays, JSON fallback, and malformed input. Keep GUI and Formula representations lossless; add small unit/E2E batches and checkpoint docs after each completed batch.


## Phase 1C checkpoint — Record / Formula safety (2026-12-13)

- Current source/test HEAD before this checkpoint: efadb00c200b20b8b0f0c727d08f03d83b39ccd8. Branch remains work/vue3-dashboard-foundation; PR #1 remains Draft/open. Do not merge or push to main.
- Record option editing now uses own-property writes for prototype-sensitive keys. Nested option path traversal checks own properties; JSON/object/boolean option updates use Object.defineProperty.
- Fixed isPlainValueNode: string and boolean literals had been incorrectly rejected by Number.isFinite, causing Formula-to-GUI restoration to silently replace a valid trailing options object with {}. The predicate now handles null, string, boolean, and finite number separately.
- Formula-to-GUI option restoration uses the AST source for JSON-compatible object values. Playwright regression covers ModelMatrix contrasts.__proto__ across GUI → Formula → GUI, including own-property and prototype assertions.
- Latest complete CI: push run 48999882328 passed Node tests, production build, browser suite, Pages artifact and deployment; PR run 48999886388 passed Node tests, build and browser suite (deployment skipped by design).
- Temporary diagnostic code used to identify the failure was removed before the passing HEAD. The regression assertions remain strict.
- Next: continue Phase 1C. Audit null/false/0 typed-union branch preservation, typed array edits, invalid JSON handling and recovery. Add only evidence-based fixes and keep JSON fallback lossless.


## Phase 1C checkpoint — Union branches and JSON recovery (2026-12-13)

- Source/test HEAD: 696f694455018e471d3127ad7275a60c668d58f7. PR #1 remains Draft/open; keep work on work/vue3-dashboard-foundation, do not merge or push main.
- Added Playwright GUI→Formula→GUI round-trip coverage for nullable null, numeric zero, and boolean false in a boolean-or-array union.
- Fixed stale validation errors: after malformed options JSON produces an error on Run, entering valid JSON now clears that JSON-specific error immediately. Added invalid→valid recovery test.
- CI: push run 49001834442 passed Node tests, build, browser suite, Pages artifact/deploy; PR run 49001841407 passed Node tests, build, browser suite (deploy skipped).
- Continue Phase 1C with typed array add/remove/edit round-trips, nested JSON fallback, blank/invalid numeric input, and malformed type cases. Preserve lossless fallback; do not force unsupported union shapes into lossy controls.


## Phase 1C checkpoint — typed array controls (2026-12-13)

- Source/test HEAD: 94ac87e486259310d6c006d535a50063904afef8. PR #1 remains Draft/open; work only on work/vue3-dashboard-foundation; no main push or merge.
- Extended numeric array tests for item editing, Formula round-trip, GUI restoration, and deletion. Added string-array Formula round-trip coverage.
- Fixed blank numeric array item UI desynchronization: a blank item is not a valid number, so on blur the existing valid value is restored visibly. Applied to both primitive-union arrays and declared typed arrays.
- CI: push run 49004132631 passed Node tests, build, Playwright, Pages artifact/deploy; PR run 49004137740 passed Node tests, build, Playwright.
- Next: finish Phase 1C with nested structured JSON fallback and malformed nested values, then transition to Phase 2 expert workflows with independent statistical validation. Do not mark analyses complete from API catalog presence alone.


## Phase 1C checkpoint — nested JSON fallback (2026-12-13)

- Source/test HEAD: 616f2b1685b09a06ccc15e8a7f250bbc3bbddeab. PR #1 stays Draft/open. Do not merge or push main.
- Added GLM link JSON-fallback coverage: malformed JSON reports a field-specific error; replacing it with a valid JSON string clears the stale error; GUI → Formula → GUI preserves the value.
- Numeric/string array add/edit/remove and Formula round-trips are covered. Blank numeric array values restore the last valid value on blur in both union and typed array editors.
- Latest CI: push run 49004983177 passed Node tests, build, browser suite, Pages artifact/deploy; PR run 49004987771 passed Node tests, build, browser suite. A previous unrelated ARIMA xreg E2E timeout did not reproduce on this latest head.
- Next: inspect remaining Phase 1C boundaries (DataFrame/formula/callback/file/model argument controls and unsupported JSON cases), then decide whether Phase 1 is complete. If complete, start Phase 2 expert workflow validation using the existing project priority list.


## Current-head verification — 2026-12-13 (resume here)

- Branch `work/vue3-dashboard-foundation`; current verified HEAD before this documentation commit: `e0a1e34a45c2ace590211a462aafd268d5325b26`.
- PR #1 remains open and Draft, unmerged. Do not merge, ready the PR, or write to `main`.
- Push run `49007717674` and PR run `49007723672` both passed on that exact HEAD; push included successful Pages deployment. `npm test` includes API metadata reproducibility check.
- Phase 0 current-head gate complete. Phase 1A and 1B are supported by existing implementation/tests. Phase 1C has coverage for DataFrame/formula/previous-model, nested model calls, callbacks, vectors/matrices, JSON fallback, records, typed arrays, null/false/zero and invalid-input recovery.
- **Open Phase 1C item:** file-byte argument UI is implemented but has no E2E fixture proving selected-file bytes reach a reader. `resolveArgument` converts `File.arrayBuffer()` to `Uint8Array`. Add a deterministic test/fixture and run full CI before closing Phase 1.
- No source code was changed in the current checkpoint; only progress/handoff documentation is being synchronized. See `PROGRESS.md` for detailed evidence.
- Resume steps: (1) inspect file-reader declaration and existing import reader path; (2) add a minimal deterministic test for file selection and byte conversion, without adding personal data or an invalid binary fixture; (3) run Node/build/Playwright and both push/PR workflows; (4) close Phase 1 only if the file path is verified; (5) start Phase 2 priority 1, distribution/descriptive analysis, with independent reference-value tests. Keep every milestone recorded here and in `PROGRESS.md`.


## Phase 1C file-byte argument checkpoint — 2026-12-13

- Added `src/services/fileBytes.js` and routed API Workbench file arguments through `readFileBytes()`, which validates File/Blob-like input and returns exact bytes as `Uint8Array`.
- Added `tests/file-bytes.test.js` for all-byte preservation (including high-bit bytes), empty files, and malformed/missing inputs.
- Source/test commit: `e89fa730346d1994266c1512aa5bf3992a68d2ad` (preceded by helper commit `d2ba1d8a420efef4ab01753cbed8e5016d4e619c` and integration commit `ed467a7b78848bb4d9014c9cb18534b9889383fc`).
- Push run `49023343262` and PR run `49023347222`: Node tests and build passed; Playwright was in progress at the time of this note. Confirm both full workflows and push Pages deployment before marking this checkpoint green.
- No valid binary fixture is added; format-specific fidelity belongs to Phase 4. After CI passes, close Phase 1C only for the API Workbench file-byte argument boundary, then begin Phase 2 priority 1 (descriptive/distribution workflows) with independent numeric reference tests.
- Keep PR #1 Draft and unmerged; do not modify or push to `main`.

## Phase 2.1 checkpoint — descriptive summary UI (2026-12-13)

- Source/test HEAD 16657dfdd372b5f8fc61b8deaa1b7747470f84a0; PR #1 remains Draft/open/unmerged.
- Worksheet summary now shows N, missing, invalid, mean, SD, median, min, Q1, Q3, max, IQR, MAD, skewness, excess kurtosis and Tukey 1.5×IQR outlier count. Dedicated Descriptives analysis also passes raw values into the summary so missingness is not filtered away before counting.
- Added 150k-value regression test for min/max without spread-argument limits, missing/invalid distinction, Tukey outlier fixture, and E2E coverage of all metrics plus Japanese localization.
- Added labels for all eight locales. English label corruption and locale-dependent E2E assumptions were fixed.
- CI on exact HEAD: push run 49026239182 passed build, Node tests, Playwright and Pages deploy; PR run 49026243680 passed build, Node tests and Playwright (deploy skipped).
- Do not treat Tukey fences as a formal outlier test. Remaining Phase 2 priority-1 work: normality testing, distribution fitting/diagnostics, and explicit warnings/interpretation.
- Next: implement a guided Shapiro–Wilk normality result with sample-size/constant-data guards, independently verify its numeric result against SciPy reference values, localize all eight languages, and add browser coverage. Then evaluate distribution-fit APIs and plots.

 
## Phase 2.1 checkpoint — normality and distribution diagnostics (2026-12-13)

- Branch `work/vue3-dashboard-foundation`; HEAD `f5998547eca9161ffa3bc9cce40b11df61e04817`; PR #1 remains Draft/open/unmerged.
- Shapiro–Wilk is wired into worksheet summaries and the dedicated Descriptives workflow. Guard n=3..5000 and constant samples; SciPy reference fixture and boundary tests are in `tests/normality.test.js`.
- p-value formatter in `src/services/statistical-format.js` prevents values below .001 from rounding to zero and respects locale decimal separators. Tests in `tests/statistical-format.test.js`.
- Density chart optionally overlays a dashed normal reference curve computed from sample mean/SD using rStats.js `dnorm`. It is explicitly a visual reference, not a fitted-distribution test. Labels exist in all eight locales.
- Existing density, ECDF and Q-Q plots use rStats.js plot data. E2E expanded to cover overlay toggle and Japanese label.
- rStats.js 1.44.0 exposes `distSummary` and distribution density/CDF/quantile functions but no general sample distribution-fitting estimator in its public distributions API. Do not claim MLE or formal distribution fitting is implemented.
- CI for exact HEAD: push run `49028336885` queued; PR run `49028341079` pending at checkpoint. Recheck both before considering this checkpoint verified. Earlier runs were cancelled because subsequent commits superseded them.
- Next: inspect the actual status of both runs; fix failures with minimal changes. Then decide whether to implement a separately validated distribution-estimation workflow (candidate normal/lognormal/exponential only at first) or explicitly leave formal fitting unimplemented. Add missingness visualization and robust outlier method only after independent reference validation.

 
## Phase 2.1 checkpoint — common distribution MLE (2026-12-13, CI pending)

- Added Normal, Exponential and Log-normal MLE estimates to the dedicated Descriptives analysis. Parameters use closed-form MLEs; log-likelihoods use rStats.js dnorm/dexp/dlnorm. AIC/BIC are calculated from the same complete observations.
- Support checks: Exponential requires x >= 0; Log-normal requires x > 0. Constant/zero-scale estimates, n < 2 and non-finite likelihoods are shown as unavailable. Missing and invalid observations are counted and excluded.
- Added SciPy-reference tests for parameters/logLik/AIC/BIC plus support, degenerate, missing/invalid and engine API guards.
- Localized model names, table labels, limitations and unavailable reasons in all eight locales; E2E verifies the comparison table and Japanese explanation.
- Do not imply formal goodness-of-fit testing: no KS p-values, no parameter-estimation correction, no Weibull/Gamma fit yet. AIC/BIC are relative comparisons only among these candidates on identical observations.
- Code HEAD at checkpoint: 96fb1884de4f2700e46bec80838052876f035ba8. CI for this head pending. Previous head d206e95e6f06ff0631454bf7f347c6fc1d73bac9 passed both push and PR workflows; push included Pages deploy.


## Phase 2.1 checkpoint — four-test normality suite (2026-12-13)

- Branch: work/vue3-dashboard-foundation. Code HEAD at implementation checkpoint: 1b3df4b47370b00191c939266abff5e9c7333b0c (progress-doc commit follows).
- Descriptives and worksheet selection now show Shapiro–Wilk, Lilliefors, Cramér–von Mises, and Shapiro–Francia. Per-method n constraints: 3–5000, >=5, >=8, and 5–5000.
- Counts are reported as n / missing / invalid. Missing values and invalid/non-finite values are separately counted and excluded. Constant samples are guarded.
- Engine-returned approximation warnings are shown rather than discarded. All added labels and warning text are translated in eight locales.
- Unit tests cover reference p-values, per-test sample-size boundaries, constant values, upper bounds, missing/invalid counts, all-missing/all-invalid, and missing engine API. Playwright checks the four methods and Japanese/English explanatory text.
- CI: Push run 49030321849 passed Node tests, build, Playwright (72 tests), and Pages artifact upload. PR run 49030326410 failed one existing ARIMA xreg E2E after 60s waiting for .forecast-comparison-results; 71 other E2E tests passed. Error banner was empty. Re-run on a new commit before treating PR workflow as green. Do not weaken/remove the unrelated regression test.
- Next: implement optional Grubbs single-outlier test via rStats.js tests.grubbsTest. Explicitly use twoSided=true; enforce n>=3 and nonconstant data; show n/missing/invalid and G/U/p; warn that the test assumes normality and tests one outlier only. Repeated testing requires multiplicity handling and must not be silently offered as iterative outlier removal.
- Keep Tukey 1.5×IQR fence count labelled exploratory outlier candidates, not a hypothesis test. Keep PR #1 Draft/unmerged and never modify main.


## Phase 2.1 checkpoint — Grubbs single-outlier test (2026-12-13)

- Code checkpoint: 7520b81a6ed53fd9b9c8d5abae90bbac2a5ca82e; docs checkpoint follows. Branch work/vue3-dashboard-foundation; PR #1 remains Draft/open/unmerged.
- Dedicated Descriptives now calls rStats.js tests.grubbsTest with twoSided=true. UI reports the candidate extreme observation, G/U statistics, two-sided p-value, n, missing, and invalid.
- Guards n<3 and constant samples. Tukey 1.5×IQR remains separately labelled as exploratory outlier candidates, not a formal hypothesis test.
- Eight locales explain normal-population assumption, one-outlier scope, and multiplicity implications of repeated testing/removal.
- Independent Student-t reference fixture: G 2.473484237348154, U 0.0011225677698320305, two-sided p 3.5380227585714637e-9. Tests also cover two-sided-vs-engine-default, missing/invalid, n boundary, constant sample, and missing API.
- CI for code HEAD: push 49031212058 success (Node/build/Playwright/Pages artifact); PR 49031217313 success (Node/build/Playwright). Earlier wrong reference transform was corrected; do not reuse its p-value.
- Next: reassess Phase 2.1 descriptive/distribution completeness. Inspect missingness visualisation and distribution diagnostics; retain the explicit limitation that only Normal/Exponential/Log-normal MLEs are implemented and no formal GOF p-values are available. Then proceed to Phase 2.2 basic tests with independent reference tests.


## Phase 2.1 checkpoint — missingness visualization (2026-12-13)

- Code checkpoint: 59c1a64e6051558f0bdd5014ba96172ecfd9833d; docs commits follow. PR #1 stays Draft/open/unmerged.
- Descriptives now shows a stacked valid/missing/invalid bar plus text counts and an aria-label. The three categories are visually distinct and also named in the legend.
- summarize now returns n=0 and null statistics for all-missing/all-invalid columns rather than throwing or inventing zeros. Distribution fit returns sampleSize unavailable; normality and Grubbs wrappers also guard these inputs.
- Eight-locale labels and i18n completeness test updated; Playwright verifies Japanese labels and counts.
- CI exact code HEAD: Push 49032211902 success including Node, build, Playwright and Pages artifact; PR 49032217360 success including Node, build and Playwright. An earlier E2E assertion expected English after the test switched to Japanese; corrected the test's expected locale.
- Next: Phase 2.2 t-tests. rStats.js public API supports one-sample, independent Welch/pooled, and paired tests through tTest(x, options) / tTest(x, y, options), with mu, alternative, confLevel, paired, varEqual. Implement GUI modes, pairwise-complete handling for paired data, n/missing/invalid reporting, and independent SciPy fixtures before claiming the workflow complete.


## Autonomous continuation checkpoint — Phase 2.2 t-test audit (2026-12-13)

- Current branch: `work/vue3-dashboard-foundation`; latest code/test HEAD at this checkpoint: `568fdaaf27e2017e0fc87d5d44593b1710a4f54a`. PR #1 remains Draft/open/unmerged. Never merge, mark ready, or write to `main`.
- One-sample, independent Welch/pooled Student, and paired t-tests are already wired into the GUI. Native rStats.js formatted results are displayed, and the UI has eight-locale translations and mode-specific sample/missingness information.
- Fixed whitespace-only values being coerced to zero; they are now missing. Whitespace-only null mean/difference is rejected.
- Fixed pooled Student minimum-size guard: each group must have at least two valid observations. A combined total of three with one singleton group is not sufficient to estimate both sample variances.
- Added SciPy pooled Student fixture: t = -2.1908902300206643, p = 0.07098765432098762, df = 6. Added boundary tests for singleton groups and whitespace handling. Existing SciPy tests cover one-sample, Welch and paired.
- Service commit: `fe7b4b5efaf50df8798e9229607873df229486b9`; test commit: `568fdaaf27e2017e0fc87d5d44593b1710a4f54a`.
- PR CI run `49034027525` was queued at the checkpoint; poll before claiming validation. No push-event run was returned for this SHA.
- Resume: verify CI; audit alternative values and zero-variance behavior; then proceed to ANOVA/post-hoc/effect sizes with independent statistical references. See `PROGRESS.md` for the full milestone log.


## Continuation checkpoint — t-test option validation (2026-12-13)

- Latest code/test HEAD: `138c33e85c9be28c99217bee486cb4a6981a150e`. PR #1 remains Draft/open/unmerged; do not merge, ready, or write to `main`.
- Adapter now validates alternative hypothesis strings strictly: `two.sided`, `less`, and `greater` only.
- Independent SciPy one-sided references added: greater p = 0.02051459927593976 and less p = 0.9794854007240602. Unsupported `two-sided` spelling is explicitly rejected.
- Previous t-test fixes remain: whitespace-only observations count as missing; whitespace null value rejected; pooled Student requires at least two valid observations in each group. SciPy pooled reference and one-sample/Welch/paired references are recorded in the test suite.
- CI for final HEAD `138c33e85c9be28c99217bee486cb4a6981a150e` has not yet completed. An intermediate PR run was cancelled before tests when a later commit superseded it. Obtain a fresh complete run before claiming validation.
- Resume by verifying CI without further commits, then proceed to ANOVA/post-hoc/effect-size validation. Detailed checkpoint is in `PROGRESS.md`.


## UI specification continuation — Research Notebook P1 slice (2026-12-13)

- Follow `docs/UI_SPECIFICATION.ja.md`; gap inventory: `docs/UI_IMPLEMENTATION_GAP.ja.md`.
- Current branch: `work/vue3-dashboard-foundation`. Code checkpoint before progress/handoff docs: `2a6a181aff0c4521c43bf4db4e341f977f4fc2d0`. PR #1 remains Draft/open/unmerged. Never merge, mark ready, or write to `main`.
- Implemented third-pane Notebook on analysis pages, responsive compact-screen toggle, editable block title/comment, stable block IDs, duplicate/delete/reorder, unlimited (previously 20) in-memory history, local Notebook cache, and inclusion in local project save/load. The Notebook service is pure/immutable and has five Node tests.
- Eight locale labels included. Result objects remain separate from user title/comment fields.
- Current CI status: no completed workflow for exact code HEAD yet. Earlier push workflow was superseded by follow-up commits. Run/inspect Node tests, build, and Playwright before claiming verification.
- Important remaining work: restore a selected block's saved options into the analysis controls; rerun edits in place with execution/revision guards; add E2E tests including persistence after reload. Then implement data/analysis dependencies and selective recomputation (P2). See `PROGRESS.md` for full record.


## Latest UI specification checkpoint — Notebook E2E (2026-12-13)

- Branch: `work/vue3-dashboard-foundation`. Latest code/test commit: `a847b7701cd2e16cb4f70b31ce64f7109d49f63c`. PR #1 head includes progress/handoff docs; remains Draft/open/unmerged. Do not merge or touch `main`.
- Read `docs/UI_SPECIFICATION.ja.md` in full; gap analysis at `docs/UI_IMPLEMENTATION_GAP.ja.md`.
- P1 Notebook foundation: third pane on analysis pages; responsive mobile drawer; ordered stable-ID blocks; editable titles/comments; duplicate/delete/move; no 20-item cap; local cache plus inclusion in local project save/load; startup restores most recent block. Operations are isolated in `src/services/notebook.js` and covered by five Node tests.
- Added Playwright scenario in `e2e/dashboard.spec.js` for edit, duplicate, reorder, delete, and reload persistence.
- CI is NOT verified. The only observed run, `49035966659`, was cancelled before Node tests/build/Playwright; latest code/PR heads have no reported status checks. Do not claim green.
- Resume: obtain a full CI run for current PR head. Then restore a block's full saved options into analysis controls and implement in-place rerun with execution ID + dataset/spec revision guards. P2 selective data-dependency recomputation follows only after P1 is validated. Details in `PROGRESS.md`.


## Immediate handoff — Notebook duplication fix (2026-12-13)

- Branch: `work/vue3-dashboard-foundation`; fix commit: `d5f81d69144ca799f3ceb827e4f755060966e7f8`. PR #1 remains Draft/open/unmerged; never merge, mark ready, or write to `main`.
- CI run `49036270539`: Node tests and Vite build passed; Playwright had 72/73 passing. The failing test was Research Notebook duplication: list count stayed at 1 after clicking Duplicate.
- Root cause: the UI passed Vue's reactive `analysisHistory.value` proxy into a service that uses `structuredClone`; structuredClone rejects proxies. Fixed by importing `toRaw` from Vue and passing `toRaw(analysisHistory.value)` to the pure duplication service. This preserves deep-cloned options and reactivity after assigning the returned array back to the ref.
- The fix has not yet been verified by CI. Check the latest workflow run for commit `d5f81d69144ca799f3ceb827e4f755060966e7f8`; do not weaken E2E assertions.
- Next task after green CI: restore all saved analysis options when selecting an older Notebook block. Build an explicit map of analysis-control refs; exclude dataset, selected worksheet state, locale, section, result/history, and transient UI refs. Extend options snapshots beyond the current partial list (currently about 92 saved fields) to cover every active analysis control, including time-series / spectrum / forecast-comparison / decomposition / stationarity settings. Add pure snapshot/restore tests and E2E checks for restoring representative values from multiple analysis families. Then add same-block rerun with execution/revision guards; only after P1 is validated proceed to P2 selective dependency recomputation.


## Latest handoff — option restoration implementation (2026-12-13)

- Branch: work/vue3-dashboard-foundation; latest code checkpoint 1bd09aba84b2cd3f9ad66cccae42df28d4ff49cb. PR #1 remains Draft/open/unmerged. Never merge, mark ready, or modify main.
- Notebook option persistence now covers 231 analysis-control refs (all refs from analysisVariable through ttestConfidence); excludes dataset/locale/section/inspector/UI/result state. src/services/notebook.js exports pure snapshotAnalysisOptions and restoreAnalysisOptions; snapshot clones object/array values, restore applies only known own keys.
- App uses Vue toRaw for snapshotting ref values, unwrapping the history array before duplication, and unwrapping record.options before restoration. These unwraps are required because structuredClone rejects Vue reactive proxies.
- New Node tests cover snapshot immutability, typed values, partial/unknown-key restoration, malformed snapshots, and inherited keys. E2E now verifies a past t-test block restores method=welch and alternative=two.sided, in addition to duplicate/reorder/delete/reload persistence.
- CI run 49037358848 failed only the restore E2E assertion (expected Welch, got Student) because nested options were still proxied. Fixed in code commit 1bd09aba84b2cd3f9ad66cccae42df28d4ff49cb by passing toRaw(record.options).
- CI run 49037600927 for that code HEAD: Node tests, production build, and dist check passed. At the time this handoff was written, Playwright was still in progress; inspect the final run result/logs. Do not claim green until it completes.
- Next concrete task after green CI: add an explicit rerun-this-block action that restores the block's options and replaces that same block's engine result while preserving user title/comment/order. Guard commits with a monotonically increasing execution ID and captured dataset revision; discard stale completions. Add E2E coverage for preserving notes and rejecting stale runs. Then proceed to P2 dependency graph/selective recomputation. Update both this file and PROGRESS.md after each milestone.


## Latest handoff — revision-safe Notebook reruns (2026-12-13)

- Branch work/vue3-dashboard-foundation; PR #1 stays Draft/open/unmerged; never merge, mark ready, or write to main.
- Implemented in-place rerun: active block restores its saved analysis controls and reruns into the same block. Its ID/title/comment/createdAt/list position are retained; only result/options/revision/updatedAt are replaced.
- Service exports replaceNotebookBlock (strict patch whitelist) and isNotebookExecutionCurrent. Unit tests cover preservation and each stale-execution condition.
- App captures execution sequence, dataset revision, and analysis-spec revision at run start. A deep sync watcher detects changes in any of the 231 analysis controls. A run only commits if all three still match. Old completions are discarded. Deleting the active block while running invalidates the execution.
- Eight locales have rerun labels and stale-run retry messages. Playwright test changes options after selecting an old t-test, reruns it, and verifies settings/title/comment and block count remain correct, then continues duplicate/reorder/delete/reload checks.
- Relevant commits: service replacement 513ec546edb0df74b0b7796dff087036f07548e4; unit test 77325508a9bdd3fa12564e3bffdd6c2adb40b470; guard service 630c1e054ff8d158d92f0f0840f09154c3f506ff; guard test e2d3923b6fdd452d1518a83b89c53db7438b2293; App integration ded17988feeb53af012fc0c96b113106b2f482d9; E2E 5c31f2b1f66a6d1e8b31fc143d892181a25ae773; deletion cancellation 710e03b6116033361e0765e08e70f9f815961d6c.
- CI run 49037600927 was cancelled during Playwright after Node tests, build, and dist check passed. It did not provide a browser-test conclusion. Check a fresh complete workflow for the latest branch HEAD before claiming success.
- Next: complete CI verification. Then begin P2 selective recomputation: first define an explicit dependency model for dataset revision, source columns, analysis section, and options; ensure invalidation is conservative and never reuses results when dependencies are uncertain. Add unit tests for dependency intersections and revision changes before wiring caching. See docs/UI_SPECIFICATION.ja.md and docs/UI_IMPLEMENTATION_GAP.ja.md.


## CI and selection-race checkpoint (2026-12-13)

- CI run 49039804446 for code commit 710e03b6116033361e0765e08e70f9f815961d6c passed all stages, including Playwright, artifact upload, and Pages deploy.
- Follow-up commit cc2fdab30d00f36922ed1c6882bea124383795fb increments the execution sequence on section navigation and Notebook block selection. This prevents a pending completion from replacing a newly selected block even if the newly selected block has identical option values and therefore does not change the analysis-spec revision.
- CI run 49040097264 validates the follow-up commit: Node tests, build, and dist check passed; Chromium install completed; browser smoke tests were still in progress at the last check. Recheck before claiming green.
- P1 remains in progress; Undo/Redo and visible per-block stale/running/error/latest status remain unimplemented.
- Next after CI: P2 dependency service based on spec sections 16.3–16.5. Capture stable column IDs, row-set/order/metadata/schema dependencies, and mark formula/dynamic analyses dataset-wide when dependencies cannot be proven. Worksheet currently emits the whole row array; diff old/new rows by stable __rowId and variable ID. Never infer “unaffected” from incomplete dependency information. Add service tests before wiring automatic recalculation.


## P2 dependency tracking foundation — 2026-12-13

- Verified rerun of CI run 49040097264: build job and deploy job both completed successfully. The build job passed npm test, production build, dist artifact check, Playwright Chromium browser smoke tests, and Pages artifact upload; deploy succeeded.
- Added `src/services/analysis-dependencies.js` with stable column-ID dependencies, stable-row-ID worksheet diffs, variable metadata/schema diffs, conservative dataset-wide fallback, dependency intersection, and stale-block invalidation.
- Dependency inference is deliberately narrow at this stage: descriptive statistics and t-tests can record explicit selected columns. Other sections, dynamic/formula analyses, missing/invalid IDs, and legacy blocks without dependency metadata fail closed to dataset-wide invalidation.
- Added `tests/analysis-dependencies.test.js` covering known/unknown dependency capture, cell/row/order diffs, missing row IDs, metadata/schema changes, selective intersections, and preservation of last successful results.
- Notebook records now persist `datasetId`, `dependencies`, and status. Re-execution refreshes dependency metadata while retaining user-authored title/comment and block identity. Worksheet cell edits and variable add/delete/rename/type/role changes, column reordering, and dataset import now pass through revision-aware invalidation; affected blocks retain their last result and display stale status.
- `src/services/notebook.js` now permits only explicit engine-owned dependency/status fields in replacement patches. UI stale indication uses dependency status rather than treating every older dataset revision as stale.
- This slice does **not** yet automatically rerun affected blocks. The next slice must implement safe background recalculation without mutating the currently selected analysis controls or allowing old async results to win. Extend proven dependency inference only when exact inputs are known; keep all other sections dataset-wide.
- Latest code commits include: dependency service 308d14dd619e44729c535f0f5c31eec78be357d5; tests e0f74084fb8a23fa9c30ffdf1cd9ffa7b1e2aff5; notebook persistence b4e285d7a025ab14df0d9249f51e1897572a0bc4; app invalidation a767e25e19bb027fd3e7ad2ad619ce70150eae5; stale UI d9f776cbb7a1bed1fb5dce0634b871235c584af2; notebook tests bcf3fcee9ca763e8889046f1cfda6cba35a83f36.
- P1 remains incomplete: Undo/Redo and a complete per-block running/error/latest status lifecycle are still outstanding. Keep PR #1 Draft/open/unmerged; do not push to main.


## Dependency-aware invalidation and block status checkpoint — 2026-12-13

- Expanded explicit dependency capture to descriptive statistics, frequencies, t-tests, ANOVA/rank tests, correlation/regression, meta-analysis families, network meta-analysis, survival, and selected time-series/forecast analyses. Formula-driven GLM/Cox and unproven sections remain dataset-wide. Required inputs must all resolve to stable column IDs; unset optional columns are ignored; time-series sections record row-order sensitivity.
- Worksheet diffs now report deleted row IDs as well as edited/added rows. Metadata/schema diffs remain keyed by stable variable IDs. A dataset without a stable ID fails closed to dataset-wide dependencies.
- Invalidation returns the affected block IDs and includes a deduplicating recalculation-queue helper. The queue is not yet connected to an automatic executor.
- Notebook blocks now show localized stale/running/error/latest states in all eight locales. Affected blocks retain their last successful result; the results pane no longer hides that result merely because it is stale. Errors are attached to the block, and data changes clear obsolete errors.
- Interrupted reruns restore their previous latest/stale status when the user navigates or selects another block. Data changes during a rerun mark the block stale and prevent the old result from being accepted.
- All ordinary data edits and metadata changes, import, and sample dataset replacement pass through revision-aware invalidation. Restoring a saved local project preserves its dataset ID when present.
- Added unit and E2E coverage for dependency intersections, optional/required inputs, stable row IDs, metadata/schema edits, queue coalescing, last-result preservation, unrelated-column non-invalidation, and row-add invalidation.
- CI runs 49042841920 and 49042950680 were superseded while the branch continued changing. Both passed npm test, production build, and dist check; browser smoke/deploy did not finish. Latest run 49043059936 was in progress at the checkpoint. Do not claim full CI green until a run on the final head completes Playwright and Pages deploy.
- Latest implementation commits include dependency model 308d14dd619e44729c535f0f5c31eec78be357d5; extended mappings 729a28a6ae1051db2d525550a54e3698c663d9b7; selective status UI bf45845bba635be01792db7b1b61ff14648a7516; interrupted-rerun handling e97d2ae1152ceaec35f615195b36a4f008657f13; queue helper 07c0f3bf5f9ee4c6bbb2c70f8218eb3c44474f47.
- Remaining P2 work: implement an isolated background executor that consumes affected IDs using immutable options and dataset snapshots, coalesces edits, and shares no mutable UI controls. Do not simulate background execution by changing visible section/option refs.
- P1 remains incomplete: data-edit Undo/Redo and a complete data-change audit trail are outstanding. Automatic selective recalculation is also not implemented. Keep PR #1 Draft/open/unmerged and do not write to main.


## Automatic selective recalculation and data Undo/Redo — 2026-12-13

- Refactored `runAnalysis` to support an isolated background execution context. Background reruns use an immutable dataset reference and a deep-cloned Notebook options snapshot; they do not change the visible section or analysis controls.
- Added a coalescing affected-block queue. Data/metadata edits mark only dependent blocks stale; affected blocks are recalculated sequentially. A running background calculation may complete across unrelated edits because its dependency status remains valid; relevant edits invalidate and requeue it. Dataset replacement cancels/clears the queue and deliberately does not replay old analyses against a different dataset.
- Queue handling covers foreground-run interruption, navigation, block deletion, data edits during execution, errors, and page reload. Interrupted persisted `running` states are restored to stale/latest before the queue resumes. Failed blocks retain the previous successful result and expose their error.
- Added bounded dataset Undo/Redo (30 snapshot transitions) with toolbar buttons and Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z, Ctrl/Cmd+Y shortcuts. Snapshots retain immutable dataset object references; undo/redo themselves go through normal revision/dependency invalidation. A new edit clears the redo branch. History is session-local and is not persisted across reload.
- Added Node tests for bounded undo/redo history and Playwright coverage for worksheet row undo/redo, selective invalidation, automatic background rerun, and preserving visible options while a background rerun uses saved Notebook options.
- Latest code changes include isolated execution context 678891d47c60dc561722a77f49c8099f2611f7f1; background queue 0801471695182dd5363b3adf5470ac5fb1f069a8; dataset history service b41038657ecf8974cc1bd32753e5125f45b26d03; toolbar/shortcut integration 9388c14db2e04c596f435f243a2addbd68ee8250; E2E undo/redo 5c08014404e01d7223c4b7f0679410c9985250d0; background error visibility 0db0948c88ca513ac84911df1e87856b7ac02ed5.
- CI run 49044493329 was the last observed run for the preceding head; npm test was in progress at checkpoint. A documentation commit will supersede it. Verify the newest head's full sequence (npm test, production build, Playwright, Pages deploy) before calling this checkpoint validated. Earlier runs on intermediate heads repeatedly passed npm test/build but were cancelled during browser setup/smoke due continued pushes.
- Remaining: data-edit audit log/undo labels and persisted undo history are not implemented. Dependency inference deliberately remains dataset-wide for formula-driven or unproven analyses. Review the new background E2E results before expanding inference.
- Keep PR #1 Draft/open/unmerged. No main push or merge.


## Fixed/live results and revision-aware data history — 2026-12-13

- Added fixed/live mode for Notebook blocks. Fixed blocks retain their last successful result and are excluded from automatic invalidation/recalculation. Unfixing a block with a newer dataset revision marks it stale and queues a recalculation only when it still belongs to the current dataset. A different dataset identity is never auto-replayed.
- Notebook records now distinguish `inputRevision` from `resultRevision`; the legacy `revision` field remains as a compatibility alias for input revision. Background runs can therefore report the snapshot they used and the current revision at which their dependency-equivalent result was accepted.
- Added bounded worksheet Undo/Redo (30 dataset snapshots) and coalescing for rapid worksheet edits within 400 ms so paste-like bursts can be undone as one transaction. New edits clear the redo branch. Undo/redo use the same revision-aware invalidation and automatic recalculation path.
- Added tests for all explicitly mapped analysis dependency families, fixed-block invalidation exclusion, dataset history branching/limits/transaction grouping, and E2E flows for fixed/live behavior and worksheet shortcuts.
- Latest CI run 49045534270 is in progress on head `6f15be09f37200acf866ce255e97f1d86941d8a9`; npm test/build/browser/Pages results must be checked before considering the implementation fully validated.
- PR #1 body was refreshed to describe the implemented Notebook, dependency-aware recalculation, fixed/live mode, and undo/redo. PR remains Draft/open/unmerged.
- Remaining: visible data-change audit log; decide on persistence of undo history; additional race/failure/reload tests; more exhaustive dependency metadata for weights/strata/clusters/transforms. Unknown/formula-driven sections remain dataset-wide by design.


## Local data-change history panel — 2026-12-13

- Added a visible local change-history panel to the worksheet workspace. It shows timestamps and non-sensitive summaries for the most recent undoable and redoable changes: changed row/column/metadata counts, schema/order changes, and dataset replacement. It deliberately does not duplicate cell values into the audit summary.
- Rapid worksheet edit transactions merge changed row/column/metadata identifiers into one summary; the panel is localized in all eight supported languages.
- The audit summary is session-local and bounded by the 30-transition undo history. It is not yet a persistent, full before/after audit log; project-level persistence and detailed value diffs remain open.
- Latest code commits for this slice: history summary capture 75ef5f134347b276e2e859064d6dc1de1d627f68; summary union 5b3aec48eb98872023f0ff5d2f680e71ac60c266; panel UI a536b2a2768181371b0de3b1a28567c93bcdeee8; audit-panel E2E 1952db417b3102325f1983bc9dfabb802069ecf5; accessible close control 4af5039c42da2525998e788333e3f0733182bb1e.
- CI run 49045979493 was in progress on the panel implementation head before subsequent changes. Verify a full new-head run including Playwright and Pages deploy; do not infer full success from earlier npm/build steps.


## Audit summary detail — 2026-12-13

- Change-history summaries now include the names of changed variables (including old → new on rename), while still omitting cell values. Rapid edit groups merge unique row IDs, column IDs, metadata IDs, and variable names rather than simply adding per-event counts.
- Added tests for merging unique changed variable names across coalesced transactions.
- Latest code commit for this refinement: 0a473e8ba2dd76416047f34d28ced6d2ce587398. The associated CI run 49046186307 had only just started at the last check; it is not yet a completed validation.


## Notebook recalculation + t-test contract checkpoint — 2026-12-13

- Current branch head at checkpoint: `55e227459a84f833e13725d3e2833e8420f1e045` on `work/vue3-dashboard-foundation`. PR #1 remains Draft/open; do not push to or merge into `main`.
- E2E selector corrections: use the current visible labels `Descriptives` and `Add variable`; make Undo/Redo role locators exact to avoid matching overlapping labels.
- Three Notebook background-recalculation E2E cases still fail: (1) editing/re-running a T-test block then adding a row, (2) selective recalculation after a dataset edit, and (3) unfixing a fixed block after an edit. The stale status persists instead of returning to latest. Prior run 49048662780 failed with all three still stale; 73 other browser tests passed. The earlier selector-only failures are fixed.
- A stale-block watcher was added to enqueue non-fixed stale records whose `datasetId` matches the current dataset. This did not resolve the three E2E failures. Do not assume the watcher is the final fix.
- Diagnostic metadata now appears on `.workspace-card` and `.notebook-block` (`data-dataset-id`, revision/status attributes). The Playwright helper now appends the last state to the thrown error, including record/current dataset IDs. The Pages workflow prints `error-context.md` snapshots after browser failures. Inspect the latest diagnostic run before changing queue logic.
- Latest diagnostic CI: push run 49049555915 and PR run 49049560525 on head `55e227459a84f833e13725d3e2833e8420f1e045`; both were in progress at this checkpoint. Check their final status/logs first. If IDs differ, trace where dataset identity is replaced; if they match, instrument the enqueue/drain guard state (`pendingNotebookRecalculationIds`, `backgroundQueueRunning`, `analysisStatus`, active record) and fix the actual queue-start/continuation path.
- t-test adapter contract correction: rStats.js v1.44.0 permits pooled Student independent t-tests with one observation in one group provided total valid n >= 3; Welch still requires >=2 in each group. Updated `src/services/ttest-analysis.js` and `tests/ttest-analysis.test.js` for singleton, total-n, Welch minimums, pooled df, and zero-variance rejection. Unit tests and production build passed in the latest run before Playwright.
- CI now prints Playwright failure contexts from `test-results/**/error-context.md` on failure.
- Next after Notebook queue is green: finish t-test validation; then Phase 2.3 one-way ANOVA/post-hoc. rStats.js v1.44.0 exposes `api.tests.onewayTest` (Welch by default) and `api.tests.gamesHowellTest`; implement Welch as the default and Games–Howell as the default pairwise follow-up, while retaining a classical equal-variance path. Verify the exact result shapes/formatting and add independent reference tests before UI wiring.
- Preserve all existing data identity protections: never automatically replay an analysis from a different dataset against the current dataset. Keep the PR Draft/open/unmerged.


## Notebook diagnostic follow-up — 2026-12-13

- Head `55e227459a84f833e13725d3e2833e8420f1e045` still failed the three Notebook recalculation E2E cases. The first helper's outer Playwright test timeout equaled the inner poll timeout, so its catch ran before the diagnostic state was captured (`Last Notebook state: not checked`).
- Updated the helper to poll for 10 seconds, then query the live DOM and localStorage and include current dataset ID, Notebook record dataset ID/status/stale revision, and stored record metadata in the thrown failure. This is committed at `25b5a4bdfc217453c60375610d5c4e6a25243fa1`.
- Latest push CI run `49049953403` was in progress at this checkpoint. Inspect its final logs for the `Notebook diagnostics:` JSON before changing the queue. The current branch may have an additional documentation-only `[skip ci]` commit; always verify HEAD before editing.


## Notebook queue event-trace checkpoint — 2026-12-13

- Diagnostic run 49050345929 confirmed record/current dataset IDs match in all three failing flows; the record is non-fixed, status `stale`, and `staleRevision` equals the current dataset revision. Therefore cross-dataset identity mismatch is ruled out.
- Queue snapshot ended with `running:false`, `activeRecordId:null`, `pendingIds:[]`, `analysisStatus:"idle"`, while the record remained stale. This indicates the work was either never enqueued or was consumed/aborted without returning the block to latest. `backgroundExecutionSequence` ended at 3 or 4; inspect increments and aborts.
- Added a 24-event Notebook queue trace to the persistent main-column diagnostic attribute. It records dataset changes/replacements, affected/recalculable IDs, enqueue/drain skip/start/dequeue, active record, background run start/success/abort/error, and interrupt. Commit: `5a8a5ba6707a27ab0422234d603c8bcb1339426e`.
- Latest CI for the trace is run `49050982110` on head `5a8a5ba6707a27ab0422234d603c8bcb1339426e`; it was queued/in progress when this checkpoint was written. Inspect the `Notebook diagnostics` JSON in its logs. The test helper now reads diagnostics from `.main-column` (always rendered) rather than `.workspace-card` (absent outside the Data section).
- Use the trace to identify the exact lost-queue transition. Do not change cross-dataset safeguards or weaken stale/fixed semantics to make the test pass.


## Background recalculation root cause and fix — 2026-12-13

- The queue trace identified the failure: `runAnalysis({ background: true })` incremented the background sequence, then returned through the queue catch/finally before its `run-start` event. The failure occurred while cloning `initialTarget.options`: it is a Vue reactive Proxy, and `structuredClone(proxy)` throws `DataCloneError`. The queue therefore consumed the item but left the Notebook block stale.
- Fixed by cloning the raw object: `structuredClone(toRaw(initialTarget.options || {}))`. Commit `447bf77cbe0aa6d860c6f39dd5b049c904d0981b`. This should allow background analysis to enter the normal execution path; verify via E2E.
- Latest push CI run: `49051811928` on head `447bf77cbe0aa6d860c6f39dd5b049c904d0981b`, queued at checkpoint. Inspect both push and PR results.
- Once the recalculation E2E cases pass, remove temporary diagnostic state/attributes/event tracing from `src/App.vue` and simplify the Playwright helper to assert latest/error without dumping queue internals. Keep the failure-context workflow step if useful. Then rerun all CI.
- Retain the stale-block watcher only if its reload/recovery behavior is covered by a test; otherwise avoid redundant queue triggers. Do not remove the dataset identity guard.
- After this queue fix is green, complete t-test validation and proceed to Phase 2.3 one-way ANOVA (Welch default + Games–Howell default post-hoc).


## Notebook queue fix verified and diagnostics cleaned — 2026-12-13

- Root cause: background Notebook replay passed a Vue reactive Proxy to `structuredClone`, which throws before the run enters its try block. The queue swallowed the rejection and left the block stale. Fixed with `structuredClone(toRaw(initialTarget.options || {}))` in commit `447bf77cbe0aa6d860c6f39dd5b049c904d0981b`.
- Verification: push run `49051811928` completed successfully; PR run `49051815040` completed successfully. All unit tests, production build, and all browser smoke tests passed, including the three previously failing Notebook recalculation cases.
- Temporary queue event tracing, dataset/status DOM attributes, and the experimental stale-record watcher have been removed. The concise Playwright latest/error/running/stale helper remains. The workflow's failure-context print step remains useful.
- Cleanup commit: `c1769771aba6ad5abef297ccb6ce0375e3bddbfa`. PR run `49052267153` passed. Push run `49052262822` had its build/browser job successful and Pages deploy queued at the checkpoint.
- t-test adapter fix remains in place: pooled Student accepts total valid n >= 3 (including a singleton group), Welch requires at least two per group. Unit tests cover pooled df, minimum sample sizes, and constant samples.
- Next implementation stage: Phase 2.3 one-way ANOVA/post-hoc. Use rStats.js v1.44.0 `api.tests.onewayTest` (Welch default, `varEqual:false`) and `api.tests.gamesHowellTest` as the default pairwise follow-up. Preserve an explicit equal-variance path with `varEqual:true` and Tukey post-hoc. Add a dedicated adapter with missing/invalid/group-count reporting, tests against the documented rStats.js values, group-summary and pairwise UI, and all six locales. Do not suppress post-hoc solely because the omnibus p-value is non-significant; make the choice explicit and report what was run.


## Phase 2.3 continuation checkpoint — Welch one-way ANOVA — 2026-12-13

Current branch: work/vue3-dashboard-foundation. PR #1 remains Draft/open/unmerged. Never modify or push main.

### Implemented since the previous handoff
- Added tests for the existing one-way ANOVA adapter: validation, missing/invalid values, group minima, group summaries, Welch default, Games–Howell default, classical equal-variance/Tukey path, and no-post-hoc path.
- Added an actual pinned rStats.js tests-area integration test against independently calculated Welch ANOVA and Games–Howell reference values.
- Wired runAnovaAnalysis into App.vue. The ANOVA UI now exposes Welch vs classical equal-variance model and Games–Howell/Tukey/none post-hoc options. Tukey is disabled under Welch; changing from classical to Welch resets Tukey to Games–Howell.
- Added per-group summaries, exclusion/missing/invalid counts, and pairwise comparisons alongside rStats.js native formatted output.
- Added translations for all eight locales.
- Code commits: 17cdd2c5, a296de63, 138f9854, 59934c09, 735bceb2, cb655049, ade4ac65. Documentation checkpoint commit: f02ed660.

### Validation state
- Latest code head before this documentation commit: ade4ac6570ac9fbc87a03b20389afb7c3baa978b.
- CI run 49063171842 was in progress at the time of the code checkpoint. npm test had not yet completed; do not claim the ANOVA work is validated.
- Documentation commit f02ed660 may supersede the in-progress workflow. Inspect the newest branch-head push and pull_request runs and check npm test output first.

### Immediate next actions
1. Inspect CI for the latest head. Resolve any API integration, translation syntax, Node test, build, or browser failures.
2. Add Playwright tests for ANOVA defaulting to Welch + Games–Howell, selecting the equal-variance/Tukey path, preventing Tukey under Welch, displaying pairwise/group summaries, and switching locale.
3. Review src/services/anova-analysis.js: group mean and SD currently use an application-owned Welford summary. Replace these with pinned rStats.js descriptive APIs in production, retaining no duplicate statistical computation in Studio.
4. Verify pairwise matrix orientation and output formatting using actual rStats.js result shapes.
5. Continue Phase 2 statistical workflows only after this ANOVA slice is verified. Update PROGRESS.md and HANDOFF.md after each meaningful unit.

Do not merge PR #1 or write to main.

## ANOVA follow-up checkpoint — 2026-12-13

Latest implementation before this note: fcded003528c265fa0b80c1aeaf95493cf361752. This work remains on work/vue3-dashboard-foundation; PR #1 must remain Draft/open/unmerged. Do not push or merge main.

### Additional work
- Production group means and sample SDs now come from rStats.js `/descriptive` (`mean`, `sd`) rather than app-owned arithmetic. `runAnovaAnalysis` accepts the descriptive API as its fourth argument; App.vue passes the loaded core API.
- Real-engine integration test confirms Welch one-way ANOVA for groups [1,2], [3,4], [5,6]: F=12, p=0.07692307692307693. Games–Howell A-vs-C p=0.0539910002769191, checked against an independent studentized-range reference.
- Actual Games–Howell result is a lower-triangle matrix with rowNames [B,C] and colNames [A,B]. `buildPairwise` maps group1 from colNames and group2 from rowNames. Test assertions now follow that orientation.
- Added Playwright E2E coverage for the default Welch/Games–Howell workflow, classical/Tukey selection, reset to Games–Howell when switching back to Welch, group and pairwise tables, and Japanese translations.
- Improved all eight variance-model label translations (including localized Spanish, German, French, and Brazilian Portuguese labels).

### CI
- Run 49063833906 on code head fcded003: npm install passed, all Node tests passed, Vite build passed, dist/index.html existence check passed, Chromium installation passed. Browser smoke tests were still in progress when this note was written.
- This documentation commit is 2b29cb197777fc65226d63db14e58df3dc1570c9 and will trigger/supersede a new CI run. Inspect the latest branch-head push and pull_request runs before assuming the browser tests passed.

### Next actions
1. Inspect the latest Playwright run and fix any failures. Ensure the new ANOVA E2E test itself is reported as passed, not just the pre-existing smoke tests.
2. Add a real-engine Tukey integration test to validate the classical/equal-variance post-hoc output shape and matrix orientation.
3. Review singleton-group rules. Welch and Games–Howell need group variance estimates; classical ANOVA/Tukey may have different minimum group-size requirements. Confirm against the actual pinned API and reference tests before relaxing validation.
4. Verify all locale keys are complete and no English fallback remains in the ANOVA UI.
5. Update DEVELOPMENT_PLAN.md / UI_SPECIFICATION.ja.md with the confirmed Welch default and post-hoc behavior; then proceed to the next roadmap item.
6. Keep PROGRESS.md and HANDOFF.md updated at each completed stage. Never merge PR #1 or write to main.

## ANOVA Tukey HSD verification handoff — 2026-12-13

Current branch remains work/vue3-dashboard-foundation; PR #1 is Draft/open/unmerged. Never merge it or write to main.

### Validated facts
- Real rStats.js 1.44.0 Tukey HSD result for values [1,2], [3,4], [5,6] by groups A/B/C: classical one-way ANOVA F=16, p=0.02509457330439091. Tukey lower-triangle result has rowNames [B,C], colNames [A,B]; A/C statistic=8 and p=0.0221882791202734. The statistic is the studentized-range q, not a raw mean difference.
- Independent reference: q=(meanC-meanA)/sqrt(MSE/2*(1/nA+1/nC)) = 4/0.5 = 8; studentized-range survival probability with k=3, df=3 is 0.02218827912027277. This corrects an initially mistaken denominator in the first test draft.
- Direct real-engine check confirms rStats.js 1.44.0 onewayTest rejects any singleton group with RangeError 'not enough observations', even with varEqual:true. Keep the existing minimum n>=2 per group for all ANOVA modes.
- Added adapter-level real-engine Tukey test, direct singleton rejection test, and E2E execution of the Tukey path. Added the method defaults/constraints to docs/UI_SPECIFICATION.ja.md.

### CI / latest head
- Code/test E2E commit: 435644c470bc38fec26fdfe0d13afc9ce2ce8e0b.
- Specification commit: 7e153ac677cc9cad8885c34c68cec05c2e255f8b.
- Progress checkpoint: 612d7e60edf0a8427ee7a5caf50b2481fdf28c9f.
- Run 49065094674 passed npm tests and Vite build; its browser E2E step was still running at the time of this note.
- The latest progress/handoff commits trigger fresh CI. Check PR #1 head SHA and the push + pull_request runs for that exact SHA. Confirm the new E2E test `one-way ANOVA defaults to Welch and exposes Games–Howell and Tukey options` passed and the push deploy succeeded.
- A failed earlier run (49064821578) was caused by the incorrect expected Tukey q and an incorrect assumption that singleton groups were supported. Both assumptions were corrected using actual pinned-engine behavior; do not restore the failed expectations.

### Continue after CI
1. Finish verification of latest push/PR workflows and confirm deployed preview.
2. Inspect Phase 5 coverage and identify the next highest-value unverified analysis (likely rank tests or correlation); do not assume that a UI entry or a passing generic test proves statistical correctness.
3. For the next method, inspect exact rStats.js 1.44.0 signatures/return shapes, create independent numerical fixtures, add missing/invalid and boundary tests, integrate output and all eight locales, then add Playwright coverage.
4. Keep documentation and progress records current after each completed stage.


## Correlation analysis continuation — 2026-12-13

Current work remains on work/vue3-dashboard-foundation. PR #1 must stay Draft/open/unmerged. Do not push or merge main.

### Correlation implementation
- Added src/services/correlation-analysis.js and tests/correlation-analysis.test.js.
- Pinned rStats.js 1.44.0 corTest supports Pearson, Spearman, Kendall; alternative two.sided/less/greater; Pearson confLevel; rank exact and continuity options. Source tag used for API behavior: v1.44.0 src/htest/cor.ts.
- Adapter cleans complete numeric pairs; counts missing and invalid pairs separately; Pearson requires >=3 complete pairs, rank methods >=2. Constant variables preserve NaN and engine warning. Spearman with n=2 can return NaN p-value/warning; this is documented rather than hidden.
- Independent reference fixture x=[1,2,3,4,5,6], y=[1,2,4,3,5,7]: Pearson r=0.9402561526802476, t=5.523318047471203, p=0.005247368266448161, Fisher 95% CI [0.5431893545746324,0.9936145364738324]; Spearman rho=0.942857142857143, exact p=1/60; Kendall tau=13/15, exact p=1/60.
- GUI exposes method, alternative, arbitrary valid Pearson confidence level, automatic/exact/approximate rank p-value calculation, and rank continuity correction. Result records complete, missing, and invalid pair counts. All eight locales have new translations.
- Playwright test covers Pearson, Spearman exact, Kendall approximate + continuity, and Japanese labels.

### Current validation caveats
- An intermediate head (8ca36b57) failed npm test because a boundary test incorrectly expected Kendall to reject n=2; actual rStats.js accepts two pairs. The test was corrected to use n=1.
- The latest code/spec/progress commits are newer than the failed run. Check PR #1 head SHA and its push + pull_request workflows; do not assume the current code is green until both have passed.
- A prior ANOVA E2E test itself passed on run 49065416151, but the overall Playwright job failed in the unrelated ARIMA external-regressor workflow after a 60-second timeout with an empty error banner. That rerun was cancelled by subsequent commits. Treat as a possible existing flaky test; verify latest full run.

### Next actions
1. Verify latest head full Node tests, Vite build, browser E2E (including new correlation test), and push Pages deployment. Fix failures at their source; don't suppress tests.
2. Once correlation is green, inspect exact rStats.js 1.44.0 Wilcoxon and Kruskal–Wallis signatures and behavior. Add reference fixtures for tie corrections, exact/approximate behavior, alternative hypotheses if exposed, missingness, and sample-size limits.
3. Add explicit sample accounting and appropriate controls to nonparametric UI, then E2E and all-eight-locale coverage.
4. Keep PROGRESS.md and this handoff current after each completed stage.


## Wilcoxon / Kruskal–Wallis implementation handoff — 2026-12-13

Branch remains work/vue3-dashboard-foundation. PR #1 remains Draft/open/unmerged; do not merge or touch main.

### Implementation
- Added src/services/nonparametric-analysis.js and tests/nonparametric-analysis.test.js.
- Two groups: Wilcoxon rank-sum supports alternative, null location shift, exact auto/true/false, correct true/false/0..3, Hodges–Lehmann confidence interval, confidence level, and root tolerance.
- Three or more groups: Kruskal–Wallis supports Dunn, Conover, Nemenyi, or no post-hoc. Defaults: Dunn-Holm, Conover single-step, Nemenyi Tukey. Dunn/Conover expose p.adjust methods; Nemenyi exposes Tukey or tie-corrected chi-square.
- Pairwise result matrix is a lower triangle: pairwiseRows maps group1 from colNames and group2 from rowNames. Per-group n and complete/missing/invalid row counts are shown.
- Verified references: Wilcoxon exact p=0.1, one-sided p=0.05; Kruskal H=7.2, p=0.027323722447292555; Dunn-Holm A/C p=0.021871074274606914. Conover and Nemenyi use the package's published reference fixture and expected p-values 0.0007942179104906261 and 0.019945177821606208 respectively.
- rStats.js v1.44.0 sources reviewed: src/htest/wilcoxTest.ts, src/htest/rankTests.ts, src/htest/conoverNemenyi.ts, src/htest/multipleComparisons.ts, src/htest/pAdjust.ts.
- Updated docs/UI_SPECIFICATION.ja.md and eight locale dictionaries.

### Latest validation
- Run 49067727292 on code head 8bf0b34abcf273cc29f8c3ad6e62fc3f1c00fbcd passed npm tests and build; browser tests were in progress at checkpoint.
- The latest implementation includes further E2E additions, stable table selectors, and documentation/progress commits. Check PR #1 current head SHA and its exact push + pull_request workflows. Verify new tests `correlation exposes Pearson, Spearman, Kendall, and complete-pair accounting`, `nonparametric analysis exposes Wilcoxon inference controls and pair accounting`, and `Kruskal-Wallis exposes Dunn, Conover, and Nemenyi post-hoc procedures`.
- The earlier correlation E2E failure was a navigation issue: analysis catalogue group was collapsed, so the test now searches the catalogue before clicking Correlation.
- The latest three-group E2E uses CSV import, then exercises Dunn, Conover, Nemenyi with Chi-square distribution, and no post-hoc.

### Next actions
1. Verify latest CI including Playwright. Fix any failing UI tests or app issues; do not merely weaken assertions.
2. After nonparametric workflows pass, continue the roadmap with survival or meta-analysis coverage based on the next unfinished plan milestone. Inspect current implementation and the pinned engine's options first.
3. Keep this handoff and PROGRESS.md current. Do not merge PR #1.


## Phase 6 provenance handoff — 2026-12-13

Current branch remains work/vue3-dashboard-foundation; PR #1 is Draft/open/unmerged. Do not merge or write to main.

### Provenance changes
- src/services/rstats.js exports RSTATS_ENGINE_NAME='rStats.js', RSTATS_ENGINE_VERSION='1.44.0', STUDIO_VERSION='0.2.0'. tests/engine-provenance.test.js verifies both versions against package.json.
- Each Notebook analysis record stores engineName, engineVersion, studioVersion, execution locale, datasetId, inputRevision, resultRevision, options, dependencies, and createdAt/updatedAt timestamps.
- Notebook reruns update the provenance fields through replaceNotebookBlock; its allowlist was extended and tests/notebook.test.js verifies preservation.
- Results panel shows engine, Studio version, dataset revision, timestamp, and execution locale. JSON download contains structured results and metadata; clipboard copy remains formatted localized output.
- Updated UI_SPECIFICATION.ja.md and DEVELOPMENT_PLAN.md. Remaining Phase 6 work: random seed capture only after a seed contract exists; project-wide portable snapshots/schema migrations; saved result vs current-engine rerun comparisons; richer output exports.

### Latest CI
- Latest code commit before documentation: d5998dcf03607e9bdc463247fdaead26f01f5c1b. Progress checkpoint: 08a1959b8900356c43f193a4ecf03fb9a9615082.
- Push run 49068749130 passed npm tests, Vite build, and dist/index.html check; Playwright was running when this note was written. PR run 49068754922 was also in progress.
- Earlier run 49067912157 had 79 browser tests passing and one failure only because an E2E assertion checked the label text '正確法' instead of the selected option text; this is fixed by asserting the exact option. Latest run must verify this and provenance assertions.

### Next actions
1. Inspect latest head SHA and both push/pull_request workflows; verify Playwright including provenance, correlation, Wilcoxon, and Kruskal post-hoc E2E tests. Confirm push Pages deployment/artifact.
2. If green, continue Phase 6: make a portable reproducibility export containing the exact analysis options, provenance, and minimal required input columns/rows; define safe versioned project schema/migration behavior before expanding persistence.
3. Then implement saved-result/current-engine rerun comparison so engine upgrades cannot silently replace historical outputs.
4. Keep progress and handoff current; do not merge PR #1.

## Versioned project snapshot handoff — 2026-12-13

Current branch: `work/vue3-dashboard-foundation`. PR #1 remains Draft/open/unmerged. Never merge it or write to `main`.

### Implemented
- `src/services/project-file.js` defines `PROJECT_FORMAT='rstats-studio-project'`, `PROJECT_SCHEMA_VERSION=1`, `createProjectSnapshot`, `parseProjectSnapshot`, and `serializeProjectSnapshot`.
- v1 stores software provenance, locale, full canonical dataset, ordered Notebook records, and bounded Undo/Redo transition snapshots (up to the existing 30-transition limit).
- Legacy unversioned local project objects migrate to v1. Missing legacy variable/row IDs receive deterministic identifiers.
- Unsupported future schema versions are rejected. Failed local loads preserve the stored bytes so a newer app can read them later.
- App local save/load uses the schema envelope. Data view exposes full `.rstatsproj` JSON export/import. Import parses and validates before replacing the current dataset and Notebook.
- Added unit tests in `tests/project-file.test.js` and Playwright tests in `e2e/dashboard.spec.js`.
- Added all-eight-locale project action/status labels.

### Commits
- Service: `51ce41c16837ae3b48b65af0cfc978cd544dbed0`
- Legacy migration hardening: `f5170eec3ab7bca57e74a77ceaffc4270c39ce23`
- App integration: `8aebf094b844eb1a3307e25917a13e2cf86aede1`
- i18n: `b6254b0620dd499c4a8875dda7c62e58a9e37e73`
- E2E: `3cef24a1ffbff4860a5da6ef7afd48da2178b6e2`
- Preserve unsupported local files: `52967c1f6d46090d67973a4f193fc41afe81bd1c`

### Validation
- Workflow runs triggered by the E2E commit: push `49072035969`, PR `49072040402`; both were in progress/pending at the time of this checkpoint.
- Documentation commits will trigger newer workflows. Inspect the exact latest branch head and both push and pull_request runs. Do not call this milestone verified until Node tests, API metadata check, Vite build, Playwright project round-trip and legacy migration tests, and Pages deployment pass.
- Potential issue to inspect: legacy row-ID migration and dataset validation on import; unsupported future-schema localStorage must remain untouched.

### Next actions
1. Verify latest full CI and fix any failure without weakening assertions.
2. Add explicit tests for failed import atomicity and future-schema localStorage preservation if current test coverage is insufficient.
3. Proceed to saved-result/current-engine comparison. A rerun must create a comparison record and must never silently replace the saved historical result.
4. Keep schema migrations explicit and add fixture coverage before changing schema version.

Do not merge PR #1 or push to `main`.

### Project workflow test refinement

- Project snapshots now include the bounded dataset Undo/Redo history. Both local save/load and downloaded project files pass `datasetHistory`.
- Unit coverage checks the before/after dataset snapshots survive round-trip without aliasing the original state.
- Browser coverage now verifies schema replacement on import, continued Redo after import, rejection of invalid files without mutating the workspace, and preservation of unsupported future-schema localStorage data.
- The first Playwright attempt identified two test issues: the existing CSV test used a non-unique generic file-input selector after adding project import, and the project round-trip used a fragile row-count assumption. CSV now targets the first (existing CSV) input; project import test mutates variable schema and verifies restoration plus Redo.
- Latest code/test commit: `a02af4d911c74675fc20c2880f38fa8a93f1cca1`. Re-check the latest push and PR workflows after the documentation checkpoint.

### Final Phase 6.2 validation — 2026-12-13

- Final code/test head: `fa9a5338fa71f55053d102d9ff63b0b78b102578`.
- Push workflow `49073090917` completed successfully: npm tests, API metadata check, Vite build, Playwright browser suite, Pages artifact upload, and deployment.
- PR workflow `49073094459` completed successfully: npm tests, Vite build, and Playwright browser suite.
- Both CSV-import E2E selectors now explicitly target the CSV input, avoiding strict-mode collisions with the project import input.
- Phase 6.2 is validated. The next planned milestone is saved-result vs current-engine comparison. Important prerequisite: preserve the exact original analysis input snapshot at execution time; do not attempt to reconstruct it from a later edited dataset. Reruns must never overwrite historical results.

## Phase 6.3 handoff — immutable analysis input snapshots

- `src/services/analysis-input-snapshot.js` captures the execution-time dataset needed to reproduce a Notebook result: stable dataset/revision, selected dependency variables and metadata, every row ID/order, and values. Dataset-wide/unproven dependencies conservatively capture all variables.
- `runAnalysis` snapshots options and input at the start of execution. The resulting Notebook record stores `inputSnapshot`; `replaceNotebookBlock` permits this field.
- `analysis-export.js` now prefers the saved input snapshot, so stale results can still be exported reproducibly after the live worksheet changes. It does not attach current worksheet data to old records. Legacy records without snapshots retain conservative behavior.
- Tests added: `tests/analysis-input-snapshot.test.js`, stale-result export coverage, and an E2E test that changes the worksheet after running T-tests and verifies the downloaded input still contains the original 24 rows.
- Latest code/test commit: `097ef32c441ab2ab5fd6a3e99ffd87f3b8291143`. Verify CI before continuing.
- Next: verify snapshots survive background recalculation and versioned project round-trip. Then add current-engine rerun comparison as a separate Notebook record; the original saved result must remain untouched.

### Latest Phase 6.3 checkpoint

- Code/test head: `49fe36d88d050ea49063dc68e4eed45c0b684dbf`.
- Node tests, API metadata check, Vite build, and `dist/index.html` check passed in push workflow `49074183567`.
- Playwright is still running in push workflow `49074183567` and PR workflow `49074186746`. Inspect their final outcomes and failure logs before continuing.
- E2E refinement: Notebook inspector is not mounted in Data view, so the status assertion occurs after returning to T-tests. The record is fixed before adding a row to prevent the automatic recalculation queue from replacing the old input snapshot; then the export must still contain the original 24 rows while the worksheet has 25.
- Project round-trip tests also assert Notebook input snapshots are retained.
- Next: after CI is green, update this handoff with final run IDs, then continue with current-engine comparison. Implement comparison as a separate Notebook record using `inputSnapshot.dataset`; never overwrite the saved original result.

### Phase 6.3 final verification

- Code/test commit: `49fe36d88d050ea49063dc68e4eed45c0b684dbf`.
- Push run `49074183567`: npm tests, API metadata check, production build, dist check, Playwright browser suite, and Pages artifact upload all passed. The deploy job was cancelled after a documentation-only commit; this does not affect code validation. Previous Pages deployment on the project-file milestone passed.
- PR run `49074186746`: npm tests, API metadata check, production build, and Playwright browser suite all passed.
- The project-file round-trip preserves Notebook input snapshots. The fixed-result E2E test confirms the saved input remains 24 rows after the live worksheet is changed to 25 rows.
- Latest docs-only branch head: `c29dca95deaee58c69f2e000706f69aafd0bf2d4`.
- Next: implement current-engine rerun comparison from `record.inputSnapshot.dataset`. Create a separate Notebook record, preserve the source record byte-for-byte, compare structured result values, and show version/difference metadata. Do not run the comparison against the current live dataset.

## Phase 6.4 handoff — comparison core only

- Added `src/services/analysis-comparison.js` and `tests/analysis-comparison.test.js`.
- The helper recursively compares nested result objects/arrays, reports exact numeric absolute/relative differences, type/value changes, missing fields and array-length differences, and caps displayed detail while retaining the full count.
- This is only the comparison engine; no Notebook UI integration or rerun flow exists yet.
- Latest service commit: `f0ea75b82d4de25bef437d146e49cdf0b5648a71`; test commit: `0778ae69056cbd154ee41ca6555773cf00704800`. CI has not yet been run on these commits.
- Next implementation: extend `runAnalysis` with an immutable `executionDatasetOverride` and saved-record options/locale. Add `compareNotebookBlock(record)`: require `record.inputSnapshot.dataset`, duplicate the original as a fixed comparison record with `comparisonOf: record.id`, open its section/options, and rerun against a structured clone of the snapshot. The source record must remain unchanged. Store comparison output on the duplicate and render a localized summary/difference table. Add E2E proving the original record's result/timestamp do not change.

## Phase 6.4 — current-engine comparison — implementation checkpoint

- Implemented `src/services/analysis-comparison.js` and its tests. It compares nested result objects/arrays and reports numeric absolute/relative differences, type/value changes, missing fields, and array-length changes. Difference detail is capped while the full count is retained.
- Added a localized Notebook action to compare a fixed historical result against the currently installed rStats.js engine. The source must be fixed first so the background recalculation queue cannot overwrite it during comparison.
- The rerun uses a structured clone of the source `inputSnapshot.dataset`, restores its saved options, and uses the saved locale. It is isolated from the live worksheet revision.
- The comparison is stored as a separate fixed Notebook record. It includes `comparisonOf`, the structured comparison, current engine/software provenance, and a new input snapshot. The original record is not patched.
- UI shows equivalence/difference status, total difference count, bounded paths, before/after values, absolute and relative numeric differences. Comparison labels and the prerequisite explanation cover all eight locales.
- Tests added/updated: comparison service unit tests, Notebook comparison metadata allowlist test, and Playwright verification that the full original record remains unchanged and the comparison record contains the original input rows.
- Implementation head before documentation commit: `01573f0776d0b49c4ef53f86262717775980721a`.
- CI on earlier head `2d7e357a3a7a7dc68c9a31268ece63e30544c0dc` passed npm tests, API metadata checks, Vite build, and dist check. Browser tests were cancelled when later commits superseded the run; final-head Playwright validation remains outstanding.
- Next: complete final-head CI, fix browser failures, then improve comparison exports/navigation and test cross-version project migration.

## Phase 6.4 — final validation and next handoff

- Verified code head: `a17cf439a311098aa1b203045544a79292eebe65`.
- Push run `49078451418`: dependency audit, Node tests, API metadata checks, production build, dist check, all Playwright tests, Pages artifact upload, and Pages deployment passed.
- PR run `49078454927`: dependency audit, Node tests, API metadata checks, production build, dist check, and all Playwright tests passed. Deployment was skipped as expected for PR events.
- The first comparison E2E attempt exposed a Vue proxy cloning issue. The handler now calls `structuredClone(toRaw(snapshot.dataset))`; the final E2E suite passed.
- Comparison requires the source result to be explicitly fixed. The rerun uses the saved input snapshot/options/locale and creates a new fixed record. The complete original record remains unchanged.
- Next: add explicit source/current engine-version labels, source navigation from a comparison record, and tests that project-file and JSON export round-trip comparison metadata. Then implement deterministic seed capture where supported and continue the planned output export formats.

## Phase 6.5 — deterministic ETS seeds — final verification

- Code/test head: `6dbe698f5ce66934532a1181247662b821a655ad`.
- Direct ETS and rolling-origin forecast-comparison workflows now generate a secure 31-bit seed when none is supplied, persist it in Notebook options and result metadata, and reuse it for reruns/comparisons. Explicit values are range-validated against rStats.js.
- `tests/ets-seed.integration.test.js` verifies that rStats.js AAM simulation intervals are exactly reproducible with the same seed.
- Playwright test verifies the auto-generated seed is stored and that rerunning the ETS block reproduces the same forecast intervals.
- Push workflow `49081275226`: all tests/build/87 Playwright tests/Pages deployment passed.
- PR workflow `49081279588`: all tests/build/87 Playwright tests passed; deployment skipped for PR event.
- TSCV currently uses only forecast means, not stochastic intervals, so its reported accuracy metrics do not depend on random simulation. Do not add seed plumbing unless the result starts retaining stochastic interval quantities.
- Next: add richer before/after audit history, then implement CSV/TSV/SVG/PNG/PDF exports with fidelity checks and expand the analysis catalogue.


## Phase 6.6 — ARIMA external-regressor E2E timing fix — verified

- Final head: `6309db73b2cee46f19a712b57672cc9282e2d488`.
- Fixed a CI timing-sensitive Playwright assertion without reducing statistical workload or weakening expected-result assertions:
  - test timeout: 180 seconds;
  - forecast-comparison result visibility timeout: 150 seconds.
- Push workflow `49085149514`: all Node tests, API metadata checks, production build, dist check, all 87 Playwright tests, Pages artifact upload, and Pages deployment passed. The ARIMA xreg integration test took 1.1 minutes.
- PR workflow `49085154526`: all Node tests, API metadata checks, production build, dist check, and all 87 Playwright tests passed. The ARIMA xreg integration test took 55.7 seconds. Deployment skipped as expected for PR.
- Pages reported successful deployment of this exact commit to `https://numero-uno-jpn.github.io/rStats-Studio/`.
- PR #1 remains open and Draft; no merge was performed.
- Continue next with audit-history improvements and export fidelity work (CSV/TSV/SVG/PNG/PDF), checking the live branch HEAD before editing.


## Phase 6.7 — dataset audit history implementation

- Implementation/test head: `64c77c9740723231085d3f9d50b6827cedfc5a57`.
- `dataset-audit.js` is now wired into App.vue. Dataset edits, row/column/schema/order changes, replacements, data imports, Undo and Redo append audit events.
- Project JSON includes optional `datasetAudit` under existing schema v1. Older schema-v1 projects and legacy projects default to an empty log; project import restores the source log and appends a project-import event.
- The Data > Change history panel shows the latest 20 events, with at most 20 detail rows per event. Audit history is independent of Undo/Redo and survives project export/import.
- The interface explains that the log is local and not tamper-proof or a regulated audit system. Eight locales are covered.
- Audit diff generation consumes the existing row/metadata diff summaries so detailed value comparisons are scoped to changed rows/columns.
- PR run `49085799521` passed all Node tests, build checks and 87 Playwright tests, including audit timeline and project round-trip assertions.
- Push run `49085796648` remains pending behind older Push run `49085791083`; verify the latest Push workflow and Pages deploy before calling this milestone fully CI-verified.
- Next: complete Push CI/deployment, then CSV/TSV/SVG/PNG/PDF export fidelity work. Re-check the branch head before editing.


## Phase 6.8 — CSV/TSV export

- Added Data workspace buttons for UTF-8 CSV and TSV download; both use BOM + CRLF and delayed object-URL revocation after download initiation.
- Shared serializer quotes delimiters, quotes and embedded line breaks. Text-cell whitespace is preserved on import; numeric whitespace is normalized before numeric parsing.
- Unit tests cover CSV/TSV round-trip edge cases; E2E verifies both download names, UTF-8 BOM, and delimiter headers.
- CSV/TSV preserve cell data but not Studio variable metadata. Use the rstatsproj project export for full project fidelity.
- Code changes are based on 852e46641d778add91e9b8d6cf435d9f5416c7df; CI must be run and verified after the commit.


## Phase 6.9 — chart export

- SVG downloads now include explicit dimensions and inline computed styles so charts remain styled outside the application.
- Added high-resolution 2× PNG downloads rendered on a white canvas. SVG is retained for scalable/vector use.
- Eight locales have both export labels and the PNG fallback error message.
- Browser test verifies PNG signature and suggested filename. CI confirmation is required after commit.
- Next: print-oriented report layout and browser Print / Save as PDF workflow; do not claim PDF/UA or tagged-PDF compliance without a separate validation.


## Phase 6.10 — print / Save as PDF

- Added a localized Print / Save PDF button to the current analysis result panel. It opens the browser print dialog; PDF output uses the browser's Save as PDF destination.
- Print CSS hides application chrome and controls and prints only the current results card, including result text, provenance, tables and inline SVG charts.
- E2E checks the print action and print-media visibility. The browser-generated PDF is not claimed to be tagged, PDF/UA, or otherwise certified accessible.
- Next: validate latest Push/PR CI and Pages deployment; then inspect page breaks with long results and multi-page tables/charts.


## Export/print milestone CI confirmation

- Code head ad49c18b7d275b3a5b6064f0bbb0317b8d4cc80b passed PR workflow 49087760149 and Push workflow 49087755565.
- Push workflow completed GitHub Pages deployment successfully. PR #1 is still Draft and unmerged.
- E2E includes UTF-8 CSV/TSV downloads, PNG file signature, and print media visibility / print action.
- Next: validate pagination for long results and charts/tables; consider adding dataset and analysis configuration to printed reports. Keep browser-generated PDF claims limited to what is tested.


## Phase 6.11 — report input provenance

- Added a print-visible input summary sourced from each analysis record's immutable input snapshot: dataset name, included row count, and variable labels/names.
- The panel is absent when no valid stored input snapshot exists. It does not fall back to the current worksheet and therefore avoids misrepresenting stale analyses.
- Eight locale strings and a browser assertion cover the captured dataset and selected variables.
- Next: inspect print pagination for long output, wide tables and diagnostic SVGs.


## Phase 6.11 CI confirmation

- Code head 8fa3b19141141d071157b2b67dfe4ee57f809781: PR run 49088940112 and Push run 49088935583 both succeeded.
- All Node/API/build/browser E2E checks passed; GitHub Pages artifact upload and deployment also succeeded.
- The report input snapshot and engine provenance panels are tested separately. The E2E selector excludes the input summary when asserting engine provenance.
- PR #1 remains Draft and unmerged.
- Next: assert a real browser-generated PDF artifact and inspect multi-page print pagination, then resume analysis catalogue expansion.


## Phase 6.12 — real PDF / pagination validation

- Print results now flow in normal document layout under print media instead of absolute positioning; this is necessary for reliable multi-page pagination.
- The print stylesheet hides the analysis-options sidebar, repeats table headers, avoids splitting table rows, and applies widow/orphan constraints to formatted output.
- Browser E2E generates an actual A4 PDF with a 180-line fixture and verifies its PDF signature and multi-page page-tree entries.
- Await CI before marking the milestone complete.


## Phase 6.12 — multi-page PDF validation passed

- Code head 7014910c5fdda6121e23989f466a45ed2fda195e passed PR run 49089914664 and Push run 49089911548, including Pages deployment.
- Browser E2E generated a real A4 PDF with a 180-line fixture, validated the PDF signature and multiple page objects, then removed the fixture before continuing assertions.
- Print uses normal flow to permit pagination, hides analysis options, repeats table headers, and constrains row / widow / orphan breaks.
- PR #1 remains Draft and unmerged.
- Next: audit analysis catalogue coverage end-to-end (method availability, all options, guards, results, and eight locales).


## Phase 2.2 — catalogue coverage

- Added all-eight-locale label checks for category/method IDs and unique/searchable-term checks for the complete analysis catalogue.
- Frequencies now has a structured result table showing level, count, percent, valid n, and missing n; previously only the generic formatter was displayed despite unit coverage of the counting function.
- E2E validates the sample's two categories and 50% counts.
- Next: inspect remaining methods for generic-only output and GUI option coverage.


## Phase 2.2 catalogue checkpoint

- Code head 708d78c21c17b9ea7b0b98575da87eb709619ec9 passed PR 49090976940 and Push 49090972328; Pages deployment succeeded.
- Catalogue label completeness, unique IDs and search-term discoverability are now tested across all eight locales.
- Frequencies now has a dedicated structured result table and browser coverage for category counts and percentages.
- PR #1 remains Draft and unmerged.
- Next: inspect remaining result renderers and GUI option/validation coverage method by method.


## Phase 2.2 — correlation result panel (2026-12-13)

- Added a structured correlation result panel alongside the native rStats.js formatted output.
- Pearson displays the coefficient, test statistic, p-value, and the engine-provided confidence interval. Spearman and Kendall display only the estimate, statistic, and p-value; no confidence interval is fabricated.
- Complete, missing, and invalid pair counts remain visible in the sample-information panel.
- Added all five new labels to all eight locales (en, ja, zh, ko, es, de, fr, pt-BR).
- Playwright coverage checks Pearson's four rows, rank methods' three rows, absence of rank-method confidence intervals, and Japanese labels.
- Code head before this checkpoint: a3de885d3d994b8cdba28e0898fbfb8df2a16950.
- Push run 49092707215 and PR run 49092710415: dependency install, Node tests, and production build passed; Playwright browser tests were still running when this checkpoint was written. Pages deployment is not yet confirmed.
- Next: confirm both workflows and Pages deployment. If browser tests fail, inspect the failing test and logs; do not weaken assertions. Then continue the catalogue audit, prioritizing regression's generic-only result output and verifying option/guard coverage.


## Phase 2.3 — structured linear regression results (2026-12-13)

- Regression now returns a dedicated `kind: 'regression'` result while preserving the engine's formatted output and diagnostic plot data.
- Added a structured coefficient table: worksheet variable name, estimate, standard error, confidence interval bounds, t statistic, and p-value. Coefficient intervals are calculated by rStats.js `confint` using the user-selected confidence level; aliased coefficients are explicitly marked not estimable.
- Added residual standard error, R-squared, adjusted R-squared, overall F statistic/p-value, observation count, and residual degrees of freedom.
- Exposed the intercept option and confidence-level control in the GUI; both are captured in notebook option snapshots for reproducibility.
- Added translations for all new regression controls/results in all eight supported locales.
- Added an independent numerical reference fixture for coefficients, standard errors, sigma, R-squared, adjusted R-squared, F test and 95% coefficient intervals. Added Playwright coverage for the structured table, translated labels, confidence-level default, and intercept toggle.
- Final code head: eb1e04045e3c54516d74426937bf95725fd13f4e.
- Push workflow 49095725449: npm tests, production build, Playwright browser tests, Pages artifact and GitHub Pages deployment all succeeded.
- Pull Request workflow 49095731153: npm tests, production build and Playwright browser tests succeeded.
- PR #1 remains Draft/open/unmerged; main was not modified.
- Next: add a formula editor to regression so multiple predictors and formula terms can be specified directly; preserve selector-based quick setup, clearly expose the v1…vN variable aliases, and ensure the formula and options are captured in Notebook snapshots. Then continue structured-output audit for nonparametric results and option coverage.


## Phase 2.4 — regression formula workflow (2026-12-13)

- Added a direct rStats.js formula editor to the regression form. Blank formula retains the selector-based quick path; a supplied formula takes precedence and supports multiple predictors and factor terms.
- Added an eight-language formula hint and an on-screen `v1…vN` alias map to the current worksheet labels.
- Formula and confidence/intercept settings are included in the saved Notebook options; the actual formula is also stored on the result. The intercept checkbox is disabled for a custom formula so the formula controls intercept semantics.
- Coefficient row labels now map plain and `factor(vN)` coefficient names back to worksheet variable labels, retaining factor level suffixes.
- Playwright test covers selector-based simple regression, confidence intervals, intercept toggle, Japanese result labels, and multi-predictor formula `v4 ~ v3 + factor(v2)` including human-readable coefficient names.
- Final code head: b072e8cd2964894309acc293fcb925cc9803f14f.
- Push workflow 49096691295: Node tests, production build, Playwright browser suite, Pages artifact and GitHub Pages deployment succeeded.
- Pull Request workflow 49096695378: Node tests, production build and Playwright browser suite succeeded.
- PR #1 remains Draft/open/unmerged; main remains untouched.
- Next: inspect and improve structured nonparametric results (Wilcoxon rank-sum and Kruskal–Wallis), including sample accounting, post-hoc rows, confidence intervals when available, and GUI option validation. Then audit regression GUI exposure of lm options (weights, naAction, contrasts and levels) without hiding formula capabilities.


## Phase 2.5 — structured nonparametric test results (2026-12-13)

- Added a dedicated results panel for Wilcoxon rank-sum and Kruskal–Wallis analyses.
- Both methods now show the named test statistic, statistic value, p-value and alternative hypothesis; Kruskal–Wallis also shows degrees of freedom.
- When requested, Wilcoxon shows the Hodges–Lehmann location-shift estimate and the engine-reported confidence interval/achieved confidence level. No interval or estimate is shown when the engine did not return one.
- Existing complete/missing/invalid row accounting, group counts, and post-hoc comparison tables remain intact; post-hoc warnings are surfaced.
- Added the Hodges–Lehmann estimate label in all eight locales and browser assertions for both Wilcoxon and Kruskal–Wallis panels.
- Code head: b05712a8c6b876ca0d6aa1c00301271493346c3d.
- Push workflow 49097284184: Node tests, production build, Playwright suite, Pages artifact and GitHub Pages deployment succeeded.
- Pull Request workflow 49097288353: Node tests, production build and Playwright suite succeeded.
- PR #1 remains Draft/open/unmerged; main remains untouched.
- Next: audit the remaining nonparametric GUI options against the rStats.js API, then expose the remaining linear-model options (weights, naAction, factor contrasts/levels) through GUI controls or formula syntax and test their notebook replay.


## Phase 2.6 — advanced linear-model options (2026-12-13)

- Exposed the `lm` weights option through a numeric continuous-variable selector; the selected worksheet variable is translated to the internal `vN` alias expected by the formula data frame.
- Exposed `naAction` choices `omit`, `exclude`, and `fail`.
- Added per-factor contrast selection for `contr.treatment`, `contr.sum`, and `contr.helmert`, plus comma-separated factor-level ordering. Empty and duplicate level entries are rejected before fitting.
- Advanced settings are captured in the Notebook option snapshot and passed to rStats.js `lm` without reimplementing model fitting.
- Added eight-language labels/help for the new controls and browser coverage for weighted multi-predictor factor regression, missing-value action, contrast and level order.
- Fixed an i18n parse issue caused by apostrophes in single-quoted locale strings; all locale files now parse in CI.
- Final code head: a1e734302006f5a445178fbe7b09bdbceda6a817.
- Push workflow 49098135754: Node tests, production build, Playwright suite, Pages artifact and GitHub Pages deployment succeeded.
- Pull Request workflow 49098139890: Node tests, production build and Playwright suite succeeded.
- PR #1 remains Draft/open/unmerged; main remains untouched.
- Next: add targeted regression tests for weights and `naAction` with real missing observations, then review whether factor level/contrast settings are validated against formula terms. Continue auditing other analysis families for structured result presentation and replay completeness.


## Phase 2.7 — regression option verification and missing-data semantics (2026-12-13)

- Added independent weighted least-squares reference coverage for formula-based `lm(weights: 'w')`.
- Added `naAction` reference coverage for `omit`, `exclude`, and `fail`, checking fitted row indices and the recorded `naAction` metadata.
- Important API behavior verified: `na.exclude` records the omitted row positions on the fit; the fit's raw residual/fitted arrays remain restricted to rows used. Row-wise padding is performed by the engine's extraction helpers, not by mutating those fit arrays.
- Added eight-language help text explaining the distinction among missing-value actions. When a fit actually drops rows, the structured regression result also shows the applied action metadata.
- Weighted factor-regression E2E continues to cover selected weights, `exclude`, `contr.sum`, and explicit level order; Notebook snapshots retain these options.
- Final code head: aefad21a2e0f6f4a448738459b2eaf9f2efec77b.
- Push workflow 49099102603: Node tests, production build, Playwright suite, Pages artifact and GitHub Pages deployment succeeded.
- Pull Request workflow 49099106822: Node tests, production build and Playwright suite succeeded.
- PR #1 remains Draft/open/unmerged; main remains untouched.
- Next: review whether factor contrast/level controls should include numeric variables explicitly wrapped with `factor()`, and test invalid level orders and missing-data behavior in the browser. Then continue the structured-output audit with GLM and survival analyses, checking result intervals and saved option replay.


## Phase 2.8 — factor option coverage and validation (2026-12-13)

- Factor contrast/level controls now cover all non-ID categorical worksheet variables, including numeric nominal/ordinal columns that the user explicitly wraps with `factor(vN)` in the formula.
- Added localized guidance explaining that contrasts and level ordering apply to factor terms and showing how to use `factor(vN)` for numeric categorical columns.
- Added pre-fit validation for empty and duplicate factor level entries, with a browser test confirming the localized error is shown.
- Added localized `naAction` guidance clarifying `omit`, `exclude`, and `fail`; when missing rows are actually removed, the applied action is shown in the structured regression result.
- Unit tests cover weighted least-squares coefficients against an independent fixture and the distinct `omit`/`exclude`/`fail` behaviors. The `exclude` fit retains omitted-row metadata while raw fitted/residual vectors remain on used rows; padding is a separate extraction behavior.
- Final code head: e288732cdd008a009ee8ee672de6f2966da5e632.
- Push workflow 49099634548: Node tests, production build, Playwright browser suite, Pages artifact and GitHub Pages deployment all succeeded.
- Pull Request workflow 49099639775: Node tests, production build and Playwright browser suite succeeded.
- PR #1 remains Draft/open/unmerged; main remains untouched.
- Next: add a structured Kaplan–Meier summary table (stratum, records, events, median survival with confidence bounds, restricted mean, warnings) alongside the curve and risk table. Then audit survival/Cox replay and result options.


## Handoff — 2026-12-13: Survival / Cox checkpoint

Working branch: `work/vue3-dashboard-foundation`  
PR: #1 Draft/open; do not merge.  
`main`: unchanged.  
Statistical engine: rStats.js 1.44.0; all statistical fitting and inferential calculations must remain in rStats.js.

Completed in this work unit:
- Kaplan–Meier structured summary table displays strata, records, events, median and engine confidence bounds, restricted mean, and warnings.
- Survival curve transformation and Cox model options are verified through Notebook persistence and browser reload.
- Added missing eight-locale `globalPhTest` strings; the Cox global PH test control no longer shows a raw translation key.
- Cox confidence-interval table and native summary headings now show the user-selected confidence level, not a hard-coded 95%.
- Added dedicated Cox interval label keys so meta-regression's separate fixed-level labels remain unchanged.
- An initial E2E attempt failed only because the robust-variance label selector did not match the actual label. The test now targets the exact visible text; no statistical checks were weakened.

Last fully verified code checkpoint: `52bc63832d5adb37db5decbda9f010560b33ff2d`; Push run `49101437448` and PR run `49101443595` both passed Node tests, build, Playwright, and Pages deployment (Push).
Current work after that checkpoint: dynamic Cox confidence-level labels, eight-locale generic Cox interval labels, and a 90% E2E assertion. Current code/test head before the progress/handoff commits: `ad10e6cd1712c0beb53cee5abd68102eede6113e`. CI for this refinement is pending.

Next actions:
1. Verify Push and PR CI for the latest branch head, including the 90% confidence-level label assertions.
2. Record the final CI and Pages result here and in `PROGRESS.md`.
3. Continue the structured result / GUI option / Notebook replay audit with GLM and other model families.
4. Keep all statistical calculations in rStats.js; do not add custom fitting, test statistics, confidence intervals, or distribution calculations.
5. Never modify `main` or merge PR #1 without explicit authorization.


## Handoff — 2026-12-13: Survival group comparison

Current branch: `work/vue3-dashboard-foundation`; PR #1 remains Draft/open/unmerged; do not touch `main`.

New implementation after the Cox confidence-level milestone:
- Grouped Kaplan–Meier analyses now call rStats.js `api.tests.survdiff(time, status, group, { rho })`.
- `rho=0` is log-rank; `rho=1` is Peto–Peto modified Gehan–Wilcoxon; any other finite rho is labelled Harrington–Fleming G-rho.
- The new `SurvivalComparison.vue` displays engine-provided group n, observed/expected events, chi-square, df, p-value and warnings.
- The group comparison is included in copied/formatted result text and localized across all eight app locales.
- Old Notebook records without `survivalRho` default to 0 on replay; empty or non-finite input is rejected.
- E2E coverage includes default log-rank, rho=1, reload persistence, and Japanese rendering.

Engine contract was verified from rStats.js 1.44.3 `src/models/survival.ts` and its API reference: `survdiff(time, status, group, options)`, result fields `groups`, `n`, `obs`, `exp`, `chisq`, `df`, `pValue`, `warnings`. Studio does not implement survival inference.

Current head before this handoff commit: `660cc039203d684a58acf171f1ec30d6e9be4dad`; the current CI for this feature is pending. Previous checkpoint `d7f745b3fc713520e3e94b0e65c9875d0d443f76` passed Push and PR CI, and Push Pages deployment.

Next:
1. Verify current Push and PR CI.
2. Audit stratified log-rank / G-rho comparison, ensuring the app only exposes options supported by rStats.js.
3. Implement adjusted survival curves from Cox fits if the existing UI does not yet expose `survfitCoxph`.
4. Verify result export, Notebook replay, stale/fixed behavior and all eight locales for the survival family.
5. Then continue GLM structured-result and option/replay audit.


## Handoff — 2026-12-13: Cox-adjusted survival curves

The grouped Kaplan–Meier comparison feature is in place. Current additional work integrates Cox-adjusted survival curves.

- For Cox formula fits supported by rStats.js, Studio calls `api.tests.survfitCoxph(fit, { confInt: confLevel })`.
- The current first iteration uses the engine's default covariate-mean profile (one adjusted curve).
- Engine-returned survival, lower/upper confidence limits, event/censor/risk counts, median and warnings are reshaped into the existing survival plotting contract. This is presentation mapping only; no statistical values are computed by Studio.
- Cox formulas with `strata()`, `cluster()`, or counting-process `Surv(start, stop, event)` terms show an explicit unsupported notice; the Cox fit, forest plot and PH diagnostics remain available.
- The adjusted curve inherits the Cox confidence level; its median and limits are included in copied/formatted result text.
- All new labels/errors are translated in eight locales. E2E coverage checks unsupported default stratified formula, then removes `strata()` and verifies the adjusted curve and Japanese label.

Engine contract was checked in rStats.js `src/models/survfitCoxph.ts`: formula fit form supports right-censored Cox fits without strata/clusters/counting-process data; `newdata` can be added later for multiple profiles. The plot adapter in Studio only reshapes returned arrays.

Current code checkpoint before the progress/handoff updates: `4fb2b8d4647cab330aea5face4fc52e1165e7609`; CI is pending. The previous group-comparison checkpoint passed Push and PR workflows (including Playwright).

Next:
1. Verify CI for Cox-adjusted curves.
2. Add user-editable `newdata` profiles for `survfitCoxph` (one curve per profile).
3. Expose the remaining supported `survfit` options in the GUI: estimator type, cumulative-hazard estimator, robust variance, restricted-mean limit, confidence transformation/level, and time scale. Ensure all values are saved/restored in Notebook.
4. Do not add stratified log-rank controls unless the rStats.js `survdiff` API supports them; current `SurvdiffOptions` contains only `rho`.
5. Continue GLM result/option/replay audit after survival coverage is complete.


## Handoff — 2026-12-13: survfit options and replay

- Full supported `survfit` options are now exposed: `stype`, `ctype`, `robust`, `rmean`, `confType`, `confInt`, and `scale`.
- Advanced settings are in a collapsible UI panel.
- Optional start-time, subject-ID and case-weight columns are selectable. Validation: ID requires start; start is numeric and earlier than stop; weights are numeric/non-negative.
- Because current `survdiff` accepts only `rho` beyond its time/status/group arguments, grouped comparisons are suppressed when start times or weights are used. The UI explains this instead of silently performing an incompatible unweighted comparison.
- All new option state is in `analysisOptionRefs` and is saved/restored in Notebook.
- Confidence-bound labels reflect the selected `confInt`; restricted mean is hidden if the fit returns no finite value.
- E2E coverage added for non-default option persistence, 90% confidence labels, and weighted comparison suppression.
- Latest code/test checkpoint before documentation commits: `a1bf86962803ca3a560b8d2a8bdb6f3230c76a50`; CI pending.

Next: verify CI; add user-editable `newdata` profiles for Cox adjusted survival; audit all survival APIs and Notebook replay. Only then move to GLM. Keep statistical calculations in rStats.js; Studio may validate inputs and reshape engine output for display, but must not compute estimates/tests/intervals.


### Phase 2.13 CI verification

- Code checkpoint `8c4951ff06ab049f8d7653e2a28210f5fae9bbe2` passed Push workflow `49105233011` (including Pages deploy) and PR workflow `49105236521`.
- The first attempt failed only because an E2E test hard-coded a weight column ID absent from the selector; the test now selects the first available numeric column and both workflows pass.
- Next feature: allow explicit covariate profiles (`newdata`) for Cox-adjusted survival curves, one curve per row/profile, using `survfitCoxph` returned arrays only. Preserve engine-only inference.


## Handoff — 2026-12-13: Cox adjusted profiles complete

- Cox adjusted survival now supports up to eight named `newdata` profiles. Profile fields are derived from the right-hand-side `vN` terms in the formula; numeric fields accept finite numbers and categorical fields select observed data levels.
- No custom profiles means the rStats.js default mean-covariate curve.
- The full rStats.js 1.44.0 `SurvfitCoxphFitOptions` surface is exposed: `newdata`, `confType`, `confInt`, and `times`. `times` is parsed as a comma/semicolon/space-separated list and plotted using the engine's `at` result.
- The display reshapes engine arrays only. Adjusted profile plots hide KM risk tables/censor marks and show per-profile median and confidence limits. Confidence level is independent of the Cox coefficient/forest confidence level.
- Unsupported formula cases are detected and explained: `strata()`, `cluster()`, `offset()`, and counting-process `Surv(start, stop, event)`.
- Profile values, labels and curve options persist in Notebook. Eight locales are updated.
- Code checkpoint `37c2522efcd506e462f22f25ea7ae30979e9dcdc` passed Push workflow `49107121941` and PR workflow `49107126217`; Pages deployment succeeded.

Next: audit the complete survival API surface in the Studio catalogue and ensure every supported function/option has UI, validation, output, and Notebook replay. Specifically inspect competing-risk `cuminc` and any multi-state functions/options before moving to GLM. Do not implement unsupported APIs manually; keep all statistical computation in rStats.js.


## CI recovery — competing-risk chart selector (2026-12-13)

- Branch-head CI for `fe3999804d4cefd30c24f12f31fd720f48568620` passed npm tests, API metadata checks, production build and dist validation, but both Push run `49110315166` and PR run `49110319266` failed in the same Playwright assertion.
- Failure diagnosis from the job log: `.survival-plot-host svg` matched three SVG elements because the selector also matched nested SVG descendants; the chart itself rendered. No statistical calculation, plot-data adapter, or production UI change was needed.
- Corrected the E2E selector to target the direct SVG root (`.survival-plot-host > svg`) and explicitly select the first chart host. Commit: `eff9ccd6d79465e40b77c764b62a27786339513a`.
- New Push and PR workflows for this correction must be checked before marking the recovery complete. Do not weaken the assertion or change survival/cuminc calculations.
- Next: verify both workflows; then continue GLM option/result/replay audit and broaden plot/API workflows using rStats.js-native fit and plot-data APIs.


## 2026-12-13 — GLM completion and chart expansion

- Extended the GLM GUI to expose formula-fit options supported by rStats.js: prior weights, offset, NA action, factor contrasts, explicit factor-level order, starting coefficients, convergence epsilon and maximum iterations. Added quasi and negative-binomial families, quasi variance choices, negative-binomial theta and power links. The formula editor continues to support intercept control and custom terms.
- All GLM fitting, model-matrix construction, link/family handling and convergence remain in rStats.js. Studio only maps selected columns to the rStats.js DataFrame and validates option syntax/ranges.
- Added a dedicated Bland–Altman agreement workflow using `api.tests.blandAltman` and `plotApi.blandAltmanPlotData`, including method selection, difference direction, confidence level and package/exact agreement-limit intervals. Added plot and confidence-interval table.
- Added individual-observation Shewhart, CUSUM and EWMA workflows using rStats.js `qcc`, `cusum`, `ewma` and their plot-data APIs. No control limits, process sigma, CUSUM or EWMA statistics are calculated in Studio.
- Added localized labels for these workflows in all eight supported locales and Playwright coverage for the GLM options, Bland–Altman, and all three individual control charts.
- Verification on parent commit `cf726ab9b8d1287785a2c12d1dbe74e76a33edf0`: Push build + npm tests + production build + Playwright smoke tests + GitHub Pages deploy all succeeded; PR build + Playwright smoke tests succeeded. The suite had previously exposed two E2E assertions (Observable Plot figure's accessible SVG selector and a GLM test's assumed default link); both were corrected.
- Follow-up preservation fix: restored GLM's behavior of retaining a currently valid user-selected link when changing family; the negative-binomial E2E test now explicitly selects its log link. Latest commit `5acf954136b227a088c0ece8eb837a57fb30daee`; its fresh Push/PR workflows are pending at the time of this note. Do not treat the latest commit as fully verified until those workflows finish.
- PR #1 remains open and unmerged.

### Next implementation steps

1. Add optional profile-likelihood coefficient intervals via rStats.js `glmConfint` and sequential analysis-of-deviance tables via `glmAnova`; expose their supported tests and confidence/dispersion options in the GUI.
2. Extend quality control beyond individual observations: grouped X-bar/R/S charts and attribute p/np/c/u charts, with subgroup and size selection. Use rStats.js `qcc` and `qccPlotData` exclusively for statistics and limits.
3. Audit remaining rStats.js plot-data APIs for ROC/calibration, diagnostic, distribution and multivariate plots; prioritize charts with direct statistical interpretation and expose all relevant options.
4. Add E2E tests for Notebook snapshot/replay of the new chart and GLM options, then complete the full eight-locale UI audit.


## 2026-12-13 — GLM inference output completed

- Added optional profile-likelihood coefficient confidence intervals via rStats.js `glmConfint`, with selectable confidence level and LRT/Rao profile test.
- Added sequential analysis-of-deviance tables via rStats.js `glmAnova`, including default/Chisq/Rao/F/Cp/no-test selection and optional known dispersion.
- Added the CI bounds to the coefficient table and a separate analysis-of-deviance table. Failures in optional inference output are surfaced without discarding the fitted GLM result.
- Added eight-locale translations and E2E coverage for confidence-interval columns, the deviance table, advanced fit options and family variants.
- Latest code/test commit `32d8fe324816e6dedbb80230fcf9dc73581d848b`: npm tests, production build, Playwright smoke tests, Push workflow, PR workflow and GitHub Pages deployment all succeeded. One E2E selector was narrowed to the coefficient table after the ANOVA table introduced a second table with the shared base class.
- PR #1 remains open and unmerged.

### Next

1. Extend Shewhart control charts to subgroup data: X-bar, R, S and attribute p/np/c/u charts, with subgroup and size selection. All estimates and limits must remain in rStats.js.
2. Expose the remaining relevant qcc options (known sigma, manual limits, probability limits, and new-data monitoring where the dataset model supports it).
3. Audit remaining plot-data APIs for ROC/calibration, residual diagnostics, distributions and multivariate charts.
4. Test Notebook snapshots/replay for GLM inference and chart options in all eight locales.


## 2026-12-13 — Subgroup and attribute control charts

- Extended the Shewhart workflow from individual observations to grouped subgroups using the dataset's categorical subgroup column.
- Added grouped X-bar, R, S, p, np, c and u chart types; added g chart for individual event-interval data. For p/np, binary observations are counted per subgroup or pre-aggregated counts can be paired with a size variable. For u, subgroup defect counts can use an optional exposure/size variable.
- Added selectable qcc standard-deviation estimators, known custom process standard deviation, manual [LCL,UCL] limits, probability-limit confidence level, subgroup labels, run-length rule and moving-range width. Engine validates the chart-specific options.
- All subgroup statistics, estimates, control limits, and signal rules are calculated by rStats.js `qcc`; Studio only groups rows and prepares counts/sizes as data inputs. CUSUM and EWMA remain individual-observation workflows and are kept separate from subgroup mode.
- Updated the quality chart renderer for all qcc chart types and translated the controls/errors/titles in all eight locales.
- E2E coverage now verifies individual Shewhart, grouped X-bar, grouped p, CUSUM and EWMA. Latest commit `c1423160b18ec71ecce263e06100a20bc51f26d4`: npm tests, production build, Playwright smoke tests, Push workflow, PR workflow and GitHub Pages deployment all succeeded.
- Not yet exposed from qcc: phase-II `newdata/newsizes/newlabels` monitoring. Additional qcc type coverage (R/S/np/c/u/g) and Notebook replay verification remain.

### Next

1. Add phase-II new-data monitoring to Shewhart charts, with a distinct new-data variable/subgroup mapping and rStats.js `newdata/newsizes/newlabels`.
2. Audit and expose process-capability outputs if available in rStats.js; do not implement Cp/Cpk calculations in Studio.
3. Add E2E coverage for R/S/np/c/u/g charts, manual limits, custom sigma and probability limits; verify saved/replayed options.
4. Continue plot API audit for ROC/calibration, diagnostic, distribution and multivariate charts.


## 2026-12-13 — Phase-II monitoring and process capability

- Added phase-II monitoring data to Shewhart qcc workflows using rStats.js `newdata`, `newsizes` and `newlabels`. A separate numeric column can be selected as the new monitoring series; grouped charts reuse subgroup labels. The result view distinguishes phase-II points and reports their count.
- Added optional process-capability output for X-bar and individuals charts using rStats.js `processCapability`. GUI supports LSL, USL, target and confidence level; result view shows Cp/Cpl/Cpu/Cpk/Cpm estimates, confidence limits, expected and observed out-of-spec fractions.
- No process-capability index, expected defect fraction, or phase-II control limit is calculated in Studio; all remain in rStats.js.
- E2E coverage includes process capability, phase-II monitoring, subgroup X-bar and p charts, individual Shewhart, CUSUM and EWMA.
- Latest commit `5496d4f09c0b1f27521bb3225d8e000cb3c2328d`: npm tests, production build, Playwright smoke tests, Push and PR workflows, and GitHub Pages deployment all succeeded.
- Remaining qcc coverage: explicit E2E tests for R/S/np/c/u/g, phase-II subgroup attribute charts and Notebook replay of all qcc options.

### Next

1. Add E2E coverage for all supported qcc types and phase-II grouped monitoring, including missing subgroup/value/size cases.
2. Add Notebook snapshot/replay checks for qcc phase-II and process-capability options.
3. Audit remaining rStats.js plot-data APIs for ROC/calibration, residual diagnostics, distribution and multivariate plots.
4. Review all statistical workflows for option completeness and confirm Studio contains no statistical calculation beyond simple data preparation.


## 2026-12-13 — Control-chart coverage completed

- Expanded Playwright coverage to all exposed Shewhart qcc types: individuals, X-bar, R, S, p, np, c, u and g.
- Added phase-II checks for both individual and grouped X-bar data; added process-capability assertions for LSL/USL/target and capability-index output.
- E2E now also exercises individual CUSUM and EWMA after subgroup mode is cleared, verifying the UI resets subgroup-only state.
- Latest commit `18c7732617b9c52c0d82ab79c69ac88b6a340bba`: 96 Playwright tests passed; npm tests, production build, Push CI, PR CI and GitHub Pages deployment all succeeded.
- Remaining planned verification: Notebook snapshot/replay of qcc subgroup, phase-II and capability options; additional missing-data and invalid-size edge cases.

### Next

1. Add a Notebook persistence/replay E2E test for grouped X-bar with phase-II data and process capability.
2. Test missing subgroup labels, missing measurement/counts, invalid subgroup sizes, invalid binary p/np input and manual/probability limits.
3. Audit remaining rStats.js plot-data APIs for ROC/calibration, residual diagnostics, distribution and multivariate charts.


## 2026-12-13 — Notebook replay verification for quality control

- Added an end-to-end Notebook test that saves and reloads a grouped X-bar analysis with phase-II data and process capability, then re-runs the saved block.
- Verified that subgroup selection, qcc type, phase-II data column, LSL/USL/target, qcc newstatistics, and process-capability indices survive JSON persistence and re-execution.
- Latest commit f16867a1ea5ac2d89f01df7a6f5d4d569f21233f: npm tests, production build, all 97 Playwright tests, Push workflow, PR workflow and GitHub Pages deployment succeeded.
- The Notebook replay exercises the saved input snapshot and option set rather than relying only on live GUI state.

### Next

1. Add edge-case tests for missing subgroup labels, missing measurements/counts, invalid sizes, invalid p/np binary values, and manual/probability control limits.
2. Audit remaining rStats.js plot-data APIs and integrate high-value ROC/calibration, residual diagnostics, distribution and multivariate charts.
3. Review Notebook snapshot/replay for all newly added statistical options and ensure data-version provenance is visible.
4. Run an option-coverage audit against rStats.js API signatures; Studio must not calculate statistics itself.

## 2026-12-13 — エンジン版差分の再確認と次段階の安全策

- 作業再開時にGitHub上のrStats.js公開リポジトリを確認したところ、現行mainのpackage.jsonは `@numero-uno-jpn/rstats@1.44.3`。Studioのpackage.jsonは `1.44.0` に固定されている。
- これは直ちに更新すべきという意味ではない。StudioのAPIメタデータ生成・実行adapter・統計ワークフローは1.44.0を前提に検証されているため、無検証の依存更新は禁止する。
- 次のエンジン更新作業では、1.44.0→1.44.3の公開API・型宣言・plot-data API・結果構造の差分を監査し、互換性テストとNotebook再実行テストを通してから更新する。
- 現行Studioの管理図・Bland–Altman・生存曲線・回帰診断等の描画はrStats.jsの結果/plot-dataを描画レイヤーへ渡す構造を維持する。Studio側に統計計算を追加しない。
- PR #1はDraft維持、mainへの変更・マージなし。

## 2026-12-13 — rStats.js plot-data公開面の棚卸し

rStats.js 1.44.0の `src/entries/plot.ts` を確認し、公開plot-data APIを次の群に整理した。Studio側の搭載有無はカタログ・実装・Notebook再実行を照合して確定すること（エクスポートがあるだけで実装済みと判断しない）。

- 生存/診断精度: `survPlotData`, `cumincPlotData`, `rocPlotData`, `survTableData`, `coxphForestData`
- メタ解析: `forestPlotData`, `funnelPlotData`, `netgraphData`, `labbePlotData`, `baujatPlotData`
- 分布/探索: `qqPlotData`, `densityPlotData`, `boxplotData`, `ecdfPlotData`, `histPlotData`
- 回帰/時系列: `lmDiagnosticsData`, `coefPlotData`, `predictionBandData`, `acfPlotData`, `forecastPlotData`
- 多変量: `dendrogramData`, `biplotData`
- 推定周辺平均/順序回帰: `emmipData`, `emmPlotData`, `ordinalProbData`
- 品質管理: `blandAltmanPlotData`, `qccPlotData`, `cusumPlotData`, `ewmaPlotData`

優先監査対象はROC曲線、予測帯、係数プロット、分布図（QQ/density/box/ECDF/hist）、多変量（biplot/dendrogram）、推定周辺平均・順序回帰確率図。描画データはrStats.jsから取得し、Observable Plotは描画のみ担当する。ROC AUC、信頼帯、平滑化、クラスタ距離などをStudioで独自計算しない。

調査時点でrStats.jsのmainとv1.44.0の `src/entries/plot.ts` は同一blob SHAであり、少なくともこの公開エクスポート面では差分を認めなかった。依存全体の互換性が確認できたことを意味しない。

## 2026-12-13 — 統計計算のStudio内実装を是正

### 監査で判明した問題と修正

- `src/services/distribution-fit.js` が正規・指数・対数正規分布のMLEパラメータ推定、対数尤度、AIC/BICをStudio側で独自計算していた。rStats.js 1.44.0の公開APIには、この3分布の適合度推定を行う関数が存在しないことを宣言エントリーポイントで確認。
- 統計計算をStudioで代替実装しない方針に従い、上記の独自推定機能と結果テーブルを削除し、未対応の適合度推定を実装済みと誤認させないようにした。将来rStats.jsに適切な推定APIが追加された場合に再検討する。
- `summarize()` のTukey外れ値件数は、Studio独自の四分位範囲フェンス計算を廃止し、rStats.jsの `boxplotStats()` の返却値 `out` の件数を利用するよう変更。
- `test/rstats-service.test.js` を追加し、欠損・不正値の集計と外れ値件数がrStats.jsのboxplotStatsと一致することを検証。

### チャートAPI監査

- ChartBuilderにはヒストグラム、密度、ECDF、QQ、棒、箱ひげ、散布、折れ線、ROC、ACF、PACF、CCFが既にあり、ROCは `roc()` と `rocPlotData()`、分布図は各plot-data API、回帰トレンド帯は `predictionBandData()` を使用している。
- 回帰診断、生存曲線、Cox forest plot、Bland–Altman、品質管理、時系列/メタ解析チャートも専用結果コンポーネントに実装済み。
- 今回は重複するチャートを追加しない。次のチャート拡張候補は多変量解析ワークフローと `biplotData()` / `dendrogramData()` の専用UI統合。API Workbenchからの汎用呼び出しだけで、完成した分析ワークフローと見なさない。

### 次の作業

1. 最新HEADのNode tests/API metadata check、production build、Playwright、Push/PR CIを確認。新規rStats service testが成功すること。
2. Studio全体の統計演算監査を継続し、単純なデータ整形以外の推定・検定・分散・尤度・信頼区間・管理限界計算が残っていないか調べる。
3. `prcomp()` + `biplotData()`、`dist()` + `hclust()` + `dendrogramData()` を使う多変量ワークフローを追加する場合、入力変数選択、欠損行処理、オプション、Notebook保存/再実行、8言語、E2Eを一体で実装する。
4. ROC/較正についてはrStats.jsに較正曲線用の統計APIがあるか確認し、なければStudioで自作しない。

統計計算はrStats.jsへ委譲し、Studioはデータ整形・入力検証・描画・返却結果表示に限定する。

### 追加修正 — 大規模データでのrStats.js制約とテスト整理

- 150,000件の記述統計テストで、rStats.js 1.44.0の `boxplotStats()` が内部の大規模配列展開により `Maximum call stack size exceeded` を返すことを確認。
- Studioでは代替の外れ値計算を実装せず、この特定のRangeErrorに限り外れ値件数を `null`（UIでは「—」）として扱う。その他のエンジン例外は握りつぶさず再送出する。
- 削除した独自分布適合度機能を参照していた `tests/distribution-fit.test.js` も削除。rStats.js APIのない機能をStudio側で検証・提供しない。
- 次のCIでは、全Node tests/API metadata、build、Playwright、Push/PR両workflowを確認する。CIが通るまで次フェーズのコード変更を重ねない。


## 2026-12-13 — 多変量解析ワークフロー（PCA・階層的クラスタリング）

### 実装

- 解析カタログに多変量解析を追加。数値変数を複数選択し、PCAまたは階層的クラスタリングを実行できる専用GUIを実装。
- PCAはrStats.js prcomp() と biplotData() を使用。中心化、単位分散へのスケーリング、保持ランク、許容値、表示する主成分、biplot scaling、principal-component biplotを指定可能。
- 階層的クラスタリングはrStats.js dist() → hclust() → cutree() と dendrogramData() を使用。距離尺度、Minkowski p、linkage、members、kまたはh、hang、観測ラベルを指定可能。
- 欠損・非数値行のcomplete-case除外と行ラベル準備のみStudioで実施。距離、主成分、クラスタ、切断、プロット座標はStudioで再計算しない。
- Observable PlotはrStats.jsが返すplot-dataの描画だけを担当。PCA biplotと階層クラスタのdendrogramを専用結果コンポーネントに実装。
- 8言語（en/ja/zh/ko/es/de/fr/pt-BR）の解析UI、結果サマリー、図表ラベルを追加。
- Notebookには全GUIオプション、rStats.jsのfit/plot data、入力スナップショット、依存列を保存。行順も依存として扱い、変更時はstaleにする。
- NodeテストでrStats.js実APIへの委譲、complete-case除外、PCA biplot、cluster partition、dendrogramを検証。E2EでNotebook保存を含むPCA・クラスタの実行を追加。

### CI

- HEAD 3b7e99f4b359834d12cd9051da11223848dd3091 のPush workflow 49125289251では npm test と npm run build が成功。PlaywrightとPages処理は実行中。
- 同HEADのPR workflow 49125295546はNode tests実行中。Push/PR両方のPlaywright結果とPages deploy完了を確認してから次の段階へ進む。
- PR #1はDraftのまま。mainへのマージは禁止。

### 次の作業

1. Push/PR両workflowのPlaywrightを確認し、失敗時はerror-contextとログに基づいて修正。
2. PCA・階層クラスタのNotebook再実行、入力データ変更時のstale/自動再計算、プロジェクト保存・復元のE2Eを追加。
3. 多変量APIの残り（MANOVA、LDA、対応する予測・要約、対応分析、MDS、k-means、silhouette等）を個別の専用ワークフロー候補として優先順位付け。API exportだけで完成と判定しない。
4. rStats.jsの公開plot-data API（EMM/ordinal probability、calibrationの有無）とStudio統合状態を照合。
5. 統計計算の独自実装監査を継続。単純な入力整形・表示用計算以外の推定、検定、距離、分散、信頼区間、尤度をStudioに実装しない。


## 2026-12-13 — 多変量解析の図表拡張とCI完了記録

### 追加実装・修正

- 階層クラスタリングにrStats.jsの silhouette() を追加。シルエット幅の値と平均幅はエンジンの返却値をそのまま利用し、StudioはPlot.barYで描画するだけ。
- クラスター所属表、デンドログラム、シルエット幅グラフを同一結果ビューに表示。シルエット分析はGUIで有効/無効を指定可能。
- PCA・階層クラスタリングともにNotebook再実行をE2Eで検証。PCAの再実行で主成分スコアが再現され、クラスタリングでは距離尺度・結合法・シルエット設定が保存される。
- runAnalysisで使用するloadRStatsAreaのimport漏れを修正。
- 管理図のp/np/u chartにおけるサンプルサイズについて、欠損を除外したサブグループサイズが正の整数であることを実行前に検証。ゼロや非整数をrStats.jsに渡す前にエラー表示する。8言語のメッセージを追加。
- 以前の分布適合度MLE/AIC/BICの独自実装は削除済み。外れ値数もrStats.js boxplotStats()へ委譲済み。大規模ベクトルで同APIがRangeErrorを返す場合は、Studioで代替計算せず値を利用不可として表示。

### CI結果

コードHEAD a8637aff0ac39da7e2fa2bfb52c58e3df0a365fe に対して以下を確認。

- Push workflow 49126651110: 成功。npm test、production build、Playwright browser smoke tests、Pages artifact uploadまで成功。
- PR workflow 49126657164: 成功。npm test、production build、Playwright browser smoke testsが成功。PRイベントのためPages uploadはスキップ。
- 先行runの失敗はloadRStatsAreaのimport漏れと管理図のサンプルサイズ検証不足。両方修正し、再実行で全テスト成功を確認。
- PR #1はDraftのまま維持。mainへのマージは行っていない。

### 次の自律作業

1. k-meansワークフローを追加。rStats.js kmeans()、dist()、silhouette()を使用し、反復回数、nstart、アルゴリズム、中心数、再現可能なseedをGUI/Notebookに統合。クラスタ散布図はエンジンの割当と中心を描画する。
2. MANOVAの専用UIを追加。複数応答変数と説明変数をGUI/formulaで指定し、Pillai、Wilks、Hotelling-Lawley、Royの結果を表示。統計計算はMANOVA APIに委譲。
3. LDA、対応分析、MDSなどの多変量APIについて、plot-data APIの有無を確認して専用ワークフローを優先順位付け。
4. 回帰/GLMの較正図や順序ロジスティック回帰の予測確率図など、既存rStats.js plot-data APIの未統合箇所を調査。
5. 統計計算のStudio独自実装監査を継続。計算が必要な場合はrStats.jsへAPI追加し、Studioでは再実装しない。


## 2026-12-13 — k-means専用ワークフローと再現性検証

### 実装

- 多変量解析GUIにk-meansを追加。中心数、Hartigan-Wong/Lloyd/Forgy/MacQueen、最大反復回数、初期値の試行回数、乱数seedを指定可能。
- seedを空欄にした場合はStudioが再現可能なseedを生成し、Notebookの解析optionsとrandomness metadataへ保存。Notebook再実行では同じseedをrStats.js setSeed()へ渡し、cluster assignmentとcentersの再現をE2Eで確認。
- kmeans()のcluster assignment/centersを使用して、2変数のクラスタ散布図と中心マーカーを表示。距離行列とsilhouette()もrStats.jsで計算し、シルエット幅チャートと平均幅を表示。
- Studio側の計算はcomplete-case行選択、軸変数の割当、表示用ラベルに限定。k-means、距離、silhouette、乱数生成はrStats.jsへ委譲。
- k-meansのUI・Notebook・図表ラベルを8言語化。解析カタログ検索語にk-meansを追加。

### CI

- コードHEAD 055a966001741d3763983f1cb291d5af5bb092e9では、k-means散布図のE2E locatorがPlotのlegend swatchesも拾うstrict-mode問題を検出。
- locatorをPlot本体SVG（class prefix plot-）に限定。
- HEAD f4447889fb5acb29e7905efd6b4d0770da9898a8 のPush workflow 49128670428が成功。Node tests、production build、全Playwright smoke tests、Pages artifact uploadまで成功。
- 同HEADのPR workflow 49128676895も成功。Node tests、production build、全Playwright smoke testsが成功。PRイベントのためPages uploadはスキップ。
- PR #1はDraftのまま。mainへのマージは行っていない。

### 次の作業

1. MANOVA専用ワークフローを追加。複数の応答変数と因子/共変量をGUIとformula editorから指定し、Pillai、Wilks、Hotelling-Lawley、Royの検定結果をrStats.js manova()/manovaSummary()で取得する。
2. LDA専用ワークフロー。学習/予測、事前確率、判別スコア、混同行列などをエンジンAPIで表示し、利用可能なplot-data APIを調査。
3. 対応分析、MDSなどの多変量可視化を専用GUIへ統合。
4. 回帰/GLMの較正図、順序ロジスティック回帰の予測確率図など、既存plot-data APIの未統合箇所を調査。
5. 統計計算のStudio独自実装監査を継続。計算が必要な場合はrStats.jsへAPI追加し、Studioでは再実装しない。



## 2026-12-14 — LDA専用ワークフロー、判別スコア図、Notebook再現性

### 実装
- 多変量解析GUIに線形判別分析（LDA）を追加。群変数、数値説明変数、ランク許容値、事前確率、欠損値処理、判別スコア次元、leave-one-out交差検証を指定できる。
- 推定は rStats.js の `multivariate.lda()`、学習標本の判別スコアと事後確率は `multivariate.ldaPredict()`、交差検証予測も `multivariate.lda()` の CV オプションへ委譲。Studio独自の判別関数・確率計算・統計推定は実装していない。
- 判別スコア散布図（1次元の場合はLD1と群のドット図）、群別平均・事前確率・判別係数・事後確率・交差検証予測表を追加。図表の座標はエンジンが返すスコアを表示用に整形したもの。
- LDAのUI、要約、結果ラベルを英語、日本語、中国語、韓国語、スペイン語、ドイツ語、フランス語、ポルトガル語（ブラジル）に追加。
- NotebookへLDAの解析条件を保存し、再実行で判別スコアと交差検証予測が一致するE2E検証を追加。

### 検証と修正
- Node unit tests（`npm test`）成功。LDAのfit、欠損値処理、予測スコア、事後確率のエンジン委譲を確認。
- Production build成功。
- 最初のPlaywright E2Eで、LDAだけが多変量要約のローカライズ分岐から漏れ、内部fitオブジェクトがそのまま表示される不具合を検出。LDAを `formattedByLocale` の多変量要約分岐に追加（commit `e39c263b80dabe2be6225d33d1a3dfd0762345cc`）。
- 修正後のPush/PR CIでNode testsとbuildは再度成功。Playwright smoke testsの最終結果はこの記録時点で実行中のため、完了後に確認すること。

### 残作業
- LDAのnewdata予測とnaAction: excludeは実装済み。Playwrightでの最終確認を継続する。
- CAと古典的MDSの専用GUI・図表・Notebook統合は実装済み。CAの補助行/列など残りのAPIオプションを評価する。
- 回帰/GLMの較正図、順序ロジスティック回帰の予測確率図など、既存plot-data APIの未統合箇所を調査する。
- Studio側に残る統計計算を継続監査し、必要な計算はrStats.jsへ委譲する。


## 2026-12-14 — LDA拡張、対応分析（CA）、古典的MDS

### LDA追加修正
- 新規観測値を複数行入力し、説明変数の選択順で multivariate.ldaPredict() に渡す外部予測機能を追加。予測クラス・事後確率・判別スコアはrStats.jsの返却値を使用。
- naAction: exclude のGUI選択と、欠損行を除外した後の予測結果と元データ行IDの対応付けを追加。
- 外部予測テーブルをLDA結果パネル内へ移し、英語ラベルを補完。E2Eで発見した表示不具合を修正。

### 対応分析（CA）
- 2つのカテゴリ変数から度数表を構成し、multivariate.ca()、caSummary()、caCoord() に処理を委譲。
- GUIで行・列変数、欠損値のomit/fail、保持次元数、座標スケーリング方式を指定可能。
- 行・列カテゴリの対応マップ、主慣性（scree）図、行カテゴリ・列カテゴリの要約表を追加。
- 結果要約・UI・図表ラベルを8言語対応。解析条件・座標・要約をNotebookに保存し、再実行可能。

### 古典的多次元尺度構成法（MDS）
- multivariate.dist() で距離を作成し、multivariate.cmdscale() で座標・固有値・GOF・Cailliez加法定数を取得。Studio側で距離計算、固有分解、座標変換を実装していない。
- 距離尺度（Euclidean、Maximum、Manhattan、Canberra、Binary、Minkowski）、Minkowskiのp、次元数k、Cailliez補正、二重中心化距離行列の返却をGUI化。
- MDS配置図、固有値表、2種類のGOF、加法定数を表示。8言語対応とNotebook再実行用の条件保存を追加。

### 統計計算の境界
- CAの度数表集計、MDS/LDAの入力整形・欠損行選択・ラベル付けだけをStudioで実施。推定、距離、座標、固有値、適合度、判別予測はすべてrStats.jsに委譲。
- rStats.js はread-only。Studio側の独自統計計算は追加していない。


### CA APIオプション拡張
- 補助行・補助列を1始まりのカテゴリ番号で指定し、rStats.jsのca()へ suprow / supcol として渡す。
- 横軸・縦軸に表示する次元を選択可能。縦軸を空欄にした場合は、第2次元があれば自動選択し、1次元しかない場合は1次元マップにする。
- 選択次元・補助カテゴリをNotebookへ保存。入力検証は番号・重複・範囲などの検証に限定し、CA計算はすべてrStats.js。
- 補助行・列、次元選択のunit testを追加。8言語のラベルと説明も追加。

### 検証状況
- Push workflow 49169024396：Node tests、production build、Playwright browser smoke tests、GitHub Pages artifact uploadまで成功。
- PR workflow 49169028640：初回のChromium依存インストールでMicrosoft package feedが403を返したため、失敗jobを再実行。再実行ではNode tests、production build、Playwright browser smoke testsがすべて成功。
- CA/MDS/LDAのNotebook再実行E2E、CA補助行・列と次元選択のunit test、8言語キー検査を通過。
- PRはDraftのまま。mainへのマージは行わない。

### 次の自律作業
1. 回帰・GLMのrStats.js APIとStudioの表示を照合し、較正図・予測確率図などの未統合plot-dataを補う。
2. Studio全体の統計計算監査を継続し、推定・検定・距離・座標変換・尤度・信頼区間を独自実装していないことを確認する。
3. 各解析でrStats.jsの有用なオプションがGUIまたはformulaで指定できるか確認し、Notebook再実行・データ版管理を含めて検証する。


### 2026-12-14 完了記録：回帰診断・較正図・順序ロジスティック回帰

#### 回帰・GLMの図表
- 線形回帰の診断図はrStats.jsの `lmDiagnosticsData()` を使用。残差、レバレッジ、Cook距離、Q-Qなどの統計量をStudio側で再計算しない。
- 線形回帰の較正図は、rStats.jsの `fittedValues` と `residuals` から観測値を復元し、較正平滑化はrStats.jsの `lowess()` に委譲する。欠損除外後もfitの行対応を維持する。
- GLMの較正図はfitが返す `y` と `fittedValues` を使用し、平滑化は同じくrStats.jsの `lowess()` に委譲する。
- 重要な修正：Studioの `loadRStats()` は各領域APIを `api.core` にフラット結合するため、`rs.descriptive.lowess` ではなく `rs.lowess` を呼び出す。これにより線形回帰・GLMの較正図で発生していた未定義参照を解消。

#### 順序ロジスティック回帰
- 推定・要約はrStats.jsの `polr()` / `polrSummary()`、カテゴリ別・累積予測確率の図データは `ordinalProbData()` に委譲。Studio側で尤度、係数、閾値、予測確率を計算しない。
- GUIでリンク関数（logistic / probit / cloglog / loglog / cauchit）、応答・説明変数、欠損処理、重み、offset、初期値、反復上限、相対許容誤差、factor levels、contrasts、formula、図の変数・確率種別・点数・数値範囲・固定値を指定可能。
- 順序応答の水準順がデータに定義されていない場合に備え、8言語の順序指定ガイドを追加。データセット切替時は応答・説明変数・図の変数・関連オプションを再初期化し、無効な変数IDを残さない。
- 3水準のSeverityサンプルを追加。カテゴリ説明変数はformula内でfactorとして扱い、数値説明変数は連続値として扱う。
- 結果パネルは係数・閾値、収束、対数尤度、AIC/BIC、カテゴリ予測確率を表示。数値説明変数は線、カテゴリ説明変数は点で描画し、累積確率軸もローカライズ。
- Notebookに解析条件とplot範囲を保存し、再実行後の確率曲線が一致するE2Eを追加。

#### 統計計算の監査
- 推定・検定・回帰係数・分散・標準誤差・信頼区間・尤度・距離・固有値・座標・予測確率・平滑化はrStats.js APIから取得する。
- Studio内の残る計算は、欠損・型の検証、行/列の整列、カテゴリ度数表の単純集計、QC入力用のサブグループ集計、頻度表の件数/割合、表示用の指数変換・差分・座標レイアウトに限定。これらは入力準備または表示のための単純処理で、推定・検定の独自実装ではない。
- `ApiWorkbench` は生成済みAPIシグネチャ/オプションスキーマを参照し、ネストしたoptionsを含むJSON指定とformula実行を提供。専用画面に個別コントロールがないAPIオプションも汎用ワークベンチから指定可能。

#### 最終検証
- Push workflow **49173213286**：npm test **240 passed / 0 failed**、production build成功、Playwright **106 passed**、GitHub Pages artifact upload成功。
- PR workflow **49173220435**：Node tests、production build、Playwright browser smoke tests成功。
- 中間E2Eで見つかった較正API参照、デモ変数数、追加変数名、ordinal図SVGのstrict locatorを修正し、最終runで全106件成功。
- PRはDraftのまま維持。mainへのマージは行っていない。

### 再開時の状態
- ブランチ: `work/vue3-dashboard-foundation`
- 最終コード/検証対象コミット: `25fcc13b71d199fda58993a129559ddd011b1491`
- 予定済み実装は完了。Draft PRを維持し、mainへはマージしない。


## Continuation checkpoint — 2026-12-14 (quality plan)

- Verified implementation HEAD: `25fcc13b71d199fda58993a129559ddd011b1491`.
- Push workflow `49173213286`: success, including Node tests, build, 106 Playwright tests, Pages artifact and deployment.
- PR workflow `49173220435`: success, including Node tests, build and Playwright browser smoke tests.
- PR #1 remains open and Draft. Never merge or modify main without explicit authorization.
- The prior feature plan's implementation items are complete. The earlier "Remaining work" in the PR description is now addressed by a new staged plan, not assumed complete.
- New execution plan: `docs/NEXT_QUALITY_PLAN.ja.md`. Start at Phase A (export fidelity), then Phase B (durable append-only audit), Phase C (recalculation race/failure/reload coverage), Phase D (complete rStats.js plot-data coverage audit and missing charts).
- Existing chart integration includes regression diagnostics/calibration, ordinal probability, PCA, hierarchical clustering/dendrogram/silhouette, k-means, LDA, CA and MDS. Do not duplicate them; audit exact API coverage first.
- Statistical calculations remain exclusively in rStats.js. Observable Plot is rendering only. Keep rStats.js read-only, eight locales, MIT/browser-local architecture, CE-only spreadsheet.
- Last action in prior session: created `docs/NEXT_QUALITY_PLAN.ja.md` on the work branch (commit `8f573bf142f518aace7f95afa34e50381a7d2f1a`). Subsequent docs must be updated from current branch content and current blob SHA, not assumed to remain at the older HEAD.
- Immediate next task: inspect existing CSV/JSON/SVG export paths and tests; implement CSV/TSV round-trip edge-case tests before changing export behavior.


## Continuation checkpoint — 2026-12-14 (CSV fidelity + regression coefficient chart)

- Current branch HEAD: `759df02c6237b1d0bb41cca8fe018ace35b3b21f`.
- PR #1 remains open/Draft; not merged. Do not modify main.
- Push workflow `49203461533`: build, 251 Node tests, production build, Playwright browser tests, Pages artifact and Pages deployment all succeeded.
- PR workflow `49203467555`: Node tests, production build and Playwright browser tests succeeded; deploy correctly skipped for PR event.
- CSV parser now enforces quoted-field syntax, handles delimiters within quoted multiline headers, preserves whitespace and Unicode, preserves delimiter-only records, and distinguishes unquoted missing values from explicitly quoted empty strings. One-column CSV missing rows are preserved as well. Round-trip and malformed-input tests were added.
- Linear regression results now include a coefficient forest plot using `rStats.js/plot` `coefPlotData`; the calculation and confidence limits are from rStats.js, not Studio. Plot labels cover all eight locales. A direct API contract test was added.
- The Studio remains pinned to rStats.js 1.44.0; do not silently upgrade it. rStats.js is read-only.

### Plot API coverage audit (preliminary, pinned Studio API)

- Integrated: `histPlotData`, `densityPlotData`, `ecdfPlotData`, `qqPlotData`, `boxplotData`, `rocPlotData`; `lmDiagnosticsData` and now `coefPlotData`; `survPlotData`, `cumincPlotData`, `coxphForestData`; `forestPlotData`, `funnelPlotData`, `netgraphData`; `forecastPlotData`, `acfPlotData` (ACF/PACF/CCF); `dendrogramData`, `biplotData`; `ordinalProbData`; `blandAltmanPlotData`, `qccPlotData`, `cusumPlotData`, `ewmaPlotData`.
- Further integration candidates: `predictionBandData`, `survTableData`, `labbePlotData`, `baujatPlotData`, `emmipData`, `emmPlotData`. Some have restricted fit types; verify the actual Studio result type before wiring them.
- `MetaInfluenceResults.vue` currently draws a Baujat-style chart from `api.tests.baujat` output using display-coordinate normalization. Investigate whether `baujatPlotData` accepts the exact `metagen` fit returned by the current workflow; if so, replace the hand-shaped chart data with rStats.js plot-data.
- `labbePlotData` is not automatically applicable to the current generic `metagen` flow; inspect supported binary fit inputs first.
- Chart API mapping is preliminary; complete the formal API-by-API table in Phase D of `docs/NEXT_QUALITY_PLAN.ja.md`.

### Next autonomous steps

1. Continue Phase A: bound PNG canvas dimensions/pixel area for large charts and test SVG/PNG export fidelity. Existing print CSS supports browser PDF/print; verify it with browser coverage rather than introducing a PDF library.
2. Then Phase B: resolve the audit-log privacy mismatch. `src/services/dataset-audit.js` currently stores before/after cell values, contrary to the intended data-minimizing default. Design migration/compatibility before changing persisted records; do not silently erase existing history.
3. Phase C: add race/failure/reload tests for Notebook dependency invalidation.
4. Phase D: complete the plot API mapping and add only charts backed by a confirmed rStats.js API. Do not implement statistical calculations in Studio.
5. After each coherent unit, update `PROGRESS.md`, this handoff, and the quality plan. Keep all eight locales, MIT/browser-local architecture, CE-only spreadsheet and rStats.js read-only.


## Autonomous continuation — 2026-12-14 (Phase 1 API coverage ledger)

- Reconfirmed branch `work/vue3-dashboard-foundation`, PR #1 open/Draft, and no writes to `main`. The comprehensive completion plan is `docs/NEXT_WORK_PLAN.ja.md`; this checkpoint follows its Phase 0/1 ordering.
- Baseline HEAD before this work: `ec4e67b27841830f5f422cb495610ffe48cf9d77`. PR validation run `49205455175` passed Node tests, production build, and Playwright browser smoke tests. Push run `49205450305` passed Node tests/build and was still running Playwright at checkpoint; recheck before claiming deployment.
- Audited the declaration catalogue: 17 entry points, 927 per-entry export occurrences, 923 unique names, four duplicate occurrences. The parity test imports every package subpath and compares all callable runtime exports to the declaration inventory; every callable export must have at least one extracted signature.
- Added `src/data/rstats-api-coverage.js`, a machine-readable per-export ledger for signatures, argument metadata, nested option metadata, capability status, API Workbench access, and safe Formula access constraints. Added CI assertions for the pinned counts and 29 plot exports.
- Added `docs/RSTATS_PLOT_API_COVERAGE.md`. The direct call-site audit confirms 24/29 plot-data APIs have dedicated Studio chart/result integrations. Five remain API Workbench-only: `survTableData`, `labbePlotData`, `baujatPlotData`, `emmipData`, `emmPlotData`. The existing Baujat-style chart uses `tests.baujat`, not `plot.baujatPlotData`; Labbé and Baujat input fit compatibility must be verified before integration.
- Statistical computation remains in rStats.js; Observable Plot is only the rendering layer. rStats.js remains read-only.
- Next: verify both CI runs for this commit; then use the new ledger to prioritize Phase 2 API Workbench gaps (search by description/synonyms, argument binding fidelity, option schema coverage, explicit unsupported input shapes) before expanding dedicated workflows. Continue to keep HANDOFF/PROGRESS and the ledger current.


## Autonomous continuation — 2026-12-14 (Phase 2 API Workbench discovery)

- Added a declaration-driven API search service. Search indexes API names, entry-point labels, JSDoc/signature text, argument names/types/descriptions, nested option fields, and curated English/Japanese aliases for common research methods.
- Fixed a search-state defect: when a query had no match in the selected entry point, the UI previously fell back to showing all methods in that area. A no-match query now correctly shows an empty method list while matching entry points remain selectable.
- Added unit tests for Kaplan–Meier, hazard ratio, logistic regression, PCA, Japanese search terms, positional/option metadata, and no-match behavior.
- Added direct runtime fixture tests for the five plot APIs without dedicated Studio workflows: `survTableData`, `labbePlotData`, `baujatPlotData`, `emmipData`, and `emmPlotData`. The tests confirm representative supported inputs: `SurvfitResult`, `RmaMhResult`, fitted model objects, and `EmmGrid`.
- The extended plot audit now distinguishes "API Workbench access", direct fixture coverage, and dedicated workflow integration. The five functions are runtime-tested but are not misreported as dedicated Studio workflows.
- Next: verify CI; then inspect API Workbench argument binding edge cases (missing/null/false/0/empty string, matrices, callbacks, file bytes, rest parameters, duplicate exports) and ensure every option remains losslessly editable. Then proceed to high-priority dedicated workflows, starting with a supported binary meta-analysis L'Abbé/Baujat view and estimated-marginal-means results.


## Autonomous continuation — 2026-12-14 (overload fidelity audit)

- API Workbench review found that positional parameters from every overload were merged by argument index. For `tTest`, this combined the sample overload's optional `y` with the formula overload's required `data`, making the latter appear optional and obscuring parameter names/types.
- Added overload-index support to generated argument schemas and a GUI overload selector. Each selection now displays the exact parameter names, types, and optionality from that declaration. Formula-to-GUI conversion performs a type-based overload match; the user can override it.
- Added unit and Playwright coverage for both `tTest` overloads, including the required formula-data binding and Formula/GUI round-trip.
- This addresses a real loss of guided-input fidelity; generic JSON and Formula remain escape hatches for opaque argument shapes. Continue auditing value preservation and option editor edge cases.


## Overload follow-up — union-valued positional parameters

- The first CI run for the overload selector exposed an additional declaration-classification edge case: `tTest`'s second sample-form argument is `Sample | TTestOptions`. The old filter removed any parameter whose type contained the word `Options`, incorrectly hiding the valid `y` sample argument.
- Changed argument-schema filtering to remove a parameter only when every top-level union member is an options/control type (or null/undefined), while preserving mixed positional/options unions and rest parameters.
- The failing unit test was retained as a regression test. Re-run CI before continuing.


## CI diagnosis — overload selector defaults and event binding

- CI for `905f12bc1ce87f67470762ee7187c49a5a4bfe27`: all 264 Node tests passed, but Playwright had two failures. One was a compatibility regression: `quantile` defaulted to overload 0 (scalar probability required), whereas its vector-probability overload has optional probabilities. The other showed the overload selector's displayed value and argument rows were not being asserted after the event.
- Added a deterministic default-overload heuristic that prefers more optional positional parameters and fewer required ones. This selects vector-probability `quantile` by default while retaining sample-form `tTest`.
- Changed the selector to controlled `v-model.number` plus explicit argument-row regeneration and strengthened the browser assertion of the selected index.
- The pinned metadata contains 2,932 option-field occurrences, 2,541 unique method/option keys, 391 repeated overload occurrences, and six keys with conflicting types. Conflicting keys intentionally use raw JSON editing rather than coercion.


- Preflight review caught a missing named import in the new default-overload unit assertion before the test job completed; added the explicit import in a follow-up commit.

- Refined the conflicting-option regression test: compatible primitive branches (such as `numberArrayOrString`) remain a typed union; only incompatible/opaque combinations fall back to JSON. Documentation now reflects that distinction.


## CI follow-up — isolate option-editor regressions

- CI for `eee5e0c1fd9de433fb0e56c9446acdbdf9ad07ae`: all Node tests and build passed, but five Playwright cases failed around optional option checkboxes and overload selection. The option failures appeared after making the option schema overload-specific and changing the select placeholder.
- Rolled the option schema back to its prior all-overload merged view (retaining safe typed-union/JSON fallback) and restored the previous option-field component while keeping overload-specific positional arguments. This preserves all option fields across overloads until a dedicated option-overload UX can be tested without breaking existing workflows.
- Changed overload selection to a watched controlled ref so argument rows regenerate on every selector change. Formula inference now treats an explicit `undefined` argument as evidence for an optional-parameter overload, preserving `quantile(x, undefined)` on round-trip.
- The empty-string enum sentinel and duplicate-key guard are deferred; do not claim them as shipped.


## CI follow-up — method selection must carry its entry point

- CI for `d649546badcc88860c11e83cf5cebde72eba8a85`: all 266 Node tests passed; two Playwright failures remained. The root cause was confirmed in API search results: a method button from a filtered entry-point group called `chooseMethod(name)` without passing the group ID, so the selected area could remain the previous entry point. This caused the wrong overload default and stale selector state.
- Method selection now passes `area.id`; `chooseMethod` updates the selected entry point before resolving overloads. The overload picker uses an explicit change handler that updates the selected index and regenerates argument rows. Browser assertions now verify the selected area as well as the overload.


## Autonomous continuation — 2026-12-14 (survival table integration and CI guardrails)

- Integrated the pinned rStats.js `survTableData` API into the Kaplan–Meier workflow. The existing plot's engine-provided risk-table times are passed to the API; the results view now displays per-stratum/time at-risk counts, interval events, interval censoring, and survival probability. Studio does not calculate any of these values.
- Added all eight locale labels and updated the survival E2E assertions.
- A separate Playwright workflow run (`49209400324`) remained stuck in the browser-test step for several hours. Added explicit Playwright test/global timeouts and GitHub Actions job timeouts; the next push uses the existing concurrency policy to supersede the stuck run.


## API method button binding correction

- Browser failure contexts showed the method-list button was referencing `area.id` outside any `v-for="area"` scope. That raised a runtime error before `chooseMethod` ran, leaving stale methods and missing option fields. The button now calls `chooseMethod(name)` using the entry point already selected by the area dropdown/search watcher. `chooseArea` still passes the explicit area ID when selecting a new area.


## Formula/overload browser-test corrections

- The latest Playwright run had 105 passes and two failures. Formula-to-GUI resolution used the first global entry point for an unqualified function name, so duplicate exports could switch the method to another area and select the wrong overload. resolveApiFunction now accepts the currently selected area as a preference; explicitly qualified calls remain authoritative.
- The overload picker template referenced an undefined onOverloadChange handler. Restored controlled v-model.number; the existing watcher regenerates positional argument rows when the selected index changes.
- These corrections target the two remaining browser failures: quantile(x, undefined) retaining the optional-probability overload and manual tTest overload selection.


## Continuation checkpoint — 2026-12-14 (metadata-only audit events)

- Work branch: `work/vue3-dashboard-foundation`; PR #1 remains Draft/open and must not be merged. rStats.js 1.44.0 remains pinned/read-only; all statistical calculations stay in rStats.js.
- Phase B privacy work: new audit entries are schema v2 with `valuePolicy: metadata-only`. Cell values and row objects/IDs are not copied; cell edits and row changes are summarized by counts. New UI labels are translated in all eight locales.
- Existing value-bearing audit entries in old projects are intentionally retained unchanged for compatibility. The history panel warns when legacy entries are present; do not silently redact or delete them.
- Added project round-trip coverage for legacy and v2 audit entries. Latest code/test commits include `6c5f112`, `893376d`, `d16b8f3`, `f5e3198`, `7fdfdf1`, `2dfa393`.
- CI for the latest head is not yet confirmed. Check push + PR runs and inspect Node/build/Playwright/deploy results before proceeding.
- Next tasks after CI: audit search/action filter/export and retention policy; then Phase C race/failure/reload coverage. Phase B is not complete yet.


## Continuation checkpoint — 2026-12-14 (audit search/export + API Workbench)

- Branch: `work/vue3-dashboard-foundation`; PR #1 remains Draft/open, do not merge. `rStats.js` remains pinned/read-only. No statistical calculations were added outside rStats.js.
- Dataset audit: new entries schema v2 metadata-only; old value-bearing history preserved with UI warning. Search/action filters search metadata only (not values or row IDs). JSON export includes filtered records, export timestamp, 5,000-event retention limit and a flag that legacy records may contain cell values. 8-language UI.
- Tests added: metadata-only event payload, legacy/v2 project round-trip, privacy-safe audit search/action filtering, and E2E search/filter/JSON download.
- API Workbench: retain overload index across GUI-generated formula round-trip; infer again only when formula changes. Overload selector uses explicit option values; E2E avoids ambiguous label/value matching.
- Latest feature commit: `9aa26f8`; documentation commits follow. Final CI for the latest head is pending. Check Node tests, build, all Playwright tests and Pages artifact before moving to the next quality phase.
- Do not merge PR #1. Pushes to this branch trigger the Pages workflow in the `github-pages-preview` environment, but `actions/deploy-pages@v4` uses `preview:false`; it publishes to the repository's shared Pages URL, not an isolated preview URL. Only push when publishing this branch build to that shared URL is intended.


## Continuation checkpoint — Phase C execution hardening (2026-12-14)

- Phase B is complete and CI passed on commit `0678484` (push + PR); audit search/filter/JSON export and the 5,000-event retention policy are in place.
- Phase C code now tracks regression weights/ordinal offset, survival start/id/weights, multivariate CA/LDA/MANOVA and known variable-selection methods. Custom formula/unknown method/malformed dependency data fail closed.
- Dependency schema is version 2. On load, old/malformed non-fixed blocks become stale and are recalculated; an interrupted run is restored to latest only if the dataset ID, revision and dependency schema still match.
- Background run guard checks execution sequence, target record ID and running status. Errors settle as error; input races settle as stale. Results record the revision of the actual input snapshot.
- New unit tests and an E2E test cover reload recovery and a successful + failing background recalculation queue. Dependency schema v2 is also supported by input snapshot creation and reproducibility export.
- Keep PR #1 Draft/open; do not merge. The branch push workflow publishes to the shared Pages URL (not an isolated preview deployment), as noted above.


## Phase C verification — complete

- Commit `75b4a3f`: push workflow `49286338657` and PR workflow `49286346636` both passed Node tests, build and all Playwright E2E tests. Push Pages deployment succeeded.
- Important follow-up: dependency version v2 must be supported by `analysis-input-snapshot.js` and `analysis-export.js` as well as `analysis-dependencies.js`. These checks are now aligned; report input panels and reproducibility export tests pass.
- Reload E2E uses a real exported project snapshot; a valid interrupted run is recalculated, while an invalid run settles as error without blocking the queue.
- Phase C is complete. Next planned phase: chart coverage and accessible chart output. PR #1 remains Draft/open; do not merge.


## Autonomous continuation — Phase A export fidelity (2026-12-14)

- Branch: work/vue3-dashboard-foundation; PR #1 remains Draft/open and must not be merged. Engine remains @numero-uno-jpn/rstats 1.44.0, read-only. Statistical calculations remain delegated to rStats.js.
- Phase A changes: CSV/TSV preserve numeric negative zero; round-trip tests cover BOM, LF/CRLF, IEEE-754 extrema/precision, and negative zero. ChartBuilder E2E inspects downloaded SVG contents. Reproducibility JSON download now attaches/removes the anchor and defers URL revocation.
- Existing E2E covers CSV/TSV UTF-8 BOM, PNG signature, and print/PDF pagination/visibility.
- Code commits: aa765e57716aaca576fb94937a22ea78f0fe136f, ebb204902649f504434c9ed83818da8a98f2ba95, 30592c7857274ccc4bb0247bd3ce5976b42ea656.
- Intermediate workflow runs 49290533158 and 49290547253 were cancelled by later pushes; they are not validation results. Final push + PR runs are required.
- Next: inspect final CI jobs/logs, repair failures, and only then mark Phase A complete. Then proceed to Phase D plot coverage/integration; reconcile the five API gaps in the coverage table against current code (survTableData was integrated after the original table was written).
- Never merge PR #1, push to main, or modify rStats.js.


## Continuation checkpoint — output fidelity validated (2026-12-14)

- Current branch head at this checkpoint: cb95c71a786c5aca17f659d4a214296875969104. Push workflow 49290816308: Node tests, build, all Playwright tests, Pages artifact and deploy succeeded. PR workflow 49290827906: Node tests, build and all Playwright tests succeeded; deploy skipped as expected.
- Supplementary export hardening: CSV/TSV preserve -0 and exact IEEE-754 round trips; BOM/LF/CRLF tests; SVG artifact assertions; JSON object URL lifecycle fix.
- Canonical plan is docs/NEXT_WORK_PLAN.ja.md. This supplementary work is not a reason to reorder its Phase 1–8 gates. Next: finish Phase 2 API Workbench input fidelity (null/omitted, false/zero/empty string, matrices, rest args, callbacks, file bytes, duplicate exports, model chaining), then Phase 3/4 as recorded in the canonical plan.
- Plot API table is corrected to 25/29 integrated: survTableData is already in the Kaplan–Meier view; four remaining gaps are labbePlotData, baujatPlotData, emmipData, emmPlotData.
- Keep rStats.js 1.44.0 pinned/read-only; do not merge PR #1 or push to main.


## Continuation checkpoint — API Workbench complete; Baujat plot integration (2026-12-14)

- Branch: `work/vue3-dashboard-foundation`; previous validated head cb736bec2554cdcb54754d726e651303c34bfd9d.
- Phase 2 API Workbench gate: verified input semantics (omitted/null/false/zero/empty string), vectors/matrices, rest args, callbacks, previous model chaining, file-byte conversion and browser upload into `io.readCsv`; duplicate exports resolve to the selected entry point. pt-BR dictionary completed and Spanish duplicate translations corrected.
- API Workbench raw declaration JSDoc is not emitted for the tested `readCsv` declaration in the pinned package metadata; an empty details panel was removed. Keep the existing API-reference link and GUI-generated Formula call as the supported guidance. Do not claim raw JSDoc examples are embedded.
- Phase 4 Baujat integration is in the current unvalidated commit: `App.vue` calls `api.tests.rma(yi, se², {method:'FE'})` to obtain an `RmaResult` from the same inputs; `loadRStatsPlot().baujatPlotData(rmaFit)` supplies `layers.studies`; a parity fixture checks the layer against `tests.baujat(metagen(...))`. Do not pass `metagen()`'s `MetaResult` directly. Wait for Node/build/Playwright/Pages CI, fix any failures, then continue with EMM and L’Abbé plot APIs.
- rStats.js remains pinned 1.44.0 and read-only. PR #1 remains Draft/unmerged; no push to main.


## Baujat contract correction — 2026-12-14

- The first Phase D implementation incorrectly passed `MetaResult` from `metagen` to `baujatPlotData`; the pinned API accepts only `RmaResult | RmaMhResult`. That commit's Node test failed as expected.
- The current correction builds a fixed-effect `RmaResult` with rStats.js `rma(yi, se², {method:'FE'})` from the same inputs. The direct fixture checks x/y parity against `tests.baujat(metagen(...))` within 1e-10. Continue only after CI confirms this parity on the pinned 1.44.0 package.


## Phase 4 verification — Baujat plot integration (2026-12-14)

- Commit `6d644c63c4600967d2d3f478b4ab73c1ae4e329c` validated successfully. Push workflow `49296211225`: dependency audit, Node tests, production build, dist check, all Playwright browser smoke tests, Pages artifact upload, and Pages deployment passed. PR workflow `49296221664`: dependency audit, Node tests, build, dist check, and Playwright passed; deploy skipped as expected.
- The corrected Baujat workflow constructs an FE `RmaResult` through pinned rStats.js `tests.rma(yi, vi, {method:'FE', test:'z'})`; `plot.baujatPlotData` consumes that supported fit. The fixture checks study ordering and x/y parity with `tests.baujat(metagen(...))` to 1e-10. No Studio-side statistical calculation was introduced.
- Phase 4 plot inventory now has 26/29 dedicated integrations; remaining dedicated workflow gaps are `labbePlotData`, `emmipData`, and `emmPlotData`. The latter two have direct runtime fixtures only. Next: integrate L’Abbé into a binary 2×2 meta-analysis workflow, then add an estimated-marginal-means workflow that preserves model/option state in Notebook.
- PR #1 remains Draft/open; do not merge. Keep `main` and rStats.js untouched.


## Phase 4 closeout — all plot-data APIs have dedicated integrations (2026-12-14)

- Validated code head `c70b866258a23b796be73968cf17c9320a35616a`. Push workflow `49304016826`: 292 Node tests, production build, dist check, all 113 Playwright E2E tests, Pages artifact upload and Pages deployment passed. PR workflow `49304028168`: Node tests, production build, dist check and all 113 Playwright tests passed; deployment was correctly skipped.
- `labbePlotData` is now integrated into the binary meta-analysis workflow. The workflow accepts the supported 2×2 / event-rate inputs, constructs the corresponding `rmaMh` or `rmaPeto` fit in rStats.js, and passes that supported fit to the plot API. The L’Abbé chart and study table are rendered by `LabbePlotResults.vue`; flip and point-size limits are configurable. E2E covers the eight-study example.
- `emmipData` and `emmPlotData` are now integrated into linear regression. Users select model factors, optional by-factor, averaging weights, confidence level, link/response scale, interval adjustment and pairwise comparisons. Advanced reference-grid options are JSON-forwarded to rStats.js; grid values such as `at` must be arrays (for example `{"at":{"v3":[45]}}`). `EmmResults.vue` renders marginal-mean intervals, the interaction plot and the summary table. Notebook option snapshots and regression column dependencies include the selected factors and by-factor.
- Direct numerical fixture checks the EMM means against independent group averages (6, 7.5, 10.5). E2E verifies both L’Abbé and EMM workflows, EMM output layers, saved options, and rerunning the EMM block from Notebook with identical plot data.
- Plot-data dedicated integration coverage is now **29/29**. Phase 4 gate is closed. No statistical calculations were added to Studio; estimates, intervals, comparisons and plot-data layers remain rStats.js outputs.
- Next canonical phase: Phase 5 import / worksheet / data fidelity. Initial audit found that `rstats-io.js` accepts delimited, XLSX and statistical-reader option objects, but the import UI exposes only the XLSX sheet selector. Audit and expose format-specific options without losing metadata. Inspect date/datetime/time typing, value labels, user-missing values, tagged missing values, row names, factor levels and non-finite numeric conversion with fixtures before changing normalization.
- rStats.js remains pinned at 1.44.0 and read-only. PR #1 remains Draft/open; do not merge or push to main.


## Phase 5 checkpoint — reader settings and import provenance (2026-12-14)

- Code head: `fb401714ee83f012b2d4bf56d4c6d9f3ad7b33c7`. Push run `49312377998`: 308 Node tests, production build, dist check, 113 Playwright E2E tests, Pages artifact and deployment passed. PR run `49312391344`: Node tests, build, dist check and 113 Playwright tests passed; deployment skipped as expected.
- Import preview now accepts the pinned rStats.js reader options as JSON under `delimited`, `xlsx`, and `statistical`. The Excel sheet picker merges its selection into the JSON options. Invalid JSON/reader options leave the preview intact, block confirmation, show the error, and can be retried even when the corrected options equal the previous applied options. Effective reader defaults are stored in `importMetadata.options`.
- Reader routing is covered for CSV, CSV2, TSV, TXT, XLSX, SAS7BDAT, XPT, SAV, ZSAV, POR and DTA. SPSS readers are invoked with `userNa:true` internally so user-missing codes can be captured before Studio applies the requested semantics: default `userNa:false` stores them as null with the original code in row metadata; `userNa:true` retains the code and marks it as user-missing.
- Import metadata is JSON-safe. Variable-level labels/value labels/formats and original missing-tag vectors are retained in `variable.source`; original missing-tag vectors are named `originalMissingTags`. Row-specific metadata is keyed by stable variable ID in `row.__importMeta`; source row names are attached as `row.__sourceRowName`. Non-finite numeric values are normalized to missing with the original token retained in row metadata and a warning. Empty text strings remain distinct from missing cells and CSV serialization quotes empty strings.
- Worksheet synchronization now merges prior row metadata by stable `__rowId`: sorting/moving/editing another cell preserves metadata; editing the annotated cell clears only that cell's source annotation; inserted rows do not inherit metadata; deleted rows disappear. Variable deletion/type conversion removes stale per-cell metadata. Analysis snapshots carry row names and only the import metadata for dependent variables. Project serialization tests confirm provenance survives save/load.
- Import preview displays source variable labels, names, types/roles, warnings, and the count of preserved source row names. Playwright covers semicolon-delimited import options, invalid-option recovery, and row-name persistence through local project save.
- Phase 5 is in progress, not closed. Remaining audit: real binary fixtures for SAV/ZSAV/POR/DTA/SAS7BDAT/XPT/XLSX; visible access to value labels/missing tags/source row names; native date/time presentation; row-name export; common format-specific GUI controls beyond the advanced JSON editor; and round-trip checks for labelled/missing values.
- rStats.js remains pinned at 1.44.0 and read-only. PR #1 remains Draft/open; do not merge or push to main.


## Continuation checkpoint — 2026-12-14 23:56 JST

- Current PR head: `faa20586b0db11bdba8a33e4c02bef85d9ebfe73` on `work/vue3-dashboard-foundation`; PR #1 remains Draft/open and unmerged. Never write to main or merge.
- Phase 5 import fidelity remains open. Reader settings/provenance were implemented at `fb401714ee83f012b2d4bf56d4c6d9f3ad7b33c7` and validated by push run `49312377998` (308 Node tests, build, 113 Playwright tests, Pages deploy) and PR run `49312391344` (Node/build/113 Playwright tests).
- New follow-up: CSV/TSV export optionally includes source row names as the first column. UI toggle is localized in all eight locales and appears only when source row names exist. Tests cover quoted commas, missing names, both delimiters and unchanged default behavior.
- CI for the new head has not yet appeared in the workflow-run query; recheck before claiming validation. PR metadata currently reports `mergeable:false`; investigate only after the current validation and without changing PR state.
- Next: inspect and add real binary reader fixtures (SAV/ZSAV/POR/DTA/SAS7BDAT/XPT/XLSX), then build a provenance inspector for value labels/missing tags/source row names, native date/time presentation, reader option controls and round-trip validation. Statistical computation remains exclusively delegated to rStats.js 1.44.0; do not implement statistical algorithms in Studio.


## Phase 5 provenance UI continuation — 2026-12-14

- Added a read-only, eight-locale provenance section to the selected-variable inspector: source variable/type/format, value labels, distinct tagged-missing codes, per-cell source annotations, and a bounded source-row-name preview.
- Added Playwright coverage to the existing delimited import flow for provenance display and CSV/TSV source-row-name export. The newest commit must be checked for CI before treating this as validated.
- Latest code changes are on `work/vue3-dashboard-foundation`; continue to preserve PR #1 as Draft and do not merge or write to main.
- Next tasks: add genuine binary reader fixtures for all supported binary formats, implement native date/time presentation based on rStats.js reader metadata, add common reader GUI controls, and test labelled/missing round trips. Keep all statistical calculations in rStats.js 1.44.0.


## CI failure and correction — 2026-12-14

- First row-name export validation exposed an actual CSV quoting defect: source row names bypassed `escapeDelimited`. Fixed in `src/data/csv.js` at commit `ca046d5ed73be5f7bb4091a7814dd6e17dc37d0e`.
- Push run `49315155752` and PR run `49315166306` failed the new row-name round-trip test only (308 of 309 passed); later runs on intermediate heads were cancelled by newer commits. The corrected latest head has no workflow run/status visible yet. Do not claim CI success; next action is to trigger/observe a full Node/build/Playwright validation.


## Import reader settings GUI — 2026-12-14

- Import preview now has localized common controls: delimited separator/encoding/row-name column, XLSX/statistical ISO-vs-numeric date mode, and SPSS user-missing retention. The controls synchronize with the advanced JSON editor without dropping unrelated reader options.
- Added E2E assertions for delimiter and row-name option synchronization. Check latest CI before accepting this milestone.
- Keep all reader semantics delegated to pinned rStats.js 1.44.0; Studio only configures reader options and displays provenance.


## XLSX fixture / date-mode test — 2026-12-14

- Added `test/fixtures/reader/clinical.xlsx.base64`, a small real XLSX ZIP fixture encoded as base64 text. It has one clinical sheet with text IDs/groups, numeric scores, and Excel date-formatted cells. Independently validated with openpyxl; dates decode to 2024-01-02..2024-01-04.
- Added Playwright coverage to import it, switch XLSX dates from ISO to numeric through the new GUI control, and verify the saved dataset values and effective options.
- The fixture's rStats.js browser parsing and E2E result are not yet validated; latest CI remains unavailable. Other statistical binary formats still need fixtures.


## Latest continuation state — 2026-12-14

- Source row-name export now escapes row names and preserves absent-vs-explicit-empty semantics (`src/data/csv.js`, latest follow-up commit after `7ddbe79`). Unit test covers both CSV and TSV, quoted commas and missing row names.
- Import provenance inspector and common format-specific controls are implemented in `src/App.vue` with eight locales. The advanced JSON editor remains available and synchronized.
- XLSX fixture is present as base64 text; E2E test imports it and switches dates to numeric mode. The XLSX fixture itself was validated with openpyxl, but the rStats.js browser integration test has not run.
- The earlier workflow on the pre-fix row-name test failed only that test (308/309 pass); the serializer escaping and missing-field semantics were corrected afterward. No Actions run or combined status is visible for current HEAD; do not claim validation.
- Continue Phase 5 with real SAV/ZSAV/POR/DTA/SAS7BDAT/XPT fixtures, native temporal cell presentation, round-trip validation, and then proceed to Phases 6–8. Do not modify rStats.js, push main, or merge PR #1. Statistical computations remain delegated to rStats.js 1.44.0.


## Provenance label semantics — 2026-12-14

- The inspector explicitly says source value-label mappings are immutable provenance: editing worksheet cells does not rewrite the original mapping. Any future recoding must be an explicit workflow using rStats.js public transformation APIs.
- CSV/TSV tests now distinguish an absent source row name from an explicitly empty row name.


## Session exit checkpoint — 2026-12-14 23:58 JST

- Current branch HEAD: `1627720106ae859b43ee26d74040f72af4259858`.
- PR #1 is still open/Draft/unmerged. GitHub currently reports `mergeable:false`; no merge was attempted. Main is unchanged.
- Current-head push/PR workflow queries and combined commit status returned no runs/statuses. The earlier pre-fix row-name test run failed 1/309 tests; that defect was corrected and later code added. Current changes are therefore **not CI-verified**. The local environment cannot resolve github.com, so local clone/build/test execution is unavailable in this session.
- Phase 5 remains open. Immediate next actions: obtain a current CI run; fix any failures; add remaining SAV/ZSAV/POR/DTA/SAS7BDAT/XPT binary fixtures; complete temporal presentation and import/export fidelity; then proceed to Phases 6–8.


## Continuation checkpoint — 2026-12-15 (Phase 5)

- Branch: `work/vue3-dashboard-foundation`; PR #1 remains Draft/open/unmerged; main remains untouched.
- Validated head before the temporal renderer: `fb48b9a35d13a872cf383956f4d0aed819422f73`. PR workflow run `49325410449` completed successfully: Node tests, production build and 115 Playwright tests passed. The new six-format binary import scenario passed.
- Added unchanged upstream demo survey fixtures for SAV, ZSAV, POR, DTA, SAS7BDAT and XPT from rStats.js revision `02ee630b15466973c336437bdde12b79e2bcffa9`; source/copyright is recorded in the fixture README. The existing XLSX date fixture remains the focused date-mode fixture.
- Fixed the TSV row-name assertion to compare actual tab characters and made the import-preview variable count assertion case-insensitive. The earlier 115-test run is green.
- Current in-progress change: a display-only temporal renderer for date/datetime/time columns, based on `variable.source.type`. It formats cells with `Intl.DateTimeFormat` while leaving raw ISO strings in the worksheet data/project. New unit and E2E tests cover localization and unchanged persisted values. Re-run Node/build/Playwright and repair any failures before closing this item.
- Keep all statistical calculations in rStats.js 1.44.0; no independent statistical implementations. Do not modify rStats.js, merge PR #1, or write to main.
- After temporal tests pass, finish Phase 5 labelled/missing round-trip audit, update this handoff and the Japanese work plan, then proceed to the next planned phase without waiting for user instructions.


## Temporal renderer CI correction — 2026-12-15

- The first temporal renderer CI run failed two of four new unit tests. Root cause: date/time regex literals were double-escaped, matching literal backslashes rather than digits.
- Corrected the regex source. The remaining new tests (datetime formatting and invalid/numeric preservation) passed in the failed run. Full Node/build/Playwright validation must be rerun on the corrected head.
- The display renderer still operates only on the Jspreadsheet cell DOM; underlying rows retain original ISO/time strings. Do not treat this item as complete until the E2E verifies this invariant.


## Temporal renderer callback refinement — 2026-12-15

- The first regex fix passed Node unit tests, but Playwright showed the XLSX date fixture values are `2024-01-02T00:00:00Z` and the display callback still rendered raw values.
- Changed the renderer to close over the variable's source type and locale rather than relying on custom Jspreadsheet callback options. Date metadata now accepts ISO datetime-shaped values for date-only display.
- Updated the E2E expectation to verify the exact underlying ISO datetime remains unchanged and localized display is applied after locale switching. Full CI must validate this version.


## Phase 5 labelled/missing round-trip audit — 2026-12-15

- Temporal display implementation passed push run `49327926738`: 313 Node tests, build, 116 Playwright tests and Pages deployment.
- New tests now verify default SPSS user-missing normalization with original code provenance, DTA tagged missing `.a`, and the SPSS `userNa:true` GUI flow retaining code 99. Project serialization regression now includes the boolean `userMissing` flag.
- New test head is pending CI. Confirm both push and PR runs; fix any failures before marking Phase 5 complete.


## Phase 5 completion checkpoint — 2026-12-15

- Current branch head before this documentation checkpoint: `b7af4b9498cb101c9ba209ea7678532562376b8f`; branch `work/vue3-dashboard-foundation`; PR #1 remains Draft/open/unmerged. Main untouched.
- Phase 5 gate is passed. Push run `49329084652` and PR run `49329107421` both succeeded: 313 Node tests, production build and 117 Playwright E2E tests. Push run also completed GitHub Pages deployment.
- Coverage includes CSV/CSV2/TSV/TXT, XLSX and real SAV/ZSAV/POR/DTA/SAS7BDAT/XPT fixtures; row names, value labels, user-missing codes, DTA tagged missing `.a`, ISO temporal display, import settings, provenance and project metadata persistence.
- Next phase: audit Phase 6 Notebook/project/reproducibility against the plan. Prioritize save/reload/edit/replay, dependency and revision guards, data-history/undo/redo/audit separation, project schema/migration/integrity/quota/error handling, and preservation of fixed results/engine-version comparisons.
- Do not modify rStats.js, push main, or merge PR #1. Statistical calculations remain exclusively in rStats.js 1.44.0.


## Phase 6 checkpoint — project integrity and state-service tests

- Core Notebook and data-history features are already present: editable/duplicable/reorderable blocks; option snapshots; dependency-aware stale marking; revision/execution guards; fixed results and engine-version comparisons; interrupted execution recovery; bounded undo/redo; separate metadata-only audit log.
- This change adds project manifest/checksum, compatibility tests for old schema-v1 files, focused unit tests for Notebook/history/dependency/audit state services, and a browser test for localStorage quota failure preserving the prior project.
- Integrity is FNV-1a-64 over canonical JSON for accidental-corruption detection only; it is not cryptographic protection.
- Current branch: `work/vue3-dashboard-foundation`; PR #1 remains Draft/open/unmerged; main untouched. Run both push and PR CI and fix failures before proceeding.


## Phase 6 E2E correction — 2026-12-15

- First run for project manifest/checksum and new state-service tests: Node tests and build passed; Playwright 116 passed, 2 failed.
- Recovery test mutated an exported project and did not reseal its manifest/checksum. It now explicitly removes both fields, modeling an older schema-v1 project (which remains supported).
- Quota test waited for the click to finish before accepting the synchronous alert, causing a deadlock. The dialog event handler now validates and accepts before the click promise resolves.
- Current branch contains the corrections; verify push and PR CI before moving on.


## Phase 6 completion checkpoint — 2026-12-15

- Phase 6 gate passed. Push run `49332740482` and PR run `49332756427` both succeeded: 329 Node tests, production build and 118 Playwright tests. Push deployment succeeded.
- Project files now include a manifest and canonical FNV-1a-64 corruption checksum; old schema-v1 files without these fields remain readable. The checksum is not a cryptographic signature.
- Notebook reproducibility, dependency invalidation, revision guards, fixed result comparison, interrupted-run recovery, undo/redo, audit privacy and storage quota behavior are covered.
- Next: Phase 7 audit of translation completeness, keyboard/screen-reader accessibility, contrast/focus, narrow viewports, large datasets/charts and novice/expert workflow. Keep rStats.js 1.44.0 read-only.


## Phase 7 localization checkpoint — 2026-12-15

- All eight locales exist: en, ja, zh, ko, es, de, fr and pt-BR. Jspreadsheet dictionaries also exist for all eight.
- Audit found 16 missing explicit base UI translations in each of zh/ko/es/de/fr/pt-BR. Added localized labels for selection summaries, selected rows, Welch/Student methods, result warnings and regression diagnostic plots.
- Added `getLocaleTranslationCoverage` and an i18n test to catch future untranslated base keys; shared statistical names/abbreviations are explicitly allowlisted.
- Run Node tests/build/Playwright before moving to accessibility work.


## Phase 7 Japanese translation correction

- Full coverage CI found four module-specific Japanese labels still English-only: AIC, I², network P-score and reader options. Corrected their respective module dictionaries; new CI pending.


## 2026-12-15 — Phase 7 CI failure and Chinese translation correction

- Latest pre-fix HEAD: `d9eee1e0347229db4a73c855ea213ab36aff2ef3`. Push run `49335805945` and PR run `49335824816` both failed at `npm test`; build and Playwright were skipped.
- The sole failing test was locale coverage: Simplified Chinese lacked explicit localized values for `aic`, `iSquared`, `networkPScore`, `metaBinaryMethodMH`, and `metaBinaryMethodPeto`. All other 329 tests passed (330 total, 1 failure).
- Added explicit Chinese translations in `src/i18n/messages.js` (AIC = 赤池信息准则, I²异质性统计量, 网络P评分, Mantel–Haenszel合并法, Peto合并法). This is presentation-only; no statistical computation changed.
- Fix commit: `84e29db21db4bb1b2205f2b0d2b7089f33a5cf29`. Both push and PR CI must be checked on this exact HEAD; only proceed to accessibility/responsive/performance audit after tests, build and Playwright pass.
- rStats.js remains pinned to 1.44.0 and read-only. All statistical calculations remain delegated to rStats.js.


## 2026-12-15 — Phase 7 locale override-order correction

- The first Chinese translation patch fixed three keys, but CI on documentation checkpoint `e657ddd8574685ea0e99acabd0529d5678ef52b2` still found `metaBinaryMethodMH` and `metaBinaryMethodPeto` untranslated.
- Root cause: a later module-level `Object.assign(translations.zh, ...)` overwrote the early patch with English-equivalent method names. Moved the five Chinese labels to the end of `src/i18n/messages.js`, after all dictionary extensions, so they cannot be overwritten.
- The same run confirmed all other Node tests pass; production build and Playwright were skipped due to the locale test failure. Revalidate the new combined commit through push and PR CI.


## 2026-12-15 — Phase 7 multilingual statistical-label coverage correction

- The run on `86d216fca571d80e7c81c409c510305dfaad99b6` still failed the all-locale coverage test: after the Simplified Chinese fix, Korean reported the same five shared statistical labels (`aic`, `iSquared`, `networkPScore`, `metaBinaryMethodMH`, `metaBinaryMethodPeto`). Build and Playwright remained skipped.
- Added explicit localized terminology for these five labels in Korean, Spanish, German, French and Brazilian Portuguese, at the end of `src/i18n/messages.js` after all module-level dictionary extensions. The Chinese override remains there too; Japanese already had localized labels.
- Rerun full push and PR workflows. Do not treat accessibility code as validated until Playwright runs.


## 2026-12-15 — Phase 7 statistical notation allowlist refinement

- CI on `f1f08b1ef271892ebef0514b958cb01bda477d81` advanced past zh/ko and found five Spanish labels with intentionally shared notation/terminology: `p`, `global`, `no`, `zStatistic`, and `multivariateManova`.
- These are correctly shared Spanish labels (`p`, Global, No, z, MANOVA), not missing prose translations. Added them to the explicit locale-invariant key allowlist; descriptive labels remain translated. Re-run all CI gates and continue resolving any further locale coverage findings.
- Build and Playwright were skipped because the translation coverage unit test failed first.


## 2026-12-15 — Phase 7 German locale coverage correction

- CI on `72da41dfb5c11d3b3a50d7c139a8114b53eb8b5a` passed the zh/ko/es coverage checks and identified five German keys: `text`, `term`, `qualityControlCapabilityIndex`, `etsOptional`, `multivariateClusterLabel`.
- Marked the German-standard cognates Text/Term/Optional as explicit shared terminology and added German translations for process capability index and cluster label. Full CI must be rerun; further locale findings will be handled before Phase 7 gate closure.


## 2026-12-15 — Phase 7 locale audit test aggregation

- German locale findings were addressed: Text/Term/Optional are documented shared cognates; process capability index and cluster label now have German translations.
- Improved the locale coverage test to report missing keys for every locale in one run instead of stopping at the first failing locale. This reduces CI iteration and exposes the complete remaining translation backlog.
- The next current-head CI run is the authoritative gate for the accumulated localization and navigation-accessibility changes.


## 2026-12-15 — Phase 7 final locale findings from aggregate audit

- Aggregate coverage run on `a027e7339c9371c5bedebae74fb2417e99b03b60` found the remaining untranslated labels only in French (9 keys) and pt-BR (1 key). zh, ja, ko, es and de passed.
- Added French labels for analyses/descriptives, capability sample count, forest/funnel plots, direct/indirect evidence, spectrum phase and audit action filter; translated pt-BR `versus` to `em comparação com`.
- Re-run full push and PR CI. This is the final known locale backlog from the aggregate test; any further failures must still be investigated rather than waived.


## 2026-12-15 — Phase 7 mobile navigation keyboard correction

- Full CI on `187f808c8824413a86d44db3189d5755c4f39d37`: all Node tests and production build passed; Playwright failed only in the new mobile-navigation test. After opening the sidebar, the overlay covers the menu trigger, so clicking the trigger again cannot close it.
- Added global Escape handling to close the mobile navigation while preserving Ctrl/Cmd+Z/Y dataset history shortcuts. Updated E2E to close with Escape and verify aria-expanded, hidden state and focus retention on the trigger.
- Re-run push and PR workflows; then address remaining dialog focus management and responsive/performance audit items.


## 2026-12-15 — Phase 7 keyboard, responsive and chart-performance follow-through

- Added keyboard focus management for the import-preview dialog: focus moves into the dialog, Tab/Shift+Tab remain within it, Escape cancels, and closing restores focus to the file-import trigger. The dialog now exposes an accessible description and the page behind the modal is inert.
- Completed mobile navigation and Notebook drawer keyboard behavior: opening moves focus into the panel, Tab/Shift+Tab are contained, Escape closes the panel, and focus returns to the opener. Inactive background regions are hidden from assistive technology and made inert while an overlay is active.
- Added a 320 CSS-pixel responsive regression test and contained the worksheet's wide grid in its own horizontal scroll region. The test initially identified a document-width overflow (1037 px at a 320 px viewport); the corrected layout now passes.
- Gave the worksheet host a named region landmark with localized labels for en, ja, zh, ko, es, de, fr and pt-BR.
- Optimized ChartBuilder row projection: chart rendering now copies only the selected X, Y and grouping columns instead of allocating a full object for every dataset column on every render.
- Added a large-data browser smoke test with 1,200 rows and 10 numeric columns. It imports the dataset and renders histogram and scatter charts in 1.7 seconds in CI.
- The first focus-management run on `53ea8ef45736c8610e3e26b11825fe02854d68ad` exposed three E2E issues: the closed navigation was correctly aria-hidden but the test still queried it by role; the 320 px page overflowed; and the Notebook test attempted to use a search box in the closed mobile navigation. All were corrected and covered by regression tests.
- Final validated HEAD: `0562e8a5e23ec7613a4cfafc75e69ec45b0d9458`.
- CI on this HEAD: 330 Node tests passed; production build passed; 122 Playwright E2E tests passed. Push workflow `49407280036` and PR workflow `49407291279` both succeeded. GitHub Pages deployment in the push workflow succeeded.
- The UI redesign request was recorded separately in `docs/UI_SPECIFICATION.ja.md` at commit `171663e191b69e95f604386cef6a48af1b1bc0dc`; this Phase 7 batch did not implement that redesign.

### Phase 7 remaining work — do not close the gate yet

- Complete a broader responsive audit at 360, 390, 768, 1024 and desktop widths, including analysis forms, wide result tables, chart controls and Notebook editing.
- Perform a manual screen-reader review of the principal workflows and verify dialog/drawer announcements and focus order with assistive technology, not only DOM-level assertions.
- Extend performance validation beyond the 1,200 × 10 fixture: larger row/column counts, repeated dataset edits, multiple analysis/plot histories, Notebook switching and memory behavior.
- Revisit novice/expert navigation and the discoverability of analysis options/tooltips across all eight locales.
- Keep Phase 7 open until its complete gate is evidenced. Do not begin Phase 8 or merge PR #1 as part of this work.


## 2026-12-15 — Phase 7 responsive breakpoint audit

- Extended responsive verification from the 320 px regression to both Data and Analysis views at 360, 390, 768, 1024 and 1280 CSS pixels.
- Made the worksheet shell horizontally scrollable at every breakpoint so wide data grids do not expand the document viewport.
- The responsive matrix passed. Pull-request workflow `49408321650` on `b984a1f6f2783381f6d6640a08272920f58d6d41` passed all 330 Node tests, production build and 123 Playwright tests; the new breakpoint matrix completed in 970 ms.
- The 1,200-row × 10-column import plus histogram/scatter smoke test also passed in 1.6 seconds.
- Current branch head before this progress-record commit: `b984a1f6f2783381f6d6640a08272920f58d6d41`.

### Phase 7 remains open

- The responsive matrix now covers the main data and analysis layouts, but detailed visual review of narrow result tables, long labels, chart exports and Notebook editor states is still required.
- Manual screen-reader verification remains outstanding; automated focus and landmark tests do not substitute for testing with actual assistive technology.
- Extend performance testing to substantially larger datasets and long Notebook histories with repeated chart/analysis switching.
- Complete novice/expert discoverability and tooltip review across all eight locales.
- Do not start Phase 8 or merge PR #1 until every Phase 7 gate is evidenced.


## 2026-12-15 — Phase 7 responsive and sustained-workload follow-up

- Added `e2e/phase7-responsive-performance.spec.js`: imports a 2,500-row × 12-column CSV, applies three sequential row edits, verifies histogram/scatter chart refresh, runs a descriptive analysis, edits its Notebook comment, and checks document overflow at 360, 390, 768, 1024 and 1280 CSS pixels.
- Analysis configuration/results now stack at widths up to 1,100 px. Result headings and action groups wrap, preventing the 1,024 px overflow found by the new end-to-end test.
- The first new test run exposed two test/UI issues and both were corrected: the Notebook contents were checked before opening its drawer; result action buttons overflowed at compact tablet widths. The test now opens the drawer first, and the layout wraps/stacks at the affected widths.
- Final source commit: `3c598a0a512b1c5a931b2565e20cdfa99bdbfd4c`.
- Push workflow `49411310022`: 330/330 Node tests passed, production build passed, 124/124 Playwright tests passed; the new Phase 7 workflow test completed in 11.2 seconds; GitHub Pages deployment succeeded.
- Pull-request workflow `49411321461`: completed successfully on the same source commit.
- PR #1 remains open and draft. No merge was performed.

### Phase 7 remains open

- Manual screen-reader review with actual assistive technology is still outstanding. Automated DOM, keyboard and focus tests are not a substitute.
- Continue detailed visual checks for narrow result tables, long labels, chart controls/exports and Notebook editor states.
- Extend performance coverage to larger datasets, longer multi-analysis/plot histories, repeated switching and memory behavior; the current 2,500 × 12 case is an intermediate workload, not a maximum-capacity claim.
- Complete the novice/expert navigation and analysis-option/tooltip discoverability review across all eight locales.
- Do not begin Phase 8 or merge PR #1 until the remaining Phase 7 gates are evidenced.


## Continuation checkpoint — 2026-12-15 (header/settings)

Current branch: `work/vue3-dashboard-foundation`  
Feature head: `529adfc2a37bac6cb2a5f597dbf2843d764cd8f0`  
PR #1: Draft, open, unmerged. `main` and `rStats.js` unchanged.

The shared header, home entry, settings modal, eight-locale selector, modal accessibility, focus trapping/restoration, and associated E2E/i18n tests have been added. Node tests and production build passed in both current workflow runs. Playwright was still in progress on the last API status read; do not claim it passed. The job log artifact was unavailable.

Next work remains Phase 7: implement the 3-pane layout (left worksheet, center analysis menu/configuration/results, right Notebook), add rStats.js-derived per-column mini distributions and explanatory tooltips, improve Notebook density/reordering/report workflow, and complete responsive/accessibility/data replacement audits. The UI spec sections 19–24 are authoritative for the new UI design. For histograms use pinned rStats.js 1.44.0 `plot.histPlotData`; do not calculate bins or frequencies in Studio. Categorical summaries must use a verified rStats.js API or remain explicitly unsupported; do not hand-roll frequency statistics.

Actions quota is exhausted: avoid new workflow runs and repeated polling. Bundle related changes into milestones; use `[skip ci]` only for documentation-only checkpoints, and reserve one full CI run for a meaningful integrated feature checkpoint when possible.


## Continuation checkpoint — 2026-12-15 (mini histogram / E2E locale)

- Feature commit: `f92ad5bb9a45acee0b0c9b1bc31a72780a4c667f` added a selected-numeric-column mini histogram using rStats.js 1.44.0 `histPlotData()`, localized accessible naming, async request versioning, and an E2E test. It is not yet validated by CI.
- PR run `49428552961` on the prior header/settings head failed in Playwright because 61 existing E2E calls still used the removed `#locale-select`. Node tests and build passed. The E2E specs now use a helper that opens Settings, changes `#settings-locale`, and closes the dialog. Keep the absence assertions in settings-dialog tests.
- Current working branch remains `work/vue3-dashboard-foundation`; do not merge PR #1 or modify `main`/rStats.js.
- Next: continue 3-pane structural redesign. Keep numeric histogram input sourced from rStats.js plot-data APIs. Categorical summary must not use the Studio's local Map-counting helper; audit and replace it only if a verified rStats.js API supports the source variable type. Do not introduce custom frequency counts or binning.
- Actions quota is exhausted. The current selector and histogram changes were committed with `[skip ci]`; do not trigger redundant runs. Record unverified status and reserve a full workflow for a larger integrated milestone.


## Continuation checkpoint — 2026-12-15 (engine-delegated column summaries)

Current branch: `work/vue3-dashboard-foundation`  
Latest feature head: `d7929eb16843a9f3cee8ac0865fa6f9b4d9d7f75`

- Selected continuous numeric variable now has a mini histogram from rStats.js 1.44.0 `histPlotData()`; Studio only renders the returned bins as SVG.
- Categorical summaries now delegate counts to rStats.js `table()`. Studio maps labels to integer codes as a representation step only; it does not count values. Missing counts are obtained from `table(..., { useNA: 'always' })`.
- E2E locale selection in dashboard, API Workbench, and responsive specs now opens Settings and uses `#settings-locale`; legacy calls to the removed `#locale-select` were removed. Settings tests asserting the old selector is absent are retained.
- These changes are committed with `[skip ci]` due exhausted Actions quota. No CI or local test run is claimed. The previous PR run failed only in Playwright at the obsolete locale selector; Node tests/build had passed on that prior head.
- Next: implement the three-pane structure from UI spec sections 19–24 (worksheet left, analysis menu/configuration/results center, Notebook right). Then expand from selected-column mini histogram to visible/all-column summaries with virtualization/lazy computation, categorical mini-bars from engine table output, and accessible explanations.
- Continue to prohibit any Studio-side statistical counting, binning, or distribution calculations. rStats.js remains pinned and read-only; main untouched; PR #1 Draft and unmerged.


## Continuation checkpoint — 2026-12-15 (categorical mini-distribution)

Current branch: `work/vue3-dashboard-foundation`.

- Categorical/ordinal selected-variable mini bars are now implemented in `ColumnMiniDistribution.vue`. Counts come from rStats.js 1.44.0 `table()` through `buildFrequencyTable()`; Studio does not count categories locally. Numeric continuous mini histograms remain based on `plot.histPlotData()`.
- `App.vue` now selects the appropriate distribution type for the selected non-ID variable. Numeric bars are green and categorical bars blue. The component provides localized accessible SVG labels for all eight locales.
- Added Playwright coverage in `e2e/dashboard.spec.js` for Group (categorical) and Score (numeric).
- Commits: `d2074efa6c30beae0fffb3e409c31599557339f8`, `ce72974993c73ded65f1bd8f9a189b52a9fc94cb`, `208aa8a7c1cf38dd904fdb1b8e93b812521e5956`, `87365c6ab6598c5991a180776b069c09b58d5ae2`.
- This is unverified: no local test/build or GitHub Actions run was performed because the Actions quota is exhausted. Do not claim the E2E test passes.
- Next tasks remain: implement the specified 3-pane structure; extend engine-derived summaries/distributions beyond the selected column with lazy/visible-column work; add accessible variable summaries/tooltips; improve Notebook density/reordering/report workflow; finish data replacement/partial-edit, responsive, screen-reader and sustained-load audits.
- Statistical calculations must remain in rStats.js 1.44.0. No main changes, no rStats.js edits, no PR merge.


## Continuation checkpoint — 2026-12-15 (three-pane analysis workspace)

Current branch: `work/vue3-dashboard-foundation`; latest source head: `582a99bc6b8d8ed63f59ccc7e450254e1bbcc057`.

- Analysis pages now have an editable worksheet on the left, central analysis options/results, and Research Notebook on the right. The central pane has a sticky category-grouped analysis selector and search. Desktop analysis hides the former sidebar; responsive analysis keeps it available as a mobile drawer.
- At <=1180 px the worksheet/options/results stack and the Notebook uses its existing drawer. A regression test covers desktop pane visibility and the 1024 px Notebook drawer.
- Categorical selected-variable mini bars are engine-backed by rStats.js `table()`; continuous mini histograms use `plot.histPlotData()`.
- Static source checks confirmed the new template and CSS anchors. No local test/build or CI run has been performed because Actions quota is exhausted; the new E2E tests remain unverified.
- Next: add all-column summaries/distributions with lazy visible-column computation, add accessible variable summaries to analysis variable selectors, then improve Notebook ordering/report composition. Do not begin Phase 8 until the remaining Phase 7 gates are complete.
- Preserve constraints: rStats.js 1.44.0 read-only; no Studio-side statistical computations; no main edits; PR #1 stays Draft/open/unmerged.


## Continuation checkpoint — 2026-12-15 (Notebook drag-and-drop)

- Notebook cards now have a dedicated draggable handle. Drag/drop calls the existing move helper to reorder blocks without modifying their IDs, results, options, comments or provenance. Existing keyboard Move up/Move down controls remain available.
- Drag handle labels are localized for en/ja/zh/ko/es/de/fr/pt-BR. The target card is highlighted during dragover.
- Playwright coverage duplicates a block and drags it to the first position. This test is not yet run; no CI/local tests or build are claimed due exhausted Actions quota.
- Next: complete Notebook independent report composition and improve card information density; then continue the remaining Phase 7 audit.


## Continuation checkpoint — 2026-12-15 (lazy all-column overview)

- All dataset columns now have lazy overview cards in the Data workspace and the left worksheet pane on Analysis views. Cards are selectable and show type/role. Numeric continuous cards show rStats.js-derived n/missing/mean/SD/median plus `plot.histPlotData()` mini histograms. Categorical/ordinal cards show n/missing/category count/top categories and rStats.js `table()` mini bars. ID/unsupported columns show an em dash.
- Computation is deferred with IntersectionObserver until a card approaches the viewport; loaded cards refresh on dataset revision or variable metadata changes. Category table rows are reused by the mini chart to avoid a second engine call.
- Added E2E tests for seven sample columns, numeric/categorical mini charts, ID handling and the Analysis overview. Static checks confirm statistical work remains in existing rStats.js adapters.
- No local build/test or CI was run; Actions quota is exhausted. Do not claim validation.
- Remaining Phase 7 tasks: accessible mini-distributions in analysis variable selectors and method explanations/tooltips; Notebook report composition and density polish; dataset replacement/partial-edit acceptance tests; full screen-reader/responsive/performance audit.


## Continuation checkpoint — 2026-12-15 (analysis variable previews)

- Added an accessible native-select wrapper with an engine-derived preview for selected variables. The preview includes the variable's type/role, numeric or categorical mini distribution and representative summaries; the select references it with `aria-describedby`.
- Integrated into common and advanced single-variable selectors across the major analysis workflows. Multi-select fields are unchanged. Preview computation is deferred until visible and refreshed on dataset revision/selection changes.
- Numeric summaries use the existing rStats.js `summarize()` adapter; numeric mini histograms use `plot.histPlotData()`; categorical counts use `table()` via `buildFrequencyTable()`.
- Added E2E coverage for the descriptive-analysis selector. No tests/build/CI have run due Actions quota exhaustion.
- Remaining Phase 7: method/option explanations and tooltip accessibility; Notebook report composition and card density; dataset replacement versus partial-edit acceptance; manual screen-reader review and sustained performance audit.


## Continuation checkpoint — 2026-12-15 (Notebook order Undo/Redo)

- Notebook drag/drop and keyboard Move up/Move down now record a bounded 30-step order history. Dedicated Undo/Redo controls restore block order by stable ID and preserve block data.
- E2E coverage now checks drag, undo, and redo. It is not yet executed; no CI or local test/build is claimed.
- Report composition remains outstanding; ordering history is currently operational in-memory, while the current block order itself is persisted through the existing Notebook/project state.


## Continuation checkpoint — 2026-12-15 (expanded variable picker coverage)

- The engine-backed picker is now used in a broader set of single-variable selectors: descriptive, comparisons, correlation, regression/ordinal, GLM, survival/Cox, cumulative incidence, quality-control, Bland–Altman, time series and selected meta-analysis forms. Multi-select controls remain unchanged.
- Native select behavior is preserved. Optional blank choices remain selectable; required placeholder choices stay disabled. Option titles include localized label/type/role.
- Tests remain unexecuted due Actions quota exhaustion. Continue Phase 7 with method/option explanations, Notebook report composition, and data replacement/partial-edit acceptance.


## Continuation checkpoint — 2026-12-15 (localized method guidance)

- Added an expandable, keyboard/touch accessible method explanation panel for 12 priority analyses, translated into all eight locales. Descriptions include interpretation cautions and default-method rationale where relevant.
- Added unit coverage for locale/method completeness and Playwright coverage for English/Japanese rendering and expansion. No tests/build/CI were run due exhausted Actions quota.
- Method help is partial: the remaining specialist catalogue entries still need method-specific explanations and option-level tooltips.


## Continuation checkpoint — 2026-12-15 (worksheet-first Data view)

- Data view now uses the same desktop three-pane shell: left worksheet, central summaries/column overview/chart builder, right selected-variable inspector. Analysis views use left worksheet, central analysis options/results, right Notebook.
- The central menu is available in Data and Analysis views and navigates to Data, API Workbench or a grouped analysis method. Desktop sidebar is hidden; mobile drawer navigation is retained.
- Data layout stacks at <=1180 px. API Workbench remains on its dedicated sidebar layout.
- E2E tests were migrated from sidebar method clicks to central select navigation. Static inspection only; tests/build/CI remain unexecuted due Actions quota exhaustion.


## Continuation checkpoint — 2026-12-15 (independent reports)

- Notebook now opens an independent Report Builder. Reports have cover metadata, introduction, dataset summary, TOC, selected/reorderable sections, section titles/comments, and toggles for result, options and provenance.
- Each section stores a compact snapshot of its Notebook source block, stable source ID and dataset revision. Source changes/deletion are flagged; refreshing a snapshot is explicit. Raw dataset rows are not copied into report sections.
- Optional `reports` array is validated and persisted in project snapshots. Older project files without this field remain backward compatible. Saving a report also saves the local project.
- Print-ready HTML export escapes all content and includes print CSS. Important limitation: saved plot objects are not yet embedded in the HTML; the export tells the user that plots remain in the project Notebook. Chart embedding is still outstanding.
- Added project/report export unit tests and E2E save/reopen coverage. None have been executed; Actions quota remains exhausted.


## Continuation checkpoint — 2026-12-15 (report revisions)

- Report Builder now supports confirmed deletion and a five-version history with restore. Project validation rejects malformed or overlong version histories.
- Source freshness checks compare stable block ID, timestamp, dataset revision, title/comment and stale/running status. Report snapshots retain compact plot data for later HTML rendering, but the current HTML output does not yet draw plots.
- E2E covers report save/reload/version restore; no tests have been executed due Actions quota exhaustion.


## Continuation checkpoint — 2026-12-15 (pane resizing and collapse)

- Both Data and Analysis workspaces now expose keyboard/pointer pane separators with persisted widths and bounded values. Left pane: 280–520 px; right pane: 260–460 px.
- Desktop toggle buttons independently collapse/restore the worksheet pane and the right inspector/Notebook pane. The layout automatically stacks at <=1180 px.
- Splitters have ARIA separator semantics, localized names and keyboard focus. E2E coverage was added for arrow-key resizing and pane collapse/restore, but has not been executed.
- Still outstanding: run CI/E2E, verify touch pointer resizing on supported browsers, and manually review screen-reader announcements.


## CI status note — 2026-12-15

- Last available Actions run 49428552961 was on older commit `529adfc`: `npm test` and `npm run build` passed; Playwright smoke tests failed on removed `#locale-select` selectors and old sidebar navigation, followed by the 900-second suite timeout.
- E2E tests have since been migrated to the Settings locale control and central workspace menu. No run is associated with the current branch head after these changes; do not claim current CI green.
- Full Node tests, build, Playwright, responsive checks and manual screen-reader review remain to be run.
 

## Continuation checkpoint — 2026-12-15 (report SVG export)

Current branch: `work/vue3-dashboard-foundation`. Latest work-unit commit: `c7670a8b5b1b5840dab45c2811a1647f2e849959`.

- Print-ready report HTML now embeds self-contained SVG for saved rStats.js plot layers with numeric x/y or estimate/y coordinates, confidence interval bounds, and xmin/xmax regions.
- Renderer consumes only the saved plot coordinates; its coordinate-to-pixel mapping is presentation, not a statistical computation. No local binning, counting, model fitting, or plot-data regeneration.
- SVG title/layer labels are escaped. Unknown plot structures continue to show the fallback note.
- Report Builder plot note is updated for all eight locales. Added unit tests for SVG geometry, intervals, XSS escaping, and fallback behavior.
- Validation is pending: no local tests/build/Playwright or CI were run. Do not claim green.
- Next: inspect current head and targeted tests; when Actions quota permits, run the report-export unit test, then full Node/API metadata checks, production build and Playwright. Continue Phase 7 with print/PDF accessibility and dataset replacement versus partial-edit acceptance tests.
- Hard constraints: rStats.js 1.44.0 read-only; all statistical computation remains in rStats.js; no main changes; PR #1 remains Draft/open/unmerged.


## Continuation checkpoint — 2026-12-15 (dataset replacement acceptance)

Latest implementation commit: `3796d89149aacaf634db8cc55236b68af75fb203` (before documentation checkpoint commits).

- Added E2E coverage for importing a distinct CSV dataset after a Notebook analysis exists. The scenario persists the original project, imports a new dataset, verifies row/variable replacement and a changed dataset ID, checks prior analysis invalidation, then verifies the import/replacement audit entry.
- Existing partial-edit / worksheet-history tests remain present; this new test targets whole-dataset replacement specifically.
- No test/build/Playwright/CI execution is claimed. Actions run lookup for the latest implementation commit returned no associated push or pull_request workflow run. Keep all recent UI/report work marked unverified.
- Next: perform static review of the replacement test and import lifecycle; when execution quota is available, run the focused E2E and report-export unit tests before the full suite. Then continue print accessibility and manual responsive/screen-reader acceptance.
- Constraints unchanged: all statistical computation in rStats.js 1.44.0; rStats.js read-only; no main changes; PR #1 Draft/open/unmerged.


- Static follow-up: the SVG XSS test now uses an HTML-like layer key, directly exercising the escaped SVG group aria-label. Coordinate extent calculation uses iterative reductions rather than spreading potentially large plot arrays.


- Plot renderer fidelity correction: scatter and forest-study marks are not connected in source order. Polylines are emitted only for line-like layer names; interval and point marks remain independent. Added a line-layer fixture. Latest implementation commit: 9d137186147d4909e90451c9a9cca0c131529281. Validation remains pending.


- Region-layer correction: supports rStats.js rows with xmin/xmax/y and no explicit x by using the interval midpoint solely as an SVG display anchor. Added test coverage for the bounds mark. Commits `5e40a39` and `731ccbc`; tests remain unexecuted.


## Continuation checkpoint — 2026-12-15 (multi-plot report snapshots)

- Report Builder snapshots now capture all top-level result members with rStats.js plot-data layers and nested EMM plot/interaction layers. Legacy single plotData snapshots remain supported.
- HTML export renders each saved plot independently as SVG, preserving separate coordinate systems (e.g. forest vs funnel) instead of combining them into one chart. Unsupported plot shapes produce a localized note; other compatible plots still render.
- Added unit coverage for multiple independent figures and partial unsupported-shape handling. Commits: `57fdf6b`, `1ecfdf9`, `81939c2`, `7c37f64`, `7be0c6f`.
- Validation remains pending: no local test/build/Playwright/CI execution. Check report snapshot size/serialization and run targeted tests before considering this milestone verified.


- Avoided duplicate project storage: new layer-based snapshots keep plot payloads in `result.plots` and set the legacy `result.plotData` to null when plots were collected. Older snapshots that only have plotData remain supported. Commit `f520d8f10004d3088dc9d0aa8cd8260542ba07d9`.


- CI follow-up for head `f520d8f10004d3088dc9d0aa8cd8260542ba07d9`: push run `49444479955` cancelled before build setup; PR run `49444488796` cancelled during `npm install`. All tests/build/Playwright/Pages stages were skipped. Treat the work as unverified; no failure in application tests was observed because they never started.


## 2026-12-15 handoff — current implementation checkpoint

- Branch: `work/vue3-dashboard-foundation`; PR #1 remains Draft/open/unmerged. Do not modify `main`, merge the PR, or edit rStats.js.
- Last verified CI head before this work: `707f44f502d6e1ace595a41cdcb4212e3653f891`; run `49451335319` completed Node tests/build successfully but 134/137 Playwright tests passed.
- Three failures were diagnosed: Notebook drag reorder did not change order; right pane pointer resize remained at keyboard-set width; import test expected lowercase `variables` while UI rendered capitalized `Variables`.
- Unverified fix in working tree: drag-enter-driven reorder with a single Undo checkpoint; pointer-ID-aware capture-phase document listeners for pane resize; case-insensitive import assertion.
- Latest progress and exact next actions are recorded in `PROGRESS.md` and `docs/NEXT_WORK_PLAN.ja.md`. Run CI on the new head; do not claim E2E success or Pages deployment until confirmed.
- Statistical calculations remain delegated to pinned rStats.js 1.44.0. No changes to rStats.js.


## 2026-12-15 handoff — common three-pane layout redesign requested

The user corrected the intended layout. Treat docs/UI_SPECIFICATION.ja.md §25 and the appended section in docs/NEXT_WORK_PLAN.ja.md as authoritative. The previous layout is not acceptable as final: the topbar was nested inside the main column, additional navigation/title rows consumed vertical space, and Data view used a selected-variable Inspector on the right while Analysis view used Notebook there.

Required structure:
- One thin header across the full application width.
- Immediately below it, exactly three horizontal work areas: left Data, center Analysis, right History/Notebook.
- Same roles on Data and Analysis views.
- Left Data pane has an expand-to-full-workspace control and a restore control; preserve dataset, selection, scroll, analysis and Notebook state.
- Right History pane should be a standalone host that can later contain tabs. Show only Notebook now; do not add fake/unimplemented tabs.
- Move selected-variable editing out of the right pane into contextual controls within the Data area.
- Data exploration summaries and Chart Builder belong in the center Analysis area.
- Analysis menu, options and results belong in the center pane, with options/results vertically arranged.

No implementation or validation is implied by this documentation checkpoint. Keep Phase 7 open. Next agent must implement the shell and migrate both Data and Analysis layouts, then add Playwright coverage for shared pane roles, expand/restore state preservation, responsive behavior and Notebook continuity. Do not merge PR #1 or modify main; keep rStats.js read-only.


## 2026-12-15 handoff — shared three-pane preview deployed

- Current branch head at verification: 52a848b38bbdb692f0e74cbd37e18b03e8c8f36d (work/vue3-dashboard-foundation).
- User's layout correction is implemented: one thin full-width header; left Data pane; center Analysis pane; right History/Notebook pane. Data and Analysis views share the same pane roles. Data view's analysis navigation, summaries and Chart Builder occupy the center; selected-variable editing is inside the Data pane.
- Data-pane expand/restore control is present. History host has a stable data-history-pane-host hook for future tabs; do not add placeholder tabs.
- Verification: workflow 49467640504 succeeded end-to-end. Node tests and production build passed; Playwright 138/138 passed; GitHub Pages deploy succeeded.
- Preview: https://numero-uno-jpn.github.io/rStats-Studio/
- The last E2E changes align tests with the new header (no visible page-heading row) and scope dataset Undo/Redo controls to #main-content to avoid confusing them with Notebook order Undo/Redo controls.
- Manual QA remains open: exact visual pane proportions, scroll/selection preservation after expand/restore, pointer-based pane resizing, native Notebook drag reorder, touch, screen-reader behavior, and narrow-width interaction. Do not describe these as verified. The current E2E verifies keyboard resize/persistence and accessible Notebook order controls instead.
- Constraints unchanged: PR #1 remains Draft/open/unmerged; do not modify main; rStats.js remains read-only; statistical calculations remain delegated to rStats.js.
