# ChatGPT の作業記録: 生成フォームの分析のプリセット

書き方は `docs/presets/PRESETS_BRIEF.md` の 6 節。追記だけ (先頭の「全体の状況」の表だけは毎回書き直す)。

## 全体の状況

| 済 (形) | なし (形) | 残り (形) | 最後に書いたファイル | 次に始めるファイル |
|---:|---:|---:|---|---|
| 733 | 27 | 0 | 全760形の内容監査 | 静的監査済み (4形は schema 修正待ち) |

(済は Claude が書いた手本。形は全部で 760)

## 回 0 — 手本 (Claude)

- 済 (形 10): tTest (sig-02、sig-01)、coxph (sig-02、sig-02/strata)、lm (sig-01)、emmeans (sig-03、lm の例のカードを使う)、kruskalTest (sig-02)、pwrTTest (sig-01、データなし)、mcnemarTest (sig-01/table、新しいデータ)
- 新しいデータ: `paired-test-agreement` (治療の前後の検査結果の 2×2 の度数)
- 残した形: mcnemarTest sig-01 (対応のある 2 つのカテゴリの列。合うサンプルを探すか、新しいデータを作る)


## 回 1 — tests (add1..bartlettTest)

- コミット: feat: presets tests add1..bartlettTest
- 済 (形 10): add1 sig-01、adTest sig-01、anova sig-01、Anova sig-01、ansariTest sig-02、aov sig-02、aovEz sig-01、aovSummary sig-02・sig-03、bartlettTest sig-02
- なし (形 3): ansariTest sig-01 — 既存データに独立した 2 標本を表す別々の列がなく、同じ対象の異なる測定列を独立標本として扱うのは不適切。aovSummary sig-01 — 層別 (Error strata) の当てはめを作る式の枠がなく、対象の aov バインディングの例も通常の一元配置。auc sig-01 — 必須の ROC 当てはめ結果を作る roc 関数にまだ例がなく、今回の対象範囲外。
- 新しいデータ: なし
- 迷ったこと: anova は同じ palmer-penguins データの入れ子モデルを比較する例にした (aov: body_mass_g ~ species、lm: body_mass_g ~ flipper_length_mm + species)。add1 は既存 lm の式にない bill_depth_mm を追加候補にした。
- 次: tests/baujat


## 回 2 — tests (baujat..binomRatioCI)

- コミット: feat: presets tests baujat..binomRatioCI
- 済 (形 6): baujat sig-01、binomCI sig-01、binomDiffCI sig-01、binomDiffEquivalenceTest sig-01、binomRatioCI sig-01、metagen sig-01 (baujat の依存)
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: baujat は依存する metagen に例がなかったため、meta-analysis サンプルの log_odds_ratio_cc / standard_error_cc / study_id を使う metagen の例を先に追加した。metagen は表の順より先に依存例として処理。
- 次: tests/blandAltman


## 回 3 — tests (blandAltman..boschlooTest)

- コミット: feat: presets tests blandAltman..boschlooTest
- 済 (形 5): blandAltman sig-01、blandAltmanRegression sig-01、blandAltmanRepeated sig-01、bootTTOST sig-01、boschlooTest sig-01
- なし (形 0): なし
- 新しいデータ: `paired-measurements` (10 対象、各 2 回の 2 測定法の連続値)、`independent-proportion-table` (独立 2 群の成功・非成功の 2×2 度数)
- 迷ったこと: Bland–Altman 系 3 関数は同一対象・同一機会の 2 測定法が必要なため、異なる測定量の既存列を流用せず合成データを作った。反復測定版は subject_id で各対象 2 行を対応付ける。Boschloo は独立 2 群の表が必要で、対応ありの paired-test-agreement は流用せず別データにした。
- 次: tests/brunnerMunzelTest


## 回 4 — tests (brunnerMunzelTest..cochranQTest)

- コミット: feat: presets tests brunnerMunzelTest..cochranQTest
- 済 (形 6): brunnerMunzelTest sig-01、ciAuc sig-01、ciCoords sig-01、clogit sig-01、cochranQTest sig-01、roc sig-01・sig-02 (ciAuc / ciCoords の依存)
- なし (形 0): なし
- 新しいデータ: `matched-binary-tests` (10 組の対応症例対照、3 つの二値反復応答、独立した 2 群の数値標本)
- 迷ったこと: ciAuc と ciCoords の依存である roc は、二値診断と連続予測値のある breast-cancer-wisconsin-diagnostic を使用し、roc の式と列の形の両方に例を追加した。clogit は各 matched_set に症例 1・対照 1 を置き、cochranQTest は同一対象の 3 処置応答を行列にした。brunnerMunzelTest の 2 標本は独立標本として別々の列に置き、行位置を対応と解釈しないことをデータ説明に明記。
- 次: tests/coefci


## 回 5 — tests (coefci..confint)

- コミット: feat: presets tests coefci..confint
- 済 (形 6): coefci sig-01、coeftest sig-01、cohenES sig-01・sig-02、cohensD sig-01、confint sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: coefci / coeftest / confint は手本の lm 例と同じ palmer-penguins データで当てはめ結果を参照する。cohensD は paired-measurements を使い、対応のある 2 測定値として指定。
- 次: tests/confintRma


## 回 6 — tests (confintRma..covRoc)

- コミット: feat: presets tests confintRma..covRoc
- 済 (形 7): confintRma sig-01、confintRmaMv sig-01、coords sig-01、corTest sig-02、rma sig-01・sig-01/escalc、rmaMv sig-01・sig-01/variances、escalc sig-01 (依存例)
- なし (形 1): covRoc sig-01 — 2 つの異なる ROC 結果を必要とするが、同じ roc 関数の 2 つの独立した予測列の結果をモデル欄に別々に事前設定する方法がなく、同じ ROC 結果を 2 回選ぶ例では共分散の意味がない。
- 新しいデータ: `meta-analysis-variance-data` (2 つの効果量、標本分散、正定値の 2×2 標本共分散行列)
- 迷ったこと: confintRma / confintRmaMv の依存を満たすため rma / rmaMv を先に追加した。rma の escalc 形も escalc の例を追加して満たした。rmaMv は共分散行列形と標本分散形の両方に同じ 2 効果量データを使い、共分散行列の対称性・正定値性を checked に記載。
- 次: tests/coxEquality

## Claude の対応 (回 1 の後)

- テスト: 全部の例を読み込んで rStats.js で呼ぶ検査で、anova sig-01 が落ちた。例の `models.fits` にバインディングの書き方 (`{ kinds: ['lm'], multiple: true }`) が写されていた → 関数の名前の配列 `['lm']` に直した。例の `models` に名前の配列も書けるようにし、決まりに「値は関数の名前か名前の配列だけ」と書いた
- auc sig-01 の「なし」(roc に例がない) は決まりに反する。表の順が後でも、当てはめる関数 (roc) の例を先に書いてから auc に書く (決まりに明記した)。次の回で直す
- ほかの例は意味が通っている (adTest は体重の正規性、bartlettTest は種ごとの体重、aovEz は縦断データの時点と処置など)。ansariTest sig-01 と aovSummary sig-01 の「なし」は妥当


## 停止 — tests/coxEquality の前

- 止まった理由: 作業中に `work/presets` の先端が同時更新され、コミット・ブランチ更新処理がエラーになった。確認時の HEAD はマージコミット `51f56a7e71e24bd674b8d7003c37726d3c200083` (親に本作業の直前の `307c697e` を含む)。競合する変更を上書きしないため、ここで停止。
- 再開位置: `tests/coxEquality.js`。現在の TARGETS.md では coxEquality 以降は未着手。
- テスト: 実行していない。

## Claude の確認 (回 5 の後) — 再開したら最初に直すもの

全部の例を読み込んで呼ぶテストで落ちた 7 件。決まりの 3 節も直した。
- `columns` に欄の種類の名前 `'matrix'` を書いていた (列の名前の配列にする): boschlooTest (`table`)、clogit (`x`)、cochranQTest (`y`)、rmaMv (`V`、両方の形)。confintRmaMv は rmaMv の例を使うので rmaMv を直せば通る
- ciCoords sig-01: 必須の欄 `x` の値がない (`values` に書く)
- roc.js: 1 つの形に `example` が 2 つ書かれている (形ごとに 1 つに)


## 再開時の修正 — Claude の確認 (回 5 の後)

- 修正 (形 7): boschlooTest sig-01 (度数表の列名を配列に変更)、clogit sig-01 (共変量行列を列名配列に変更)、cochranQTest sig-01 (二値応答行列を列名配列に変更)、rmaMv sig-01・sig-01/variances (V の列名を配列に変更)、ciCoords sig-01 (必須の閾値 x に `"best"` を指定)、roc sig-02 (式の形の example を overload 直下に移し、各形 1 つに整理)。
- 依存の修正: auc sig-01 — roc sig-01 の例を使うように追加。以前の「なし」は解消。
- 新しいデータ: なし


## 回 7 — tests (coxEquality..coxZph)

- コミット: feat: presets tests coxEquality..coxZph
- 済 (形 5): coxEquality sig-01、coxEquivalence sig-01、coxNis sig-01、coxphResiduals sig-01、coxZph sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: Cox の標本サイズ 3 関数は数値入力だけなので、同じ群割合・イベント確率で等性・同等性・非劣性の異なる仮説を示す値を設定。残差と比例ハザード検定は既存の coxph の survival-cohort 例を参照。
- 次: tests/cronbachAlpha


## 回 8 — tests (cronbachAlpha..dunnTest、netmeta は依存例)

- コミット: feat: presets tests cronbachAlpha..dunnTest
- 済 (形 12): cronbachAlpha sig-01、crr sig-01、cuminc sig-01、cvmTest sig-01、decompDesign sig-01、diagnosticTests sig-01、discomb sig-01、drop1 sig-01、dscfAllPairsTest sig-01、dunnettTest sig-01、dunnTest sig-01、netmeta sig-01 (decompDesign の依存)
- なし (形 0): なし
- 新しいデータ: `competing-risks-cohort` (打ち切り・2 種類のイベント、処置群と年齢を含む 24 人の合成コホート)
- 迷ったこと: crr と cuminc は競合リスクを扱うため、単一イベントの survival-cohort を流用せず 0/1/2 の状態を持つ合成データを作成。diagnosticTests は対応検査表を参照値と検査結果の 2×2 表として使用。netmeta は decompDesign の依存例として先に追加。
- 次: tests/epiSsequb


## 回 9 — tests (epiSsequb..free1way)

- コミット: feat: presets tests epiSsequb..free1way
- 済 (形 23): epiSsequb sig-01、epiSsequc sig-01、epiSsninfb sig-01、epiSsninfc sig-01、epiSssimpleestb sig-01、epiSssimpleestc sig-01、epiSssupb sig-01、epiSssupc sig-01、epsilonSquared sig-01、esH sig-01、esW1 sig-01、esW2 sig-01、etaSquared sig-01、extractAIC sig-01、factanal sig-01、flignerTest sig-02、frdAllPairsConoverTest sig-01・sig-02、frdAllPairsNemenyiTest sig-01・sig-02、frdManyOneNemenyiTest sig-01・sig-02、free1way sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: Friedman 系 3 関数は matched-binary-tests の 3 つの反復二値応答を行列形に、症例対照のマッチドペアを縦長形に使った。epiR の標本サイズ関数は標本サイズを求めるため n を空け、目標検出力を指定。
- 次: tests/free1wayConfint


## 停止 — tests/free1wayConfint の前

- 止まった理由: 会話で書ける量の終わりに近づいたため、今回の作業をここで区切る。
- 再開位置: `tests/free1wayConfint.js`。次は free1way の依存例を使い、tests の表順で続ける。
- テスト: 実行していない。


## 回 10 — tests (free1wayConfint..glmDfbetas)

- コミット: feat: presets tests free1wayConfint..glmDfbetas
- 済 (形 14): free1wayConfint sig-01、free1waySummary sig-01、friedmanTest sig-01・sig-02、gamesHowellTest sig-01、glhtDunnett sig-01、glm sig-01、glmAnova sig-01、glmConfint sig-01、glmCooksDistance sig-01、glmCovratio sig-01、glmDfbeta sig-01、glmDfbetas sig-01
- なし (形 1): genqInterval sig-01 — 必須の研究重み a と対応する効果量 y・標本分散 v を同時に持つ既存データがなく、適切な重みを既存列から流用できない。新しいデータを作る対象にするか Claude と確認が必要なため、例を追加せず保留。
- 新しいデータ: なし
- 迷ったこと: free1way の2つの要約関数は同じ palmer-penguins の free1way 例を依存モデルとして参照。friedmanTest は matched-binary-tests の3つの反復二値応答を行列形に、症例・対照のペアをブロックにした式形にも例示。Games–Howell と Dunnett は独立3群の体重を比較。glm は乳がん診断ラベルを応答とする二項ロジスティック回帰を作り、関連する要約・診断関数は同じ glm 例を参照。
- 次: tests/glmDffits


## 回 11 — tests (glmDffits..glmSummary)

- コミット: feat: presets tests glmDffits..glmSummary
- 済 (形 10): glmDffits sig-01、glmHatvalues sig-01、glmInfluence sig-01、glmInfluenceMeasures sig-01、glmPredict sig-01、glmResiduals sig-01・sig-02、glmRstandard sig-01、glmRstudent sig-01、glmSummary sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: すべて前回の glm 例 (breast-cancer-wisconsin-diagnostic、二項 family、Diagnosis ~ radius1 + texture1) を依存モデルとして使う。glmResiduals は型指定と options 指定の両 overload に別々の例を設定。
- 次: tests/goodmanKruskalGamma


## 回 12 — tests (goodmanKruskalGamma..kendallW)

- コミット: feat: presets tests goodmanKruskalGamma..kendallW
- 済 (形 14): goodmanKruskalGamma sig-01、grubbsTest sig-01、gsdesignBinomial sig-01、gsdesignNormal sig-01、gsdesignSurvival sig-01、gTest sig-01・sig-01/table、hedgesG sig-01、icc sig-01、ICC sig-01、jonckheereTest sig-01、kappa2 sig-01、kappamFleiss sig-01、kendallW sig-01
- なし (形 0): なし
- 新しいデータ: `rater-agreement` (20 人を 3 人の評価者が 5 段階で評価した合成データ。ICC、Cohen/Fleiss の κ、Kendall の W に使用)
- 迷ったこと: Goodman–Kruskal gamma と G 検定の表形には paired-test-agreement の 2×2 度数を使用。G 検定の度数ベクトル形は meta-binary の Treatment events。群逐次デザイン 3 関数は必須の情報割合・効果量を指定。ICC と評価者間一致の関数には、同じ対象を複数評価者が評価した専用の合成データを作成。
- 次: tests/heterogeneityIntervals


## 回 13 — tests (heterogeneityIntervals..lillieTest)

- コミット: feat: presets tests heterogeneityIntervals..lillieTest
- 済 (形 10): heterogeneityIntervals sig-01、ksTest sig-02、kwAllPairsConoverTest sig-01、kwAllPairsDunnTest sig-01、kwAllPairsNemenyiTest sig-01、kwManyOneConoverTest sig-01、kwManyOneDunnTest sig-01、lblTest sig-01、leveneTest sig-01、lillieTest sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: Kruskal–Wallis 後の全ペア・多対一比較は palmer-penguins の体重と種を使い、種の順を明示。ksTest は性別 2 群の体重分布を式形で比較。lblTest は paired-test-agreement の順序付き 2×2 表を使う。
- 次: tests/lmCooksDistance


## 回 14 — tests (lmCooksDistance..mcnemarTest)

- コミット: feat: presets tests lmCooksDistance..mcnemarTest
- 済 (形 15): lmCooksDistance sig-01、lmCovratio sig-01、lmDfbeta sig-01、lmDfbetas sig-01、lmDffits sig-01、lmHatvalues sig-01、lmInfluence sig-01、lmInfluenceMeasures sig-01、lmRstandard sig-01、lmRstudent sig-01、logTOST sig-01、manyOneUTest sig-01、mcnemarSampleSize sig-01、mcnemarTest sig-01・sig-01/table
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: 線形モデルの診断 10 関数は手本の lm 例と同じ palmer-penguins のモデルを参照。logTOST は paired-measurements の正の対応測定値を対数比で比較。McNemar は matched-binary-tests の2つの二値応答を個票形に、paired-test-agreement を度数表形に使用。
- 次: tests/mcreg


## 回 15 — tests (mcreg..moodTest)

- コミット: feat: presets tests mcreg..moodTest
- 済 (形 16): mcreg sig-01、metabias sig-01、metabin sig-01、metacont sig-01、metacor sig-01、metacum sig-01、metainc sig-01、metainf sig-01、metamean sig-01、metaprop sig-01、metapropGlmm sig-01、metarate sig-01、metareg sig-01、modelMatrix sig-01、moodTest sig-01・sig-02
- なし (形 0): なし
- 新しいデータ: `meta-continuous-studies` (8 件の合成研究の 2 群平均・標準偏差と相関係数・標本サイズ。metacont、metamean、metacor に使用)
- 迷ったこと: 二値・発生率のメタ分析は meta-binary を使用し、metacum / metainf / metabias は metabin の依存例を同じデータで参照。メタ回帰は meta-regression 組み込みデータを使うため metagen の例も同じデータに更新。mcreg は同一対象の2測定法を使い、Mood 検定は独立標本形と式形を両方設定。
- 次: tests/multiclassRoc


## 回 16 — tests (multiclassRoc..omega)

- コミット: feat: presets tests multiclassRoc..omega
- 済 (形 11): multiclassRoc sig-01、netcomb sig-01、netconnection sig-01、netleague sig-01、netmeasures sig-01、netposet sig-01、netrank sig-01、netsplit sig-01、numDEpi sig-01、oddsRatio sig-01、omega sig-01
- なし (形 1): naResid sig-01 — 必須の当てはめ結果が naAction: "exclude" で実際に行を除外した例が必要だが、既存の当てはめ関数の例に同じデータ・除外行の形がなく、同じデータのモデル例を用意できない。
- 新しいデータ: treatment-rankings (4 治療×3 アウトカムの 0〜1 の合成順位スコア。netposet に使用)
- 迷ったこと: ネットワークメタ分析の後処理 6 関数は既存 netmeta の network-meta 例を共用。netconnection は同じデータの研究内治療ペアを直接受ける。multiclassRoc は penguins の3種をクラス、くちばし長を予測値にした。omega は3評価者の順序尺度得点を数値行列として使う。
- 次: tests/omegaSquared


## 回 17 — tests (omegaSquared..poissonTest)

- コミット: feat: presets tests omegaSquared..poissonTest
- 済 (形 15): omegaSquared sig-01、onewayTest sig-02、pAdjust sig-01、pageTest sig-01・sig-02・sig-03、pairwisePropTest sig-01、pairwiseTTest sig-01、pairwiseWilcoxTest sig-01、partialR sig-01、pearsonTest sig-01、pgrubbs sig-01、ph2simon sig-01、ph2single sig-01、poissonTest sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: omegaSquared は既存 aov の penguins 例を参照。Page 検定は matched-binary-tests の反復二値応答を行列形・縦長形・式形に展開。partialR と omega は同じ rater-agreement 行列を使い、omega は 1 因子を指定。Poisson 検定は2群のイベント数と人時間を与えた。
- 次: tests/polychor


## 回 18 — tests (polychor..powerPaired2x2)

- コミット: feat: presets tests polychor..powerPaired2x2
- 済 (形 9): polychor sig-02・sig-04、polyserial sig-02、powerAnovaTest sig-01、powerCT sig-01、powerEpi sig-01、powerEpiInt sig-01、powerFree1wayTest sig-01、powerPaired2x2 sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: polychor は対応検査の2×2表と matched-binary-tests の二値順序変数を使用。polyserial は同じ評価者データの一方を数値スコア、他方を順序カテゴリとして使用。生存・検出力関数は要求された効果量・イベント割合・共変量情報を指定。
- 次: tests/powerPropTest


## 回 19 — tests (powerPropTest..pWeightedChisq)

- コミット: feat: presets tests powerPropTest..pWeightedChisq
- 済 (形 16): powerPropTest sig-01、powerRocTest sig-01・sig-02・sig-03、powerStratify sig-01、powerTTest sig-01、predict sig-01・sig-01/data、predictCrr sig-01、predictRma sig-01、predictRmaMv sig-01、profileRmaMv sig-01、propTest sig-01・sig-01/table、propTrendTest sig-01、pWeightedChisq sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: powerRocTest の2曲線形が異なる ROC 結果を選べるよう、roc の式形の例を radius1 から texture1 に変更し、同じ乳がんデータから異なる2曲線を作る。predict の行列形・データフレーム形を満たすため、lm の例を数値説明変数2列に変更 (flipper_length_mm と bill_length_mm)。predictRma は meta-regression の metareg 結果、predictRmaMv と profileRmaMv は rmaMv の例を参照。
- 次: tests/pwr2p2nTest


## 回 20 — tests (pwr2p2nTest..pwrT2nTest)

- コミット: feat: presets tests pwr2p2nTest..pwrT2nTest
- 済 (形 9): pwr2p2nTest sig-01、pwr2pTest sig-01、pwrAnovaTest sig-01、pwrChisqTest sig-01、pwrF2Test sig-01、pwrNormTest sig-01、pwrPTest sig-01、pwrRTest sig-01、pwrT2nTest sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: いずれも数値パラメータのみの検出力関数。解く量 (power) を空け、効果量・標本サイズ・有意水準などを指定。
- 次: tests/qgrubbs


## 回 21 — tests (qgrubbs..rocTest)

- コミット: feat: presets tests qgrubbs..rocTest
- 済 (形 15): qgrubbs sig-01、quadeTest sig-01・sig-02、ranktest sig-01・sig-01/fit、regtest sig-01・sig-01/fit、rfree1way sig-01、rmaGlmm sig-01、rmaMh sig-01、rmaPeto sig-01、rmst2 sig-01、robustRma sig-01、rocTest sig-01・sig-02
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: Quade 検定は matched-binary-tests を行列形とペアブロックの式形に使用。ranktest/regtest の2形は meta-analysis-variance-data の効果量・分散および rma 依存結果を使用。Mantel–Haenszel 系は meta-binary の 2×2 度数を用い、RMST は survival-cohort の追跡時間・イベント・治療群を使う。rocTest は2種類の予測スコアからの曲線を比較。
- 次: tests/scheffePostHoc


## 回 22 — tests (scheffePostHoc..survdiff)

