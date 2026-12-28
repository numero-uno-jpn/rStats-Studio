# 52. localStorage にアクセスできない環境で App の初期化が例外終了する

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/composables/useResultLanguage.js`、`src/App.vue`
- **該当箇所:** `useResultLanguage.js` 13行、`App.vue` 113行
- **重要度:** 中（特定の埋め込み・プライバシー環境で起動不能）

## 発生条件

localStorage が利用できないブラウザー環境で Studio を起動する。例として、opaque origin の iframe、ストレージアクセスを制限するブラウザー設定など、`window.localStorage` の getter 自体が `SecurityError` を投げる環境。

## 原因

`useResultLanguage()` の引数既定値が `globalThis.localStorage` になっている。JavaScript は関数本体へ入る前に既定値を評価するため、localStorage の getter が例外を投げると、後続の `read()` にある try/catch まで到達しない。

App.vue はストレージ引数を渡さず `useResultLanguage(locale)` を呼び出しているため、この例外が App の setup 中に発生する。

同じアプリの `useTheme()` は localStorage の取得と読み込みを try/catch の中で行っており、ストレージが使えなくても既定テーマで起動できる。

## 影響

localStorage を利用できない環境では、結果言語の設定を既定値に戻すのではなく、App 自体の初期化が失敗する。結果として Studio を起動できない。

## 修正の方向

既定引数で `globalThis.localStorage` を直接評価しない。ストレージを省略可能な引数として受け、関数本体の try/catch 内で取得する。取得に失敗した場合は読み込みを `ui`、保存を no-op として扱う。

## 根拠の区分

- **ソースを読んで確認:** `useResultLanguage()` の既定引数は localStorage getter を関数本体の try/catch より前に評価する。
- **ソースを読んで確認:** App.vue はストレージ引数を渡さずにこのComposableを呼び出す。
- **未確認:** localStorage getter が SecurityError を投げる実ブラウザー環境での起動テスト。
