# 54. Worksheet をソート／フィルターした状態で範囲要約が別の行を集計する

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/components/Worksheet.vue`、`src/composables/useColumnSummary.js`、`src/services/worksheet-window.js`
- **該当箇所:** `Worksheet.vue` 559行、`useColumnSummary.js` 46–48行、`worksheet-window.js` 108–115行
- **重要度:** 高（選択範囲と異なるデータの要約を表示する）

## 発生条件

Worksheet の列ヘッダーでソートまたはフィルターを適用し、表示された行の一部を選択して列要約を見る。特に、フィルターで非表示になった行が選択範囲の元データ行インデックスの間に存在する場合や、ソート後に元データ上で離れた行を選択した場合に発生する。

## 原因

`Worksheet.vue` の `onselection` は Jspreadsheet から受け取った `y1/y2` の最小値・最大値をそのまま `startRow/endRow` として通知する。

一方、仮想化・フィルター対応の `worksheet-window.js` は `instance.results` を「表示位置から元データ行インデックスへの対応表」として扱い、`results.indexOf(y)` で表示位置を求めている。つまり、選択イベントの `y` は元データの行インデックスであり、ソート／フィルター後の表示上の連続位置ではない。

しかし `useColumnSummary` は受け取った `startRow/endRow` を `dataset.rows.slice(startRow, endRow + 1)` にそのまま使う。フィルターで隠れた行や、ソート後に選択範囲の間にない行まで集計に含めてしまう。

## 影響

列要約・正規性検定・度数表が、画面上で選択した行ではなく、元データの行インデックス間にある別の行を含む。利用者は選択範囲だけの要約だと理解して結果を誤用するおそれがある。

## 修正の方向

Worksheet から選択範囲の元データ行 ID を明示的に渡す。ソート／フィルター時は `instance.results` を使って表示範囲に含まれる元行インデックスを列挙し、選択された行だけを要約に渡す。Jspreadsheet の選択座標が表示位置なのか元行位置なのかを、フィルター／ソート時の実 API でテストして契約を固定する。

## 根拠の区分

- **ソースを読んで確認:** Worksheet は `y1/y2` を min/max して範囲として送る。
- **ソースを読んで確認:** 仮想化サービスは `instance.results` の値を元データ行インデックスとして扱う。
- **ソースを読んで確認:** 要約側は範囲を元データ配列の単純な slice に変換する。
- **未確認:** Jspreadsheet のソート／フィルター時における `onselection` の座標仕様を実ブラウザーで検証したテスト。
