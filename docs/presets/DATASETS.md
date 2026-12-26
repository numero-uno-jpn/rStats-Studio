# プリセットに使えるデータ

`docs/presets/PRESETS_BRIEF.md` の決まりで、例のデータはこの順に選ぶ: 1. rStats.js のサンプルデータ、2. アプリの組み込みデータ、3. (どうしても合うものがないときだけ) 新しいデータを作る。

この一覧は Claude がスクリプトで作った (Studio が読み込んだときの型と初期の尺度。手で直さない)。列の名前は例にそのまま書く。

- 型: number (小数あり) / integer / text
- 尺度: continuous (連続) / nominal (名義) / ordinal (順序) / id。数値の列の尺度は値の数で決まる (仕様書 §4.3: 異なる値が値の数の半分以上か 10 以上なら連続、ほかは名義)。例で別の尺度にしたいときは `columnRoles` で上書きする

## 1. rStats.js のサンプルデータ (`data: { sample: '<id>' }`)

選んだときに rStats.js のサイトから取ってくる。大きいデータ (数万行) も使えるが、分析が重くならないもの (行の条件で絞れないので、例には数千行までのデータを勧める) を選ぶ。

### `palmer-penguins` — Palmer Archipelago penguins (simplified)

344 行 × 8 列。CC0-1.0。Measurements of adult penguins from three species observed on islands in the Palmer Archipelago, Antarctica.

rStats.js のメタデータが勧める分析: descriptive and grouped summaries、missing-data summaries、correlation、two-sample comparisons and one-way ANOVA、linear regression、PCA and clustering using four measurement variables

| 列 | 型 | Studio の初期の尺度 | 欠測 | 値 |
|---|---|---|---:|---|
| `species` | text | nominal | 0 | `Adelie`, `Gentoo`, `Chinstrap` |
| `island` | text | nominal | 0 | `Torgersen`, `Biscoe`, `Dream` |
| `bill_length_mm` | number | continuous | 2 | 32.1 〜 59.6 (異なる値 164) |
| `bill_depth_mm` | number | continuous | 2 | 13.1 〜 21.5 (異なる値 80) |
| `flipper_length_mm` | integer | continuous | 2 | 172 〜 231 (異なる値 55) |
| `body_mass_g` | integer | continuous | 2 | 2700 〜 6300 (異なる値 94) |
| `sex` | text | nominal | 11 | `male`, `female` |
| `year` | integer | nominal | 0 | `2007`, `2008`, `2009` |

<details><summary>列の説明 (メタデータ)</summary>

- `species`: Species: Adelie, Chinstrap, Gentoo
- `island`: Island: Biscoe, Dream, Torgersen
- `bill_length_mm`: Bill length (mm)
- `bill_depth_mm`: Bill depth (mm)
- `flipper_length_mm`: Flipper length (mm)
- `body_mass_g`: Body mass (g)
- `sex`: Recorded sex; some values missing
- `year`: Year of egg date

</details>

### `iris` — Iris

150 行 × 5 列。CC BY 4.0。Classic measurements of 150 iris flowers from three species.

| 列 | 型 | Studio の初期の尺度 | 欠測 | 値 |
|---|---|---|---:|---|
| `sepal length` | number | continuous | 0 | 4.3 〜 7.9 (異なる値 35) |
| `sepal width` | number | continuous | 0 | 2 〜 4.4 (異なる値 23) |
| `petal length` | number | continuous | 0 | 1 〜 6.9 (異なる値 43) |
| `petal width` | number | continuous | 0 | 0.1 〜 2.5 (異なる値 22) |
| `class` | text | nominal | 0 | `Iris-setosa`, `Iris-versicolor`, `Iris-virginica` |

### `wine-quality` — Wine Quality

6497 行 × 13 列。CC BY 4.0。Physicochemical measurements and sensory quality scores for red and white Portuguese vinho verde wines.

