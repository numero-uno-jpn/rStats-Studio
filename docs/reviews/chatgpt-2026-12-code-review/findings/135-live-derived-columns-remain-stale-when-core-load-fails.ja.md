# 135. 派生列の再計算エンジン読み込みに失敗すると、古い値を live のまま残し、利用者へ通知しない

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/composables/useDatasetEditing.js`
- **関連ファイル:** `src/services/transforms/derived-columns.js`
- **該当箇所:** `followSources()` と `hasLiveColumns` watcher
- **重要度:** 高（元データ変更後も派生列が古い値のまま分析に使われる可能性）

## 発生条件

- データセットに live な派生列が存在する。
- rStats.js または時系列モジュールの読み込みに失敗し、`loadCore()` が reject する。
- その状態で派生列の元となる列を編集する。

## 原因

`commitDatasetChange()` は最初に `followSources()` を呼ぶ。`followSources()` は live な派生列があるのに `loadedCore()` が null の場合、`loadCore()` を開始し、読み込み成功後に `commitDatasetChange(dataset.value, { recordHistory: false })` を呼んで再計算する設計になっている。

しかし、`loadCore()` が reject した場合の処理は `waiting = false` に戻すだけで、通知も派生列の固定化も再計算も行わない。その間、元データの変更はそのまま `commitDatasetChange()` に進み、派生列の `derivedFrom.live` は true のまま、古い値が残る。

また、`hasLiveColumns` watcher も `loadCore().catch(() => {})` として失敗を完全に無視する。したがって、エンジンの読み込みに失敗しても画面上は live 派生列が有効なままで、利用者には再計算できなかったことが伝わらない。

## 影響

- 元データを変更しても、派生列の値だけが以前の状態のまま残る。
- 派生列は live と表示・管理されるため、利用者は最新の元データから再計算された値だと誤認する。
- その派生列を使う分析や図が、更新前の値で実行される可能性がある。
- 後で別の編集が行われてエンジン読み込みが成功するまで、古い値が残り続ける。

## 修正の方向

読み込み失敗時は、live 派生列を安全に固定して古い値が今後も変わらないことを明示するか、元データの変更を保留してエラーを通知する。少なくとも、再計算に失敗した live 派生列を live のまま無警告で残さない。

## 根拠の区分

- **ソースを読んで確認:** `followSources()` はエンジン未ロード時に元データ変更をそのまま返し、`loadCore()` 成功後に再コミットする。
- **ソースを読んで確認:** `loadCore()` の reject 時は `waiting = false` に戻すだけである。
- **ソースを読んで確認:** `hasLiveColumns` watcher は読み込み失敗を `catch(() => {})` で無視する。
- **ソースを読んで確認:** 読み込み失敗時に `fixedVariable()` や通知処理は呼ばれない。
- **未確認:** 計算エンジンの import を失敗させた状態で元データを編集し、派生列の古い値が残る実ブラウザー再現。
