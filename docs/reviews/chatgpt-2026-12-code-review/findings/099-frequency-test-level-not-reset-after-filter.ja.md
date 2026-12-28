# 99. 行フィルターで選択済みカテゴリが消えても、度数検定の対象水準がリセットされない

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/analyses/frequencies/Form.vue`
- **関連ファイル:** `src/analyses/frequencies/run.js`、`src/services/frequencies.js`、`src/services/used-rows.js`
- **該当箇所:** `Form.vue` の `watch(frequencyVariable, ...)` と `watch([levels, settingsRestored], ...)`
- **重要度:** 中（フィルター変更後に度数検定を実行すると、存在しない水準を参照して分析が失敗する）

## 発生条件

1. `frequencyVariable` に、明示的な `variable.levels` を持たない名義カテゴリ列を選ぶ。
2. `frequencyTestLevel` で、例えば `A` を検定対象に選ぶ。
3. 行フィルターを変更し、分析対象の行から `A` がすべて除外される（`B` だけが残る）。
4. 度数検定を有効にしたまま分析を実行する。

## 原因

`levels` computed は `usedRows(dataset.value)` から現在の分析対象に存在する水準を作るため、行フィルターの変更に応じて更新される。

しかし、`frequencyTestLevel` をリセットする watcher は `frequencyVariable` だけを監視している。行フィルターの変更では列 ID は変わらないため、この watcher は実行されない。

もう一つの watcher は `levels` の変更を監視しているが、リセットするのは `frequencyShares` だけであり、`frequencyTestLevel` は更新しない。そのため、選択肢から消えた古い水準が検定対象として残る。

実行側の `run.js` は `buildFrequencyTable()` の結果から `String(item.level) === level` で対象行を探し、見つからなければ `frequencyTestMissing` を投げる。`variable.levels` が未定義の名義列では、`buildFrequencyTable()` は観測されなくなった水準をゼロ度数の行として追加しないため、このエラーになる。

## 影響

フィルター変更前には有効だった度数検定の対象水準が、フィルター変更後には分析対象に存在しなくなっているにもかかわらず、設定値だけが残る。利用者はフォーム上で対象水準を選び直すまで分析を実行できない。選択値が選択肢にない状態で保持されるため、原因も分かりにくい。

## 修正の方向

`frequencyTestLevel` を `levels` の変更にも連動させ、現在の水準に含まれない場合は空に戻す。列変更時と行フィルター変更時の両方で、同じ有効水準チェックを適用する。

## 根拠の区分

- **ソースを読んで確認:** `levels` は `usedRows(dataset.value)` を参照するため、行フィルターの変更で更新される。
- **ソースを読んで確認:** `frequencyTestLevel` のリセット watcher は `frequencyVariable` のみを監視し、`levels` 変更時の watcher は `frequencyShares` だけをリセットする。
- **ソースを読んで確認:** `run.js` は対象水準が度数表に存在しない場合、`frequencyTestMissing` を投げる。
- **ソースを読んで確認:** `buildFrequencyTable()` は `levelOrder` が渡された場合のみ未観測水準をゼロ度数で追加する。通常の名義列で `variable.levels` が未定義なら、フィルターで消えた水準は結果に残らない。
- **未確認:** 上記の2水準データと行フィルターを使った実ブラウザーでの再現。
