# 145. Test Wizard の生存時間解析が Infinity の時間値を受け入れ、描画用時刻を NaN にする

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/services/test-wizard/survival.js`
- **関連ファイル:** `src/analyses/survival/run.js`
- **関連ファイル:** `src/services/data-definitions.js`、`src/services/transforms/derived-columns.js`
- **該当箇所:** `survivalFlow.steps()` の時間値検証、`drawnTimes()`
- **重要度:** 中（生存曲線のプレビューが描画できず、解析可能と案内した後に実行エラーとなる可能性）

## 発生条件

- 時間列に `Infinity` または `-Infinity` 以外の正の非有限値が含まれる。
- 時間列の異なる値が200を超え、競合リスクの累積発生率プレビューで `drawnTimes()` が呼ばれる。

非有限値は、派生列の計算結果などでデータセットに残る可能性がある。

## 原因

`survivalFlow.steps()` は時間列の値を数値化し、`value >= 0` で負値だけを拒否する。Infinity は0以上なので、この検証を通過する。`isBlank()` も Infinity を欠損として扱わない。

競合リスクの曲線を描く `drawnTimes()` は、異なる時刻が200を超える場合に `width = max(times) / DRAWN` を計算する。最大値が Infinity なら width も Infinity となり、有限の時刻でも `Math.ceil(time / Infinity) * Infinity` は NaN になる。結果として、描画用時刻配列が NaN を含む状態で `rs.tests.cuminc()` に渡される。

`curveOf()` は計算エラーを catch して null を返すため、Wizard は曲線を表示できないまま先へ進み、利用者に時間列の非有限値が原因であることを示さない。

## 影響

- Wizard のプレビュー計算には Infinity の行が含まれる一方、実際の `survival/run.js` は `Number.isFinite()` でその行を除外するため、プレビューの人数・イベント数と実行時の対象データが一致しない。
- 累積発生率のプレビューでは `drawnTimes()` が NaN を作り、曲線が表示されない場合がある。
- 利用者は Wizard のプレビューに含まれた行が実際の解析では除外されることを知らないまま実行する可能性がある。

## 修正の方向

時間列の値について `Number.isFinite()` と非負条件を併せて検証し、Infinity を含む場合は専用の stop カードで除外・修正方法を案内する。`drawnTimes()` 自体にも有限値の前提を明示し、無効な入力を NaN に変換して下流へ渡さない。

## 根拠の区分

- **ソースを読んで確認:** `survivalFlow.steps()` は時間値が0以上かだけを確認し、有限性を検証しない。
- **ソースを読んで確認:** `isBlank()` は NaN を欠損とするが Infinity は欠損としない。
- **ソースを読んで確認:** `drawnTimes()` は最大値を200で割って幅を作り、各時刻をその幅へ丸める。
- **ソースを読んで確認:** `curveOf()` は累積発生率計算の例外を catch して null を返す。
- **ソースを読んで確認:** `survival/run.js` は実行時に `Number.isFinite(Number(timeValue))` を条件に含め、Infinity の行を除外する。
- **ソースを読んで確認:** `derived-columns.js` は計算結果の値を有限性チェックなしで行へ格納する。
- **未確認:** Infinity を含む時間列で200を超える異なる時刻を用意し、プレビューが空になる実ブラウザー再現。