| 列 | 型 | Studio の初期の尺度 | 欠測 | 値 |
|---|---|---|---:|---|
| `fixed_acidity` | number | continuous | 0 | 3.8 〜 15.9 (異なる値 106) |
| `volatile_acidity` | number | continuous | 0 | 0.08 〜 1.58 (異なる値 187) |
| `citric_acid` | number | continuous | 0 | 0 〜 1.66 (異なる値 89) |
| `residual_sugar` | number | continuous | 0 | 0.6 〜 65.8 (異なる値 316) |
| `chlorides` | number | continuous | 0 | 0.009 〜 0.611 (異なる値 214) |
| `free_sulfur_dioxide` | number | continuous | 0 | 1 〜 289 (異なる値 135) |
| `total_sulfur_dioxide` | number | continuous | 0 | 6 〜 440 (異なる値 276) |
| `density` | number | continuous | 0 | 0.98711 〜 1.03898 (異なる値 998) |
| `pH` | number | continuous | 0 | 2.72 〜 4.01 (異なる値 108) |
| `sulphates` | number | continuous | 0 | 0.22 〜 2 (異なる値 111) |
| `alcohol` | number | continuous | 0 | 8 〜 14.9 (異なる値 111) |
| `quality` | integer | nominal | 0 | `5`, `6`, `7`, `4`, `8`, `3`, `9` |
| `color` | text | nominal | 0 | `red`, `white` |

### `student-performance` — Student Performance

649 行 × 33 列。CC BY 4.0。Secondary-school student attributes and Portuguese-language course grades.

| 列 | 型 | Studio の初期の尺度 | 欠測 | 値 |
|---|---|---|---:|---|
| `school` | text | nominal | 0 | `GP`, `MS` |
| `sex` | text | nominal | 0 | `F`, `M` |
| `age` | integer | nominal | 0 | `18`, `17`, `15`, `16`, `19`, `22`, `20`, `21` |
| `address` | text | nominal | 0 | `U`, `R` |
| `famsize` | text | nominal | 0 | `GT3`, `LE3` |
| `Pstatus` | text | nominal | 0 | `A`, `T` |
| `Medu` | integer | nominal | 0 | `4`, `1`, `3`, `2`, `0` |
| `Fedu` | integer | nominal | 0 | `4`, `1`, `2`, `3`, `0` |
| `Mjob` | text | nominal | 0 | `at_home`, `health`, `other`, `services`, `teacher` |
| `Fjob` | text | nominal | 0 | `teacher`, `other`, `services`, `health`, `at_home` |
| `reason` | text | nominal | 0 | `course`, `other`, `home`, `reputation` |
| `guardian` | text | nominal | 0 | `mother`, `father`, `other` |
| `traveltime` | integer | nominal | 0 | `2`, `1`, `3`, `4` |
| `studytime` | integer | nominal | 0 | `2`, `3`, `1`, `4` |
| `failures` | integer | nominal | 0 | `0`, `3`, `1`, `2` |
| `schoolsup` | text | nominal | 0 | `yes`, `no` |
| `famsup` | text | nominal | 0 | `no`, `yes` |
| `paid` | text | nominal | 0 | `no`, `yes` |
| `activities` | text | nominal | 0 | `no`, `yes` |
| `nursery` | text | nominal | 0 | `yes`, `no` |
| `higher` | text | nominal | 0 | `yes`, `no` |
| `internet` | text | nominal | 0 | `no`, `yes` |
| `romantic` | text | nominal | 0 | `no`, `yes` |
| `famrel` | integer | nominal | 0 | `4`, `5`, `3`, `1`, `2` |
| `freetime` | integer | nominal | 0 | `3`, `2`, `4`, `1`, `5` |
| `goout` | integer | nominal | 0 | `4`, `3`, `2`, `1`, `5` |
| `Dalc` | integer | nominal | 0 | `1`, `2`, `5`, `3`, `4` |
| `Walc` | integer | nominal | 0 | `1`, `3`, `2`, `4`, `5` |
| `health` | integer | nominal | 0 | `3`, `5`, `1`, `2`, `4` |
| `absences` | integer | continuous | 0 | 0 〜 32 (異なる値 24) |
| `G1` | integer | continuous | 0 | 0 〜 19 (異なる値 17) |
| `G2` | integer | continuous | 0 | 0 〜 19 (異なる値 16) |
| `G3` | integer | continuous | 0 | 0 〜 19 (異なる値 17) |

### `metro-interstate-traffic-volume` — Metro Interstate Traffic Volume

48204 行 × 9 列。CC BY 4.0。Hourly westbound I-94 traffic volume with weather and holiday variables from the Minneapolis–St Paul area.