- コミット: feat: presets tests scheffePostHoc..survdiff
- 済 (形 16): scheffePostHoc sig-01、scheffeTest sig-01、selectionDesign sig-01、seSpPPVNPV sig-01、sfTest sig-01、shapiroTest sig-01、shirleyWilliamsTest sig-01、smoothRoc sig-01、ssizeCT sig-01、ssizeEpi sig-01、ssizePaired2x2 sig-01、ssizeStratify sig-01、step sig-01、stepAIC sig-01、stuartMaxwellTest sig-01、survdiff sig-01
- なし (形 0): なし
- 新しいデータ: dose-response (4 用量群に各 8 件、合計 32 件の合成応答。Shirley–Williams 傾向検定に使用)
- 迷ったこと: Scheffé の2関数は penguins の3種の体重を比較。Shirley–Williams は対照群と3段階の用量群を持つ専用合成データを作成。時間依存感度等は competing-risks-cohort、RMST・survdiff は survival-cohort を使用。step/stepAIC は共通 lm 例を参照。
- 次: tests/tTest


## 回 23 — tests (survfit..tost)

- コミット: feat: presets tests survfit..tost
- 済 (形 14): survfit sig-02・sig-03、survfitCoxph sig-01・sig-02、survivalROC sig-01、survreg sig-02、survregPredict sig-01、survregResiduals sig-01、survSplit sig-01、tamhaneT2Test sig-01、timepoints sig-01、timeROC sig-01、timeROCAucCurve sig-01、timeROCConfint sig-01、tost sig-01
- なし (形 2): timeROCAucDiff sig-01、timeROCCompare sig-01 — 同一対象・同一時点で別々のマーカーから作成した timeROC 結果 2 件が必要だが、既存 timeROC の対象形は 1 つで、2つの異なるマーカーを参照する独立したモデル例を構成できない。単一の結果を両引数に流用する例は不適切なため作らない。
- 新しいデータ: なし
- 迷ったこと: survfit と survfitCoxph は formula / Cox モデルの各形を例示。survivalROC は survival-cohort のバイオマーカーを使い、timeROC は competing-risks-cohort で iid を有効にして AUC の後処理に接続。tost は paired-measurements の対応測定を対数ではなく元尺度で比較。
- 次: tests/trimfill


## 回 24 — tests (trimfill..twoSampleProportionEquality)

- コミット: feat: presets tests trimfill..twoSampleProportionEquality
- 済 (形 8): trimfill sig-01、tTOST sig-01、TukeyHSD sig-01、tukeyTest sig-01、twoSampleMeanEquality sig-01、twoSampleMeanEquivalence sig-01、twoSampleMeanNis sig-01、twoSampleProportionEquality sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: trimfill は meta-binary の metabin 結果を参照。Tukey 系は penguins の体重と種を使用。tTOST は対応測定を使い、標準化同等性境界を指定。標本サイズ関数は必要なすべての数値引数を直接指定。
- 次: tests/twoSampleProportionEquivalence


## 回 25 — tests (twoSampleProportionEquivalence..zTest)

- コミット: feat: presets tests twoSampleProportionEquivalence..zTest
- 済 (形 17): twoSampleProportionEquivalence sig-01、twoSampleProportionNis sig-01、twoSampleSurvivalEquality sig-01、twoSampleSurvivalEquivalence sig-01、twoSampleSurvivalNis sig-01、varRoc sig-01、varTest sig-02、vcalc sig-01、vcovCL sig-01、vcovHC sig-01、wilcoxTest sig-02・sig-01、wilcoxTOST sig-01、williamsTest sig-01、wpCorrelation sig-01、wpRmanova sig-01、zTest sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: 2比率・2ハザード率の標本サイズ関数は、同等性・非劣性の仮説に整合する真の差とマージンを指定。varRoc は既存 roc、vcovCL/HC は既存 lm を参照。vcalc は2研究×2アウトカムのクラスタ・観測・相関を明示した配列入力。Wilcoxon は式形と対応2標本形を両方設定。
- 次: descriptive/summary


## 回 26 — descriptive (boxplotStats..geometricMean)

- コミット: feat: presets descriptive boxplotStats..geometricMean
- 済 (形 18): boxplotStats sig-01、bwNrd sig-01、bwNrd0 sig-01、cummax sig-01、cummin sig-01、cumprod sig-01、cumsum sig-01、cusum sig-01、cut sig-01、cv sig-01、density sig-01、diff sig-01、ecdf sig-01、ewma sig-01、ewmaSmooth sig-01、findInterval sig-01、fivenum sig-01、geometricMean sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: EWMA/CUSUM 管理図は数値列の配列を直接与えて中心・標準偏差等を明示。EWMA 平滑化は順序値と観測値の配列を与える。その他の分布・要約関数は penguins の体重を使用し、積・差分は小さな正数列・数列を直接与える。
- 次: descriptive/hist


## 回 27 — descriptive (hist..IQR)

- コミット: feat: presets descriptive hist..IQR
- 済 (形 2): hist sig-01、IQR sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: hist は Freedman–Diaconis の階級幅規則を明示。IQR は同じ penguins の体重を使う。
- 次: descriptive/kurtosis


## 回 28 — descriptive (kurtosis..pivotLonger; qcc)

- コミット: feat: presets descriptive kurtosis..pivotLonger
- 済 (形 15): kurtosis sig-01、lowess sig-01、mad sig-01、mean sig-01、meanAD sig-01、median sig-01、medianChart sig-01、medpolish sig-01、modes sig-01、mqcc sig-01、naOmit sig-01・sig-02、ocCurves sig-01、paretoChart sig-01、pivotLonger sig-01、qcc sig-01・sig-01/subgroups
- なし (形 1): merge sig-01 — 2 つの独立したデータフレームを同時に用意する必要があり、現行の例データ指定では2つの入力データフレームを別々に指定できない。
- 新しいデータ: なし
- 迷ったこと: medianChart は dose-response の4群を等サイズのサブグループとして使用。medpolish と mqcc は rater-agreement の3列行列。naOmit は数値とカテゴリの欠測例を別々に用意。ocCurves は qcc の個別値管理図に接続。Pareto はカテゴリ別度数を直接指定。
- 次: descriptive/pivotWider


## 回 29 — descriptive (pivotWider..quantile)

- コミット: feat: presets descriptive pivotWider..quantile
- 済 (形 11): pivotWider sig-01、ppoints sig-01、pretty sig-01、processCapability sig-01、prod sig-01、qccGroups sig-01、qccOverdispersionTest sig-01、qqline sig-01、qqnorm sig-01、quantile sig-01・sig-02
- なし (形 0): なし
- 新しいデータ: long-observations (8 対象者×2 条件の縦長対応測定データ。pivotWider に使用)
- 迷ったこと: processCapability は xbar.one の qcc 結果と規格限界を接続。qccGroups は標本 ID で観測値をまとめ、qccOverdispersionTest は二項度数と標本サイズを指定。Q-Q 関数は同じ体重標本を用い、quantile は単一・複数確率の両形を作成。
- 次: descriptive/range


## 回 30 — descriptive (range..tabulate)

- コミット: feat: presets descriptive range..tabulate
- 済 (形 11): range sig-01、rank sig-01、scale sig-01、sd sig-01、skewness sig-01、split sig-01、subset sig-01、sum sig-01、table sig-01、tabulate sig-01・sig-02
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: scale は評価者3列を行列として標準化。split は penguins を種別に分割。subset は dose-response の32行に対応する真偽マスクで抽出。tabulate はビン数を直接指定する形と options 形を作成。
- 次: descriptive/tapply


## 回 31 — descriptive (toRows..xtabs)

- コミット: feat: presets descriptive toRows..xtabs
- 済 (形 5): toRows sig-01、unique sig-01、variance sig-01、weightedMean sig-01、xtabs sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: toRows は penguins データフレーム全体、unique は種のカテゴリ、weightedMean は体重を翼長で重み付け、xtabs は種×性別の2次元度数表を使用。
- 次: regression/alias


## 回 32 — regression (alias..clmSummary)

- コミット: feat: presets regression alias..clmSummary
- 済 (形 15): alias sig-01、betareg sig-01、betaregConfint sig-01、betaregPredict sig-01、betaregResiduals sig-01、betaregSummary sig-01、btAbilities sig-01、btm sig-01、clm sig-01、clmAnova sig-01、clmConfint sig-01、clmNominalTest sig-01、clmPredict sig-01、clmScaleTest sig-01、clmSummary sig-01
- なし (形 0): なし
- 新しいデータ: beta-proportions (24 件の 0–1 内の合成比率。betareg に使用); paired-comparisons (4 プレイヤーの16対戦の合成勝敗。btm と btAbilities に使用)
- 迷ったこと: betareg は応答が厳密に (0,1) 内の合成比率を使用。clm は dose-response の順序付き dose を応答にする。clmAnova は1モデル表の Type II 指定を rest オプションで渡す。Bradley–Terry は player1/player2 と各勝数の対戦データを使う。
- 次: regression/clmVcov


## 修復回 1 — tests (TukeyHSD..naResid)

- コミット: fix: restore tests binding metadata, retain examples (TukeyHSD..naResid)
- 修復: 基準コミット 94c19b46034ad35389eacd60d12b54e342254735 の既存定義を復元し、今回追加した example だけを overload に戻した。naResid は元の定義のまま。
- 進捗数: 375 済 / 8 なし / 377 残り (変更なし)
- 次: regression/clmVcov


## 修復回 2 — tests (netcomb..pairwiseWilcoxTest)

- コミット: fix: restore tests binding metadata, retain examples (netcomb..pairwiseWilcoxTest)
- 修復: 基準コミット 94c19b46034ad35389eacd60d12b54e342254735 の既存定義を復元し、追加した example だけを残した。
- 進捗数: 375 済 / 8 なし / 377 残り (変更なし)
- 次: regression/clmVcov


## 修復回 3 — tests (partialR..powerTTest)

- コミット: fix: restore tests binding metadata, retain examples (partialR..powerTTest)
- 修復: 基準コミット 94c19b46034ad35389eacd60d12b54e342254735 の既存定義を復元し、追加した example だけを残した。
- 進捗数: 375 済 / 8 なし / 377 残り (変更なし)
- 次: regression/clmVcov


## 回 33 — regression (clmVcov..clmVcov)

- コミット: feat: presets regression clmVcov
- 済 (形 1): clmVcov sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: clmSummary / clmConfint と同じ dose-response の clm 依存例を使用。
- 次: regression/countsToBinomial


## 回 34 — regression (countsToBinomial..countsToBinomial)

- コミット: feat: presets regression countsToBinomial
- 済 (形 1): countsToBinomial sig-01
- なし (形 0): なし
- 新しいデータ: paired-comparison-counts (4 人の勝者×敗者の正方勝数表。6 ペア各10試合、合計60試合)
- 迷ったこと: 既存 paired-comparisons は1試合1行のため、正方表を要求する countsToBinomial には流用せず、同じ4人の合成勝数表を別データにした。table と levels は同じ列順 a, b, c, d を指定し、行が勝者・列が敗者という関数の定義に合わせた。
- 次: regression/cvGlmnet


## 回 35 — regression (cvGlmnet..cvGlmnet)

- コミット: feat: presets regression cvGlmnet
- 済 (形 1): cvGlmnet sig-01
- なし (形 0): なし
- 新しいデータ: glmnet-cross-validation (30 観測、連続説明変数2列・連続応答・5 fold。各 fold 6 観測)
- 迷ったこと: cvGlmnet の数値応答では foldid が必須で、実装は3 fold以上を要求する。既存データには適切な fold 割当列がないため、時系列や既存群を fold として流用せず、均等で順序に依存しない fold 割当を持つ小規模な合成回帰データを作成。
- 次: regression/dummyCoef


## 回 36 — regression (dummyCoef..dummyCoef)

- コミット: feat: presets regression dummyCoef
- 済 (形 1): dummyCoef sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: 必須の lm 結果とデータフレームは、手本の tests/lm が使う palmer-penguins の同じ例を参照する。モデルのデータと関数に渡すデータを一致させた。
- 次: regression/geeAnova


## 回 37 — regression (geeAnova..geeglm、geeglm は依存例)

- コミット: feat: preset regression geeAnova
- 済 (形 2): geeAnova sig-01、geeglm sig-01 (geeAnova の依存)
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: geeAnova は options を省略した項別 Wald 検定の形にし、geeglm の例を先に追加した。longitudinal-mixed の subject_id と time を cluster / wave に指定し、outcome ~ time + treatment、AR(1) 作業相関を使用。モデル比較用の2つ目の当てはめを同じ例から重複選択しないよう、geeAnova は fit のみを受け、options は省略。
- 次: regression/geePredict


## 回 38 — regression (geePredict..geePredict)

- コミット: feat: presets regression geePredict
- 済 (形 1): geePredict sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: 予測用の newdata は任意なので、geeglm の依存モデルを longitudinal-mixed の同じデータで作り、当てはめデータ上の周辺予測を例にした。
- 次: regression/geeQIC


## 回 39 — regression (geeQIC..geeQIC)

- コミット: feat: preset regression geeQIC
- 済 (形 1): geeQIC sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: geeQIC は geeglm の当てはめ結果のみを受けるため、geePredict / geeAnova と同じ longitudinal-mixed の GEE 例を参照。
- 次: regression/geeSummary


## 回 40 — regression (geeSummary..geeSummary)

- コミット: feat: preset regression geeSummary
- 済 (形 1): geeSummary sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: geeSummary は geeglm の当てはめ結果だけで実行でき、予約済みの options は binding で隠しているため、同じ longitudinal-mixed の依存モデルのみを指定。
- 次: regression/geeVcov


## 回 41 — regression (geeVcov..geeVcov)

- コミット: feat: preset regression geeVcov
- 済 (形 1): geeVcov sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: geeVcov は options.type に "robust" または "naive" を受ける。例では既定と同じ robust sandwich 共分散を明示し、geeglm の longitudinal-mixed 例を参照。
- 次: regression/getInitial


## 回 42 — regression (getInitial..getInitial)

- コミット: feat: preset regression getInitial
- 済 (形 1): getInitial sig-01
- なし (形 0): なし
- 新しいデータ: self-start-logistic (30 個の異なる用量に対する上限漸近型の合成応答。SSlogis の初期値計算に使用)
- 迷ったこと: 既存 dose-response はほぼ直線的でロジスティック形状を示さないため流用せず、SSlogis に合う漸近曲線の合成データを作成。自由式欄 formula に response ~ SSlogis(dose, Asym, xmid, scal) を指定。
- 次: regression/glmNb


## 回 43 — regression (glmNb..glmNb)

- コミット: feat: preset regression glmNb
- 済 (形 1): glmNb sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: student-performance の absences を計数応答に使用。649件で平均3.66、標本分散21.54 (分散/平均5.89) と過分散があり、age・studytime・failures を説明変数にした。
- 次: regression/glmNbAnova


## 回 44 — regression (glmNbAnova..glmNbAnova)

- コミット: docs: mark glmNbAnova preset unavailable
- 済 (形 0): なし
- なし (形 1): glmNbAnova sig-01 — 2つ以上の異なる入れ子 glmNb モデルが必要だが、プリセットの models 指定は関数名だけで、同じ関数を複数指定しても最初の登録例を同じ設定で複製する。異なる式の2モデルを作れず、同一モデルの比較は無意味なため。
- 新しいデータ: なし
- 迷ったこと: プリセット生成コードで同じ関数名を複数指定した場合の挙動を確認し、異なるモデル構成を与えられないことを確かめた。
- 次: regression/glmnet


## 回 45 — regression (glmnet..glmnet)

- コミット: feat: preset regression glmnet
- 済 (形 1): glmnet sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: iris の欠測のない4測定列から、petal.length を応答、残る3測定列を説明変数にした Gaussian glmnet の基本例。
- 次: regression/glmnetCoef


## 回 46 — regression (glmnetCoef..glmnetCoef)

- コミット: feat: preset regression glmnetCoef scalar
- 済 (形 1): glmnetCoef sig-01
- なし (形 1): glmnetCoef sig-02 — 多項モデルの係数抽出には GlmnetMultinomialResult が必要だが、Studio の glmnet バインディングは数値応答の sig-01 だけを公開し、多項モデルの依存例を作れない。
- 新しいデータ: なし
- 迷ったこと: sig-01 は iris を使う glmnet の数値応答モデルを参照。sig-02 に同じスカラー結果を渡すと型・意味が異なるため例を作らない。
- 次: regression/glmnetPredict


## 回 47 — regression (glmnetPredict..glmnetPredict)

- コミット: feat: preset regression glmnetPredict scalar
- 済 (形 1): glmnetPredict sig-01
- なし (形 1): glmnetPredict sig-03 — 多項モデルの予測には GlmnetMultinomialResult が必要だが、Studio の glmnet バインディングは数値応答の sig-01 だけを公開し、多項モデルの依存例を作れない。
- 新しいデータ: なし
- 迷ったこと: sig-01 は glmnet と同じ iris の説明変数3列を newx に指定。sig-03 にスカラー結果を渡すことはできないため例を作らない。
- 次: regression/line


## 回 48 — regression (line..line)

- コミット: feat: preset regression line
- 済 (形 1): line sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: Tukey のロバスト直線に、連続で同順位のない dose と response を持つ self-start-logistic を使用。曲線状の用量反応に対する抵抗性のある直線傾向の要約例とした。
- 次: regression/loglin


## 回 49 — regression (loglin..loglin)

- コミット: feat: preset regression loglin
- 済 (形 1): loglin sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: independent-proportion-table の events / non_events を2×2行列として渡し、margin [[1], [2]] の独立モデルを指定。
- 次: regression/loglm


## 回 50 — regression (loglm..loglm)

- コミット: docs: mark loglm preset unavailable
- 済 (形 0): なし
- なし (形 1): loglm sig-01 — 必須の data は名前付き次元を持つ table または度数列を含むデータフレームだが、バインディングに data の列指定がない。式テンプレートも左辺なしの ~ {group} なのでデータフレーム形には使えず、table オブジェクトの JSON 手入力が必要となるため。
- 新しいデータ: なし
- 迷ったこと: loglm の実装はデータフレーム形なら度数列を左辺に要求し、table 形なら右辺だけの式を許すが、例から table を列として渡す仕組みがバインディングにない。
- 次: regression/loglmAnova


## 回 51 — regression (loglmAnova..loglmAnova)

- コミット: docs: mark loglmAnova preset unavailable
- 済 (形 0): なし
- なし (形 1): loglmAnova sig-01 — 2つ以上の loglm 結果が必要だが、依存する loglm は必須 data を例から列指定できず、table JSON の手入力が必要なため例を作れない。
- 新しいデータ: なし
- 迷ったこと: 実装は1モデルでも飽和モデルとの比較を返すが、バインディングのメタデータは2つ以上を要求する。いずれにしても loglm の依存例を作れないため対象外。
- 次: regression/loglmResiduals


## 回 52 — regression (loglmResiduals..loglmResiduals)

- コミット: docs: mark loglmResiduals preset unavailable
- 済 (形 0): なし
- なし (形 1): loglmResiduals sig-01 — 必須の loglm 当てはめ結果が必要だが、loglm は必須 data を例から列指定できず、依存モデルの例を作れないため。
- 新しいデータ: なし
- 迷ったこと: loglmAnova と同じ loglm 依存の制約。loglin の結果は loglmResiduals の要求する LoglmResult ではないため代用しない。
- 次: regression/multinom


## 回 53 — regression (multinom..multinom)

- コミット: feat: preset regression multinom
- 済 (形 1): multinom sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: iris の3種を名義応答とし、完全分離を避けるため花弁測定ではなく sepal.length / sepal.width の2列を説明変数にした。
- 次: regression/multinomAnova


## 回 54 — regression (multinomAnova..multinomAnova)

- コミット: docs: mark multinomAnova preset unavailable
- 済 (形 0): なし
- なし (形 1): multinomAnova sig-01 — 2つ以上の異なる入れ子 multinom モデルが必要だが、models の複数指定は同じ関数の最初の登録例を複製するだけで、異なる式のモデルを作れないため。
- 新しいデータ: なし
- 迷ったこと: 実装も2モデル未満をエラーにする。異なるモデルを用意できないので同一モデルを比較する例は作らない。
- 次: regression/multinomConfint


## 回 55 — regression (multinomConfint..multinomConfint)

- コミット: feat: preset regression multinomConfint
- 済 (形 1): multinomConfint sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: multinom の iris 例を依存モデルとして使用し、既定の95% Wald信頼区間を求める。
- 次: regression/multinomPredict


## 回 56 — regression (multinomPredict..multinomPredict)

- コミット: feat: preset regression multinomPredict
- 済 (形 1): multinomPredict sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: multinom の iris 例を依存モデルとして使用し、newdata を省略して学習データ上のクラス確率を出力する。
- 次: regression/multinomSummary


## 回 57 — regression (multinomSummary..multinomSummary)

- コミット: feat: preset regression multinomSummary
- 済 (形 1): multinomSummary sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: multinom の iris 例を依存モデルとして使用。要約関数に追加の必須入力はない。
- 次: regression/multinomVcov


## 回 58 — regression (multinomVcov..multinomVcov)

- コミット: feat: preset regression multinomVcov
- 済 (形 1): multinomVcov sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: multinom の iris 例を依存モデルとして使用。係数共分散の抽出に追加入力は不要。
- 次: regression/nls


## 回 59 — regression (nls..nls)

- コミット: feat: preset regression nls
- 済 (形 1): nls sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: self-start-logistic を再利用し、response ~ SSlogis(dose, Asym, xmid, scal) の自己開始型非線形回帰を例にした。初期値の手入力は不要。
- 次: regression/nlsAnova


## 回 60 — regression (nlsAnova..nlsAnova)

- コミット: docs: mark nlsAnova preset unavailable
- 済 (形 0): なし
- なし (形 1): nlsAnova sig-01 — 2つ以上の異なる入れ子 nls モデルが必要だが、models の複数指定は同じ nls 登録例を複製するだけで、異なる式のモデルを作れないため。
- 新しいデータ: なし
- 迷ったこと: 実装も2モデル未満を拒否し、同じ式・データの複製では残差自由度差がなく比較できない。
- 次: regression/nlsConfint


## 回 61 — regression (nlsConfint..nlsConfint)

- コミット: feat: preset regression nlsConfint
- 済 (形 1): nlsConfint sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: nls の self-start-logistic 例を依存モデルとして使い、プロファイル計算の負荷を避けて Wald 区間を明示。
- 次: regression/nlsPredict


## 回 62 — regression (nlsPredict..nlsPredict)

- コミット: feat: preset regression nlsPredict
- 済 (形 1): nlsPredict sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: nls の self-start-logistic 例を依存モデルとして使用。必須 options.newdata は data-frame-picker なので、例で読み込んだ現在のデータフレームが渡る。
- 次: regression/nlsSummary


