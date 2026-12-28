# 65. Generated UI メタデータの読込失敗が Promise キャッシュに残り、再試行できない

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/generated/ui-metadata.js`
- **該当箇所:** 15–21行、30–37行、41–48行
- **重要度:** 中（生成分析フォームがページ再読み込みまで利用不能になる）

## 発生条件

GeneratedForm が使うメタデータまたはロケール JSON の動的 import が、チャンク取得失敗などで reject する。その後、同じ分析エリア・ロケールのフォームをもう一度開く。

## 原因

`loadUiManifest()` は `metadataFiles[... ]()` の Promise を `manifests` Map に保存するが、reject 時に Map から削除しない。`loadResource()` もロケール JSON の import Promise を `resources` Map に保存したままにし、`loadUiTranslator()` はそれらをまとめた Promise を `translators` Map に保存する。いずれも失敗時にキャッシュを無効化しない。

そのため、一度 reject した area／locale の Promise は以後も同じ reject を返し、ネットワークが回復しても再読込されない。GeneratedForm はエラー表示を出すが、再試行操作はなく、画面を再読み込みするまで復旧できない。

## 影響

一時的なチャンク取得失敗だけで、対象 area の生成分析フォーム、または特定 locale のフォームがそのセッション中ずっと利用できなくなる。別の locale に切り替えても、manifest の Promise が失敗していれば復旧しない。

## 修正の方向

各 Promise をキャッシュする際、reject 時に該当キーを Map から削除してからエラーを再 throw する。manifest、resource、translator の各段階で同じ方針を適用し、再試行可能にする。UI 側にも再試行操作を用意すると、ページ全体を再読み込みせず復旧できる。

## 根拠の区分

- **ソースを読んで確認:** manifest／resource／translator の Promise を Map に保存する。
- **ソースを読んで確認:** いずれの Promise キャッシュにも reject 時の Map 削除処理がない。
- **ソースを読んで確認:** GeneratedForm はエラー表示のみで、再試行ボタンを持たない。
- **未確認:** 動的 import を一度失敗させた後に同じフォームを再度開く実ブラウザー操作。