| 列 | 型 | Studio の初期の尺度 | 欠測 | 値 |
|---|---|---|---:|---|
| `holiday` | text | nominal | 0 | `None`, `Columbus Day`, `Veterans Day`, `Thanksgiving Day`, `Christmas Day`, `New Years Day`, `Washingtons Birthday`, `Memorial Day`, `Independence Day`, `State Fair`, `Labor Day`, `Martin Luther King Jr Day` |
| `temp` | number | continuous | 0 | 0 〜 310.07 (異なる値 5843) |
| `rain_1h` | number | continuous | 0 | 0 〜 9831.3 (異なる値 372) |
| `snow_1h` | number | continuous | 0 | 0 〜 0.51 (異なる値 12) |
| `clouds_all` | integer | continuous | 0 | 0 〜 100 (異なる値 60) |
| `weather_main` | text | nominal | 0 | `Clouds`, `Clear`, `Rain`, `Drizzle`, `Mist`, `Haze`, `Fog`, `Thunderstorm`, `Snow`, `Squall`, `Smoke` |
| `weather_description` | text | nominal | 0 | 異なる値 38 (例: `scattered clouds`, `broken clouds`, `overcast clouds`, `sky is clear`, `few clouds`) |
| `date_time` | text | nominal | 0 | 異なる値 40575 (例: `2012-10-02 09:00:00`, `2012-10-02 10:00:00`, `2012-10-02 11:00:00`, `2012-10-02 12:00:00`, `2012-10-02 13:00:00`) |
| `traffic_volume` | integer | continuous | 0 | 0 〜 7280 (異なる値 6704) |

### `breast-cancer-wisconsin-diagnostic` — Breast Cancer Wisconsin (Diagnostic)

569 行 × 32 列。CC BY 4.0。Fine-needle aspirate nuclear measurements with benign/malignant diagnostic labels; for statistical education, not clinical use.

| 列 | 型 | Studio の初期の尺度 | 欠測 | 値 |
|---|---|---|---:|---|
| `ID` | integer | continuous | 0 | 8670 〜 911320502 (異なる値 569) |
| `radius1` | number | continuous | 0 | 6.981 〜 28.11 (異なる値 456) |
| `texture1` | number | continuous | 0 | 9.71 〜 39.28 (異なる値 479) |
| `perimeter1` | number | continuous | 0 | 43.79 〜 188.5 (異なる値 522) |
| `area1` | number | continuous | 0 | 143.5 〜 2501 (異なる値 539) |
| `smoothness1` | number | continuous | 0 | 0.05263 〜 0.1634 (異なる値 474) |
| `compactness1` | number | continuous | 0 | 0.01938 〜 0.3454 (異なる値 537) |
| `concavity1` | number | continuous | 0 | 0 〜 0.4268 (異なる値 537) |
| `concave_points1` | number | continuous | 0 | 0 〜 0.2012 (異なる値 542) |
| `symmetry1` | number | continuous | 0 | 0.106 〜 0.304 (異なる値 432) |
| `fractal_dimension1` | number | continuous | 0 | 0.04996 〜 0.09744 (異なる値 499) |
| `radius2` | number | continuous | 0 | 0.1115 〜 2.873 (異なる値 540) |
| `texture2` | number | continuous | 0 | 0.3602 〜 4.885 (異なる値 519) |
| `perimeter2` | number | continuous | 0 | 0.757 〜 21.98 (異なる値 533) |
| `area2` | number | continuous | 0 | 6.802 〜 542.2 (異なる値 528) |
| `smoothness2` | number | continuous | 0 | 0.001713 〜 0.03113 (異なる値 547) |
| `compactness2` | number | continuous | 0 | 0.002252 〜 0.1354 (異なる値 541) |
| `concavity2` | number | continuous | 0 | 0 〜 0.396 (異なる値 533) |
| `concave_points2` | number | continuous | 0 | 0 〜 0.05279 (異なる値 507) |
| `symmetry2` | number | continuous | 0 | 0.007882 〜 0.07895 (異なる値 498) |
| `fractal_dimension2` | number | continuous | 0 | 0.0008948 〜 0.02984 (異なる値 545) |
| `radius3` | number | continuous | 0 | 7.93 〜 36.04 (異なる値 457) |
| `texture3` | number | continuous | 0 | 12.02 〜 49.54 (異なる値 511) |
| `perimeter3` | number | continuous | 0 | 50.41 〜 251.2 (異なる値 514) |
| `area3` | number | continuous | 0 | 185.2 〜 4254 (異なる値 544) |
| `smoothness3` | number | continuous | 0 | 0.07117 〜 0.2226 (異なる値 411) |
| `compactness3` | number | continuous | 0 | 0.02729 〜 1.058 (異なる値 529) |
| `concavity3` | number | continuous | 0 | 0 〜 1.252 (異なる値 539) |
| `concave_points3` | number | continuous | 0 | 0 〜 0.291 (異なる値 492) |
| `symmetry3` | number | continuous | 0 | 0.1565 〜 0.6638 (異なる値 500) |
| `fractal_dimension3` | number | continuous | 0 | 0.05504 〜 0.2075 (異なる値 535) |
| `Diagnosis` | text | nominal | 0 | `M`, `B` |