## 回 63 — regression (nlsSummary..nlsSummary)

- コミット: feat: preset regression nlsSummary
- 済 (形 1): nlsSummary sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: nls の self-start-logistic 例を依存モデルとして使用。要約関数に追加の入力はない。
- 次: regression/nlsVcov


## 回 64 — regression (nlsVcov..nlsVcov)

- コミット: feat: preset regression nlsVcov
- 済 (形 1): nlsVcov sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: nls の self-start-logistic 例を依存モデルとして使用。共分散行列の抽出に追加入力はない。
- 次: regression/polr


## 回 65 — regression (polr..polr)

- コミット: feat: preset regression polr
- 済 (形 1): polr sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: student-performance の health (1〜5、各水準に十分な件数) を順序応答に使用。columnRoles で ordinal にし、options.levels に順序を明示。age・absences・G3 を説明変数とした。
- 次: regression/polrAnova


## 回 66 — regression (polrAnova..polrAnova)

- コミット: docs: mark polrAnova preset unavailable
- 済 (形 0): なし
- なし (形 1): polrAnova sig-01 — 2つ以上の異なる入れ子 polr モデルが必要だが、models の複数指定は同じ polr 登録例を複製するだけで、異なる式のモデルを作れないため。
- 新しいデータ: なし
- 迷ったこと: 実装も1モデルではエラーにする。異なるモデルを用意できないので同一モデルの比較は行わない。
- 次: regression/polrConfint


## 回 67 — regression (polrConfint..polrConfint)

- コミット: feat: preset regression polrConfint
- 済 (形 1): polrConfint sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: polr の student-performance 例を依存モデルとして使用し、計算負荷を抑えるため Wald 区間を指定。
- 次: regression/polrPredict


## 回 68 — regression (polrPredict..polrPredict)

- コミット: feat: preset regression polrPredict
- 済 (形 1): polrPredict sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: polr の student-performance 例を依存モデルとして使用し、学習データ上の順序カテゴリ確率を出力。
- 次: regression/polrSummary


## 回 69 — regression (polrSummary..polrSummary)

- コミット: feat: preset regression polrSummary
- 済 (形 1): polrSummary sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: polr の student-performance 例を依存モデルとして使用。要約関数に追加入力はない。
- 次: regression/polrVcov


## 回 70 — regression (polrVcov..polrVcov)

- コミット: feat: preset regression polrVcov
- 済 (形 1): polrVcov sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: polr の student-performance 例を依存モデルとして使用。共分散行列の抽出に追加入力はない。
- 次: regression/proj


## 回 71 — regression (proj..proj)

- コミット: feat: preset regression proj
- 済 (形 1): proj sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: proj の LmFormulaResult には tests/lm の既存 palmer-penguins 例を使用。モデルとデータを一致させた。
- 次: regression/psiBisquare


## 回 72 — regression (psiBisquare..psiHuber)

- コミット: feat: preset regression psiHuber
- 済 (形 3): psiBisquare sig-01、psiHampel sig-01、psiHuber sig-01
- なし (形 0): なし
- 新しいデータ: standardized-residual-grid (標準化残差の -9〜9 の整数グリッド。3種類の ψ 関数で共有)
- 迷ったこと: 3関数とも同じ標準化残差ベクトルを受け取るため、Hampel の切点 2/4/8 と bisquare の既定切点4.685を含む対称グリッドを作り、各関数の既定 tuning constant を使う。
- 次: regression/qvcalc


## 回 73 — regression (qvcalc..qvcalc)

- コミット: feat: preset regression qvcalc
- 済 (形 1): qvcalc sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: btAbilities の既存例が使う paired-comparisons をそのまま選び、同じ Bradley–Terry 能力推定結果を qvcalc の object に渡す。
- 次: regression/replications


## 回 74 — regression (replications..replications)

- コミット: feat: preset regression replications
- 済 (形 1): replications sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: student-performance の school / sex / address を名義因子として、3主効果の反復数を求める。
- 次: regression/rlm


## 回 75 — regression (rlm..rlm)

- コミット: feat: preset regression rlm
- 済 (形 1): rlm sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: numerical-stress の response は既知の外れ値2件と欠測4件を含む。極端な尺度の列は避け、response ~ x とし、既定の Huber M 推定を使用。
- 次: regression/rlmSummary


## 回 76 — regression (rlmSummary..rlmSummary)

- コミット: feat: preset regression rlmSummary
- 済 (形 1): rlmSummary sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: rlm の numerical-stress 例を依存モデルとして使用。予約済み options は binding で隠している。
- 次: regression/rlmVcov


## 回 77 — regression (rlmVcov..rlmVcov)

- コミット: feat: preset regression rlmVcov
- 済 (形 1): rlmVcov sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: rlm の numerical-stress 例を依存モデルとして使用。係数共分散の抽出に追加入力はない。
- 次: regression/rq


## 回 78 — regression (rq..rq)

- コミット: feat: preset regression rq
- 済 (形 1): rq sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: numerical-stress の response ~ x を使い、既知の外れ値を含むデータに中央値分位点 (tau=0.5) を当てる。
- 次: regression/rqAnova


## 回 79 — regression (rqAnova..rqAnova)

- コミット: feat: preset rqAnova multi-quantile tests
- 済 (形 3): rqAnova sig-01、sig-02、sig-03
- なし (形 1): rqAnova sig-05 — 2つの異なる入れ子 rq モデルが必要だが、同じ rq 登録例を複製するだけでは異なる式を作れない。
- 新しいデータ: なし
- 迷ったこと: sig-01〜03 の依存先として rq の例を tau=[0.25, 0.5, 0.75] に変更。実装上、sig-01 は複数tauの同時 Wald 検定、sig-02/03 は joint=true/false。sig-05 は単一tauの異なる入れ子モデルが必要なため対象外。
- 次: regression/rqPredict


## 回 80 — regression (rqPredict..rqPredict)

- コミット: feat: preset regression rqPredict
- 済 (形 1): rqPredict sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: rq の multi-tau numerical-stress 例を依存モデルとして使用し、必須 newdata には同じデータフレームを渡す。
- 次: regression/rqPredictInterval


## 回 81 — regression (rqPredictInterval..rqPredictInterval)

- コミット: feat: preset regression rqPredictInterval
- 済 (形 1): rqPredictInterval sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: rq の依存例は rqAnova 用の multi-tau。実装上、confidence interval は single-tau に限られるため、この例では interval="none" として3分位点の予測値を返す有効な既定経路を使う。信頼区間を表示するには single-tau の rq 結果が必要。
- 次: regression/rqSummary


## 回 82 — regression (rqSummary..rqSummary)

- コミット: feat: preset regression rqSummary
- 済 (形 1): rqSummary sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: rq の multi-tau numerical-stress 例を依存モデルとして使用し、NID 標準誤差を明示。
- 次: regression/seContrast


## 回 83 — regression (seContrast..seContrast)

- コミット: feat: preset regression seContrast
- 済 (形 1): seContrast sig-01
- なし (形 0): なし
- 新しいデータ: se-contrast-demo (12観測、lm 例と同じ body_mass_g / flipper_length_mm / bill_length_mm 列に、合計0の対比重み列2本を追加)
- 迷ったこと: 既存 tests/lm の式・列名をそのまま使い、同じ12行データ上で fit を作る。contrast_a は前半6行対後半6行、contrast_b は交互行の対比。重みは ±0.125 の正確な二進小数で合計0。
- 次: regression/SSasymp


## 回 84 — regression (SSasymp..SSasymp)

- コミット: feat: preset regression SSasymp
- 済 (形 1): SSasymp sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: self-start-logistic の連続 dose を input に使用し、Asym=100、R0=5、lrc=log(0.4) を指定して漸近指数曲線と勾配を評価。
- 次: regression/SSasympOff


## 回 85 — regression (SSasympOff..SSasympOff)

- コミット: feat: preset regression SSasympOff
- 済 (形 1): SSasympOff sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: SSasymp と同じ dose を input にし、Asym=100、lrc=log(0.4)、c0=0 のオフセット付き漸近曲線を評価。
- 次: regression/SSasympOrig


## 回 86 — regression (SSasympOrig..SSasympOrig)

- コミット: feat: preset regression SSasympOrig
- 済 (形 1): SSasympOrig sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: SSasymp と同じ dose を input にし、Asym=100、lrc=log(0.4) の原点通過漸近曲線を評価。
- 次: regression/SSbiexp


## 回 87 — regression (SSbiexp..SSbiexp)

- コミット: feat: preset regression SSbiexp
- 済 (形 1): SSbiexp sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: self-start-logistic の dose を時間入力として使い、2成分の減衰を A1=60、rate1=0.5、A2=40、rate2=0.1 で評価。
- 次: regression/SSfol


## 回 88 — regression (SSfol..SSfol)

- コミット: feat: preset regression SSfol
- 済 (形 1): SSfol sig-01
- なし (形 0): なし
- 新しいデータ: なし (既存 self-start-logistic に administered_dose 列を追加)
- 迷ったこと: SSfol の Dose と input を同じ30行データから供給。投与量は50で一定、input は dose。対数速度定数は消失0.2、吸収1.0、クリアランス0.5に対応する値を指定。
- 次: regression/SSfpl


## 回 89 — regression (SSfpl..SSfpl)

- コミット: feat: preset regression SSfpl
- 済 (形 1): SSfpl sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: self-start-logistic の dose を input とし、A=0、B=100、xmid=5、scal=1.5 で既存データのロジスティック曲線と同じ形を評価。
- 次: regression/SSgompertz


## 回 90 — regression (SSgompertz..SSgompertz)

- コミット: feat: preset regression SSgompertz
- 済 (形 1): SSgompertz sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: self-start-logistic の dose を input とし、Asym=100、b2=5、b3=0.5 で増加型 Gompertz 曲線を評価。
- 次: regression/SSlogis


## 回 91 — regression (SSlogis..SSlogis)

- コミット: feat: preset regression SSlogis
- 済 (形 1): SSlogis sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: self-start-logistic の dose を input とし、Asym=100、xmid=5、scal=1.5 で既存の合成応答と同じロジスティック曲線を評価。
- 次: regression/SSmicmen


## 回 92 — regression (SSmicmen..SSmicmen)

- コミット: feat: preset regression SSmicmen
- 済 (形 1): SSmicmen sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: self-start-logistic の dose を input とし、Vm=100、K=2.5 の Michaelis–Menten 飽和曲線を評価。
- 次: regression/SSweibull


## 回 93 — regression (SSweibull..SSweibull)

- コミット: feat: preset regression SSweibull
- 済 (形 1): SSweibull sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: self-start-logistic の dose を input とし、Asym=100、Drop=95、rate=0.4、power=1.2 の Weibull 成長曲線を評価。
- 次: regression/thetaMd


## 回 94 — regression (thetaMd..thetaMm)

- コミット: feat: preset regression thetaMm direct
- 済 (形 3): thetaMd sig-02、thetaMl sig-02、thetaMm sig-02
- なし (形 3): thetaMd sig-01、thetaMl sig-01、thetaMm sig-01 — 現在の glm 依存例は二値応答の binomial GLM で、負の二項分散推定に適した計数 GLM ではないため。
- 新しいデータ: negative-binomial-theta (8計数、切片のみ Poisson の fitted mean 4.875、残差自由度7)
- 迷ったこと: direct 形は y / mu の列を指定し、必要な dfr を7に設定。モデル形に binomial GLM を流用するのは統計的に不適切なので対象外とした。
- 次: regression/tobit


## 回 95 — regression (tobit..tobit)

- コミット: feat: preset regression tobit
- 済 (形 1): tobit sig-01
- なし (形 0): なし
- 新しいデータ: tobit-left-censored (40観測、潜在線形応答を0で左打ち切り、8件が打ち切り)
- 迷ったこと: 既存サンプルに連続左打ち切り応答がないため合成データを追加。formula は y ~ x、左限界を0に明示。
- 次: regression/tobitSummary


## 回 96 — regression (tobitSummary..tobitSummary)

- コミット: feat: preset regression tobitSummary
- 済 (形 1): tobitSummary sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: tobit の tobit-left-censored 例を依存モデルとして使用し、データと左打ち切り条件を一致させた。
- 次: regression/worstErrors


## 回 97 — regression (worstErrors..worstErrors)

- コミット: feat: preset regression worstErrors
- 済 (形 1): worstErrors sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: qvcalc の paired-comparisons 例を依存結果として使用し、同じ Bradley–Terry 準分散結果から最大相対誤差を計算。
- 次: mixed/clmm


## 回 98 — mixed (clmm..clmm)

- コミット: feat: preset mixed clmm
- 済 (形 1): clmm sig-01
- なし (形 0): なし
- 新しいデータ: ordinal-longitudinal (longitudinal-mixed の反復構造を保ち、連続応答を5段階にカテゴリ化。120 subject、539行、各水準ほぼ均等)
- 迷ったこと: subject_id をランダム切片群、time と treatment を固定効果に使用。rating は順序応答で、options.levels に [1,2,3,4,5] を明示。
- 次: mixed/clmmAnova


## 回 99 — mixed (clmmAnova..clmmAnova)

- コミット: feat: presets mixed clmmAnova
- 済 (形 1): clmmAnova sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: `clmmAnova` は `clmm` または `clm` の2モデル以上を受ける。既存の `clmm` の ordinal-longitudinal 例に合わせ、依存する `clm` の例も同じデータ・応答 rating・固定効果 time + treatment に変更した。比較は固定効果部分を同じにしてランダム切片の有無を比べる。`models.fits` は異なる関数名 `['clmm', 'clm']` を指定し、同一モデルの複製を避けた。
- 次: mixed/clmmPredict


## 回 100 — mixed (clmmPredict..clmmPredict)

- コミット: feat: presets mixed clmmPredict
- 済 (形 1): clmmPredict sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: clmmPredict は必須の fit に clmm の結果を受ける。回98の ordinal-longitudinal の clmm 例をそのまま使い、newdata は省略して学習行の母集団予測 (既定の conditional=false) を示す。
- 次: mixed/clmmSummary


## 回 101 — mixed (clmmSummary..clmmSummary)

- コミット: feat: presets mixed clmmSummary
- 済 (形 1): clmmSummary sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: clmmSummary は clmm の当てはめ結果だけを受ける。回98の ordinal-longitudinal 例をそのまま使い、閾値・固定効果係数・分散成分の要約を得る。
- 次: mixed/clmmVcov


## 回 102 — mixed (clmmVcov..clmmVcov)

- コミット: feat: presets mixed clmmVcov
- 済 (形 1): clmmVcov sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: clmmVcov は clmm の当てはめ結果だけを受ける。回98の ordinal-longitudinal 例を依存モデルとして再利用し、数値 Hessian の逆行列に基づく推定値の共分散行列を抽出する。
- 次: mixed/confintGlmer


## 回 103 — mixed (confintGlmer..glmer、glmer は依存例)

- コミット: feat: presets mixed confintGlmer..glmer
- 済 (形 2): confintGlmer sig-01、glmer sig-01 (confintGlmer の依存例)
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: glmer は反復測定のある longitudinal-mixed (539行、120 subject) の正の連続 outcome を使い、Gamma・log link、time / treatment 固定効果、subject_id ランダム切片とした。Gaussian identity は実装が lmer 使用を促して拒否するため選ばない。confintGlmer はこの glmer 例に依存し、計算負荷を抑え固定効果の Wald 区間を指定した。
- 次: mixed/glmerAnova


## 回 104 — mixed (glmerAnova..glmerAnova)

- コミット: feat: presets mixed glmerAnova
- 済 (形 1): glmerAnova sig-01
- なし (形 1): glmerAnova sig-02 — 異なる2モデル以上が必要。利用可能な glm の既存例は別データ (breast-cancer-wisconsin-diagnostic) の二項モデルで、15件の既存依存例も同じデータを参照している。これを変更すると既存の glm 系プリセットを広範囲に差し替える必要がある。lmer と Gamma GLMM の比較も分布が異なり入れ子比較として不適切なため、異なるデータのモデルや不適切な比較は作らない。
- 新しいデータ: なし
- 迷ったこと: sig-01 は回103の glmer (longitudinal-mixed、Gamma log link) を再利用し、単一モデルの固定効果 ANOVA とした。
- 次: mixed/glmerPredict


## 回 105 — mixed (glmerPredict..glmerPredict)

- コミット: feat: presets mixed glmerPredict
- 済 (形 1): glmerPredict sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: 回103の glmer (longitudinal-mixed、Gamma log link) を依存モデルとして使用。newdata は省略して学習行を予測し、type=response で応答尺度の期待値、reForm=false でランダム効果を除いた母集団予測を示す。
- 次: mixed/glmerSummary


## 回 106 — mixed (glmerSummary..glmerSummary)

- コミット: feat: presets mixed glmerSummary
- 済 (形 1): glmerSummary sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: 回103の glmer (longitudinal-mixed、Gamma log link) を依存モデルとして再利用し、固定効果・ランダム効果・分散成分の要約を得る。
- 次: mixed/confintLmer


## 回 107 — mixed (confintLmer..lmer、lmer は依存例)

- コミット: feat: presets mixed confintLmer..lmer
- 済 (形 2): confintLmer sig-01、lmer sig-01 (confintLmer の依存例)
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: lmer は longitudinal-mixed (539行、120 subject) の連続 outcome を使い、time / treatment 固定効果、subject_id ランダム切片の線形混合モデルとした。confintLmer は同じモデルを依存結果として使用し、プロファイル計算の負荷を避けて固定効果の Wald 区間を指定。
- 次: mixed/lmerAnova


## 回 108 — mixed (lmerAnova..lmerAnova)

- コミット: feat: presets mixed lmerAnova
- 済 (形 1): lmerAnova sig-01
- なし (形 1): lmerAnova sig-02 — 2つ以上の異なる lmer モデルが必要だが、models の複数指定は同じ lmer 登録例を複製するだけで、異なる式を用意できない。同一モデルの比較は無意味なので作らない。
- 新しいデータ: なし
- 迷ったこと: sig-01 は回107の lmer (longitudinal-mixed、outcome ~ time + treatment + (1 | subject_id)) を依存モデルとして使い、Satterthwaite 自由度による単一モデルの ANOVA を示す。
- 次: mixed/lmerPredict


## 回 109 — mixed (lmerPredict..lmerPredict)

- コミット: feat: presets mixed lmerPredict
- 済 (形 1): lmerPredict sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: 回107の lmer (longitudinal-mixed) を依存モデルとして使用し、学習行を予測。reForm=false によりランダム効果を除いた母集団レベルの予測値を示す。
- 次: mixed/lmerSummary


## 回 110 — mixed (lmerSummary..lmerSummary)

- コミット: feat: presets mixed lmerSummary
- 済 (形 1): lmerSummary sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: 回107の lmer (longitudinal-mixed) を依存モデルとして再利用し、固定効果・Satterthwaite 自由度・分散成分の要約を得る。
- 次: mixed/coxme


## 回 111 — mixed (coxme..coxmePredict)

- コミット: feat: presets mixed coxme..coxmePredict
- 済 (形 3): coxme sig-01、coxmeAnova sig-01、coxmePredict sig-01
- なし (形 0): なし
- 新しいデータ: `coxme-clinic-survival` (80人、10施設×8人、処置・年齢・バイオマーカー・追跡時間・イベント。施設をランダム効果群にする Cox 混合モデル用)
- 迷ったこと: 既存 survival-cohort は対象ごとに1行でランダム効果群がなく、longitudinal-mixed には生存時間とイベントがないため、新しい合成コホートを作成。coxme は treatment・age_years・biomarker_z を固定効果、clinic_id をランダム切片群とし、event の [0,1] を明示。coxmeAnova は「1つの fit」に対応する逐次逸脱度表、coxmePredict は risk スケールの予測を例にした。
- 次: mixed/simulateGlmer


## 回 112 — mixed (simulateGlmer..simulateLmer)

- コミット: feat: presets mixed simulateGlmer..simulateLmer
- 済 (形 2): simulateGlmer sig-01、simulateLmer sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: simulateGlmer は回103の Gamma・log link の glmer、simulateLmer は回107の lmer をそれぞれ依存モデルとして使用。両方とも同じ longitudinal-mixed データ上で20回の応答シミュレーションを行い、固定 seed 20261219、useU=true で当てはめ済みランダム効果に条件付ける。
- 次: multivariate/asDist


## 回 113 — multivariate (asDist..asDist)

- コミット: feat: presets multivariate asDist
- 済 (形 1): asDist sig-01
- なし (形 0): なし
- 新しいデータ: `four-object-distance-matrix` (平面上の4点から得た対称な4×4ユークリッド距離行列)
- 迷ったこと: 既存データに正方の距離行列はない。palmer-penguins 等の観測行列は長方行列であり、asDist の入力として誤りなので使わない。4点の座標から計算した距離行列を文字どおり格納し、行列の列 A–D とラベルを指定した。
- 次: multivariate/ca


## 回 114 — multivariate (ca..ca)

- コミット: feat: presets multivariate ca
- 済 (形 1): ca sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: 既存の independent-proportion-table は2群×成功/非成功の2×2度数表で、対応分析の非負の分割表入力に直接使える。events と non_events を行列列として選び、最大次元数は1に指定。
- 次: multivariate/caCoord


## 回 115 — multivariate (caCoord..caSummary)

- コミット: feat: presets multivariate caCoord..caSummary
- 済 (形 2): caCoord sig-01、caSummary sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: 両関数とも回114の ca 結果を受ける。独立2群の比率表を使った同じ CA fit を再利用し、caCoord は第1次元の行・列座標を symbiplot 尺度で返す例、caSummary は固有値と行列寄与の要約を返す例とした。
- 次: multivariate/ckmeans


## 回 116 — multivariate (ckmeans..ckmeans)

- コミット: feat: presets multivariate ckmeans
- 済 (形 1): ckmeans sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: iris の Petal.Length は150件の欠損のない連続測定値。品種間で分布が分かれるため、一変量の最適 k-means の例に使い、k=3 を明示した。
- 次: multivariate/classIntervals


## 回 117 — multivariate (classIntervals..classIntervals)

- コミット: feat: presets multivariate classIntervals
- 済 (形 1): classIntervals sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: iris の Petal.Length は欠損のない連続値で、品種による分布差もある。4階級の quantile 分割を例にした。
- 次: multivariate/cmdscale


## 回 118 — multivariate (cmdscale..cmdscale)

- コミット: feat: presets multivariate cmdscale
- 済 (形 2): cmdscale sig-01、cmdscale sig-01/dist
- なし (形 0): なし
- 新しいデータ: なし (回113の four-object-distance-matrix を再利用)
- 迷ったこと: 行列の形は回113の正方距離行列を直接入力し、2次元を保持。距離オブジェクトの形は同じ行列から作る asDist 結果を使い、別の dist 例やデータを重複して作らない。
- 次: multivariate/cutree


