# 図の共通部品 (Observable Plot のラッパー) の実装計画

2026-12-16 作成。

**進み具合 (2026-12-17)**: §5 の 1〜5 はすべて済み。レポートの図は、Notebook のカードをレポートに加える (または更新する) ときに、画面と同じ結果の部品で標準の色で描き、SVG を節に保存する (`components/ReportFigureCapture.vue`)。1 枚 1MB を超える図は入れず、その数を節に書く。図を保存する前に作ったレポートは、今までの簡単な図のまま。`SpectrumResults.vue` は Observable Plot ではなく手書きの SVG なので、この載せ替えの対象外 (固定色が残る)。

## 1. 目的

今の図は Observable Plot 0.6.19 で描いているが、共通の部品がない。結果の部品 17 個とグラフビルダーで `Plot.plot(...)` を 26 か所から直接呼び、描画・描き直し・大きさの追従を部品ごとに書いている。そのため、機能がそろっていない。

- SVG / PNG の保存は、グラフビルダーにしかない
- 固定の色 (`#111827`、`#2563eb` など) を使う部品があり、ダーク・高コントラストのテーマに追従しない
- 大きさの変化はウィンドウの `resize` でしか拾わず、ペインの幅を変えても描き直されない
- レポートの図は、`services/report-export.js` が独自の簡単な SVG を描いている。画面の図と見た目が違う

**図の共通部品 `PlotChart`** を作り、すべての図をそれに載せ替えて、次の 7 つの機能を全部の図でそろえる。

## 2. 入れる機能

1. **描画と描き直し**: `ResizeObserver` で描画先の幅の変化を拾い、間引いて描き直す。ペインの幅を変えたときも追従する。データ・言語・テーマが変わったら描き直す。描画の失敗は図の場所に文で示す (今の `data-render-error` と同じ)
2. **テーマの色**: 文字・軸・格子・背景・系列の色を、テーマの変数 (`src/styles/theme.css` の `--theme-*`、`--theme-chart-*`) から取る。部品からは固定の色を渡さない。4 テーマ (標準、シック、高コントラスト、ダーク) で見えることを確かめる
3. **書き出し**: SVG で保存、PNG で保存、クリップボードにコピー (PNG。使えないブラウザではボタンを出さない)。今のグラフビルダーの処理 (`ChartBuilder.vue` の書き出し、`services/chart-export.js` の大きさの上限) を共通の部品へ移す。保存する図は、画面のテーマにかかわらず白い背景の標準の色で描く (印刷や論文に使うため)
4. **拡大表示**: 図を大きなダイアログで開く。ダイアログの幅で描き直す。Esc で閉じる
5. **ツールチップ**: Plot の `tip` と `pointer` を使い、点・棒・線に重ねるかフォーカスすると値が出る。数値の表示は今の `formatNumber` (言語に合わせた形) を使う
6. **アクセシビリティ**: 図に `role="img"` と説明 (`aria-label`、図の題名と短い要約)。「データを表で見る」で、図の元の値を表で開ける (スクリーンリーダーと、値を確かめたい人のため)
7. **レポート**: レポート作成に、画面と同じ図を入れる (§4.3)

操作のボタンは図の右上の「…」メニューに 1 つにまとめる (保存、コピー、拡大、表で見る)。vega-embed の actions メニューを設計の参考にする。

## 3. 守ること

- **図のデータは計算し直さない**。図に使う値は、今までどおり rStats.js の `/plot` の関数か結果オブジェクトから取る。共通の部品は見た目と操作だけを受け持つ
- **依存パッケージを増やさない**。Observable Plot と、今ある `@floating-ui/dom` だけで作る
- **参考にしたコード**: memotux/vue-plot (MIT)、vega-embed (BSD-3-Clause)、Plotly.js の modebar (MIT)、saveSvgAsPng (MIT、アーカイブ済み) は設計の参考にとどめる。コードを写した場合は、写した箇所と著作権表示を `THIRD_PARTY_NOTICES.md` に記録する
- **8 言語**: メニューと説明の文言は `src/i18n/app-copy.js` の形で 8 言語そろえる
- **今の E2E を壊さない**: 図の場所に付いている印 (`data-rendered` など) は、E2E が使っているので残すか、E2E を合わせて直す

## 4. 作り

### 4.1 部品

- `src/components/PlotChart.vue`: 図 1 つ。props は次のとおり
  - `spec`: 図の設定を返す関数 `(Plot, { width, colors, formatNumber, t }) => Plot の options`
  - `title`
  - `summary`
  - `table`: 表で見るときの行と列
  - `height`
- `src/charts/`: 図の設定の関数を、図の種類ごとに置く (例: `charts/bland-altman.js`)
  - 部品の中の `Plot.plot({...})` をここへ移し、データ → 設定の純粋な関数にする
  - 画面・書き出し・レポートが同じ関数を使う
- `src/services/chart-export.js`: SVG の書き出し、PNG への変換、クリップボード。グラフビルダーの処理をここへ移す

### 4.2 色

- `src/charts/theme-colors.js`: そのときのテーマの色を CSS 変数から読み、Plot に渡す形にする (文字、軸、格子、背景、系列のパレット)
- 系列の色は `--theme-chart-categorical` などのテーマの変数から取る。足りなければ `theme.css` に変数を足す。足した色はコントラストの単体テスト (`tests/theme-contrast.test.js`) に加える

### 4.3 レポート

- 今の `report-export.js` の独自の SVG の描画をやめ、§4.1 の図の設定の関数で SVG を作ってレポートに埋め込む
- Notebook のカードには結果オブジェクトが残っているので、レポートを作るときに図の設定の関数へ渡して描く
- レポートの図は白い背景の標準の色にする (§2 の 3 と同じ)

## 5. 載せ替えの順序

1. 共通の部品、色、書き出し (`PlotChart`、`charts/theme-colors.js`、`services/chart-export.js`)
2. 見本として 2 つを載せ替える: Bland–Altman (`BlandAltmanResults.vue`、単純) と生存時間 (`SurvivalPlot.vue`、系列と区間がある)。ここで形を確かめる
3. 残りの結果の部品 (15 個) を載せ替える
   - `AnalysisDiagnostics`、`CorrespondenceAnalysisResults`、`CoxphForestPlot`、`CoxphZphDiagnostics`、`EmmResults`、`GlmResults`、`LabbePlotResults`、`LdaResults`、`LinearRegressionResults`、`MdsResults`、`MetaAnalysisResults`、`MultivariateResults`、`NetworkMetaResults`、`OrdinalRegressionResults`、`QualityControlResults`
4. グラフビルダー (`ChartBuilder.vue`) を載せ替え、書き出しを共通の部品に任せる
5. レポートの図 (§4.3)

## 6. テスト

- 単体
  - 図の設定の関数が、与えたデータから期待どおりの Plot の options を作る (色はテーマの値、固定の色を含まない)
  - PNG の大きさの上限 (今のテストを移す)
- E2E
  - 代表の図で、描画、ペインの幅を変えたときの描き直し、テーマを変えたときの描き直し、「…」メニュー (SVG / PNG の保存、拡大、表で見る)、キーボードでの操作
  - レポートに図が入ること
- 4 テーマで、載せ替えた図を撮影して確かめる (色が見えるか)
- `npm test`、`npm run build`、`npm run test:e2e` を通す