### `bank-marketing` — Bank Marketing

45211 行 × 17 列。CC BY 4.0。Portuguese bank direct-marketing campaign records and term-deposit subscription outcomes.

| 列 | 型 | Studio の初期の尺度 | 欠測 | 値 |
|---|---|---|---:|---|
| `age` | integer | continuous | 0 | 18 〜 95 (異なる値 77) |
| `job` | text | nominal | 0 | `management`, `technician`, `entrepreneur`, `blue-collar`, `NaN`, `retired`, `admin.`, `services`, `self-employed`, `unemployed`, `housemaid`, `student` |
| `marital` | text | nominal | 0 | `married`, `single`, `divorced` |
| `education` | text | nominal | 0 | `tertiary`, `secondary`, `NaN`, `primary` |
| `default` | text | nominal | 0 | `no`, `yes` |
| `balance` | integer | continuous | 0 | -8019 〜 102127 (異なる値 7168) |
| `housing` | text | nominal | 0 | `yes`, `no` |
| `loan` | text | nominal | 0 | `no`, `yes` |
| `contact` | text | nominal | 0 | `NaN`, `cellular`, `telephone` |
| `day_of_week` | integer | continuous | 0 | 1 〜 31 (異なる値 31) |
| `month` | text | nominal | 0 | `may`, `jun`, `jul`, `aug`, `oct`, `nov`, `dec`, `jan`, `feb`, `mar`, `apr`, `sep` |
| `duration` | integer | continuous | 0 | 0 〜 4918 (異なる値 1573) |
| `campaign` | integer | continuous | 0 | 1 〜 63 (異なる値 48) |
| `pdays` | integer | continuous | 0 | -1 〜 871 (異なる値 559) |
| `previous` | integer | continuous | 0 | 0 〜 275 (異なる値 41) |
| `poutcome` | text | nominal | 0 | `NaN`, `failure`, `other`, `success` |
| `y` | text | nominal | 0 | `no`, `yes` |

### `survival-cohort` — Synthetic survival cohort

800 行 × 6 列。CC0-1.0。Artificial right-censored time-to-event cohort with a known proportional-hazards data-generating mechanism.

| 列 | 型 | Studio の初期の尺度 | 欠測 | 値 |
|---|---|---|---:|---|
| `subject_id` | text | nominal | 0 | 異なる値 800 (例: `S0001`, `S0002`, `S0003`, `S0004`, `S0005`) |
| `treatment` | integer | nominal | 0 | `1`, `0` |
| `age_years` | integer | continuous | 0 | 35 〜 82 (異なる値 48) |
| `biomarker_z` | number | continuous | 0 | -3.2020313 〜 3.71761495 (異なる値 800) |
| `follow_up_time` | number | continuous | 0 | 0.03963008 〜 89.73331586 (異なる値 800) |
| `event` | integer | nominal | 0 | `0`, `1` |

### `longitudinal-mixed` — Synthetic longitudinal mixed-model data

539 行 × 7 列。CC0-1.0。Artificial repeated measurements with subject-specific random intercepts and slopes, a treatment-by-time interaction, and intermittent missed visits.

| 列 | 型 | Studio の初期の尺度 | 欠測 | 値 |
|---|---|---|---:|---|
| `subject_id` | text | nominal | 0 | 異なる値 120 (例: `P001`, `P002`, `P003`, `P004`, `P005`) |
| `treatment` | integer | nominal | 0 | `0`, `1` |
| `age_years` | integer | continuous | 0 | 30 〜 75 (異なる値 43) |
| `visit` | integer | nominal | 0 | `1`, `2`, `3`, `4`, `5` |
| `time` | integer | nominal | 0 | `0`, `1`, `2`, `3`, `4` |
| `baseline_z` | number | continuous | 0 | -2.64584959 〜 2.1797812 (異なる値 120) |
| `outcome` | number | continuous | 0 | 4.3518365 〜 22.1127892 (異なる値 539) |

### `meta-analysis` — Synthetic binary-outcome meta-analysis