## 回 119 — multivariate (cutree..hclust、hclust は依存例)

- コミット: feat: presets multivariate cutree..hclust
- 済 (形 2): cutree sig-01、hclust sig-01 (cutree の依存例)
- なし (形 0): なし
- 新しいデータ: なし (回113の four-object-distance-matrix と asDist を再利用)
- 迷ったこと: hclust は asDist の距離結果に Ward.D2 を適用。cutree はその同じ樹を2群に切る。モデル依存を同じデータに統一し、dist の別例を重複作成しない。
- 次: multivariate/dist


## 回 120 — multivariate (dist..dist)

- コミット: feat: presets multivariate dist
- 済 (形 1): dist sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: iris の4つの連続測定列 (150行、欠損なし) を行列として選び、Euclidean 距離を計算する。距離オブジェクトの依存例は回118・119で asDist を使用済みのため、ここでは距離計算関数自体の例を単独で示す。
- 次: multivariate/isoMDS


## 回 121 — multivariate (isoMDS..isoMDS)

- コミット: feat: presets multivariate isoMDS
- 済 (形 2): isoMDS sig-01、isoMDS sig-01/dist
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: 距離行列の形は回113の4対象行列を直接入力。距離結果の形は dist の既存例 (iris の4測定列、Euclidean) を使い、150対象の距離結果を非計量MDSに渡す。どちらも2次元を指定。
- 次: multivariate/kmeans


## 回 122 — multivariate (kmeans..kmeans)

- コミット: feat: presets multivariate kmeans
- 済 (形 1): kmeans sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: iris の4つの連続測定列を観測行列として使い、3クラスタを指定。初期値の依存を軽減するため nstart=25、反復上限100を設定。
- 次: multivariate/lda


## 回 123 — multivariate (lda..ldaPredict、lda は依存例)

- コミット: feat: presets multivariate lda..ldaPredict
- 済 (形 2): lda sig-03、ldaPredict sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: iris の Species を応答、4測定値を説明変数とする線形判別分析を作成。ldaPredict は同じ当てはめ結果に依存し、学習行の判別スコアを2次元まで返す。
- 次: multivariate/manova


## 回 124 — multivariate (manova..manovaSummary)

- コミット: feat: presets multivariate manova..manovaSummary
- 済 (形 2): manova sig-01、manovaSummary sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: iris の Sepal.Length と Sepal.Width を2つの連続応答、Species を群の説明変数とする MANOVA を作成。manovaSummary は同じ fit に依存し、4種類の多変量検定統計量を要約する。
- 次: multivariate/naiveBayes


## 回 125 — multivariate (naiveBayes..naiveBayesPredict、naiveBayes は依存例)

- コミット: feat: presets multivariate naiveBayes..naiveBayesPredict
- 済 (形 2): naiveBayes sig-01、naiveBayesPredict sig-02
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: iris の Species をクラス、4測定値を数値説明変数とする Gaussian naive Bayes を作成。naiveBayesPredict は同じデータの4測定列を newdata 行列として使い、学習標本のクラスを予測する。
- 次: multivariate/sammon


## 回 125 の補正 — naiveBayes

- コミット: fix: presets multivariate naiveBayes example
- 補正: `naiveBayes` の example が overload オブジェクトの外に出ていたため、sig-01 内に移動。対象形数・全体件数は変更なし。
- 確認: example が formula と同じ overload オブジェクト内にあり、`slots` が Species と4測定列を指定する。
- 次: multivariate/sammon


## 回 126 — multivariate (sammon..sammon)

- コミット: feat: presets multivariate sammon
- 済 (形 2): sammon sig-01、sammon sig-01/dist
- なし (形 0): なし
- 新しいデータ: なし (回113の距離行列、dist の iris 例を再利用)
- 迷ったこと: 距離行列の形は4対象の Euclidean 行列を直接使う。距離結果の形は iris の4測定列から作る dist 結果を使い、150対象の非類似度を2次元へ配置。両方とも反復上限100を指定。
- 次: multivariate/silhouette


## 回 127 — multivariate (silhouette..silhouette)

- コミット: feat: presets multivariate silhouette
- 済 (形 1): silhouette sig-01
- なし (形 0): なし
- 新しいデータ: `six-object-cluster-distance-matrix` (2群に分かれた6対象の対称なユークリッド距離行列と整数クラスタ番号)
- 迷ったこと: silhouette は同じ順序の距離結果と整数クラスタ番号が必要。既存の4対象距離行列にクラスタ列がないため、6対象・2群の合成距離行列を作成した。asDist の依存例をこのデータに変更し、cmdscale の距離結果形、hclust、cutree も同じデータにそろえた。距離行列は6点の座標から計算し、対称性・対角・三角不等式・群サイズを検証。
- 次: multivariate (完了後の次の分野)


## 回 127 の補正 — 次の分野

- 補正: `multivariate` の20ファイルはすべて「済」。次の未着手は次分野の先頭 `timeseries/acf`。
- 次: timeseries/acf


## 回 128 — timeseries (acf..acf)

- コミット: feat: presets timeseries acf
- 済 (形 1): acf sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: air-quality-timeseries の T は9358件すべて欠損のない連続値で、時間順の気温系列として自己相関を調べられる。日周期を含む2日分の遅れまで見るため lagMax=48、統計量は correlation を指定。
- 次: timeseries/acf2Ar


## 回 129 — timeseries (acf2Ar..acf2Ar)

- コミット: feat: presets timeseries acf2Ar
- 済 (形 1): acf2Ar sig-01
- なし (形 0): なし
- 新しいデータ: `ar1-acf-sequence` (phi=0.7 の定常 AR(1) 理論自己相関列、lag 0..7)
- 迷ったこと: acf2Ar は自己相関列そのものを受け、モデル結果を参照する欄がない。理論値 rho(k)=0.7^k を8個固定値で用意し、lag 0 の1と以後の比が0.7であることを確認。
- 次: timeseries/adfTest


## 回 130 — timeseries (adfTest..adfTest)

- コミット: feat: presets timeseries adfTest
- 済 (形 1): adfTest sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: アプリ組み込みの arima は48か月の連続系列で欠損がない。値列をADF検定に使い、短い系列の既定ラグ数 trunc((n-1)^(1/3)) に相当する k=3 を指定。
- 次: timeseries/ar


## 回 131 — timeseries (ar..ar)

- コミット: feat: presets timeseries ar
- 済 (形 1): ar sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: 組み込み arima の48か月の連続系列を使い、Yule-Walker 法で最大次数10までをAIC選択する。短い系列のため候補次数を10に抑え、平均を除いて推定。
- 次: timeseries/arima


## 回 132 — timeseries (arima..arima)

- コミット: feat: presets timeseries arima
- 済 (形 1): arima sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: 組み込み arima は48か月の月次系列。ARIMA(1,1,1) を exact ML で当てはめ、frequency=12、差分後の平均は含めない設定とした。
- 次: timeseries/arima0


## 回 133 — timeseries (arima0..arima0)

- コミット: feat: presets timeseries arima0
- 済 (形 1): arima0 sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: arima と同じ組み込み月次系列を使い、ARIMA(1,1,1)、frequency=12、差分後の平均なしを指定。delta=0.01 は高速再帰の既定の収束閾値。
- 次: timeseries/arimaorder


## 回 134 — timeseries (arimaorder..arimaorder)

- コミット: feat: presets timeseries arimaorder
- 済 (形 1): arimaorder sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: arimaorder は arima・arima0・autoArima のいずれかの結果を受ける。既存の arima 例と同じ組み込み月次系列から ARIMA(1,1,1) の次数を抽出する例にした。
- 次: timeseries/autoArima


## 回 135 — timeseries (autoArima..autoArima)

- コミット: feat: presets timeseries autoArima
- 済 (形 1): autoArima sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: 組み込み arima の48か月系列を使用。月次頻度12を指定し、4年分の短い系列で季節次数を過剰に探索しないよう seasonal=false、stepwise search、最大50モデルとした。
- 次: timeseries/boxCox


## 回 136 — timeseries (boxCox..boxCox)

- コミット: feat: presets timeseries boxCox
- 済 (形 1): boxCox sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: 組み込み arima の Value は正の連続値 (68.369–99.537) なので Box–Cox の定義域を満たす。lambda=0 を指定して対数変換を示す。
- 次: timeseries/ccf


## 回 137 — timeseries (ccf..ccf)

- コミット: feat: presets timeseries ccf
- 済 (形 1): ccf sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: air-quality-timeseries の T と RH は同じ9358時点で欠測がないため、時間順の気温と相対湿度の相互相関に適する。相関型、48ラグ、平均除去、95%白色雑音境界を指定。
- 次: timeseries/cvAr


## 回 138 — timeseries (boxCoxLambda..boxTest)

- コミット: feat: presets timeseries boxCoxLambda..boxTest
- 済 (形 2): boxCoxLambda sig-01、boxTest sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: 両方とも正の組み込み arima 月次系列を再利用。boxCoxLambda は Guerrero 法・frequency=12 (4周期)、boxTest は Ljung–Box・lag=12・fitdf=0 とした。回137で ccf を先に完了していたため、TARGETS の未着手順に戻り boxCoxLambda と boxTest をここで処理した。
- 次: timeseries/checkresiduals


## 回 139 — timeseries (checkresiduals..checkresiduals)

- コミット: feat: presets timeseries checkresiduals
- 済 (形 1): checkresiduals sig-01
- なし (形 0): なし
- 新しいデータ: `monthly-white-noise-residuals` (48件の固定合成残差系列)
- 迷ったこと: checkresiduals は残差列を直接受け、モデル結果を参照する欄がない。組み込み arima の観測値を残差と偽らず、乱数生成を使わず、符号と大きさを手で指定した48値の固定系列を登録。mean=-0.075、lag1–9 の標本自己相関は -0.224〜0.196。frequency=12、df=0 の残差診断例とした。
- 次: timeseries/convolve


## 回 140 — timeseries (convolve..convolve)

- コミット: feat: presets timeseries convolve
- 済 (形 1): convolve sig-01
- なし (形 0): なし
- 新しいデータ: なし (回139の monthly-white-noise-residuals を再利用)
- 迷ったこと: convolve は2系列を必要とする。固定残差系列を x と y の両方に与え、同系列の循環相関を計算する。異なる長さの移動平均カーネルを同一データ表から作るのはできないため、長さの合わない列や意味のない時系列ペアは使わない。
- 次: timeseries/cpgram


## 回 141 — timeseries (cpgram..cpgram)

- コミット: feat: presets timeseries cpgram
- 済 (形 1): cpgram sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: air-quality-timeseries の T は9358件の欠損なしの時間順温度系列。1時間ごとの観測なので frequency=24 (1日あたり24観測) とし、既定の10% taperを明示。
- 次: timeseries/croston


## 回 142 — timeseries (croston..croston)

- コミット: feat: presets timeseries croston
- 済 (形 1): croston sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: 組み込み croston は60か月の間欠需要系列 (0–11、9種類の値) で、Croston 法の対象に適する。12か月先を予測し、偏り補正 SBA、alpha=0.1 を指定。
- 次: timeseries/cvLm


## 回 143 — timeseries (cvLm..cvLm)

- コミット: feat: presets timeseries cvLm
- 済 (形 1): cvLm sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: iris の3測定値 (Sepal.Length, Sepal.Width, Petal.Length) を予測行列、Petal.Width を応答として、欠損のない150観測で線形モデルの交差検証・情報量規準を計算する例とした。
- 次: timeseries/decompose


## 回 144 — timeseries (decompose..decompose)

- コミット: feat: presets timeseries decompose
- 済 (形 1): decompose sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: 組み込み tslm は60か月の月次トレンド・季節系列で、12か月周期が5回分ある。古典的分解の必要条件を満たすため、frequency=12、additive を指定。
- 次: timeseries/diffinv


## 回 145 — timeseries (diffinv..diffinv)

- コミット: feat: presets timeseries diffinv
- 済 (形 1): diffinv sig-01
- なし (形 0): なし
- 新しいデータ: `simple-first-differences` (水準 [10,12,11,14,14,12] の1階差分)
- 迷ったこと: diffinv は差分系列を受けるため、未加工の時系列を渡さない。元の6水準から得た5差分を固定データとして格納し、xi=[10]、lag=1、differences=1 で元系列を正確に復元する。
- 次: timeseries/dmTest


## 回 146 — timeseries (dmTest..dmTest)

- コミット: feat: presets timeseries dmTest
- 済 (形 1): dmTest sig-01
- なし (形 0): なし
- 新しいデータ: `forecast-error-pairs` (2手法×24予測起点の対応誤差)
- 迷ったこと: dmTest は同じ予測起点で整列した2系列の誤差を要求し、観測値や予測値そのものではない。2手法の合成誤差を固定データとして用意し、MSE(A)=0.1021、MSE(B)=0.5354、3/24起点ではBが優れる。1期先、二乗誤差、Aの損失が小さい方向 (less) を検定する。
- 次: timeseries/ets


## 回 147 — timeseries (ets..ets)

- コミット: feat: presets timeseries ets
- 済 (形 1): ets sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: 組み込み tslm は60か月の正の月次系列で、12か月周期が5回分ある。ETS の自動モデル選択 ZZZ と AICc を使い、季節性を含むモデル候補を比較する例にした。
- 次: timeseries/forecastArima


## 回 148 — timeseries (forecastArima..forecastFromArima)

- コミット: feat: presets timeseries forecastArima..forecastFromArima
- 済 (形 2): forecastArima sig-01、forecastFromArima sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: 組み込み arima の48か月系列を使い、forecastArima は ARIMA(1,1,1)、frequency=12、drift ありで ML 推定。forecastFromArima は同じ fit から12か月先の80%・95%予測区間を求める。
- 次: timeseries/forecastArima2


## 回 149 — timeseries (fft..fft)

- コミット: feat: presets timeseries fft
- 済 (形 1): fft sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: 組み込み arima の48か月系列を入力し、実数系列の離散 Fourier 変換を求める。長い素数因子を含む9358点系列ではなく、48点の扱いやすい系列を選んだ。
- 再開位置の訂正: TARGETS の順で未着手の先頭は fft。forecastArima と forecastFromArima は完了済みで、forecastArima2 は対象一覧に存在しない。
- 次: timeseries/findfrequency


## 回 150 — timeseries (findfrequency..findfrequency)

- コミット: feat: presets timeseries findfrequency
- 済 (形 1): findfrequency sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: 組み込み tslm の60か月月次系列は12か月周期の季節成分を持つため、スペクトルから卓越周期を探索する入力に適する。
- 次: timeseries/forecast


## 回 151 — timeseries (forecast..forecast)

- コミット: feat: presets timeseries forecast
- 済 (形 1): forecast sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: 組み込み tslm の60か月月次系列を生系列として渡し、frequency=12 の ETS 系予測を行う。12か月先、80%・95%予測区間を指定。
- 次: timeseries/forecastEts


## 回 152 — timeseries (forecastEts..forecastStlm、stlm は依存例)

- コミット: feat: presets timeseries forecastEts..forecastStlm
- 済 (形 3): forecastEts sig-01、forecastStlm sig-01、stlm sig-01 (forecastStlm の依存例)
- なし (形 0): なし
- 新しいデータ: なし (組み込み tslm を再利用)
- 迷ったこと: forecastEts は回147の ets fit を再利用し、12か月先・80/95%区間、seed付き500経路を設定。forecastStlm は同じ60か月系列で stlm を使い、frequency=12、ETS-ZZZ、periodic STL を依存モデルにした。
- 次: timeseries/holt


## 回 153 — timeseries (holt..holt)

- コミット: feat: presets timeseries holt
- 済 (形 1): holt sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: 組み込み arima の48か月系列を使い、季節成分を持たない Holt 線形トレンド法を適用。過度な長期外挿を抑える damped trend、simple 初期化、12期先の80/95%区間を指定。
- 次: timeseries/holtWinters


## 回 154 — timeseries (holtWinters..hw)

- コミット: feat: presets timeseries holtWinters..hw
- 済 (形 2): holtWinters sig-01、hw sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: 組み込み tslm の60か月月次系列を再利用。stats::HoltWinters は frequency=12・加法季節性で平滑係数を推定。forecast::hw は同じ周期の12期先予測と80/95%区間を出す。
- 次: timeseries/invBoxCox


## 回 155 — timeseries (invBoxCox..invBoxCox)

- コミット: feat: presets timeseries invBoxCox
- 済 (形 1): invBoxCox sig-01
- なし (形 0): なし
- 新しいデータ: `log-transformed-level-series` (既知の6水準を自然対数変換した値)
- 迷ったこと: invBoxCox は変換後の z を受ける。元の正値系列や boxCox の未変換入力を誤用せず、[10,12,11,14,14,12] の自然対数を固定値として用意し、lambda=0 で逆変換する。
- 次: timeseries/jarqueBeraTest


## 回 156 — timeseries (jarqueBeraTest..jarqueBeraTest)

- コミット: feat: presets timeseries jarqueBeraTest
- 済 (形 1): jarqueBeraTest sig-01
- なし (形 0): なし
- 新しいデータ: なし (回139の monthly-white-noise-residuals を再利用)
- 迷ったこと: 正規性検定には観測値ではなく、回139で固定した合成残差系列を再利用。48件で平均がほぼ0、極端な歪度・尖度が出ないようにした系列の分布を Jarque–Bera 検定する。
- 次: timeseries/kpssStatistic


## 回 157 — timeseries (kpssStatistic..kpssTest)

- コミット: feat: presets timeseries kpssStatistic..kpssTest
- 済 (形 2): kpssStatistic sig-01、kpssTest sig-01
- なし (形 0): なし
- 新しいデータ: なし (回139の monthly-white-noise-residuals を再利用)
- 迷ったこと: 両関数とも残差系列を再利用。kpssStatistic は level 回帰・truncation lag=4、kpssTest は level stationarity 帰無仮説と short lag rule を指定。一定系列ではないことも確認済み。
- 次: timeseries/ma


## 回 158 — timeseries (ma..ma)

- コミット: feat: presets timeseries ma
- 済 (形 1): ma sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: air-quality-timeseries の T は1時間間隔の連続温度系列。order=24 の中心化移動平均により24時間周期の変動を平滑化する例にした。
- 次: timeseries/meanf


## 回 159 — timeseries (meanf..meanf)

- コミット: feat: presets timeseries meanf
- 済 (形 1): meanf sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: 組み込み arima の48か月系列に対し、平均を将来値とする基準予測を12期先まで計算し、80/95%予測区間を示す。
- 次: timeseries/mstl


## 回 160 — timeseries (naInterp..naInterp)

- コミット: feat: presets timeseries naInterp
- 済 (形 1): naInterp sig-01
- なし (形 0): なし
- 新しいデータ: `monthly-seasonal-gaps` (36か月、3周期、欠測3点)
- 迷ったこと: 既存データには欠測がないため、欠測補間用の固定データを作成。月次の季節パターンと年ごとの水準上昇を持たせ、5・17・28か月目だけを null にして frequency=12 を指定。
- 次: timeseries/ndiffs


## 回 161 — timeseries (ndiffs..nsdiffs)

- コミット: feat: presets timeseries ndiffs..nsdiffs
- 済 (形 2): ndiffs sig-01、nsdiffs sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: ndiffs は組み込み arima の月次系列に KPSS・trend 帰無仮説、最大2回の差分を選択。nsdiffs は季節性のある tslm 系列に frequency=12、OCSB、最大1回を指定。
- 次: timeseries/naive


## 回 162 — timeseries (mstl..mstl)

- コミット: feat: presets timeseries mstl
- 済 (形 1): mstl sig-01
- なし (形 0): なし
- 新しいデータ: なし (組み込み tslm を再利用)
- 迷ったこと: MSTL は季節系列を少なくとも2周期必要とするため、60か月・5周期の tslm 系列を使い、frequency=12、sWindow=periodic とした。TARGETS の並びでは mstl が naInterp より前だったため、先に naInterp・ndiffs・nsdiffs を済ませた後、順序を戻してここで完了。
- 次: timeseries/naive


## 回 163 — timeseries (naive..naive)

- コミット: feat: presets timeseries naive
- 済 (形 1): naive sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: 組み込み arima の48か月系列に対し、最終観測値を将来値とするランダムウォーク基準予測を12期先まで計算し、80/95%区間を示す。
- 次: timeseries/ocsbTest


## 回 164 — timeseries (ocsbTest..pacf)

- コミット: feat: presets timeseries ocsbTest..pacf
- 済 (形 2): ocsbTest sig-01、pacf sig-01
- なし (形 0): なし
- 新しいデータ: なし (組み込み tslm、回139の monthly-white-noise-residuals を再利用)
- 迷ったこと: OCSB は60か月の季節系列に frequency=12、最大ラグ3、AICc選択を指定。PACF は48個の固定白色雑音残差で12ラグまでを求める。
- 次: timeseries/poTest


## 回 165 — timeseries (poTest..ppTest)

- コミット: feat: presets timeseries poTest..ppTest
- 済 (形 2): poTest sig-01、ppTest sig-01
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: Phillips–Ouliaris は arima-xreg の Value と Price を2列行列として使用。両者は共通の線形トレンドを持ち、残差側に季節・短期成分が残る構成なので共和分検定の例に適する。Phillips–Perron は組み込み arima の Value に対し Z(alpha)、stationary alternative を指定。
- 次: timeseries/predictAr


## 回 166 — timeseries (predictAr..predictHoltWinters)

- コミット: feat: presets timeseries predictAr..predictHoltWinters
- 済 (形 3): predictAr sig-01、predictArima sig-01、predictHoltWinters sig-01
- なし (形 0): なし
- 新しいデータ: なし (回131の ar、回132の arima、回154の holtWinters を再利用)
- 迷ったこと: 各予測関数を対応する既存 fit に接続。AR と ARIMA は組み込み48か月系列から12期先、Holt–Winters は60か月月次系列から12期先の95%予測区間を求める。
- 次: timeseries/remainder


## 回 167 — timeseries (remainder..trendcycle、MSTL 依存)

- コミット: feat: presets timeseries remainder..trendcycle
- 済 (形 3): remainder sig-01、seasonalComponent sig-01、trendcycle sig-01
- なし (形 0): なし
- 新しいデータ: なし (回162の mstl fit と組み込み tslm を再利用)
- 迷ったこと: 3関数とも MSTL の分解結果だけを受けるため、回162と同じ tslm 系列・frequency=12 の mstl fit を共通依存として指定。
- 次: timeseries/runsTest


