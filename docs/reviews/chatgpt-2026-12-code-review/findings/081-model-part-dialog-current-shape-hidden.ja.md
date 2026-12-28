# 81. 既存の非標準モデル形状を編集すると、選択中の形状が折りたたまれて見えない

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/components/ModelPartDialog.vue`、`src/components/fields/FormulaField.vue`
- **該当箇所:** `ModelPartDialog.vue` 60–72行、136行以降、`FormulaField.vue` 168行、288行
- **重要度:** 低（既存設定の確認・変更が分かりにくくなる）

## 発生条件

回帰モデルなどの FormulaField で、既存の曲線形状が `square`、`cube`、`log`、`sqrt`、`category` のいずれかに設定された項目の「変更」を開く。

## 原因

ModelPartDialog は `shape` を初期値 `smooth` で作り、その後の `watch(column, ..., { immediate: true })` で `props.current` から既存の形状を読み込む。一方、折りたたみ状態の `others` はその watcher より後に、初期値の `shape.value` を使って一度だけ初期化される。

そのため、既存形状が非標準形状であっても、`others` は初期値 `false` のままになる。テンプレートの `details` は `others` を `open` に使っているため、現在選択されている形状のラジオボタンが折りたたまれた領域に隠れる。

FormulaField.vue は変更対象の `current: { name }` を ModelPartDialog に渡しており、既存形状を編集する経路がある。

## 影響

利用者は現在のモデル形状がどれなのか、ダイアログを開いただけでは確認できない。変更せずに確定すれば既存形状は維持されるが、別の形状へ変更するには、まず「その他」の領域を自分で展開する必要がある。設定を誤認しやすく、既存モデルの編集操作が不明瞭になる。

## 修正の方向

既存形状を読み込んだ後に `others` を同期し、選択中の形状が `line`／`smooth` 以外なら詳細領域を開く。あるいは `others` を `shape` から導く computed にして、形状変更時も表示状態が整合するようにする。

## 根拠の区分

- **ソースを読んで確認:** ModelPartDialog.vue 60–61行で `shape` を `smooth` として作成後、watcher が既存形状を復元する。
- **ソースを読んで確認:** 同ファイル72行で `others` は watcher の実行後に一度だけ `shape.value` から初期化されるが、この時点で `shape` は既に初期値以外に変更済みの場合があるかどうかは Vue の setup 実行順に依存する。実際には watcher の immediate callback は同期実行されるため、既存形状が反映された後に `others` が初期化され、非標準形状なら true となる可能性がある。
- **要再検証:** Vue の immediate watcher の実行タイミングと `others` 初期化の順序を、実行環境で確認する必要がある。