40 行 × 7 列。CC0-1.0。Artificial independent study summaries for fixed-effect and random-effects meta-analysis, generated with known mean and between-study heterogeneity.

| 列 | 型 | Studio の初期の尺度 | 欠測 | 値 |
|---|---|---|---:|---|
| `study_id` | text | nominal | 0 | 異なる値 40 (例: `Study-01`, `Study-02`, `Study-03`, `Study-04`, `Study-05`) |
| `n_treatment` | integer | continuous | 0 | 100 〜 493 (異なる値 40) |
| `events_treatment` | integer | continuous | 0 | 12 〜 251 (異なる値 35) |
| `n_control` | integer | continuous | 0 | 149 〜 495 (異なる値 37) |
| `events_control` | integer | continuous | 0 | 18 〜 186 (異なる値 37) |
| `log_odds_ratio_cc` | number | continuous | 0 | -0.31576262 〜 0.78385114 (異なる値 40) |
| `standard_error_cc` | number | continuous | 0 | 0.13283449 〜 0.38992621 (異なる値 40) |

### `numerical-stress` — Synthetic numerical stress-test data

256 行 × 8 列。CC0-1.0。Deterministic finite-valued fixture with near-collinearity, near-constant values, extreme scales, outliers, and explicit missing-value tokens.

| 列 | 型 | Studio の初期の尺度 | 欠測 | 値 |
|---|---|---|---:|---|
| `row_id` | integer | continuous | 0 | 1 〜 256 (異なる値 256) |
| `group` | text | nominal | 0 | `A`, `B`, `C` |
| `x` | number | continuous | 0 | -3.984375 〜 3.984375 (異なる値 256) |
| `x_almost_duplicate` | number | continuous | 0 | -3.9843750002 〜 3.9843749998 (異なる値 256) |
| `near_constant` | number | nominal | 0 | `1000000000000`, `1000000000000.5`, `1000000000001`, `1000000000001.5`, `1000000000002`, `1000000000002.5`, `1000000000003` |
| `tiny_scale` | number | continuous | 0 | 1e-150 〜 2.56e-148 (異なる値 256) |
| `huge_scale` | integer | continuous | 0 | 1e+150 〜 2.56e+152 (異なる値 256) |
| `response` | number | continuous | 4 | -5.08142338925 〜 42.929696024 (異なる値 252) |

### `air-quality-timeseries` — Synthetic Air Quality hourly time series

9358 行 × 15 列。CC0-1.0。Artificial hourly multi-sensor air-quality series shaped for time-series, correlation, and regression demonstrations; it is not a reconstruction of the excluded UCI measurements.

| 列 | 型 | Studio の初期の尺度 | 欠測 | 値 |
|---|---|---|---:|---|
| `Date` | text | nominal | 0 | 異なる値 390 (例: `10/03/2004`, `11/03/2004`, `12/03/2004`, `13/03/2004`, `14/03/2004`) |
| `Time` | text | nominal | 0 | 異なる値 24 (例: `00.00.00`, `01.00.00`, `02.00.00`, `03.00.00`, `04.00.00`) |
| `CO(GT)` | number | continuous | 0 | 2.3260296239 〜 4.2255384264 (異なる値 9358) |
| `PT08.S1(CO)` | number | continuous | 0 | 956.879532 〜 1039.850693 (異なる値 9357) |
| `NMHC(GT)` | number | continuous | 0 | 88 〜 131.999999 (異なる値 9356) |
| `C6H6(GT)` | number | continuous | 0 | 3.413811 〜 4.895589 (異なる値 9308) |
| `PT08.S2(NMHC)` | number | continuous | 0 | 718.160993 〜 782.32197 (異なる値 9358) |
| `NOx(GT)` | number | continuous | 0 | 145.316308 〜 218.394423 (異なる値 9358) |
| `PT08.S3(NOx)` | number | continuous | 0 | 1017.071456 〜 1050.012385 (異なる値 9355) |
| `NO2(GT)` | number | continuous | 0 | 62.680284 〜 79.228961 (異なる値 9352) |
| `PT08.S4(NO2)` | number | continuous | 0 | 1067.192675 〜 1217.526351 (異なる値 9357) |
| `PT08.S5(O3)` | number | continuous | 0 | 756.668566 〜 836.035531 (異なる値 9357) |
| `T` | number | continuous | 0 | 6.004455 〜 29.995533 (異なる値 9356) |
| `RH` | number | continuous | 0 | 36.052624 〜 73.947376 (異なる値 714) |
| `AH` | number | continuous | 0 | 1.254513 〜 1.737728 (異なる値 9272) |