## 回 168 — timeseries (runsTest..rwf)

- コミット: feat: presets timeseries runsTest..rwf
- 済 (形 2): runsTest sig-01、rwf sig-01
- なし (形 0): なし
- 新しいデータ: `monthly-residual-signs` (回139の残差系列の符号48個)
- 迷ったこと: runsTest は二値系列を要求するため、連続残差そのものを渡さず、残差が正なら1、非正なら0の固定符号列を作成。19対29、runs=25、帰無仮説下の期待runs=23.96。rwf は組み込み arima 系列にドリフト付きランダムウォークを適用。
- 次: timeseries/ses


## 回 169 — timeseries (ses..snaive)

- コミット: feat: presets timeseries ses..snaive
- 済 (形 2): ses sig-01、snaive sig-01
- なし (形 0): なし
- 新しいデータ: なし (組み込み arima、tslm を再利用)
- 迷ったこと: ses は非季節の48か月系列に単純指数平滑を適用。snaive は季節性を持つ60か月系列で frequency=12 を必須指定し、24期先 (2年分) を予測。
- 次: timeseries/seasonplot


## 回 170 — timeseries (seasadj..seasadj)

- コミット: feat: presets timeseries seasadj
- 済 (形 1): seasadj sig-01
- なし (形 0): なし
- 新しいデータ: なし (回162の mstl fit と組み込み tslm を再利用)
- 迷ったこと: seasadj は mstl または stl の分解結果を要求するため、回162の mstl 依存例を同じデータで再利用。
- 再開位置の訂正: seasonplot は TARGETS に存在しない。TARGETS の未着手順は seasadj、specAr、specPgram…であり、seasadj を完了したため次は specAr。
- 次: timeseries/specAr


## 回 171 — timeseries (specAr..spectrum)

- コミット: feat: presets timeseries specAr..spectrum
- 済 (形 4): specAr sig-01、specPgram sig-01、specTaper sig-01、spectrum sig-01
- なし (形 0): なし
- 新しいデータ: なし (組み込み arima/arima-xreg、回139の残差系列を再利用)
- 迷ったこと: specAr は月次 arima 系列に Burg AR(8)、specPgram と spectrum は arima-xreg の Value/Price 2系列に周波数12・Daniell spans 3/5、specTaper は固定残差に10% cosine-bell taper。スペクトル法の入力形式をそれぞれ区別。
- 次: timeseries/stl


## 回 172 — timeseries (stl..stlf)

- コミット: feat: presets timeseries stl..stlf
- 済 (形 2): stl sig-01、stlf sig-01
- なし (形 0): なし
- 新しいデータ: なし (組み込み tslm を再利用)
- 迷ったこと: stl は60か月・5周期の月次系列に robust STL (periodic seasonality) を適用。stlf は同じ系列を frequency=12 で季節調整し、12期先の80/95%予測区間を作る。
- 次: timeseries/structTS


## 回 173 — timeseries (structTS..terasvirtaTest)

- コミット: feat: presets timeseries structTS..terasvirtaTest
- 済 (形 2): structTS sig-01、terasvirtaTest sig-01
- なし (形 0): なし
- 新しいデータ: なし (組み込み tslm、回139の残差系列を再利用)
- 迷ったこと: structTS は60か月・frequency=12の系列に季節成分を含む BSM を当てはめる。Teraesvirta 検定は48個の残差系列に2ラグを使い、非線形性の検出を試みる。
- 次: timeseries/thetaf


## 回 174 — timeseries (thetaf..tslm)

- コミット: feat: presets timeseries thetaf..tslm
- 済 (形 5): thetaf sig-01、tsclean sig-01、tsdiag sig-01、tsFilter sig-01、tslm sig-01
- なし (形 0): なし
- 新しいデータ: なし (回160の monthly-seasonal-gaps、回139の残差、組み込み arima/tslm を再利用)
- 迷ったこと: thetaf は月次季節系列、tsclean は欠測3点の季節系列を補間。tsdiag は arima fit、tsFilter は残差に対する3点対称カーネル [0.25,0.5,0.25]、tslm は trend+seasonal dummies を明示。
- 次: timeseries/tsoutliers


## 回 175 — timeseries (tsoutliers..tsSmooth)

- コミット: feat: presets timeseries tsoutliers..tsSmooth
- 済 (形 2): tsoutliers sig-01、tsSmooth sig-01
- なし (形 0): なし
- 新しいデータ: `monthly-seasonal-outliers` (36か月、月18に単独の高い外れ値)
- 迷ったこと: tsoutliers には欠測だけの回160データではなく、外れ値が明確な新系列を用意。基準季節値18–26に対して月18のみ55。tsSmooth は回173の structTS fit を同じ組み込み系列で再利用。
- 次: timeseries/whiteTest


## 回 176 — timeseries (whiteTest..whiteTest)

- コミット: feat: presets timeseries whiteTest
- 済 (形 1): whiteTest sig-01
- なし (形 0): なし
- 新しいデータ: なし (回139の monthly-white-noise-residuals を再利用)
- 迷ったこと: White のニューラルネットワーク検定は初期重みが乱数に依存するため seed=20261219 を指定。48残差、2ラグ、hidden units=10、保持主成分=2で再現可能な検定例にした。
- 次: smoothing/anovaLoess


## 回 177 — smoothing (anovaLoess、loess は依存例)

- コミット: feat: presets smoothing loess
- 済 (形 1): loess sig-01
- なし (形 1): anovaLoess sig-01
- 新しいデータ: なし (iris を再利用)
- 迷ったこと: loess は iris の Sepal.Length・Petal.Length から Sepal.Width を span=0.5、degree=2 で平滑化。anovaLoess は同一データ上の複数の入れ子 loess fit が必要だが、現在の例定義では異なる設定の fit を複数構成できず、同一 fit の重複では比較として無意味なため「なし」とした。
- 次: smoothing/backSpline


## 回 178 — smoothing (backSpline、interpSpline は依存例)

- コミット: feat: presets smoothing backSpline..interpSpline
- 済 (形 2): backSpline sig-01、interpSpline sig-01
- なし (形 0): なし
- 新しいデータ: なし (`self-start-logistic` を再利用)
- 迷ったこと: backSpline は厳密単調な補間スプラインを要求する。dose が一意かつ昇順、response も厳密増加する self-start-logistic を使い、interpSpline を先に fit して逆スプラインを作る。
- 次: smoothing/bs


## 回 179 — smoothing (bs..isoreg)

- コミット: feat: presets smoothing bs..isoreg
- 済 (形 2): bs sig-01、isoreg sig-01
- なし (形 0): なし
- 新しいデータ: なし (`self-start-logistic`、`dose-response` を再利用)
- 迷ったこと: bs は一意な dose の self-start-logistic を使い、三次・df=6・interceptありの基底を作成。isoreg は dose-response の反復 dose と noisy response を使い、同順位を扱う PAVA 単調回帰を例示。
- 次: smoothing/ksmooth


## 回 180 — smoothing (ksmooth..smoothSpline)

- コミット: feat: presets smoothing ksmooth..smoothSpline
- 済 (形 2): ksmooth sig-01、smoothSpline sig-01
- なし (形 0): なし
- 新しいデータ: なし (`dose-response`、`self-start-logistic` を再利用)
- 迷ったこと: ksmooth は4水準の用量反応を normal kernel・bandwidth=1 で平滑化。smoothSpline は30個の一意な dose を持つ self-start-logistic に df=5 の三次平滑化スプラインを当て、GCVでなく指定自由度を使う。
- 次: smoothing/loess


## 回 181 — smoothing (loessSmooth..ns)

- コミット: feat: presets smoothing loessSmooth..ns
- 済 (形 2): loessSmooth sig-01、ns sig-01
- なし (形 0): なし
- 新しいデータ: なし (`iris`、`self-start-logistic` を再利用)
- 迷ったこと: loessSmooth は iris の Sepal.Length→Sepal.Width を局所二次 Gaussian LOESS で平滑化。ns は一意な dose を持つ self-start-logistic に df=5 の自然三次スプライン基底を作る。
- 再開位置の訂正: loess は回177で依存例として済。TARGETS の次の未着手は loessSmooth であり、loessSmooth・ns をここで完了。次は periodicSpline。
- 次: smoothing/periodicSpline


## 回 182 — smoothing (periodicSpline..periodicSpline)

- コミット: feat: presets smoothing periodicSpline
- 済 (形 1): periodicSpline sig-01
- なし (形 0): なし
- 新しいデータ: `periodic-spline-cycle` (閉じた1周期の9点)
- 迷ったこと: 周期補間には x の昇順と両端 y の一致が必要。cosine-like な1周期を9点で固定し、y(0)=y(8)=0 を確認してから fit。
- 次: smoothing/polySpline


## 回 183 — smoothing (polySpline..pprPredict)

- コミット: feat: presets smoothing polySpline..pprPredict
- 済 (形 3): polySpline sig-01、ppr sig-02、pprPredict sig-01
- なし (形 0): なし
- 新しいデータ: なし (回182の periodic-spline-cycle、iris を再利用)
- 迷ったこと: polySpline は周期補間 fit を区分多項式へ変換。ppr は iris の Sepal.Length を3測定値で説明する formula 例 (2 ridge terms)、pprPredict は同じ3列を新しい予測行列として渡す。
- 次: smoothing/predictBasis


## 回 184 — smoothing (predictBasis..predictSpline)

- コミット: feat: presets smoothing predictBasis..predictSpline
- 済 (形 4): predictBasis sig-01、predictLoess sig-01、predictSmoothSpline sig-01、predictSpline sig-01
- なし (形 0): なし
- 新しいデータ: なし (各 fit の元データを再利用)
- 迷ったこと: 各予測関数を実際に用意済みの fit に接続。B-spline basis、LOESS、平滑化スプライン、補間スプラインの各 fit と同じ predictor 列を使って評価する。
- 次: smoothing/runmed


## 回 185 — smoothing (runmed..smoothEnds)

- コミット: feat: presets smoothing runmed..smoothEnds
- 済 (形 2): runmed sig-01、smoothEnds sig-01
- なし (形 0): なし
- 新しいデータ: `running-median-endpoints` (9点の raw と k=3 running median)
- 迷ったこと: smoothEnds は移動中央値系列の端点を平滑化するため、raw と既知の runmed 出力を同じ小データに固定。raw=[0,10,0,1,2,3,20,4,5] の k=3、endrule=keep 出力 [0,0,1,1,2,3,4,5,5] を用いる。
- 次: smoothing/splineDesign


## 回 186 — smoothing (splineDesign..splineOrder)

- コミット: feat: presets smoothing splineDesign..splineOrder
- 済 (形 3): splineDesign sig-01、splineKnots sig-01、splineOrder sig-01
- なし (形 0): なし
- 新しいデータ: なし (回182の periodic-spline-cycle を再利用)
- 迷ったこと: splineDesign は周期サイクルの x=0..8 に対し、境界を4回重ねた非減少 knot 列と ord=4 を指定。splineKnots・splineOrder は同じ periodicSpline fit のノット列・次数を取得する。
- 次: smoothing/supsmu


## 回 187 — smoothing (supsmu..tukeySmooth)

- コミット: feat: presets smoothing supsmu..tukeySmooth
- 済 (形 2): supsmu sig-01、tukeySmooth sig-01
- なし (形 0): なし
- 新しいデータ: なし (`self-start-logistic`、`monthly-seasonal-outliers` を再利用)
- 迷ったこと: supsmu は単調な logistic 応答を span=cv・bass=1 で可変スパン平滑化。Tukey smooth は外れ値を含む月次系列に3RS3R・twicing・Tukey端点規則を指定。
- 次: causal/balTab


## 監査補正 — 既存 binding 欄の復元

- `PRESETS_BRIEF.md` の許可範囲に合わせ、example 追加時に変更してしまった既存 `models` 宣言31件を、基準コミット `ce3354f` の内容へ復元した。
- 復元対象: mixed 12件、multivariate 5件、smoothing 4件、timeseries 10件。`example` 内の `models` 指定は変更していない。
- `manova` と `clm` は差分監査で確認し、既存欄の変更ではなく example の追加・更新だけだったため復元対象外。
- 件数は変更なし: 581済・24なし・155残り。
- 次: causal/balTab


## データ監査補正 — monthly-white-noise-residuals

- `PRESETS_BRIEF.md` の「データ値をプログラムで生成しない」に合わせ、seed付き乱数で作成した48値を、手で指定した固定値へ置換。符号列は既存の `monthly-residual-signs` と一致することを確認。
- 更新後の要約: n=48、mean=-0.075、range=[-1.0, 1.0]、lag1–9 の標本自己相関範囲=[-0.224, 0.196]。既存の診断例は同じ dataset ID を参照するため変更不要。


## 回 188 — causal (依存データ・モデル例の準備)

- コミット: feat: presets causal dependencies
- 済 (形 0): なし (causal の対象関数は次の回から)
- なし (形 0): なし
- 新しいデータ: `causal-balance-study` (40対象、20組の重なりを持つ処置スコア、年齢・調整変数・性別)
- 依存例の更新: `tests/glm` を `tests/lm` と同じ palmer-penguins にそろえ、媒介モデル `flipper_length_mm ~ bill_length_mm + bill_depth_mm` と、結果モデル `body_mass_g` の交互作用項を持つ例に変更。後続の媒介・調整分析が同じデータ上の2 fitを参照できるようにした。
- 迷ったこと: propensity 系は treatment と covariates のみを含む小データを分離し、媒介系は既存の palmer-penguins を再利用。結果変数を propensity covariates に混ぜない。
- 次: causal/balTab


## 回 189 — causal (balTab、weightit)

- コミット: feat: presets causal balTab and weightit
- 済 (形 2): balTab sig-01、weightit sig-01
- なし (形 0): なし
- 新しいデータ: なし (回188の causal-balance-study を再利用)
- 迷ったこと: covariates は treatment を除いた4列を明示し、balTab は weightit fit を参照。weightit は logit propensity model、ATT estimand を指定。
- 次: causal/johnsonNeyman


## 回 190 — causal (johnsonNeyman..matchWeights)

- コミット: feat: presets causal johnsonNeyman..matchWeights
- 済 (形 3): johnsonNeyman sig-01、match sig-01、matchWeights sig-01
- なし (形 0): なし
- 新しいデータ: なし (回188の causal-balance-study と palmer-penguins を再利用)
- 迷ったこと: match は明示した logit PS と20組の近接ペアを用い、ATT・1対1・0.2 SD caliper。matchWeights はその fit を直接参照。Johnson–Neyman は interaction 項を持つ lm fit と同じデータを指定。
- 次: causal/mediate


## 回 191 — causal (mediate..moderatedMediation)

- コミット: feat: presets causal mediation methods
- 済 (形 3): mediate sig-01、mediationMonteCarlo sig-01、moderatedMediation sig-01
- なし (形 0): なし
- 新しいデータ: なし (palmer-penguins を再利用)
- 迷ったこと: lm を結果モデル、Gaussian glm を媒介モデルとして同じ penguins データで fit。連続処置 bill_length_mm の比較値を40対50、調整変数 bill_depth_mm の評価値を15対18に設定。結果モデルの交互作用項により条件付き間接効果と調整効果を扱う。
- 次: causal/simSlopes


## 回 192 — causal (simSlopes..sobelTest)

- コミット: feat: presets causal simSlopes and sobelTest
- 済 (形 2): simSlopes sig-01、sobelTest sig-01
- なし (形 0): なし
- 新しいデータ: なし (palmer-penguins の2 fitを再利用)
- 迷ったこと: simSlopes は bill_length_mm × bill_depth_mm の interaction を含む lm fit を使い、平均±SDの単純傾斜と Johnson–Neyman 区間を出す。Sobel は同じ mediator/outcome fit の treatment・mediator 係数を参照。
- 次: causal/tableOneSmd


## 回 193 — causal (tableOneSmd..weightSummary)

- コミット: feat: presets causal tableOneSmd..weightSummary
- 済 (形 3): tableOneSmd sig-01、trimWeights sig-01、weightSummary sig-01
- なし (形 0): なし
- 新しいデータ: なし (causal-balance-study と weightit fit を再利用)
- 迷ったこと: tableOneSmd は年齢の群間 SMD、trimWeights は weightit の両端5%を winsorize、weightSummary は未トリム weightit の群別分布・ESS を要約。
- 次: emmeans (12)


## 回 194 — emmeans (contrast..regrid)

- コミット: feat: presets emmeans contrast..regrid
- 済 (形 12): contrast sig-01、emmConfint sig-01、emmSummary sig-01、emmTest sig-01、emtrends sig-01・sig-02・sig-03、jointTests sig-01、kenwardRoger sig-01、pairs sig-01、refGrid sig-01、regrid sig-01
- なし (形 1): emmprep sig-01 — 必須の依存先 rma の現在のバインディングでは moderators 欄が matrix 入力に限定され、emmprep が要求する moderators の一側数式と data を持つ fit を、許可された example 形式で構成できない。
- 新しいデータ: なし (palmer-penguins、longitudinal-mixed、meta-analysis-variance-data を再利用)
- 依存例: emmeans 系は既存の aov・emmeans 例と palmer-penguins、emtrends と kenwardRoger は既存 lmer 例と longitudinal-mixed を参照。
- 迷ったこと: emtrends は sig-01・sig-03 を treatment 別の単一グリッド、sig-02 を pairwise ~ treatment の一覧として区別し、trend variable は連続時点 time とした。モデルには treatment-by-time 交互作用がないため、群別傾向の推定は同じ傾きになるが、overload の入力形を実行可能な形で示す。
- 次: distributions/darcsine


## 監査補正 — emmeans 例の配置

- 回194の10ファイルで、example を overload 内ではなく export の直下に置いてしまった構文上の誤りを検出。元の回193時点の binding を基準に、各 example を対応する overload 内へ配置し直した。
- 対象: contrast、emmConfint、emmprep、emmSummary、emmTest、jointTests、kenwardRoger、pairs、refGrid、regrid。emtrends は overload ごとに example を含む形で確認。
- 回194の完了形数・対象状態に変更なし。


## 監査補正 — emmeans のモデル参照と emmprep

- 手本 `emmeans` の既存例は `species` を指定していたが、参照していた lm の例に species が含まれていなかった。既存の aov 例は同じ palmer-penguins で body_mass_g ~ species を当てはめるため、依存先を aov に変更。
- emmprep は rma の moderators を一側数式 + data で必要とする。現在の rma バインディングの moderators 欄は matrix の列選択として定義され、例から必要な数式入力を構成できない。したがって emmprep sig-01 を「なし」に変更し、誤った例を削除した。
- 回194の集計を修正: 済 606形、なし 25形、残り129形。


## 回 195 — distributions (darcsine..dnbinom)

- コミット: feat: presets distributions darcsine..dnbinom
- 済 (形 18): darcsine sig-01、dbeta sig-01、dbinom sig-01、dcauchy sig-01、dchisq sig-01、dexp sig-01、df sig-01、dgamma sig-01、dgeom sig-01、dhyper sig-01、dinvgamma sig-01、distSummary sig-01、dkumar sig-01、dlaplace sig-01、dlnorm sig-01、dlogis sig-01、dmultinom sig-01、dnbinom sig-01
- なし (形 0): なし
- 新しいデータ: なし (分布関数は値とパラメータの入力だけで例を構成)
- 迷ったこと: 連続分布の x は台の内部の値を選び、確率質量関数は整数の支持範囲内を選んだ。dhyper は m=5, n=7, k=4 に対して x=0..4、dmultinom は度数の合計12と確率重みの長さ3を一致させた。dnbinom は必須の options 内で prob を指定。
- 次: distributions/dnorm


## 回 196 — distributions (dnorm..pcauchy)

- コミット: feat: presets distributions dnorm..pcauchy
- 済 (形 18): dnorm sig-01、dpareto sig-01、dpois sig-01、dsignrank sig-01、dt sig-01、dtriang sig-01、dunif sig-01、dweibull sig-01、dwilcox sig-01、getRandomSeed sig-01、nextRNGStream sig-01、nextRNGSubStream sig-01、parcsine sig-01、pbeta sig-01、pbinom sig-01、pbirthday sig-01、pbvnorm sig-01、pcauchy sig-01
- なし (形 0): なし
- 新しいデータ: なし (分布関数は値とパラメータの入力だけで例を構成)
- 迷ったこと: dsignrank は n=6 の順位和統計量の支持範囲0..21、dwilcox は m=4・n=5 の支持範囲0..20を明示。getRandomSeed は引数なしのため空の例、nextRNGStream/nextRNGSubStream は L'Ecuyer-CMRG の7整数状態を固定入力。pbirthday は古典的な23人・365日・2人一致を指定し、pbvnorm は相関0.5の対称な長方形を指定。
- 次: distributions/pchisq


## 回 197 — distributions (pchisq..psignrank)

- コミット: feat: presets distributions pchisq..psignrank
- 済 (形 18): pchisq sig-01、pexp sig-01、pf sig-01、pgamma sig-01、pgeom sig-01、phyper sig-01、pinvgamma sig-01、pkumar sig-01、plaplace sig-01、plnorm sig-01、plogis sig-01、pmvnorm sig-01、pmvt sig-01、pnbinom sig-01、pnorm sig-01、ppareto sig-01、ppois sig-01、psignrank sig-01
- なし (形 0): なし
- 新しいデータ: なし (分布関数は値とパラメータの入力だけで例を構成)
- 迷ったこと: pgeom・phyper・psignrank は離散分布の支持範囲に沿う整数 q を指定。pmvnorm と pmvt は同じ2次元の上下限と相関0.5の正定値相関行列を使い、pmvt は自由度5を指定。Pareto・逆ガンマ・対数正規など正の台を持つ分布は正の q のみを選んだ。
- 次: distributions/pt


## 回 198 — distributions (pt..qinvgamma)

- コミット: feat: presets distributions pt..qinvgamma
- 済 (形 18): pt sig-01、ptriang sig-01、ptukey sig-01、punif sig-01、pweibull sig-01、pwilcox sig-01、qarcsine sig-01、qbeta sig-01、qbinom sig-01、qbirthday sig-01、qcauchy sig-01、qchisq sig-01、qexp sig-01、qf sig-01、qgamma sig-01、qgeom sig-01、qhyper sig-01、qinvgamma sig-01
- なし (形 0): なし
- 新しいデータ: なし (分布関数は値とパラメータの入力だけで例を構成)
- 迷ったこと: ptukey は平均数4・自由度20、pwilcox は標本サイズ4と5の順位和の支持範囲、qhyper は m=5・n=7・k=4 の超幾何分布を指定。qbirthday は23人の確率を求める関数に対し、逆関数として確率0.5・365クラス・2人一致を指定。
- 次: distributions/psmirnov (TARGETS の表順を再確認して訂正)


