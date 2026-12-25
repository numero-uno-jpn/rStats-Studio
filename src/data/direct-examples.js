// "Load example" of the direct input (docs/UI_SPECIFICATION.ja.md §37): typed tables with the settings of their test, by the
// kind of table. All numbers are made up. Each text is a list in the order of LOCALES.
import { emptyTable, putCells, putName } from '../services/count-table.js';

const LOCALES = ['en', 'ja', 'zh', 'ko', 'es', 'de', 'fr', 'pt-BR'];

// Names that more than one example uses.
const NEW_DRUG = ['New drug', '新薬', '新药', '신약', 'Fármaco nuevo', 'Neues Medikament', 'Nouveau médicament', 'Novo medicamento'];
const PLACEBO = ['Placebo', 'プラセボ', '安慰剂', '위약', 'Placebo', 'Placebo', 'Placebo', 'Placebo'];
const NONE = ['None', 'なし', '无', '없음', 'Ninguno', 'Keine', 'Aucune', 'Nenhuma'];
const MILD = ['Mild', '軽い', '轻度', '가벼움', 'Leve', 'Leicht', 'Légère', 'Leve'];
const SEVERE = ['Severe', '重い', '重度', '심함', 'Grave', 'Schwer', 'Sévère', 'Grave'];
const YES = ['Yes', 'あり', '有', '있음', 'Sí', 'Ja', 'Oui', 'Sim'];
const NO = ['No', 'なし', '无', '없음', 'No', 'Nein', 'Non', 'Não'];

