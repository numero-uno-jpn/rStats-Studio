# 76. AnovaOptions の key が ref を比較しており、none から切り替えた後に選択値が更新されなくなる

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/analyses/group-comparison/AnovaOptions.vue`、`src/analyses/summary-means/Form.vue`、`src/components/fields/use-option.js`
- **該当箇所:** `AnovaOptions.vue` 9–10行・17行、`summary-means/Form.vue` 19行、`use-option.js` 20–23行
- **重要度:** 中（typed means で none を選んだ後、群比較フォームの事後比較法を変更できなくなる）

## 発生条件

3 群以上の typed-means フォーム（`summary-means/Form.vue`）で `anovaPostHoc` を `none` に設定し、その後、ペア比較を行う ANOVA フォームを開く。

## 原因

`AnovaOptions` は `anovaPostHoc === 'none'` のとき、`left` を通じて `ChoiceField` に一時的な `modelValue: 'games-howell'` と更新ハンドラーを渡し、表示値を Games–Howell に補正する。

この状態から利用者が選択すると `anovaPostHoc` が更新され、`left` は空オブジェクトになる。ここで ChoiceField を再生成するための `key` を指定しているが、式は `anovaPostHoc === 'none'` であり、ref 自体と文字列を比較しているため常に false のまま変化しない。

`useOption()` は setup 時に `props.modelValue` の有無から `own` を一度だけ決める。最初に `modelValue` が渡された ChoiceField は `own=false` のまま残るため、`left` が消えた後も analysisContext の `anovaPostHoc` を直接読み書きするモードへ切り替わらない。更新イベントのリスナーも同時に外れるため、次の選択変更が設定へ反映されない。

`summary-means/Form.vue` は実際に `anovaPostHoc` の選択肢として `none` を提供しており、この状態は通常の画面操作で作れる。

## 影響

typed-means で `none` を選んだ後、群比較のペア比較フォームで Games–Howell または Tukey を選ぶと、最初の変更後に ChoiceField の binding mode が切り替わらない。画面上の選択表示と実行時に使われる設定が一致しなくなり、以後の変更も設定へ反映されない可能性がある。

## 修正の方向

key を `String(anovaPostHoc.value === 'none')` とし、`none` から通常値へ切り替わったときに ChoiceField を再生成する。または、`ChoiceField` に一時的な `modelValue` を渡す方式を避け、初期値補正を親側で行って常に同じ binding mode を保つ。

## 根拠の区分

- **ソースを読んで確認:** `summary-means/Form.vue` は 3 群以上で `anovaPostHoc` の選択肢に `none` を含める。
- **ソースを読んで確認:** `left` は `anovaPostHoc.value === 'none'` のときだけ `modelValue` と独自更新ハンドラーを返す。
- **ソースを読んで確認:** key は ref 自体を文字列と比較しており、状態変化に追従しない。
- **ソースを読んで確認:** `useOption()` の `own` は setup 時に一度だけ決まり、後から `modelValue` が外れても再評価されない。
- **未確認:** typed-means で none を選択した後、群比較フォームで選択を変更する実ブラウザー操作。
