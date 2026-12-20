# Translation terminology guide (French and Brazilian Portuguese)

Use these preferred equivalents consistently in locale prose. Keep stable concept IDs, rStats.js export names, option names, formulas, code identifiers and statistical symbols unchanged. Where a standard technical term is commonly used in English in the target community (for example, GLM, AUC, odds ratio, or bootstrap), retain the abbreviation or established term and explain it on first use when helpful.

| English | French (fr) | Brazilian Portuguese (pt-BR) |
|---|---|---|
| outcome | résultat | desfecho |
| predictor | prédicteur | preditor |
| observational unit | unité d'observation | unidade observacional |
| population mean | moyenne de la population | média populacional |
| sample mean | moyenne de l'échantillon | média amostral |
| independent groups | groupes indépendants | grupos independentes |
| paired | apparié | pareado |
| confidence interval | intervalle de confiance | intervalo de confiança |
| null hypothesis | hypothèse nulle | hipótese nula |
| alternative hypothesis | hypothèse alternative | hipótese alternativa |
| odds ratio | odds ratio (rapport de cotes) | odds ratio (razão de chances) |
| risk ratio | risque relatif | risco relativo |
| risk difference | différence de risque | diferença de riscos |
| rate ratio | rapport de taux | razão de taxas |
| censoring | censure | censura |
| competing risks | risques concurrents | riscos concorrentes |
| survival probability | probabilité de survie | probabilidade de sobrevivência |
| cumulative incidence | incidence cumulée | incidência acumulada |
| cumulative hazard | risque cumulé | risco acumulado |
| restricted mean survival time | temps moyen de survie restreint | tempo médio de sobrevivência restrito |
| state-space model | modèle espace-état | modelo de espaço de estados |
| power | puissance | poder |
| sample size | taille d'échantillon | tamanho amostral |
| significance level | niveau de signification | nível de significância |
| effect size | taille d'effet | tamanho de efeito |
| standard deviation | écart-type | desvio-padrão |
| variance | variance | variância |
| outlier | valeur aberrante | valor atípico |
| correlation | corrélation | correlação |
| partial correlation | corrélation partielle | correlação parcial |
| rank correlation | corrélation de rang | correlação por postos |
| runs test | test des runs / test des séquences | teste de sequências (runs) |
| heterogeneity | hétérogénéité | heterogeneidade |
| prediction interval | intervalle de prédiction | intervalo de predição |
| sensitivity | sensibilité | sensibilidade |
| specificity | spécificité | especificidade |
| prevalence | prévalence | prevalência |
| regression coefficient | coefficient de régression | coeficiente de regressão |
| fixed effect | effet fixe | efeito fixo |
| random effect | effet aléatoire | efeito aleatório |
| random intercept | intercept aléatoire | intercepto aleatório |
| link function | fonction de lien | função de ligação |
| overdispersion | surdispersion | sobredispersão |
| standardized mean difference | différence moyenne standardisée | diferença média padronizada |
| estimated marginal mean | moyenne marginale estimée | média marginal estimada |
| multiple comparisons | comparaisons multiples | comparações múltiplas |
| false discovery rate | taux de fausses découvertes | taxa de falsas descobertas |
| propensity score | score de propension | escore de propensão |
| competing event | événement concurrent | evento concorrente |
| random-effects model | modèle à effets aléatoires | modelo de efeitos aleatórios |
| fixed-effect model | modèle à effet fixe | modelo de efeito fixo |
| pooled estimate | estimation combinée | estimativa combinada |
| prediction | prévision (série temporelle) / prédiction (modèle) | previsão (série temporal) / predição (modelo) |

## Style and consistency

- French: use standard statistical French (for example, *écart-type*, *valeur p*, *intervalle de confiance*, *hypothèse nulle*). Keep mathematical symbols and code tokens intact.
- Brazilian Portuguese: use Brazilian academic usage (for example, *desfecho*, *desvio-padrão*, *valor p*, *intervalo de confiança*, *hipótese nula*). Prefer *por postos* for rank-based methods; avoid translating API identifiers.
- Preserve distinctions between probability, odds, risk and rate; between censoring and truncation; between marginal and conditional effects; and between common/fixed and random effects.
- Use the same term for the same estimand across all concepts. Do not force literal translations where the established technical term is clearer; document any deliberate exception here.
- This glossary is a preferred vocabulary, not a substitute for checking each method's assumptions, estimand and implementation-specific behavior.
