# 101. TSCV の Box-Cox モードが同一フォームで設定復元してもリセットされない

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/analyses/tscv/Form.vue`
- **関連ファイル:** `src/App.vue`、`src/composables/useAnalysisPresets.js`、`src/composables/useAnalysisOptions.js`、`src/services/section-options.js`
- **該当箇所:** `Form.vue` のローカル状態 `entering` と `lambdaMode` computed
- **重要度:** 低〜中（設定復元後の表示モードが実際の保存設定と一致しない）

## 発生条件

1. TSCV フォームで Box-Cox モードを `number` にし、数値を入力する（`entering` が `true` になる）。
2. TSCV セクションを離れずに、同じ TSCV セクションのプリセットを読み込む。
3. そのプリセットの `tscvLambda` が未指定または空で、`resetSectionOptions()` により既定値の空文字へ戻る。

## 原因

`lambdaMode` の getter は、`tscvLambda` が空文字でもローカル ref の `entering` が `true` なら `number` を返す。これは数値入力中に値が一時的に空になっても入力欄を閉じないための意図的な動作である。

しかし、`entering` はフォーム内だけのローカル状態であり、プリセット読み込みによる設定復元ではリセットされない。

`useAnalysisPresets.loadPreset()` は `resetSectionOptions()` で TSCV の設定を既定値に戻した後、プリセット値を反映し、`settingsRestored` を更新する。App は分析フォームを `:key="section"` で描画するため、同じ TSCV セクションのプリセットを読み込む場合、フォームコンポーネントは再生成されず、`entering` が残る。TSCV Form は `settingsRestored` を監視していない。

その結果、保存された `tscvLambda` は空文字（変換なし）なのに、UI の `lambdaMode` は `number` のままとなり、空の数値入力欄が表示される。さらに `lambdaProblem` は `lambdaMode !== 'none'` を条件に判定するため、実際には変換が指定されていないのに Box-Cox の正値警告が表示される場合もある。

## 影響

- 同一セクションのプリセット読み込み後、フォーム表示が復元された設定値と一致しない。
- 利用者は数値変換が選択されていると誤認する可能性がある。
- 実行側は空の `tscvLambda` を受け取るため変換なしとして動作する一方、フォーム側では数値モードとして扱われ、警告表示も不整合になる。

## 修正の方向

`settingsRestored` の変更時に `entering` をリセットし、復元された `tscvLambda` の値から `lambdaMode` を再決定する。入力中に空になった場合のモード維持は、ユーザー操作による変更時だけに限定する。

## 根拠の区分

- **ソースを読んで確認:** `useAnalysisOptions.js` の `tscvLambda` 初期値は空文字。
- **ソースを読んで確認:** `resetSectionOptions()` は該当セクションの設定を既定値へ戻す。
- **ソースを読んで確認:** `useAnalysisPresets.loadPreset()` はプリセット適用後に `settingsRestored` を更新する。
- **ソースを読んで確認:** `App.vue` はフォームを `:key="section"` で描画し、同一セクション内のプリセット切り替えではコンポーネントを再生成しない。
- **ソースを読んで確認:** TSCV Form の `lambdaMode` は `entering` を参照するが、`settingsRestored` を監視していない。
- **未確認:** TSCV の同一セクション内プリセット切り替えによる実ブラウザーでの再現。
