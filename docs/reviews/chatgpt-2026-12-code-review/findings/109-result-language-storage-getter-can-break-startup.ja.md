# 109. localStorage の取得自体が例外になる環境で、結果言語 composable の初期化が失敗する

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/composables/useResultLanguage.js`
- **関連ファイル:** `src/App.vue`（利用箇所）
- **該当箇所:** `useResultLanguage(uiLocale, storage = globalThis.localStorage)`
- **重要度:** 中（ストレージ利用が制限されたブラウザー環境でアプリ初期化が停止する可能性）

## 発生条件

ブラウザーが `globalThis.localStorage` のプロパティ取得時に `SecurityError` などを投げる環境でアプリを起動する。例として、opaque origin の iframe やストレージアクセスが制限された環境がある。

## 原因

`useResultLanguage()` は、ストレージの読み書きが失敗しても UI の動作を続けるため、`read()` と `setMode()` の内部で try/catch を使っている。

しかし、関数のデフォルト引数が `storage = globalThis.localStorage` となっているため、関数本体に入る前、引数の既定値を評価する時点で `localStorage` の getter が例外を投げると、内部の try/catch では捕捉できない。

そのため、ストレージが利用できない場合は 'ui' を既定値にするという実装意図に反して、composable 自体が例外終了する。

## 影響

- `useResultLanguage()` を呼ぶアプリ初期化処理が例外で中断する。
- 結果言語の切り替えだけでなく、アプリ全体が起動できなくなる可能性がある。
- ストレージの読み書き失敗を許容する既存の try/catch が、プロパティ取得時の例外には効かない。

## 修正の方向

デフォルト引数で `globalThis.localStorage` に直接アクセスしない。関数本体の try/catch 内でストレージを取得するか、取得失敗時は `null` を使うようにする。

## 根拠の区分

- **ソースを読んで確認:** デフォルト引数の `globalThis.localStorage` は関数本体の try/catch より先に評価される。
- **ソースを読んで確認:** `read()` と `setMode()` はストレージ操作の例外を捕捉するが、デフォルト引数評価の例外は捕捉できない。
- **ソースを読んで確認:** `tests/result-language.test.js` は `getItem()`／`setItem()` が例外を投げるケースをテストしているが、`localStorage` プロパティ取得時の例外はテストしていない。
- **未確認:** localStorage getter が SecurityError を投げるブラウザー環境での実起動。
