# 86. JoinSettings のシート切替で非同期読み込みが競合し、古いシートが後から上書きする

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/components/transforms/JoinSettings.vue`、`src/composables/useDataImport.js`、`src/App.vue`
- **該当箇所:** 16–29行、48–49行
- **重要度:** 中（選択したシートと、結合に使われる実際のデータが一致しなくなる）

## 発生条件

結合対象の Excel ファイルに複数シートがあり、シート A の読み込み中にシート B を選択する。ファイルが大きいなど、最初の読み込みが完了する前にもう一度シート選択を操作できる場合に発生する。

## 原因

`open()` は `readData(file, options, ...)` を await して結果を `params.other` に設定するが、要求ごとの世代番号やキャンセル処理がない。シート選択の select は `busy` 中も disabled になっていないため、読み込み中に次の `open()` を開始できる。

その結果、先に開始したシート A の読み込みが後から完了すると、後に選択したシート B の結果を上書きする可能性がある。また各要求の finally が共通の `busy` を false にするため、先行要求が終わった時点で、後続要求がまだ動いていても読み込み中表示が消える。

### メインのデータインポート

`changeImportSheet()` はシート選択値を `importOptionsJson` に反映した後、`applyImportSettings()` を呼ぶ。しかし `applyImportSettings()` は `importSettingsBusy` が true の場合に何もせず return する。App.vue のシート選択 select は busy 中も disabled になっていない。

そのためシート A の再読込中に B を選ぶと、B の選択値だけが `importOptionsJson` に一時的に書かれ、再読込自体は開始されない。A の読み込みが完了すると、`applyImportSettings()` が A の options で `importOptionsJson` を再設定するため、B の選択が失われる。

## 影響

利用者が B を選択したのに、結合対象データやインポート結果が A のままになることがある。画面の選択値と実際のデータが一致しなくなり、誤ったシートを結合・インポートするおそれがある。

## 修正の方向

各読み込み要求に連番を付け、完了時に最新要求だけがデータ・選択状態・エラー状態を更新するようにする。busy 状態も最新要求の完了時だけ解除する。簡易的には、読み込み中はシート選択も disabled にする方法があるが、要求の世代管理を併用すれば連続操作にも安全に対応できる。メインのインポートでは、busy 中の変更を受け付けないなら select 自体を disabled にする。

## 根拠の区分

- **ソースを読んで確認:** JoinSettings.vue 16–29行の `open()` は非同期読み込み結果を要求の順序確認なしに `params.other` へ反映し、各要求の finally で共通の `busy` を解除する。
- **ソースを読んで確認:** 同ファイル48–49行のシート選択 select は `:disabled="busy"` を指定せず、読み込み中も次の要求を開始できる。
- **ソースを読んで確認:** useDataImport.js 114–120行は busy 中に applyImportSettings() を return し、読み込み完了時にその要求時点の options で importOptionsJson を更新する。
- **ソースを読んで確認:** useDataImport.js 132–140行は changeImportSheet() が busy 状態を確認せず importOptionsJson を変更してから applyImportSettings() を呼ぶ。
- **ソースを読んで確認:** App.vue 1230行のインポート用シート選択 select は importSettingsBusy 中も disabled にならない。
- **未確認:** 大きな複数シート Excel ファイルでシート選択を連続変更し、古い結果が後から上書きすることの実操作確認。
