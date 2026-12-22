// Choosing the test of a Table 1 row (components/TestChoices.vue, TestPicker.vue): the words in eight languages.
// Merged into tableOneMessages (i18n/table-one.js). `against`: why a test is advised against, shown when it is chosen.

const words = {
  en: {
    ui: { tableOneChangeTest: '{name}: change the test', tableOneRecommended: 'Recommended', tableOneDiscouraged: 'Not recommended', tableOneTestClose: 'Close' },
    names: { 'student-t': "Student's t-test", anova: 'One-way ANOVA (equal variances)' },
    against: {
      'student-t': 'Not recommended: it assumes that both groups have the same variance. When they do not, the p-value is wrong, more so with groups of unequal size. Welch’s t-test loses almost nothing even when the variances are equal.',
      anova: 'Not recommended: it assumes that all groups have the same variance. When they do not, the p-value is wrong, more so with groups of unequal size. Welch’s ANOVA does not need this assumption.',
      'mann-whitney': 'Not recommended: when the shapes or spreads of the two groups differ, its p-value cannot be relied on. The Brunner–Munzel test can be used in that case too.',
      'chisq-yates': 'Not recommended: the correction is too strong, so real differences are easily missed. The ‘N − 1’ chi-squared test is recommended for 2 × 2 tables.',
      chisq: 'Not recommended for this table: some expected counts are small, so the approximation is doubtful. Fisher’s exact test does not depend on it.',
      mismatch: 'This test does not suit the present number or order of the groups or levels. Choose another one.',
    },
  },
  ja: {
    ui: { tableOneChangeTest: '{name}: 検定を変える', tableOneRecommended: 'お勧め', tableOneDiscouraged: '勧めない方法', tableOneTestClose: '閉じる' },
    names: { 'student-t': 'Student の t 検定', anova: '一元配置分散分析 (等分散を仮定)' },
    against: {
      'student-t': '勧めない理由: 2 群のばらつきが等しいことを前提にしています。違うと p 値が狂い、群の人数が違うとさらに大きく狂います。Welch の t 検定は、ばらつきが等しいときでもほとんど損をしません。',
      anova: '勧めない理由: すべての群のばらつきが等しいことを前提にしています。違うと p 値が狂い、群の人数が違うとさらに大きく狂います。Welch の分散分析にはこの前提が要りません。',
      'mann-whitney': '勧めない理由: 2 群の分布の形やばらつきが違うと、p 値が当てになりません。Brunner–Munzel 検定は、違っていても使えます。',
      'chisq-yates': '勧めない理由: 補正が強すぎて、本当にある差を見落としやすくなります。2 × 2 の表には N−1 χ² 検定を勧めます。',
      chisq: 'この表では勧めない理由: 期待度数の小さいマスがあり、近似が当てになりません。Fisher の正確検定は近似に頼りません。',
      mismatch: 'この検定は、今の群や水準の数・順序に合いません。別の検定を選んでください。',
    },
  },
  zh: {
    ui: { tableOneChangeTest: '{name}: 更改检验', tableOneRecommended: '推荐', tableOneDiscouraged: '不推荐的方法', tableOneTestClose: '关闭' },
    names: { 'student-t': 'Student t 检验', anova: '单因素方差分析 (假定方差相等)' },
    against: {
      'student-t': '不推荐的理由: 它假定两组方差相等。若不相等，p 值会失准，各组人数不同时更严重。即使方差相等，Welch t 检验也几乎没有损失。',
      anova: '不推荐的理由: 它假定各组方差相等。若不相等，p 值会失准，各组人数不同时更严重。Welch 方差分析不需要这个假定。',
      'mann-whitney': '不推荐的理由: 两组分布的形状或离散程度不同时，p 值不可靠。Brunner–Munzel 检验在这种情况下也能使用。',
      'chisq-yates': '不推荐的理由: 校正过强，容易漏掉真实的差异。2 × 2 表推荐使用 N−1 卡方检验。',
      chisq: '此表不推荐的理由: 部分期望频数较小，近似不可靠。Fisher 精确检验不依赖近似。',
      mismatch: '此检验不适合当前的组或水平的数量或顺序。请选择其他检验。',
    },
  },
  ko: {
    ui: { tableOneChangeTest: '{name}: 검정 바꾸기', tableOneRecommended: '권장', tableOneDiscouraged: '권장하지 않는 방법', tableOneTestClose: '닫기' },
    names: { 'student-t': 'Student t 검정', anova: '일원분산분석 (등분산 가정)' },
    against: {
      'student-t': '권장하지 않는 이유: 두 집단의 분산이 같다고 가정합니다. 다르면 p 값이 틀어지고, 집단의 크기가 다르면 더 심해집니다. Welch t 검정은 분산이 같을 때에도 거의 손해가 없습니다.',
      anova: '권장하지 않는 이유: 모든 집단의 분산이 같다고 가정합니다. 다르면 p 값이 틀어지고, 집단의 크기가 다르면 더 심해집니다. Welch 분산분석에는 이 가정이 필요 없습니다.',
      'mann-whitney': '권장하지 않는 이유: 두 집단의 분포 모양이나 퍼짐이 다르면 p 값을 믿을 수 없습니다. Brunner–Munzel 검정은 그런 경우에도 쓸 수 있습니다.',
      'chisq-yates': '권장하지 않는 이유: 보정이 지나쳐 실제 차이를 놓치기 쉽습니다. 2 × 2 표에는 N−1 카이제곱 검정을 권장합니다.',
      chisq: '이 표에서 권장하지 않는 이유: 기대 도수가 작은 칸이 있어 근사를 믿기 어렵습니다. Fisher 정확 검정은 근사에 의존하지 않습니다.',
      mismatch: '이 검정은 현재 집단이나 수준의 수 또는 순서에 맞지 않습니다. 다른 검정을 선택하세요.',
    },
  },
  es: {
    ui: { tableOneChangeTest: '{name}: cambiar la prueba', tableOneRecommended: 'Recomendada', tableOneDiscouraged: 'No recomendadas', tableOneTestClose: 'Cerrar' },
    names: { 'student-t': 'Prueba t de Student', anova: 'ANOVA de un factor (varianzas iguales)' },
    against: {
      'student-t': 'No se recomienda: supone que los dos grupos tienen la misma varianza. Si no es así, el valor p es erróneo, más aún con grupos de distinto tamaño. La prueba t de Welch no pierde casi nada aunque las varianzas sean iguales.',
      anova: 'No se recomienda: supone que todos los grupos tienen la misma varianza. Si no es así, el valor p es erróneo, más aún con grupos de distinto tamaño. El ANOVA de Welch no necesita este supuesto.',
      'mann-whitney': 'No se recomienda: si la forma o la dispersión de los dos grupos difiere, el valor p no es fiable. La prueba de Brunner–Munzel también sirve en ese caso.',
      'chisq-yates': 'No se recomienda: la corrección es excesiva y es fácil pasar por alto diferencias reales. Para tablas 2 × 2 se recomienda la prueba chi cuadrado «N − 1».',
      chisq: 'No se recomienda para esta tabla: hay frecuencias esperadas pequeñas y la aproximación es dudosa. La prueba exacta de Fisher no depende de ella.',
      mismatch: 'Esta prueba no se ajusta al número o al orden actual de los grupos o niveles. Elija otra.',
    },
  },
  de: {
    ui: { tableOneChangeTest: '{name}: Test ändern', tableOneRecommended: 'Empfohlen', tableOneDiscouraged: 'Nicht empfohlen', tableOneTestClose: 'Schließen' },
    names: { 'student-t': 'Student-t-Test', anova: 'Einfaktorielle ANOVA (gleiche Varianzen)' },
    against: {
      'student-t': 'Nicht empfohlen: Er setzt gleiche Varianzen in beiden Gruppen voraus. Sind sie ungleich, ist der p-Wert falsch, umso mehr bei ungleich großen Gruppen. Der Welch-t-Test verliert auch bei gleichen Varianzen fast nichts.',
      anova: 'Nicht empfohlen: Sie setzt gleiche Varianzen in allen Gruppen voraus. Sind sie ungleich, ist der p-Wert falsch, umso mehr bei ungleich großen Gruppen. Die Welch-ANOVA braucht diese Annahme nicht.',
      'mann-whitney': 'Nicht empfohlen: Unterscheiden sich Form oder Streuung der beiden Gruppen, ist der p-Wert nicht verlässlich. Der Brunner-Munzel-Test ist auch dann verwendbar.',
      'chisq-yates': 'Nicht empfohlen: Die Korrektur ist zu stark, sodass echte Unterschiede leicht übersehen werden. Für 2 × 2-Tafeln wird der „N − 1“-Chi-Quadrat-Test empfohlen.',
      chisq: 'Für diese Tafel nicht empfohlen: Einige erwartete Häufigkeiten sind klein, die Näherung ist zweifelhaft. Der exakte Test nach Fisher kommt ohne sie aus.',
      mismatch: 'Dieser Test passt nicht zur jetzigen Anzahl oder Ordnung der Gruppen oder Stufen. Wählen Sie einen anderen.',
    },
  },
  fr: {
    ui: { tableOneChangeTest: '{name} : changer de test', tableOneRecommended: 'Recommandé', tableOneDiscouraged: 'Non recommandés', tableOneTestClose: 'Fermer' },
    names: { 'student-t': 'Test t de Student', anova: 'ANOVA à un facteur (variances égales)' },
    against: {
      'student-t': 'Non recommandé : il suppose la même variance dans les deux groupes. Sinon, la valeur p est fausse, d’autant plus si les effectifs diffèrent. Le test t de Welch ne perd presque rien, même à variances égales.',
      anova: 'Non recommandé : elle suppose la même variance dans tous les groupes. Sinon, la valeur p est fausse, d’autant plus si les effectifs diffèrent. L’ANOVA de Welch n’a pas besoin de cette hypothèse.',
      'mann-whitney': 'Non recommandé : si la forme ou la dispersion des deux groupes diffère, la valeur p n’est pas fiable. Le test de Brunner–Munzel convient aussi dans ce cas.',
      'chisq-yates': 'Non recommandé : la correction est trop forte et de vraies différences passent facilement inaperçues. Pour un tableau 2 × 2, le test du khi-deux « N − 1 » est recommandé.',
      chisq: 'Non recommandé pour ce tableau : certains effectifs attendus sont petits et l’approximation est douteuse. Le test exact de Fisher n’en dépend pas.',
      mismatch: 'Ce test ne convient pas au nombre ou à l’ordre actuel des groupes ou des modalités. Choisissez-en un autre.',
    },
  },
  'pt-BR': {
    ui: { tableOneChangeTest: '{name}: mudar o teste', tableOneRecommended: 'Recomendado', tableOneDiscouraged: 'Não recomendados', tableOneTestClose: 'Fechar' },
    names: { 'student-t': 'Teste t de Student', anova: 'ANOVA de um fator (variâncias iguais)' },
    against: {
      'student-t': 'Não recomendado: supõe que os dois grupos têm a mesma variância. Se não tiverem, o valor p fica errado, ainda mais com grupos de tamanhos diferentes. O teste t de Welch quase não perde nada mesmo com variâncias iguais.',
      anova: 'Não recomendado: supõe que todos os grupos têm a mesma variância. Se não tiverem, o valor p fica errado, ainda mais com grupos de tamanhos diferentes. A ANOVA de Welch não precisa dessa suposição.',
      'mann-whitney': 'Não recomendado: se a forma ou a dispersão dos dois grupos for diferente, o valor p não é confiável. O teste de Brunner–Munzel também serve nesse caso.',
      'chisq-yates': 'Não recomendado: a correção é forte demais, e diferenças reais passam despercebidas com facilidade. Para tabelas 2 × 2, recomenda-se o teste qui-quadrado “N − 1”.',
      chisq: 'Não recomendado para esta tabela: há contagens esperadas pequenas e a aproximação é duvidosa. O teste exato de Fisher não depende dela.',
      mismatch: 'Este teste não se ajusta ao número ou à ordem atual dos grupos ou níveis. Escolha outro.',
    },
  },
};

const prefixed = (prefix, entries) => Object.fromEntries(Object.entries(entries).map(([key, text]) => [prefix + key, text]));
export const tableOneTestWords = Object.fromEntries(Object.entries(words).map(([code, { ui, names, against }]) => [code, {
  ...ui, ...prefixed('tableOneTest.', names), ...prefixed('tableOneAgainst.', against),
}]));
