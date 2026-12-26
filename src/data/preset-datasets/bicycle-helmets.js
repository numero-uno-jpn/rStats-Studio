// Synthetic table of counts by three answers (log-linear models).
export default {
  id: 'bicycle-helmets',
  name: {
    en: 'Bicycle falls and helmets (synthetic counts)',
    ja: '自転車の転倒とヘルメット (合成した人数の表)',
    zh: '自行车摔倒与头盔 (合成的人数表)',
    ko: '자전거 넘어짐과 헬멧 (합성 인원수 표)',
    es: 'Caídas en bicicleta y cascos (recuentos sintéticos)',
    de: 'Fahrradstürze und Helme (synthetische Häufigkeiten)',
    fr: 'Chutes à vélo et casques (effectifs synthétiques)',
    'pt-BR': 'Quedas de bicicleta e capacetes (contagens sintéticas)',
  },
  description: {
    en: '680 invented people who fell off a bicycle, counted by age group, by whether they wore a helmet, and by whether the head was injured. Each row is one combination.',
    ja: '自転車で転んだ架空の 680 人を、年齢層、ヘルメットの有無、頭のけがの有無の組み合わせごとに数えた人数。1 行が 1 つの組み合わせ。',
    zh: '680 名虚构的自行车摔倒者，按年龄组、是否戴头盔、头部是否受伤计数。每一行是一种组合。',
    ko: '자전거를 타다 넘어진 가상의 680명을 연령대, 헬멧 착용 여부, 머리 부상 여부별로 센 인원수. 한 행이 하나의 조합입니다.',
    es: '680 personas ficticias que se cayeron de una bicicleta, contadas por grupo de edad, por si llevaban casco y por si se lesionaron la cabeza. Cada fila es una combinación.',
    de: '680 fiktive Personen, die mit dem Fahrrad gestürzt sind, gezählt nach Altersgruppe, Helm ja oder nein und Kopfverletzung ja oder nein. Jede Zeile ist eine Kombination.',
    fr: '680 personnes fictives tombées à vélo, comptées par classe d’âge, port ou non du casque et blessure ou non à la tête. Chaque ligne est une combinaison.',
    'pt-BR': '680 pessoas fictícias que caíram de bicicleta, contadas por faixa etária, por usarem ou não capacete e por terem ou não lesão na cabeça. Cada linha é uma combinação.',
  },
  license: 'CC0-1.0 (synthetic, made for rStats Studio)',
  made: 'mulberry32 (seed 20261213): injuries drawn at 5 to 6% with a helmet and 17 to 19% without; children wear one more often.',
  checked: '8 rows, 680 people, no empty cell. No real people are represented.',
  variables: [
    { name: 'age_group', type: 'factor', role: 'nominal', levels: ['child', 'adult'] },
    { name: 'helmet', type: 'factor', role: 'nominal', levels: ['yes', 'no'] },
    { name: 'head_injury', type: 'factor', role: 'nominal', levels: ['yes', 'no'] },
    { name: 'people', type: 'integer', role: 'continuous' },
  ],
  rows: [
    ['child', 'yes', 'yes', 15], ['child', 'yes', 'no', 146], ['child', 'no', 'yes', 22], ['child', 'no', 'no', 77], ['adult', 'yes', 'yes', 8],
    ['adult', 'yes', 'no', 122], ['adult', 'no', 'yes', 57], ['adult', 'no', 'no', 233],
  ],
};