## 2. アプリの組み込みデータ (`data: { builtin: '<名前>' }`)

選んだときにアプリの中で作る (`src/data/sample.js`)。

### `meta` — Synthetic meta-analysis example

8 行 × 3 列。

| 列 | 型 | Studio の初期の尺度 | 欠測 | 値 |
|---|---|---|---:|---|
| `Study` | text | nominal | 0 | `Study A`, `Study B`, `Study C`, `Study D`, `Study E`, `Study F`, `Study G`, `Study H` |
| `Effect` | number | continuous | 0 | -0.05 〜 0.4 (異なる値 8) |
| `SE` | number | continuous | 0 | 0.08 〜 0.15 (異なる値 8) |

### `meta-binary` — Synthetic binary meta-analysis example

8 行 × 11 列。

| 列 | 型 | Studio の初期の尺度 | 欠測 | 値 |
|---|---|---|---:|---|
| `Study` | text | nominal | 0 | `Trial A`, `Trial B`, `Trial C`, `Trial D`, `Trial E`, `Trial F`, `Trial G`, `Trial H` |
| `Treatment events` | number | continuous | 0 | 12 〜 26 (異なる値 8) |
| `Treatment non-events` | number | continuous | 0 | 74 〜 88 (異なる値 8) |
| `Control events` | number | continuous | 0 | 10 〜 18 (異なる値 7) |
| `Control non-events` | number | continuous | 0 | 82 〜 90 (異なる値 7) |
| `Treatment total` | number | continuous | 0 | 100 〜 100 (異なる値 1) |
| `Control total` | number | continuous | 0 | 100 〜 100 (異なる値 1) |
| `Group 1 events` | number | continuous | 0 | 8 〜 20 (異なる値 8) |
| `Group 1 person-time` | number | continuous | 0 | 120 〜 210 (異なる値 8) |
| `Group 2 events` | number | continuous | 0 | 11 〜 19 (異なる値 8) |
| `Group 2 person-time` | number | continuous | 0 | 125 〜 210 (異なる値 8) |

### `meta-regression` — Synthetic meta-regression example

9 行 × 4 列。

| 列 | 型 | Studio の初期の尺度 | 欠測 | 値 |
|---|---|---|---:|---|
| `Study` | text | nominal | 0 | `Study A`, `Study B`, `Study C`, `Study D`, `Study E`, `Study F`, `Study G`, `Study H`, `Study I` |
| `Effect` | number | continuous | 0 | -0.18 〜 0.43 (異なる値 9) |
| `SE` | number | continuous | 0 | 0.08 〜 0.13 (異なる値 6) |
| `Moderator` | number | continuous | 0 | -2 〜 2 (異なる値 9) |

### `meta-subgroup` — Synthetic meta-subgroup example

9 行 × 4 列。

| 列 | 型 | Studio の初期の尺度 | 欠測 | 値 |
|---|---|---|---:|---|
| `Study` | text | nominal | 0 | `Study A1`, `Study A2`, `Study A3`, `Study B1`, `Study B2`, `Study B3`, `Study C1`, `Study C2`, `Study C3` |
| `Effect` | number | continuous | 0 | -0.08 〜 0.41 (異なる値 9) |
| `SE` | number | continuous | 0 | 0.08 〜 0.13 (異なる値 6) |
| `Risk group` | factor | nominal | 0 | `Low risk`, `Moderate risk`, `High risk` |

### `network-meta` — Synthetic network meta-analysis example

8 行 × 5 列。

| 列 | 型 | Studio の初期の尺度 | 欠測 | 値 |
|---|---|---|---:|---|
| `Study` | text | nominal | 0 | `Study 1`, `Study 2`, `Study 3`, `Study 4`, `Study 5`, `Study 6`, `Study 7`, `Study 8` |
| `Treatment 1` | text | nominal | 0 | `A`, `B` |
| `Treatment 2` | text | nominal | 0 | `B`, `C` |
| `Effect` | number | continuous | 0 | 0.15 〜 0.35 (異なる値 8) |
| `SE` | number | continuous | 0 | 0.09 〜 0.14 (異なる値 5) |

### `arima` — Synthetic monthly ARIMA example

48 行 × 2 列。

| 列 | 型 | Studio の初期の尺度 | 欠測 | 値 |
|---|---|---|---:|---|
| `Month` | text | nominal | 0 | 異なる値 48 (例: `2020-01`, `2020-02`, `2020-03`, `2020-04`, `2020-05`) |
| `Value` | number | continuous | 0 | 68.369 〜 99.537 (異なる値 48) |

