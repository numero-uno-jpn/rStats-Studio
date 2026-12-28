# 54. Worksheet のフィルター中に範囲要約が非表示行まで集計する

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/components/Worksheet.vue`、`src/composables/useColumnSummary.js`、`src/services/worksheet-window.js`
- **該当箇所:** `Worksheet.vue` 559行、`useColumnSummary.js` 46–48行、`worksheet-window.js` 108–115行
- **重要度:** 高（選択範囲と異なるデータの要約を表示する）

## 発生条件

Worksheet の列ヘッダーでフィルターを適用し、非表示行が間に挟まる範囲を選択して列要約を見る。

## 原因

`Worksheet.vue` の `onselection` は Jspreadsheet から受け取った `y1/y2` の最小値・最大値をそのまま `startRow/endRow` として通知する。

一方、仮想化・フィルター対応の `worksheet-window.js` は `instance.results` を「表示位置から元データ行インデックスへの対応表」として扱い、`results.indexOf(y)` で表示位置を求めている。つまり、選択イベントの `y` は元データの行インデックスであり、フィルター後の表示上の連続位置ではない。

しかし `useColumnSummary` は受け取った `startRow/endRow` を `dataset.rows.slice(startRow, endRow + 1)` にそのまま使う。選択範囲の間にあるフィルター非表示行まで集計に含めてしまう。

## 影響

列要約・正規性検定・度数表が、画面上で選択した表示行だけでなく、元データ上のインデックス範囲に含まれる非表示行も集計する。利用者は選択範囲だけの要約だと理解して結果を誤用するおそれがある。

## 修正の方向

Worksheet から選択範囲の元データ行 ID を明示的に渡す。フィルター中は `instance.results` を使って表示範囲に含まれる元行インデックスを列挙し、選択された表示行だけを要約に渡す。Jspreadsheet の選択座標が元行位置であることをフィルター適用時のテストで固定する。

## 根拠の区分

- **ソースを読んで確認:** Worksheet は `y1/y2` を min/max して範囲として送る。
- **ソースを読んで確認:** 仮想化サービスは `instance.results` の値を元データ行インデックスとして扱う。
- **ソースを読んで確認:** 行削除処理は範囲内の行を `isShown()` で選別し、フィルター非表示行を除外しているが、要約処理は同様の選別を行わない。
- **テストコードで確認:** `e2e/worksheet-sync.spec.js` 82–93行は、フィルター後に元データ行 0 と 2 を選択し、間の非表示行 1 は削除対象から除外するケースを検証している。この座標契約に対し、要約側は単純な slice で行 1 も含める。
- **未確認:** フィルター中の範囲要約を実ブラウザーで検証したテスト。
