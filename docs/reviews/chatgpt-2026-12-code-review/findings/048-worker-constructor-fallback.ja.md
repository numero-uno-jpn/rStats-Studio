# 48. Worker の生成が同期例外になる環境で、フォールバックへ切り替わらない

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/services/read-data.js`、`src/services/pairs-runner.js`
- **該当箇所:** `read-data.js` 13–16行、`pairs-runner.js` 19–22行、58–66行
- **重要度:** 中（特定のブラウザー制約下でファイル読込・データ概要が利用不能）

## 発生条件

ブラウザーに `Worker` API 自体は存在するが、CSP の `worker-src` 制約などにより、対象 Worker の生成時に `new Worker(...)` が同期的に `SecurityError` 等を投げる。

## 原因

両サービスは `typeof Worker === 'undefined'` の場合や、Worker 生成後に `error` イベントが発生した場合のフォールバックを持つ。しかし、Worker コンストラクターの同期例外を捕捉していない。

- `readData()` は大きなファイルを読むとき、Promise executor 内で直接 `new Worker()` を呼ぶ。コンストラクター例外は Promise の reject になり、メインスレッドでの `readDataFile()` に切り替わらない。
- `createPairsRunner()` は `next()` から `start()` を呼ぶが、生成例外を捕捉せず、`inPage` を真にして再試行する処理もない。例外は `runner.want()` を呼んだ Vue watcher 側へ伝播し、セル計算が開始されない。

同じリポジトリの `analysis-runner.js` は `next()` 内で `start()` を try/catch し、`giveUp()` に切り替えており、こちらの二つと挙動が異なる。

## 影響

Worker を許可しない埋め込み環境や厳しい CSP の環境では、大きなファイルのインポートが失敗し、Pairs Grid が計算されない。Worker が使えない場合にページ内で処理するという各サービスの設計意図に反する。

## 修正の方向

Worker の生成と初期 `postMessage()` を try/catch で囲み、失敗時は Worker を破棄してページ内処理へ切り替える。読み込みサービスでは `readDataFile()` にフォールバックし、Pairs Runner では `inPage = true` として `next()` を再実行する。生成後の `postMessage()` 失敗も同じ経路で扱う。

## 根拠の区分

- **ソースを読んで確認:** `read-data.js` と `pairs-runner.js` は Worker の生成例外を捕捉していない。
- **ソースを読んで確認:** 生成後の `error` イベントにはフォールバック処理があるが、コンストラクター例外はそのイベントに到達しない。
- **ソースを読んで確認:** `analysis-runner.js` では Worker 生成を try/catch してページ内処理へ切り替えている。
- **未確認:** Worker を禁止した CSP 環境での実ブラウザーテスト。