### `arima-xreg` — Synthetic ARIMA external-regressor example

48 行 × 4 列。

| 列 | 型 | Studio の初期の尺度 | 欠測 | 値 |
|---|---|---|---:|---|
| `Month` | text | nominal | 0 | 異なる値 48 (例: `2020-01`, `2020-02`, `2020-03`, `2020-04`, `2020-05`) |
| `Value` | number | continuous | 0 | 50.8693 〜 71.0882 (異なる値 48) |
| `Marketing` | number | continuous | 0 | 2.4132 〜 5.7496 (異なる値 48) |
| `Price` | number | continuous | 0 | 17.83 〜 25.845 (異なる値 48) |

### `ets` — Synthetic monthly ETS example

36 行 × 2 列。

| 列 | 型 | Studio の初期の尺度 | 欠測 | 値 |
|---|---|---|---:|---|
| `Month` | text | nominal | 0 | 異なる値 36 (例: `2021-01`, `2021-02`, `2021-03`, `2021-04`, `2021-05`) |
| `Value` | number | continuous | 0 | 68.548 〜 108.304 (異なる値 36) |

### `spectrum` — Synthetic monthly spectral example

96 行 × 3 列。

| 列 | 型 | Studio の初期の尺度 | 欠測 | 値 |
|---|---|---|---:|---|
| `Month` | text | nominal | 0 | 異なる値 96 (例: `2018-01`, `2018-02`, `2018-03`, `2018-04`, `2018-05`) |
| `Signal A` | number | continuous | 0 | 6.8104 〜 13.205 (異なる値 96) |
| `Signal B` | number | continuous | 0 | 5.584 〜 10.8989 (異なる値 96) |

### `croston` — Synthetic intermittent monthly demand example

60 行 × 2 列。

| 列 | 型 | Studio の初期の尺度 | 欠測 | 値 |
|---|---|---|---:|---|
| `Month` | text | nominal | 0 | 異なる値 60 (例: `2021-01`, `2021-02`, `2021-03`, `2021-04`, `2021-05`) |
| `Demand` | number | continuous | 0 | 0 〜 11 (異なる値 9) |

### `tslm` — Synthetic trend and seasonal regression example

60 行 × 2 列。

| 列 | 型 | Studio の初期の尺度 | 欠測 | 値 |
|---|---|---|---:|---|
| `Month` | text | nominal | 0 | 異なる値 60 (例: `2021-01`, `2021-02`, `2021-03`, `2021-04`, `2021-05`) |
| `Value` | number | continuous | 0 | 23.2486 〜 44.2371 (異なる値 60) |

## 3. 例のために作ったデータ (`data: { dataset: '<id>' }`)

`src/data/preset-datasets/` (作り方は PRESETS_BRIEF.md の 4 節)。新しく作ったら、この節に足す必要はない (Claude が一覧を作り直す)。

### `paired-test-agreement` — 対応のある検査結果 (2 × 2 の度数)

2 行 × 3 列。治療の前後で 100 人を検査した結果。行が治療前の結果、列が治療後の結果の人数。

| 列 | 型 | Studio の初期の尺度 | 欠測 | 値 |
|---|---|---|---:|---|
| `before` | text | nominal | 0 | `positive`, `negative` |
| `after_positive` | integer | continuous | 0 | 5 〜 30 (異なる値 2) |
| `after_negative` | integer | continuous | 0 | 12 〜 53 (異なる値 2) |

## 2026-12-26 に足した合成データ (`data: { dataset: '<id>' }`)

専用の画面の例のために作った。乱数の種と作り方は各ファイルの `made`。名前と説明は英語と日本語だけ (ほかの 6 言語は訳待ち)。

