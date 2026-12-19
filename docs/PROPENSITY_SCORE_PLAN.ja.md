# 傾向スコア解析 (PSM・IPTW) の実装計画

2026-12-16 作成。未着手。もとにした文書は、ユーザーから受け取った「rStats.js showcase：PSM・IPTW実装計画書」。

## 1. 目的

傾向スコア解析を 1 つの分析領域として実装し、観察研究での交絡の調整からアウトカムの解析までを、Studio の画面だけで続けて行えるようにする。PSM (傾向スコアマッチング) と IPTW (逆確率重み付け) は、傾向スコアの推定とバランスの評価を共通で使う。

**完了の目標**: データの読み込み → PSM / IPTW → バランスの診断 → アウトカムの解析 → 結果の保存を、GUI だけで行えること。共通の土台と PSM を先に作り、その設計を IPTW に広げる。

## 2. 要点: データに計算結果を書き戻す機能が土台になる

PSM と IPTW は、それ自体が最終結果ではなく、**後の解析で使う値を行ごとに作る**手順である。

- PSM: 傾向スコア、マッチしたかどうか、マッチングの組 (組の番号)、マッチングの重み
- IPTW: 傾向スコア、重み (安定化・トリミングの後)

アウトカムの解析 (条件付きロジスティック回帰、重み付き Cox 回帰など) は、この値を入力に使う。今の Studio では、分析の結果は Notebook のカードに残るだけで、データの列にはならない。そこで、**分析の結果を新しい列としてデータに加える仕組み** (「結果の列」) を先に作る。この仕組みはクラスタ分析、PCA、外れ値の検出などでも使うので、傾向スコア専用にせず共通に作る。計画は `docs/RESULT_COLUMNS_PLAN.ja.md`。

## 3. rStats.js で使える関数 (1.44.7 で確認)

Studio が今固定している rStats.js 1.44.7 の `/causal`、`/models`、`/tests` で確かめた。実装を始めるときに、その時点の公開版で見直す。

| 用途 | 関数 | R の対応 |
|---|---|---|
| 傾向スコアと重み | `weightit` (method: glm / cbps / ipt / ebal、estimand: ATE / ATT / ATC / ATO、stabilize) | WeightIt |
| 重みのトリミング・要約 | `trimWeights`、`weightSummary` (ESS を含む) | WeightIt |
| マッチング | `match` (1:M、caliper、ATT / ATE / ATC、復元なし、同点は乱数) | Matching::Match |
| マッチングの重み | `matchWeights` | — |
| バランス | `balTab` (調整前後の SMD・分散比。match / weightit の結果を渡せる)、`tableOneSmd` | cobalt、tableone |
| PSM のアウトカム | `mantelhaenTest` (層 = 組)、`clogit` (strata = 組)、`coxph` (cluster = 組、robust) | stats、survival |
| IPTW のアウトカム | `glm` (weights) + `vcovHC` / `vcovCL`、`svyglm`、`coxph` (weights、robust) | stats、sandwich、survey、survival |

足りない (rStats.js への依頼の候補):

- **図のデータ**: Love plot と、傾向スコアの分布 (overlap) の図のデータを作る `/plot` の関数がない。Love plot は `balTab` の値をそのまま並べるだけなので Studio で描けるが、分布の図はビンの計算が要る。方針「プロット用のデータを Studio で作り直さない」に従い、依頼するかどうかを決める (§10)
- **`format()`**: `match`、`weightit`、`balTab` の結果に専用の表示があるか、実装のときに確かめる。なければ依頼する

## 4. 共通の土台: 結果の列

仕組み (宣言、画面、由来、読み取り専用、循環の防止、変更履歴、プロジェクトファイル) は `docs/RESULT_COLUMNS_PLAN.ja.md` に従う。傾向スコアで決めておくこと:

- 戻す値: PSM は傾向スコア、logit(PS)、マッチしたか (0/1)、組の番号、重み。IPTW は傾向スコア、重み (安定化・トリミングの後)
- 使わなかった行: 「マッチしたか」は 0、それ以外の値は欠損
- もとの文書の「元データは変更せず、派生データセットを作成する」は、元の列を変えずに結果の列を加える形で満たす (`RESULT_COLUMNS_PLAN.ja.md` §4-1 で決定)
- PSM の後のアウトカム解析はマッチした行だけを使う。分析ごとの「この分析で使う行」に `matched == 1` と書く (`RESULT_COLUMNS_PLAN.ja.md` §4-3 で決定)。元のデータでの解析と並べられる

## 5. PSM の流れ (先に作る)

1 つの専用ワークフロー (`src/analyses/propensity-matching/`) として、上から順に進める。

1. **変数**: 処置 (2 値。どちらを処置群とするかを明示。`services/event-coding.js` と同じ考え方で、rStats.js 1.46.0 の `levels` が入ればそれに移る)、共変量 (数値・カテゴリ)、アウトカム (後の段で使う)
2. **傾向スコアの推定**: `weightit` の glm (logit) を既定にする。CBPS も選べる。推定に使った行数と、欠損で除いた行数を示す
3. **overlap の診断**: 群ごとの傾向スコアの分布、共通の範囲 (common support) の外にある行の数。極端な傾向スコアには警告を出す (§9)
4. **マッチング**: `match` に logit(PS) を渡す。estimand (ATT / ATE / ATC)、M (1:M)、caliper (logit(PS) の SD 単位)、乱数の種 (`analysis-seed.js` と同じく記録して再現できるようにする)。マッチした数、除いた数、組の数、rStats.js の警告を示す
5. **バランスの評価**: `balTab` で調整前後の SMD と分散比。Love plot。目安 (|SMD| < 0.1) を超えた共変量を目立たせる
6. **結果の列を加える**: 傾向スコア、logit(PS)、マッチしたか (0/1)、組の番号、重み
7. **アウトカムの解析**: §7

