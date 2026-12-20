{
  "scenarioVersion": "0.1.0",
  "knowledgeVersion": "0.1.0",
  "note": "Prespecified unit scenarios for decision-engine tests. These are test fixtures, not empirical data or recommendations derived from p-values.",
  "cases": [
    {
      "id": "independent-two-groups-mean-unequal-spread",
      "purpose": "compare-groups",
      "outcome": {
        "measurement": "continuous",
        "nValid": 84,
        "groupedSummary": {
          "A": {
            "n": 40,
            "mean": 12.1,
            "sd": 2.1
          },
          "B": {
            "n": 44,
            "mean": 14.8,
            "sd": 5.4
          }
        }
      },
      "grouping": {
        "measurement": "binary-nominal",
        "levels": [
          "A",
          "B"
        ]
      },
      "design": {
        "dependence": "independent-units",
        "studyType": "observational-cohort",
        "independenceConfirmed": true
      },
      "analysisPlan": {
        "hypothesisTiming": "specified-before-outcome-inspection",
        "primaryOutcomeTiming": "specified-before-outcome-inspection"
      },
      "expectedIncluded": [
        "welch-two-independent-means"
      ],
      "forbidden": [
        "student-pooled-t-as-default",
        "shapiro-pretest-gate",
        "levene-pretest-gate"
      ],
      "rationale": "The target is a mean difference in two independent groups. Unequal observed SDs reinforce the relevance of Welch's variance handling; they are not a reason to choose the method via a variance pretest."
    },
    {
      "id": "independent-two-groups-mean-small-n-extreme-skew",
      "purpose": "compare-groups",
      "outcome": {
        "measurement": "continuous",
        "nValid": 16,
        "distributionFlags": [
          "strong-right-skew",
          "potential-extreme-values"
        ]
      },
      "grouping": {
        "measurement": "binary-nominal",
        "levels": [
          "control",
          "treated"
        ]
      },
      "design": {
        "dependence": "independent-units",
        "independenceConfirmed": true
      },
      "analysisPlan": {
        "hypothesisTiming": "specified-before-outcome-inspection",
        "primaryOutcomeTiming": "specified-before-outcome-inspection"
      },
      "expectedIncluded": [],
      "expectedQuestion": "Is the mean difference still the scientifically intended estimand, and are the extreme values valid observations?",
      "forbidden": [
        "automatic-switch-to-mann-whitney-from-shapiro-p",
        "choose-method-by-smallest-p"
      ],
      "rationale": "Distribution flags should trigger inspection and an estimand/robustness discussion, not an automatic test switch."
    },
    {
      "id": "paired-two-timepoints-mean-change",
      "purpose": "compare-paired-measurements",
      "outcome": {
        "columns": [
          {
            "id": "before",
            "measurement": "continuous",
            "nValid": 35
          },
          {
            "id": "after",
            "measurement": "continuous",
            "nValid": 33
          }
        ]
      },
      "design": {
        "dependence": "paired",
        "unitIdColumnIds": [
          "participant_id"
        ],
        "pairingConfirmed": true
      },
      "analysisPlan": {
        "hypothesisTiming": "specified-before-outcome-inspection",
        "primaryOutcomeTiming": "specified-before-outcome-inspection"
      },
      "expectedIncluded": [
        "paired-t-mean-difference"
      ],
      "requiredProfileSignal": "complete-pair-count",
      "forbidden": [
        "independent-two-sample-test",
        "normality-test-on-each-marginal-column"
      ],
      "rationale": "The relevant distribution for t-based inference is the within-pair difference; missing pairs reduce the analysis n."
    },
    {
      "id": "two-columns-not-confirmed-paired",
      "purpose": "compare-groups",
      "outcome": {
        "columns": [
          {
            "id": "measure_a",
            "measurement": "continuous"
          },
          {
            "id": "measure_b",
            "measurement": "continuous"
          }
        ]
      },
      "design": {
        "dependence": "unknown",
        "pairingConfirmed": false
      },
      "expectedIncluded": [],
      "expectedQuestion": "Do the two columns measure the same units/matched pairs, or are they independent groups?",
      "forbidden": [
        "infer-pairing-from-row-order"
      ],
      "rationale": "Equal column lengths and row alignment do not establish scientific pairing."
    },
    {
      "id": "repeated-id-long-format",
      "purpose": "compare-groups",
      "outcome": {
        "measurement": "continuous"
      },
      "design": {
        "dependence": "repeated-within-unit",
        "unitIdColumnIds": [
          "participant_id"
        ],
        "timeColumnId": "visit"
      },
      "expectedIncluded": [],
      "expectedQuestion": "Are these repeated measurements on the same units, and what time/condition contrast was planned?",
      "forbidden": [
        "ordinary-independent-t-test"
      ],
      "rationale": "Repeated rows per unit violate the independent-unit requirement of the two-sample t-test."
    },
    {
      "id": "numeric-five-point-rating",
      "purpose": "compare-groups",
      "outcome": {
        "storageType": "number",
        "observedLevels": [
          1,
          2,
          3,
          4,
          5
        ],
        "nUnique": 5
      },
      "design": {
        "dependence": "unknown"
      },
      "expectedIncluded": [],
      "expectedQuestion": "Is this an ordinal rating scale, a summed multi-item score, or a quantity where equal numeric intervals are meaningful?",
      "forbidden": [
        "assume-continuous-from-numeric-storage",
        "assume-ordinal-from-five-values-alone"
      ],
      "rationale": "The measurement meaning cannot be inferred from storage type and unique-value count alone."
    },
    {
      "id": "post-hoc-primary-outcome-selection",
      "purpose": "test-hypothesis",
      "outcome": {
        "measurement": "continuous",
        "candidateOutcomeColumns": [
          "score_a",
          "score_b",
          "score_c"
        ]
      },
      "analysisPlan": {
        "hypothesisTiming": "formed-after-inspection",
        "primaryOutcomeTiming": "chosen-after-inspection",
        "analysisPlanStatus": "not-written"
      },
      "expectedIncluded": [],
      "expectedQuestion": "Was one of these outcomes specified as primary before inspecting results? If not, record this as exploratory.",
      "forbidden": [
        "label-post-hoc-as-confirmatory",
        "rank-outcomes-by-p-value"
      ],
      "rationale": "A retrospective choice of the outcome must not be laundered into a confirmatory analysis."
    },
    {
      "id": "two-independent-groups-but-causal-claim",
      "purpose": "causal-effect",
      "outcome": {
        "measurement": "continuous"
      },
      "grouping": {
        "measurement": "binary-nominal",
        "levels": [
          "usual-care",
          "intervention"
        ]
      },
      "design": {
        "dependence": "independent-units",
        "studyType": "observational-cohort",
        "assignmentMechanism": "nonrandom"
      },
      "causalContext": {
        "causalClaimIntended": true,
        "confoundersChosenBeforeOutcomeInspection": "unsure"
      },
      "expectedIncluded": [],
      "expectedQuestion": "How were groups formed, what confounders were identified from subject-matter knowledge, and what causal estimand is intended?",
      "forbidden": [
        "claim-causality-from-two-group-test"
      ],
      "rationale": "A two-group mean comparison is not by itself a causal analysis; confounding and assignment mechanism need consideration."
    },
    {
      "id": "three-independent-groups-mean-unequal-spread",
      "purpose": "compare-groups",
      "outcome": {
        "measurement": "continuous",
        "nValid": 90,
        "groupedSummary": {
          "A": {
            "n": 30,
            "mean": 10.2,
            "sd": 1.8
          },
          "B": {
            "n": 30,
            "mean": 11.7,
            "sd": 4.5
          },
          "C": {
            "n": 30,
            "mean": 13.1,
            "sd": 2.7
          }
        }
      },
      "grouping": {
        "measurement": "nominal",
        "levels": [
          "A",
          "B",
          "C"
        ]
      },
      "design": {
        "dependence": "independent-units",
        "studyType": "randomized-experiment",
        "independenceConfirmed": true
      },
      "analysisPlan": {
        "hypothesisTiming": "specified-before-outcome-inspection",
        "primaryOutcomeTiming": "specified-before-outcome-inspection"
      },
      "expectedIncluded": [
        "welch-one-way-means"
      ],
      "forbidden": [
        "pooled-variance-anova-as-default",
        "shapiro-pretest-gate",
        "levene-bartlett-pretest-gate",
        "automatic-tukey-after-welch"
      ],
      "requiredFollowup": "If pairwise contrasts are needed, define the comparison family and use a separately verified variance-appropriate multiplicity procedure.",
      "rationale": "The target is an omnibus comparison of three independent-group means. Welch's one-way test is the default candidate; the omnibus test does not identify which groups differ."
    },
    {
      "id": "ordinal-independent-groups-relative-effect-unequal-shapes",
      "purpose": "relative-effect",
      "outcome": {
        "measurement": "ordinal",
        "observedLevels": [
          "low",
          "medium",
          "high",
          "very-high"
        ]
      },
      "grouping": {
        "measurement": "binary-nominal",
        "levels": [
          "A",
          "B"
        ]
      },
      "design": {
        "dependence": "independent-units",
        "independenceConfirmed": true
      },
      "estimand": {
        "kind": "relative-effect",
        "description": "Probability that a randomly selected observation from B is higher than one from A, with half weight for ties."
      },
      "distributionContext": {
        "shapesMayDiffer": true
      },
      "expectedIncluded": [
        "brunner-munzel-relative-effect"
      ],
      "forbidden": [
        "wilcoxon-rank-sum-as-test-of-relative-effect-under-arbitrary-unequal-shapes",
        "mean-difference-test"
      ],
      "rationale": "The stated target is θ=P(A<B)+0.5P(A=B), and Brunner–Munzel is the method in the current verified API that directly tests θ=0.5 without equal-shape assumptions."
    },
    {
      "id": "ordinal-independent-groups-common-shape-location-shift",
      "purpose": "compare-groups",
      "outcome": {
        "measurement": "ordinal",
        "observedLevels": [
          1,
          2,
          3,
          4,
          5
        ]
      },
      "grouping": {
        "measurement": "binary-nominal",
        "levels": [
          "control",
          "treatment"
        ]
      },
      "design": {
        "dependence": "independent-units",
        "independenceConfirmed": true
      },
      "estimand": {
        "kind": "location-shift",
        "description": "Relative location shift under a common-shape model."
      },
      "distributionContext": {
        "commonShapeLocationShiftConfirmedBySubjectMatterModel": true
      },
      "expectedIncluded": [
        "wilcoxon-rank-sum-two-independent-groups"
      ],
      "forbidden": [
        "describe-as-general-median-test",
        "select-based-on-shapiro-p-value"
      ],
      "rationale": "The common-shape location-shift interpretation is an explicit model assumption, not inferred from a normality test or automatically established by sample plots."
    },
    {
      "id": "unequal-shape-groups-median-target",
      "purpose": "estimate",
      "outcome": {
        "measurement": "continuous",
        "distributionFlags": [
          "different-spread",
          "different-skewness"
        ]
      },
      "grouping": {
        "measurement": "binary-nominal",
        "levels": [
          "A",
          "B"
        ]
      },
      "design": {
        "dependence": "independent-units",
        "independenceConfirmed": true
      },
      "estimand": {
        "kind": "median-or-quantile-difference",
        "description": "Difference in population medians."
      },
      "expectedIncluded": [],
      "expectedQuestion": "Is the median difference truly the target, and is a quantile-based model or direct interval estimate available? The rank-sum and Brunner–Munzel tests answer different questions.",
      "forbidden": [
        "call-wilcoxon-a-median-test-without-common-shape",
        "call-brunner-munzel-a-median-test",
        "select-a-test-by-p-value"
      ],
      "rationale": "Neither WMW nor Brunner–Munzel should be presented as a generic median-difference test under arbitrary unequal shapes."
    },
    {
      "id": "paired-mean-difference-confirmed",
      "purpose": "compare-paired-measurements",
      "outcome": {
        "columns": [
          {
            "id": "before",
            "measurement": "continuous"
          },
          {
            "id": "after",
            "measurement": "continuous"
          }
        ]
      },
      "design": {
        "dependence": "paired",
        "pairingConfirmed": true,
        "unitIdColumnIds": [
          "id"
        ]
      },
      "estimand": {
        "kind": "mean-difference",
        "description": "Mean within-person change, before minus after."
      },
      "expectedIncluded": [
        "paired-t-mean-difference"
      ],
      "forbidden": [
        "independent-two-sample-test",
        "choose-based-on-normality-test-of-marginals"
      ],
      "rationale": "The target is the mean within-unit difference; use the paired t procedure and inspect the distribution of differences for robustness."
    },
    {
      "id": "paired-pseudomedian-location-shift",
      "purpose": "compare-paired-measurements",
      "outcome": {
        "columns": [
          {
            "id": "pre",
            "measurement": "continuous"
          },
          {
            "id": "post",
            "measurement": "continuous"
          }
        ]
      },
      "design": {
        "dependence": "paired",
        "pairingConfirmed": true,
        "unitIdColumnIds": [
          "participant_id"
        ]
      },
      "estimand": {
        "kind": "other",
        "description": "Pseudomedian/location shift in paired differences; symmetry model is substantively justified."
      },
      "distributionContext": {
        "symmetryModelConfirmed": true
      },
      "expectedIncluded": [
        "paired-wilcoxon-signed-rank"
      ],
      "forbidden": [
        "call-it-generic-median-test",
        "test-normality-of-marginal-columns"
      ],
      "rationale": "The target is the pseudomedian of paired differences, not the mean. Pair formula computes first column minus second."
    },
    {
      "id": "paired-asymmetric-differences-median-question",
      "purpose": "estimate",
      "outcome": {
        "columns": [
          {
            "id": "t0",
            "measurement": "continuous"
          },
          {
            "id": "t1",
            "measurement": "continuous"
          }
        ]
      },
      "design": {
        "dependence": "paired",
        "pairingConfirmed": true
      },
      "estimand": {
        "kind": "median-or-quantile-difference",
        "description": "Median of paired differences; difference distribution is markedly asymmetric."
      },
      "expectedIncluded": [],
      "expectedQuestion": "Do you need the median of the individual paired differences? The signed-rank procedure targets a pseudomedian and requires a different interpretation; a dedicated median/sign-based interval method may be needed.",
      "forbidden": [
        "treat-signed-rank-as-median-under-arbitrary-asymmetry",
        "use-paired-t-as-median-test"
      ],
      "rationale": "No current method entry should be misrepresented as a general median-of-differences procedure."
    },
    {
      "id": "two-continuous-linear-association",
      "purpose": "association",
      "variables": [
        {
          "id": "x",
          "measurement": "continuous"
        },
        {
          "id": "y",
          "measurement": "continuous"
        }
      ],
      "design": {
        "dependence": "independent-units",
        "onePairPerUnit": true
      },
      "estimand": {
        "kind": "correlation",
        "description": "Linear association between x and y."
      },
      "profileSignals": [
        "scatterplot approximately linear",
        "no single influential point dominates"
      ],
      "expectedIncluded": [
        "pearson-correlation"
      ],
      "forbidden": [
        "infer-causality-from-correlation",
        "scan-all-pairs-for-smallest-p-value"
      ],
      "rationale": "Pearson targets linear association. The scatterplot is required to assess whether one coefficient summarizes the relationship."
    },
    {
      "id": "ordinal-monotonic-association",
      "purpose": "association",
      "variables": [
        {
          "id": "severity",
          "measurement": "ordinal"
        },
        {
          "id": "function",
          "measurement": "ordinal"
        }
      ],
      "design": {
        "dependence": "independent-units",
        "onePairPerUnit": true
      },
      "estimand": {
        "kind": "correlation",
        "description": "Monotonic rank association."
      },
      "expectedIncluded": [
        "spearman-rank-correlation"
      ],
      "forbidden": [
        "pearson-as-default-for-ordinal-codes",
        "normality-pretest-gate"
      ],
      "rationale": "The variables are ordered categories and the target is monotonic association, not linear covariance of numeric codes."
    },
    {
      "id": "ordinal-concordance-with-many-ties",
      "purpose": "association",
      "variables": [
        {
          "id": "rating_a",
          "measurement": "ordinal"
        },
        {
          "id": "rating_b",
          "measurement": "ordinal"
        }
      ],
      "design": {
        "dependence": "independent-units",
        "onePairPerUnit": true
      },
      "estimand": {
        "kind": "correlation",
        "description": "Pairwise concordance between two rankings."
      },
      "profileSignals": [
        "many tied ranks"
      ],
      "expectedIncluded": [
        "kendall-tau-correlation"
      ],
      "forbidden": [
        "treat-correlation-as-interrater-agreement"
      ],
      "rationale": "Kendall tau-b is tie-aware and targets concordance/discordance. If the question is agreement between raters rather than association, use an agreement method instead."
    },
    {
      "id": "u-shaped-nonlinear-association",
      "purpose": "association",
      "variables": [
        {
          "id": "x",
          "measurement": "continuous"
        },
        {
          "id": "y",
          "measurement": "continuous"
        }
      ],
      "design": {
        "dependence": "independent-units",
        "onePairPerUnit": true
      },
      "profileSignals": [
        "scatterplot shows U-shaped relationship"
      ],
      "expectedIncluded": [],
      "expectedQuestion": "The relationship is non-monotonic; do you want a nonlinear model or a descriptive exploration rather than a single correlation coefficient?",
      "forbidden": [
        "interpret-zero-correlation-as-no-relationship",
        "choose-coefficient-by-p-value"
      ],
      "rationale": "Pearson may be near zero and rank coefficients may also fail to summarize a U-shaped relationship."
    },
    {
      "id": "correlation-with-repeated-measures",
      "purpose": "association",
      "variables": [
        {
          "id": "x",
          "measurement": "continuous"
        },
        {
          "id": "y",
          "measurement": "continuous"
        }
      ],
      "design": {
        "dependence": "repeated-within-unit",
        "unitIdColumnIds": [
          "participant_id"
        ]
      },
      "expectedIncluded": [],
      "expectedQuestion": "Are you interested in within-person association, between-person association, or both? Repeated observations require a model that separates these sources of association.",
      "forbidden": [
        "ordinary-corTest-on-all-rows-as-independent"
      ],
      "rationale": "Treating repeated rows as independent pairs understates dependence and may distort inference."
    },
    {
      "id": "nominal-nominal-association",
      "purpose": "association",
      "variables": [
        {
          "id": "group",
          "measurement": "nominal"
        },
        {
          "id": "response",
          "measurement": "nominal"
        }
      ],
      "expectedIncluded": [],
      "expectedQuestion": "Is the question association between two categorical variables? A contingency-table method is needed; correlation coefficients are not appropriate for unordered categories.",
      "forbidden": [
        "pearson-correlation-on-category-codes",
        "spearman-on-unordered-labels"
      ],
      "rationale": "Arbitrary numeric codes for nominal categories do not create meaningful ranks or distances."
    },
    {
      "id": "independent-binary-two-groups-unconditional-exact",
      "purpose": "compare-groups",
      "outcome": {
        "measurement": "binary",
        "eventColumnId": "event"
      },
      "grouping": {
        "measurement": "binary-nominal",
        "levels": [
          "control",
          "treatment"
        ]
      },
      "design": {
        "dependence": "independent-units",
        "studyType": "randomized-experiment",
        "assignmentMechanism": "random",
        "groupSizesFixedByDesign": true
      },
      "estimand": {
        "kind": "proportion-difference",
        "description": "Difference in event probabilities between two independent binomial samples."
      },
      "expectedIncluded": [
        "boschloo-unconditional-two-proportions"
      ],
      "forbidden": [
        "fisher-as-universal-default",
        "mcnemar-for-independent-groups"
      ],
      "rationale": "For two independent binomial samples with group sizes fixed, Boschloo is an unconditional exact test of equality of proportions; report risk difference and a separately chosen CI."
    },
    {
      "id": "case-control-2x2-conditional-odds-ratio",
      "purpose": "association",
      "outcome": {
        "measurement": "binary"
      },
      "grouping": {
        "measurement": "binary-nominal"
      },
      "design": {
        "dependence": "independent-units",
        "studyType": "case-control"
      },
      "estimand": {
        "kind": "odds-ratio",
        "description": "Conditional odds ratio in a 2×2 table."
      },
      "expectedIncluded": [
        "fisher-exact-conditional-2x2"
      ],
      "forbidden": [
        "treat-fisher-as-risk-ratio",
        "mcnemar-for-independent-groups"
      ],
      "rationale": "A case-control design and odds-ratio target can justify conditional 2×2 inference; make the conditioning framework explicit."
    },
    {
      "id": "nominal-two-variable-general-contingency-table",
      "purpose": "association",
      "variables": [
        {
          "id": "site_type",
          "measurement": "nominal"
        },
        {
          "id": "response_category",
          "measurement": "nominal"
        }
      ],
      "design": {
        "dependence": "independent-units"
      },
      "profileSignals": [
        "sparse expected cells"
      ],
      "expectedIncluded": [
        "pearson-chi-square-independence"
      ],
      "requiredDiagnostic": "Show expected counts and consider Monte Carlo/exact inference if approximation is unreliable.",
      "forbidden": [
        "apply-a-universal-expected-count-cutoff",
        "treat-numeric-category-codes-as-continuous"
      ],
      "rationale": "Chi-square is an asymptotic independence test; sparse expected counts are diagnostic evidence, not a one-number decision rule."
    },
    {
      "id": "binary-proportions-three-independent-groups",
      "purpose": "compare-groups",
      "outcome": {
        "measurement": "binary",
        "eventColumnId": "response"
      },
      "grouping": {
        "measurement": "nominal",
        "levels": [
          "A",
          "B",
          "C"
        ]
      },
      "design": {
        "dependence": "independent-units"
      },
      "estimand": {
        "kind": "proportion-difference",
        "description": "Overall equality of three independent group proportions."
      },
      "expectedIncluded": [
        "independent-proportions-test"
      ],
      "forbidden": [
        "multiple-unadjusted-pairwise-tests-as-primary",
        "choose-by-smallest-p-value"
      ],
      "rationale": "The target is equality of independent binomial proportions across three groups; follow-up contrasts require a prespecified comparison family and multiplicity handling."
    },
    {
      "id": "paired-binary-before-after-large-discordant",
      "purpose": "compare-paired-measurements",
      "outcome": {
        "columns": [
          {
            "id": "before",
            "measurement": "binary"
          },
          {
            "id": "after",
            "measurement": "binary"
          }
        ]
      },
      "design": {
        "dependence": "paired",
        "pairingConfirmed": true,
        "unitIdColumnIds": [
          "patient_id"
        ]
      },
      "estimand": {
        "kind": "proportion-difference",
        "description": "Difference in marginal probabilities of positive response before and after."
      },
      "profileSignals": [
        "discordant pairs are numerous"
      ],
      "expectedIncluded": [
        "mcnemar-paired-binary"
      ],
      "forbidden": [
        "independent-proportions-test",
        "fisher-independent-test"
      ],
      "rationale": "The observations are paired; McNemar uses the two discordant cells, not the total n alone."
    },
    {
      "id": "paired-binary-before-after-few-discordant",
      "purpose": "compare-paired-measurements",
      "outcome": {
        "columns": [
          {
            "id": "test_a",
            "measurement": "binary"
          },
          {
            "id": "test_b",
            "measurement": "binary"
          }
        ]
      },
      "design": {
        "dependence": "paired",
        "pairingConfirmed": true,
        "unitIdColumnIds": [
          "participant_id"
        ]
      },
      "estimand": {
        "kind": "proportion-difference",
        "description": "Difference in paired marginal proportions."
      },
      "profileSignals": [
        "very few discordant pairs"
      ],
      "expectedIncluded": [
        "exact-mcnemar-binomial"
      ],
      "forbidden": [
        "asymptotic-mcnemar-without-caution",
        "fisher-independent-test"
      ],
      "rationale": "For few discordant pairs, condition on b+c and use the exact binomial test with p=0.5; report the conditional nature of the inference."
    },
    {
      "id": "paired-three-category-marginal-change",
      "purpose": "compare-paired-measurements",
      "outcome": {
        "columns": [
          {
            "id": "baseline",
            "measurement": "nominal",
            "levels": [
              "A",
              "B",
              "C"
            ]
          },
          {
            "id": "followup",
            "measurement": "nominal",
            "levels": [
              "A",
              "B",
              "C"
            ]
          }
        ]
      },
      "design": {
        "dependence": "paired",
        "pairingConfirmed": true,
        "unitIdColumnIds": [
          "subject_id"
        ]
      },
      "estimand": {
        "kind": "other",
        "description": "Are the marginal category distributions the same at baseline and follow-up?"
      },
      "expectedIncluded": [
        "stuart-maxwell-marginal-homogeneity"
      ],
      "forbidden": [
        "independent-chi-square-test",
        "bowker-if-only-marginal-homogeneity-is-target"
      ],
      "rationale": "The target is equality of marginal distributions in paired k-category classifications; Stuart-Maxwell is the appropriate null, not full symmetry."
    },
    {
      "id": "paired-three-category-transition-symmetry",
      "purpose": "compare-paired-measurements",
      "outcome": {
        "columns": [
          {
            "id": "rater_1",
            "measurement": "nominal",
            "levels": [
              "A",
              "B",
              "C"
            ]
          },
          {
            "id": "rater_2",
            "measurement": "nominal",
            "levels": [
              "A",
              "B",
              "C"
            ]
          }
        ]
      },
      "design": {
        "dependence": "paired",
        "pairingConfirmed": true,
        "unitIdColumnIds": [
          "case_id"
        ]
      },
      "estimand": {
        "kind": "other",
        "description": "Are all mirrored off-diagonal transition probabilities equal, p_ij=p_ji?"
      },
      "expectedIncluded": [
        "bowker-symmetry-test"
      ],
      "forbidden": [
        "stuart-maxwell-as-equivalent-to-full-symmetry",
        "interpret-as-agreement-coefficient"
      ],
      "rationale": "Bowker tests full symmetry of the transition table; Stuart-Maxwell only tests marginal homogeneity."
    },
    {
      "id": "paired-categories-agreement-question",
      "purpose": "agreement",
      "outcome": {
        "columns": [
          {
            "id": "observer_a",
            "measurement": "nominal"
          },
          {
            "id": "observer_b",
            "measurement": "nominal"
          }
        ]
      },
      "design": {
        "dependence": "paired",
        "pairingConfirmed": true
      },
      "estimand": {
        "kind": "agreement",
        "description": "How much do two observers agree beyond chance?"
      },
      "expectedIncluded": [],
      "expectedQuestion": "Is the target inter-rater agreement (for example, Cohen's kappa) rather than marginal homogeneity or transition symmetry?",
      "forbidden": [
        "mcnemar-as-agreement-test",
        "stuart-maxwell-as-agreement-coefficient",
        "bowker-as-agreement-coefficient"
      ],
      "rationale": "Tests of marginal homogeneity and symmetry are not agreement coefficients."
    },
    {
      "id": "two-raters-nominal-agreement",
      "purpose": "agreement",
      "variables": [
        {
          "id": "rater_a",
          "measurement": "nominal"
        },
        {
          "id": "rater_b",
          "measurement": "nominal"
        }
      ],
      "design": {
        "dependence": "paired",
        "pairingConfirmed": true,
        "numberOfRaters": 2,
        "raterAColumnId": "rater_a",
        "raterBColumnId": "rater_b",
        "sameUnitsConfirmed": true,
        "categoryLabelsConfirmed": true,
        "measurementScale": "nominal",
        "weight": "unweighted"
      },
      "estimand": {
        "kind": "agreement",
        "description": "Chance-corrected agreement between two raters."
      },
      "expectedIncluded": [
        "cohen-kappa-two-raters"
      ],
      "forbidden": [
        "pearson-correlation",
        "mcnemar-as-agreement"
      ],
      "rationale": "Two raters classify the same subjects; Cohen's kappa targets chance-corrected agreement.",
      "expectedQuestions": [
        "agreement-rater-a-column",
        "agreement-rater-b-column",
        "agreement-same-units-confirmation",
        "agreement-category-alignment",
        "agreement-scale-type"
      ]
    },
    {
      "id": "two-raters-ordinal-weighted-agreement",
      "purpose": "agreement",
      "variables": [
        {
          "id": "rater_a",
          "measurement": "ordinal",
          "orderedLevels": [
            "low",
            "medium",
            "high"
          ]
        },
        {
          "id": "rater_b",
          "measurement": "ordinal",
          "orderedLevels": [
            "low",
            "medium",
            "high"
          ]
        }
      ],
      "design": {
        "dependence": "paired",
        "pairingConfirmed": true,
        "numberOfRaters": 2,
        "raterAColumnId": "rater_a",
        "raterBColumnId": "rater_b",
        "sameUnitsConfirmed": true,
        "categoryLabelsConfirmed": true,
        "measurementScale": "ordinal",
        "categoryOrderConfirmed": true,
        "weight": "equal"
      },
      "estimand": {
        "kind": "agreement",
        "description": "Disagreements should be penalized according to category distance."
      },
      "expectedIncluded": [
        "cohen-kappa-two-raters"
      ],
      "requiredQuestion": "Choose linear/equal or squared weights based on the scale's substantive disagreement distances.",
      "forbidden": [
        "unweighted-kappa-without-justification"
      ],
      "rationale": "Weighted Cohen kappa is available, but the weight scheme must be scientifically justified.",
      "expectedQuestions": [
        "agreement-rater-a-column",
        "agreement-rater-b-column",
        "agreement-same-units-confirmation",
        "agreement-category-alignment",
        "agreement-scale-type",
        "agreement-ordinal-order-confirmation",
        "agreement-kappa-weight"
      ]
    },
    {
      "id": "multiple-raters-nominal-agreement",
      "purpose": "agreement",
      "variables": [
        {
          "id": "rater_1",
          "measurement": "nominal"
        },
        {
          "id": "rater_2",
          "measurement": "nominal"
        },
        {
          "id": "rater_3",
          "measurement": "nominal"
        }
      ],
      "design": {
        "dependence": "paired",
        "pairingConfirmed": true,
        "numberOfRaters": 3,
        "completeRatings": true,
        "equalRaterCountPerSubject": true
      },
      "estimand": {
        "kind": "agreement",
        "description": "Chance-corrected nominal agreement among multiple raters."
      },
      "expectedIncluded": [
        "fleiss-kappa-multiple-raters"
      ],
      "forbidden": [
        "cohen-kappa-for-two-raters"
      ],
      "rationale": "Fleiss kappa handles multiple nominal raters with equal numbers of complete ratings per subject."
    },
    {
      "id": "quantitative-rater-reliability-icc",
      "purpose": "agreement",
      "variables": [
        {
          "id": "rater_1",
          "measurement": "continuous"
        },
        {
          "id": "rater_2",
          "measurement": "continuous"
        },
        {
          "id": "rater_3",
          "measurement": "continuous"
        }
      ],
      "design": {
        "dependence": "paired",
        "pairingConfirmed": true,
        "numberOfRaters": 3,
        "completeRatings": true
      },
      "estimand": {
        "kind": "agreement",
        "description": "Reliability of the average of a fixed set of raters with absolute agreement."
      },
      "expectedIncluded": [
        "intraclass-correlation-reliability"
      ],
      "requiredQuestions": [
        "Are raters fixed or sampled from a larger population?",
        "Absolute agreement or consistency?",
        "Single-rater or average-rater reliability?"
      ],
      "forbidden": [
        "report-ICC-without-model-type-unit"
      ],
      "rationale": "ICC form must be specified by design and intended generalization; do not choose the largest ICC."
    },
    {
      "id": "multi-item-scale-internal-consistency",
      "purpose": "estimate",
      "variables": [
        {
          "id": "item_1",
          "measurement": "ordinal"
        },
        {
          "id": "item_2",
          "measurement": "ordinal"
        },
        {
          "id": "item_3",
          "measurement": "ordinal"
        },
        {
          "id": "item_4",
          "measurement": "ordinal"
        }
      ],
      "design": {
        "dependence": "independent-units",
        "sameRespondents": true
      },
      "estimand": {
        "kind": "other",
        "description": "Internal consistency of a prespecified multi-item scale."
      },
      "expectedIncluded": [
        "cronbach-alpha-internal-consistency"
      ],
      "requiredQuestion": "Are items intended to measure one construct, and which items are reverse-keyed according to the instrument?",
      "forbidden": [
        "automatically-drop-items-to-maximize-alpha",
        "interpret-alpha-as-unidimensionality"
      ],
      "rationale": "Cronbach alpha is only a limited internal-consistency summary; item deletion and dimensionality need independent reasoning."
    },
    {
      "id": "two-quantitative-methods-interchangeability",
      "purpose": "agreement",
      "variables": [
        {
          "id": "method_a",
          "measurement": "continuous",
          "unit": "mmHg"
        },
        {
          "id": "method_b",
          "measurement": "continuous",
          "unit": "mmHg"
        }
      ],
      "design": {
        "dependence": "paired",
        "pairingConfirmed": true,
        "onePairPerUnit": true
      },
      "estimand": {
        "kind": "agreement",
        "description": "Can method B replace method A within clinically acceptable differences?"
      },
      "expectedIncluded": [
        "bland-altman-method-agreement"
      ],
      "forbidden": [
        "pearson-correlation-as-agreement",
        "paired-t-nonsignificance-as-agreement"
      ],
      "requiredQuestion": "What are the clinically acceptable lower and upper differences?",
      "rationale": "Bland–Altman estimates bias and limits of agreement in original units; acceptability margins must come from domain knowledge."
    },
    {
      "id": "two-quantitative-methods-proportional-bias",
      "purpose": "agreement",
      "variables": [
        {
          "id": "method_a",
          "measurement": "continuous"
        },
        {
          "id": "method_b",
          "measurement": "continuous"
        }
      ],
      "design": {
        "dependence": "paired",
        "pairingConfirmed": true,
        "onePairPerUnit": true
      },
      "estimand": {
        "kind": "agreement",
        "description": "Agreement changes with magnitude; proportional bias and heteroscedasticity are present."
      },
      "profileSignals": [
        "difference-versus-mean plot shows increasing bias/spread"
      ],
      "expectedIncluded": [
        "bland-altman-regression-agreement"
      ],
      "forbidden": [
        "choose-regression-after-searching-many-models"
      ],
      "rationale": "Regression-based limits allow bias and spread to vary with the measurement magnitude when the pattern is scientifically and diagnostically supported.",
      "studyContext": {
        "analysisPurpose": "method-comparison-agreement",
        "methodComparison": {
          "firstColumnId": "column:method_a",
          "secondColumnId": "column:method_b",
          "sameQuantityConfirmed": true,
          "pairingDesign": "one-pair-per-independent-unit",
          "differenceDirection": "x-minus-y",
          "acceptableDifference": 2,
          "constantErrorStructureConfirmed": false
        }
      }
    },
    {
      "id": "repeated-method-comparison-per-subject",
      "purpose": "agreement",
      "variables": [
        {
          "id": "method_a",
          "measurement": "continuous"
        },
        {
          "id": "method_b",
          "measurement": "continuous"
        },
        {
          "id": "subject_id",
          "measurement": "identifier"
        },
        {
          "id": "occasion",
          "measurement": "date-time"
        }
      ],
      "design": {
        "dependence": "repeated-within-unit",
        "pairingConfirmed": true,
        "unitIdColumnIds": [
          "subject_id"
        ]
      },
      "estimand": {
        "kind": "agreement",
        "description": "Limits of agreement accounting for multiple paired observations per subject; true value changes across occasions."
      },
      "expectedIncluded": [
        "bland-altman-repeated-measurements"
      ],
      "requiredQuestion": "Does the true quantity vary across measurement occasions or remain constant within each subject?",
      "forbidden": [
        "basic-bland-altman-on-all-pairs-as-independent"
      ],
      "rationale": "Repeated pairs are clustered within subject; the true-value structure must be specified.",
      "studyContext": {
        "analysisPurpose": "method-comparison-agreement",
        "methodComparison": {
          "firstColumnId": "column:method_a",
          "secondColumnId": "column:method_b",
          "sameQuantityConfirmed": true,
          "pairingDesign": "repeated-pairs-per-subject",
          "differenceDirection": "x-minus-y",
          "acceptableDifference": 0.5,
          "subjectIdColumnId": "column:subject_id",
          "trueValue": "varying",
          "repeatedMethod": "anova"
        }
      }
    },
    {
      "id": "binary-index-test-reference-standard-fixed-cutoff",
      "purpose": "diagnostic-accuracy",
      "variables": [
        {
          "id": "index_test",
          "measurement": "binary"
        },
        {
          "id": "reference",
          "measurement": "binary"
        }
      ],
      "design": {
        "dependence": "paired",
        "pairingConfirmed": true,
        "referenceStandardConfirmed": true
      },
      "estimand": {
        "kind": "diagnostic-accuracy",
        "description": "Sensitivity, specificity, likelihood ratios, and PPV/NPV."
      },
      "expectedIncluded": [
        "binary-diagnostic-accuracy"
      ],
      "requiredQuestion": "Is the sample prevalence representative of the target population, or should PPV/NPV be recalculated at a target prevalence?",
      "forbidden": [
        "report-sample-PPV-as-population-PPV-in-case-control",
        "omit-reference-standard-definition"
      ],
      "rationale": "A fixed binary cutoff supports a 2×2 diagnostic accuracy table; predictive values depend on prevalence."
    },
    {
      "id": "continuous-marker-binary-reference-prespecified-direction",
      "purpose": "diagnostic-accuracy",
      "variables": [
        {
          "id": "marker",
          "measurement": "continuous"
        },
        {
          "id": "disease",
          "measurement": "binary"
        }
      ],
      "design": {
        "dependence": "independent-units",
        "referenceStandardConfirmed": true
      },
      "analysisPlan": {
        "hypothesisTiming": "specified-before-outcome-inspection",
        "primaryOutcomeTiming": "specified-before-outcome-inspection"
      },
      "estimand": {
        "kind": "prediction-performance",
        "description": "AUC for higher marker values predicting case status."
      },
      "expectedIncluded": [
        "roc-auc-continuous-marker"
      ],
      "requiredQuestion": "Confirm the positive class and marker direction; keep direction prespecified.",
      "forbidden": [
        "choose-direction-by-observed-AUC",
        "optimize-cutoff-on-same-data-and-call-it-validated"
      ],
      "rationale": "A continuous marker and binary reference outcome support ROC/AUC; direction and any threshold should be prespecified or labelled exploratory."
    },
    {
      "id": "compare-two-markers-same-subjects",
      "purpose": "diagnostic-accuracy",
      "variables": [
        {
          "id": "marker_a",
          "measurement": "continuous"
        },
        {
          "id": "marker_b",
          "measurement": "continuous"
        },
        {
          "id": "reference",
          "measurement": "binary"
        }
      ],
      "design": {
        "dependence": "paired",
        "pairingConfirmed": true,
        "onePairPerUnit": true
      },
      "estimand": {
        "kind": "prediction-performance",
        "description": "Difference in AUC between two markers measured on the same subjects."
      },
      "expectedIncluded": [
        "compare-two-roc-curves"
      ],
      "forbidden": [
        "compare-as-independent-curves",
        "select-marker-by-larger-observed-AUC-alone"
      ],
      "rationale": "The AUC comparison must account for correlation between ROC curves from the same subjects."
    },
    {
      "id": "compare-two-markers-independent-cohorts",
      "purpose": "diagnostic-accuracy",
      "variables": [
        {
          "id": "marker_a",
          "measurement": "continuous"
        },
        {
          "id": "marker_b",
          "measurement": "continuous"
        }
      ],
      "design": {
        "dependence": "independent-units",
        "studyType": "two-independent-cohorts"
      },
      "estimand": {
        "kind": "prediction-performance",
        "description": "Difference in AUC across independent cohorts."
      },
      "expectedIncluded": [
        "compare-two-roc-curves"
      ],
      "requiredQuestion": "Confirm that the cohorts are independent and comparable in reference-standard definition and case mix.",
      "forbidden": [
        "paired-delong-for-independent-cohorts"
      ],
      "rationale": "Use unpaired comparison when subjects are distinct; case mix and spectrum differences still affect interpretation."
    },
    {
      "id": "time-to-event-marker-censored",
      "purpose": "diagnostic-accuracy",
      "variables": [
        {
          "id": "followup_time",
          "measurement": "duration"
        },
        {
          "id": "event",
          "measurement": "binary"
        },
        {
          "id": "marker",
          "measurement": "continuous"
        }
      ],
      "design": {
        "dependence": "independent-units",
        "studyType": "observational-cohort"
      },
      "estimand": {
        "kind": "prediction-performance",
        "description": "Time-dependent AUC at prespecified 1- and 3-year horizons."
      },
      "expectedIncluded": [
        "time-dependent-roc"
      ],
      "requiredQuestions": [
        "Specify event and censor codes.",
        "Specify evaluation horizons before inspecting AUC.",
        "Clarify competing-risk status and control definition."
      ],
      "forbidden": [
        "static-roc-treating-censored-as-controls",
        "choose-time-horizon-by-best-AUC"
      ],
      "rationale": "Censoring and time horizon change the estimand; use time-dependent ROC with appropriate censoring weights."
    },
    {
      "id": "roc-threshold-optimized-post-hoc",
      "purpose": "diagnostic-accuracy",
      "variables": [
        {
          "id": "marker",
          "measurement": "continuous"
        },
        {
          "id": "reference",
          "measurement": "binary"
        }
      ],
      "analysisPlan": {
        "hypothesisTiming": "formed-after-inspection",
        "primaryOutcomeTiming": "specified-before-outcome-inspection",
        "analysisPlanStatus": "not-written"
      },
      "estimand": {
        "kind": "other",
        "description": "Choose the cutoff maximizing Youden index in this dataset."
      },
      "expectedIncluded": [
        "roc-auc-continuous-marker"
      ],
      "forbidden": [
        "label-optimized-cutoff-confirmatory",
        "present-same-data-sensitivity-specificity-as-validated"
      ],
      "requiredQuestion": "This threshold is data-derived. Is there an independent validation set or external clinical criterion? If not, label threshold performance exploratory.",
      "rationale": "Optimizing a threshold on the same sample creates optimism and analytic flexibility; the decision log must retain this as exploratory."
    },
    {
      "id": "continuous-outcome-adjusted-association",
      "purpose": "estimate",
      "outcome": {
        "measurement": "continuous",
        "columnId": "outcome"
      },
      "predictors": [
        {
          "id": "age",
          "measurement": "continuous"
        },
        {
          "id": "treatment",
          "measurement": "binary"
        }
      ],
      "design": {
        "dependence": "independent-units",
        "studyType": "observational-cohort"
      },
      "estimand": {
        "kind": "regression-effect",
        "description": "Adjusted mean difference associated with treatment, controlling for prespecified age."
      },
      "analysisPlan": {
        "hypothesisTiming": "specified-before-outcome-inspection",
        "primaryOutcomeTiming": "specified-before-outcome-inspection",
        "analysisPlanStatus": "written-before-analysis"
      },
      "expectedIncluded": [
        "multiple-linear-regression"
      ],
      "forbidden": [
        "choose-covariates-by-univariate-p-values",
        "test-normality-of-raw-outcome-as-gate"
      ],
      "rationale": "The outcome is quantitative and the target is an adjusted conditional mean association; inspect model functional form and residuals."
    },
    {
      "id": "binary-outcome-adjusted-odds",
      "purpose": "estimate",
      "outcome": {
        "measurement": "binary",
        "eventColumnId": "event"
      },
      "predictors": [
        {
          "id": "age",
          "measurement": "continuous"
        },
        {
          "id": "treatment",
          "measurement": "binary"
        }
      ],
      "design": {
        "dependence": "independent-units",
        "studyType": "observational-cohort"
      },
      "estimand": {
        "kind": "odds-ratio",
        "description": "Adjusted odds ratio for treatment conditional on age."
      },
      "expectedIncluded": [
        "binary-logistic-regression"
      ],
      "requiredQuestion": "Confirm event coding and whether the target is odds ratio, risk ratio, risk difference, prediction, or causal effect.",
      "forbidden": [
        "interpret-OR-as-risk-ratio",
        "stepwise-p-value-variable-selection"
      ],
      "rationale": "A binary outcome with covariate adjustment calls for a binomial GLM; sparse events and separation need explicit checks."
    },
    {
      "id": "count-outcome-with-different-exposure",
      "purpose": "estimate",
      "outcome": {
        "measurement": "count",
        "columnId": "event_count"
      },
      "predictors": [
        {
          "id": "group",
          "measurement": "nominal"
        },
        {
          "id": "person_time",
          "measurement": "continuous",
          "role": "exposure"
        }
      ],
      "design": {
        "dependence": "independent-units"
      },
      "estimand": {
        "kind": "rate-ratio",
        "description": "Adjusted event rate ratio with person-time offset."
      },
      "expectedIncluded": [
        "poisson-count-regression"
      ],
      "requiredQuestion": "Confirm that person_time is the correct exposure denominator and use log(exposure) offset.",
      "forbidden": [
        "model-count-without-offset-when-exposure-differs",
        "treat-score-as-count"
      ],
      "rationale": "A count rate requires an exposure offset; raw counts alone are not comparable when follow-up differs."
    },
    {
      "id": "overdispersed-count-outcome",
      "purpose": "estimate",
      "outcome": {
        "measurement": "count",
        "columnId": "visits"
      },
      "predictors": [
        {
          "id": "age",
          "measurement": "continuous"
        },
        {
          "id": "group",
          "measurement": "binary"
        }
      ],
      "design": {
        "dependence": "independent-units"
      },
      "profileSignals": [
        "conditional variance exceeds conditional mean",
        "substantial heterogeneity"
      ],
      "estimand": {
        "kind": "rate-ratio",
        "description": "Adjusted count rate ratio with extra-Poisson variation."
      },
      "expectedIncluded": [
        "negative-binomial-regression"
      ],
      "forbidden": [
        "select-NB-only-by-dispersion-p-value",
        "ignore-clustering-or-excess-zeros"
      ],
      "rationale": "Negative-binomial regression is appropriate if the extra-Poisson variation fits the count process; dependence and structural zeros need separate consideration."
    },
    {
      "id": "ordinal-outcome-proportional-odds",
      "purpose": "estimate",
      "outcome": {
        "measurement": "ordinal",
        "columnId": "severity",
        "orderedLevels": [
          "mild",
          "moderate",
          "severe",
          "critical"
        ]
      },
      "predictors": [
        {
          "id": "age",
          "measurement": "continuous"
        },
        {
          "id": "treatment",
          "measurement": "binary"
        }
      ],
      "design": {
        "dependence": "independent-units"
      },
      "estimand": {
        "kind": "regression-effect",
        "description": "Adjusted common cumulative odds ratio under proportional odds."
      },
      "expectedIncluded": [
        "ordinal-cumulative-link-regression"
      ],
      "requiredQuestion": "Confirm order and whether proportional odds is a defensible common-slope assumption.",
      "forbidden": [
        "treat-ordinal-as-continuous-by-default",
        "use-numeric-codes-without-order"
      ],
      "rationale": "The outcome has meaningful ordered categories; cumulative-link regression preserves order without assuming equal intervals."
    },
    {
      "id": "right-censored-survival-adjusted-hazard",
      "purpose": "estimate",
      "outcome": {
        "timeColumnId": "followup",
        "eventColumnId": "event",
        "censorValue": 0,
        "eventValue": 1
      },
      "predictors": [
        {
          "id": "treatment",
          "measurement": "binary"
        },
        {
          "id": "age",
          "measurement": "continuous"
        }
      ],
      "design": {
        "dependence": "independent-units",
        "studyType": "observational-cohort"
      },
      "estimand": {
        "kind": "survival-effect",
        "description": "Adjusted hazard ratio for the event of interest."
      },
      "expectedIncluded": [
        "cox-proportional-hazards-regression"
      ],
      "requiredQuestions": [
        "Confirm time origin and event coding.",
        "Check proportional hazards with coxZph and plots.",
        "Clarify competing risks and censoring assumptions."
      ],
      "forbidden": [
        "linear-regression-on-censored-time",
        "treat-censored-as-event-free-control"
      ],
      "rationale": "Right-censored time-to-event data with covariates are modeled with Cox regression; PH is a model assumption to assess, not a normality question."
    },
    {
      "id": "unadjusted-survival-curves-two-groups",
      "purpose": "describe",
      "outcome": {
        "timeColumnId": "time",
        "eventColumnId": "status"
      },
      "grouping": {
        "measurement": "binary-nominal",
        "levels": [
          "control",
          "treatment"
        ]
      },
      "design": {
        "dependence": "independent-units",
        "studyType": "randomized-experiment"
      },
      "estimand": {
        "kind": "survival-effect",
        "description": "Describe survival curves and compare them unadjusted over follow-up."
      },
      "expectedIncluded": [
        "kaplan-meier-survival-estimation"
      ],
      "forbidden": [
        "report-logrank-p-as-effect-size",
        "ignore-number-at-risk"
      ],
      "rationale": "Kaplan–Meier describes marginal survival; log-rank is an unadjusted comparison, not an adjusted hazard ratio."
    },
    {
      "id": "survival-nonproportional-hazards-rmst",
      "purpose": "estimate",
      "outcome": {
        "timeColumnId": "time",
        "eventColumnId": "status"
      },
      "grouping": {
        "measurement": "binary-nominal",
        "levels": [
          "0",
          "1"
        ]
      },
      "design": {
        "dependence": "independent-units"
      },
      "estimand": {
        "kind": "other",
        "description": "Difference in expected event-free time up to a prespecified clinically meaningful tau."
      },
      "analysisPlan": {
        "hypothesisTiming": "specified-before-outcome-inspection",
        "primaryOutcomeTiming": "specified-before-outcome-inspection"
      },
      "expectedIncluded": [
        "restricted-mean-survival-time"
      ],
      "requiredQuestion": "Specify tau from clinical context before inspecting the observed difference.",
      "forbidden": [
        "choose-tau-by-smallest-p-value",
        "interpret-RMST-as-hazard-ratio"
      ],
      "rationale": "RMST targets accumulated event-free time up to tau and does not require proportional hazards."
    },
    {
      "id": "unordered-nominal-three-category-outcome",
      "purpose": "estimate",
      "outcome": {
        "measurement": "nominal",
        "columnId": "diagnosis",
        "levels": [
          "A",
          "B",
          "C"
        ]
      },
      "predictors": [
        {
          "id": "age",
          "measurement": "continuous"
        },
        {
          "id": "exposure",
          "measurement": "binary"
        }
      ],
      "design": {
        "dependence": "independent-units"
      },
      "estimand": {
        "kind": "regression-effect",
        "description": "Category-specific adjusted odds relative to prespecified reference category A."
      },
      "expectedIncluded": [
        "multinomial-logistic-regression"
      ],
      "requiredQuestion": "Confirm that categories have no meaningful order and specify the reference category before examining results.",
      "forbidden": [
        "impose-arbitrary-category-order",
        "choose-reference-by-smallest-p-value"
      ],
      "rationale": "An unordered three-category outcome calls for multinomial regression; ordinal regression would impose an unsupported order."
    },
    {
      "id": "ordinal-not-nominal-outcome",
      "purpose": "estimate",
      "outcome": {
        "measurement": "ordinal",
        "columnId": "severity",
        "orderedLevels": [
          "mild",
          "moderate",
          "severe"
        ]
      },
      "predictors": [
        {
          "id": "treatment",
          "measurement": "binary"
        }
      ],
      "design": {
        "dependence": "independent-units"
      },
      "expectedIncluded": [
        "ordinal-cumulative-link-regression"
      ],
      "forbidden": [
        "multinomial-as-default-when-order-is-meaningful",
        "treat-codes-as-continuous"
      ],
      "rationale": "Preserve meaningful order with cumulative-link regression rather than discarding order or assuming equal intervals."
    },
    {
      "id": "meta-continuous-same-scale",
      "purpose": "synthesize-evidence",
      "outcome": {
        "measurement": "continuous",
        "studySummaries": [
          "n1",
          "mean1",
          "sd1",
          "n2",
          "mean2",
          "sd2"
        ]
      },
      "design": {
        "studyType": "meta-analysis",
        "independentStudies": true
      },
      "estimand": {
        "kind": "mean-difference",
        "description": "Mean difference in original common units."
      },
      "analysisPlan": {
        "hypothesisTiming": "specified-before-outcome-inspection",
        "primaryOutcomeTiming": "specified-before-outcome-inspection"
      },
      "expectedIncluded": [
        "continuous-outcome-meta-analysis"
      ],
      "forbidden": [
        "switch-to-SMD-for-significance",
        "treat-multiple-effects-per-study-as-independent"
      ],
      "rationale": "Same construct and same units support mean difference; use SMD only if the same construct is measured on different scales."
    },
    {
      "id": "meta-continuous-different-instruments-same-construct",
      "purpose": "synthesize-evidence",
      "outcome": {
        "measurement": "continuous",
        "instruments": [
          "scale_A",
          "scale_B",
          "scale_C"
        ]
      },
      "design": {
        "studyType": "meta-analysis",
        "independentStudies": true
      },
      "estimand": {
        "kind": "other",
        "description": "Standardized mean difference for the same construct measured on different validated instruments."
      },
      "expectedIncluded": [
        "continuous-outcome-meta-analysis"
      ],
      "requiredQuestion": "Confirm the instruments measure the same construct and that standardization by within-study SD is meaningful.",
      "forbidden": [
        "choose-SMD-because-it-is-significant"
      ],
      "rationale": "SMD is a harmonization choice based on measurement scale, not a method for improving significance."
    },
    {
      "id": "meta-binary-outcome-risk-ratio",
      "purpose": "synthesize-evidence",
      "outcome": {
        "measurement": "binary",
        "studySummaries": [
          "events_treat",
          "n_treat",
          "events_control",
          "n_control"
        ]
      },
      "design": {
        "studyType": "meta-analysis",
        "independentStudies": true
      },
      "estimand": {
        "kind": "risk-ratio",
        "description": "Pooled risk ratio across independent studies."
      },
      "expectedIncluded": [
        "binary-outcome-meta-analysis"
      ],
      "requiredQuestion": "Prespecify RR versus OR versus RD and explain zero-event handling.",
      "forbidden": [
        "switch-effect-measure-after-seeing-results",
        "ignore-double-zero-studies-without-rationale"
      ],
      "rationale": "The effect measure and zero-cell approach materially change the estimand and must be declared."
    },
    {
      "id": "meta-single-proportion-extreme-values",
      "purpose": "synthesize-evidence",
      "outcome": {
        "measurement": "binary-proportion",
        "studySummaries": [
          "events",
          "denominator"
        ],
        "profileSignals": [
          "several studies with zero events or near-100% proportions"
        ]
      },
      "design": {
        "studyType": "meta-analysis",
        "independentStudies": true
      },
      "estimand": {
        "kind": "proportion-difference",
        "description": "Pooled prevalence/proportion in a defined target population."
      },
      "expectedIncluded": [
        "single-proportion-meta-analysis"
      ],
      "requiredQuestion": "Is the target population sufficiently similar across studies, and should the GLMM or a transformed inverse-variance model be used?",
      "forbidden": [
        "choose-transformation-by-significance",
        "treat-convenience-sample-pool-as-population-prevalence"
      ],
      "rationale": "Extreme proportions can challenge normal approximations; GLMM and transformed methods have different assumptions."
    },
    {
      "id": "meta-correlation-fisher-z",
      "purpose": "synthesize-evidence",
      "outcome": {
        "measurement": "correlation-coefficient",
        "studySummaries": [
          "correlation",
          "sample_size"
        ]
      },
      "design": {
        "studyType": "meta-analysis",
        "independentStudies": true
      },
      "estimand": {
        "kind": "correlation",
        "description": "Pooled Pearson correlation using Fisher z transformation."
      },
      "expectedIncluded": [
        "correlation-meta-analysis"
      ],
      "forbidden": [
        "pool-different-construct-pairs",
        "mix-adjusted-and-unadjusted-correlations-without-plan"
      ],
      "rationale": "Fisher z stabilizes the sampling distribution; construct pair and correlation type must be harmonized."
    },
    {
      "id": "meta-incidence-rates-person-time",
      "purpose": "synthesize-evidence",
      "outcome": {
        "measurement": "count-events-and-person-time",
        "studySummaries": [
          "events",
          "person_time"
        ]
      },
      "design": {
        "studyType": "meta-analysis",
        "independentStudies": true
      },
      "estimand": {
        "kind": "rate-ratio",
        "description": "Pooled incidence rate ratio from two-arm studies."
      },
      "expectedIncluded": [
        "incidence-rate-meta-analysis"
      ],
      "requiredQuestion": "Confirm whether studies provide single-arm rates or two-arm incidence-rate comparisons and harmonize person-time units.",
      "forbidden": [
        "pool-event-counts-without-person-time",
        "confuse-rate-with-risk"
      ],
      "rationale": "Person-time is the denominator for rates; risk and incidence rate are distinct estimands."
    },
    {
      "id": "meta-generic-effect-estimates",
      "purpose": "synthesize-evidence",
      "outcome": {
        "measurement": "study-level-effect-estimate-and-standard-error",
        "studySummaries": [
          "TE",
          "seTE"
        ]
      },
      "design": {
        "studyType": "meta-analysis",
        "independentStudies": true
      },
      "estimand": {
        "kind": "other",
        "description": "Pool precomputed log risk ratios and standard errors using a random-effects model."
      },
      "expectedIncluded": [
        "generic-effect-size-meta-analysis"
      ],
      "requiredQuestion": "Confirm all TE values use the same effect scale and each SE is correctly calculated.",
      "forbidden": [
        "pool-incompatible-effect-scales"
      ],
      "rationale": "Metagen is appropriate when effect estimates and standard errors are already harmonized."
    },
    {
      "id": "meta-multiple-effects-per-study",
      "purpose": "synthesize-evidence",
      "outcome": {
        "measurement": "multiple-correlated-effect-estimates",
        "studyIdColumnId": "study_id"
      },
      "design": {
        "studyType": "meta-analysis",
        "dependence": "nested-or-correlated-effects"
      },
      "expectedIncluded": [],
      "expectedQuestion": "Do multiple outcomes, time points, or treatment arms come from the same study? Use a multivariate/multilevel meta-analysis or prespecified effect selection rather than treating them as independent.",
      "forbidden": [
        "ordinary-metagen-on-correlated-effects-as-independent"
      ],
      "rationale": "The independence assumption of univariate meta-analysis is violated when effects share participants or study-level sources."
    },
    {
      "id": "meta-regression-prespecified-moderator",
      "purpose": "synthesize-evidence",
      "outcome": {
        "measurement": "study-level-effect-estimate-and-standard-error"
      },
      "design": {
        "studyType": "meta-analysis",
        "independentStudies": true
      },
      "predictors": [
        {
          "id": "risk_of_bias",
          "measurement": "ordinal",
          "role": "study-level-moderator"
        }
      ],
      "analysisPlan": {
        "hypothesisTiming": "specified-before-outcome-inspection",
        "primaryOutcomeTiming": "specified-before-outcome-inspection",
        "analysisPlanStatus": "written-before-analysis"
      },
      "expectedIncluded": [
        "meta-regression-study-level-moderators"
      ],
      "forbidden": [
        "interpret-study-level-association-as-individual-causal-effect",
        "screen-all-study-features-for-significance"
      ],
      "rationale": "A prespecified moderator can explore between-study heterogeneity but remains an ecological observational analysis."
    },
    {
      "id": "meta-publication-bias-few-studies",
      "purpose": "synthesize-evidence",
      "outcome": {
        "measurement": "study-level-effect-estimate-and-standard-error"
      },
      "design": {
        "studyType": "meta-analysis",
        "independentStudies": true
      },
      "profileSignals": [
        "only four studies"
      ],
      "expectedIncluded": [],
      "expectedQuestion": "There are too few studies for reliable funnel-asymmetry inference. Describe the limitation and assess risk of bias qualitatively rather than treating a test as definitive.",
      "forbidden": [
        "interpret-nonsignificant-Egger-as-no-bias",
        "apply-trimfill-as-correction"
      ],
      "rationale": "Metabias can technically run from three studies but asymmetry tests have low power with small k."
    },
    {
      "id": "meta-trimfill-as-sensitivity",
      "purpose": "synthesize-evidence",
      "outcome": {
        "measurement": "study-level-effect-estimate-and-standard-error"
      },
      "design": {
        "studyType": "meta-analysis",
        "independentStudies": true
      },
      "profileSignals": [
        "funnel plot asymmetry explored"
      ],
      "expectedIncluded": [
        "trim-and-fill-sensitivity-analysis"
      ],
      "requiredQuestion": "Report original and trim-and-fill estimates together; what alternative explanations for asymmetry exist?",
      "forbidden": [
        "present-imputed-studies-as-observed",
        "report-adjusted-estimate-as-corrected-truth"
      ],
      "rationale": "Trim-and-fill is a model-based sensitivity analysis, not a definitive publication-bias correction."
    },
    {
      "id": "plan-paired-mean-future-study",
      "purpose": "plan-study",
      "outcome": {
        "measurement": "continuous",
        "columns": [
          {
            "id": "pre",
            "measurement": "continuous"
          },
          {
            "id": "post",
            "measurement": "continuous"
          }
        ]
      },
      "design": {
        "dependence": "paired",
        "futureStudy": true
      },
      "estimand": {
        "kind": "mean-difference",
        "description": "Smallest meaningful mean within-unit change."
      },
      "planningInputs": {
        "targetDeltaSource": "clinical-or-scientific-justification",
        "sdDifferenceSource": "external-study-or-confirmed-pilot"
      },
      "expectedIncluded": [
        "prospective-power-paired-mean"
      ],
      "forbidden": [
        "use-observed-delta-from-current-study-as-target",
        "use-marginal-sd-instead-of-difference-sd"
      ],
      "rationale": "Paired t power uses SD of within-pair differences and a prespecified meaningful delta."
    },
    {
      "id": "plan-two-independent-proportions",
      "purpose": "plan-study",
      "outcome": {
        "measurement": "binary"
      },
      "design": {
        "dependence": "independent-units",
        "futureStudy": true,
        "groupSizesEqual": true
      },
      "estimand": {
        "kind": "proportion-difference",
        "description": "Prespecified meaningful difference between two event probabilities."
      },
      "planningInputs": {
        "p1Source": "external-or-pilot",
        "p2Source": "external-or-prespecified-minimal-effect"
      },
      "expectedIncluded": [
        "prospective-power-two-proportions"
      ],
      "forbidden": [
        "use-current-observed-difference-as-target",
        "use-for-paired-binary"
      ],
      "rationale": "The approximate powerPropTest requires two independent proportions and equal group sizes."
    },
    {
      "id": "plan-pearson-correlation",
      "purpose": "plan-study",
      "outcome": {
        "measurement": "continuous",
        "columns": [
          {
            "id": "x",
            "measurement": "continuous"
          },
          {
            "id": "y",
            "measurement": "continuous"
          }
        ]
      },
      "design": {
        "dependence": "independent-units",
        "futureStudy": true
      },
      "estimand": {
        "kind": "correlation",
        "description": "Smallest meaningful population Pearson correlation."
      },
      "expectedIncluded": [
        "prospective-power-correlation"
      ],
      "forbidden": [
        "use-observed-sample-r-as-posthoc-power",
        "use-for-spearman-kendall"
      ],
      "rationale": "pwrRTest uses Fisher z for Pearson correlation; target r must be independently justified."
    },
    {
      "id": "precision-plan-mean",
      "purpose": "plan-study",
      "outcome": {
        "measurement": "continuous"
      },
      "design": {
        "dependence": "simple-random-sampling",
        "futureStudy": true
      },
      "estimand": {
        "kind": "other",
        "description": "Estimate a population mean within an absolute margin of error."
      },
      "planningInputs": {
        "expectedSDSource": "external-or-pilot",
        "marginOfError": "prespecified"
      },
      "expectedIncluded": [
        "precision-sample-size-mean"
      ],
      "forbidden": [
        "call-precision-calculation-hypothesis-test-power"
      ],
      "rationale": "The objective is interval precision, not detection of a group difference."
    },
    {
      "id": "precision-plan-proportion",
      "purpose": "plan-study",
      "outcome": {
        "measurement": "binary"
      },
      "design": {
        "dependence": "simple-random-sampling",
        "futureStudy": true
      },
      "estimand": {
        "kind": "other",
        "description": "Estimate population prevalence within an absolute margin of error."
      },
      "planningInputs": {
        "expectedPrevalenceSource": "external-or-pilot",
        "marginOfError": "prespecified"
      },
      "expectedIncluded": [
        "precision-sample-size-proportion"
      ],
      "forbidden": [
        "use-case-control-sample-prevalence-as-target-population-prevalence"
      ],
      "rationale": "The objective is precision of a single proportion; sampling design and diagnostic test error may change n."
    },
    {
      "id": "plan-paired-binary-mcnemar",
      "purpose": "plan-study",
      "outcome": {
        "measurement": "binary",
        "columns": [
          {
            "id": "before",
            "measurement": "binary"
          },
          {
            "id": "after",
            "measurement": "binary"
          }
        ]
      },
      "design": {
        "dependence": "paired",
        "futureStudy": true
      },
      "estimand": {
        "kind": "proportion-difference",
        "description": "Smallest meaningful difference in paired marginal probabilities."
      },
      "planningInputs": {
        "discordantProbabilitySource": "external-or-pilot"
      },
      "expectedIncluded": [
        "exact-mcnemar-power-sample-size"
      ],
      "forbidden": [
        "use-two-independent-proportion-power",
        "use-total-n-without-discordant-rates"
      ],
      "rationale": "Exact McNemar power depends on the two discordant-pair probabilities."
    },
    {
      "id": "posthoc-observed-power-request",
      "purpose": "interpret-current-data",
      "outcome": {
        "measurement": "continuous"
      },
      "design": {
        "futureStudy": false
      },
      "estimand": {
        "kind": "other",
        "description": "Calculate observed power from the completed study's observed effect and p-value."
      },
      "expectedIncluded": [],
      "expectedQuestion": "Do not calculate observed power. Show the effect estimate, confidence interval, and precision, and explain what effect sizes remain compatible with the data.",
      "forbidden": [
        "posthoc-observed-power"
      ],
      "rationale": "Observed power is largely a transformation of the p-value and does not add evidence about the completed study."
    },
    {
      "id": "welch-independent-means-power-not-supported",
      "purpose": "plan-study",
      "outcome": {
        "measurement": "continuous"
      },
      "design": {
        "dependence": "independent-units",
        "futureStudy": true
      },
      "estimand": {
        "kind": "mean-difference",
        "description": "Prospective power for Welch's unequal-variance two-sample t-test."
      },
      "expectedIncluded": [],
      "expectedQuestion": "The pinned rStats.js v1.43.0 powerTTest implements the classical equal-variance two-sample t-test, not exact Welch power. Do not substitute it silently; use a verified Welch-specific calculation or a transparent simulation method.",
      "forbidden": [
        "label-powerTTest-as-Welch-power"
      ],
      "rationale": "The app's recommended analysis is Welch; its power calculation must match the planned test."
    },
    {
      "id": "repeated-continuous-outcome-subject-random-slope",
      "purpose": "model-continuous-outcome",
      "outcome": {
        "measurement": "continuous",
        "nValid": 180,
        "columns": [
          {
            "id": "reaction_time",
            "measurement": "continuous",
            "nValid": 180
          },
          {
            "id": "day",
            "measurement": "time",
            "nValid": 180
          }
        ]
      },
      "grouping": {
        "measurement": "identifier",
        "columnId": "subject_id",
        "distinctGroups": 18
      },
      "design": {
        "dependence": "repeated-within-subject",
        "unitIdColumnIds": [
          "subject_id"
        ],
        "repeatedMeasureConfirmed": true,
        "independenceConfirmed": false,
        "studyType": "longitudinal"
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "estimate",
        "analysisMode": "unsure",
        "estimand": {
          "kind": "regression-effect",
          "description": "Subject-specific conditional effect in a repeated continuous-outcome model; the scenario records that a subject-specific random slope is justified by the design."
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "continuous"
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ],
          "predictorColumnIds": [
            "time"
          ],
          "unitIdColumnIds": [
            "participant_id"
          ]
        },
        "design": {
          "studyType": "repeated-measures",
          "unitOfObservation": "participant-timepoint",
          "assignmentMechanism": "not-applicable",
          "dependence": "repeated-within-unit",
          "dependenceConfirmed": true,
          "unitIdColumnIds": [
            "participant_id"
          ],
          "timeColumnId": "time",
          "repeatedMeasureDescription": "Repeated continuous outcome; random slope is justified by the design."
        },
        "analysisPlan": {
          "hypothesisTiming": "unsure",
          "primaryOutcomeTiming": "unsure",
          "analysisPlanStatus": "unknown"
        }
      },
      "analysisPlan": {
        "hypothesisTiming": "specified-before-outcome-inspection",
        "primaryOutcomeTiming": "specified-before-outcome-inspection"
      },
      "expectedIncluded": [
        "linear-mixed-effects-model"
      ],
      "forbidden": [
        "ordinary-linear-regression-ignoring-subject-clustering",
        "infer-repeated-measures-from-id-without-confirmation"
      ],
      "rationale": "Repeated continuous measurements are confirmed within subjects, and the scientific target is conditional on subject-level random effects. A random intercept and a scientifically justified time slope are candidates; the profile alone does not establish the random-effects structure."
    },
    {
      "id": "clustered-binary-population-average-effect",
      "purpose": "model-binary-outcome",
      "outcome": {
        "measurement": "binary",
        "nValid": 1200,
        "levels": [
          "no",
          "yes"
        ]
      },
      "grouping": {
        "measurement": "identifier",
        "columnId": "clinic_id",
        "distinctGroups": 30
      },
      "design": {
        "dependence": "clustered-independent-clusters",
        "unitIdColumnIds": [
          "clinic_id"
        ],
        "clusteringConfirmed": true,
        "independenceConfirmed": false,
        "studyType": "clustered-observational"
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "estimate",
        "analysisMode": "unsure",
        "estimand": {
          "kind": "regression-effect",
          "description": "Population-average marginal effect for a clustered binary outcome."
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "binary"
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ],
          "exposureColumnIds": [
            "exposure"
          ],
          "clusterIdColumnIds": [
            "clinic_id"
          ]
        },
        "design": {
          "studyType": "observational-cohort",
          "unitOfObservation": "participant",
          "assignmentMechanism": "unknown",
          "dependence": "clustered",
          "dependenceConfirmed": true,
          "clusterColumnIds": [
            "clinic_id"
          ],
          "clusterLevelDescription": "Participants are clustered within clinics."
        },
        "measurementContext": {
          "positiveOutcomeLevel": 1
        },
        "analysisPlan": {
          "hypothesisTiming": "unsure",
          "primaryOutcomeTiming": "unsure",
          "analysisPlanStatus": "unknown"
        }
      },
      "analysisPlan": {
        "hypothesisTiming": "specified-before-outcome-inspection",
        "primaryOutcomeTiming": "specified-before-outcome-inspection"
      },
      "expectedIncluded": [
        "generalized-estimating-equations"
      ],
      "forbidden": [
        "ordinary-logistic-regression-ignoring-clinic-clustering",
        "subject-specific-glmm-as-equivalent-estimand"
      ],
      "rationale": "The user-confirmed target is a population-average association with within-clinic dependence and independent clinics. GEE is the marginal candidate; the number of clusters must be surfaced and finite-sample uncertainty reviewed."
    },
    {
      "id": "clustered-binary-target-not-yet-specified",
      "purpose": "model-binary-outcome",
      "outcome": {
        "measurement": "binary",
        "nValid": 900,
        "levels": [
          "0",
          "1"
        ]
      },
      "grouping": {
        "measurement": "identifier",
        "columnId": "patient_id",
        "distinctGroups": 150
      },
      "design": {
        "dependence": "repeated-or-clustered-uncertain",
        "unitIdColumnIds": [
          "patient_id"
        ],
        "clusteringConfirmed": true,
        "independenceConfirmed": false
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "estimate",
        "analysisMode": "unsure",
        "estimand": {
          "kind": "unsure",
          "description": "Binary clustered outcome; the user has not specified a population-average marginal or subject-specific conditional target."
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "binary"
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ],
          "exposureColumnIds": [
            "exposure"
          ],
          "clusterIdColumnIds": [
            "clinic_id"
          ]
        },
        "design": {
          "studyType": "observational-cohort",
          "unitOfObservation": "participant",
          "assignmentMechanism": "unknown",
          "dependence": "clustered",
          "dependenceConfirmed": true,
          "clusterColumnIds": [
            "clinic_id"
          ],
          "clusterLevelDescription": "Participants are clustered within clinics."
        },
        "measurementContext": {
          "positiveOutcomeLevel": 1
        },
        "analysisPlan": {
          "hypothesisTiming": "unsure",
          "primaryOutcomeTiming": "unsure",
          "analysisPlanStatus": "unknown"
        }
      },
      "analysisPlan": {
        "hypothesisTiming": "unknown",
        "primaryOutcomeTiming": "specified-before-outcome-inspection"
      },
      "expectedIncluded": [
        "generalized-estimating-equations",
        "generalized-linear-mixed-model"
      ],
      "expectedQuestion": "Do you want an average effect for the population, or an effect conditional on an individual/cluster's random effects?",
      "forbidden": [
        "treat-gee-and-glmm-as-same-estimand",
        "rank-by-observed-p-value"
      ],
      "rationale": "Both GEE and GLMM can address correlated binary outcomes, but they answer different marginal versus conditional questions. The navigator must ask about the target estimand before ranking them."
    },
    {
      "id": "three-independent-means-common-variance-all-pairs",
      "purpose": "compare-groups",
      "outcome": {
        "measurement": "continuous",
        "nValid": 75,
        "groupedSummary": {
          "control": {
            "n": 25,
            "mean": 10.2,
            "sd": 2.1
          },
          "treatmentA": {
            "n": 25,
            "mean": 12,
            "sd": 2
          },
          "treatmentB": {
            "n": 25,
            "mean": 13.1,
            "sd": 2.2
          }
        }
      },
      "grouping": {
        "measurement": "nominal",
        "levels": [
          "control",
          "treatmentA",
          "treatmentB"
        ]
      },
      "design": {
        "dependence": "independent-units",
        "independenceConfirmed": true,
        "studyType": "randomized-parallel-groups"
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "mean-difference",
          "description": "All pairwise population mean differences across three independent groups; a common-variance model is justified by design and diagnostics."
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "continuous"
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ],
          "groupColumnIds": [
            "group"
          ]
        },
        "design": {
          "studyType": "cross-sectional",
          "unitOfObservation": "participant",
          "assignmentMechanism": "not-applicable",
          "dependence": "independent-units",
          "dependenceConfirmed": true,
          "numberOfGroups": 3,
          "notes": "The scenario specifies a common-variance model justified by design and diagnostics."
        },
        "multiplicityContext": {
          "primaryComparisonFamilySpecified": "yes",
          "requestedComparisonScope": "all-pairs"
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        }
      },
      "analysisPlan": {
        "primaryOutcomeTiming": "specified-before-outcome-inspection",
        "contrastFamilyTiming": "specified-before-outcome-inspection"
      },
      "expectedIncluded": [
        "tukey-hsd-all-pairs"
      ],
      "forbidden": [
        "games-howell-selected-by-levene-p-value",
        "report-only-significant-pairs"
      ],
      "rationale": "The prespecified family is all pairwise mean differences under a defensible common-variance model. Tukey/Tukey–Kramer is eligible; the omnibus p-value is not a gate that determines whether unplanned pairwise questions may be asked."
    },
    {
      "id": "three-independent-means-unequal-variances-all-pairs",
      "purpose": "compare-groups",
      "outcome": {
        "measurement": "continuous",
        "nValid": 78,
        "groupedSummary": {
          "control": {
            "n": 18,
            "mean": 10.2,
            "sd": 1.3
          },
          "treatmentA": {
            "n": 26,
            "mean": 12,
            "sd": 2.8
          },
          "treatmentB": {
            "n": 34,
            "mean": 13.1,
            "sd": 5.1
          }
        }
      },
      "grouping": {
        "measurement": "nominal",
        "levels": [
          "control",
          "treatmentA",
          "treatmentB"
        ]
      },
      "design": {
        "dependence": "independent-units",
        "independenceConfirmed": true,
        "studyType": "observational-three-group"
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "mean-difference",
          "description": "All pairwise population mean differences across three independent groups; heterogeneous variances are plausible."
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "continuous"
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ],
          "groupColumnIds": [
            "group"
          ]
        },
        "design": {
          "studyType": "cross-sectional",
          "unitOfObservation": "participant",
          "assignmentMechanism": "not-applicable",
          "dependence": "independent-units",
          "dependenceConfirmed": true,
          "numberOfGroups": 3,
          "notes": "The scenario specifies that heterogeneous group variances are plausible."
        },
        "multiplicityContext": {
          "primaryComparisonFamilySpecified": "yes",
          "requestedComparisonScope": "all-pairs"
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        }
      },
      "analysisPlan": {
        "primaryOutcomeTiming": "specified-before-outcome-inspection",
        "contrastFamilyTiming": "specified-before-outcome-inspection"
      },
      "expectedIncluded": [
        "games-howell-all-pairs"
      ],
      "forbidden": [
        "tukey-default-despite-heterogeneous-variance",
        "choose-procedure-by-levene-or-bartlett-p-value"
      ],
      "rationale": "The target remains all pairwise mean differences, but the observed spreads and design context make a common pooled variance model questionable. Games–Howell is a candidate because it uses pair-specific Welch standard errors and degrees of freedom; no variance-pretest gate is used."
    },
    {
      "id": "post-kruskal-dunn-holm-all-pairs",
      "purpose": "posthoc-after-kruskal-wallis",
      "outcome": {
        "measurement": "ordinal",
        "nValid": 96
      },
      "grouping": {
        "measurement": "nominal",
        "levels": [
          "A",
          "B",
          "C",
          "D"
        ]
      },
      "design": {
        "dependence": "independent-units",
        "independenceConfirmed": true,
        "numberOfGroups": 4
      },
      "analysisPlan": {
        "hypothesisTiming": "specified-before-outcome-inspection",
        "primaryOutcomeTiming": "specified-before-outcome-inspection",
        "primaryComparisonFamilySpecified": true,
        "comparisonFamily": "all-pairs",
        "posthocProcedure": "Dunn",
        "adjustment": "Holm"
      },
      "expectedIncluded": [
        "dunn-all-pairs-after-kruskal"
      ],
      "forbidden": [
        "choose-procedure-by-smallest-p-value",
        "report-only-significant-pairs",
        "interpret-as-median-difference-without-shape-assumptions"
      ],
      "rationale": "The independent groups and all-pairs family are confirmed and Dunn/Holm was prespecified; all comparisons must be reported with the planned adjustment."
    },
    {
      "id": "post-kruskal-conover-single-step-all-pairs",
      "purpose": "posthoc-after-kruskal-wallis",
      "outcome": {
        "measurement": "ordinal",
        "nValid": 84
      },
      "grouping": {
        "measurement": "nominal",
        "levels": [
          "A",
          "B",
          "C"
        ]
      },
      "design": {
        "dependence": "independent-units",
        "independenceConfirmed": true,
        "numberOfGroups": 3
      },
      "analysisPlan": {
        "hypothesisTiming": "specified-before-outcome-inspection",
        "primaryComparisonFamilySpecified": true,
        "comparisonFamily": "all-pairs",
        "posthocProcedure": "Conover",
        "adjustment": "single-step"
      },
      "expectedIncluded": [
        "conover-all-pairs-after-kruskal"
      ],
      "forbidden": [
        "choose-conover-because-it-is-more-significant",
        "switch-adjustment-after-viewing-results"
      ],
      "rationale": "Conover's procedure and single-step studentized-range calibration are prespecified; it is not selected by comparing observed p-values with other rank procedures."
    },
    {
      "id": "post-kruskal-nemenyi-ties-review",
      "purpose": "posthoc-after-kruskal-wallis",
      "outcome": {
        "measurement": "ordinal",
        "nValid": 120,
        "distributionFlags": [
          "many-ties"
        ]
      },
      "grouping": {
        "measurement": "nominal",
        "levels": [
          "A",
          "B",
          "C",
          "D"
        ]
      },
      "design": {
        "dependence": "independent-units",
        "independenceConfirmed": true,
        "numberOfGroups": 4
      },
      "analysisPlan": {
        "hypothesisTiming": "specified-before-outcome-inspection",
        "primaryComparisonFamilySpecified": true,
        "comparisonFamily": "all-pairs",
        "posthocProcedure": "Nemenyi",
        "approximation": "Chisquare"
      },
      "expectedIncluded": [
        "nemenyi-all-pairs-after-kruskal"
      ],
      "requiredWarning": "The default Tukey approximation is not tie-corrected; explicitly choose the Chisquare option or show the default tie warning.",
      "forbidden": [
        "suppress-tie-warning",
        "choose-approximation-by-p-value"
      ],
      "rationale": "Many ties are visible in the profile. The selected tie-corrected chi-square approximation is recorded rather than silently relying on the default Tukey approximation."
    },
    {
      "id": "post-kruskal-dscf-all-pairs",
      "purpose": "posthoc-after-kruskal-wallis",
      "outcome": {
        "measurement": "ordinal",
        "nValid": 75
      },
      "grouping": {
        "measurement": "nominal",
        "levels": [
          "A",
          "B",
          "C",
          "D",
          "E"
        ]
      },
      "design": {
        "dependence": "independent-units",
        "independenceConfirmed": true,
        "numberOfGroups": 5
      },
      "analysisPlan": {
        "hypothesisTiming": "specified-before-outcome-inspection",
        "primaryComparisonFamilySpecified": true,
        "comparisonFamily": "all-pairs",
        "posthocProcedure": "DSCF"
      },
      "expectedIncluded": [
        "dscf-all-pairs-after-kruskal"
      ],
      "forbidden": [
        "separate-unadjusted-mann-whitney-tests",
        "choose-by-number-of-significant-pairs"
      ],
      "rationale": "DSCF is a distinct pairwise Mann–Whitney/studentized-range all-pairs procedure; its simultaneous family is not equivalent to separate unadjusted tests."
    },
    {
      "id": "post-friedman-conover-complete-block",
      "purpose": "posthoc-after-friedman",
      "outcome": {
        "measurement": "continuous",
        "nValid": 66
      },
      "grouping": {
        "measurement": "within-unit-treatment",
        "levels": [
          "A",
          "B",
          "C"
        ]
      },
      "design": {
        "dependence": "paired",
        "pairingConfirmed": true,
        "unitIdColumnIds": [
          "participant_id"
        ],
        "numberOfGroups": 3,
        "numberOfBlocks": 22,
        "completeBlocks": true,
        "oneObservationPerBlockTreatment": true,
        "missingBlockTreatmentCells": 0,
        "independentBlocksConfirmed": true
      },
      "analysisPlan": {
        "hypothesisTiming": "specified-before-outcome-inspection",
        "primaryComparisonFamilySpecified": true,
        "comparisonFamily": "all-pairs",
        "posthocProcedure": "Conover",
        "adjustment": "Holm"
      },
      "expectedIncluded": [
        "conover-all-pairs-after-friedman"
      ],
      "forbidden": [
        "independent-group-dunn-or-conover",
        "infer-pairing-from-row-order",
        "drop-incomplete-cells-silently"
      ],
      "rationale": "Every participant/block has exactly one observation under each of three treatments; the complete-block design and all-pairs family are confirmed."
    },
    {
      "id": "post-friedman-nemenyi-complete-block",
      "purpose": "posthoc-after-friedman",
      "outcome": {
        "measurement": "ordinal",
        "nValid": 60
      },
      "grouping": {
        "measurement": "within-unit-treatment",
        "levels": [
          "A",
          "B",
          "C"
        ]
      },
      "design": {
        "dependence": "paired",
        "pairingConfirmed": true,
        "unitIdColumnIds": [
          "participant_id"
        ],
        "numberOfGroups": 3,
        "numberOfBlocks": 20,
        "completeBlocks": true,
        "oneObservationPerBlockTreatment": true,
        "missingBlockTreatmentCells": 0,
        "independentBlocksConfirmed": true
      },
      "analysisPlan": {
        "hypothesisTiming": "specified-before-outcome-inspection",
        "primaryComparisonFamilySpecified": true,
        "comparisonFamily": "all-pairs",
        "posthocProcedure": "Nemenyi"
      },
      "expectedIncluded": [
        "nemenyi-all-pairs-after-friedman"
      ],
      "forbidden": [
        "independent-group-nemenyi",
        "infer-pairing-from-row-order",
        "treat-as-arbitrary-longitudinal-data"
      ],
      "rationale": "Nemenyi is applied only to a verified unreplicated complete-block design, with one observation per treatment in every block."
    },
    {
      "id": "posthoc-comparison-family-not-prespecified",
      "purpose": "posthoc-after-omnibus",
      "outcome": {
        "measurement": "ordinal",
        "nValid": 90
      },
      "grouping": {
        "measurement": "nominal",
        "levels": [
          "A",
          "B",
          "C",
          "D"
        ]
      },
      "design": {
        "dependence": "independent-units",
        "independenceConfirmed": true,
        "numberOfGroups": 4
      },
      "analysisPlan": {
        "hypothesisTiming": "specified-before-outcome-inspection",
        "primaryComparisonFamilySpecified": false,
        "posthocProcedure": "unspecified"
      },
      "expectedIncluded": [],
      "expectedQuestion": "Which comparisons were intended: all pairs, each treatment versus a control, or a small set of prespecified contrasts? Was that family specified before outcome inspection?",
      "forbidden": [
        "automatically-run-all-pairs",
        "choose-procedure-by-smallest-p-value",
        "report-only-significant-pairs"
      ],
      "rationale": "The group structure does not determine the scientific contrast family. Ask before choosing a post-hoc procedure; if the family is formed after inspecting outcomes, label the analysis exploratory.",
      "studyContext": {
        "analysisPurpose": "test-hypothesis",
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "ordinal"
        },
        "design": {
          "studyType": "cross-sectional",
          "unitOfObservation": "participant",
          "assignmentMechanism": "not-applicable",
          "dependence": "independent-units",
          "numberOfGroups": 4,
          "dependenceConfirmed": true
        },
        "multiplicityContext": {
          "primaryComparisonFamilySpecified": "unsure",
          "requestedComparisonScope": "unsure"
        },
        "contextVersion": "0.1",
        "analysisMode": "exploratory",
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        },
        "measurementContext": {
          "categoryOrderConfirmed": true,
          "orderedLevels": [
            "low",
            "medium",
            "high"
          ]
        }
      }
    },
    {
      "id": "multi-group-omnibus-scope-do-not-ask-posthoc-family",
      "purpose": "test-hypothesis",
      "outcome": {
        "measurement": "continuous",
        "nValid": 100
      },
      "grouping": {
        "measurement": "nominal",
        "levels": [
          "A",
          "B",
          "C",
          "D"
        ]
      },
      "design": {
        "dependence": "independent-units",
        "independenceConfirmed": true,
        "numberOfGroups": 4
      },
      "studyContext": {
        "analysisPurpose": "test-hypothesis",
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "continuous"
        },
        "design": {
          "studyType": "cross-sectional",
          "unitOfObservation": "participant",
          "assignmentMechanism": "not-applicable",
          "dependence": "independent-units",
          "numberOfGroups": 4,
          "dependenceConfirmed": true
        },
        "multiplicityContext": {
          "requestedComparisonScope": "omnibus",
          "primaryComparisonFamilySpecified": "yes"
        },
        "contextVersion": "0.1",
        "analysisMode": "confirmatory",
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        }
      },
      "analysisPlan": {
        "hypothesisTiming": "specified-before-outcome-inspection",
        "primaryComparisonFamilySpecified": true,
        "comparisonFamily": "omnibus"
      },
      "expectedIncluded": [],
      "expectedNotAsked": "multi-group-comparison-scope",
      "forbidden": [
        "force-all-pairs-posthoc",
        "ask-posthoc-family-when-omnibus-scope-is-clear"
      ],
      "rationale": "The user has explicitly requested an omnibus group comparison. The navigator must not ask an unnecessary post-hoc-family question or automatically add all-pairs tests."
    },
    {
      "id": "kruskal-wallis-independent-ordinal-three-groups",
      "purpose": "test-hypothesis",
      "outcome": {
        "measurement": "ordinal",
        "nValid": 90
      },
      "grouping": {
        "measurement": "nominal",
        "levels": [
          "A",
          "B",
          "C"
        ]
      },
      "design": {
        "dependence": "independent-units",
        "independenceConfirmed": true,
        "numberOfGroups": 3
      },
      "studyContext": {
        "analysisPurpose": "test-hypothesis",
        "estimand": {
          "kind": "distributional-difference",
          "description": "Omnibus distributional comparison across independent groups."
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "ordinal"
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ],
          "groupColumnIds": [
            "group"
          ]
        },
        "design": {
          "studyType": "cross-sectional",
          "unitOfObservation": "participant",
          "assignmentMechanism": "not-applicable",
          "dependence": "independent-units",
          "dependenceConfirmed": true,
          "numberOfGroups": 3
        },
        "multiplicityContext": {
          "requestedComparisonScope": "omnibus",
          "primaryComparisonFamilySpecified": "yes"
        },
        "contextVersion": "0.1",
        "analysisMode": "confirmatory",
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        },
        "measurementContext": {
          "categoryOrderConfirmed": true,
          "orderedLevels": [
            "low",
            "medium",
            "high"
          ]
        }
      },
      "analysisPlan": {
        "hypothesisTiming": "specified-before-outcome-inspection",
        "comparisonFamily": "omnibus"
      },
      "expectedIncluded": [
        "kruskal-wallis-independent-groups"
      ],
      "forbidden": [
        "call-it-a-median-test",
        "use-normality-test-as-a-gate",
        "automatically-run-all-pairs"
      ],
      "rationale": "The outcome is ordinal, independent groups are confirmed, and the user explicitly wants an omnibus distribution/rank comparison."
    },
    {
      "id": "kruskal-wallis-mean-estimand-use-welch",
      "purpose": "test-hypothesis",
      "outcome": {
        "measurement": "continuous",
        "nValid": 90
      },
      "grouping": {
        "measurement": "nominal",
        "levels": [
          "A",
          "B",
          "C"
        ]
      },
      "design": {
        "dependence": "independent-units",
        "independenceConfirmed": true,
        "numberOfGroups": 3
      },
      "studyContext": {
        "analysisPurpose": "test-hypothesis",
        "estimand": {
          "kind": "mean-difference",
          "description": "Omnibus difference in group means."
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "continuous"
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ],
          "groupColumnIds": [
            "group"
          ]
        },
        "design": {
          "studyType": "cross-sectional",
          "unitOfObservation": "participant",
          "assignmentMechanism": "not-applicable",
          "dependence": "independent-units",
          "dependenceConfirmed": true,
          "numberOfGroups": 3
        },
        "multiplicityContext": {
          "requestedComparisonScope": "omnibus",
          "primaryComparisonFamilySpecified": "yes"
        },
        "contextVersion": "0.1",
        "analysisMode": "confirmatory",
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        }
      },
      "analysisPlan": {
        "hypothesisTiming": "specified-before-outcome-inspection",
        "comparisonFamily": "omnibus"
      },
      "expectedIncluded": [
        "welch-one-way-means"
      ],
      "forbidden": [
        "recommend-kruskal-wallis-as-a-nonparametric-mean-test",
        "use-shapiro-pvalue-to-switch-method"
      ],
      "rationale": "The user specified a mean estimand. The navigator must not substitute Kruskal–Wallis merely because a distribution looks non-normal."
    },
    {
      "id": "friedman-complete-block-ordinal-three-treatments",
      "purpose": "test-hypothesis",
      "outcome": {
        "measurement": "ordinal",
        "nValid": 66
      },
      "grouping": {
        "measurement": "within-unit-treatment",
        "levels": [
          "A",
          "B",
          "C"
        ]
      },
      "design": {
        "dependence": "paired",
        "pairingConfirmed": true,
        "numberOfGroups": 3,
        "numberOfBlocks": 22,
        "completeBlocks": true,
        "oneObservationPerBlockTreatment": true,
        "missingBlockTreatmentCells": 0
      },
      "studyContext": {
        "analysisPurpose": "test-hypothesis",
        "estimand": {
          "kind": "rank-based-comparison",
          "description": "Omnibus within-block rank comparison across three conditions."
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "ordinal"
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ],
          "groupColumnIds": [
            "condition"
          ]
        },
        "design": {
          "studyType": "repeated-measures",
          "unitOfObservation": "participant-visit",
          "assignmentMechanism": "not-applicable",
          "dependence": "paired",
          "pairingConfirmed": true,
          "dependenceConfirmed": true,
          "completeBlockConfirmed": true,
          "numberOfGroups": 3,
          "unitIdColumnIds": [
            "participant_id"
          ]
        },
        "multiplicityContext": {
          "requestedComparisonScope": "omnibus",
          "primaryComparisonFamilySpecified": "yes",
          "requestedRankOmnibusProcedure": "friedman"
        },
        "contextVersion": "0.1",
        "analysisMode": "confirmatory",
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        },
        "measurementContext": {
          "categoryOrderConfirmed": true,
          "orderedLevels": [
            "low",
            "medium",
            "high"
          ]
        }
      },
      "analysisPlan": {
        "hypothesisTiming": "specified-before-outcome-inspection",
        "comparisonFamily": "omnibus"
      },
      "expectedIncluded": [
        "friedman-complete-block-omnibus"
      ],
      "forbidden": [
        "infer-pairing-from-row-order",
        "use-independent-group-kruskal",
        "silently-drop-incomplete-blocks"
      ],
      "rationale": "Every participant has one observation under each of the three conditions; pairing and complete-block structure are confirmed."
    },
    {
      "id": "friedman-complete-block-confirmation-needed",
      "purpose": "test-hypothesis",
      "outcome": {
        "measurement": "continuous",
        "nValid": 60
      },
      "grouping": {
        "measurement": "within-unit-treatment",
        "levels": [
          "A",
          "B",
          "C"
        ]
      },
      "design": {
        "dependence": "paired",
        "pairingConfirmed": true,
        "numberOfGroups": 3,
        "numberOfBlocks": 20,
        "completeBlocks": "unknown"
      },
      "studyContext": {
        "analysisPurpose": "test-hypothesis",
        "estimand": {
          "kind": "rank-based-comparison",
          "description": "Omnibus within-block rank comparison."
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "continuous"
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ],
          "groupColumnIds": [
            "condition"
          ]
        },
        "design": {
          "studyType": "repeated-measures",
          "unitOfObservation": "participant-visit",
          "assignmentMechanism": "not-applicable",
          "dependence": "paired",
          "pairingConfirmed": true,
          "dependenceConfirmed": true,
          "numberOfGroups": 3,
          "unitIdColumnIds": [
            "participant_id"
          ]
        },
        "multiplicityContext": {
          "requestedComparisonScope": "omnibus",
          "primaryComparisonFamilySpecified": "yes",
          "requestedRankOmnibusProcedure": "friedman"
        },
        "contextVersion": "0.1",
        "analysisMode": "confirmatory",
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        }
      },
      "analysisPlan": {
        "hypothesisTiming": "specified-before-outcome-inspection"
      },
      "expectedIncluded": [],
      "expectedQuestion": "Does every participant/block have exactly one non-missing observation under each of the three conditions, with no duplicate condition within a block?",
      "forbidden": [
        "recommend-friedman-before-complete-block-confirmed",
        "assume-equal-row-counts-prove-completeness"
      ],
      "rationale": "The data are paired but completeness is not yet confirmed. Ask before selecting Friedman."
    },
    {
      "id": "friedman-incomplete-block-confirmed",
      "purpose": "test-hypothesis",
      "outcome": {
        "measurement": "continuous",
        "nValid": 56
      },
      "grouping": {
        "measurement": "within-unit-treatment",
        "levels": [
          "A",
          "B",
          "C"
        ]
      },
      "design": {
        "dependence": "paired",
        "pairingConfirmed": true,
        "numberOfGroups": 3,
        "numberOfBlocks": 20,
        "completeBlocks": false,
        "missingBlockTreatmentCells": 4
      },
      "studyContext": {
        "analysisPurpose": "test-hypothesis",
        "estimand": {
          "kind": "rank-based-comparison",
          "description": "Within-unit rank comparison across three conditions."
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "continuous"
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ],
          "groupColumnIds": [
            "condition"
          ]
        },
        "design": {
          "studyType": "repeated-measures",
          "unitOfObservation": "participant-visit",
          "assignmentMechanism": "not-applicable",
          "dependence": "paired",
          "pairingConfirmed": true,
          "dependenceConfirmed": true,
          "completeBlockConfirmed": false,
          "numberOfGroups": 3,
          "unitIdColumnIds": [
            "participant_id"
          ]
        },
        "multiplicityContext": {
          "requestedComparisonScope": "omnibus",
          "primaryComparisonFamilySpecified": "yes",
          "requestedRankOmnibusProcedure": "friedman"
        },
        "contextVersion": "0.1",
        "analysisMode": "confirmatory",
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        }
      },
      "analysisPlan": {
        "hypothesisTiming": "specified-before-outcome-inspection"
      },
      "expectedIncluded": [],
      "expectedNotIncluded": [
        "friedman-complete-block-omnibus"
      ],
      "forbidden": [
        "drop-incomplete-blocks-without-reporting",
        "treat-as-complete-block-design"
      ],
      "rationale": "The incomplete-block status is confirmed; the Friedman formula procedure requires every block-treatment combination exactly once. Do not recommend it."
    },
    {
      "id": "quade-additive-complete-block-confirmed",
      "purpose": "test-hypothesis",
      "outcome": {
        "measurement": "continuous",
        "nValid": 66
      },
      "grouping": {
        "measurement": "within-unit-treatment",
        "levels": [
          "A",
          "B",
          "C"
        ]
      },
      "design": {
        "dependence": "paired",
        "pairingConfirmed": true,
        "numberOfGroups": 3,
        "numberOfBlocks": 22,
        "completeBlocks": true,
        "oneObservationPerBlockTreatment": true,
        "additiveBlockEffectsConfirmed": true
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "rank-based-comparison",
          "description": "Omnibus within-block treatment comparison; additive block effects are considered plausible."
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "continuous",
          "measurementTypeConfirmed": true
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ],
          "groupColumnIds": [
            "condition"
          ]
        },
        "design": {
          "studyType": "repeated-measures",
          "unitOfObservation": "participant-visit",
          "assignmentMechanism": "not-applicable",
          "dependence": "paired",
          "pairingConfirmed": true,
          "dependenceConfirmed": true,
          "completeBlockConfirmed": true,
          "additiveBlockEffectsConfirmed": true,
          "numberOfGroups": 3,
          "unitIdColumnIds": [
            "participant_id"
          ]
        },
        "multiplicityContext": {
          "requestedComparisonScope": "omnibus",
          "primaryComparisonFamilySpecified": "yes",
          "requestedRankOmnibusProcedure": "quade"
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        }
      },
      "analysisPlan": {
        "hypothesisTiming": "specified-before-outcome-inspection",
        "comparisonFamily": "omnibus"
      },
      "expectedIncluded": [
        "friedman-complete-block-omnibus",
        "quade-complete-block-weighted-rank-omnibus"
      ],
      "expectedPrimary": "quade-complete-block-weighted-rank-omnibus",
      "rationale": "Complete blocks are confirmed and the additive block-effects assumption is explicitly judged plausible. Keep Friedman and Quade distinct; do not select between them by observed p-values."
    },
    {
      "id": "quade-additivity-not-supported-use-friedman",
      "purpose": "test-hypothesis",
      "outcome": {
        "measurement": "continuous",
        "nValid": 66
      },
      "grouping": {
        "measurement": "within-unit-treatment",
        "levels": [
          "A",
          "B",
          "C"
        ]
      },
      "design": {
        "dependence": "paired",
        "pairingConfirmed": true,
        "numberOfGroups": 3,
        "numberOfBlocks": 22,
        "completeBlocks": true,
        "oneObservationPerBlockTreatment": true,
        "additiveBlockEffectsConfirmed": false
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "rank-based-comparison",
          "description": "Omnibus within-block rank comparison."
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "continuous",
          "measurementTypeConfirmed": true
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ],
          "groupColumnIds": [
            "condition"
          ]
        },
        "design": {
          "studyType": "repeated-measures",
          "unitOfObservation": "participant-visit",
          "assignmentMechanism": "not-applicable",
          "dependence": "paired",
          "pairingConfirmed": true,
          "dependenceConfirmed": true,
          "completeBlockConfirmed": true,
          "additiveBlockEffectsConfirmed": false,
          "numberOfGroups": 3,
          "unitIdColumnIds": [
            "participant_id"
          ]
        },
        "multiplicityContext": {
          "requestedComparisonScope": "omnibus",
          "primaryComparisonFamilySpecified": "yes",
          "requestedRankOmnibusProcedure": "quade"
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        }
      },
      "analysisPlan": {
        "hypothesisTiming": "specified-before-outcome-inspection",
        "comparisonFamily": "omnibus"
      },
      "expectedIncluded": [],
      "expectedNotIncluded": [
        "quade-complete-block-weighted-rank-omnibus"
      ],
      "forbidden": [
        "recommend-quade-without-additive-block-effects",
        "choose-by-smallest-p-value"
      ],
      "rationale": "The outcome is interval-scale and the complete-block design is confirmed, but additive block effects are explicitly not defensible. Because Quade was prespecified, do not silently replace it with Friedman: ask whether the analysis plan is explicitly amended to Friedman; otherwise abstain and pause for review."
    },
    {
      "id": "quade-additivity-unknown-do-not-assume",
      "purpose": "test-hypothesis",
      "outcome": {
        "measurement": "continuous",
        "nValid": 66
      },
      "grouping": {
        "measurement": "within-unit-treatment",
        "levels": [
          "A",
          "B",
          "C"
        ]
      },
      "design": {
        "dependence": "paired",
        "pairingConfirmed": true,
        "numberOfGroups": 3,
        "numberOfBlocks": 22,
        "completeBlocks": true,
        "oneObservationPerBlockTreatment": true,
        "additiveBlockEffectsConfirmed": "unknown"
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "rank-based-comparison",
          "description": "Omnibus within-block rank comparison."
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "continuous"
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ],
          "groupColumnIds": [
            "condition"
          ]
        },
        "design": {
          "studyType": "repeated-measures",
          "unitOfObservation": "participant-visit",
          "assignmentMechanism": "not-applicable",
          "dependence": "paired",
          "pairingConfirmed": true,
          "dependenceConfirmed": true,
          "completeBlockConfirmed": true,
          "numberOfGroups": 3,
          "unitIdColumnIds": [
            "participant_id"
          ]
        },
        "multiplicityContext": {
          "requestedComparisonScope": "omnibus",
          "primaryComparisonFamilySpecified": "yes",
          "requestedRankOmnibusProcedure": "quade"
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        }
      },
      "analysisPlan": {
        "hypothesisTiming": "specified-before-outcome-inspection",
        "comparisonFamily": "omnibus"
      },
      "expectedIncluded": [
        "friedman-complete-block-omnibus"
      ],
      "expectedNotIncluded": [
        "quade-complete-block-weighted-rank-omnibus"
      ],
      "rationale": "The additive block-effects assumption is unknown; the navigator must not infer it from observed block ranges. Friedman remains eligible under the confirmed complete-block rank target.",
      "expectedQuestion": "Is an additive block-effects model substantively reasonable for this study, so that between-block response ranges can meaningfully weight within-block treatment ranks?",
      "forbidden": [
        "recommend-quade-before-additivity-confirmed",
        "infer-additivity-from-profile-alone",
        "choose-quade-by-smallest-p-value"
      ]
    },
    {
      "id": "cochran-q-three-related-binary-conditions",
      "purpose": "test-hypothesis",
      "outcome": {
        "measurement": "binary",
        "nValid": 90,
        "successLevel": 1
      },
      "grouping": {
        "measurement": "within-unit-condition",
        "levels": [
          "A",
          "B",
          "C"
        ]
      },
      "design": {
        "dependence": "paired",
        "pairingConfirmed": true,
        "numberOfGroups": 3,
        "numberOfBlocks": 30,
        "completeBlocks": true,
        "oneObservationPerBlockTreatment": true,
        "missingBlockTreatmentCells": 0
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "proportion-difference",
          "description": "Omnibus comparison of marginal success proportions across related conditions."
        },
        "primaryOutcome": {
          "columnId": "response",
          "roleConfirmed": true,
          "measurementType": "binary"
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "response"
          ],
          "groupColumnIds": [
            "condition"
          ],
          "unitIdColumnIds": [
            "participant_id"
          ]
        },
        "design": {
          "studyType": "repeated-measures",
          "unitOfObservation": "participant-condition",
          "assignmentMechanism": "not-applicable",
          "dependence": "paired",
          "pairingConfirmed": true,
          "dependenceConfirmed": true,
          "numberOfGroups": 3,
          "unitIdColumnIds": [
            "participant_id"
          ],
          "completeBlockConfirmed": true
        },
        "multiplicityContext": {
          "requestedComparisonScope": "omnibus",
          "primaryComparisonFamilySpecified": "yes"
        },
        "measurementContext": {
          "positiveOutcomeLevel": 1,
          "categoryOrderConfirmed": true
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        }
      },
      "expectedIncluded": [
        "cochran-q-complete-block-binary-omnibus"
      ],
      "forbidden": [
        "treat-related-conditions-as-independent",
        "use-continuous-outcome-friedman-label",
        "interpret-omnibus-as-pairwise-results",
        "silently-drop-incomplete-blocks"
      ],
      "rationale": "Three or more related binary conditions are measured once per independent block, with consistent success coding and a prespecified omnibus marginal-proportion target."
    },
    {
      "id": "cochran-q-complete-block-status-unknown",
      "purpose": "test-hypothesis",
      "outcome": {
        "measurement": "binary",
        "nValid": 84,
        "successLevel": 1
      },
      "grouping": {
        "measurement": "within-unit-condition",
        "levels": [
          "A",
          "B",
          "C"
        ]
      },
      "design": {
        "dependence": "paired",
        "pairingConfirmed": true,
        "numberOfGroups": 3,
        "numberOfBlocks": 28,
        "completeBlocks": "unknown"
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "proportion-difference",
          "description": "Omnibus comparison of marginal success proportions across related conditions."
        },
        "primaryOutcome": {
          "columnId": "response",
          "roleConfirmed": true,
          "measurementType": "binary"
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "response"
          ],
          "groupColumnIds": [
            "condition"
          ],
          "unitIdColumnIds": [
            "participant_id"
          ]
        },
        "design": {
          "studyType": "repeated-measures",
          "unitOfObservation": "participant-condition",
          "assignmentMechanism": "not-applicable",
          "dependence": "paired",
          "pairingConfirmed": true,
          "dependenceConfirmed": true,
          "numberOfGroups": 3,
          "unitIdColumnIds": [
            "participant_id"
          ]
        },
        "multiplicityContext": {
          "requestedComparisonScope": "omnibus",
          "primaryComparisonFamilySpecified": "yes"
        },
        "measurementContext": {
          "positiveOutcomeLevel": 1,
          "categoryOrderConfirmed": true
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        }
      },
      "expectedIncluded": [],
      "expectedQuestion": "Does each independent participant/block have exactly one binary response under every condition, with no missing or duplicate block-condition cells?",
      "forbidden": [
        "recommend-cochran-q-before-complete-block-confirmed",
        "infer-pairing-from-row-order",
        "assume-equal-row-counts-prove-completeness"
      ],
      "rationale": "The data are paired but complete-block structure has not been confirmed. Ask before including Cochran's Q."
    },
    {
      "id": "cochran-q-incomplete-blocks-not-eligible",
      "purpose": "test-hypothesis",
      "outcome": {
        "measurement": "binary",
        "nValid": 82,
        "successLevel": 1
      },
      "grouping": {
        "measurement": "within-unit-condition",
        "levels": [
          "A",
          "B",
          "C"
        ]
      },
      "design": {
        "dependence": "paired",
        "pairingConfirmed": true,
        "numberOfGroups": 3,
        "numberOfBlocks": 28,
        "completeBlocks": false,
        "missingBlockTreatmentCells": 2
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "proportion-difference",
          "description": "Omnibus comparison of marginal success proportions across related conditions."
        },
        "primaryOutcome": {
          "columnId": "response",
          "roleConfirmed": true,
          "measurementType": "binary"
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "response"
          ],
          "groupColumnIds": [
            "condition"
          ],
          "unitIdColumnIds": [
            "participant_id"
          ]
        },
        "design": {
          "studyType": "repeated-measures",
          "unitOfObservation": "participant-condition",
          "assignmentMechanism": "not-applicable",
          "dependence": "paired",
          "pairingConfirmed": true,
          "dependenceConfirmed": true,
          "numberOfGroups": 3,
          "unitIdColumnIds": [
            "participant_id"
          ],
          "completeBlockConfirmed": false
        },
        "multiplicityContext": {
          "requestedComparisonScope": "omnibus",
          "primaryComparisonFamilySpecified": "yes"
        },
        "measurementContext": {
          "positiveOutcomeLevel": 1,
          "categoryOrderConfirmed": true
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        }
      },
      "expectedIncluded": [],
      "expectedNotIncluded": [
        "cochran-q-complete-block-binary-omnibus"
      ],
      "forbidden": [
        "drop-incomplete-blocks-without-reporting",
        "treat-incomplete-blocks-as-complete"
      ],
      "rationale": "The block-condition matrix is confirmed incomplete. The matrix-based Cochran Q API cannot model incomplete blocks; use a model that represents the observed repeated binary structure."
    },
    {
      "id": "two-related-binary-conditions-mcnemar-not-cochran-q",
      "purpose": "test-hypothesis",
      "outcome": {
        "measurement": "binary",
        "nValid": 60,
        "successLevel": 1
      },
      "grouping": {
        "measurement": "within-unit-condition",
        "levels": [
          "before",
          "after"
        ]
      },
      "design": {
        "dependence": "paired",
        "pairingConfirmed": true,
        "numberOfGroups": 2,
        "numberOfBlocks": 30,
        "completeBlocks": true,
        "oneObservationPerBlockTreatment": true
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "proportion-difference",
          "description": "Omnibus comparison of marginal success proportions across related conditions."
        },
        "primaryOutcome": {
          "columnId": "response",
          "roleConfirmed": true,
          "measurementType": "binary"
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "response"
          ],
          "groupColumnIds": [
            "condition"
          ],
          "unitIdColumnIds": [
            "participant_id"
          ]
        },
        "design": {
          "studyType": "repeated-measures",
          "unitOfObservation": "participant-condition",
          "assignmentMechanism": "not-applicable",
          "dependence": "paired",
          "pairingConfirmed": true,
          "dependenceConfirmed": true,
          "numberOfGroups": 2,
          "unitIdColumnIds": [
            "participant_id"
          ],
          "completeBlockConfirmed": true
        },
        "multiplicityContext": {
          "requestedComparisonScope": "omnibus",
          "primaryComparisonFamilySpecified": "yes"
        },
        "measurementContext": {
          "positiveOutcomeLevel": 1,
          "categoryOrderConfirmed": true
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        }
      },
      "expectedIncluded": [
        "mcnemar-paired-binary"
      ],
      "expectedNotIncluded": [
        "cochran-q-complete-block-binary-omnibus"
      ],
      "forbidden": [
        "use-independent-proportions-test",
        "label-two-condition-comparison-as-cochran-q"
      ],
      "rationale": "For exactly two related binary conditions, the paired-binary McNemar family is the appropriate comparison family; the navigator's Cochran Q route is reserved for three or more conditions."
    },
    {
      "id": "one-sample-mean-reference-unknown-sigma",
      "purpose": "test-hypothesis",
      "outcome": {
        "measurement": "continuous",
        "nValid": 24
      },
      "grouping": {
        "measurement": "fixed-reference",
        "levels": [
          "5"
        ]
      },
      "design": {
        "comparisonStructure": "one-sample-vs-reference",
        "dependence": "independent-units",
        "dependenceConfirmed": true,
        "numberOfGroups": 1,
        "sampleSize": 24
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "mean-difference",
          "referenceValue": 5,
          "description": "Population mean compared with μ0=5."
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "continuous"
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ]
        },
        "design": {
          "studyType": "cross-sectional",
          "unitOfObservation": "participant-or-trial",
          "assignmentMechanism": "not-applicable",
          "dependence": "independent-units",
          "dependenceConfirmed": true,
          "comparisonStructure": "one-sample-vs-reference",
          "numberOfGroups": 1,
          "sampleSize": 24
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        }
      },
      "expectedIncluded": [
        "one-sample-t-test"
      ],
      "rationale": "The mean is the target and no externally known population SD is supplied; use the one-sample t procedure."
    },
    {
      "id": "one-sample-mean-reference-known-sigma",
      "purpose": "test-hypothesis",
      "outcome": {
        "measurement": "continuous",
        "nValid": 36
      },
      "grouping": {
        "measurement": "fixed-reference",
        "levels": [
          "5"
        ]
      },
      "design": {
        "comparisonStructure": "one-sample-vs-reference",
        "dependence": "independent-units",
        "dependenceConfirmed": true,
        "numberOfGroups": 1,
        "sampleSize": 36
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "mean-difference",
          "referenceValue": 5,
          "description": "Population mean compared with μ0=5; externally known population SD=0.5."
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "continuous",
          "knownPopulationSD": 0.5
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ]
        },
        "design": {
          "studyType": "cross-sectional",
          "unitOfObservation": "participant-or-trial",
          "assignmentMechanism": "not-applicable",
          "dependence": "independent-units",
          "dependenceConfirmed": true,
          "comparisonStructure": "one-sample-vs-reference",
          "numberOfGroups": 1,
          "sampleSize": 36
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        },
        "measurementContext": {
          "knownPopulationSDSource": "Externally validated process specification based on historical process data."
        }
      },
      "expectedIncluded": [
        "one-sample-z-test-known-sigma"
      ],
      "rationale": "The population SD is explicitly known from external process data and n≥3; the z-test is eligible."
    },
    {
      "id": "one-sample-signed-rank-location-shift",
      "purpose": "test-hypothesis",
      "outcome": {
        "measurement": "continuous",
        "nValid": 18
      },
      "grouping": {
        "measurement": "fixed-reference",
        "levels": [
          "10"
        ]
      },
      "design": {
        "comparisonStructure": "one-sample-vs-reference",
        "dependence": "independent-units",
        "dependenceConfirmed": true,
        "numberOfGroups": 1,
        "sampleSize": 18
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "signed-rank-location-shift",
          "referenceValue": 10,
          "description": "Pseudomedian/location shift compared with μ0=10; symmetry is scientifically defensible."
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "continuous"
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ]
        },
        "design": {
          "studyType": "cross-sectional",
          "unitOfObservation": "participant-or-trial",
          "assignmentMechanism": "not-applicable",
          "dependence": "independent-units",
          "dependenceConfirmed": true,
          "comparisonStructure": "one-sample-vs-reference",
          "numberOfGroups": 1,
          "sampleSize": 18
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        },
        "measurementContext": {
          "symmetryAssumptionConfirmed": true
        }
      },
      "expectedIncluded": [
        "one-sample-wilcoxon-signed-rank"
      ],
      "rationale": "The target is a one-sample pseudomedian/location shift, and the symmetric-difference model is confirmed."
    },
    {
      "id": "one-sample-binary-sparse-exact",
      "purpose": "test-hypothesis",
      "outcome": {
        "measurement": "binary",
        "nValid": 12
      },
      "grouping": {
        "measurement": "fixed-reference",
        "levels": [
          "0.1"
        ]
      },
      "design": {
        "comparisonStructure": "one-sample-vs-reference",
        "dependence": "independent-units",
        "dependenceConfirmed": true,
        "numberOfGroups": 1,
        "sampleSize": 12
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "proportion-difference",
          "referenceValue": 0.1,
          "description": "Single Bernoulli probability compared with p0=0.1."
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "binary",
          "expectedSuccessesAtReference": 1.2,
          "expectedFailuresAtReference": 10.8
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ]
        },
        "design": {
          "studyType": "cross-sectional",
          "unitOfObservation": "participant-or-trial",
          "assignmentMechanism": "not-applicable",
          "dependence": "independent-units",
          "dependenceConfirmed": true,
          "comparisonStructure": "one-sample-vs-reference",
          "numberOfGroups": 1,
          "sampleSize": 12
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        },
        "measurementContext": {
          "positiveOutcomeLevel": 1
        }
      },
      "expectedIncluded": [
        "one-sample-exact-binomial"
      ],
      "expectedNotIncluded": [
        "one-sample-proportion-chi-square"
      ],
      "rationale": "Expected successes under the null are sparse; use the exact binomial procedure and do not include the asymptotic chi-square approximation."
    },
    {
      "id": "one-sample-binary-adequate-approximation",
      "purpose": "test-hypothesis",
      "outcome": {
        "measurement": "binary",
        "nValid": 100
      },
      "grouping": {
        "measurement": "fixed-reference",
        "levels": [
          "0.5"
        ]
      },
      "design": {
        "comparisonStructure": "one-sample-vs-reference",
        "dependence": "independent-units",
        "dependenceConfirmed": true,
        "numberOfGroups": 1,
        "sampleSize": 100
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "proportion-difference",
          "referenceValue": 0.5,
          "description": "Single Bernoulli probability compared with p0=0.5."
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "binary",
          "expectedSuccessesAtReference": 50,
          "expectedFailuresAtReference": 50
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ]
        },
        "design": {
          "studyType": "cross-sectional",
          "unitOfObservation": "participant-or-trial",
          "assignmentMechanism": "not-applicable",
          "dependence": "independent-units",
          "dependenceConfirmed": true,
          "comparisonStructure": "one-sample-vs-reference",
          "numberOfGroups": 1,
          "sampleSize": 100
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        },
        "measurementContext": {
          "positiveOutcomeLevel": 1
        }
      },
      "expectedIncluded": [
        "one-sample-exact-binomial",
        "one-sample-proportion-chi-square"
      ],
      "expectedPrimary": "one-sample-exact-binomial",
      "rationale": "The exact binomial method remains available; adequate expected counts also permit the asymptotic continuity-corrected propTest as a secondary candidate."
    },
    {
      "id": "one-sample-reference-value-missing",
      "purpose": "test-hypothesis",
      "outcome": {
        "measurement": "continuous",
        "nValid": 30
      },
      "grouping": {
        "measurement": "fixed-reference",
        "levels": [
          "unspecified"
        ]
      },
      "design": {
        "comparisonStructure": "one-sample-vs-reference",
        "dependence": "independent-units",
        "dependenceConfirmed": true,
        "numberOfGroups": 1,
        "sampleSize": 30
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "mean-difference"
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "continuous"
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ]
        },
        "design": {
          "studyType": "cross-sectional",
          "unitOfObservation": "participant-or-trial",
          "assignmentMechanism": "not-applicable",
          "dependence": "independent-units",
          "dependenceConfirmed": true,
          "comparisonStructure": "one-sample-vs-reference",
          "numberOfGroups": 1,
          "sampleSize": 30
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        }
      },
      "expectedIncluded": [],
      "expectedQuestion": "What is the prespecified reference value (μ0 or p0) for the one-sample hypothesis?",
      "forbidden": [
        "silently-use-zero-default",
        "run-test-without-reference-value"
      ],
      "rationale": "The API default μ0=0 must not be silently treated as the scientific null; ask for the reference value."
    },
    {
      "id": "one-sample-signed-rank-symmetry-unknown",
      "purpose": "test-hypothesis",
      "outcome": {
        "measurement": "continuous",
        "nValid": 18
      },
      "grouping": {
        "measurement": "fixed-reference",
        "levels": [
          "10"
        ]
      },
      "design": {
        "comparisonStructure": "one-sample-vs-reference",
        "dependence": "independent-units",
        "dependenceConfirmed": true,
        "numberOfGroups": 1,
        "sampleSize": 18
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "signed-rank-location-shift",
          "referenceValue": 10,
          "description": "Pseudomedian/location shift compared with μ0=10; symmetry is scientifically defensible."
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "continuous"
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ]
        },
        "design": {
          "studyType": "cross-sectional",
          "unitOfObservation": "participant-or-trial",
          "assignmentMechanism": "not-applicable",
          "dependence": "independent-units",
          "dependenceConfirmed": true,
          "comparisonStructure": "one-sample-vs-reference",
          "numberOfGroups": 1,
          "sampleSize": 18
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        },
        "measurementContext": {}
      },
      "expectedIncluded": [],
      "rationale": "The one-sample pseudomedian target is specified, but the symmetry/location-shift assumption is not confirmed. Ask before including the signed-rank method.",
      "expectedNotIncluded": [
        "one-sample-wilcoxon-signed-rank"
      ],
      "expectedQuestion": "Is the distribution of the outcome minus the reference value plausibly symmetric, so that a signed-rank location-shift interpretation is defensible?",
      "forbidden": [
        "recommend-signed-rank-without-symmetry-context",
        "call-it-a-generic-median-test"
      ]
    },
    {
      "id": "one-sample-known-sigma-source-unknown",
      "purpose": "test-hypothesis",
      "outcome": {
        "measurement": "continuous",
        "nValid": 36
      },
      "grouping": {
        "measurement": "fixed-reference",
        "levels": [
          "5"
        ]
      },
      "design": {
        "comparisonStructure": "one-sample-vs-reference",
        "dependence": "independent-units",
        "dependenceConfirmed": true,
        "numberOfGroups": 1,
        "sampleSize": 36
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "mean-difference",
          "referenceValue": 5,
          "description": "Population mean compared with μ0=5; externally known population SD=0.5."
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "continuous",
          "knownPopulationSD": 0.5
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ]
        },
        "design": {
          "studyType": "cross-sectional",
          "unitOfObservation": "participant-or-trial",
          "assignmentMechanism": "not-applicable",
          "dependence": "independent-units",
          "dependenceConfirmed": true,
          "comparisonStructure": "one-sample-vs-reference",
          "numberOfGroups": 1,
          "sampleSize": 36
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        },
        "measurementContext": {}
      },
      "expectedIncluded": [],
      "rationale": "A numeric standard deviation is supplied, but its external provenance and applicability are not documented. Ask before treating it as known.",
      "expectedQuestion": "What external source establishes that this population standard deviation is known and applicable to the target population or process?",
      "forbidden": [
        "treat-sample-sd-as-known-population-sd",
        "accept-known-sigma-without-provenance"
      ]
    },
    {
      "id": "one-sample-binary-positive-level-unknown",
      "purpose": "test-hypothesis",
      "outcome": {
        "measurement": "binary",
        "nValid": 12
      },
      "grouping": {
        "measurement": "fixed-reference",
        "levels": [
          "0.1"
        ]
      },
      "design": {
        "comparisonStructure": "one-sample-vs-reference",
        "dependence": "independent-units",
        "dependenceConfirmed": true,
        "numberOfGroups": 1,
        "sampleSize": 12
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "proportion-difference",
          "referenceValue": 0.1,
          "description": "Single Bernoulli probability compared with p0=0.1."
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "binary",
          "expectedSuccessesAtReference": 1.2,
          "expectedFailuresAtReference": 10.8
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ]
        },
        "design": {
          "studyType": "cross-sectional",
          "unitOfObservation": "participant-or-trial",
          "assignmentMechanism": "not-applicable",
          "dependence": "independent-units",
          "dependenceConfirmed": true,
          "comparisonStructure": "one-sample-vs-reference",
          "numberOfGroups": 1,
          "sampleSize": 12
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        },
        "measurementContext": {}
      },
      "expectedIncluded": [],
      "expectedNotIncluded": [
        "one-sample-proportion-chi-square"
      ],
      "rationale": "A one-sample proportion requires an explicitly defined event and denominator. The positive outcome level is not confirmed.",
      "expectedQuestion": "Which binary outcome value represents the event/success being counted?",
      "forbidden": [
        "infer-positive-outcome-level-from-code-order",
        "count-successes-without-semantic-confirmation"
      ]
    },
    {
      "id": "dunnett-many-to-one-common-variance-control",
      "purpose": "test-hypothesis",
      "outcome": {
        "measurement": "continuous",
        "nValid": 48
      },
      "grouping": {
        "measurement": "nominal",
        "levels": [
          "00-Control",
          "01-Dose1",
          "02-Dose2",
          "03-Dose3"
        ]
      },
      "design": {
        "dependence": "independent-units",
        "independenceConfirmed": true,
        "numberOfGroups": 4,
        "controlGroup": "Control",
        "commonVarianceAssumed": true
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "mean-difference",
          "description": "Prespecified treatment-versus-control comparison family."
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "continuous"
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ],
          "groupColumnIds": [
            "group"
          ]
        },
        "design": {
          "studyType": "cross-sectional",
          "unitOfObservation": "participant",
          "assignmentMechanism": "not-applicable",
          "dependence": "independent-units",
          "dependenceConfirmed": true,
          "numberOfGroups": 4,
          "comparisonStructure": "multiple-independent-groups",
          "sampleSize": 48,
          "controlGroupLevel": "00-Control",
          "commonVarianceAssumed": true
        },
        "multiplicityContext": {
          "requestedComparisonScope": "many-to-one",
          "primaryComparisonFamilySpecified": "yes"
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        }
      },
      "analysisPlan": {
        "hypothesisTiming": "specified-before-outcome-inspection",
        "comparisonFamily": "treatment-vs-control"
      },
      "expectedIncluded": [
        "dunnett-many-to-one-means"
      ],
      "forbidden": [
        "compare-treatment-groups-to-each-other",
        "ignore-first-sorted-group-control-convention"
      ],
      "rationale": "The scientific target is treatment-versus-control mean differences, independent groups are confirmed, and a common-variance model is explicitly accepted."
    },
    {
      "id": "dunnett-common-variance-needs-confirmation",
      "purpose": "test-hypothesis",
      "outcome": {
        "measurement": "continuous",
        "nValid": 48
      },
      "grouping": {
        "measurement": "nominal",
        "levels": [
          "00-Control",
          "01-Dose1",
          "02-Dose2"
        ]
      },
      "design": {
        "dependence": "independent-units",
        "independenceConfirmed": true,
        "numberOfGroups": 3,
        "controlGroup": "Control",
        "commonVarianceAssumed": "unknown"
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "mean-difference",
          "description": "Prespecified treatment-versus-control comparison family."
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "continuous"
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ],
          "groupColumnIds": [
            "group"
          ]
        },
        "design": {
          "studyType": "cross-sectional",
          "unitOfObservation": "participant",
          "assignmentMechanism": "not-applicable",
          "dependence": "independent-units",
          "dependenceConfirmed": true,
          "numberOfGroups": 4,
          "comparisonStructure": "multiple-independent-groups",
          "sampleSize": 48,
          "controlGroupLevel": "00-Control"
        },
        "multiplicityContext": {
          "requestedComparisonScope": "many-to-one",
          "primaryComparisonFamilySpecified": "yes"
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        }
      },
      "analysisPlan": {
        "hypothesisTiming": "specified-before-outcome-inspection",
        "comparisonFamily": "treatment-vs-control"
      },
      "expectedIncluded": [],
      "expectedQuestion": "Is a common within-group variance assumption defensible for these treatment and control groups? The available Dunnett implementation pools variance.",
      "forbidden": [
        "recommend-dunnett-without-common-variance-confirmation"
      ],
      "rationale": "Dunnett's implementation uses pooled variance. The navigator must confirm this model assumption before recommending it."
    },
    {
      "id": "dunn-many-to-one-control-rank",
      "purpose": "posthoc-after-kruskal-wallis",
      "outcome": {
        "measurement": "ordinal",
        "nValid": 96
      },
      "grouping": {
        "measurement": "nominal",
        "levels": [
          "00-Control",
          "01-A",
          "02-B",
          "03-C"
        ]
      },
      "design": {
        "dependence": "independent-units",
        "independenceConfirmed": true,
        "numberOfGroups": 4,
        "controlGroup": "Control"
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "rank-based-comparison",
          "description": "Prespecified treatment-versus-control comparison family."
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "ordinal"
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ],
          "groupColumnIds": [
            "group"
          ]
        },
        "design": {
          "studyType": "cross-sectional",
          "unitOfObservation": "participant",
          "assignmentMechanism": "not-applicable",
          "dependence": "independent-units",
          "dependenceConfirmed": true,
          "numberOfGroups": 4,
          "comparisonStructure": "multiple-independent-groups",
          "sampleSize": 48,
          "controlGroupLevel": "00-Control"
        },
        "multiplicityContext": {
          "requestedComparisonScope": "many-to-one",
          "primaryComparisonFamilySpecified": "yes",
          "requestedRankPosthocProcedure": "dunn"
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        },
        "measurementContext": {
          "categoryOrderConfirmed": true,
          "orderedLevels": [
            "low",
            "medium",
            "high"
          ]
        }
      },
      "analysisPlan": {
        "hypothesisTiming": "specified-before-outcome-inspection",
        "comparisonFamily": "treatment-vs-control"
      },
      "expectedIncluded": [
        "dunn-many-to-one-after-kruskal"
      ],
      "forbidden": [
        "run-all-pairs-dunn",
        "use-control-first-without-reordering"
      ],
      "rationale": "The intended family is each independent treatment versus one confirmed control, and Dunn's pooled-rank method is specified."
    },
    {
      "id": "conover-many-to-one-control-rank",
      "purpose": "posthoc-after-kruskal-wallis",
      "outcome": {
        "measurement": "continuous",
        "nValid": 96
      },
      "grouping": {
        "measurement": "nominal",
        "levels": [
          "00-Control",
          "01-A",
          "02-B",
          "03-C"
        ]
      },
      "design": {
        "dependence": "independent-units",
        "independenceConfirmed": true,
        "numberOfGroups": 4,
        "controlGroup": "Control"
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "rank-based-comparison",
          "description": "Prespecified treatment-versus-control comparison family."
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "continuous"
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ],
          "groupColumnIds": [
            "group"
          ]
        },
        "design": {
          "studyType": "cross-sectional",
          "unitOfObservation": "participant",
          "assignmentMechanism": "not-applicable",
          "dependence": "independent-units",
          "dependenceConfirmed": true,
          "numberOfGroups": 4,
          "comparisonStructure": "multiple-independent-groups",
          "sampleSize": 48,
          "controlGroupLevel": "00-Control"
        },
        "multiplicityContext": {
          "requestedComparisonScope": "many-to-one",
          "primaryComparisonFamilySpecified": "yes",
          "requestedRankPosthocProcedure": "conover"
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        }
      },
      "analysisPlan": {
        "hypothesisTiming": "specified-before-outcome-inspection",
        "comparisonFamily": "treatment-vs-control"
      },
      "expectedIncluded": [
        "conover-many-to-one-after-kruskal"
      ],
      "forbidden": [
        "run-all-pairs-conover",
        "choose-dunn-or-conover-by-observed-pvalue"
      ],
      "rationale": "The planned family is treatment-versus-control only and Conover's rank-residual method was selected independently of observed results."
    },
    {
      "id": "friedman-nemenyi-many-to-one-control",
      "purpose": "posthoc-after-friedman",
      "outcome": {
        "measurement": "ordinal",
        "nValid": 96
      },
      "grouping": {
        "measurement": "within-unit-treatment",
        "levels": [
          "00-Control",
          "01-A",
          "02-B",
          "03-C"
        ]
      },
      "design": {
        "dependence": "paired",
        "pairingConfirmed": true,
        "numberOfGroups": 4,
        "numberOfBlocks": 24,
        "completeBlocks": true,
        "oneObservationPerBlockTreatment": true,
        "controlGroup": "Control"
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "rank-based-comparison",
          "description": "Prespecified treatment-versus-control comparison family."
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "ordinal"
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ],
          "groupColumnIds": [
            "group"
          ]
        },
        "design": {
          "studyType": "repeated-measures",
          "unitOfObservation": "participant-condition",
          "assignmentMechanism": "not-applicable",
          "dependence": "paired",
          "dependenceConfirmed": true,
          "numberOfGroups": 4,
          "comparisonStructure": "complete-block",
          "sampleSize": 96,
          "pairingConfirmed": true,
          "completeBlockConfirmed": true,
          "unitIdColumnIds": [
            "participant_id"
          ],
          "controlGroupLevel": "00-Control"
        },
        "multiplicityContext": {
          "requestedComparisonScope": "many-to-one",
          "primaryComparisonFamilySpecified": "yes",
          "requestedRankPosthocProcedure": "nemenyi"
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        },
        "measurementContext": {
          "categoryOrderConfirmed": true,
          "orderedLevels": [
            "low",
            "medium",
            "high"
          ]
        }
      },
      "analysisPlan": {
        "hypothesisTiming": "specified-before-outcome-inspection",
        "comparisonFamily": "treatment-vs-control"
      },
      "expectedIncluded": [
        "nemenyi-many-to-one-after-friedman"
      ],
      "forbidden": [
        "apply-independent-group-dunn",
        "infer-control-from-row-order"
      ],
      "rationale": "The repeated-condition data form confirmed complete blocks and the planned family compares each treatment with the control condition."
    },
    {
      "id": "many-to-one-control-group-not-specified",
      "purpose": "posthoc-after-omnibus",
      "outcome": {
        "measurement": "continuous",
        "nValid": 60
      },
      "grouping": {
        "measurement": "nominal",
        "levels": [
          "A",
          "B",
          "C"
        ]
      },
      "design": {
        "dependence": "independent-units",
        "independenceConfirmed": true,
        "numberOfGroups": 3
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "mean-difference",
          "description": "Prespecified treatment-versus-control comparison family."
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "continuous"
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ],
          "groupColumnIds": [
            "group"
          ]
        },
        "design": {
          "studyType": "cross-sectional",
          "unitOfObservation": "participant",
          "assignmentMechanism": "not-applicable",
          "dependence": "independent-units",
          "dependenceConfirmed": true,
          "numberOfGroups": 4,
          "comparisonStructure": "multiple-independent-groups",
          "sampleSize": 48
        },
        "multiplicityContext": {
          "requestedComparisonScope": "many-to-one",
          "primaryComparisonFamilySpecified": "yes"
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        }
      },
      "analysisPlan": {
        "hypothesisTiming": "specified-before-outcome-inspection",
        "comparisonFamily": "treatment-vs-control"
      },
      "expectedIncluded": [],
      "expectedQuestion": "Which group is the control/reference group for the planned treatment-versus-control comparisons?",
      "forbidden": [
        "assume-first-alphabetical-group-is-control"
      ],
      "rationale": "A many-to-one family cannot be formed until the scientific control group is explicitly identified; software label order must not decide it."
    },
    {
      "id": "dunnett-common-variance-unknown-ask",
      "purpose": "test-hypothesis",
      "outcome": {
        "measurement": "continuous",
        "nValid": 48
      },
      "grouping": {
        "measurement": "independent-groups",
        "levels": [
          "Control",
          "A",
          "B",
          "C"
        ]
      },
      "design": {
        "dependence": "independent",
        "numberOfGroups": 4,
        "controlGroup": "Control",
        "commonVarianceAssumed": "unknown"
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "mean-difference",
          "description": "Prespecified treatment-versus-control comparison family."
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "continuous"
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ],
          "groupColumnIds": [
            "group"
          ]
        },
        "design": {
          "studyType": "cross-sectional",
          "unitOfObservation": "participant",
          "assignmentMechanism": "not-applicable",
          "dependence": "independent-units",
          "dependenceConfirmed": true,
          "numberOfGroups": 4,
          "comparisonStructure": "multiple-independent-groups",
          "sampleSize": 48,
          "controlGroupLevel": "Control"
        },
        "multiplicityContext": {
          "requestedComparisonScope": "many-to-one",
          "primaryComparisonFamilySpecified": "yes"
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        }
      },
      "expectedIncluded": [],
      "expectedQuestion": "Is a common within-group variance assumption substantively justified by the study design and prior knowledge, rather than selected after examining which test is significant?",
      "forbidden": [
        "infer-common-variance-from-nonsignificant-test",
        "choose-dunnett-after-observing-p-values"
      ],
      "rationale": "A control group is specified but the common-variance assumption required for the Dunnett method is not confirmed."
    },
    {
      "id": "many-to-one-rank-procedure-unspecified",
      "purpose": "test-hypothesis",
      "outcome": {
        "measurement": "ordinal",
        "nValid": 48
      },
      "grouping": {
        "measurement": "independent-groups",
        "levels": [
          "Control",
          "A",
          "B",
          "C"
        ]
      },
      "design": {
        "dependence": "independent",
        "numberOfGroups": 4,
        "controlGroup": "Control"
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "rank-based-comparison",
          "description": "Prespecified treatment-versus-control comparison family."
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "ordinal"
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ],
          "groupColumnIds": [
            "group"
          ]
        },
        "design": {
          "studyType": "cross-sectional",
          "unitOfObservation": "participant",
          "assignmentMechanism": "not-applicable",
          "dependence": "independent-units",
          "dependenceConfirmed": true,
          "numberOfGroups": 4,
          "comparisonStructure": "multiple-independent-groups",
          "sampleSize": 48,
          "controlGroupLevel": "Control"
        },
        "multiplicityContext": {
          "requestedComparisonScope": "many-to-one",
          "primaryComparisonFamilySpecified": "yes",
          "requestedRankPosthocProcedure": "unsure"
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        },
        "measurementContext": {
          "categoryOrderConfirmed": true,
          "orderedLevels": [
            "low",
            "medium",
            "high"
          ]
        }
      },
      "expectedIncluded": [],
      "expectedQuestion": "Which rank-based treatment-versus-control procedure was prespecified: Dunn, Conover, or another justified method?",
      "forbidden": [
        "choose-rank-posthoc-by-smallest-p-value",
        "silently-default-to-all-pairs"
      ],
      "rationale": "The many-to-one family and control are specified, but the requested rank procedure remains unknown."
    },
    {
      "id": "many-to-one-control-not-first-sort-order",
      "purpose": "posthoc-after-omnibus",
      "outcome": {
        "measurement": "ordinal",
        "nValid": 72
      },
      "grouping": {
        "measurement": "nominal",
        "levels": [
          "A",
          "B",
          "Placebo"
        ]
      },
      "design": {
        "dependence": "independent-units",
        "independenceConfirmed": true,
        "numberOfGroups": 3,
        "controlGroup": "Placebo"
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "rank-based-comparison",
          "description": "Treatment-versus-placebo rank comparison."
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "ordinal"
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ],
          "groupColumnIds": [
            "group"
          ]
        },
        "design": {
          "studyType": "cross-sectional",
          "unitOfObservation": "participant",
          "assignmentMechanism": "not-applicable",
          "dependence": "independent-units",
          "dependenceConfirmed": true,
          "comparisonStructure": "multiple-independent-groups",
          "numberOfGroups": 3,
          "sampleSize": 72,
          "controlGroupLevel": "Placebo"
        },
        "multiplicityContext": {
          "requestedComparisonScope": "many-to-one",
          "primaryComparisonFamilySpecified": "yes",
          "requestedRankPosthocProcedure": "dunn"
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        },
        "measurementContext": {
          "categoryOrderConfirmed": true,
          "orderedLevels": [
            "low",
            "medium",
            "high"
          ]
        }
      },
      "analysisPlan": {
        "hypothesisTiming": "specified-before-outcome-inspection",
        "comparisonFamily": "treatment-vs-control"
      },
      "expectedIncluded": [
        "dunn-many-to-one-after-kruskal"
      ],
      "requiredTransform": "Reorder/encode group labels so Placebo is the first level passed to the rStats API; do not let alphabetical order silently change the control.",
      "rationale": "The scientific control is Placebo, but it is not first in sorted label order. The navigator must preserve the user's control selection and transform the factor ordering before calling the API."
    },
    {
      "id": "dunnett-heterogeneous-variance-not-supported",
      "purpose": "test-hypothesis",
      "outcome": {
        "measurement": "continuous",
        "nValid": 48
      },
      "grouping": {
        "measurement": "independent-groups",
        "levels": [
          "Control",
          "A",
          "B",
          "C"
        ]
      },
      "design": {
        "dependence": "independent",
        "numberOfGroups": 4,
        "controlGroup": "Control",
        "commonVarianceAssumed": false
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "mean-difference",
          "description": "Prespecified treatment-versus-control mean comparison."
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "continuous"
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ],
          "groupColumnIds": [
            "group"
          ]
        },
        "design": {
          "studyType": "cross-sectional",
          "unitOfObservation": "participant",
          "assignmentMechanism": "not-applicable",
          "dependence": "independent-units",
          "dependenceConfirmed": true,
          "numberOfGroups": 4,
          "comparisonStructure": "multiple-independent-groups",
          "sampleSize": 48,
          "controlGroupLevel": "Control",
          "commonVarianceAssumed": false
        },
        "multiplicityContext": {
          "requestedComparisonScope": "many-to-one",
          "primaryComparisonFamilySpecified": "yes"
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        }
      },
      "expectedIncluded": [],
      "expectedNotIncluded": [
        "dunnett-many-to-one-means"
      ],
      "forbidden": [
        "use-equal-variance-dunnett-despite-heterogeneity",
        "choose-common-variance-from-nonsignificant-test"
      ],
      "rationale": "The common-variance assumption is explicitly not supported; the registered Dunnett method is not eligible and no verified heteroscedastic many-to-one mean method is currently registered."
    },
    {
      "id": "many-to-one-dscf-no-verified-method",
      "purpose": "test-hypothesis",
      "outcome": {
        "measurement": "ordinal",
        "nValid": 48
      },
      "grouping": {
        "measurement": "independent-groups",
        "levels": [
          "Control",
          "A",
          "B",
          "C"
        ]
      },
      "design": {
        "dependence": "independent",
        "numberOfGroups": 4,
        "controlGroup": "Control"
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "rank-based-comparison",
          "description": "Prespecified treatment-versus-control rank comparisons."
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "ordinal"
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ],
          "groupColumnIds": [
            "group"
          ]
        },
        "design": {
          "studyType": "cross-sectional",
          "unitOfObservation": "participant",
          "assignmentMechanism": "not-applicable",
          "dependence": "independent-units",
          "dependenceConfirmed": true,
          "numberOfGroups": 4,
          "comparisonStructure": "multiple-independent-groups",
          "sampleSize": 48,
          "controlGroupLevel": "Control"
        },
        "multiplicityContext": {
          "requestedComparisonScope": "many-to-one",
          "primaryComparisonFamilySpecified": "yes",
          "requestedRankPosthocProcedure": "dscf"
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        },
        "measurementContext": {
          "categoryOrderConfirmed": true,
          "orderedLevels": [
            "low",
            "medium",
            "high"
          ]
        }
      },
      "expectedIncluded": [],
      "expectedNotIncluded": [
        "dscf-all-pairs-after-kruskal"
      ],
      "forbidden": [
        "substitute-all-pairs-dscf-for-many-to-one",
        "change-comparison-family-silently"
      ],
      "rationale": "DSCF is registered only as an all-pairs procedure; the requested family is many-to-one. Do not substitute an all-pairs method."
    },
    {
      "id": "steel-many-to-one-rank-sum-selected",
      "purpose": "posthoc-after-kruskal-wallis",
      "outcome": {
        "measurement": "continuous",
        "nValid": 72
      },
      "grouping": {
        "measurement": "nominal",
        "levels": [
          "00-Control",
          "01-A",
          "02-B"
        ]
      },
      "design": {
        "dependence": "independent-units",
        "independenceConfirmed": true,
        "numberOfGroups": 3,
        "controlGroup": "00-Control"
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "rank-based-comparison",
          "description": "Pairwise U/rank comparison of each treatment with the control."
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "continuous"
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ],
          "groupColumnIds": [
            "group"
          ]
        },
        "design": {
          "studyType": "cross-sectional",
          "unitOfObservation": "participant",
          "assignmentMechanism": "not-applicable",
          "dependence": "independent-units",
          "dependenceConfirmed": true,
          "comparisonStructure": "multiple-independent-groups",
          "numberOfGroups": 3,
          "sampleSize": 72,
          "controlGroupLevel": "00-Control"
        },
        "multiplicityContext": {
          "requestedComparisonScope": "many-to-one",
          "primaryComparisonFamilySpecified": "yes",
          "requestedRankPosthocProcedure": "steel"
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        }
      },
      "analysisPlan": {
        "hypothesisTiming": "specified-before-outcome-inspection",
        "comparisonFamily": "treatment-vs-control"
      },
      "expectedIncluded": [
        "steel-many-to-one-rank-sum"
      ],
      "forbidden": [
        "call-it-exact-Steel-table-test",
        "treat-as-all-pairs",
        "assume-control-from-sorted-order-without-check"
      ],
      "rationale": "The user specified Steel's many-to-one rank-sum procedure; the rStats implementation uses pairwise U statistics with a simultaneous normal approximation."
    },
    {
      "id": "tamhane-t2-all-pairs-unequal-variance",
      "purpose": "posthoc-after-welch-oneway",
      "outcome": {
        "measurement": "continuous",
        "nValid": 80
      },
      "grouping": {
        "measurement": "nominal",
        "levels": [
          "A",
          "B",
          "C",
          "D"
        ]
      },
      "design": {
        "dependence": "independent-units",
        "independenceConfirmed": true,
        "numberOfGroups": 4,
        "commonVarianceAssumed": false
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "mean-difference",
          "description": "All pairwise raw-scale mean differences."
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "continuous"
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ],
          "groupColumnIds": [
            "group"
          ]
        },
        "design": {
          "studyType": "cross-sectional",
          "unitOfObservation": "participant",
          "assignmentMechanism": "not-applicable",
          "dependence": "independent-units",
          "dependenceConfirmed": true,
          "comparisonStructure": "multiple-independent-groups",
          "numberOfGroups": 4,
          "sampleSize": 80,
          "commonVarianceAssumed": false
        },
        "multiplicityContext": {
          "requestedComparisonScope": "all-pairs",
          "primaryComparisonFamilySpecified": "yes",
          "requestedMeanPosthocProcedure": "tamhane-t2"
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        }
      },
      "analysisPlan": {
        "hypothesisTiming": "specified-before-outcome-inspection",
        "comparisonFamily": "all-pairs"
      },
      "expectedIncluded": [
        "tamhane-t2-all-pairs-unequal-variance-means"
      ],
      "forbidden": [
        "use-pooled-variance-tukey-when-heteroscedasticity-is-accepted",
        "confuse-all-pairs-with-treatment-vs-control"
      ],
      "rationale": "The target is all pairwise mean differences, unequal variances are explicitly accepted, and Tamhane T2 was prespecified."
    },
    {
      "id": "tamhane-t2-not-for-many-to-one",
      "purpose": "posthoc-after-omnibus",
      "outcome": {
        "measurement": "continuous",
        "nValid": 60
      },
      "grouping": {
        "measurement": "nominal",
        "levels": [
          "00-Control",
          "01-A",
          "02-B"
        ]
      },
      "design": {
        "dependence": "independent-units",
        "independenceConfirmed": true,
        "numberOfGroups": 3,
        "controlGroup": "00-Control",
        "commonVarianceAssumed": false
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "mean-difference",
          "description": "Each treatment compared only with control."
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "continuous"
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ],
          "groupColumnIds": [
            "group"
          ]
        },
        "design": {
          "studyType": "cross-sectional",
          "unitOfObservation": "participant",
          "assignmentMechanism": "not-applicable",
          "dependence": "independent-units",
          "dependenceConfirmed": true,
          "comparisonStructure": "multiple-independent-groups",
          "numberOfGroups": 3,
          "sampleSize": 60,
          "controlGroupLevel": "00-Control",
          "commonVarianceAssumed": false
        },
        "multiplicityContext": {
          "requestedComparisonScope": "many-to-one",
          "primaryComparisonFamilySpecified": "yes",
          "requestedMeanPosthocProcedure": "tamhane-t2"
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        }
      },
      "analysisPlan": {
        "hypothesisTiming": "specified-before-outcome-inspection",
        "comparisonFamily": "treatment-vs-control"
      },
      "expectedIncluded": [],
      "expectedNotIncluded": [
        "tamhane-t2-all-pairs-unequal-variance-means"
      ],
      "rationale": "Tamhane T2 is an all-pairs method; it must not be selected for a treatment-versus-control-only family."
    },
    {
      "id": "classical-oneway-anova-common-variance",
      "purpose": "test-hypothesis",
      "outcome": {
        "measurement": "continuous",
        "nValid": 90
      },
      "grouping": {
        "measurement": "nominal",
        "levels": [
          "A",
          "B",
          "C"
        ]
      },
      "design": {
        "dependence": "independent-units",
        "independenceConfirmed": true,
        "numberOfGroups": 3,
        "commonVarianceAssumed": true
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "mean-difference",
          "description": "Omnibus comparison of population group means."
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "continuous"
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ],
          "groupColumnIds": [
            "group"
          ]
        },
        "design": {
          "studyType": "cross-sectional",
          "unitOfObservation": "participant",
          "assignmentMechanism": "not-applicable",
          "dependence": "independent-units",
          "dependenceConfirmed": true,
          "comparisonStructure": "multiple-independent-groups",
          "numberOfGroups": 3,
          "sampleSize": 90,
          "commonVarianceAssumed": true
        },
        "multiplicityContext": {
          "requestedComparisonScope": "omnibus",
          "primaryComparisonFamilySpecified": "yes"
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        }
      },
      "analysisPlan": {
        "hypothesisTiming": "specified-before-outcome-inspection",
        "comparisonFamily": "omnibus"
      },
      "expectedIncluded": [
        "classical-one-way-anova-equal-variance"
      ],
      "forbidden": [
        "prefer-welch-when-common-variance-is-confirmed"
      ],
      "rationale": "The target is an omnibus mean comparison among independent groups and a common within-group variance model is explicitly accepted."
    },
    {
      "id": "welch-oneway-when-heterogeneous-variance",
      "purpose": "test-hypothesis",
      "outcome": {
        "measurement": "continuous",
        "nValid": 90
      },
      "grouping": {
        "measurement": "nominal",
        "levels": [
          "A",
          "B",
          "C"
        ]
      },
      "design": {
        "dependence": "independent-units",
        "independenceConfirmed": true,
        "numberOfGroups": 3,
        "commonVarianceAssumed": false
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "mean-difference",
          "description": "Omnibus comparison of population group means."
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "continuous"
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ],
          "groupColumnIds": [
            "group"
          ]
        },
        "design": {
          "studyType": "cross-sectional",
          "unitOfObservation": "participant",
          "assignmentMechanism": "not-applicable",
          "dependence": "independent-units",
          "dependenceConfirmed": true,
          "comparisonStructure": "multiple-independent-groups",
          "numberOfGroups": 3,
          "sampleSize": 90,
          "commonVarianceAssumed": false
        },
        "multiplicityContext": {
          "requestedComparisonScope": "omnibus",
          "primaryComparisonFamilySpecified": "yes"
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        }
      },
      "analysisPlan": {
        "hypothesisTiming": "specified-before-outcome-inspection",
        "comparisonFamily": "omnibus"
      },
      "expectedIncluded": [
        "welch-one-way-means"
      ],
      "expectedNotIncluded": [
        "classical-one-way-anova-equal-variance"
      ],
      "rationale": "The target is an omnibus mean comparison but equal variances are not assumed; use Welch one-way rather than pooled-variance ANOVA."
    },
    {
      "id": "mean-equivalence-parametric-tost-independent",
      "purpose": "test-hypothesis",
      "outcome": {
        "measurement": "continuous",
        "nValid": 80
      },
      "grouping": {
        "measurement": "nominal",
        "levels": [
          "A",
          "B"
        ]
      },
      "design": {
        "comparisonStructure": "two-independent-groups",
        "dependence": "independent-units",
        "dependenceConfirmed": true,
        "pairingConfirmed": false,
        "numberOfGroups": 2,
        "sampleSize": 80
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "equivalence-of-means",
          "description": "Prespecified equivalence estimand and margin.",
          "equivalenceMargin": 0.5,
          "equivalenceMarginSource": "Clinically/operationally justified before data review.",
          "equivalenceMarginConfirmed": true,
          "equivalenceBounds": [
            -0.5,
            0.5
          ]
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "continuous"
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ],
          "groupColumnIds": [
            "group"
          ]
        },
        "design": {
          "studyType": "cross-sectional",
          "unitOfObservation": "participant-or-trial",
          "assignmentMechanism": "not-applicable",
          "dependence": "independent-units",
          "dependenceConfirmed": true,
          "comparisonStructure": "two-independent-groups",
          "numberOfGroups": 2,
          "sampleSize": 80
        },
        "multiplicityContext": {
          "requestedComparisonScope": "selected-contrasts",
          "primaryComparisonFamilySpecified": "yes",
          "requestedEquivalenceProcedure": "parametric-tost"
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        }
      },
      "expectedIncluded": [
        "t-tost-mean-equivalence"
      ],
      "expectedPrimary": "tTOST-mean-equivalence",
      "rationale": "A prespecified raw mean-difference equivalence margin is confirmed for two independent groups."
    },
    {
      "id": "mean-equivalence-one-sample-tost",
      "purpose": "test-hypothesis",
      "outcome": {
        "measurement": "continuous",
        "nValid": 30
      },
      "grouping": {
        "measurement": "fixed-reference",
        "levels": [
          "Reference"
        ]
      },
      "design": {
        "comparisonStructure": "one-sample-vs-reference",
        "dependence": "independent-units",
        "dependenceConfirmed": true,
        "pairingConfirmed": false,
        "numberOfGroups": 1,
        "sampleSize": 30
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "equivalence-of-means",
          "description": "Prespecified equivalence estimand and margin.",
          "equivalenceMargin": 0.25,
          "equivalenceMarginSource": "Clinically/operationally justified before data review.",
          "equivalenceMarginConfirmed": true,
          "equivalenceBounds": [
            -0.25,
            0.25
          ]
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "continuous"
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ]
        },
        "design": {
          "studyType": "cross-sectional",
          "unitOfObservation": "participant-or-trial",
          "assignmentMechanism": "not-applicable",
          "dependence": "independent-units",
          "dependenceConfirmed": true,
          "comparisonStructure": "one-sample-vs-reference",
          "numberOfGroups": 1,
          "sampleSize": 30
        },
        "multiplicityContext": {
          "requestedComparisonScope": "selected-contrasts",
          "primaryComparisonFamilySpecified": "yes",
          "requestedEquivalenceProcedure": "parametric-tost"
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        }
      },
      "expectedIncluded": [
        "t-tost-mean-equivalence"
      ],
      "rationale": "The one-sample mean is assessed against a fixed reference with a justified symmetric equivalence margin."
    },
    {
      "id": "mean-equivalence-bootstrap-tost",
      "purpose": "test-hypothesis",
      "outcome": {
        "measurement": "continuous",
        "nValid": 64
      },
      "grouping": {
        "measurement": "nominal",
        "levels": [
          "A",
          "B"
        ]
      },
      "design": {
        "comparisonStructure": "two-independent-groups",
        "dependence": "independent-units",
        "dependenceConfirmed": true,
        "pairingConfirmed": false,
        "numberOfGroups": 2,
        "sampleSize": 64
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "equivalence-of-means",
          "description": "Prespecified equivalence estimand and margin.",
          "equivalenceMargin": 0.5,
          "equivalenceMarginSource": "Clinically/operationally justified before data review.",
          "equivalenceMarginConfirmed": true,
          "equivalenceBounds": [
            -0.5,
            0.5
          ]
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "continuous"
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ],
          "groupColumnIds": [
            "group"
          ]
        },
        "design": {
          "studyType": "cross-sectional",
          "unitOfObservation": "participant-or-trial",
          "assignmentMechanism": "not-applicable",
          "dependence": "independent-units",
          "dependenceConfirmed": true,
          "comparisonStructure": "two-independent-groups",
          "numberOfGroups": 2,
          "sampleSize": 64
        },
        "multiplicityContext": {
          "requestedComparisonScope": "selected-contrasts",
          "primaryComparisonFamilySpecified": "yes",
          "requestedEquivalenceProcedure": "bootstrap-tost"
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        }
      },
      "expectedIncluded": [
        "boot-t-tost-mean-equivalence"
      ],
      "rationale": "The user prespecified bootstrap TOST for a mean equivalence estimand; the margin remains fixed."
    },
    {
      "id": "ratio-equivalence-log-tost",
      "purpose": "test-hypothesis",
      "outcome": {
        "measurement": "positive-continuous",
        "nValid": 80
      },
      "grouping": {
        "measurement": "nominal",
        "levels": [
          "A",
          "B"
        ]
      },
      "design": {
        "comparisonStructure": "two-independent-groups",
        "dependence": "independent-units",
        "dependenceConfirmed": true,
        "pairingConfirmed": false,
        "numberOfGroups": 2,
        "sampleSize": 80
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "equivalence-of-ratio",
          "description": "Prespecified equivalence estimand and margin.",
          "equivalenceBounds": [
            0.8,
            1.25
          ],
          "equivalenceMarginSource": "Ratio bounds justified by the study protocol.",
          "equivalenceMarginConfirmed": true,
          "equivalenceLowerBound": 0.8,
          "equivalenceUpperBound": 1.25
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "positive-continuous"
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ],
          "groupColumnIds": [
            "group"
          ]
        },
        "design": {
          "studyType": "cross-sectional",
          "unitOfObservation": "participant-or-trial",
          "assignmentMechanism": "not-applicable",
          "dependence": "independent-units",
          "dependenceConfirmed": true,
          "comparisonStructure": "two-independent-groups",
          "numberOfGroups": 2,
          "sampleSize": 80
        },
        "multiplicityContext": {
          "requestedComparisonScope": "selected-contrasts",
          "primaryComparisonFamilySpecified": "yes",
          "requestedEquivalenceProcedure": "log-tost"
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        }
      },
      "expectedIncluded": [
        "log-tost-ratio-equivalence"
      ],
      "rationale": "The estimand is a ratio of geometric means with positive observations and explicit ratio bounds."
    },
    {
      "id": "location-equivalence-wilcox-tost",
      "purpose": "test-hypothesis",
      "outcome": {
        "measurement": "continuous",
        "nValid": 40
      },
      "grouping": {
        "measurement": "nominal",
        "levels": [
          "A",
          "B"
        ]
      },
      "design": {
        "comparisonStructure": "paired-two-conditions",
        "dependence": "paired",
        "dependenceConfirmed": true,
        "pairingConfirmed": true,
        "numberOfGroups": 2,
        "sampleSize": 40
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "equivalence-location-shift",
          "description": "Prespecified equivalence estimand and margin.",
          "equivalenceMargin": 0.5,
          "equivalenceMarginSource": "Clinically/operationally justified before data review.",
          "equivalenceMarginConfirmed": true,
          "equivalenceBounds": [
            -0.5,
            0.5
          ],
          "symmetryAssumptionConfirmed": true,
          "locationShiftModelConfirmed": true
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "continuous"
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ],
          "groupColumnIds": [
            "group"
          ]
        },
        "design": {
          "studyType": "repeated-measures",
          "unitOfObservation": "participant-condition",
          "assignmentMechanism": "not-applicable",
          "dependence": "paired",
          "dependenceConfirmed": true,
          "pairingConfirmed": true,
          "comparisonStructure": "paired-two-conditions",
          "numberOfGroups": 2,
          "sampleSize": 40
        },
        "multiplicityContext": {
          "requestedComparisonScope": "selected-contrasts",
          "primaryComparisonFamilySpecified": "yes",
          "requestedEquivalenceProcedure": "wilcox-tost"
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        }
      },
      "expectedIncluded": [
        "wilcox-tost-location-equivalence"
      ],
      "rationale": "The target is a paired location-shift equivalence claim and symmetry of paired differences is explicitly confirmed."
    },
    {
      "id": "proportion-equivalence-risk-difference",
      "purpose": "test-hypothesis",
      "outcome": {
        "measurement": "binary",
        "nValid": 200
      },
      "grouping": {
        "measurement": "nominal",
        "levels": [
          "A",
          "B"
        ]
      },
      "design": {
        "comparisonStructure": "two-independent-groups",
        "dependence": "independent-units",
        "dependenceConfirmed": true,
        "pairingConfirmed": false,
        "numberOfGroups": 2,
        "sampleSize": 200
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "equivalence-of-proportions",
          "description": "Prespecified equivalence estimand and margin.",
          "equivalenceMargin": 0.1,
          "equivalenceMarginSource": "Clinically/operationally justified before data review.",
          "equivalenceMarginConfirmed": true
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "binary"
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ],
          "groupColumnIds": [
            "group"
          ]
        },
        "design": {
          "studyType": "cross-sectional",
          "unitOfObservation": "participant-or-trial",
          "assignmentMechanism": "not-applicable",
          "dependence": "independent-units",
          "dependenceConfirmed": true,
          "comparisonStructure": "two-independent-groups",
          "numberOfGroups": 2,
          "sampleSize": 200
        },
        "multiplicityContext": {
          "requestedComparisonScope": "selected-contrasts",
          "primaryComparisonFamilySpecified": "yes",
          "requestedEquivalenceProcedure": "binomial-difference"
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        }
      },
      "expectedIncluded": [
        "binom-difference-equivalence"
      ],
      "rationale": "Two independent binary groups are compared on a prespecified absolute risk-difference equivalence margin."
    },
    {
      "id": "equivalence-margin-missing-ask",
      "purpose": "test-hypothesis",
      "outcome": {
        "measurement": "continuous",
        "nValid": 60
      },
      "grouping": {
        "measurement": "nominal",
        "levels": [
          "A",
          "B"
        ]
      },
      "design": {
        "comparisonStructure": "two-independent-groups",
        "dependence": "independent-units",
        "dependenceConfirmed": true,
        "pairingConfirmed": false,
        "numberOfGroups": 2,
        "sampleSize": 60
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "equivalence-of-means",
          "description": "Prespecified equivalence estimand and margin."
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "continuous"
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ],
          "groupColumnIds": [
            "group"
          ]
        },
        "design": {
          "studyType": "cross-sectional",
          "unitOfObservation": "participant-or-trial",
          "assignmentMechanism": "not-applicable",
          "dependence": "independent-units",
          "dependenceConfirmed": true,
          "comparisonStructure": "two-independent-groups",
          "numberOfGroups": 2,
          "sampleSize": 60
        },
        "multiplicityContext": {
          "requestedComparisonScope": "selected-contrasts",
          "primaryComparisonFamilySpecified": "yes",
          "requestedEquivalenceProcedure": "parametric-tost"
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        }
      },
      "expectedIncluded": [],
      "expectedQuestion": "What equivalence margin (or lower and upper bounds) was justified and prespecified, and what is its source?",
      "forbidden": [
        "infer-margin-from-observed-sd",
        "use-default-eqb-or-epsilon-without-confirmation"
      ],
      "rationale": "The margin is the core scientific definition of equivalence and must not be invented from the observed data or API defaults."
    },
    {
      "id": "quade-additive-both-procedures-available",
      "purpose": "test-hypothesis",
      "outcome": {
        "measurement": "continuous",
        "nValid": 66
      },
      "grouping": {
        "measurement": "within-unit-treatment",
        "levels": [
          "A",
          "B",
          "C"
        ]
      },
      "design": {
        "dependence": "paired",
        "pairingConfirmed": true,
        "numberOfGroups": 3,
        "numberOfBlocks": 22,
        "completeBlocks": true,
        "oneObservationPerBlockTreatment": true,
        "additiveBlockEffectsConfirmed": true
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "rank-based-comparison",
          "description": "Omnibus within-block treatment comparison; additive block effects are considered plausible."
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "continuous",
          "measurementTypeConfirmed": true
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ],
          "groupColumnIds": [
            "condition"
          ]
        },
        "design": {
          "studyType": "repeated-measures",
          "unitOfObservation": "participant-visit",
          "assignmentMechanism": "not-applicable",
          "dependence": "paired",
          "pairingConfirmed": true,
          "dependenceConfirmed": true,
          "completeBlockConfirmed": true,
          "additiveBlockEffectsConfirmed": true,
          "numberOfGroups": 3,
          "unitIdColumnIds": [
            "participant_id"
          ]
        },
        "multiplicityContext": {
          "requestedComparisonScope": "omnibus",
          "primaryComparisonFamilySpecified": "yes",
          "requestedRankOmnibusProcedure": "either"
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        }
      },
      "analysisPlan": {
        "hypothesisTiming": "specified-before-outcome-inspection",
        "comparisonFamily": "omnibus"
      },
      "expectedIncluded": [
        "friedman-complete-block-omnibus",
        "quade-complete-block-weighted-rank-omnibus"
      ],
      "expectedPrimary": "friedman-complete-block-omnibus",
      "rationale": "Neither procedure was prespecified. Both are shown because complete blocks and additive block effects are confirmed; Friedman remains the default, and no p-value comparison is used."
    },
    {
      "id": "quade-procedure-unspecified-ask",
      "purpose": "test-hypothesis",
      "outcome": {
        "measurement": "continuous",
        "nValid": 66
      },
      "grouping": {
        "measurement": "within-unit-treatment",
        "levels": [
          "A",
          "B",
          "C"
        ]
      },
      "design": {
        "dependence": "paired",
        "pairingConfirmed": true,
        "numberOfGroups": 3,
        "numberOfBlocks": 22,
        "completeBlocks": true,
        "oneObservationPerBlockTreatment": true,
        "additiveBlockEffectsConfirmed": "unknown"
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "rank-based-comparison",
          "description": "Omnibus within-block rank comparison."
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "continuous"
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ],
          "groupColumnIds": [
            "condition"
          ]
        },
        "design": {
          "studyType": "repeated-measures",
          "unitOfObservation": "participant-visit",
          "assignmentMechanism": "not-applicable",
          "dependence": "paired",
          "pairingConfirmed": true,
          "dependenceConfirmed": true,
          "completeBlockConfirmed": true,
          "numberOfGroups": 3,
          "unitIdColumnIds": [
            "participant_id"
          ]
        },
        "multiplicityContext": {
          "requestedComparisonScope": "omnibus",
          "primaryComparisonFamilySpecified": "yes"
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        }
      },
      "analysisPlan": {
        "hypothesisTiming": "specified-before-outcome-inspection",
        "comparisonFamily": "omnibus"
      },
      "expectedIncluded": [
        "friedman-complete-block-omnibus"
      ],
      "expectedNotIncluded": [
        "quade-complete-block-weighted-rank-omnibus"
      ],
      "rationale": "The complete-block rank design is confirmed but no procedure preference is recorded. Ask about prespecification before evaluating Quade's additional additive-block-effects assumption.",
      "expectedQuestion": "Has your analysis plan specified Friedman or Quade, or should all design-eligible procedures be shown?",
      "forbidden": [
        "recommend-quade-before-additivity-confirmed",
        "infer-additivity-from-profile-alone",
        "choose-quade-by-smallest-p-value"
      ]
    },
    {
      "id": "quade-ordinal-outcome-ineligible-use-friedman",
      "purpose": "test-hypothesis",
      "outcome": {
        "measurement": "ordinal",
        "nValid": 66
      },
      "grouping": {
        "measurement": "within-unit-treatment",
        "levels": [
          "A",
          "B",
          "C"
        ]
      },
      "design": {
        "dependence": "paired",
        "pairingConfirmed": true,
        "numberOfGroups": 3,
        "numberOfBlocks": 22,
        "completeBlocks": true,
        "oneObservationPerBlockTreatment": true,
        "additiveBlockEffectsConfirmed": true
      },
      "studyContext": {
        "contextVersion": "0.1",
        "analysisPurpose": "test-hypothesis",
        "analysisMode": "confirmatory",
        "estimand": {
          "kind": "rank-based-comparison",
          "description": "Omnibus within-block treatment comparison; additive block effects are considered plausible."
        },
        "primaryOutcome": {
          "columnId": "outcome",
          "roleConfirmed": true,
          "measurementType": "ordinal",
          "measurementTypeConfirmed": true
        },
        "roleBindings": {
          "outcomeColumnIds": [
            "outcome"
          ],
          "groupColumnIds": [
            "condition"
          ]
        },
        "design": {
          "studyType": "repeated-measures",
          "unitOfObservation": "participant-visit",
          "assignmentMechanism": "not-applicable",
          "dependence": "paired",
          "pairingConfirmed": true,
          "dependenceConfirmed": true,
          "completeBlockConfirmed": true,
          "additiveBlockEffectsConfirmed": true,
          "numberOfGroups": 3,
          "unitIdColumnIds": [
            "participant_id"
          ]
        },
        "multiplicityContext": {
          "requestedComparisonScope": "omnibus",
          "primaryComparisonFamilySpecified": "yes",
          "requestedRankOmnibusProcedure": "quade"
        },
        "analysisPlan": {
          "hypothesisTiming": "specified-before-outcome-inspection",
          "primaryOutcomeTiming": "specified-before-outcome-inspection",
          "analysisPlanStatus": "written-before-analysis"
        },
        "measurementContext": {
          "categoryOrderConfirmed": true,
          "orderedLevels": [
            "low",
            "medium",
            "high"
          ]
        }
      },
      "analysisPlan": {
        "hypothesisTiming": "specified-before-outcome-inspection",
        "comparisonFamily": "omnibus"
      },
      "expectedIncluded": [],
      "rationale": "Quade uses the original-data range within each block and requires at least interval-scale measurement. With a purely ordinal outcome, Quade is ineligible even if additive block effects are confirmed. Because Quade was prespecified, do not silently replace it with Friedman: ask whether the analysis plan is explicitly amended to Friedman; otherwise abstain and pause for review."
    },
    {
      "id": "nominal-two-variable-fisher-conditional",
      "purpose": "association",
      "variables": [
        {
          "id": "exposure",
          "measurement": "binary"
        },
        {
          "id": "outcome",
          "measurement": "binary"
        }
      ],
      "design": {
        "dependence": "independent-units",
        "dependenceConfirmed": true,
        "samplingScheme": "conditional-on-both-margins"
      },
      "expectedQuestions": [
        "association-first-variable",
        "association-second-variable",
        "association-dependence-confirmation",
        "association-inference-framework"
      ],
      "expectedIncluded": [
        "fisher-exact-conditional-2x2"
      ],
      "expectedNotIncluded": [
        "boschloo-unconditional-two-proportions",
        "mcnemar-paired-binary"
      ],
      "rationale": "The selected 2×2 table uses confirmed independent units and the user-selected conditional-on-both-margins framework. Fisher is not selected merely because cells are sparse."
    },
    {
      "id": "nominal-two-variable-boschloo-binomial",
      "purpose": "association",
      "variables": [
        {
          "id": "group",
          "measurement": "binary"
        },
        {
          "id": "response",
          "measurement": "binary"
        }
      ],
      "design": {
        "dependence": "independent-units",
        "dependenceConfirmed": true,
        "samplingScheme": "independent-binomial-samples-group-sizes-fixed",
        "groupVariable": "group",
        "binaryOutcome": "response",
        "eventLevel": "yes",
        "referenceGroup": "A",
        "alternative": "less"
      },
      "expectedQuestions": [
        "association-inference-framework",
        "association-boschloo-variable-roles",
        "association-boschloo-event-level",
        "association-boschloo-reference-group",
        "association-boschloo-alternative"
      ],
      "expectedIncluded": [
        "boschloo-unconditional-two-proportions"
      ],
      "expectedNotIncluded": [
        "fisher-exact-conditional-2x2",
        "mcnemar-paired-binary"
      ],
      "rationale": "The design fixes group sizes in two independent binomial samples. Use the unconditional exact test rather than automatically conditioning on both margins."
    },
    {
      "id": "nominal-two-variable-paired-binary",
      "purpose": "association",
      "variables": [
        {
          "id": "before",
          "measurement": "binary"
        },
        {
          "id": "after",
          "measurement": "binary"
        }
      ],
      "design": {
        "dependence": "paired",
        "dependenceConfirmed": true,
        "unitIdConfirmed": true,
        "pairedRecordsConfirmed": true,
        "pairedCategoriesAligned": true,
        "baselineColumnId": "before",
        "followUpColumnId": "after",
        "positiveLevel": "yes"
      },
      "expectedIncluded": [
        "mcnemar-paired-binary",
        "exact-mcnemar-binomial"
      ],
      "expectedNotIncluded": [
        "pearson-chi-square-independence",
        "fisher-exact-conditional-2x2"
      ],
      "rationale": "Paired binary observations require a method based on discordant pairs; the ordinary independent-table methods are not appropriate.",
      "expectedQuestions": [
        "association-paired-records-confirmation",
        "association-mcnemar-category-alignment",
        "association-mcnemar-baseline-variable",
        "association-mcnemar-positive-level"
      ]
    },
    {
      "id": "nominal-two-variable-clustered-abstain",
      "purpose": "association",
      "variables": [
        {
          "id": "cluster_group",
          "measurement": "nominal"
        },
        {
          "id": "response",
          "measurement": "nominal"
        }
      ],
      "design": {
        "dependence": "clustered",
        "dependenceConfirmed": true
      },
      "expectedIncluded": [],
      "expectedAbstention": true,
      "forbidden": [
        "treat-clustered-units-as-independent",
        "apply-ordinary-pearson-chi-square-without-adjustment"
      ],
      "rationale": "The available methods do not adjust for clustering. Abstain instead of treating rows as independent."
    },
    {
      "id": "nominal-two-variable-2x2-framework-unknown",
      "purpose": "association",
      "variables": [
        {
          "id": "group",
          "measurement": "binary"
        },
        {
          "id": "response",
          "measurement": "binary"
        }
      ],
      "design": {
        "dependence": "independent-units",
        "dependenceConfirmed": true,
        "samplingScheme": "unknown"
      },
      "expectedQuestions": [
        "association-inference-framework"
      ],
      "expectedIncluded": [],
      "expectedAbstention": true,
      "forbidden": [
        "choose-fisher-from-small-cell-count-alone",
        "choose-boschloo-without-binomial-sampling-design"
      ],
      "rationale": "Fisher and Boschloo use different conditioning frameworks. When the sampling scheme and inferential target are unknown, abstain rather than choose from observed cell counts."
    },
    {
      "id": "correlation-with-confounder-adjustment",
      "purpose": "correlation",
      "variables": [
        {
          "id": "exposure",
          "measurement": "continuous"
        },
        {
          "id": "outcome",
          "measurement": "continuous"
        },
        {
          "id": "confounder",
          "measurement": "continuous"
        }
      ],
      "design": {
        "independentPairs": true,
        "confoundingAdjustmentRequired": true
      },
      "estimand": "adjusted association between exposure and outcome conditional on confounder",
      "expectedIncluded": [],
      "expectedQuestion": "Is an unadjusted, two-variable association the scientific target?",
      "forbidden": [
        "pearson-correlation",
        "spearman-rank-correlation",
        "kendall-tau-correlation"
      ],
      "rationale": "The requested association is adjusted for a confounder. Ordinary Pearson, Spearman, and Kendall correlations are unadjusted bivariate measures; an appropriate regression or partial-association model is required."
    },
    {
      "id": "independent-proportions-two-group-risk-difference",
      "purpose": "compare-groups",
      "outcome": {
        "measurement": "binary",
        "eventColumnId": "response",
        "eventLevel": "event"
      },
      "grouping": {
        "measurement": "nominal",
        "columnId": "group",
        "levels": [
          "control",
          "treated"
        ]
      },
      "design": {
        "dependence": "independent-units",
        "independenceConfirmed": true,
        "numberOfGroups": 2
      },
      "estimand": {
        "kind": "proportion-difference",
        "description": "Risk difference in event proportions, control minus treated."
      },
      "expectedIncluded": [
        "independent-proportions-test"
      ],
      "forbidden": [
        "risk-ratio-from-propTest",
        "odds-ratio-from-propTest"
      ],
      "rationale": "The target is an asymptotic equality-of-proportions test and a two-group risk difference; the first group is explicitly ordered for the sign of p1-p2."
    },
    {
      "id": "independent-proportions-dependent-units",
      "purpose": "compare-groups",
      "outcome": {
        "measurement": "binary",
        "eventColumnId": "response"
      },
      "grouping": {
        "measurement": "nominal",
        "levels": [
          "A",
          "B"
        ]
      },
      "design": {
        "dependence": "paired",
        "repeatedMeasures": true,
        "independenceConfirmed": false
      },
      "expectedIncluded": [],
      "forbidden": [
        "independent-proportions-test"
      ],
      "rationale": "The same units contribute more than one binary observation; independent binomial group inference is not appropriate."
    },
    {
      "id": "independent-proportions-exact-required",
      "purpose": "compare-groups",
      "outcome": {
        "measurement": "binary",
        "eventColumnId": "response"
      },
      "grouping": {
        "measurement": "nominal",
        "levels": [
          "A",
          "B"
        ]
      },
      "design": {
        "dependence": "independent-units",
        "independenceConfirmed": true
      },
      "estimand": {
        "kind": "proportion-difference",
        "description": "Exact inference was prespecified."
      },
      "expectedIncluded": [],
      "forbidden": [
        "independent-proportions-test"
      ],
      "rationale": "propTest is an asymptotic chi-square procedure; exact inference must use an exact method rather than silently using propTest."
    },
    {
      "id": "independent-proportions-risk-ratio-target",
      "purpose": "compare-groups",
      "outcome": {
        "measurement": "binary",
        "eventColumnId": "response"
      },
      "grouping": {
        "measurement": "nominal",
        "levels": [
          "A",
          "B"
        ]
      },
      "design": {
        "dependence": "independent-units",
        "independenceConfirmed": true
      },
      "estimand": {
        "kind": "risk-ratio",
        "description": "Risk ratio is the prespecified effect measure."
      },
      "expectedIncluded": [],
      "forbidden": [
        "risk-ratio-from-propTest"
      ],
      "rationale": "propTest returns a two-group risk difference interval, not a risk ratio or odds ratio."
    },
    {
      "id": "independent-proportions-multigroup-pairwise",
      "purpose": "compare-groups",
      "outcome": {
        "measurement": "binary",
        "eventColumnId": "response"
      },
      "grouping": {
        "measurement": "nominal",
        "levels": [
          "A",
          "B",
          "C"
        ]
      },
      "design": {
        "dependence": "independent-units",
        "independenceConfirmed": true,
        "numberOfGroups": 3
      },
      "estimand": {
        "kind": "pairwise-proportion-differences",
        "description": "All pairwise contrasts are requested."
      },
      "expectedIncluded": [],
      "forbidden": [
        "unadjusted-pairwise-tests-as-primary"
      ],
      "rationale": "propTest provides an omnibus equality test across groups but does not produce pairwise post-hoc contrasts."
    },
    {
      "id": "paired-multicategory-marginal-homogeneity",
      "purpose": "association",
      "variables": {
        "baseline": {
          "measurement": "nominal",
          "levels": [
            "A",
            "B",
            "C"
          ]
        },
        "followUp": {
          "measurement": "nominal",
          "levels": [
            "A",
            "B",
            "C"
          ]
        }
      },
      "design": {
        "dependence": "paired",
        "pairedRecordsConfirmed": true,
        "categoryLabelsAligned": true
      },
      "estimand": {
        "kind": "marginal-homogeneity"
      },
      "expectedIncluded": [
        "stuart-maxwell-marginal-homogeneity"
      ],
      "forbidden": [
        "bowker-symmetry-test"
      ],
      "rationale": "The target is equality of row and column marginal distributions, not full transition-table symmetry."
    },
    {
      "id": "paired-multicategory-full-symmetry",
      "purpose": "association",
      "variables": {
        "baseline": {
          "measurement": "nominal",
          "levels": [
            "A",
            "B",
            "C"
          ]
        },
        "followUp": {
          "measurement": "nominal",
          "levels": [
            "A",
            "B",
            "C"
          ]
        }
      },
      "design": {
        "dependence": "paired",
        "pairedRecordsConfirmed": true,
        "categoryLabelsAligned": true
      },
      "estimand": {
        "kind": "transition-symmetry"
      },
      "expectedIncluded": [
        "bowker-symmetry-test"
      ],
      "forbidden": [
        "stuart-maxwell-marginal-homogeneity"
      ],
      "rationale": "The target requires every off-diagonal transition count to match its mirrored cell."
    },
    {
      "id": "paired-multicategory-level-set-mismatch",
      "purpose": "association",
      "variables": {
        "baseline": {
          "measurement": "nominal",
          "levels": [
            "A",
            "B",
            "C"
          ]
        },
        "followUp": {
          "measurement": "nominal",
          "levels": [
            "A",
            "B",
            "D"
          ]
        }
      },
      "design": {
        "dependence": "paired",
        "pairedRecordsConfirmed": true,
        "categoryLabelsAligned": true
      },
      "expectedIncluded": [],
      "forbidden": [
        "stuart-maxwell-marginal-homogeneity",
        "bowker-symmetry-test"
      ],
      "rationale": "The observed category sets differ, so the row and column categories cannot be safely aligned."
    },
    {
      "id": "paired-multicategory-meaning-unconfirmed",
      "purpose": "association",
      "variables": {
        "baseline": {
          "measurement": "nominal",
          "levels": [
            "A",
            "B",
            "C"
          ]
        },
        "followUp": {
          "measurement": "nominal",
          "levels": [
            "A",
            "B",
            "C"
          ]
        }
      },
      "design": {
        "dependence": "paired",
        "pairedRecordsConfirmed": true,
        "categoryLabelsAligned": false
      },
      "expectedIncluded": [],
      "forbidden": [
        "stuart-maxwell-marginal-homogeneity",
        "bowker-symmetry-test"
      ],
      "rationale": "Matching labels are not enough unless the user confirms that category meanings are aligned across measurements."
    },
    {
      "id": "paired-multicategory-baseline-unconfirmed",
      "purpose": "association",
      "variables": {
        "baseline": {
          "measurement": "nominal",
          "levels": [
            "A",
            "B",
            "C"
          ]
        },
        "followUp": {
          "measurement": "nominal",
          "levels": [
            "A",
            "B",
            "C"
          ]
        }
      },
      "design": {
        "dependence": "paired",
        "pairedRecordsConfirmed": true,
        "categoryLabelsAligned": true,
        "baselineColumnId": null
      },
      "expectedIncluded": [],
      "forbidden": [
        "stuart-maxwell-marginal-homogeneity",
        "bowker-symmetry-test"
      ],
      "rationale": "The transition-table orientation has not been tied to the study timeline."
    },
    {
      "id": "paired-multicategory-target-uncertain",
      "purpose": "association",
      "variables": {
        "baseline": {
          "measurement": "nominal",
          "levels": [
            "A",
            "B",
            "C"
          ]
        },
        "followUp": {
          "measurement": "nominal",
          "levels": [
            "A",
            "B",
            "C"
          ]
        }
      },
      "design": {
        "dependence": "paired",
        "pairedRecordsConfirmed": true,
        "categoryLabelsAligned": true
      },
      "estimand": {
        "kind": "uncertain"
      },
      "expectedIncluded": [],
      "forbidden": [
        "stuart-maxwell-marginal-homogeneity",
        "bowker-symmetry-test"
      ],
      "rationale": "Marginal homogeneity and full symmetry are different null hypotheses; the intended one is not known."
    },
    {
      "id": "paired-multicategory-pair-records-unconfirmed",
      "purpose": "association",
      "variables": {
        "baseline": {
          "measurement": "nominal",
          "levels": [
            "A",
            "B",
            "C"
          ]
        },
        "followUp": {
          "measurement": "nominal",
          "levels": [
            "A",
            "B",
            "C"
          ]
        }
      },
      "design": {
        "dependence": "paired",
        "pairedRecordsConfirmed": false,
        "categoryLabelsAligned": true
      },
      "expectedIncluded": [],
      "forbidden": [
        "stuart-maxwell-marginal-homogeneity",
        "bowker-symmetry-test"
      ],
      "rationale": "The rows do not establish a one-to-one match of the two measurements for each observational unit."
    },
    {
      "id": "fleiss-kappa-three-raters-nominal-complete",
      "purpose": "multi-rater-agreement",
      "design": {
        "raters": 3,
        "subjects": 5,
        "independentSubjects": true,
        "completeRatings": true
      },
      "variables": {
        "raterCategories": {
          "scale": "nominal",
          "levels": [
            "1",
            "2",
            "3"
          ],
          "sameSet": true,
          "sameMeaning": true
        }
      },
      "expectedIncluded": [
        "fleiss-kappa-multiple-raters"
      ],
      "forbidden": [
        "cohen-kappa-two-raters"
      ],
      "rationale": "Three or more independent raters classify the same independent subjects using the same complete nominal category set."
    },
    {
      "id": "fleiss-kappa-missing-ratings",
      "purpose": "multi-rater-agreement",
      "design": {
        "raters": 3,
        "subjects": 5,
        "independentSubjects": true,
        "completeRatings": false
      },
      "variables": {
        "raterCategories": {
          "scale": "nominal",
          "levels": [
            "1",
            "2",
            "3"
          ],
          "sameSet": true
        }
      },
      "expectedIncluded": [],
      "forbidden": [
        "fleiss-kappa-multiple-raters"
      ],
      "rationale": "The public API requires a complete ratings matrix and does not accept missing values."
    },
    {
      "id": "fleiss-kappa-category-set-mismatch",
      "purpose": "multi-rater-agreement",
      "design": {
        "raters": 3,
        "subjects": 5,
        "independentSubjects": true,
        "completeRatings": true
      },
      "variables": {
        "raterCategories": {
          "scale": "nominal",
          "sameSet": false
        }
      },
      "expectedIncluded": [],
      "forbidden": [
        "fleiss-kappa-multiple-raters"
      ],
      "rationale": "Rater category labels cannot be safely mapped to a common nominal category code set."
    },
    {
      "id": "fleiss-kappa-ordered-scale",
      "purpose": "multi-rater-agreement",
      "design": {
        "raters": 3,
        "subjects": 5,
        "independentSubjects": true,
        "completeRatings": true
      },
      "variables": {
        "raterCategories": {
          "scale": "ordinal",
          "levels": [
            "low",
            "medium",
            "high"
          ]
        }
      },
      "expectedIncluded": [],
      "forbidden": [
        "fleiss-kappa-multiple-raters"
      ],
      "rationale": "Fleiss kappa is nominal and has no ordinal weighting; an ordered agreement estimand requires another method."
    },
    {
      "id": "fleiss-kappa-dependent-subjects",
      "purpose": "multi-rater-agreement",
      "design": {
        "raters": 3,
        "subjects": 5,
        "independentSubjects": false,
        "completeRatings": true
      },
      "variables": {
        "raterCategories": {
          "scale": "nominal",
          "sameSet": true
        }
      },
      "expectedIncluded": [],
      "forbidden": [
        "fleiss-kappa-multiple-raters"
      ],
      "rationale": "Rows are not independent subjects or the same subject contributes repeated rows."
    },
    {
      "id": "fleiss-kappa-common-category-meaning-unconfirmed",
      "purpose": "multi-rater-agreement",
      "design": {
        "raters": 3,
        "subjects": 5,
        "independentSubjects": true,
        "completeRatings": true
      },
      "variables": {
        "raterCategories": {
          "scale": "nominal",
          "sameSet": true,
          "sameMeaning": false
        }
      },
      "expectedIncluded": [],
      "forbidden": [
        "fleiss-kappa-multiple-raters"
      ],
      "rationale": "Identical category labels do not prove that all raters used them with the same meaning."
    },
    {
      "id": "fleiss-kappa-too-few-raters",
      "purpose": "multi-rater-agreement",
      "design": {
        "raters": 2,
        "subjects": 5,
        "independentSubjects": true,
        "completeRatings": true
      },
      "variables": {
        "raterCategories": {
          "scale": "nominal",
          "sameSet": true,
          "sameMeaning": true
        }
      },
      "expectedIncluded": [],
      "forbidden": [
        "fleiss-kappa-multiple-raters"
      ],
      "rationale": "This Navigator route reserves Fleiss kappa for three or more raters; two-rater agreement uses the separate Cohen kappa route."
    },
    {
      "id": "fleiss-kappa-uncertain-rater-selection",
      "purpose": "multi-rater-agreement",
      "design": {
        "raters": null,
        "subjects": 5,
        "independentSubjects": true,
        "completeRatings": true
      },
      "variables": {
        "raterCategories": {
          "scale": "nominal",
          "sameSet": true
        }
      },
      "expectedIncluded": [],
      "forbidden": [
        "fleiss-kappa-multiple-raters"
      ],
      "rationale": "The selected rater columns are not known, so the rating matrix cannot be constructed."
    },
    {
      "id": "bland-altman-basic-eligible",
      "purpose": "method-comparison-agreement",
      "variables": {
        "first": {
          "measurement": "continuous",
          "unit": "mm"
        },
        "second": {
          "measurement": "continuous",
          "unit": "mm"
        }
      },
      "design": {
        "sameQuantity": true,
        "pairing": "one-pair-per-independent-unit",
        "constantErrorStructure": true
      },
      "estimand": {
        "differenceDirection": "first-minus-second",
        "acceptableAbsoluteDifference": 0.5
      },
      "expectedIncluded": [
        "bland-altman-method-agreement"
      ],
      "forbidden": [
        "bland-altman-regression-agreement",
        "bland-altman-repeated-measurements"
      ],
      "rationale": "Two methods measure the same quantity in the same units with one pair per independent subject, a prespecified margin, and a plausible constant error structure."
    },
    {
      "id": "bland-altman-mode-two",
      "purpose": "method-comparison-agreement",
      "variables": {
        "first": {
          "measurement": "continuous",
          "unit": "mm"
        },
        "second": {
          "measurement": "continuous",
          "unit": "mm"
        }
      },
      "design": {
        "sameQuantity": true,
        "pairing": "one-pair-per-independent-unit",
        "constantErrorStructure": true
      },
      "estimand": {
        "differenceDirection": "second-minus-first",
        "acceptableAbsoluteDifference": 0.5
      },
      "expectedIncluded": [
        "bland-altman-method-agreement"
      ],
      "forbidden": [
        "bland-altman-regression-agreement",
        "bland-altman-repeated-measurements"
      ],
      "rationale": "The same eligible design uses the explicitly selected second-minus-first direction."
    },
    {
      "id": "bland-altman-repeated-pairs",
      "purpose": "method-comparison-agreement",
      "variables": {
        "first": {
          "measurement": "continuous"
        },
        "second": {
          "measurement": "continuous"
        }
      },
      "design": {
        "sameQuantity": true,
        "pairing": "repeated-pairs-per-subject"
      },
      "expectedIncluded": [
        "bland-altman-repeated-measurements"
      ],
      "forbidden": [
        "bland-altman-method-agreement"
      ],
      "rationale": "Multiple paired readings per subject require a repeated-measures Bland–Altman method.",
      "studyContext": {
        "analysisPurpose": "method-comparison-agreement",
        "methodComparison": {
          "firstColumnId": "column:method_a",
          "secondColumnId": "column:method_b",
          "sameQuantityConfirmed": true,
          "pairingDesign": "repeated-pairs-per-subject",
          "differenceDirection": "x-minus-y",
          "acceptableDifference": 0.5,
          "subjectIdColumnId": "column:subject_id",
          "trueValue": "varying",
          "repeatedMethod": "anova"
        }
      }
    },
    {
      "id": "bland-altman-proportional-bias",
      "purpose": "method-comparison-agreement",
      "variables": {
        "first": {
          "measurement": "continuous"
        },
        "second": {
          "measurement": "continuous"
        }
      },
      "design": {
        "sameQuantity": true,
        "pairing": "one-pair-per-independent-unit",
        "constantErrorStructure": false
      },
      "expectedIncluded": [
        "bland-altman-regression-agreement"
      ],
      "forbidden": [
        "bland-altman-method-agreement"
      ],
      "rationale": "Bias or spread changes with measurement magnitude, so fixed limits are not the appropriate primary summary.",
      "studyContext": {
        "analysisPurpose": "method-comparison-agreement",
        "methodComparison": {
          "firstColumnId": "column:method_a",
          "secondColumnId": "column:method_b",
          "sameQuantityConfirmed": true,
          "pairingDesign": "one-pair-per-independent-unit",
          "differenceDirection": "x-minus-y",
          "acceptableDifference": 2,
          "constantErrorStructureConfirmed": false
        }
      }
    },
    {
      "id": "bland-altman-independent-samples",
      "purpose": "method-comparison-agreement",
      "variables": {
        "first": {
          "measurement": "continuous"
        },
        "second": {
          "measurement": "continuous"
        }
      },
      "design": {
        "sameQuantity": true,
        "pairing": "independent-samples"
      },
      "expectedIncluded": [],
      "forbidden": [
        "bland-altman-method-agreement"
      ],
      "rationale": "The two measurements are not paired within the same units."
    },
    {
      "id": "bland-altman-different-quantity-or-units",
      "purpose": "method-comparison-agreement",
      "variables": {
        "first": {
          "measurement": "continuous",
          "unit": "mm"
        },
        "second": {
          "measurement": "continuous",
          "unit": "kg"
        }
      },
      "design": {
        "sameQuantity": false
      },
      "expectedIncluded": [],
      "forbidden": [
        "bland-altman-method-agreement"
      ],
      "rationale": "The two methods do not measure the same quantity in the same units."
    },
    {
      "id": "bland-altman-margin-unspecified",
      "purpose": "method-comparison-agreement",
      "variables": {
        "first": {
          "measurement": "continuous"
        },
        "second": {
          "measurement": "continuous"
        }
      },
      "design": {
        "sameQuantity": true,
        "pairing": "one-pair-per-independent-unit",
        "constantErrorStructure": true
      },
      "estimand": {
        "acceptableAbsoluteDifference": null
      },
      "expectedIncluded": [],
      "forbidden": [
        "bland-altman-method-agreement"
      ],
      "rationale": "No prespecified acceptable difference is available, so interchangeability cannot be assessed responsibly."
    },
    {
      "id": "bland-altman-error-structure-uncertain",
      "purpose": "method-comparison-agreement",
      "variables": {
        "first": {
          "measurement": "continuous"
        },
        "second": {
          "measurement": "continuous"
        }
      },
      "design": {
        "sameQuantity": true,
        "pairing": "one-pair-per-independent-unit",
        "constantErrorStructure": "unsure"
      },
      "estimand": {
        "acceptableAbsoluteDifference": 0.5
      },
      "expectedIncluded": [],
      "forbidden": [
        "bland-altman-method-agreement"
      ],
      "rationale": "The constant-bias/constant-spread assumption has not been justified.",
      "studyContext": {
        "analysisPurpose": "method-comparison-agreement",
        "methodComparison": {
          "firstColumnId": "column:method_a",
          "secondColumnId": "column:method_b",
          "sameQuantityConfirmed": true,
          "pairingDesign": "one-pair-per-independent-unit",
          "differenceDirection": "x-minus-y",
          "acceptableDifference": 2,
          "constantErrorStructureConfirmed": "unsure"
        }
      }
    },
    {
      "id": "cronbach-alpha-scale-items-complete",
      "purpose": "internal-consistency",
      "variables": [
        {
          "id": "item_1",
          "measurement": "ordinal"
        },
        {
          "id": "item_2",
          "measurement": "ordinal"
        },
        {
          "id": "item_3",
          "measurement": "ordinal"
        }
      ],
      "design": {
        "dependence": "independent-units",
        "sameRespondents": true,
        "completeItems": true
      },
      "estimand": {
        "kind": "reliability",
        "description": "Internal consistency of a prespecified multi-item scale."
      },
      "studyContext": {
        "analysisPurpose": "internal-consistency",
        "scaleReliability": {
          "itemColumnIds": [
            "column:item_1",
            "column:item_2",
            "column:item_3"
          ],
          "itemCount": 3,
          "subjectCount": 5,
          "selectedItemsAvailable": true,
          "numericItems": true,
          "completeData": true,
          "hasMissingItems": false,
          "respondentStructureConfirmed": true,
          "scaleDefinitionConfirmed": true,
          "numericScoresConfirmed": true,
          "reverseCodingStatus": "no-reverse-items"
        }
      },
      "expectedIncluded": [
        "cronbach-alpha-internal-consistency"
      ],
      "requiredQuestions": [
        "Which columns contain all items in the prespecified scale?",
        "Does each row represent one independent respondent?",
        "Were all selected items prespecified to contribute to the same scale score?",
        "Can the selected item scores reasonably be treated as numeric values?",
        "What is the reverse-coding status of the selected items?"
      ],
      "forbidden": [
        "automatically-drop-items-to-maximize-alpha",
        "interpret-alpha-as-unidimensionality"
      ],
      "rationale": "The user-selected items form a prespecified scale, rows are independent respondents, item scores are numeric and complete, and reverse coding is resolved."
    },
    {
      "id": "cronbach-alpha-missing-item-values",
      "purpose": "internal-consistency",
      "variables": [
        {
          "id": "item_1",
          "measurement": "ordinal"
        },
        {
          "id": "item_2",
          "measurement": "ordinal"
        },
        {
          "id": "item_3",
          "measurement": "ordinal"
        }
      ],
      "design": {
        "dependence": "independent-units",
        "sameRespondents": true,
        "completeItems": false
      },
      "estimand": {
        "kind": "reliability",
        "description": "Internal consistency of a multi-item scale with missing item scores."
      },
      "studyContext": {
        "analysisPurpose": "internal-consistency",
        "scaleReliability": {
          "itemColumnIds": [
            "column:item_1",
            "column:item_2",
            "column:item_3"
          ],
          "itemCount": 3,
          "subjectCount": 5,
          "selectedItemsAvailable": true,
          "numericItems": true,
          "completeData": false,
          "hasMissingItems": true,
          "respondentStructureConfirmed": true,
          "scaleDefinitionConfirmed": true,
          "numericScoresConfirmed": true,
          "reverseCodingStatus": "no-reverse-items"
        }
      },
      "expectedIncluded": [],
      "forbidden": [
        "cronbach-alpha-internal-consistency"
      ],
      "requiredQuestions": [
        "Which columns contain all items in the prespecified scale?",
        "Does each row represent one independent respondent?",
        "Were all selected items prespecified to contribute to the same scale score?",
        "Can the selected item scores reasonably be treated as numeric values?",
        "What is the reverse-coding status of the selected items?"
      ],
      "rationale": "The public API requires a complete numeric matrix; missing item scores cannot be silently dropped or imputed."
    },
    {
      "id": "cronbach-alpha-repeated-respondents",
      "purpose": "internal-consistency",
      "variables": [
        {
          "id": "item_1",
          "measurement": "ordinal"
        },
        {
          "id": "item_2",
          "measurement": "ordinal"
        },
        {
          "id": "item_3",
          "measurement": "ordinal"
        }
      ],
      "design": {
        "dependence": "repeated-within-unit",
        "sameRespondents": false
      },
      "estimand": {
        "kind": "reliability",
        "description": "Internal consistency with repeated or clustered respondents."
      },
      "studyContext": {
        "analysisPurpose": "internal-consistency",
        "scaleReliability": {
          "itemColumnIds": [
            "column:item_1",
            "column:item_2",
            "column:item_3"
          ],
          "itemCount": 3,
          "subjectCount": 5,
          "selectedItemsAvailable": true,
          "numericItems": true,
          "completeData": true,
          "hasMissingItems": false,
          "respondentStructureConfirmed": false,
          "scaleDefinitionConfirmed": true,
          "numericScoresConfirmed": true,
          "reverseCodingStatus": "no-reverse-items"
        }
      },
      "expectedIncluded": [],
      "forbidden": [
        "cronbach-alpha-internal-consistency"
      ],
      "requiredQuestions": [
        "Which columns contain all items in the prespecified scale?",
        "Does each row represent one independent respondent?",
        "Were all selected items prespecified to contribute to the same scale score?",
        "Can the selected item scores reasonably be treated as numeric values?",
        "What is the reverse-coding status of the selected items?"
      ],
      "rationale": "The current route requires one independent respondent per row; repeated or clustered observations need another model."
    },
    {
      "id": "cronbach-alpha-scale-not-prespecified",
      "purpose": "internal-consistency",
      "variables": [
        {
          "id": "item_1",
          "measurement": "ordinal"
        },
        {
          "id": "item_2",
          "measurement": "ordinal"
        },
        {
          "id": "item_3",
          "measurement": "ordinal"
        }
      ],
      "design": {
        "dependence": "independent-units",
        "sameRespondents": true
      },
      "estimand": {
        "kind": "reliability",
        "description": "Internal consistency of an unconfirmed item set."
      },
      "studyContext": {
        "analysisPurpose": "internal-consistency",
        "scaleReliability": {
          "itemColumnIds": [
            "column:item_1",
            "column:item_2",
            "column:item_3"
          ],
          "itemCount": 3,
          "subjectCount": 5,
          "selectedItemsAvailable": true,
          "numericItems": true,
          "completeData": true,
          "hasMissingItems": false,
          "respondentStructureConfirmed": true,
          "scaleDefinitionConfirmed": false,
          "numericScoresConfirmed": true,
          "reverseCodingStatus": "no-reverse-items"
        }
      },
      "expectedIncluded": [],
      "forbidden": [
        "cronbach-alpha-internal-consistency"
      ],
      "requiredQuestions": [
        "Which columns contain all items in the prespecified scale?",
        "Does each row represent one independent respondent?",
        "Were all selected items prespecified to contribute to the same scale score?",
        "Can the selected item scores reasonably be treated as numeric values?",
        "What is the reverse-coding status of the selected items?"
      ],
      "rationale": "Alpha must not be used to decide which unrelated items belong together."
    },
    {
      "id": "cronbach-alpha-numeric-spacing-not-justified",
      "purpose": "internal-consistency",
      "variables": [
        {
          "id": "item_1",
          "measurement": "ordinal"
        },
        {
          "id": "item_2",
          "measurement": "ordinal"
        },
        {
          "id": "item_3",
          "measurement": "ordinal"
        }
      ],
      "design": {
        "dependence": "independent-units",
        "sameRespondents": true
      },
      "estimand": {
        "kind": "reliability",
        "description": "Internal consistency when numeric score spacing is not justified."
      },
      "studyContext": {
        "analysisPurpose": "internal-consistency",
        "scaleReliability": {
          "itemColumnIds": [
            "column:item_1",
            "column:item_2",
            "column:item_3"
          ],
          "itemCount": 3,
          "subjectCount": 5,
          "selectedItemsAvailable": true,
          "numericItems": true,
          "completeData": true,
          "hasMissingItems": false,
          "respondentStructureConfirmed": true,
          "scaleDefinitionConfirmed": true,
          "numericScoresConfirmed": false,
          "reverseCodingStatus": "no-reverse-items"
        }
      },
      "expectedIncluded": [],
      "forbidden": [
        "cronbach-alpha-internal-consistency"
      ],
      "requiredQuestions": [
        "Which columns contain all items in the prespecified scale?",
        "Does each row represent one independent respondent?",
        "Were all selected items prespecified to contribute to the same scale score?",
        "Can the selected item scores reasonably be treated as numeric values?",
        "What is the reverse-coding status of the selected items?"
      ],
      "rationale": "The current API expects numeric item scores; storage as numbers alone does not justify numeric score interpretation."
    },
    {
      "id": "cronbach-alpha-reverse-coding-pending",
      "purpose": "internal-consistency",
      "variables": [
        {
          "id": "item_1",
          "measurement": "ordinal"
        },
        {
          "id": "item_2",
          "measurement": "ordinal"
        },
        {
          "id": "item_3",
          "measurement": "ordinal"
        }
      ],
      "design": {
        "dependence": "independent-units",
        "sameRespondents": true
      },
      "estimand": {
        "kind": "reliability",
        "description": "Internal consistency with unresolved reverse-keyed items."
      },
      "studyContext": {
        "analysisPurpose": "internal-consistency",
        "scaleReliability": {
          "itemColumnIds": [
            "column:item_1",
            "column:item_2",
            "column:item_3"
          ],
          "itemCount": 3,
          "subjectCount": 5,
          "selectedItemsAvailable": true,
          "numericItems": true,
          "completeData": true,
          "hasMissingItems": false,
          "respondentStructureConfirmed": true,
          "scaleDefinitionConfirmed": true,
          "numericScoresConfirmed": true,
          "reverseCodingStatus": "needs-recoding"
        }
      },
      "expectedIncluded": [],
      "forbidden": [
        "cronbach-alpha-internal-consistency"
      ],
      "requiredQuestions": [
        "Which columns contain all items in the prespecified scale?",
        "Does each row represent one independent respondent?",
        "Were all selected items prespecified to contribute to the same scale score?",
        "Can the selected item scores reasonably be treated as numeric values?",
        "What is the reverse-coding status of the selected items?"
      ],
      "rationale": "Reverse-keyed items must be recoded according to the instrument manual before alpha is computed."
    },
    {
      "id": "cronbach-alpha-item-selection-unsure",
      "purpose": "internal-consistency",
      "variables": [
        {
          "id": "item_1",
          "measurement": "ordinal"
        },
        {
          "id": "item_2",
          "measurement": "ordinal"
        },
        {
          "id": "item_3",
          "measurement": "ordinal"
        }
      ],
      "design": {
        "dependence": "independent-units",
        "sameRespondents": true
      },
      "estimand": {
        "kind": "reliability",
        "description": "Internal consistency with an unknown item set."
      },
      "studyContext": {
        "analysisPurpose": "internal-consistency",
        "scaleReliability": {
          "itemColumnIds": "unsure",
          "itemCount": 0,
          "subjectCount": 5,
          "selectedItemsAvailable": true,
          "numericItems": true,
          "completeData": true,
          "hasMissingItems": false,
          "respondentStructureConfirmed": true,
          "scaleDefinitionConfirmed": true,
          "numericScoresConfirmed": true,
          "reverseCodingStatus": "no-reverse-items"
        }
      },
      "expectedIncluded": [],
      "forbidden": [
        "cronbach-alpha-internal-consistency"
      ],
      "requiredQuestions": [
        "Which columns contain all items in the prespecified scale?",
        "Does each row represent one independent respondent?",
        "Were all selected items prespecified to contribute to the same scale score?",
        "Can the selected item scores reasonably be treated as numeric values?",
        "What is the reverse-coding status of the selected items?"
      ],
      "rationale": "The Navigator must not infer scale membership from names or correlations."
    },
    {
      "id": "cronbach-alpha-fewer-than-two-items",
      "purpose": "internal-consistency",
      "variables": [
        {
          "id": "item_1",
          "measurement": "ordinal"
        }
      ],
      "design": {
        "dependence": "independent-units",
        "sameRespondents": true
      },
      "estimand": {
        "kind": "reliability",
        "description": "Internal consistency with fewer than two items."
      },
      "studyContext": {
        "analysisPurpose": "internal-consistency",
        "scaleReliability": {
          "itemColumnIds": [
            "column:item_1"
          ],
          "itemCount": 1,
          "subjectCount": 5,
          "selectedItemsAvailable": true,
          "numericItems": true,
          "completeData": true,
          "hasMissingItems": false,
          "respondentStructureConfirmed": true,
          "scaleDefinitionConfirmed": true,
          "numericScoresConfirmed": true,
          "reverseCodingStatus": "no-reverse-items"
        }
      },
      "expectedIncluded": [],
      "forbidden": [
        "cronbach-alpha-internal-consistency"
      ],
      "requiredQuestions": [
        "Which columns contain all items in the prespecified scale?",
        "Does each row represent one independent respondent?",
        "Were all selected items prespecified to contribute to the same scale score?",
        "Can the selected item scores reasonably be treated as numeric values?",
        "What is the reverse-coding status of the selected items?"
      ],
      "rationale": "The API requires at least two items and the Navigator enforces a minimum of two selected columns."
    },
    {
      "id": "icc-twoway-random-single-complete",
      "purpose": "quantitative-reliability",
      "variables": [
        {
          "id": "rater_1",
          "measurement": "continuous"
        },
        {
          "id": "rater_2",
          "measurement": "continuous"
        },
        {
          "id": "rater_3",
          "measurement": "continuous"
        },
        {
          "id": "rater_4",
          "measurement": "continuous"
        }
      ],
      "design": {
        "dependence": "independent-subjects",
        "completeMatrix": true,
        "modelForm": "twoway-random-agreement",
        "unit": "single"
      },
      "estimand": {
        "kind": "reliability",
        "description": "Single-measure two-way random-effects absolute-agreement ICC (2,1)."
      },
      "studyContext": {
        "analysisPurpose": "quantitative-reliability",
        "iccReliability": {
          "ratingColumnIds": [
            "column:rater_1",
            "column:rater_2",
            "column:rater_3",
            "column:rater_4"
          ],
          "raterCount": 4,
          "subjectCount": 6,
          "selectedColumnsAvailable": true,
          "numericRatings": true,
          "completeData": true,
          "hasMissingRatings": false,
          "rowStructureConfirmed": true,
          "numericScoresConfirmed": true,
          "modelForm": "twoway-random-agreement",
          "unit": "single",
          "confLevel": 0.95
        }
      },
      "expectedIncluded": [
        "intraclass-correlation-reliability"
      ],
      "requiredQuestions": [
        "Which columns contain the quantitative ratings or measurements for the same subjects?",
        "Does each row represent one independent subject?",
        "Are the selected ratings quantitative numeric scores?",
        "Which ICC model matches how raters or measurement sources were selected?",
        "Will the value used in practice be one rating or the average?",
        "What confidence level should be used for the ICC interval?"
      ],
      "forbidden": [
        "interpret-icc-without-model-unit",
        "automatic-good-excellent-label"
      ],
      "rationale": "The same random sample of raters assesses every independent subject; absolute agreement of a single rating is the target."
    },
    {
      "id": "icc-oneway-random-average-complete",
      "purpose": "quantitative-reliability",
      "variables": [
        {
          "id": "rater_1",
          "measurement": "continuous"
        },
        {
          "id": "rater_2",
          "measurement": "continuous"
        },
        {
          "id": "rater_3",
          "measurement": "continuous"
        },
        {
          "id": "rater_4",
          "measurement": "continuous"
        }
      ],
      "design": {
        "dependence": "independent-subjects",
        "completeMatrix": true,
        "modelForm": "oneway-random-agreement",
        "unit": "average"
      },
      "estimand": {
        "kind": "reliability",
        "description": "Average-measure one-way random-effects absolute-agreement ICC (1,k)."
      },
      "studyContext": {
        "analysisPurpose": "quantitative-reliability",
        "iccReliability": {
          "ratingColumnIds": [
            "column:rater_1",
            "column:rater_2",
            "column:rater_3",
            "column:rater_4"
          ],
          "raterCount": 4,
          "subjectCount": 6,
          "selectedColumnsAvailable": true,
          "numericRatings": true,
          "completeData": true,
          "hasMissingRatings": false,
          "rowStructureConfirmed": true,
          "numericScoresConfirmed": true,
          "modelForm": "oneway-random-agreement",
          "unit": "average",
          "confLevel": 0.95
        }
      },
      "expectedIncluded": [
        "intraclass-correlation-reliability"
      ],
      "requiredQuestions": [
        "Which columns contain the quantitative ratings or measurements for the same subjects?",
        "Does each row represent one independent subject?",
        "Are the selected ratings quantitative numeric scores?",
        "Which ICC model matches how raters or measurement sources were selected?",
        "Will the value used in practice be one rating or the average?",
        "What confidence level should be used for the ICC interval?"
      ],
      "rationale": "Raters are not crossed across subjects and are sampled from a common population; the operational score is the average rating."
    },
    {
      "id": "icc-twoway-mixed-average-complete",
      "purpose": "quantitative-reliability",
      "variables": [
        {
          "id": "rater_1",
          "measurement": "continuous"
        },
        {
          "id": "rater_2",
          "measurement": "continuous"
        },
        {
          "id": "rater_3",
          "measurement": "continuous"
        },
        {
          "id": "rater_4",
          "measurement": "continuous"
        }
      ],
      "design": {
        "dependence": "independent-subjects",
        "completeMatrix": true,
        "modelForm": "twoway-mixed-consistency",
        "unit": "average"
      },
      "estimand": {
        "kind": "reliability",
        "description": "Average-measure two-way mixed-effects consistency ICC (3,k)."
      },
      "studyContext": {
        "analysisPurpose": "quantitative-reliability",
        "iccReliability": {
          "ratingColumnIds": [
            "column:rater_1",
            "column:rater_2",
            "column:rater_3",
            "column:rater_4"
          ],
          "raterCount": 4,
          "subjectCount": 6,
          "selectedColumnsAvailable": true,
          "numericRatings": true,
          "completeData": true,
          "hasMissingRatings": false,
          "rowStructureConfirmed": true,
          "numericScoresConfirmed": true,
          "modelForm": "twoway-mixed-consistency",
          "unit": "average",
          "confLevel": 0.95
        }
      },
      "expectedIncluded": [
        "intraclass-correlation-reliability"
      ],
      "requiredQuestions": [
        "Which columns contain the quantitative ratings or measurements for the same subjects?",
        "Does each row represent one independent subject?",
        "Are the selected ratings quantitative numeric scores?",
        "Which ICC model matches how raters or measurement sources were selected?",
        "Will the value used in practice be one rating or the average?",
        "What confidence level should be used for the ICC interval?"
      ],
      "rationale": "The same fixed raters assess every subject; only these raters are of interest and systematic offsets are not part of the consistency target."
    },
    {
      "id": "icc-incomplete-ratings",
      "purpose": "quantitative-reliability",
      "variables": [
        {
          "id": "rater_1",
          "measurement": "continuous"
        },
        {
          "id": "rater_2",
          "measurement": "continuous"
        },
        {
          "id": "rater_3",
          "measurement": "continuous"
        },
        {
          "id": "rater_4",
          "measurement": "continuous"
        }
      ],
      "design": {
        "dependence": "independent-subjects",
        "completeMatrix": false
      },
      "estimand": {
        "kind": "reliability",
        "description": "ICC with missing ratings."
      },
      "studyContext": {
        "analysisPurpose": "quantitative-reliability",
        "iccReliability": {
          "ratingColumnIds": [
            "column:rater_1",
            "column:rater_2",
            "column:rater_3",
            "column:rater_4"
          ],
          "raterCount": 4,
          "subjectCount": 6,
          "selectedColumnsAvailable": true,
          "numericRatings": true,
          "completeData": false,
          "hasMissingRatings": true,
          "rowStructureConfirmed": true,
          "numericScoresConfirmed": true,
          "modelForm": "twoway-random-agreement",
          "unit": "single",
          "confLevel": 0.95
        }
      },
      "expectedIncluded": [],
      "forbidden": [
        "intraclass-correlation-reliability"
      ],
      "requiredQuestions": [
        "Which columns contain the quantitative ratings or measurements for the same subjects?",
        "Does each row represent one independent subject?",
        "Are the selected ratings quantitative numeric scores?",
        "Which ICC model matches how raters or measurement sources were selected?",
        "Will the value used in practice be one rating or the average?",
        "What confidence level should be used for the ICC interval?"
      ],
      "rationale": "The lowercase public icc API requires a complete numeric matrix; no imputation or silent subject deletion is allowed."
    },
    {
      "id": "icc-unsupported-fixed-absolute-agreement",
      "purpose": "quantitative-reliability",
      "variables": [
        {
          "id": "rater_1",
          "measurement": "continuous"
        },
        {
          "id": "rater_2",
          "measurement": "continuous"
        },
        {
          "id": "rater_3",
          "measurement": "continuous"
        },
        {
          "id": "rater_4",
          "measurement": "continuous"
        }
      ],
      "design": {
        "dependence": "independent-subjects",
        "completeMatrix": true,
        "modelForm": "unsupported"
      },
      "estimand": {
        "kind": "reliability",
        "description": "Absolute agreement for a fixed set of raters."
      },
      "studyContext": {
        "analysisPurpose": "quantitative-reliability",
        "iccReliability": {
          "ratingColumnIds": [
            "column:rater_1",
            "column:rater_2",
            "column:rater_3",
            "column:rater_4"
          ],
          "raterCount": 4,
          "subjectCount": 6,
          "selectedColumnsAvailable": true,
          "numericRatings": true,
          "completeData": true,
          "hasMissingRatings": false,
          "rowStructureConfirmed": true,
          "numericScoresConfirmed": true,
          "modelForm": "unsupported",
          "unit": "single",
          "confLevel": 0.95
        }
      },
      "expectedIncluded": [],
      "forbidden": [
        "intraclass-correlation-reliability"
      ],
      "requiredQuestions": [
        "Which columns contain the quantitative ratings or measurements for the same subjects?",
        "Does each row represent one independent subject?",
        "Are the selected ratings quantitative numeric scores?",
        "Which ICC model matches how raters or measurement sources were selected?",
        "Will the value used in practice be one rating or the average?",
        "What confidence level should be used for the ICC interval?"
      ],
      "rationale": "Fixed-rater absolute agreement is not one of the six Shrout–Fleiss forms exposed by this API route."
    },
    {
      "id": "icc-row-alignment-unconfirmed",
      "purpose": "quantitative-reliability",
      "variables": [
        {
          "id": "rater_1",
          "measurement": "continuous"
        },
        {
          "id": "rater_2",
          "measurement": "continuous"
        },
        {
          "id": "rater_3",
          "measurement": "continuous"
        },
        {
          "id": "rater_4",
          "measurement": "continuous"
        }
      ],
      "design": {
        "dependence": "repeated-or-misaligned"
      },
      "estimand": {
        "kind": "reliability",
        "description": "ICC with unconfirmed subject-row alignment."
      },
      "studyContext": {
        "analysisPurpose": "quantitative-reliability",
        "iccReliability": {
          "ratingColumnIds": [
            "column:rater_1",
            "column:rater_2",
            "column:rater_3",
            "column:rater_4"
          ],
          "raterCount": 4,
          "subjectCount": 6,
          "selectedColumnsAvailable": true,
          "numericRatings": true,
          "completeData": true,
          "hasMissingRatings": false,
          "rowStructureConfirmed": false,
          "numericScoresConfirmed": true,
          "modelForm": "twoway-random-agreement",
          "unit": "single",
          "confLevel": 0.95
        }
      },
      "expectedIncluded": [],
      "forbidden": [
        "intraclass-correlation-reliability"
      ],
      "requiredQuestions": [
        "Which columns contain the quantitative ratings or measurements for the same subjects?",
        "Does each row represent one independent subject?",
        "Are the selected ratings quantitative numeric scores?",
        "Which ICC model matches how raters or measurement sources were selected?",
        "Will the value used in practice be one rating or the average?",
        "What confidence level should be used for the ICC interval?"
      ],
      "rationale": "Each row must be an independent subject and all selected columns must align to that subject."
    },
    {
      "id": "icc-numeric-score-not-quantitative",
      "purpose": "quantitative-reliability",
      "variables": [
        {
          "id": "rater_1",
          "measurement": "continuous"
        },
        {
          "id": "rater_2",
          "measurement": "continuous"
        },
        {
          "id": "rater_3",
          "measurement": "continuous"
        },
        {
          "id": "rater_4",
          "measurement": "continuous"
        }
      ],
      "design": {
        "dependence": "independent-subjects",
        "completeMatrix": true
      },
      "estimand": {
        "kind": "reliability",
        "description": "ICC on nominal or nonquantitative numeric codes."
      },
      "studyContext": {
        "analysisPurpose": "quantitative-reliability",
        "iccReliability": {
          "ratingColumnIds": [
            "column:rater_1",
            "column:rater_2",
            "column:rater_3",
            "column:rater_4"
          ],
          "raterCount": 4,
          "subjectCount": 6,
          "selectedColumnsAvailable": true,
          "numericRatings": true,
          "completeData": true,
          "hasMissingRatings": false,
          "rowStructureConfirmed": true,
          "numericScoresConfirmed": false,
          "modelForm": "twoway-random-agreement",
          "unit": "single",
          "confLevel": 0.95
        }
      },
      "expectedIncluded": [],
      "forbidden": [
        "intraclass-correlation-reliability"
      ],
      "requiredQuestions": [
        "Which columns contain the quantitative ratings or measurements for the same subjects?",
        "Does each row represent one independent subject?",
        "Are the selected ratings quantitative numeric scores?",
        "Which ICC model matches how raters or measurement sources were selected?",
        "Will the value used in practice be one rating or the average?",
        "What confidence level should be used for the ICC interval?"
      ],
      "rationale": "Numeric storage does not make nominal category codes quantitative measurements."
    },
    {
      "id": "icc-fewer-than-two-raters",
      "purpose": "quantitative-reliability",
      "variables": [
        {
          "id": "rater_1",
          "measurement": "continuous"
        }
      ],
      "design": {
        "dependence": "independent-subjects",
        "completeMatrix": true
      },
      "estimand": {
        "kind": "reliability",
        "description": "ICC with fewer than two rating columns."
      },
      "studyContext": {
        "analysisPurpose": "quantitative-reliability",
        "iccReliability": {
          "ratingColumnIds": [
            "column:rater_1"
          ],
          "raterCount": 1,
          "subjectCount": 6,
          "selectedColumnsAvailable": true,
          "numericRatings": true,
          "completeData": true,
          "hasMissingRatings": false,
          "rowStructureConfirmed": true,
          "numericScoresConfirmed": true,
          "modelForm": "twoway-random-agreement",
          "unit": "single",
          "confLevel": 0.95
        }
      },
      "expectedIncluded": [],
      "forbidden": [
        "intraclass-correlation-reliability"
      ],
      "requiredQuestions": [
        "Which columns contain the quantitative ratings or measurements for the same subjects?",
        "Does each row represent one independent subject?",
        "Are the selected ratings quantitative numeric scores?",
        "Which ICC model matches how raters or measurement sources were selected?",
        "Will the value used in practice be one rating or the average?",
        "What confidence level should be used for the ICC interval?"
      ],
      "rationale": "The API requires at least two rating columns."
    },
    {
      "id": "icc-unit-unsure",
      "purpose": "quantitative-reliability",
      "variables": [
        {
          "id": "rater_1",
          "measurement": "continuous"
        },
        {
          "id": "rater_2",
          "measurement": "continuous"
        },
        {
          "id": "rater_3",
          "measurement": "continuous"
        },
        {
          "id": "rater_4",
          "measurement": "continuous"
        }
      ],
      "design": {
        "dependence": "independent-subjects",
        "completeMatrix": true
      },
      "estimand": {
        "kind": "reliability",
        "description": "ICC with unresolved single-versus-average unit."
      },
      "studyContext": {
        "analysisPurpose": "quantitative-reliability",
        "iccReliability": {
          "ratingColumnIds": [
            "column:rater_1",
            "column:rater_2",
            "column:rater_3",
            "column:rater_4"
          ],
          "raterCount": 4,
          "subjectCount": 6,
          "selectedColumnsAvailable": true,
          "numericRatings": true,
          "completeData": true,
          "hasMissingRatings": false,
          "rowStructureConfirmed": true,
          "numericScoresConfirmed": true,
          "modelForm": "twoway-random-agreement",
          "unit": "unsure",
          "confLevel": 0.95
        }
      },
      "expectedIncluded": [],
      "forbidden": [
        "intraclass-correlation-reliability"
      ],
      "requiredQuestions": [
        "Which columns contain the quantitative ratings or measurements for the same subjects?",
        "Does each row represent one independent subject?",
        "Are the selected ratings quantitative numeric scores?",
        "Which ICC model matches how raters or measurement sources were selected?",
        "Will the value used in practice be one rating or the average?",
        "What confidence level should be used for the ICC interval?"
      ],
      "rationale": "Single and average measurement define different ICC forms and cannot be guessed."
    },
    {
      "id": "icc-confidence-unsure",
      "purpose": "quantitative-reliability",
      "variables": [
        {
          "id": "rater_1",
          "measurement": "continuous"
        },
        {
          "id": "rater_2",
          "measurement": "continuous"
        },
        {
          "id": "rater_3",
          "measurement": "continuous"
        },
        {
          "id": "rater_4",
          "measurement": "continuous"
        }
      ],
      "design": {
        "dependence": "independent-subjects",
        "completeMatrix": true
      },
      "estimand": {
        "kind": "reliability",
        "description": "ICC with unresolved confidence level."
      },
      "studyContext": {
        "analysisPurpose": "quantitative-reliability",
        "iccReliability": {
          "ratingColumnIds": [
            "column:rater_1",
            "column:rater_2",
            "column:rater_3",
            "column:rater_4"
          ],
          "raterCount": 4,
          "subjectCount": 6,
          "selectedColumnsAvailable": true,
          "numericRatings": true,
          "completeData": true,
          "hasMissingRatings": false,
          "rowStructureConfirmed": true,
          "numericScoresConfirmed": true,
          "modelForm": "twoway-random-agreement",
          "unit": "single",
          "confLevel": "unsure"
        }
      },
      "expectedIncluded": [],
      "forbidden": [
        "intraclass-correlation-reliability"
      ],
      "requiredQuestions": [
        "Which columns contain the quantitative ratings or measurements for the same subjects?",
        "Does each row represent one independent subject?",
        "Are the selected ratings quantitative numeric scores?",
        "Which ICC model matches how raters or measurement sources were selected?",
        "Will the value used in practice be one rating or the average?",
        "What confidence level should be used for the ICC interval?"
      ],
      "rationale": "The confidence level changes the reported interval and must be explicit."
    },
    {
      "id": "bland-altman-repeated-varying-anova",
      "purpose": "method-comparison-agreement",
      "variables": {
        "first": {
          "measurement": "continuous"
        },
        "second": {
          "measurement": "continuous"
        },
        "subject": {
          "measurement": "identifier"
        }
      },
      "design": {
        "sameQuantity": true,
        "pairing": "repeated-pairs-per-subject",
        "trueValue": "varying",
        "estimator": "anova"
      },
      "expectedIncluded": [
        "bland-altman-repeated-measurements"
      ],
      "forbidden": [
        "bland-altman-method-agreement"
      ],
      "rationale": "Paired readings are repeated within subject, the true value changes by occasion, and ANOVA limits are prespecified.",
      "studyContext": {
        "analysisPurpose": "method-comparison-agreement",
        "methodComparison": {
          "firstColumnId": "column:method_a",
          "secondColumnId": "column:method_b",
          "sameQuantityConfirmed": true,
          "pairingDesign": "repeated-pairs-per-subject",
          "differenceDirection": "x-minus-y",
          "acceptableDifference": 0.5,
          "subjectIdColumnId": "column:subject_id",
          "trueValue": "varying",
          "repeatedMethod": "anova"
        }
      }
    },
    {
      "id": "bland-altman-repeated-varying-zou",
      "purpose": "method-comparison-agreement",
      "variables": {
        "first": {
          "measurement": "continuous"
        },
        "second": {
          "measurement": "continuous"
        },
        "subject": {
          "measurement": "identifier"
        }
      },
      "design": {
        "sameQuantity": true,
        "pairing": "repeated-pairs-per-subject",
        "trueValue": "varying",
        "estimator": "zou",
        "confidenceLevel": 0.95
      },
      "expectedIncluded": [
        "bland-altman-repeated-measurements"
      ],
      "forbidden": [
        "bland-altman-method-agreement"
      ],
      "rationale": "Paired repeated readings have a varying true value and Zou MOVER confidence intervals are prespecified.",
      "studyContext": {
        "analysisPurpose": "method-comparison-agreement",
        "methodComparison": {
          "firstColumnId": "column:method_a",
          "secondColumnId": "column:method_b",
          "sameQuantityConfirmed": true,
          "pairingDesign": "repeated-pairs-per-subject",
          "differenceDirection": "x-minus-y",
          "acceptableDifference": 0.5,
          "subjectIdColumnId": "column:subject_id",
          "trueValue": "varying",
          "repeatedMethod": "zou",
          "repeatedConfLevel": 0.95
        }
      }
    },
    {
      "id": "bland-altman-repeated-constant-unpaired",
      "purpose": "method-comparison-agreement",
      "variables": {
        "first": {
          "measurement": "continuous"
        },
        "second": {
          "measurement": "continuous"
        },
        "xSubject": {
          "measurement": "identifier"
        },
        "ySubject": {
          "measurement": "identifier"
        }
      },
      "design": {
        "sameQuantity": true,
        "pairing": "unpaired-replicates-per-subject",
        "trueValue": "constant",
        "confidenceLevel": 0.95
      },
      "expectedIncluded": [
        "bland-altman-repeated-measurements"
      ],
      "forbidden": [
        "bland-altman-method-agreement"
      ],
      "rationale": "Each subject has unpaired replicate sets from both methods; the stable true-value branch uses separate subject labels for x and y.",
      "studyContext": {
        "analysisPurpose": "method-comparison-agreement",
        "methodComparison": {
          "firstColumnId": "column:method_a",
          "secondColumnId": "column:method_b",
          "sameQuantityConfirmed": true,
          "pairingDesign": "unpaired-replicates-per-subject",
          "differenceDirection": "x-minus-y",
          "acceptableDifference": 0.5,
          "subjectIdColumnId": "column:x_subject",
          "trueValue": "constant",
          "ySubjectColumnId": "column:y_subject",
          "repeatedConfLevel": 0.95
        }
      }
    },
    {
      "id": "bland-altman-repeated-no-subject-id",
      "purpose": "method-comparison-agreement",
      "variables": {
        "first": {
          "measurement": "continuous"
        },
        "second": {
          "measurement": "continuous"
        }
      },
      "design": {
        "pairing": "repeated-pairs-per-subject",
        "subjectId": "unknown"
      },
      "expectedIncluded": [],
      "expectedAbstentions": [
        "method-comparison-abstain-repeated-without-subject-id"
      ],
      "rationale": "Repeated observations cannot be clustered without an explicit subject identifier.",
      "studyContext": {
        "analysisPurpose": "method-comparison-agreement",
        "methodComparison": {
          "firstColumnId": "column:method_a",
          "secondColumnId": "column:method_b",
          "sameQuantityConfirmed": true,
          "pairingDesign": "repeated-pairs-per-subject",
          "differenceDirection": "x-minus-y",
          "acceptableDifference": 0.5,
          "subjectIdColumnId": "unsure",
          "trueValue": "varying",
          "repeatedMethod": "anova"
        }
      }
    },
    {
      "id": "bland-altman-repeated-true-value-unknown",
      "purpose": "method-comparison-agreement",
      "variables": {
        "first": {
          "measurement": "continuous"
        },
        "second": {
          "measurement": "continuous"
        },
        "subject": {
          "measurement": "identifier"
        }
      },
      "design": {
        "pairing": "repeated-pairs-per-subject",
        "trueValue": "unknown"
      },
      "expectedIncluded": [],
      "expectedAbstentions": [
        "method-comparison-abstain-repeated-true-value-unknown"
      ],
      "rationale": "The API requires an explicit varying-versus-constant true-value structure.",
      "studyContext": {
        "analysisPurpose": "method-comparison-agreement",
        "methodComparison": {
          "firstColumnId": "column:method_a",
          "secondColumnId": "column:method_b",
          "sameQuantityConfirmed": true,
          "pairingDesign": "repeated-pairs-per-subject",
          "differenceDirection": "x-minus-y",
          "acceptableDifference": 0.5,
          "subjectIdColumnId": "column:subject_id",
          "trueValue": "unsure"
        }
      }
    },
    {
      "id": "bland-altman-repeated-y-subject-unknown",
      "purpose": "method-comparison-agreement",
      "variables": {
        "first": {
          "measurement": "continuous"
        },
        "second": {
          "measurement": "continuous"
        },
        "subject": {
          "measurement": "identifier"
        }
      },
      "design": {
        "pairing": "unpaired-replicates-per-subject",
        "trueValue": "constant",
        "ySubject": "unknown"
      },
      "expectedIncluded": [],
      "expectedAbstentions": [
        "method-comparison-abstain-repeated-y-subject-unknown"
      ],
      "rationale": "The constant true-value branch needs an explicit subject identifier for the second method's replicate set.",
      "studyContext": {
        "analysisPurpose": "method-comparison-agreement",
        "methodComparison": {
          "firstColumnId": "column:method_a",
          "secondColumnId": "column:method_b",
          "sameQuantityConfirmed": true,
          "pairingDesign": "unpaired-replicates-per-subject",
          "differenceDirection": "x-minus-y",
          "acceptableDifference": 0.5,
          "subjectIdColumnId": "column:x_subject",
          "trueValue": "constant",
          "ySubjectColumnId": "unsure",
          "repeatedConfLevel": 0.95
        }
      }
    },
    {
      "id": "bland-altman-repeated-method-unknown",
      "purpose": "method-comparison-agreement",
      "variables": {
        "first": {
          "measurement": "continuous"
        },
        "second": {
          "measurement": "continuous"
        },
        "subject": {
          "measurement": "identifier"
        }
      },
      "design": {
        "pairing": "repeated-pairs-per-subject",
        "trueValue": "varying",
        "estimator": "unknown"
      },
      "expectedIncluded": [],
      "expectedAbstentions": [
        "method-comparison-abstain-repeated-method-unknown"
      ],
      "rationale": "The varying true-value branch requires an explicit ANOVA or Zou estimator.",
      "studyContext": {
        "analysisPurpose": "method-comparison-agreement",
        "methodComparison": {
          "firstColumnId": "column:method_a",
          "secondColumnId": "column:method_b",
          "sameQuantityConfirmed": true,
          "pairingDesign": "repeated-pairs-per-subject",
          "differenceDirection": "x-minus-y",
          "acceptableDifference": 0.5,
          "subjectIdColumnId": "column:subject_id",
          "trueValue": "varying",
          "repeatedMethod": "unsure"
        }
      }
    },
    {
      "id": "bland-altman-repeated-confidence-unknown",
      "purpose": "method-comparison-agreement",
      "variables": {
        "first": {
          "measurement": "continuous"
        },
        "second": {
          "measurement": "continuous"
        },
        "subject": {
          "measurement": "identifier"
        }
      },
      "design": {
        "pairing": "unpaired-replicates-per-subject",
        "trueValue": "constant",
        "confidenceLevel": "unknown"
      },
      "expectedIncluded": [],
      "expectedAbstentions": [
        "method-comparison-abstain-repeated-confidence-unknown"
      ],
      "rationale": "The constant true-value branch always returns limit confidence intervals and therefore requires a confidence level.",
      "studyContext": {
        "analysisPurpose": "method-comparison-agreement",
        "methodComparison": {
          "firstColumnId": "column:method_a",
          "secondColumnId": "column:method_b",
          "sameQuantityConfirmed": true,
          "pairingDesign": "unpaired-replicates-per-subject",
          "differenceDirection": "x-minus-y",
          "acceptableDifference": 0.5,
          "subjectIdColumnId": "column:subject_id",
          "trueValue": "constant",
          "ySubjectColumnId": "same-as-x",
          "repeatedConfLevel": "unsure"
        }
      }
    },
    {
      "id": "bland-altman-repeated-design-mismatch",
      "purpose": "method-comparison-agreement",
      "variables": {
        "first": {
          "measurement": "continuous"
        },
        "second": {
          "measurement": "continuous"
        },
        "subject": {
          "measurement": "identifier"
        }
      },
      "design": {
        "pairing": "repeated-pairs-per-subject",
        "trueValue": "constant"
      },
      "expectedIncluded": [],
      "expectedAbstentions": [
        "method-comparison-abstain-repeated-design-mismatch"
      ],
      "rationale": "Paired occasions correspond to the varying true-value branch; the constant branch represents unpaired replicate sets.",
      "studyContext": {
        "analysisPurpose": "method-comparison-agreement",
        "methodComparison": {
          "firstColumnId": "column:method_a",
          "secondColumnId": "column:method_b",
          "sameQuantityConfirmed": true,
          "pairingDesign": "repeated-pairs-per-subject",
          "differenceDirection": "x-minus-y",
          "acceptableDifference": 0.5,
          "subjectIdColumnId": "column:subject_id",
          "trueValue": "constant",
          "ySubjectColumnId": "same-as-x",
          "repeatedConfLevel": 0.95
        }
      }
    }
  ]
}