| データ | 行数 | 内容 | 列 |
|---|---:|---|---|
| `back-pain-patients` | 300 | 標準の治療か新しい治療を受けた、架空の患者 300 人。3 か月後の痛み、仕事への復帰、受診の回数、休んだ日数、費用、楽になるまでの日数、睡眠時間、体調の点数、すすめられた運動のうち実際に行った割合 (0 から 1)。 | `patient`, `treatment`, `age`, `sex`, `pain`, `back_to_work`, `visits`, `sick_days`, `cost`, `days_to_relief`, `sleep_hours`, `wellbeing`, `exercises_done` |
| `rehab-programme` | 320 | リハビリ教室に参加するかを自分で決めた、架空の患者 320 人。若い人、症状の重い人ほど多く参加した。結果は、6 分間に歩けた距離 (m) と、1 年以内の再入院。 | `patient`, `joined`, `age`, `sex`, `severity`, `lives_alone`, `walk_metres`, `readmitted` |
| `relapse-follow-up` | 280 | 3 つの病院で手術を受け、最長 60 か月追った、架空の患者 280 人。病期、治療、年齢、血液型、リハビリを始めた月 (始めなかった人は空欄)、最初に起きたこと (再発、再発前の死亡、どちらもなし。event は再発か死亡が 1)。 | `patient`, `treatment`, `stage`, `age`, `hospital`, `blood_type`, `rehab_month`, `months`, `first_event`, `event` |
| `health-course` | 120 | 健康教室の前と後に同じことを尋ねた、架空の 120 人。たばこを吸う頻度、脳卒中の前ぶれを知っているか、クイズの点数 (0 から 20)。 | `person`, `smoking_before`, `smoking_after`, `knows_signs_before`, `knows_signs_after`, `quiz_before`, `quiz_after` |
| `image-readings` | 150 | 架空の画像 150 枚。2 人の読影者がつけた重さの段階、1 人目が 1 か月後につけ直した段階、それぞれが見た病変の種類、自動判定の結果、生検の結果。 | `image`, `reader_a`, `reader_b`, `reader_a_again`, `kind_reader_a`, `kind_reader_b`, `program`, `biopsy` |
| `lunch-illness` | 30 | 昼食会に出た架空の 30 人。食べた料理と、その夜に体調を崩したかどうか。 | `guest`, `egg_salad`, `soup`, `cream_cake`, `ill` |
| `ward-weekly-quality` | 36 | 架空の病棟の 36 週分。患者数とそのうちの感染、点検した記録 50 件と不備の数、投薬の誤り、延べ入院日数と転倒、感染から次の感染までの手術の数、薬の冷蔵庫の温度 (°C)。 | `week`, `patients`, `infections`, `charts_checked`, `charts_incomplete`, `medication_errors`, `bed_days`, `falls`, `operations_between`, `fridge_temperature` |
| `bottle-filling` | 125 | 架空の充填ライン。1 時間ごとに 5 本を抜き取って内容量 (ml) を量った、25 回分。 | `sample`, `volume_ml` |
| `bottle-samples` | 25 | 架空の充填ライン。1 時間ごとに抜き取った 5 本の内容量 (ml)、25 回分。1 行が 1 回分。 | `sample`, `bottle_1`, `bottle_2`, `bottle_3`, `bottle_4`, `bottle_5` |
| `drink-tastes` | 14 | 14 種類の飲み物につけた、1 (まったくない) から 9 (とても強い) までの架空の平均点。甘さ、すっぱさ、苦さ、炭酸、まろやかさ、香り。 | `drink`, `sweet`, `sour`, `bitter`, `fizzy`, `creamy`, `aroma` |
| `sleep-and-reaction` | 72 | 8 時間、6 時間、4 時間眠った人と、眠らなかった人 (18 人ずつ)、架空の 72 人。翌朝の反応時間 (ミリ秒) と、線をなぞる課題のずれ (mm)。 | `volunteer`, `sleep`, `reaction_ms`, `tracking_error` |
| `vaccine-trials` | 12 | 架空の試験 12 件。ワクチンとプラセボのそれぞれで、発病した人数、しなかった人数、観察した延べ年数 (人年)。発病はまれ。 | `trial`, `vaccine_ill`, `vaccine_well`, `vaccine_years`, `placebo_ill`, `placebo_well`, `placebo_years` |
| `small-study-effects` | 24 | 痛みを和らげる運動についての、架空の研究 24 件。それぞれの効果の大きさ (標準化した差。0 より大きいと痛みが軽い) と標準誤差。効果が出なかった小さな研究は、ほとんど入っていない。 | `study`, `effect`, `se` |
| `bicycle-helmets` | 8 | 自転車で転んだ架空の 680 人を、年齢層、ヘルメットの有無、頭のけがの有無の組み合わせごとに数えた人数。1 行が 1 つの組み合わせ。 | `age_group`, `helmet`, `head_injury`, `people` |
| `blood-tests-long` | 36 | 架空の患者 12 人の血液検査 3 項目を、1 行に 1 項目ずつ、項目の名前と値で書いた表。 | `patient`, `name`, `value` |
