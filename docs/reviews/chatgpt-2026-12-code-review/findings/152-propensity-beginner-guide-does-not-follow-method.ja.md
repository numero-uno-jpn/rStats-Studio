# 152. 傾向スコア解析の方法をマッチングから重み付けへ変えても、初心者向けガイドの先頭が更新されない

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/services/beginner-guides.js`、`src/App.vue`、`src/analyses/propensity/Form.vue`
- **該当箇所:** `GUIDE_SETTINGS`、`DEDICATED_GUIDES.propensity`、`methodSettings()`、`guideConcepts`
- **重要度:** 低（解析設定と異なる方法の説明が、初心者向けガイドで先に表示される）

## 発生条件

傾向スコア解析を開き、方法を「マッチング」から「重み付け」へ変更する（または逆に変更する）。

## 原因

`DEDICATED_GUIDES.propensity` は `settings.psMethod` を読み、重み付けなら `causal.weighting` を先頭に、マッチングなら `causal.matching` を先頭に返す。

一方、`GUIDE_SETTINGS` に `psMethod` が含まれていない。`App.vue` の `methodSettings(GUIDE_SETTINGS)` はこの配列にある設定だけを `analysisOptionState` から読み取って `guideConcepts` へ渡すため、`settings.psMethod` は常に未定義となる。また、computed の依存にも `psMethod` が入らない。

その結果、ガイドの順序は常にマッチングを先頭にしたままで、方法を重み付けへ変えても更新されない。

## 影響

- 重み付けを選んだ利用者にも、マッチングのガイドが最初に表示される。
- ガイドの内容を解析設定に合わせて選び直す必要があり、初心者が現在の設定と異なる手法の説明を先に読む。
- `tests/beginner-guides.test.js` は `GUIDE_SETTINGS` に列挙された設定だけを `CHOICES` と照合しており、`psMethod` 自体が一覧にないため、この依存漏れを検出しない。

## 修正の方向

`GUIDE_SETTINGS` に `psMethod` を追加し、`tests/beginner-guides.test.js` に propensity の `match` / `weight` を切り替えたとき、それぞれ対応するガイドが先頭になるテストを追加する。

## 根拠の区分

- **ソースを読んで確認:** `DEDICATED_GUIDES.propensity` は `psMethod` によってガイドの順序を切り替える。
- **ソースを読んで確認:** `GUIDE_SETTINGS` に `psMethod` がなく、`App.vue` は同配列を使ってガイドに渡す設定と computed 依存を作っている。
- **ソースを読んで確認:** `Form.vue` には `psMethod` の「match」/「weight」選択欄がある。
- **未確認:** ブラウザー上で方法を切り替え、ガイドの順序が変わらないことの手動再現。