## 回 199 — distributions (psmirnov..qweibull)

- コミット: feat: presets distributions psmirnov..qweibull
- 済 (形 18): psmirnov sig-01、qkumar sig-01、qlaplace sig-01、qlnorm sig-01、qlogis sig-01、qmvnorm sig-01、qmvt sig-01、qnbinom sig-01、qnorm sig-01、qpareto sig-01、qpois sig-01、qsignrank sig-01、qsmirnov sig-01、qt sig-01、qtriang sig-01、qtukey sig-01、qunif sig-01、qweibull sig-01
- なし (形 0): なし
- 新しいデータ: なし (分布関数は値とパラメータの入力だけで例を構成)
- 迷ったこと: psmirnov・qsmirnov は同じ標本サイズ [4,5]、同点なしの2標本Smirnov分布を使用。qmvnorm・qmvt は相関0.5の2次元相関行列を指定し、両側確率0.95で等座標分位点を求める。qsignrank は n=6 の支持範囲を踏まえた確率を指定。
- 次: distributions/qwilcox


## 回 200 — distributions (qwilcox..rmultinom)

- コミット: feat: presets distributions qwilcox..rmultinom
- 済 (形 18): qwilcox sig-01、r2dtable sig-01、rarcsine sig-01、rbeta sig-01、rbinom sig-01、rcauchy sig-01、rchisq sig-01、rexp sig-01、rf sig-01、rgamma sig-01、rgeom sig-01、rhyper sig-01、rinvgamma sig-01、rkumar sig-01、rlaplace sig-01、rlnorm sig-01、rlogis sig-01、rmultinom sig-01
- なし (形 0): なし
- 新しいデータ: なし (確率・乱数関数は数値入力だけで例を構成)
- 迷ったこと: r2dtable は行合計50・列合計50を一致させた2×2表を3個生成。rhyper は m=5・n=7・k=4、rmultinom は度数合計12と確率重み3個を一致させた。乱数生成関数は出力数5と有効なパラメータを指定し、固定シードには依存させない。
- 次: distributions/rnbinom


## 回 201 — distributions (rnbinom..setSeed)

- コミット: feat: presets distributions rnbinom..setSeed
- 済 (形 16): rnbinom sig-01、RNGkind sig-01、rnorm sig-01、rpareto sig-01、rpois sig-01、rsignrank sig-01、rsmirnov sig-01、rt sig-01、rtriang sig-01、runif sig-01、rweibull sig-01、rwilcox sig-01、sample sig-01、sampleInt sig-01、setRandomSeed sig-01、setSeed sig-01
- なし (形 0): なし
- 新しいデータ: なし (乱数生成・抽出関数は数値入力だけで例を構成。sample は既存 palmer-penguins の bill_length_mm を抽出対象に使用)
- 迷ったこと: r2dtable は周辺合計を一致させ、rsmirnov は同点なしの2標本を指定。RNGkind と setRandomSeed は有効な L'Ecuyer-CMRG 状態を用いる。sample は bill_length_mm から非復元抽出し、sampleInt は0..9から4個を抽出。
- 次: distributions の次の未着手項目を TARGETS で確認


## 回 202 — regression (modelTables)

- コミット: feat: presets regression modelTables
- 済 (形 1): modelTables sig-01
- なし (形 0): なし
- 新しいデータ: なし (palmer-penguins を再利用)
- 依存例の補正: modelTables は因子項の表を作るため、既存 lm 例に species の主効果を追加。元の連続予測変数と交互作用項は保持し、既存の因果分析などの依存例を壊さない。
- 迷ったこと: modelTables は同じ palmer-penguins データの lm fit と data を参照し、species の効果表を指定。データは不均衡なので標準誤差は要求しない。
- 次: 全体監査 (PRESETS_LOG と TARGETS の部分完了・残り形を照合)


## 監査補正 — 既存例の状態再確認

- `tests/auc.js` の sig-01 には現在 roc 依存例が存在し、以前の「なし」記録は古くなっていたため完了へ再分類。
- `tests/mcnemarTest.js` の sig-01 には現在 matched-binary-tests の対応列例が存在し、回0の「残した形」は解消済みと確認。
- `TARGETS.md` はファイル単位の状態欄で部分的な「なし」を表現できていなかった。glmnetCoef、glmnetPredict、rqAnova、thetaMd、thetaMl、thetaMm、glmerAnova、lmerAnova を「一部」に変更し、形ごとの状態は PRESETS_LOG を正とする。
- 既存の none 記録には依存関数など TARGETS の状態と対応しない項目があり、全体の残り1形の所在は次の監査で確定する。


## 監査補正 — 最終集計と部分完了の表示

- `TARGETS.md` は1ファイル1状態のため、複数形の一部だけが「なし」のファイルを「済」と表示していた。ansariTest と aovSummary も、既存の済形となし形が混在するため「一部」に変更。
- 部分完了8ファイル (glmnetCoef、glmnetPredict、rqAnova、thetaMd、thetaMl、thetaMm、glmerAnova、lmerAnova) に加え、ansariTest・aovSummary を「一部」として明示。形ごとの内訳は回ごとの記録を正とする。
- 以前「なし」と記録した auc sig-01 と、回0で残した mcnemarTest sig-01 は、現在の binding に実行可能な example が存在することを確認。いずれも完了へ再分類。
- 全760形の最終内訳: 済735形 (手本8形を含む)、なし25形、残り0形。新しいデータの追加・変更は今回なし。


## 内容監査 1 — distributions（124形）

- 対象: `src/generated/bindings/distributions/` の全124形。
- 方法: 各 binding の example を個別に読み、必須引数・パラメータの値域・確率や度数の整合・分布の台・行列条件を静的に確認。特別な入力を要する関数は下表に個別の根拠を記録。
- 結果: 124形すべて静的確認済み。現時点で修正を要する問題は検出していない。
- 制約: `PRESETS_BRIEF.md` 6節に従い、テスト・関数実行は行っていない。したがって実行成功を保証する記録ではない。

| 関数 | 形 | 判定 | 個別確認メモ |
|---|---|---|---|
| `darcsine` | sig-01 | 妥当 | 評価点が分布の台に入り、形状・尺度・率・自由度・確率パラメータが有効。 |
| `dbeta` | sig-01 | 妥当 | 評価点が分布の台に入り、形状・尺度・率・自由度・確率パラメータが有効。 |
| `dbinom` | sig-01 | 妥当 | 評価点が分布の台に入り、形状・尺度・率・自由度・確率パラメータが有効。 |
| `dcauchy` | sig-01 | 妥当 | 評価点が分布の台に入り、形状・尺度・率・自由度・確率パラメータが有効。 |
| `dchisq` | sig-01 | 妥当 | 評価点が分布の台に入り、形状・尺度・率・自由度・確率パラメータが有効。 |
| `dexp` | sig-01 | 妥当 | 評価点が分布の台に入り、形状・尺度・率・自由度・確率パラメータが有効。 |
| `df` | sig-01 | 妥当 | 評価点が分布の台に入り、形状・尺度・率・自由度・確率パラメータが有効。 |
| `dgamma` | sig-01 | 妥当 | 評価点が分布の台に入り、形状・尺度・率・自由度・確率パラメータが有効。 |
| `dgeom` | sig-01 | 妥当 | 評価点が分布の台に入り、形状・尺度・率・自由度・確率パラメータが有効。 |
| `dhyper` | sig-01 | 妥当 | 超幾何分布の母集団・抽出数・評価点が可能範囲内。 |
| `dinvgamma` | sig-01 | 妥当 | 評価点が分布の台に入り、形状・尺度・率・自由度・確率パラメータが有効。 |
| `dkumar` | sig-01 | 妥当 | 評価点が分布の台に入り、形状・尺度・率・自由度・確率パラメータが有効。 |
| `dlaplace` | sig-01 | 妥当 | 評価点が分布の台に入り、形状・尺度・率・自由度・確率パラメータが有効。 |
| `dlnorm` | sig-01 | 妥当 | 評価点が分布の台に入り、形状・尺度・率・自由度・確率パラメータが有効。 |
| `dlogis` | sig-01 | 妥当 | 評価点が分布の台に入り、形状・尺度・率・自由度・確率パラメータが有効。 |
| `dmultinom` | sig-01 | 妥当 | 度数 [3,4,5] の合計12と確率重み [0.2,0.3,0.5] の合計1が整合。 |
| `dnbinom` | sig-01 | 妥当 | 評価点が分布の台に入り、形状・尺度・率・自由度・確率パラメータが有効。 |
| `dnorm` | sig-01 | 妥当 | 評価点が分布の台に入り、形状・尺度・率・自由度・確率パラメータが有効。 |
| `dpareto` | sig-01 | 妥当 | 評価点が分布の台に入り、形状・尺度・率・自由度・確率パラメータが有効。 |
| `dpois` | sig-01 | 妥当 | 評価点が分布の台に入り、形状・尺度・率・自由度・確率パラメータが有効。 |
| `dsignrank` | sig-01 | 妥当 | 符号付順位統計量の評価点が n=6 の最大値21以下。 |
| `dt` | sig-01 | 妥当 | 評価点が分布の台に入り、形状・尺度・率・自由度・確率パラメータが有効。 |
| `dtriang` | sig-01 | 妥当 | 評価点が分布の台に入り、形状・尺度・率・自由度・確率パラメータが有効。 |
| `dunif` | sig-01 | 妥当 | 評価点が分布の台に入り、形状・尺度・率・自由度・確率パラメータが有効。 |
| `dweibull` | sig-01 | 妥当 | 評価点が分布の台に入り、形状・尺度・率・自由度・確率パラメータが有効。 |
| `dwilcox` | sig-01 | 妥当 | 順位和統計量の評価点が m=4,n=5 の最大値20以下。 |
| `parcsine` | sig-01 | 妥当 | 累積確率の評価点が有効な台にあり、分布パラメータが有効。 |
| `pbeta` | sig-01 | 妥当 | 累積確率の評価点が有効な台にあり、分布パラメータが有効。 |
| `pbinom` | sig-01 | 妥当 | 累積確率の評価点が有効な台にあり、分布パラメータが有効。 |
| `pbirthday` | sig-01 | 妥当 | 人数23、365クラス、2人一致の誕生日問題として整合。 |
| `pbvnorm` | sig-01 | 妥当 | 2次元の上下限が順序どおりで、相関 rho=0.5 は有効範囲内。 |
| `pcauchy` | sig-01 | 妥当 | 累積確率の評価点が有効な台にあり、分布パラメータが有効。 |
| `pchisq` | sig-01 | 妥当 | 累積確率の評価点が有効な台にあり、分布パラメータが有効。 |
| `pexp` | sig-01 | 妥当 | 累積確率の評価点が有効な台にあり、分布パラメータが有効。 |
| `pf` | sig-01 | 妥当 | 累積確率の評価点が有効な台にあり、分布パラメータが有効。 |
| `pgamma` | sig-01 | 妥当 | 累積確率の評価点が有効な台にあり、分布パラメータが有効。 |
| `pgeom` | sig-01 | 妥当 | 累積確率の評価点が有効な台にあり、分布パラメータが有効。 |
| `phyper` | sig-01 | 妥当 | 母集団個数5・7、抽出数4、評価点が可能範囲内。 |
| `pinvgamma` | sig-01 | 妥当 | 累積確率の評価点が有効な台にあり、分布パラメータが有効。 |
| `pkumar` | sig-01 | 妥当 | 累積確率の評価点が有効な台にあり、分布パラメータが有効。 |
| `plaplace` | sig-01 | 妥当 | 累積確率の評価点が有効な台にあり、分布パラメータが有効。 |
| `plnorm` | sig-01 | 妥当 | 累積確率の評価点が有効な台にあり、分布パラメータが有効。 |
| `plogis` | sig-01 | 妥当 | 累積確率の評価点が有効な台にあり、分布パラメータが有効。 |
| `pmvnorm` | sig-01 | 妥当 | 2次元の上下限が順序どおりで、相関行列は対称・正定値。 |
| `pmvt` | sig-01 | 妥当 | 2次元の上下限が順序どおりで、相関行列は対称・正定値。 |
| `pnbinom` | sig-01 | 妥当 | 累積確率の評価点が有効な台にあり、分布パラメータが有効。 |
| `pnorm` | sig-01 | 妥当 | 累積確率の評価点が有効な台にあり、分布パラメータが有効。 |
| `ppareto` | sig-01 | 妥当 | 累積確率の評価点が有効な台にあり、分布パラメータが有効。 |
| `ppois` | sig-01 | 妥当 | 累積確率の評価点が有効な台にあり、分布パラメータが有効。 |
| `psignrank` | sig-01 | 妥当 | n=6 の符号付順位統計量の評価範囲内。 |
| `psmirnov` | sig-01 | 妥当 | 2標本サイズ [4,5] と両側検定の指定が整合。 |
| `pt` | sig-01 | 妥当 | 累積確率の評価点が有効な台にあり、分布パラメータが有効。 |
| `ptriang` | sig-01 | 妥当 | 累積確率の評価点が有効な台にあり、分布パラメータが有効。 |
| `ptukey` | sig-01 | 妥当 | 累積確率の評価点が有効な台にあり、分布パラメータが有効。 |
| `punif` | sig-01 | 妥当 | 累積確率の評価点が有効な台にあり、分布パラメータが有効。 |
| `pweibull` | sig-01 | 妥当 | 累積確率の評価点が有効な台にあり、分布パラメータが有効。 |
| `pwilcox` | sig-01 | 妥当 | m=4,n=5 の順位和統計量の範囲内。 |
| `qarcsine` | sig-01 | 妥当 | 分位点確率がすべて0と1の間にあり、分布パラメータが有効。 |
| `qbeta` | sig-01 | 妥当 | 分位点確率がすべて0と1の間にあり、分布パラメータが有効。 |
| `qbinom` | sig-01 | 妥当 | 分位点確率がすべて0と1の間にあり、分布パラメータが有効。 |
| `qbirthday` | sig-01 | 妥当 | 一致確率0.5、365クラス、2人一致の指定が整合。 |
| `qcauchy` | sig-01 | 妥当 | 分位点確率がすべて0と1の間にあり、分布パラメータが有効。 |
| `qchisq` | sig-01 | 妥当 | 分位点確率がすべて0と1の間にあり、分布パラメータが有効。 |
| `qexp` | sig-01 | 妥当 | 分位点確率がすべて0と1の間にあり、分布パラメータが有効。 |
| `qf` | sig-01 | 妥当 | 分位点確率がすべて0と1の間にあり、分布パラメータが有効。 |
| `qgamma` | sig-01 | 妥当 | 分位点確率がすべて0と1の間にあり、分布パラメータが有効。 |
| `qgeom` | sig-01 | 妥当 | 分位点確率がすべて0と1の間にあり、分布パラメータが有効。 |
| `qhyper` | sig-01 | 妥当 | 超幾何分布の母集団・抽出数が有効。 |
| `qinvgamma` | sig-01 | 妥当 | 分位点確率がすべて0と1の間にあり、分布パラメータが有効。 |
| `qkumar` | sig-01 | 妥当 | 分位点確率がすべて0と1の間にあり、分布パラメータが有効。 |
| `qlaplace` | sig-01 | 妥当 | 分位点確率がすべて0と1の間にあり、分布パラメータが有効。 |
| `qlnorm` | sig-01 | 妥当 | 分位点確率がすべて0と1の間にあり、分布パラメータが有効。 |
| `qlogis` | sig-01 | 妥当 | 分位点確率がすべて0と1の間にあり、分布パラメータが有効。 |
| `qmvnorm` | sig-01 | 妥当 | 確率0.95と対称・正定値の相関行列を指定。 |
| `qmvt` | sig-01 | 妥当 | 確率0.95と対称・正定値の相関行列を指定。 |
| `qnbinom` | sig-01 | 妥当 | 分位点確率がすべて0と1の間にあり、分布パラメータが有効。 |
| `qnorm` | sig-01 | 妥当 | 分位点確率がすべて0と1の間にあり、分布パラメータが有効。 |
| `qpareto` | sig-01 | 妥当 | 分位点確率がすべて0と1の間にあり、分布パラメータが有効。 |
| `qpois` | sig-01 | 妥当 | 分位点確率がすべて0と1の間にあり、分布パラメータが有効。 |
| `qsignrank` | sig-01 | 妥当 | n=6 の符号付順位統計量の分位点として有効。 |
| `qsmirnov` | sig-01 | 妥当 | 分位点確率がすべて0と1の間にあり、分布パラメータが有効。 |
| `qt` | sig-01 | 妥当 | 分位点確率がすべて0と1の間にあり、分布パラメータが有効。 |
| `qtriang` | sig-01 | 妥当 | 分位点確率がすべて0と1の間にあり、分布パラメータが有効。 |
| `qtukey` | sig-01 | 妥当 | 分位点確率がすべて0と1の間にあり、分布パラメータが有効。 |
| `qunif` | sig-01 | 妥当 | 分位点確率がすべて0と1の間にあり、分布パラメータが有効。 |
| `qweibull` | sig-01 | 妥当 | 分位点確率がすべて0と1の間にあり、分布パラメータが有効。 |
| `qwilcox` | sig-01 | 妥当 | m=4,n=5 の順位和統計量の分位点として有効。 |
| `r2dtable` | sig-01 | 妥当 | 2×2表の行合計50・列合計50が一致し、3表を生成。 |
| `rarcsine` | sig-01 | 妥当 | 生成数5と分布パラメータが有効。 |
| `rbeta` | sig-01 | 妥当 | 生成数5と分布パラメータが有効。 |
| `rbinom` | sig-01 | 妥当 | 生成数5と分布パラメータが有効。 |
| `rcauchy` | sig-01 | 妥当 | 生成数5と分布パラメータが有効。 |
| `rchisq` | sig-01 | 妥当 | 生成数5と分布パラメータが有効。 |
| `rexp` | sig-01 | 妥当 | 生成数5と分布パラメータが有効。 |
| `rf` | sig-01 | 妥当 | 生成数5と分布パラメータが有効。 |
| `rgamma` | sig-01 | 妥当 | 生成数5と分布パラメータが有効。 |
| `rgeom` | sig-01 | 妥当 | 生成数5と分布パラメータが有効。 |
| `rhyper` | sig-01 | 妥当 | 白5・黒7から4個を非復元抽出する設定。 |
| `rinvgamma` | sig-01 | 妥当 | 生成数5と分布パラメータが有効。 |
| `rkumar` | sig-01 | 妥当 | 生成数5と分布パラメータが有効。 |
| `rlaplace` | sig-01 | 妥当 | 生成数5と分布パラメータが有効。 |
| `rlnorm` | sig-01 | 妥当 | 生成数5と分布パラメータが有効。 |
| `rlogis` | sig-01 | 妥当 | 生成数5と分布パラメータが有効。 |
| `rmultinom` | sig-01 | 妥当 | 試行数12と確率 [0.2,0.3,0.5] の合計1が整合。 |
| `rnbinom` | sig-01 | 妥当 | 生成数5と分布パラメータが有効。 |
| `rnorm` | sig-01 | 妥当 | 生成数5と分布パラメータが有効。 |
| `rpareto` | sig-01 | 妥当 | 生成数5と分布パラメータが有効。 |
| `rpois` | sig-01 | 妥当 | 生成数5と分布パラメータが有効。 |
| `rsignrank` | sig-01 | 妥当 | n=6 の符号付順位分布から5個を生成。 |
| `rsmirnov` | sig-01 | 妥当 | 2標本サイズ [4,5]、両側統計量の生成として有効。 |
| `rt` | sig-01 | 妥当 | 生成数5と分布パラメータが有効。 |
| `rtriang` | sig-01 | 妥当 | 生成数5と分布パラメータが有効。 |
| `runif` | sig-01 | 妥当 | 生成数5と分布パラメータが有効。 |
| `rweibull` | sig-01 | 妥当 | 生成数5と分布パラメータが有効。 |
| `rwilcox` | sig-01 | 妥当 | m=4,n=5 の順位和分布から5個を生成。 |
| `distSummary` | sig-01 | 妥当 | 標準正規分布を指定し、平均0・標準偏差1の分布要約として整合。 |
| `getRandomSeed` | sig-01 | 妥当 | 引数なしの状態照会関数として空の example を指定。 |
| `nextRNGStream` | sig-01 | 妥当 | L'Ecuyer-CMRG の7要素状態ベクトルを指定。 |
| `nextRNGSubStream` | sig-01 | 妥当 | L'Ecuyer-CMRG の7要素状態ベクトルを指定。 |
| `RNGkind` | sig-01 | 妥当 | L'Ecuyer-CMRG と Rejection の組合せを指定。 |
| `sample` | sig-01 | 妥当 | 既存 palmer-penguins の bill_length_mm を5件、非復元抽出。列と標本数が整合。 |
| `sampleInt` | sig-01 | 妥当 | 母集団サイズ10から4件を非復元抽出。 |
| `setRandomSeed` | sig-01 | 妥当 | L'Ecuyer-CMRG の7要素状態ベクトルを指定。 |
| `setSeed` | sig-01 | 妥当 | 正の整数シードを指定。 |


## 内容監査 2 — emmeans とモデル依存例（16形）

- 対象: emmeans の実例13形、依存する mixed/lmer・tests/lm、regression/modelTables の計16形。
- 確認: モデルの種類、データセットの一致、参照列の存在、因子・連続変数の尺度、各処理の用途を照合。
- 問題と修正: `longitudinal-mixed` の `time` は整数だが、データカタログの初期尺度が nominal。emtrends は数値共変量の傾きを推定するため、lmer の example に `columnRoles: { time: 'continuous' }` を追加した。これにより emtrends の3形が参照する fit の時間変数を連続量として扱う。
- 修正コミット: `44f2a84a2b35814430a3d0e8e467148c1e187311`。
- 結果: 下表の16形を確認。修正対象は修正後の定義を再読して確認。テスト実行は行っていない。

