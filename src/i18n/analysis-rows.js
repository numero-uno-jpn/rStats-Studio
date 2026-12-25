// The words for "Rows used in this analysis" (docs/UI_SPECIFICATION.ja.md §54).
// [en, ja, zh, ko, es, de, fr, pt-BR]
const LOCALES = ['en', 'ja', 'zh', 'ko', 'es', 'de', 'fr', 'pt-BR'];

export const ANALYSIS_ROWS_TEXTS = {
  title: ['Rows used in this analysis', 'この分析で使う行', '此分析使用的行', '이 분석에 사용할 행', 'Filas usadas en este análisis', 'In dieser Analyse verwendete Zeilen', 'Lignes utilisées dans cette analyse', 'Linhas usadas nesta análise'],
  none: ['No condition', '指定なし', '未指定', '지정 안 함', 'Sin condición', 'Keine Bedingung', 'Aucune condition', 'Sem condição'],
  count: ['{n} of {total} rows', '{total} 行中 {n} 行', '{total} 行中的 {n} 行', '{total}행 중 {n}행', '{n} de {total} filas', '{n} von {total} Zeilen', '{n} lignes sur {total}', '{n} de {total} linhas'],
  problem: ['Check the condition', '条件を確かめてください', '请检查条件', '조건을 확인하세요', 'Revise la condición', 'Bedingung prüfen', 'Vérifiez la condition', 'Verifique a condição'],
  label: ['Condition', '条件', '条件', '조건', 'Condición', 'Bedingung', 'Condition', 'Condição'],
  help: ['Only this analysis uses it; the data are not changed. The row filter of the data applies as well. Example: outlier_grubbs == 0', 'この分析だけに効く条件です。データは変わりません。データの「行の絞り込み」があれば、両方に当てはまる行を使います。例: outlier_grubbs == 0', '仅对此分析生效，数据不会改变。若设有数据的“行筛选”，则使用同时满足两者的行。例：outlier_grubbs == 0', '이 분석에만 적용되며 데이터는 바뀌지 않습니다. 데이터의 행 필터가 있으면 둘 다 만족하는 행을 사용합니다. 예: outlier_grubbs == 0', 'Solo se aplica a este análisis; los datos no cambian. También se aplica el filtro de filas de los datos. Ejemplo: outlier_grubbs == 0', 'Gilt nur für diese Analyse; die Daten bleiben unverändert. Der Zeilenfilter der Daten gilt zusätzlich. Beispiel: outlier_grubbs == 0', 'S’applique à cette analyse seulement ; les données ne changent pas. Le filtre de lignes des données s’applique aussi. Exemple : outlier_grubbs == 0', 'Vale apenas para esta análise; os dados não mudam. O filtro de linhas dos dados também se aplica. Exemplo: outlier_grubbs == 0'],
  remove: ['Remove the condition', '条件を消す', '清除条件', '조건 지우기', 'Quitar la condición', 'Bedingung entfernen', 'Supprimer la condition', 'Remover a condição'],
  invalid: ['The condition in “Rows used in this analysis” cannot be read. Correct it there, or remove it.', '「この分析で使う行」の条件を読み取れません。条件を直すか、消してください。', '无法识别“此分析使用的行”中的条件。请修改或清除该条件。', '‘이 분석에 사용할 행’의 조건을 읽을 수 없습니다. 조건을 고치거나 지우세요.', 'No se puede leer la condición de «Filas usadas en este análisis». Corríjala o quítela.', 'Die Bedingung unter „In dieser Analyse verwendete Zeilen“ ist nicht lesbar. Korrigieren oder entfernen Sie sie.', 'La condition de « Lignes utilisées dans cette analyse » est illisible. Corrigez-la ou supprimez-la.', 'Não foi possível ler a condição em “Linhas usadas nesta análise”. Corrija-a ou remova-a.'],
};

/** analysisRowsText(locale)(key, values) */
export function analysisRowsText(locale) {
  const at = Math.max(0, LOCALES.indexOf(locale));
  return (key, values = {}) => {
    const texts = ANALYSIS_ROWS_TEXTS[key];
    if (!texts) throw new Error('No text: ' + key);
    return texts[at].replace(/\{(\w+)\}/g, (match, name) => values[name] ?? match);
  };
}
