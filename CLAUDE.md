# rStats Studio — Claude Code 向けプロジェクト指示

ブラウザだけで使える、研究者向けの高機能な統計アプリ。計算は rStats.js が行う。もとは rStats.js のショーケースだったが、今は一般の利用者のためのアプリとして作る (ユーザーの決定 2026-12-23)。
2026-12-15 に ChatGPT から Claude Code へ開発を引き継いだ。

## ブランチと PR (厳守)
- 作業は `work/vue3-dashboard-foundation` のみ。`main` への変更・push は禁止
- PR #1 (Draft) は明示的な許可なくマージしない
- 例外: `work/rstats-ui` は rStats.js 1.46.0 と rstats-ui 0.2.0 を組み込む作業のブランチ (2026-12-17〜。`work/vue3-dashboard-foundation` から切った)。区切りごとに `work/vue3-dashboard-foundation` へマージする。計画は `docs/rstats-ui/PLAN.ja.md`。ChatGPT に頼む作業もこのブランチで行う
- `work/presets` (生成フォームの分析のプリセット。ChatGPT に頼んだ作業) は 2026-12-19 に終わり、`work/vue3-dashboard-foundation` へマージしてブランチは消した。決まりと記録は `docs/presets/`。例を足すときは、その時点の `work/vue3-dashboard-foundation` から切り直す
- push はユーザーに確認してから行う。公開されるのは `main` だけで、公開先は Cloudflare Pages (https://rstats-studio.emuyn.net/。2026-12-26 に移した。前の https://numero-uno-jpn.github.io/rStats-Studio/ は案内ページ。`docs/DEPLOYMENT.ja.md`) (ユーザーの決定 2026-12-23)。work ブランチへの push では CI (テストとビルド) だけが動く。画面は手元の開発サーバーで見る

## ライセンス (2026-12-22、ユーザーの決定)
- rStats Studio は 0.3.0 から PolyForm Noncommercial 1.0.0 (`LICENSE`)。個人と非営利の組織 (教育・研究・公的機関・慈善団体) は無料、企業の利用は有料の商用ライセンス。0.2.0 までは MIT (タグ `v0.2.0`)
- 商品としての管理は EMUYN LLC に委託。商用ライセンスの窓口は emuyn.llc@emuyn.net。著作権者は numero-uno-jpn のまま
- rStats.js と rstats-ui は MIT のまま。依存するもの (MIT・ISC) の表示は `THIRD_PARTY_NOTICES.md` に残す
- β 版。アプリの名前の横と、設定の「このアプリについて」、README に表示する

## 製品方針
- rStats.js の公開 API・locale オブジェクト・`format()` 出力・/plot のデータ関数を直接使う。統計手法、出力の整形、プロット用データの計算を Studio 側で作り直さない
- 結果は表を上に出し、rStats.js の `format()` の出力をそのまま下に折りたたむ。よく使う分析は専用の表 (`<id>/table.js`、仕様書 §34)、専用の表のない分析は `toBlocks()` の部品と結果オブジェクトから自動で作る表 (`src/analyses/auto-tables/`、ユーザーの決定 2026-12-27、仕様書 §75)。表の値も rStats.js の結果オブジェクトから取る。整形済みテキストを解析・再描画しない。値は元の結果オブジェクトから取る。例外: 中央の「Table 1」は表を Studio が組み立てて描く (セルの値・p 値・SMD は rStats.js の関数。ユーザーの決定 2026-12-22、仕様書 §27)
- 関数の入力画面は rStats.js の共通仕様 (rStats-CS) と UI ランタイム (`rstats-ui`、開発中) から生成する方針。Studio 独自に引数定義を書き起こさない (計画書 §2.1)
- 画面に「rStats.js」や関数名を出さない (ユーザーの決定 2026-12-23、仕様書 §36)。出してよいのは、設定の「このアプリについて」とレポートの来歴、レポートに載せる計算のコード (§82) だけ。`tests/ui-wording.test.js` が確かめる
- `toBlocks()` は、専用の表のない分析の穴埋めだけに使う (2026-12-27 の決定。それまでは使わないと決めていた)。値は丸め済みの文字なので、検定と係数の表は結果オブジェクトの数から作る。専用の表の代わりにしない
- データはブラウザ内に留める。テレメトリやサーバーへのアップロードは追加しない
- 依存パッケージはバージョンを完全固定 (`package-lock.json` をコミット)。Jspreadsheet は CE (MIT) のみ使い、Pro の API や機能は使わない
- UI は 8 言語 (en, ja, zh, ko, es, de, fr, pt-BR)。翻訳キーの欠落はテストで検出する
- カタログに載っていることは「検証済みワークフローがある」ことを意味しない。実装状況は正確に表示する

## 技術スタック
Vue 3.5 / Vite 8 / Jspreadsheet CE 5.0.4 / jSuites 5.12.0 / @numero-uno-jpn/rstats 1.52.0 / @numero-uno-jpn/rstats-ui 0.6.1 / Observable Plot 0.6.19 / d3-shape・d3-hierarchy・d3-chord・d3-sankey (円・ツリーマップ・流れの図だけ) / js-yaml 5.6.1 / @svgdotjs/svg.js 3.2.12 (図の編集だけ) / @firebase/app 0.16.8・@firebase/auth 1.13.13 (企業利用のログインだけ。本番ではまだ隠している) / Playwright 1.66。ビルド後に静的ファイルとして Cloudflare Pages で配信する。

## コマンド
- `npm ci` 依存のインストール (lockfile どおり)
- `npm run dev` 開発サーバー http://localhost:8770/ (ポート固定・strictPort)
- `npm test` Node のユニットテスト (`tests/`) と API メタデータの整合チェック
- `npm run build` 本番ビルド (`dist/`)
- `npm run test:e2e` Playwright。`vite preview` (127.0.0.1:4173) を自動起動する。事前に `npm run build` が必要
- `src/data/rstats-api-signatures.generated.js` は predev/pretest/prebuild で自動生成される (git 管理外)。手で編集しない

## コードの構成
- `docs/ARCHITECTURE.md` に全体像。分析は `src/analyses/<id>/` (run.js / format.js / Form.vue) と `registry.js`・`forms.js`、機能の状態と処理は `src/composables/` の機能単位にまとまっている
- 新しい分析の追加は `docs/ADDING_AN_ANALYSIS.md` の手順で行う
- 分割は機能のまとまり (状態とそれを扱う処理を同じ単位に置く) で決める。行数を目標にしない
- 分析設定の ref の名前は Notebook・プロジェクトファイル・e2e が使うキー名。変えない

## 資料
- `docs/JAMOVI_REFERENCE_POLICY.ja.md` jamovi・jmv・JASP の資料の決まり (ソースコードは読まない)
- `DEVELOPMENT_PLAN.md` 開発計画の正本 (目的、優先順位、フェーズ、完成の定義)
- `docs/UI_SPECIFICATION.ja.md` UI の詳細要件 (§25 が共通 3 ペイン)。優先順位は計画書に従う
- `docs/archive/` 2026-12-15 以前の旧計画書 (参照のみ)
- `HANDOFF.md` 引き継ぎメモ / `PROGRESS.md` 作業ログ (時系列で追記)
- `docs/RSTATS_API_INVENTORY.md`、`docs/RSTATS_CAPABILITY_MATRIX.md` rStats.js API の棚卸し

## 作業ルール
- 意味のある作業単位ごとに `PROGRESS.md` へ追記し、必要に応じて `HANDOFF.md` を更新する
- テストや CI が通っていないものを「検証済み」と書かない。手動 QA が残る項目はそう明記する