| ファイル | 形 | 判定 | 個別確認メモ |
|---|---|---|---|
| `emmeans/contrast.js` | sig-01 | 妥当 | 同一 palmer-penguins 上の emmeans 結果に pairwise contrast を適用。 |
| `emmeans/emmConfint.js` | sig-01 | 妥当 | 同一 emmeans 結果の信頼区間、level=0.95。 |
| `emmeans/emmeans.js` | sig-03 | 妥当 | aov の species 主効果から種別の body_mass_g 周辺平均を推定。 |
| `emmeans/emmSummary.js` | sig-01 | 妥当 | 同一 emmeans 結果を要約し、信頼水準0.95を指定。 |
| `emmeans/emmTest.js` | sig-01 | 妥当 | 同一 emmeans 結果に対する検定。 |
| `emmeans/emtrends.js` | sig-01 | 修正済 | longitudinal-mixed の time を傾き変数にする。依存 lmer の time が初期尺度 nominal だったため columnRoles で continuous に修正。 |
| `emmeans/emtrends.js` | sig-02 | 修正済 | pairwise ~ treatment の傾向グリッド。依存 lmer の time 尺度を continuous に修正。 |
| `emmeans/emtrends.js` | sig-03 | 修正済 | 明示的 treatment specs と time 傾き。依存 lmer の time 尺度を continuous に修正。 |
| `emmeans/jointTests.js` | sig-01 | 妥当 | palmer-penguins の lm fit に対するモデル項の同時検定。 |
| `emmeans/kenwardRoger.js` | sig-01 | 妥当 | longitudinal-mixed の lmer fit に対する小標本自由度近似。 |
| `emmeans/pairs.js` | sig-01 | 妥当 | 同一 emmeans 結果のペア比較。 |
| `emmeans/refGrid.js` | sig-01 | 妥当 | palmer-penguins の lm fit から参照グリッドを構築。 |
| `emmeans/regrid.js` | sig-01 | 妥当 | 正の body_mass_g の周辺平均を log 尺度に再グリッド化。 |
| `mixed/lmer.js` | sig-01 | 修正済 | longitudinal-mixed の outcome ~ time + treatment + (1|subject_id)。time の実値は0..4だが初期尺度 nominal のため、columnRoles で continuous を明示。 |
| `regression/modelTables.js` | sig-01 | 妥当 | 同じ palmer-penguins の lm fit から nominal な species 効果表を作成。 |
| `tests/lm.js` | sig-01 | 妥当 | modelTables の依存 fit。連続測定値と species の因子項を含み、交互作用も保持。 |


## 最終内容監査 — 全760形を個別確認

- 対象: `TARGETS.md` の711ファイル・760形すべて。各形を1行ずつ記録し、example の有無にかかわらず判定した。
- 方法: binding の example と overload の入力欄、DATASETS の列名・型・尺度、該当する metadata、依存 fit のデータ・応答・説明変数、統計手法の前提、パラメータの値域を照合。修正したものは修正後の定義を再読した。
- 結果: 妥当（静的）729形、保留4形、例なし27形。保留4形は causal の weightit/balTab およびそれらに依存する trimWeights/weightSummary。理由は binding.columns の covariates mapping 欠落で、PRESETS_BRIEF 1節が example 以外の欄の変更を禁じるため、ここでは修正せず別作業として明示した。
- 実行制約: PRESETS_BRIEF 6節に従い、テスト・関数実行は一切行っていない。したがって「妥当」は静的確認の判定であり、実行成功の保証ではない。
- 新規データ: `diagnostic-accuracy-table` を1件追加。基準陽性/陰性各50例、TP=45、FN=5、FP=10、TN=40。感度0.90、特異度0.80。独立性を仮定する検定・オッズ比に使う `independent-proportion-table` とは異なり、診断精度の基準表として作成。

### 全形の判定一覧