/** { id, kind, cells, rows and columns: names (square tables: `columns` for both), settings, title, description } */
export const DIRECT_EXAMPLES = [
  {
    id: 'cross-treatment', kind: 'cross', cells: [[24, 16], [13, 27]], rows: [NEW_DRUG, PLACEBO], settings: { contingencyTest: 'auto' },
    columns: [['Improved', '改善した', '改善', '호전됨', 'Mejoró', 'Gebessert', 'Amélioré', 'Melhorou'], ['Not improved', '改善しない', '未改善', '호전되지 않음', 'No mejoró', 'Nicht gebessert', 'Non amélioré', 'Não melhorou']],
    title: ['Does the share of improved patients differ between two treatments?', '2 つの治療で、改善した人の割合は違うか', '两种治疗的改善比例是否不同？', '두 치료에서 호전된 사람의 비율이 다른가', '¿Difiere la proporción de pacientes que mejoran entre dos tratamientos?', 'Unterscheidet sich der Anteil der Gebesserten zwischen zwei Behandlungen?', 'La proportion de patients améliorés diffère-t-elle entre deux traitements ?', 'A proporção de pacientes que melhoram difere entre dois tratamentos?'],
    description: ['Made-up counts of 80 patients, 40 in each group (2 × 2).', '架空の患者 80 人、各群 40 人の件数 (2 × 2)。', '虚构的 80 名患者，每组 40 人的计数（2 × 2）。', '가상의 환자 80명, 각 군 40명의 개수(2 × 2).', 'Recuentos ficticios de 80 pacientes, 40 por grupo (2 × 2).', 'Erfundene Anzahlen von 80 Patienten, 40 je Gruppe (2 × 2).', 'Effectifs fictifs de 80 patients, 40 par groupe (2 × 2).', 'Contagens fictícias de 80 pacientes, 40 por grupo (2 × 2).'],
  },
  {
    id: 'cross-opinion', kind: 'cross', cells: [[32, 15, 9], [21, 20, 14], [14, 18, 25]], settings: { contingencyTest: 'auto' },
    rows: [['North', '北部', '北部', '북부', 'Norte', 'Norden', 'Nord', 'Norte'], ['Centre', '中部', '中部', '중부', 'Centro', 'Mitte', 'Centre', 'Centro'], ['South', '南部', '南部', '남부', 'Sur', 'Süden', 'Sud', 'Sul']],
    columns: [['Agree', '賛成', '赞成', '찬성', 'De acuerdo', 'Dafür', 'Pour', 'A favor'], ['Neutral', 'どちらでもない', '中立', '중립', 'Neutral', 'Neutral', 'Neutre', 'Neutro'], ['Disagree', '反対', '反对', '반대', 'En desacuerdo', 'Dagegen', 'Contre', 'Contra']],
    title: ['Do the answers to a survey differ between three regions?', '3 つの地域で、アンケートの回答は違うか', '三个地区的调查回答是否不同？', '세 지역에서 설문 응답이 다른가', '¿Difieren las respuestas de una encuesta entre tres regiones?', 'Unterscheiden sich die Antworten einer Umfrage zwischen drei Regionen?', 'Les réponses à une enquête diffèrent-elles entre trois régions ?', 'As respostas a uma pesquisa diferem entre três regiões?'],
    description: ['Made-up answers of 168 people (3 × 3).', '架空の 168 人の回答 (3 × 3)。', '虚构的 168 人的回答（3 × 3）。', '가상의 168명의 응답(3 × 3).', 'Respuestas ficticias de 168 personas (3 × 3).', 'Erfundene Antworten von 168 Personen (3 × 3).', 'Réponses fictives de 168 personnes (3 × 3).', 'Respostas fictícias de 168 pessoas (3 × 3).'],
  },
  {
    id: 'paired-yesno', kind: 'paired', cells: [[18, 22], [7, 33]], columns: [YES, NO], settings: { contingencyTest: 'mcnemar' },
    title: ['Do fewer people have pain after the treatment than before?', '治療の前と後で、痛みのある人の割合は変わったか', '治疗前后有疼痛的人的比例是否改变？', '치료 전후로 통증이 있는 사람의 비율이 바뀌었는가', '¿Cambió la proporción de personas con dolor tras el tratamiento?', 'Hat sich der Anteil der Personen mit Schmerzen nach der Behandlung verändert?', 'La proportion de personnes ayant mal a-t-elle changé après le traitement ?', 'A proporção de pessoas com dor mudou após o tratamento?'],
    description: ['The same 80 made-up people before (rows) and after (columns).', '架空の同じ 80 人の、前 (行) と後 (列) の回答。', '虚构的同一批 80 人治疗前（行）与治疗后（列）的回答。', '가상의 같은 80명의 전(행)과 후(열) 응답.', 'Las mismas 80 personas ficticias antes (filas) y después (columnas).', 'Dieselben 80 erfundenen Personen vorher (Zeilen) und nachher (Spalten).', 'Les mêmes 80 personnes fictives avant (lignes) et après (colonnes).', 'As mesmas 80 pessoas fictícias antes (linhas) e depois (colunas).'],
  },
  {
    id: 'paired-severity', kind: 'paired', cells: [[20, 6, 2], [18, 24, 5], [6, 14, 15]], columns: [NONE, MILD, SEVERE], settings: { contingencyTest: 'stuart-maxwell' },
    title: ['Did the severity of the symptoms change (three grades)?', '症状の重さ (3 段階) は、前と後で変わったか', '症状的严重程度（三级）前后是否改变？', '증상의 정도(3단계)가 전후로 바뀌었는가', '¿Cambió la gravedad de los síntomas (tres grados)?', 'Hat sich der Schweregrad der Symptome (drei Stufen) verändert?', 'La sévérité des symptômes (trois degrés) a-t-elle changé ?', 'A gravidade dos sintomas (três graus) mudou?'],
    description: ['The same 110 made-up people before (rows) and after (columns).', '架空の同じ 110 人の、前 (行) と後 (列) の回答。', '虚构的同一批 110 人之前（行）与之后（列）的回答。', '가상의 같은 110명의 전(행)과 후(열) 응답.', 'Las mismas 110 personas ficticias antes (filas) y después (columnas).', 'Dieselben 110 erfundenen Personen vorher (Zeilen) und nachher (Spalten).', 'Les mêmes 110 personnes fictives avant (lignes) et après (colonnes).', 'As mesmas 110 pessoas fictícias antes (linhas) e depois (colunas).'],
  },
  {
    id: 'agreement-yesno', kind: 'agreement', cells: [[35, 6], [4, 55]], columns: [YES, NO], settings: { contingencyTest: 'kappa' },
    title: ['Do two doctors find the same on an X-ray?', '2 人の医師は、X 線写真を同じように読むか', '两位医生对 X 光片的判断是否一致？', '두 의사가 X선 사진을 똑같이 판독하는가', '¿Coinciden dos médicos al leer una radiografía?', 'Kommen zwei Ärzte bei Röntgenbildern zum selben Befund?', 'Deux médecins lisent-ils une radiographie de la même façon ?', 'Dois médicos leem uma radiografia da mesma forma?'],
    description: ['100 made-up images: is there a shadow, yes or no?', '架空の写真 100 枚。影があるかないか。', '100 张虚构的影像: 有无阴影。', '가상의 사진 100장. 음영이 있는가 없는가.', '100 imágenes ficticias: ¿hay una sombra, sí o no?', '100 erfundene Aufnahmen: Schatten, ja oder nein?', '100 clichés fictifs : une ombre, oui ou non ?', '100 imagens fictícias: há uma sombra, sim ou não?'],
  },
  {
    id: 'agreement-grades', kind: 'agreement', cells: [[28, 5, 1], [6, 22, 5], [0, 4, 19]], columns: [NONE, MILD, SEVERE], settings: { contingencyTest: 'kappa-squared' },
    title: ['Do two raters agree on ordered grades (weighted kappa)?', '順序のある 3 段階の評価は、2 人で一致するか (重み付き κ)', '两位评价者对有序等级的评价是否一致（加权 κ）？', '순서가 있는 3단계 평가가 두 사람에서 일치하는가(가중 κ)', '¿Coinciden dos evaluadores en grados ordenados (kappa ponderada)?', 'Stimmen zwei Beurteiler bei geordneten Stufen überein (gewichtetes Kappa)?', 'Deux évaluateurs s’accordent-ils sur des degrés ordonnés (kappa pondéré) ?', 'Dois avaliadores concordam em graus ordenados (kappa ponderado)?'],
    description: ['90 made-up patients. Two grades apart counts as a larger disagreement than one.', '架空の患者 90 人。2 段階のずれは、1 段階のずれより大きな不一致として数える。', '虚构的 90 名患者。相差两级比相差一级算作更大的不一致。', '가상의 환자 90명. 두 단계 차이는 한 단계 차이보다 큰 불일치로 셉니다.', '90 pacientes ficticios. Dos grados de diferencia cuentan más que uno.', '90 erfundene Patienten. Zwei Stufen Abstand zählen stärker als eine.', '90 patients fictifs. Deux degrés d’écart comptent plus qu’un seul.', '90 pacientes fictícios. Dois graus de diferença contam mais do que um.'],
  },
  {
    id: 'accuracy-test', kind: 'accuracy', cells: [[42, 9], [8, 91]], settings: { contingencyTest: 'accuracy', contingencyPrevalence: 0.05 },
    title: ['How well does a test find a disease?', '検査は、病気をどのくらい正しく見分けるか', '某项检查识别疾病的准确程度如何？', '검사가 병을 얼마나 정확히 가려내는가', '¿Con qué exactitud detecta una prueba una enfermedad?', 'Wie gut erkennt ein Test eine Krankheit?', 'Un test détecte-t-il bien une maladie ?', 'Com que exatidão um teste detecta uma doença?'],
    description: ['50 made-up patients with the disease and 100 without it. The predictive values are for a prevalence of 5 %.', '架空の、病気のある 50 人とない 100 人。的中率は、有病率 5 % として計算する。', '虚构的 50 名患者和 100 名非患者。预测值按患病率 5 % 计算。', '가상의 환자 50명과 비환자 100명. 예측도는 유병률 5 %로 계산합니다.', '50 personas ficticias con la enfermedad y 100 sin ella. Los valores predictivos son para una prevalencia del 5 %.', '50 erfundene Kranke und 100 Gesunde. Die Vorhersagewerte gelten für eine Prävalenz von 5 %.', '50 malades fictifs et 100 non-malades. Les valeurs prédictives supposent une prévalence de 5 %.', '50 doentes fictícios e 100 sem a doença. Os valores preditivos supõem uma prevalência de 5 %.'],
  },
  {
    id: 'means-two', kind: 'means', cells: [[128.4, 14.2, 32], [137.1, 15.6, 30]], rows: [NEW_DRUG, PLACEBO], settings: { method: 'welch', ttestMu: 0 },
    title: ['Does the mean blood pressure differ between two groups?', '2 群で、血圧の平均は違うか', '两组的平均血压是否不同？', '두 군에서 혈압의 평균이 다른가', '¿Difiere la presión arterial media entre dos grupos?', 'Unterscheidet sich der mittlere Blutdruck zwischen zwei Gruppen?', 'La pression artérielle moyenne diffère-t-elle entre deux groupes ?', 'A pressão arterial média difere entre dois grupos?'],
    description: ['Made-up means and SDs (mmHg) of 62 people: a t-test.', '架空の 62 人の平均と SD (mmHg)。t 検定になる。', '虚构的 62 人的均值和标准差（mmHg）: t 检验。', '가상의 62명의 평균과 SD(mmHg). t 검정이 됩니다.', 'Medias y DE ficticias (mmHg) de 62 personas: una prueba t.', 'Erfundene Mittelwerte und SD (mmHg) von 62 Personen: ein t-Test.', 'Moyennes et écarts types fictifs (mmHg) de 62 personnes : un test t.', 'Médias e DP fictícios (mmHg) de 62 pessoas: um teste t.'],
  },
  {
    id: 'means-three', kind: 'means', cells: [[52.3, 8.1, 24], [56.9, 7.6, 25], [61.4, 9, 23]], settings: { anovaVarEqual: false, anovaPostHoc: 'games-howell' },
    rows: [['Low dose', '低用量', '低剂量', '저용량', 'Dosis baja', 'Niedrige Dosis', 'Dose faible', 'Dose baixa'], ['Medium dose', '中用量', '中剂量', '중용량', 'Dosis media', 'Mittlere Dosis', 'Dose moyenne', 'Dose média'], ['High dose', '高用量', '高剂量', '고용량', 'Dosis alta', 'Hohe Dosis', 'Dose élevée', 'Dose alta']],
    title: ['Do the means of three doses differ, and which ones?', '3 つの用量で平均は違うか。違うのはどれとどれか', '三种剂量的均值是否不同？哪些之间不同？', '세 용량에서 평균이 다른가, 어느 것끼리 다른가', '¿Difieren las medias de tres dosis, y cuáles?', 'Unterscheiden sich die Mittelwerte dreier Dosen, und welche?', 'Les moyennes de trois doses diffèrent-elles, et lesquelles ?', 'As médias de três doses diferem, e quais?'],
    description: ['Made-up scores of 72 people: an analysis of variance with all pairs.', '架空の 72 人の得点。分散分析と、すべての組の比較になる。', '虚构的 72 人的得分: 方差分析及两两比较。', '가상의 72명의 점수. 분산분석과 모든 쌍의 비교가 됩니다.', 'Puntuaciones ficticias de 72 personas: un análisis de la varianza con todos los pares.', 'Erfundene Punktwerte von 72 Personen: eine Varianzanalyse mit allen Paaren.', 'Scores fictifs de 72 personnes : une analyse de la variance avec toutes les paires.', 'Pontuações fictícias de 72 pessoas: uma análise de variância com todos os pares.'],
  },
  {
    id: 'means-change', kind: 'means', cells: [[-4.2, 9.5, 28]], settings: { ttestMu: 0 },
    rows: [['After − before', '後 − 前', '之后 − 之前', '후 − 전', 'Después − antes', 'Nachher − vorher', 'Après − avant', 'Depois − antes']],
    title: ['Did the values of the same people change?', '同じ人の値は、前と後で変わったか', '同一批人的数值前后是否改变？', '같은 사람의 값이 전후로 바뀌었는가', '¿Cambiaron los valores de las mismas personas?', 'Haben sich die Werte derselben Personen verändert?', 'Les valeurs des mêmes personnes ont-elles changé ?', 'Os valores das mesmas pessoas mudaram?'],
    description: ['The mean and the SD of the differences of 28 made-up people, compared with 0.', '架空の 28 人の、差の平均と差の SD。0 と比べる。', '虚构的 28 人的差值的均值和标准差，与 0 比较。', '가상의 28명의 차이의 평균과 SD. 0과 비교합니다.', 'La media y la DE de las diferencias de 28 personas ficticias, comparadas con 0.', 'Mittelwert und SD der Differenzen von 28 erfundenen Personen, verglichen mit 0.', 'La moyenne et l’écart type des différences de 28 personnes fictives, comparés à 0.', 'A média e o DP das diferenças de 28 pessoas fictícias, comparados com 0.'],
  },
  {
    id: 'events-two', kind: 'events', cells: [[18, 150], [33, 148]], rows: [['Vaccine', 'ワクチン', '疫苗', '백신', 'Vacuna', 'Impfung', 'Vaccin', 'Vacina'], PLACEBO], settings: { contingencyTest: 'auto' },
    title: ['Is an event rarer in one of two groups?', '2 群で、起きた人の割合は違うか', '两组中事件发生的比例是否不同？', '두 군에서 발생한 사람의 비율이 다른가', '¿Es un evento menos frecuente en uno de dos grupos?', 'Ist ein Ereignis in einer von zwei Gruppen seltener?', 'Un événement est-il plus rare dans l’un des deux groupes ?', 'Um evento é mais raro em um de dois grupos?'],
    description: ['Made-up numbers of infected people out of all: 18 of 150 and 33 of 148.', '架空の、感染した人数と総数。150 人中 18 人と、148 人中 33 人。', '虚构的感染人数和总人数: 150 人中 18 人，148 人中 33 人。', '가상의 감염자 수와 전체 수. 150명 중 18명과 148명 중 33명.', 'Números ficticios de infectados y del total: 18 de 150 y 33 de 148.', 'Erfundene Zahlen der Infizierten und aller Personen: 18 von 150 und 33 von 148.', 'Nombres fictifs de personnes infectées sur l’ensemble : 18 sur 150 et 33 sur 148.', 'Números fictícios de infectados e do total: 18 de 150 e 33 de 148.'],
  },
  {
    id: 'events-one', kind: 'events', cells: [[62, 100]], rows: [['Prefer the new design', '新しいデザインを選んだ人', '选择新设计的人', '새 디자인을 고른 사람', 'Prefieren el diseño nuevo', 'Bevorzugen das neue Design', 'Préfèrent le nouveau design', 'Preferem o novo design']], settings: { frequencyTestProportion: 0.5 },
    title: ['Is a share different from one half?', '割合は、半分 (50 %) と違うか', '某比例是否不同于一半（50 %）？', '비율이 절반(50 %)과 다른가', '¿Es una proporción distinta de la mitad?', 'Weicht ein Anteil von der Hälfte ab?', 'Une proportion diffère-t-elle de la moitié ?', 'Uma proporção é diferente da metade?'],
    description: ['62 of 100 made-up people chose the new design: compared with 50 %.', '架空の 100 人のうち 62 人が新しいデザインを選んだ。50 % と比べる。', '虚构的 100 人中有 62 人选择新设计: 与 50 % 比较。', '가상의 100명 중 62명이 새 디자인을 골랐습니다. 50 %와 비교합니다.', '62 de 100 personas ficticias eligieron el diseño nuevo: se compara con el 50 %.', '62 von 100 erfundenen Personen wählten das neue Design: verglichen mit 50 %.', '62 personnes fictives sur 100 ont choisi le nouveau design : comparé à 50 %.', '62 de 100 pessoas fictícias escolheram o novo design: comparado com 50 %.'],
  },
];

/** The examples of a kind of table as the menu of AnalysisPresetButton.vue takes them. */
export function directExamples(kind, locale) {
  const at = Math.max(0, LOCALES.indexOf(locale));
  return DIRECT_EXAMPLES.filter((example) => example.kind === kind)
    .map((example) => ({ preset: example, label: example.title[at], card: { title: example.title[at], description: example.description[at], uses: null } }));
}

/** The table of an example, with its names in the language of the screen. */
export function directExampleTable({ kind, cells, rows = [], columns = [] }, locale) {
  const at = Math.max(0, LOCALES.indexOf(locale));
  const named = (table, side, names) => names.reduce((result, name, index) => putName(result, side, index, name[at]), table);
  return named(named(putCells(emptyTable(kind), cells.map((row) => row.map(String))).table, 'rows', rows), 'columns', columns);
}
