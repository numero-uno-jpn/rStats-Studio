# 158. 多変量解析で選択済みの列を ID 尺度へ変更しても、実行時に候補外として拒否されない

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/analyses/multivariate/Form.vue`、`src/components/ColumnListPicker.vue`、`src/components/fields/ColumnField.vue`、`src/components/AnalysisVariablePicker.vue`、`src/services/multivariate-analysis.js`
- **該当箇所:** `groupings` computed、`keeps-other`、`selectedVariables()`、LDA 分岐の変数検証
- **重要度:** 中（識別子列を群ラベルや数値予測変数として扱い、誤った解析を実行する）

## 発生条件

多変量解析で選択済みの列について、データ定義画面で測定尺度を `id` に変更し、そのまま解析を実行する。対象には、LDA の群変数・予測変数、MANOVA の応答変数・説明変数、および MDS／PCA／階層的クラスタリング／k-means の数値変数が含まれる。

## 原因

フォーム側の候補条件は ID 尺度の列を除外する。例えば、LDA の群変数候補 `groupings` は `role === 'id'` を除外し、複数列選択の `columnCandidates()` も ID 尺度を候補外にする。

しかし、`ColumnListPicker` は「以前選択したが現在は候補外」の列を、利用者に知らせるため選択値として保持する。`ColumnField` も `keeps-other` を使って同様に保持する。

実行側はこの状態を拒否していない。

- LDA の群変数は型だけを確認し、`grouping.role === 'id'` を拒否しない。
- LDA の予測変数は ID から変数を引き直すだけで、役割を再検証しない。
- MANOVA の応答変数・説明変数も ID から変数を引き直すだけで、役割を再検証しない。
- MDS／PCA／階層的クラスタリング／k-means の `selectedVariables()` は ID から変数を引き直すだけであり、各分岐の数値型チェックも ID 尺度を拒否しない。

したがって、候補から外れた列がフォームに残るだけでなく、そのまま実行に使われる。

## 影響

- ID 列が LDA の群変数として扱われ、行ごとに異なるクラスを作るなど、意味のない分類分析や実行エラーにつながる。
- ID 尺度へ変更した数値列が MDS／PCA／クラスタリングの測定変数として使われ、識別子の大小や間隔を実数の距離として扱う誤った解析になる。
- ID 尺度へ変更した列が MANOVA の応答変数・説明変数として残り、ID を分析対象の変数として扱う。
- フォームで「候補外」と示される状態と、実際の実行条件が一致しない。

## 修正の方向

多変量解析の実行直前に、選択された各変数が現在の役割・型で当該フィールドの候補条件を満たすか検証する。ID 尺度へ変更された列は実行を拒否し、該当フィールドで再選択を促す。

LDA／MANOVA の各変数と、PCA など数値列を選ぶ解析で、選択後に列を ID 尺度へ変更した場合に実行できないテストを追加する。

## 根拠の区分

- **ソースを読んで確認:** `Form.vue` の LDA 群変数候補は ID 尺度を除外する。
- **ソースを読んで確認:** `ColumnListPicker.vue` は候補外になった選択済み列を保持し、未適合であることを表示する。
- **ソースを読んで確認:** `ColumnField.vue` は `keeps-other` を使い、候補外になった選択値を保持する。
- **ソースを読んで確認:** `multivariate-analysis.js` の LDA／MANOVA 分岐と `selectedVariables()` は、変数 ID から変数を引き直すが、ID 尺度を拒否しない。
- **未確認:** ブラウザー上で列を ID 尺度へ変更して各解析を実行した際の手動再現。