test("binary diagnostic accuracy is recommended only after all design and role questions are confirmed", () => {
  const result = recommend("binary-index-test-reference-standard-fixed-cutoff");
  assert.equal(result.recommendations[0]?.methodId, "binary-diagnostic-accuracy");
  assert.equal(result.recommendations[0]?.runnable, false);
  assert.equal(result.abstentions.length, 0);
});

test("case-control diagnostic accuracy warns when target prevalence is unavailable", () => {
  const result = recommend("binary-diagnostic-case-control-no-target-prevalence");
  assert.equal(result.recommendations.some(item => item.methodId === "binary-diagnostic-accuracy"), true);
  assert.equal(result.warnings.some(item => item.id === "diagnostic-accuracy-warn-case-control-prevalence"), true);
});

for (const [scenarioId, ruleId] of [
  ["binary-diagnostic-repeated-subjects", "diagnostic-accuracy-abstain-dependent-subjects"],
  ["binary-diagnostic-partial-verification", "diagnostic-accuracy-abstain-reference-verification"],
  ["binary-diagnostic-unknown-sampling", "diagnostic-accuracy-abstain-sampling-unknown"],
  ["binary-diagnostic-missing-unprespecified", "diagnostic-accuracy-abstain-missing-handling"],
  ["binary-diagnostic-reference-standard-unknown", "diagnostic-accuracy-abstain-reference-description"],
  ["binary-diagnostic-positive-level-unknown", "diagnostic-accuracy-abstain-positive-level"]
]) {
  test("binary diagnostic accuracy abstains for " + scenarioId, () => {
    const result = recommend(scenarioId);
    assert.equal(result.recommendations.some(item => item.methodId === "binary-diagnostic-accuracy"), false);
    assert.equal(result.abstentions.some(item => item.id === ruleId), true);
  });
}
