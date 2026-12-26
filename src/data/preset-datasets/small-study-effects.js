// Synthetic studies of which the small ones without an effect are mostly missing (funnel plots).
export default {
  id: 'small-study-effects',
  name: {
    en: '24 studies of a pain exercise (synthetic)',
    ja: '痛みに対する運動の研究 24 件 (合成データ)',
    zh: '关于止痛运动的 24 项研究 (合成数据)',
    ko: '통증 운동 연구 24건 (합성 데이터)',
    es: '24 estudios de un ejercicio contra el dolor (datos sintéticos)',
    de: '24 Studien zu einer Schmerzübung (synthetische Daten)',
    fr: '24 études d’un exercice contre la douleur (données synthétiques)',
    'pt-BR': '24 estudos de um exercício contra a dor (dados sintéticos)',
  },
  description: {
    en: '24 invented studies of an exercise against pain: the effect of each (standardised difference; above 0 = less pain) and its standard error. Small studies without an effect were mostly left out.',
    ja: '痛みを和らげる運動についての、架空の研究 24 件。それぞれの効果の大きさ (標準化した差。0 より大きいと痛みが軽い) と標準誤差。効果が出なかった小さな研究は、ほとんど入っていない。',
    zh: '24 项虚构的止痛运动研究: 每项的效应 (标准化差值；大于 0 表示疼痛更轻) 及其标准误。没有效果的小型研究大多未收录。',
    ko: '통증을 줄이는 운동에 관한 가상의 연구 24건: 각 연구의 효과(표준화 차이, 0보다 크면 통증 감소)와 표준오차. 효과가 없었던 작은 연구는 대부분 빠져 있습니다.',
    es: '24 estudios ficticios de un ejercicio contra el dolor: el efecto de cada uno (diferencia estandarizada; mayor que 0 = menos dolor) y su error estándar. Casi todos los estudios pequeños sin efecto quedaron fuera.',
    de: '24 fiktive Studien zu einer Übung gegen Schmerzen: jeweils der Effekt (standardisierte Differenz; über 0 = weniger Schmerzen) und sein Standardfehler. Kleine Studien ohne Effekt wurden meist weggelassen.',
    fr: '24 études fictives d’un exercice contre la douleur : l’effet de chacune (différence standardisée ; au-dessus de 0 = moins de douleur) et son erreur standard. Les petites études sans effet ont été pour la plupart omises.',
    'pt-BR': '24 estudos fictícios de um exercício contra a dor: o efeito de cada um (diferença padronizada; acima de 0 = menos dor) e o erro padrão. Estudos pequenos sem efeito foram, na maioria, deixados de fora.',
  },
  license: 'CC0-1.0 (synthetic, made for rStats Studio)',
  made: 'mulberry32 (seed 20261212): a mean effect of 0.18 (SD 0.08 between studies); of the studies with a standard error above 0.16 and an effect below 1.3 standard errors, 92% were removed.',
  checked: '24 complete rows. No real studies are represented.',
  variables: [
    { name: 'study', type: 'text', role: 'nominal' },
    { name: 'effect', type: 'number', role: 'continuous' },
    { name: 'se', type: 'number', role: 'continuous' },
  ],
  rows: [
    ['Study 01', 0.07, 0.149], ['Study 02', 0.21, 0.145], ['Study 03', 0.15, 0.092], ['Study 04', 0.44, 0.272], ['Study 05', -0.17, 0.267],
    ['Study 06', 0.52, 0.285], ['Study 07', 0.57, 0.347], ['Study 08', 0.4, 0.33], ['Study 09', 0.23, 0.158], ['Study 10', 0.63, 0.28],
    ['Study 11', 0.57, 0.313], ['Study 12', 0.25, 0.148], ['Study 13', 0.36, 0.216], ['Study 14', 1, 0.314], ['Study 15', -0.01, 0.106],
    ['Study 16', 0.42, 0.235], ['Study 17', 0.91, 0.33], ['Study 18', 0.42, 0.161], ['Study 19', 0.58, 0.367], ['Study 20', 0.53, 0.185],
    ['Study 21', 0.03, 0.146], ['Study 22', 0.56, 0.422], ['Study 23', 0.25, 0.112], ['Study 24', 0.43, 0.308],
  ],
};