## 6. IPTW の流れ (PSM の後)

PSM と同じ画面の作りで、`src/analyses/propensity-weighting/` に作る。1〜3 と 5〜7 は PSM と共通の部品を使う。

- 重み: `weightit` (glm / cbps / ipt / ebal)、estimand (ATE / ATT / ATC / ATO)、安定化 (glm の ATE のみ。rStats.js が他では警告するので、その場合は選べないようにする)
- トリミング: `trimWeights` (分位点または上限)。トリミングの前後の `weightSummary` (最大の重み、ESS) を並べる
- 結果の列: 傾向スコア、重み

## 7. アウトカムの解析

| 手順 | アウトカム | 解析 | 分散の推定 |
|---|---|---|---|
| PSM | 2 値 | Mantel–Haenszel 検定 (層 = 組) | 層別 |
| PSM | 2 値 | 条件付きロジスティック回帰 (`clogit`、strata = 組) | 条件付き尤度 |
| PSM | 生存時間 | Cox 回帰 (`coxph`、cluster = 組、robust) | 組でクラスタ化したロバスト分散 |
| IPTW | 2 値 | 重み付きロジスティック回帰 (`glm` weights) | ロバスト分散 (`vcovHC` HC0。または `svyglm`) |
| IPTW | 連続 | 重み付き線形回帰 | 同上 |
| IPTW | 生存時間 | 重み付き Cox 回帰 (`coxph` weights) | robust |

- 効果量 (OR、HR、平均の差)、95% 信頼区間、p 値を示す。表示は rStats.js の `format()` を使う
- ロバスト分散は傾向スコアの推定の不確かさを含まない (保守的になる) ことを結果に書く
- 画面の置き場所は §10 で決める。案 A: PSM / IPTW のワークフローの最後の段にアウトカムの解析を置く (どの列を何に使うかを Studio が正しく組める)。案 B: 既存の GLM・Cox の画面に重み・層・クラスタの欄を足し、結果の列を選んでもらう (自由度は高いが、分散の推定を誤って選べる)。推奨は案 A

## 8. レポート

- Table 1: 調整前後の群ごとの要約と SMD (`tableOneSmd`、`balTab`)
- 傾向スコアのモデル、マッチング / 重みの条件、バランス、アウトカムの結果を Notebook のカードに残し、今のレポート作成 (`ReportBuilder.vue`) に入れられるようにする
- 感度分析 (もとの文書の 6): caliper や estimand、トリミングを変えた結果を並べる。まずは今の Notebook の「複製して設定を変える」と比較で行い、専用の画面は後で考える

## 9. 表示と警告

- **推定の対象**: ATT / ATE / ATC / ATO を結果の見出しに必ず出し、PSM と IPTW で何を推定しているかを区別する
- **極端な値**: 傾向スコアが 0 や 1 に近い行、極端に大きい重み、小さい ESS に警告を出す。基準の値は §10 で決める
- **未測定の交絡**: 結果に「測っていない交絡が残っている可能性がある」ことを常に書く (8 言語)
- **調整の前後**: バランスの表と Love plot は、常に調整前と後を並べる
- rStats.js の `warnings` (マッチングで群の大きさが逆、収束しない、など) はそのまま見せる

## 10. 決めること

結果の列に関わること (派生データセットの扱い、もとの分析を変えたとき、分析ごとに使う行) は `docs/RESULT_COLUMNS_PLAN.ja.md` §4 で決定済み (2026-12-17)。

1. アウトカムの解析の置き場所 (§7、案 A / B)
2. 図のデータ (Love plot、傾向スコアの分布) を rStats.js に依頼するか (§3)
3. 警告の基準の値 (傾向スコアの範囲、重みの上限、ESS)
4. 入力画面の作り方: 計画書 §2.1 では入力画面を rStats-CS と `rstats-ui` から作る方針。複数の段をまたぐこのワークフローは専用に作り (Phase 4 の扱い)、各段の引数 (`weightit`、`match` のオプション) は `rstats-ui` が使えるようになったらそれで作る、でよいか

## 11. 実装の順序

1. **共通の土台**: 結果の列 (`docs/RESULT_COLUMNS_PLAN.ja.md`。先に仕組みとクラスタ分析・PCA・外れ値の印で確かめておく)。変数の指定、傾向スコアの推定と overlap の診断
2. **PSM**: マッチング、数の表示、組の管理、バランス、結果の列
3. **IPTW**: 重み、安定化、トリミング、ESS
4. **診断**: SMD、分散比、Love plot、overlap の図
5. **アウトカムの解析**: PSM・IPTW それぞれに合った推論 (§7)
6. **レポート**: Table 1、結果、感度分析、書き出し

各段で単体テスト (rStats.js に渡す引数の組み立て、行の対応、結果の列の値と由来、循環の防止) と E2E (読み込み → 推定 → マッチング → 列を加える → アウトカム → Notebook に残る) を通す。例 (`data/analysis-presets.js`) には rStats.js のサンプル `survival-cohort` (treatment、age_years、biomarker_z、follow_up_time、event) を使えば、PSM → Cox まで一通り試せる。

## 12. 関係する文書

- `DEVELOPMENT_PLAN.md`: Phase 4 (よく使う分析の専用ワークフロー)
- `docs/RESULT_COLUMNS_PLAN.ja.md`: 結果の列 (この計画の前提)
- `docs/NOTEBOOK_DATA_CHANGES.ja.md`: カードとデータの変更 (8 章は 2026-12-17 に決定)
- `docs/ARCHITECTURE.md`: データの定義、サンプルデータと例
