# 90. Worker の生成が同期例外になる環境で、各機能の fallback が使われず処理が停止する

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/services/read-data.js`、`src/services/pairs-runner.js`、`src/components/PairsGrid.vue`
- **該当箇所:** `read-data.js` 9–27行、`pairs-runner.js` 28–31行・58–67行、`PairsGrid.vue` 49–51行
- **重要度:** 中（Worker を生成できない環境で大きなファイルの読み込みやペアグリッドの計算が停止する）

## 発生条件

`Worker` 自体は存在するものの、ブラウザーの Content Security Policy などにより Worker の生成が同期的に拒否される。ファイル読み込みでは 200,000 bytes を超えるファイル、ペアグリッドでは最初のセル計算を開始する場面で発生する。

## 原因

### ファイル読み込み

`readData()` は Worker が存在しない場合にはメインスレッドの `here()` を使う。また、Worker が生成された後に `error` イベントが ready 前に届いた場合も `here()` へ fallback する。

しかし `new Worker(...)` は Promise executor 内で try/catch なしに実行される。CSP による `SecurityError` など、Worker コンストラクターが同期例外を投げると、Promise executor の規則で Promise は reject されるが、`here()` への fallback は実行されない。

### ペアグリッド

`createPairsRunner.next()` は最初の job を active に設定した後、`start()` を呼ぶ。`start()` の `new Worker(...)` に同期例外への catch がないため、例外が外へ伝播する。その場合 active は設定済みのまま残り、`inPage` も true にならない。後続の `next()` は active があるため return し、セル計算が再開されない。

この runner には Worker の error イベント後に main-thread へ切り替える経路があるが、コンストラクターの同期例外ではその経路に入らない。

## 影響

Worker を利用できない環境で、メインスレッドでも実行可能なファイル読み込みが失敗する。またペアグリッドでは最初のセル計算が始まらず、各セルが待機状態のまま残る。小さいファイルだけ開ける一方で大きなファイルやペアグリッドが動かないため、原因も分かりにくい。

## 修正の方向

Worker の生成と初回 postMessage を try/catch で囲み、起動に失敗した場合は main-thread fallback に切り替える。pairs-runner では active を解除して `inPage = true` とし、現在の job を再実行する。Worker の error イベントと同期例外を同じ fallback 経路へ統合する。

## 根拠の区分

- **ソースを読んで確認:** read-data.js 9–11行は Worker が存在しない場合だけ main-thread fallback を選び、13行は `new Worker()` を同期 try/catch なしで実行する。22–25行の fallback は error イベント経由だけである。
- **ソースを読んで確認:** pairs-runner.js 58–67行は active を設定してから start() を呼ぶ。28–31行の start() は `new Worker()` の同期例外を捕捉しない。
- **ソースを読んで確認:** pairs-runner.js 39–44行の in-page fallback は worker error イベントから呼ばれる giveUp() だけで、コンストラクター例外時には呼ばれない。
- **ソースを読んで確認:** PairsGrid.vue 49–51行は runner.want() を watcher から呼び出す。
- **未確認:** Worker を拒否する CSP の環境でファイル読み込みとペアグリッドが停止することの実操作確認。
