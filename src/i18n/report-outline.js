// The words of the list of chapters in the report dialog (components/ReportBuilder.vue, docs/UI_SPECIFICATION.ja.md §22.3).
export const reportOutlineMessages = {
  en: {
    figuresWait: 'Preparing the figures…', cover: 'Cover and introduction', common: 'Show in all chapters', chapters: 'Chapters', count: '{n} of {total} analyses are in the report',
    all: 'Include all', none: 'Leave all out', order: 'Order', record: 'As in the analysis record', old: 'Oldest first', new: 'Newest first', own: 'As I arranged them',
    newest: 'How far back to go', newestValue: 'The {n} newest chapters (since {time})', newestNone: 'No chapters', hide: 'Hide the analyses left out', allOut: 'All analyses are left out of the report.',
    parts: 'Show in this chapter', includeOne: 'Include in the report: {name}', changed: 'Changed', updateAll: 'Update the {n} changed chapters', more: '{n} more',
    apart: 'Make it a chapter of its own', together: 'Put it back under “{name}”',
  },
  ja: {
    figuresWait: '図を用意しています…', cover: '表紙と序文', common: '全部の章に載せるもの', chapters: '章', count: '分析 {total} 件中 {n} 件を載せます',
    all: 'すべて載せる', none: 'すべて外す', order: '並び順', record: '解析の記録と同じ順', old: '古い順', new: '新しい順', own: '自分で並べた順',
    newest: 'どこまでさかのぼって載せるか', newestValue: '新しいものから {n} 章 ({time} 以降)', newestNone: '載せる章なし', hide: '外した分析を一覧に出さない', allOut: 'すべての分析を外しています。',
    parts: 'この章に載せるもの', includeOne: 'レポートに載せる: {name}', changed: '更新あり', updateAll: '更新のあった {n} 章を取り込み直す', more: 'ほか {n}',
    apart: '独立した章にする', together: '「{name}」の節に戻す',
  },
  zh: {
    figuresWait: '正在准备图…', cover: '封面与引言', common: '所有章节都包含的内容', chapters: '章节', count: '报告包含 {total} 项分析中的 {n} 项',
    all: '全部包含', none: '全部排除', order: '顺序', record: '与分析记录相同', old: '从旧到新', new: '从新到旧', own: '自定义顺序',
    newest: '向前包含到何时', newestValue: '最新的 {n} 章 ({time} 起)', newestNone: '不含任何章节', hide: '隐藏已排除的分析', allOut: '所有分析均已排除。',
    parts: '本章包含的内容', includeOne: '包含在报告中: {name}', changed: '有更新', updateAll: '更新 {n} 个有变化的章节', more: '另 {n} 个',
    apart: '设为独立章节', together: '放回“{name}”之下',
  },
  ko: {
    figuresWait: '그림을 준비하는 중…', cover: '표지와 서론', common: '모든 장에 포함할 내용', chapters: '장', count: '분석 {total}건 중 {n}건을 보고서에 포함',
    all: '모두 포함', none: '모두 제외', order: '순서', record: '분석 기록과 같은 순서', old: '오래된 순', new: '최신순', own: '직접 정한 순서',
    newest: '어디까지 거슬러 포함할지', newestValue: '최신 {n}개 장 ({time} 이후)', newestNone: '포함한 장 없음', hide: '제외한 분석 숨기기', allOut: '모든 분석을 제외했습니다.',
    parts: '이 장에 포함할 내용', includeOne: '보고서에 포함: {name}', changed: '변경됨', updateAll: '변경된 {n}개 장 새로 고침', more: '외 {n}개',
    apart: '독립된 장으로 만들기', together: '“{name}” 아래로 되돌리기',
  },
  es: {
    figuresWait: 'Preparando las figuras…', cover: 'Portada e introducción', common: 'Mostrar en todos los capítulos', chapters: 'Capítulos', count: '{n} de {total} análisis están en el informe',
    all: 'Incluir todos', none: 'Excluir todos', order: 'Orden', record: 'Como en el registro de análisis', old: 'Más antiguos primero', new: 'Más recientes primero', own: 'Orden propio',
    newest: 'Hasta dónde retroceder', newestValue: 'Los {n} capítulos más recientes (desde {time})', newestNone: 'Ningún capítulo', hide: 'Ocultar los análisis excluidos', allOut: 'Todos los análisis están excluidos del informe.',
    parts: 'Mostrar en este capítulo', includeOne: 'Incluir en el informe: {name}', changed: 'Modificado', updateAll: 'Actualizar los {n} capítulos modificados', more: '{n} más',
    apart: 'Convertir en capítulo propio', together: 'Devolver a «{name}»',
  },
  de: {
    figuresWait: 'Abbildungen werden vorbereitet…', cover: 'Titelseite und Einleitung', common: 'In allen Kapiteln zeigen', chapters: 'Kapitel', count: '{n} von {total} Analysen sind im Bericht',
    all: 'Alle aufnehmen', none: 'Alle weglassen', order: 'Reihenfolge', record: 'Wie im Analyseprotokoll', old: 'Älteste zuerst', new: 'Neueste zuerst', own: 'Eigene Reihenfolge',
    newest: 'Wie weit zurück', newestValue: 'Die {n} neuesten Kapitel (seit {time})', newestNone: 'Keine Kapitel', hide: 'Weggelassene Analysen ausblenden', allOut: 'Alle Analysen sind weggelassen.',
    parts: 'In diesem Kapitel zeigen', includeOne: 'In den Bericht aufnehmen: {name}', changed: 'Geändert', updateAll: 'Die {n} geänderten Kapitel aktualisieren', more: '{n} weitere',
    apart: 'Zu einem eigenen Kapitel machen', together: 'Zurück unter „{name}“',
  },
  fr: {
    figuresWait: 'Préparation des figures…', cover: 'Couverture et introduction', common: 'Afficher dans tous les chapitres', chapters: 'Chapitres', count: '{n} analyses sur {total} figurent dans le rapport',
    all: 'Tout inclure', none: 'Tout exclure', order: 'Ordre', record: 'Comme dans l’historique des analyses', old: 'Les plus anciennes d’abord', new: 'Les plus récentes d’abord', own: 'Mon propre ordre',
    newest: 'Jusqu’où remonter', newestValue: 'Les {n} chapitres les plus récents (depuis {time})', newestNone: 'Aucun chapitre', hide: 'Masquer les analyses exclues', allOut: 'Toutes les analyses sont exclues du rapport.',
    parts: 'Afficher dans ce chapitre', includeOne: 'Inclure dans le rapport : {name}', changed: 'Modifié', updateAll: 'Actualiser les {n} chapitres modifiés', more: '{n} de plus',
    apart: 'En faire un chapitre à part', together: 'Remettre sous « {name} »',
  },
  'pt-BR': {
    figuresWait: 'Preparando as figuras…', cover: 'Capa e introdução', common: 'Mostrar em todos os capítulos', chapters: 'Capítulos', count: '{n} de {total} análises estão no relatório',
    all: 'Incluir todas', none: 'Excluir todas', order: 'Ordem', record: 'Como no registro de análises', old: 'Mais antigas primeiro', new: 'Mais recentes primeiro', own: 'Minha própria ordem',
    newest: 'Até onde voltar', newestValue: 'Os {n} capítulos mais recentes (desde {time})', newestNone: 'Nenhum capítulo', hide: 'Ocultar as análises excluídas', allOut: 'Todas as análises foram excluídas do relatório.',
    parts: 'Mostrar neste capítulo', includeOne: 'Incluir no relatório: {name}', changed: 'Alterado', updateAll: 'Atualizar os {n} capítulos alterados', more: 'mais {n}',
    apart: 'Tornar um capítulo próprio', together: 'Devolver a “{name}”',
  },
};
/** (key, values) => text */
export const reportOutlineText = (locale) => (key, values = {}) => (reportOutlineMessages[locale] ?? reportOutlineMessages.en)[key]
  .replace(/\{(\w+)\}/g, (match, name) => values[name] ?? match);