| ファイル | 形 | 判定 | 個別確認・保留理由 |
|---|---|---|---|
| `tests/add1.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/adTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/anova.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/Anova.upper.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/ansariTest.js` | sig-02 | 妥当（静的） | 同じ中央値0、異なる散布度、重複値なしの2標本を追加。 |
| `tests/ansariTest.js` | sig-01 | 妥当（静的） | 同じ中央値0、異なる散布度、重複値なしの2標本を追加。 |
| `tests/aov.js` | sig-02 | 妥当（静的） | lm との入れ子比較で完全ケースが一致するよう、aov 側にも bill_length_mm・flipper_length_mm・bill_depth_mm・species を指定。 |
| `tests/aovEz.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/aovSummary.js` | sig-01 | なし | 層別 (Error strata) fit を作る式の例がなく、依存 aov の例も通常のモデル。 |
| `tests/aovSummary.js` | sig-02 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/aovSummary.js` | sig-03 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/auc.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/bartlettTest.js` | sig-02 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/baujat.js` | sig-01 | 妥当（静的） | 依存 metagen fit と同じ meta-regression 組み込みデータを使用。 |
| `tests/binomCI.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/binomDiffCI.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/binomDiffEquivalenceTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/binomRatioCI.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/blandAltman.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/blandAltmanRegression.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/blandAltmanRepeated.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/bootTTOST.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/boschlooTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/brunnerMunzelTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/ciAuc.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/ciCoords.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/clogit.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/cochranQTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/coefci.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/coeftest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/cohenES.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/cohenES.js` | sig-02 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/cohensD.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/confint.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/confintRma.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/confintRmaMv.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/coords.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/corTest.js` | sig-02 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/covRoc.js` | sig-01 | なし | 異なる2つの ROC 結果が必要だが、同じ roc 例を2回使っても共分散推定の意味がない。別マーカーの独立 fit を事前指定できない。 |
| `tests/coxEquality.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/coxEquivalence.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/coxNis.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/coxph.js` | sig-02 | 妥当（手本・静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/coxph.js` | sig-02/strata | 妥当（手本・静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/coxphResiduals.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/coxZph.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/cronbachAlpha.js` | sig-01 | 妥当（静的） | 異なる花形質ではなく、同一科目の3時点成績 G1/G2/G3 を尺度項目として使用。 |
| `tests/crr.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/cuminc.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/cvmTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/decompDesign.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/diagnosticTests.js` | sig-01 | 妥当（静的） | before/after 治療表ではなく、基準疾患状態×指標検査結果の 2×2 合成表を使用。 |
| `tests/discomb.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/drop1.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/dscfAllPairsTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/dunnettTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/dunnTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/epiSsequb.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/epiSsequc.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/epiSsninfb.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/epiSsninfc.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/epiSssimpleestb.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/epiSssimpleestc.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/epiSssupb.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/epiSssupc.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/epsilonSquared.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/escalc.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/esH.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/esW1.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/esW2.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/etaSquared.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/extractAIC.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/factanal.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/flignerTest.js` | sig-02 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/frdAllPairsConoverTest.js` | sig-01 | 妥当（静的） | 二値反復応答を避け、同一対象の連続2測定 method_a/method_b を使用。 |
| `tests/frdAllPairsConoverTest.js` | sig-02 | 妥当（静的） | 二値反復応答を避け、同一対象の連続2測定 method_a/method_b を使用。 |
| `tests/frdAllPairsNemenyiTest.js` | sig-01 | 妥当（静的） | 二値反復応答を避け、同一対象の連続2測定 method_a/method_b を使用。 |
| `tests/frdAllPairsNemenyiTest.js` | sig-02 | 妥当（静的） | 二値反復応答を避け、同一対象の連続2測定 method_a/method_b を使用。 |
| `tests/frdManyOneNemenyiTest.js` | sig-01 | 妥当（静的） | 二値反復応答を避け、同一対象の連続2測定 method_a/method_b を使用。 |
| `tests/frdManyOneNemenyiTest.js` | sig-02 | 妥当（静的） | 二値反復応答を避け、同一対象の連続2測定 method_a/method_b を使用。 |
| `tests/free1way.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/free1wayConfint.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/free1waySummary.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/friedmanTest.js` | sig-01 | 妥当（静的） | 行列形は連続2測定、long形は matched_set 内の連続 risk_score を使用。 |
| `tests/friedmanTest.js` | sig-02 | 妥当（静的） | 行列形は連続2測定、long形は matched_set 内の連続 risk_score を使用。 |
| `tests/gamesHowellTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/genqInterval.js` | sig-01 | 妥当（静的） | 同じ長さの y/v/a を直接指定し、a は正の逆分散重み、level=0.95。 |
| `tests/glhtDunnett.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/glm.js` | sig-01 | 妥当（静的） | glm の mediator fit と GLM 診断依存を palmer-penguins の Gaussian model に統一。mediate の lm outcome fit と同一データで response/mediator が整合。 |
| `tests/glmAnova.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/glmConfint.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/glmCooksDistance.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/glmCovratio.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/glmDfbeta.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/glmDfbetas.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/glmDffits.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/glmHatvalues.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/glmInfluence.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/glmInfluenceMeasures.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/glmPredict.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/glmResiduals.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/glmRstandard.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/glmRstudent.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/glmSummary.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/goodmanKruskalGamma.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/grubbsTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/gsdesignBinomial.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/gsdesignNormal.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/gsdesignSurvival.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/gTest.js` | sig-01 | 妥当（静的） | 対応あり before/after 表を避け、独立2群の成功・非成功表を使用。 |
| `tests/gTest.js` | sig-01/table | 妥当（静的） | 対応あり before/after 表を避け、独立2群の成功・非成功表を使用。 |
| `tests/hedgesG.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/heterogeneityIntervals.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/icc.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/ICC.upper.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/jonckheereTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/kappa2.js` | sig-01 | 妥当（静的） | ratings 列ではない誤った levels override を除去し、データセットの列別 levels を使用。 |
| `tests/kappamFleiss.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/kendallW.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/kruskalTest.js` | sig-02 | 妥当（手本・静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/ksTest.js` | sig-02 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/kwAllPairsConoverTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/kwAllPairsDunnTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/kwAllPairsNemenyiTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/kwManyOneConoverTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/kwManyOneDunnTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/lblTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/leveneTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/lillieTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/lm.js` | sig-01 | 妥当（手本・静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/lmCooksDistance.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/lmCovratio.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/lmDfbeta.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/lmDfbetas.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/lmDffits.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/lmHatvalues.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/lmInfluence.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/lmInfluenceMeasures.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/lmRstandard.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/lmRstudent.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/logTOST.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/manyOneUTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/mcnemarSampleSize.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/mcnemarTest.js` | sig-01 | 妥当（静的） | 入力 path 名 x/y ではなく実列名でなかった levels override を除去し、データセットの二値 levels を使用。 |
| `tests/mcnemarTest.js` | sig-01/table | 妥当（静的） | 入力 path 名 x/y ではなく実列名でなかった levels override を除去し、データセットの二値 levels を使用。 |
| `tests/mcreg.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/metabias.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/metabin.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/metacont.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/metacor.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/metacum.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/metagen.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/metainc.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/metainf.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/metamean.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/metaprop.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/metapropGlmm.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/metarate.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/metareg.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/modelMatrix.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/moodTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/moodTest.js` | sig-02 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/multiclassRoc.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/naResid.js` | sig-01 | なし | fit が除外した行を復元するには、その fit の完全ケース数に対応する値ベクトルが必要。現在の lm/glm/coxph 例と整合する値列を例から構成できない。 |
| `tests/netcomb.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/netconnection.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/netleague.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/netmeasures.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/netmeta.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/netposet.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/netrank.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/netsplit.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/numDEpi.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/oddsRatio.js` | sig-01 | 妥当（静的） | 対応あり before/after 表を避け、独立2群の 2×2 表を使用。 |
| `tests/omega.js` | sig-01 | 妥当（静的） | 同一科目の3時点成績 G1/G2/G3 を項目行列として使用。 |
| `tests/omegaSquared.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/onewayTest.js` | sig-02 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/pAdjust.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/pageTest.js` | sig-01 | 妥当（静的） | 二値反復応答を避けて連続測定を使用し、long 形の levels は実列 case に対応。 |
| `tests/pageTest.js` | sig-02 | 妥当（静的） | 二値反復応答を避けて連続測定を使用し、long 形の levels は実列 case に対応。 |
| `tests/pageTest.js` | sig-03 | 妥当（静的） | 二値反復応答を避けて連続測定を使用し、long 形の levels は実列 case に対応。 |
| `tests/pairwisePropTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/pairwiseTTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/pairwiseWilcoxTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/partialR.js` | sig-01 | 妥当（静的） | 学生成績 G1/G2 と欠席数を使い、成績間の偏相関を欠席数で調整。 |
| `tests/pearsonTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/pgrubbs.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/ph2simon.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/ph2single.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/poissonTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/polychor.js` | sig-02 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/polychor.js` | sig-04 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/polyserial.js` | sig-02 | 妥当（静的） | 連続 G1 と順序 studytime を組み合わせ、polyserial の変数型要件に合わせた。 |
| `tests/powerAnovaTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/powerCT.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/powerEpi.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/powerEpiInt.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/powerFree1wayTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/powerPaired2x2.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/powerPropTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/powerRocTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/powerRocTest.js` | sig-02 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/powerRocTest.js` | sig-03 | なし | 異なる2つの ROC 結果が必要だが、同じ roc 例を2回使っても検出力計算として意味がない。 |
| `tests/powerStratify.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/powerTTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/predict.js` | sig-01 | なし | 既存 lm fit は因子 species と交互作用を含む。必要なモデル行列を作れない単純な数値 matrix では列構成が一致しない。 |
| `tests/predict.js` | sig-01/data | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/predictCrr.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/predictRma.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/predictRmaMv.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/profileRmaMv.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/propTest.js` | sig-01 | 妥当（静的） | 対応あり before/after 表を避け、独立2群の成功・非成功表を使用。 |
| `tests/propTest.js` | sig-01/table | 妥当（静的） | 対応あり before/after 表を避け、独立2群の成功・非成功表を使用。 |
| `tests/propTrendTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/pWeightedChisq.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/pwr2p2nTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/pwr2pTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/pwrAnovaTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/pwrChisqTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/pwrF2Test.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/pwrNormTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/pwrPTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/pwrRTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/pwrT2nTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/pwrTTest.js` | sig-01 | 妥当（手本・静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/qgrubbs.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/quadeTest.js` | sig-01 | 妥当（静的） | 二値反復応答を避け、連続の対応測定を使用。 |
| `tests/quadeTest.js` | sig-02 | 妥当（静的） | 二値反復応答を避け、連続の対応測定を使用。 |
| `tests/ranktest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/ranktest.js` | sig-01/fit | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/regtest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/regtest.js` | sig-01/fit | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/rfree1way.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/rma.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/rma.js` | sig-01/escalc | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/rmaGlmm.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/rmaMh.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/rmaMv.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/rmaMv.js` | sig-01/variances | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/rmaPeto.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/rmst2.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/robustRma.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/roc.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/roc.js` | sig-02 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/rocTest.js` | sig-01 | なし | 異なる2つの ROC 結果が必要だが、同じ roc 例を2回使っても比較として意味がない。 |
| `tests/rocTest.js` | sig-02 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/scheffePostHoc.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/scheffeTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/selectionDesign.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/seSpPPVNPV.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/sfTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/shapiroTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/shirleyWilliamsTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/smoothRoc.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/ssizeCT.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/ssizeEpi.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/ssizePaired2x2.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/ssizeStratify.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/step.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/stepAIC.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/stuartMaxwellTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/survdiff.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/survfit.js` | sig-02 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/survfit.js` | sig-03 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/survfitCoxph.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/survfitCoxph.js` | sig-02 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/survivalROC.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/survreg.js` | sig-02 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/survregPredict.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/survregResiduals.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/survSplit.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/tamhaneT2Test.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/timepoints.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/timeROC.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/timeROCAucCurve.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/timeROCAucDiff.js` | sig-01 | なし | 同一対象・同一時点で異なるマーカーから作った timeROC 結果が2つ必要。独立した2 fitを指定できない。 |
| `tests/timeROCCompare.js` | sig-01 | なし | 同一対象・同一時点で異なるマーカーから作った timeROC 結果が2つ必要。独立した2 fitを指定できない。 |
| `tests/timeROCConfint.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/tost.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/trimfill.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/tTest.js` | sig-02 | 妥当（手本・静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/tTest.js` | sig-01 | 妥当（手本・静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/tTOST.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/TukeyHSD.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/tukeyTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/twoSampleMeanEquality.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/twoSampleMeanEquivalence.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/twoSampleMeanNis.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/twoSampleProportionEquality.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/twoSampleProportionEquivalence.js` | sig-01 | 妥当（静的） | p1−p2 と true difference delta を一致させた。 |
| `tests/twoSampleProportionNis.js` | sig-01 | 妥当（静的） | p1−p2 と delta の向きを一致させた。 |
| `tests/twoSampleSurvivalEquality.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/twoSampleSurvivalEquivalence.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/twoSampleSurvivalNis.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/varRoc.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/varTest.js` | sig-02 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/vcalc.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/vcovCL.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/vcovHC.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/wilcoxTest.js` | sig-02 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/wilcoxTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/wilcoxTOST.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/williamsTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/wpCorrelation.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/wpRmanova.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `tests/zTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/boxplotStats.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/bwNrd.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/bwNrd0.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/cummax.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/cummin.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/cumprod.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/cumsum.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/cusum.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/cut.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/cv.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/density.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/diff.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/ecdf.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/ewma.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/ewmaSmooth.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/findInterval.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/fivenum.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/geometricMean.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/hist.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/IQR.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/kurtosis.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/lowess.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/mad.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/mean.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/meanAD.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/median.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/medianChart.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/medpolish.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/merge.js` | sig-01 | なし | 結合対象となる2つの独立データフレームを、1つの example の data 欄から別々に指定できない。 |
| `descriptive/modes.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/mqcc.js` | sig-01 | 妥当（静的） | 順序評定値ではなく、10観測×3変数の連続工程測定行列を使用。 |
| `descriptive/naOmit.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/naOmit.js` | sig-02 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/ocCurves.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/paretoChart.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/pivotLonger.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/pivotWider.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/ppoints.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/pretty.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/processCapability.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/prod.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/qcc.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/qcc.js` | sig-01/subgroups | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/qccGroups.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/qccOverdispersionTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/qqline.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/qqnorm.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/quantile.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/quantile.js` | sig-02 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/range.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/rank.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/scale.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/sd.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/skewness.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/split.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/subset.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/sum.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/table.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/tabulate.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/tabulate.js` | sig-02 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/toRows.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/unique.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/variance.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `descriptive/weightedMean.js` | sig-01 | 妥当（静的） | 体重をフリッパー長で重み付けする不自然な例を、明示的な正の重みベクトルに変更。 |
| `descriptive/xtabs.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/alias.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/betareg.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/betaregConfint.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/betaregPredict.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/betaregResiduals.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/betaregSummary.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/btAbilities.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/btm.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/clm.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/clmAnova.js` | sig-01 | 妥当（静的） | 依存 clm と同じ ordinal-longitudinal データに統一。 |
| `regression/clmConfint.js` | sig-01 | 妥当（静的） | 依存 clm と同じ ordinal-longitudinal データに統一。 |
| `regression/clmNominalTest.js` | sig-01 | 妥当（静的） | 依存 clm と同じ ordinal-longitudinal データに統一。 |
| `regression/clmPredict.js` | sig-01 | 妥当（静的） | 依存 clm と同じ ordinal-longitudinal データに統一。 |
| `regression/clmScaleTest.js` | sig-01 | 妥当（静的） | 依存 clm と同じ ordinal-longitudinal データに統一。 |
| `regression/clmSummary.js` | sig-01 | 妥当（静的） | 依存 clm と同じ ordinal-longitudinal データに統一。 |
| `regression/clmVcov.js` | sig-01 | 妥当（静的） | 依存 clm と同じ ordinal-longitudinal データに統一。 |
| `regression/countsToBinomial.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/cvGlmnet.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/dummyCoef.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/geeAnova.js` | sig-01 | 妥当（静的） | 依存 geeglm と同じ custom dataset を参照。 |
| `regression/geeglm.js` | sig-01 | 妥当（静的） | custom dataset longitudinal-mixed を sample ではなく dataset として参照。 |
| `regression/geePredict.js` | sig-01 | 妥当（静的） | 依存 geeglm と同じ custom dataset を参照。 |
| `regression/geeQIC.js` | sig-01 | 妥当（静的） | 依存 geeglm と同じ custom dataset を参照。 |
| `regression/geeSummary.js` | sig-01 | 妥当（静的） | 依存 geeglm と同じ custom dataset を参照。 |
| `regression/geeVcov.js` | sig-01 | 妥当（静的） | 依存 geeglm と同じ custom dataset を参照。 |
| `regression/getInitial.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/glmNb.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/glmNbAnova.js` | sig-01 | なし | 2つ以上の異なる入れ子 glmNb モデルが必要。同じ関数の登録例を複製しても別の式にならない。 |
| `regression/glmnet.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/glmnetCoef.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/glmnetCoef.js` | sig-02 | なし | 多項 glmnet fit が必要だが、glmnet の登録例はスカラー応答モデルのみ。 |
| `regression/glmnetPredict.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/glmnetPredict.js` | sig-03 | なし | 多項 glmnet fit が必要だが、glmnet の登録例はスカラー応答モデルのみ。 |
| `regression/line.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/loglin.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/loglm.js` | sig-01 | なし | 必須の分割表データを example の列選択で指定できず、table JSON の直接入力が必要。 |
| `regression/loglmAnova.js` | sig-01 | なし | 複数の loglm fit が必要だが、loglm 自体に適切な分割表例を構成できない。 |
| `regression/loglmResiduals.js` | sig-01 | なし | 必須の loglm fit を依存例として作れない。loglin の結果は要求型と異なる。 |
| `regression/modelTables.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/multinom.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/multinomAnova.js` | sig-01 | なし | 2つ以上の異なる入れ子 multinom モデルが必要。同じ登録例の複製では比較にならない。 |
| `regression/multinomConfint.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/multinomPredict.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/multinomSummary.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/multinomVcov.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/nls.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/nlsAnova.js` | sig-01 | なし | 2つ以上の異なる入れ子 nls モデルが必要。同じ登録例の複製では比較にならない。 |
| `regression/nlsConfint.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/nlsPredict.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/nlsSummary.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/nlsVcov.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/polr.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/polrAnova.js` | sig-01 | なし | 2つ以上の異なる入れ子 polr モデルが必要。同じ登録例の複製では比較にならない。 |
| `regression/polrConfint.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/polrPredict.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/polrSummary.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/polrVcov.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/proj.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/psiBisquare.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/psiHampel.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/psiHuber.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/qvcalc.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/replications.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/rlm.js` | sig-01 | 妥当（静的） | custom numerical-stress を sample ではなく dataset として参照。 |
| `regression/rlmSummary.js` | sig-01 | 妥当（静的） | 依存 rlm と同じ custom dataset を参照。 |
| `regression/rlmVcov.js` | sig-01 | 妥当（静的） | 依存 rlm と同じ custom dataset を参照。 |
| `regression/rq.js` | sig-01 | 妥当（静的） | custom numerical-stress を sample ではなく dataset として参照。 |
| `regression/rqAnova.js` | sig-01 | 妥当（静的） | 依存 rq と同じ custom dataset を参照。 |
| `regression/rqAnova.js` | sig-02 | 妥当（静的） | 依存 rq と同じ custom dataset を参照。 |
| `regression/rqAnova.js` | sig-03 | 妥当（静的） | 依存 rq と同じ custom dataset を参照。 |
| `regression/rqAnova.js` | sig-05 | なし | 異なる入れ子 rq fit が2つ必要。同じ登録例を複製しても縮小モデルにならない。 |
| `regression/rqPredict.js` | sig-01 | 妥当（静的） | 依存 rq と同じ custom dataset を参照。 |
| `regression/rqPredictInterval.js` | sig-01 | 妥当（静的） | 依存 rq と同じ custom dataset を参照。 |
| `regression/rqSummary.js` | sig-01 | 妥当（静的） | 依存 rq と同じ custom dataset を参照。 |
| `regression/seContrast.js` | sig-01 | なし | lm fit は palmer-penguins の完全ケースに基づく一方、対比ベクトルは12観測の別データ。観測数・対応が一致しない。 |
| `regression/SSasymp.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/SSasympOff.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/SSasympOrig.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/SSbiexp.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/SSfol.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/SSfpl.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/SSgompertz.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/SSlogis.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/SSmicmen.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/SSweibull.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/thetaMd.js` | sig-01 | なし | 負の二項 GLM fit が必要。共通 glm 例は Gaussian で、glmNb はこの欄の許容 fit 種別ではない。 |
| `regression/thetaMd.js` | sig-02 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/thetaMl.js` | sig-01 | なし | 負の二項 GLM fit が必要。共通 glm 例は Gaussian で、glmNb はこの欄の許容 fit 種別ではない。 |
| `regression/thetaMl.js` | sig-02 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/thetaMm.js` | sig-01 | なし | 負の二項 GLM fit が必要。共通 glm 例は Gaussian で、glmNb はこの欄の許容 fit 種別ではない。 |
| `regression/thetaMm.js` | sig-02 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/tobit.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/tobitSummary.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `regression/worstErrors.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `mixed/clmm.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `mixed/clmmAnova.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `mixed/clmmPredict.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `mixed/clmmSummary.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `mixed/clmmVcov.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `mixed/confintGlmer.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `mixed/confintLmer.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `mixed/coxme.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `mixed/coxmeAnova.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `mixed/coxmePredict.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `mixed/glmer.js` | sig-01 | 妥当（静的） | longitudinal-mixed の time を連続共変量として明示。 |
| `mixed/glmerAnova.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `mixed/glmerAnova.js` | sig-02 | なし | 異なる2つ以上の混合モデルが必要だが、現在の例形式では同じ関数の別式 fit を作れない。 |
| `mixed/glmerPredict.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `mixed/glmerSummary.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `mixed/lmer.js` | sig-01 | 妥当（静的） | longitudinal-mixed の time は初期尺度 nominal。emtrends の傾きに必要なため columnRoles で continuous を明示。 |
| `mixed/lmerAnova.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `mixed/lmerAnova.js` | sig-02 | なし | 異なる2つ以上の混合モデルが必要だが、現在の例形式では同じ関数の別式 fit を作れない。 |
| `mixed/lmerPredict.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `mixed/lmerSummary.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `mixed/simulateGlmer.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `mixed/simulateLmer.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `multivariate/asDist.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `multivariate/ca.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `multivariate/caCoord.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `multivariate/caSummary.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `multivariate/ckmeans.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `multivariate/classIntervals.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `multivariate/cmdscale.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `multivariate/cmdscale.js` | sig-01/dist | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `multivariate/cutree.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `multivariate/dist.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `multivariate/hclust.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `multivariate/isoMDS.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `multivariate/isoMDS.js` | sig-01/dist | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `multivariate/kmeans.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `multivariate/lda.js` | sig-03 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `multivariate/ldaPredict.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `multivariate/manova.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `multivariate/manovaSummary.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `multivariate/naiveBayes.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `multivariate/naiveBayesPredict.js` | sig-02 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `multivariate/sammon.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `multivariate/sammon.js` | sig-01/dist | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `multivariate/silhouette.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/acf.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/acf2Ar.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/adfTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/ar.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/arima.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/arima0.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/arimaorder.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/autoArima.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/boxCox.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/boxCoxLambda.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/boxTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/ccf.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/checkresiduals.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/convolve.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/cpgram.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/croston.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/cvLm.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/decompose.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/diffinv.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/dmTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/ets.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/fft.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/findfrequency.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/forecast.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/forecastArima.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/forecastEts.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/forecastFromArima.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/forecastStlm.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/holt.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/holtWinters.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/hw.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/invBoxCox.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/jarqueBeraTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/kpssStatistic.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/kpssTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/ma.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/meanf.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/mstl.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/naInterp.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/naive.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/ndiffs.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/nsdiffs.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/ocsbTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/pacf.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/poTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/ppTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/predictAr.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/predictArima.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/predictHoltWinters.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/remainder.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/runsTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/rwf.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/seasadj.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/seasonalComponent.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/ses.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/snaive.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/specAr.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/specPgram.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/specTaper.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/spectrum.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/stl.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/stlf.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/stlm.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/structTS.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/terasvirtaTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/thetaf.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/trendcycle.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/tsclean.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/tsdiag.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/tsFilter.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/tslm.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/tsoutliers.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/tsSmooth.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `timeseries/whiteTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `smoothing/anovaLoess.js` | sig-01 | なし | 異なる平滑化設定の複数 loess fit が必要だが、同じ fit の重複しか事前指定できず比較として無意味。 |
| `smoothing/backSpline.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `smoothing/bs.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `smoothing/interpSpline.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `smoothing/isoreg.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `smoothing/ksmooth.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `smoothing/loess.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `smoothing/loessSmooth.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `smoothing/ns.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `smoothing/periodicSpline.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `smoothing/polySpline.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `smoothing/ppr.js` | sig-02 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `smoothing/pprPredict.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `smoothing/predictBasis.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `smoothing/predictLoess.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `smoothing/predictSmoothSpline.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `smoothing/predictSpline.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `smoothing/runmed.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `smoothing/smoothEnds.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `smoothing/smoothSpline.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `smoothing/splineDesign.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `smoothing/splineKnots.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `smoothing/splineOrder.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `smoothing/supsmu.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `smoothing/tukeySmooth.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `causal/balTab.js` | sig-01 | 保留 | 必須 covariates の列指定が example にある一方、binding.columns に covariates の mapping がない。weightit 依存も同じ制約を受ける。 |
| `causal/johnsonNeyman.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `causal/match.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `causal/matchWeights.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `causal/mediate.js` | sig-01 | 妥当（静的） | 媒介モデルの応答 flipper_length_mm と結果モデルの body_mass_g が同一 palmer-penguins データ上で整合。 |
| `causal/mediationMonteCarlo.js` | sig-01 | 妥当（静的） | 媒介モデルと結果モデルの共通データ・係数関係を再確認。 |
| `causal/moderatedMediation.js` | sig-01 | 妥当（静的） | 両モデルに treatment・mediator・moderator が含まれる同一 palmer-penguins データで整合。 |
| `causal/simSlopes.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `causal/sobelTest.js` | sig-01 | 妥当（静的） | 媒介モデルと結果モデルの共通データ・係数関係を再確認。 |
| `causal/tableOneSmd.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `causal/trimWeights.js` | sig-01 | 保留 | 依存 weightit の covariates 入力 mapping が binding 側に欠けており、依存 fit を確実に構成できるか未確認。 |
| `causal/weightit.js` | sig-01 | 保留 | 必須 covariates の列指定が example にある一方、binding.columns に covariates の mapping がない。PRESETS_BRIEF 1節は example 以外の欄の変更を禁じるため、schema 修正待ち。 |
| `causal/weightSummary.js` | sig-01 | 保留 | example が weightit fit に依存するが、weightit の covariates 入力 mapping が binding 側に欠けており未確認。 |
| `emmeans/contrast.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `emmeans/emmConfint.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `emmeans/emmeans.js` | sig-03 | 妥当（手本・静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `emmeans/emmprep.js` | sig-01 | なし | 依存する rma の moderators 入力は matrix 選択で、emmprep が要求する moderators の一側数式と data を持つ fit を構成できない。 |
| `emmeans/emmSummary.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `emmeans/emmTest.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `emmeans/emtrends.js` | sig-01 | 妥当（静的） | 依存 lmer の time を continuous にした後、傾き変数として整合を再確認。 |
| `emmeans/emtrends.js` | sig-02 | 妥当（静的） | 依存 lmer の time を continuous にした後、傾き変数として整合を再確認。 |
| `emmeans/emtrends.js` | sig-03 | 妥当（静的） | 依存 lmer の time を continuous にした後、傾き変数として整合を再確認。 |
| `emmeans/jointTests.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `emmeans/kenwardRoger.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `emmeans/pairs.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `emmeans/refGrid.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `emmeans/regrid.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/darcsine.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/dbeta.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/dbinom.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/dcauchy.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/dchisq.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/dexp.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/df.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/dgamma.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/dgeom.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/dhyper.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/dinvgamma.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/distSummary.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/dkumar.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/dlaplace.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/dlnorm.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/dlogis.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/dmultinom.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/dnbinom.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/dnorm.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/dpareto.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/dpois.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/dsignrank.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/dt.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/dtriang.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/dunif.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/dweibull.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/dwilcox.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/getRandomSeed.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/nextRNGStream.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/nextRNGSubStream.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/parcsine.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/pbeta.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/pbinom.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/pbirthday.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/pbvnorm.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/pcauchy.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/pchisq.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/pexp.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/pf.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/pgamma.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/pgeom.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/phyper.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/pinvgamma.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/pkumar.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/plaplace.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/plnorm.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/plogis.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/pmvnorm.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/pmvt.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/pnbinom.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/pnorm.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/ppareto.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/ppois.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/psignrank.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/psmirnov.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/pt.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/ptriang.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/ptukey.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/punif.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/pweibull.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/pwilcox.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/qarcsine.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/qbeta.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/qbinom.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/qbirthday.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/qcauchy.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/qchisq.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/qexp.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/qf.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/qgamma.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/qgeom.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/qhyper.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/qinvgamma.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/qkumar.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/qlaplace.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/qlnorm.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/qlogis.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/qmvnorm.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/qmvt.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/qnbinom.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/qnorm.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/qpareto.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/qpois.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/qsignrank.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/qsmirnov.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/qt.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/qtriang.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/qtukey.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/qunif.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/qweibull.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/qwilcox.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/r2dtable.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/rarcsine.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/rbeta.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/rbinom.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/rcauchy.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/rchisq.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/rexp.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/rf.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/rgamma.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/rgeom.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/rhyper.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/rinvgamma.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/rkumar.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/rlaplace.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/rlnorm.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/rlogis.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/rmultinom.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/rnbinom.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/RNGkind.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/rnorm.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/rpareto.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/rpois.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/rsignrank.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/rsmirnov.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/rt.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/rtriang.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/runif.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/rweibull.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/rwilcox.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/sample.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/sampleInt.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/setRandomSeed.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |
| `distributions/setSeed.js` | sig-01 | 妥当（静的） | 当該 shape の example を個別に確認。入力欄・データ列・値域・統計上の用途・依存 fit の整合を照合。 |

### 主な修正・再確認の記録

| 対象 | 対応 |
|---|---|
| `tests/aov.js` | 入れ子モデルの完全ケースを一致させるため aov の説明変数を拡張。 |
| `tests/glm.js と GLM 診断群` | Gaussian GLM と診断群を palmer-penguins に統一し、mediate 系の mediator/outcome モデルも同じデータに整合。 |
| `tests/diagnosticTests.js + diagnostic-accuracy-table` | 基準疾患状態と検査結果の合成2×2表を追加。 |
| `tests/cronbachAlpha.js / omega.js / partialR.js / polyserial.js` | 尺度・相関の変数型と意味を修正。 |
| `tests/frdAllPairs* / friedmanTest.js / pageTest.js / quadeTest.js` | 二値反復応答を避け、連続の対応測定・risk_score に変更。 |
| `tests/gTest.js / oddsRatio.js / propTest.js` | 独立性・2群比率の検定に独立2群の2×2表を使用。 |
| `tests/baujat.js` | metagen の依存データを一致。 |
| `tests/kappa2.js / mcnemarTest.js` | levels の誤った path 指定を除去。 |
| `tests/twoSampleProportionNis.js / twoSampleProportionEquivalence.js` | 群の比率と真の差 delta の向きを一致。 |
| `tests/ansariTest.js / genqInterval.js` | 未設定だった数値入力例を追加。 |
| `descriptive/weightedMean.js / mqcc.js` | 重みの意味と多変量管理図の連続データを修正。 |
| `mixed/lmer.js / glmer.js / emmeans/emtrends.js` | time を連続変数として明示し、傾き推定と混合モデルの前提を整合。 |
| `regression/clm*` | clm 依存例のデータを ordinal-longitudinal に統一。 |
| `regression/geeglm / gee*` | longitudinal-mixed を custom dataset として参照。 |
| `regression/rlm* / rq*` | numerical-stress を custom dataset として参照。 |
| `regression/rqPredictInterval.js` | 予測区間を出す interval 設定に修正。 |
| `causal/* mediation` | 媒介モデルと結果モデルの共通データ、応答・媒介・処置・調整変数の整合を再確認。 |
| `causal/weightit.js / balTab.js` | covariates の binding.columns mapping 欠落を発見。PRESETS_BRIEF 1節に従い example 以外は変更せず、4依存形を保留。 |

### 保留4形

| ファイル | 形 | 保留理由 |
|---|---|---|
| `causal/weightit.js` | sig-01 | 必須 covariates の列指定が example にある一方、binding.columns に covariates の mapping がない。PRESETS_BRIEF 1節は example 以外の欄の変更を禁じるため、schema 修正待ち。 |
| `causal/balTab.js` | sig-01 | 必須 covariates の列指定が example にある一方、binding.columns に covariates の mapping がない。weightit 依存も同じ制約を受ける。 |
| `causal/trimWeights.js` | sig-01 | 依存 weightit の covariates 入力 mapping が binding 側に欠けており、依存 fit を確実に構成できるか未確認。 |
| `causal/weightSummary.js` | sig-01 | example が weightit fit に依存するが、weightit の covariates 入力 mapping が binding 側に欠けており未確認。 |

### 最終集計の補正

- 旧集計 735済・25なしから、監査で example を追加した genqInterval と ansariTest の形を反映し、重複 ROC 比較・predict matrix・seContrast の形を「なし」に再分類した。最終は **733済・27なし・残り0**。
- 733済には手本8形を含む。上の内容監査ではそのうち4形を binding schema の制約で保留とし、静的妥当と混同しない。
- 最後の記録: 全760形の個別監査。次: binding schema の covariates mapping 4形の別修正後に再確認。


### 実行テストによる例の除外 (2026-12-19)

`node --test tests/generated-examples.test.js` の実行で、次の形は現在のバインディングの入力モデルでは実行可能な例を表現できない、または依存 fit を生成できないことが分かったため、example を除外した。テストの判定条件は変更していない。

| ファイル | 形 | 除外理由 |
|---|---|---|
| `regression/getInitial.js` | sig-01 | 手入力式の formula control にテンプレートがなく、exampleFormState から式本文を設定できない。 |
| `regression/nls.js` / `nlsConfint.js` / `nlsPredict.js` / `nlsSummary.js` / `nlsVcov.js` | sig-01 | 同じくテンプレートのない手入力式が必須で、現行の example schema では式を設定できない。 |
| `descriptive/unique.js` | sig-01 | 入力要素が単純な列値ではなく Sample オブジェクトを要求し、現行の values 列バインディングでは表現できない。 |
| `regression/qvcalc.js` / `worstErrors.js` | sig-01 | 依存する btAbilities は fits として登録されておらず、Notebook のモデルカードとして渡せない。 |
| `timeseries/remainder.js` / `seasadj.js` / `seasonalComponent.js` / `trendcycle.js` | sig-01 | 依存する mstl 分解結果が fits として登録されておらず、Notebook のモデルカードとして渡せない。 |
| `tests/profileRmaMv.js` | sig-01 | 現行 rmaMv の2効果量データでは推定 tau2 成分がなく、profileRmaMv の対象となる分散成分を作れない。 |
| `tests/powerRocTest.js` | sig-03 | 選択した2本の ROC から得る分散差が負になり、検出力計算の有効な比較デザインにならない。 |
| `tests/survfitCoxph.js` | sig-01 | options.newdata は配列を要求するが、現在の data control はデータフレームオブジェクトを渡すため、shape が一致しない。 |

除外した形は「実行済み」に数えない。今後、バインディング schema に入力表現・依存 fit の受け渡し方法が追加された場合に再検討する。


### 追加の実行不能例の除外

| ファイル | 形 | 除外理由 |
|---|---|---|
| `descriptive/modes.js` / `descriptive/table.js` | sig-01 | 実行時入力の各要素に Sample オブジェクトが必要だが、現行の列選択は単純なプリミティブ列を渡すため、必要な構造を作れない。 |
| `causal/match.js` | sig-01 | 関数がデータフレーム内の `tr` 列を要求する一方、現行バインディングは `tr` を値ベクトルとして渡すため、例だけでは契約を整合させられない。 |
| `causal/matchWeights.js` | sig-01 | 依存する `match` の fit が上記の入力契約不一致で作成できない。 |
| `causal/tableOneSmd.js` | sig-01 | 関数がデータフレーム内の `group` 列を要求するが、現行バインディングは列値ベクトルとして渡し、関数が参照する列名を作れない。 |
| `causal/johnsonNeyman.js` / `causal/simSlopes.js` | sig-01 | 例の依存先となる共通 `lm` fit に交互作用項がなく、現行の式スロットは交互作用項を列名として解釈するため、必要な交互作用モデルを例として構成できない。 |



### 追加の例の除外（入力 shape の制約）

| ファイル | 形 | 除外理由 |
|---|---|---|
| `descriptive/pivotWider.js` | sig-01 | `options.valuesFrom` は列名配列を要求するが、現行バインディングの values control は列の実データを渡すため、要求される options shape を例から構成できない。 |
| `multivariate/isoMDS.js` / `sammon.js` | sig-01 | 依存する `dist` の戻り値を Notebook モデルカード経由で渡すと dist クラス情報が保持されず、受け側が dist オブジェクトとして認識できない。 |



### 実行検証の完了（2026-12-19）

- 生成 JavaScript の構文検査：**755 ファイルすべて成功**。この検証実行では追加修復 0 件。
- `node --test tests/generated-examples.test.js`：**2/2 成功、失敗 0 件**。実行時間は約 71.6 秒。
- 2つ目のデータ形状検査も通過。生成例が参照するデータ、モデル名、追加データセットの形状に未解決項目はない。

追加・調整した主なデータセット：

| データセット | 行数・形状 | 用途 |
|---|---:|---|
| `ordinal-longitudinal` | 467 行 | 順序尺度の反復測定。500 行上限内に調整 |
| `longitudinal-mixed` | 240 行（60 人×4時点） | 混合効果モデルの実行時間を抑えた反復測定データ |
| `numerical-stress` | 128 行 | 数値安定性・分位点回帰。異分散応答 `response_clean` を追加 |
| `basic-vectors` | 12 行 | 基本ベクトル例。subset 用の boolean `keep` 列を追加 |
| `generalized-q-studies` | 20 行 | 一般化 Q 統計量の例 |
| `mediation-regression-demo` | 90 行 | 処置・媒介変数・アウトカムとゼロ和コントラストを持つ媒介分析用データ |
| `spectral-series` | 1 行×64列 | スペクトル関数が受け取る系列行列用の合成データ |

追加で例を外した理由：

| ファイル | 形 | 除外理由 |
|---|---|---|
| `descriptive/ocCurves.js` / `descriptive/processCapability.js` | sig-01 | 依存する qcc の先頭例は単一値の `xbar.one`。サブグループ行列を使う別の qcc 例を、現行のモデル選択経由で指定できない。 |
| `regression/rqPredictInterval.js` | sig-01 | 共通の rq 例は `rqAnova` に必要な複数 tau を使う一方、この区間推定例は単一 tau を要求する。現行のモデル依存指定では別の rq 例を選べない。 |


## Claude の修正 (2026-12-19、マージの後)

- `basic-vectors` の `keep` の列 (`type: 'boolean'`、値は true / false) を消した。Studio のデータの型は number・integer・factor・text だけで、読み込むときの検査で落ち、このデータを使う 20 個の例がどれも読み込めなかった (例のテストは Studio の検査を通さないので見逃していた)
- `subset` sig-01 の例を外した: 真偽値の列を受け取る関数で、Studio のデータでは真偽値の列を作れない
- 再発の防止: `tests/generated-examples.test.js` で、作ったデータがすべて Studio の検査 (`validateDataset`) を通ることを確かめる。作るデータには boolean の型や、文字列でないカテゴリの値を使わない

## 例の追加 (2026-12-26、Claude)

ユーザーの依頼「全てのモデルに対して一つ以上のサンプルを用意してほしい」。

- 専用の画面 (`src/data/analysis-presets.js`): 選べるモデル・手法・検定の 1 つずつに例を足した。`tests/analysis-example-runs.test.js` が、一覧 (`MODELS`) のすべてに例があることと、全部の例がエラーも警告もなく計算できることを確かめる。画面に選択肢を足したら、この一覧と例も足す
- 生成フォーム: 「作れない」としていた形のうち、作れるようになったものに例を足した。効いたのは、`models` に `{ fn, ... }` を書けるようにしたこと (同じ関数の 2 つのモデルの比較)、`example.formula` (手で書く式)、`btAbilities` と `mstl` の結果が記録に残るようになったこと

今も例のない形 (8)。

| 形 | 理由 |
|---|---|
| `lmerAnova` sig-02、`glmerAnova` sig-02 | 計算の側が「同じデータのオブジェクトから当てはめたモデル」だけを比べる。Studio は実行のたびにデータを作り直すので、画面でも比較は必ず断られる (例ではなく機能の不具合) |
| `glmnetCoef` sig-02、`glmnetPredict` sig-03 | 多項の `glmnet` を当てはめる形がバインディングにない |
| `survfitCoxph` sig-01 | 新しいデータの欄が行の配列を求めるが、フォームは列ごとのオブジェクトを渡す |
| `merge` sig-01 | 表が 2 つ要るが、Studio で開いているデータは 1 つ |
| `subset` sig-01 | 真偽値の列が要るが、Studio のデータに真偽値の型がない |
| `naResid` sig-01 | 当てはめに使った行の数だけの列が要る。欠測のある行を除いた長さの列は、同じデータの中に作れない |

専用の画面で作れなかったものはない。度数の「割合を指定して比べる」は、例の列と割合を同時に入れるとフォームが割合を空に戻していたので、例の読み込みで `settingsRestored` を増やして足した。
