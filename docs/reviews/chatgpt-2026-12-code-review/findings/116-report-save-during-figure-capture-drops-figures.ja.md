# 116. 図のキャプチャ中でもレポートを保存でき、保存済みレポートから図が欠落する

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/components/ReportBuilder.vue`
- **関連ファイル:** `src/components/ReportFigureCapture.vue`
- **該当箇所:** `addFigures()`、`saveReport()`、テンプレートの保存ボタン
- **重要度:** 中（図を含むレポートを保存したつもりでも、保存済みデータには図が含まれない）

## 発生条件

1. Notebook に図を含む解析ブロックがある状態でレポート作成画面を開く。
2. `startDraft()` が呼ばれ、図のキャプチャが非同期で開始される。
3. `capturingFigures.value` が true の間に「レポートを保存」を押す。
4. キャプチャが完了する。

同じ問題は、図のキャプチャを伴う「章を追加」や「スナップショットを更新」の直後にも起こる。

## 原因

`startDraft()` は `createDraft()` の後、`addFigures(props.blocks)` を await せずに呼ぶ。`addFigures()` は `captureFigures(records)` の完了後に、現在の `draft.value.sections` へ図を設定する。

一方、`saveReport()` はキャプチャ状態を確認せず、`clone(draft.value)` でレポートを複製してから `emit('save', next)` する。テンプレートの保存ボタンにも `capturingFigures` による disabled 制御がない。

したがって、キャプチャ中に保存すると、その時点ではまだ `draft.value.sections[].snapshot.figures` が空の状態で複製・保存される。後からキャプチャが完了しても更新されるのは画面上の `draft.value` であり、既に親へ渡した複製済みの保存データではない。

## 影響

- レポート作成画面では図が追加されたように見えても、保存済みレポートには図が含まれない。
- 保存後にレポートを開き直す、または保存済みレポートをダウンロードすると、図が欠落する。
- 利用者は保存完了通知を受けても、図が保存されたかどうかを判別しにくい。

## 修正の方向

キャプチャ中は保存ボタンを無効化するか、`saveReport()` 内で進行中のキャプチャ Promise を待ってから複製・保存する。複数のキャプチャがある場合はすべて完了したことを確認する。

## 根拠の区分

- **ソースを読んで確認:** `startDraft()` は `addFigures()` を await しない。
- **ソースを読んで確認:** `addFigures()` は `captureFigures()` の完了後に現在の `draft.value` を更新する。
- **ソースを読んで確認:** `saveReport()` は `clone(draft.value)` を保存用データにし、キャプチャの完了を待たない。
- **ソースを読んで確認:** 保存ボタンは `draft` の有無だけで disabled を決め、`capturingFigures` を参照しない。
- **未確認:** 実ブラウザーでキャプチャ完了前に保存し、保存済みレポートを再度開く再現。
