// What a report says of a result that is not from the present data (services/report-section.js).
// [en, ja, zh, ko, es, de, fr, pt-BR]
const LOCALES = ['en', 'ja', 'zh', 'ko', 'es', 'de', 'fr', 'pt-BR'];

export const REPORT_STATE_TEXTS = {
  stale: [
    'Note: the data, or the model of another analysis used here, were changed after this result was calculated. It has not been calculated again since.',
    '注意: この結果を計算した後に、データか、計算に使ったほかの分析のモデルが変わりました。変わった後は計算し直していません。',
    '注意: 计算此结果后，数据或所用的其他分析的模型已更改，此后尚未重新计算。',
    '주의: 이 결과를 계산한 뒤 데이터 또는 계산에 쓴 다른 분석의 모형이 바뀌었습니다. 그 뒤로 다시 계산하지 않았습니다.',
    'Nota: después de calcular este resultado cambiaron los datos o el modelo de otro análisis usado aquí. Desde entonces no se ha vuelto a calcular.',
    'Hinweis: Nach der Berechnung dieses Ergebnisses wurden die Daten oder das hier verwendete Modell einer anderen Analyse geändert. Seitdem wurde es nicht neu berechnet.',
    'Remarque : les données, ou le modèle d’une autre analyse utilisé ici, ont été modifiés après le calcul de ce résultat. Il n’a pas été recalculé depuis.',
    'Nota: os dados ou o modelo de outra análise usado aqui mudaram depois do cálculo deste resultado. Ele não foi calculado novamente desde então.',
  ],
  error: [
    'Note: the last calculation of this analysis failed. A result shown here is from an earlier calculation.',
    '注意: この分析の最後の計算は失敗しました。ここに結果があれば、それより前に計算したものです。',
    '注意: 此分析的最近一次计算失败。此处若显示结果，则来自更早的计算。',
    '주의: 이 분석의 마지막 계산은 실패했습니다. 여기에 결과가 있다면 그 이전에 계산한 것입니다.',
    'Nota: el último cálculo de este análisis falló. Si aquí se muestra un resultado, procede de un cálculo anterior.',
    'Hinweis: Die letzte Berechnung dieser Analyse ist fehlgeschlagen. Ein hier gezeigtes Ergebnis stammt aus einer früheren Berechnung.',
    'Remarque : le dernier calcul de cette analyse a échoué. Si un résultat figure ici, il provient d’un calcul antérieur.',
    'Nota: o último cálculo desta análise falhou. Se houver um resultado aqui, ele vem de um cálculo anterior.',
  ],
  running: [
    'Note: this analysis was still being calculated when it was put into the report. A result shown here is from an earlier calculation.',
    '注意: レポートに入れたとき、この分析は計算の途中でした。ここに結果があれば、それより前に計算したものです。',
    '注意: 放入报告时，此分析仍在计算中。此处若显示结果，则来自更早的计算。',
    '주의: 보고서에 넣을 때 이 분석은 아직 계산 중이었습니다. 여기에 결과가 있다면 그 이전에 계산한 것입니다.',
    'Nota: este análisis aún se estaba calculando cuando se incluyó en el informe. Si aquí se muestra un resultado, procede de un cálculo anterior.',
    'Hinweis: Diese Analyse wurde noch berechnet, als sie in den Bericht aufgenommen wurde. Ein hier gezeigtes Ergebnis stammt aus einer früheren Berechnung.',
    'Remarque : cette analyse était encore en cours de calcul lors de son ajout au rapport. Si un résultat figure ici, il provient d’un calcul antérieur.',
    'Nota: esta análise ainda estava sendo calculada quando foi incluída no relatório. Se houver um resultado aqui, ele vem de um cálculo anterior.',
  ],
};
// Of a table or a figure that was put aside for the report (services/report-items.js).
REPORT_STATE_TEXTS.outdated = [
  'Note: the data were changed after this was made.',
  '注意: これを作った後に、データが変わりました。',
  '注意: 制作此内容后，数据已更改。',
  '주의: 이것을 만든 뒤 데이터가 바뀌었습니다.',
  'Nota: los datos cambiaron después de elaborar esto.',
  'Hinweis: Die Daten wurden geändert, nachdem dies erstellt wurde.',
  'Remarque : les données ont été modifiées après la création de cet élément.',
  'Nota: os dados mudaram depois que isto foi criado.',
];
// A column the analysis needs is gone: the data were changed, too.
REPORT_STATE_TEXTS.blocked = REPORT_STATE_TEXTS.stale;

/** The note for a card's state when it was put into the report; '' for a result of the present data. */
export function reportStateText(state, locale) {
  const texts = Object.hasOwn(REPORT_STATE_TEXTS, state ?? '') ? REPORT_STATE_TEXTS[state] : null;
  return texts ? texts[Math.max(0, LOCALES.indexOf(locale))] : '';
}
