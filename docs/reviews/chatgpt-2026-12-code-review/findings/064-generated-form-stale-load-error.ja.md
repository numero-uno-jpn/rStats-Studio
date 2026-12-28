# 64. GeneratedForm の古いメタデータ読込失敗が、現在のフォームまでエラー表示にする

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/generated/GeneratedForm.vue`
- **該当箇所:** 38–48行
- **重要度:** 中（別の分析・ロケールへ切り替えた後もフォームが隠れる）

## 発生条件

GeneratedForm がメタデータを読み込んでいる途中に、別の生成分析または別ロケールへ切り替える。新しい読込が先に成功し、その後で古い読込が失敗する場合に発生する。

## 原因

watch は成功時には `binding.value === current && locale.value === code` を確認して、現在の binding／locale に対応する結果だけを `loaded` に反映する。

しかし catch 側では同じ確認をせず、どの要求からのエラーでも `loadError` に代入する。古い binding や locale の Promise が遅れて reject すると、現在のフォームの読込が成功済みでも `loadError` が設定される。テンプレートは `loadError` を `definition` より優先して表示するため、現在のフォームがエラーバナーに置き換わる。

## 影響

利用者が別の分析や言語へ切り替えただけで、現在のフォームが無関係な古い読込エラーによって隠れる。現在の metadata は読み込み済みでも、再び切り替えるまでフォームを利用できない。

## 修正の方向

catch 側にも成功側と同じ binding／locale の一致確認を入れ、現在の要求からのエラーだけを `loadError` に反映する。可能なら要求世代番号も使い、同じ binding／locale に対する再試行同士も区別する。

## 根拠の区分

- **ソースを読んで確認:** 成功側は binding と locale を照合するが、catch 側には照合がない。
- **ソースを読んで確認:** テンプレートは `loadError` があれば定義済みフォームより先にエラーを表示する。
- **未確認:** locale／binding の切替と遅延 reject を組み合わせた実ブラウザー操作。
