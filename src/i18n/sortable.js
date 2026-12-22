// Reordering lists (components/SortableList.vue): the words in eight languages. {name} is the item's name.

export const sortableMessages = {
  en: { handle: '{name}: drag to reorder', hint: 'Drag the handle, or press Alt+↑ / Alt+↓ (Alt+Home / Alt+End: to the first / last).', hintHorizontal: 'Drag it, or press Alt+← / Alt+→ (Alt+Home / Alt+End: to the first / last).', moved: '{name}: moved to position {position} of {total}.' },
  ja: { handle: '{name}: ドラッグで並べ替え', hint: '取っ手をドラッグするか、Alt+↑ / Alt+↓ で動かします (Alt+Home / Alt+End で先頭 / 末尾へ)。', hintHorizontal: 'ドラッグするか、Alt+← / Alt+→ で動かします (Alt+Home / Alt+End で先頭 / 末尾へ)。', moved: '{name} を {total} 個のうち {position} 番目に動かしました。' },
  zh: { handle: '{name}: 拖动以调整顺序', hint: '拖动手柄，或按 Alt+↑ / Alt+↓ 移动 (Alt+Home / Alt+End: 移到最前 / 最后)。', hintHorizontal: '拖动，或按 Alt+← / Alt+→ 移动 (Alt+Home / Alt+End: 移到最前 / 最后)。', moved: '{name}: 已移到第 {position} 位，共 {total} 项。' },
  ko: { handle: '{name}: 끌어서 순서 바꾸기', hint: '손잡이를 끌거나 Alt+↑ / Alt+↓로 옮깁니다 (Alt+Home / Alt+End: 맨 앞 / 맨 뒤로).', hintHorizontal: '끌거나 Alt+← / Alt+→로 옮깁니다 (Alt+Home / Alt+End: 맨 앞 / 맨 뒤로).', moved: '{name}: {total}개 중 {position}번째로 옮겼습니다.' },
  es: { handle: '{name}: arrastre para reordenar', hint: 'Arrastre el asa o pulse Alt+↑ / Alt+↓ (Alt+Inicio / Alt+Fin: al principio / al final).', hintHorizontal: 'Arrástrelo o pulse Alt+← / Alt+→ (Alt+Inicio / Alt+Fin: al principio / al final).', moved: '{name}: movido a la posición {position} de {total}.' },
  de: { handle: '{name}: zum Umsortieren ziehen', hint: 'Ziehen Sie den Griff oder drücken Sie Alt+↑ / Alt+↓ (Alt+Pos1 / Alt+Ende: an den Anfang / das Ende).', hintHorizontal: 'Ziehen Sie es oder drücken Sie Alt+← / Alt+→ (Alt+Pos1 / Alt+Ende: an den Anfang / das Ende).', moved: '{name}: an Position {position} von {total} verschoben.' },
  fr: { handle: '{name} : faire glisser pour réordonner', hint: 'Faites glisser la poignée, ou appuyez sur Alt+↑ / Alt+↓ (Alt+Début / Alt+Fin : au début / à la fin).', hintHorizontal: 'Faites-le glisser, ou appuyez sur Alt+← / Alt+→ (Alt+Début / Alt+Fin : au début / à la fin).', moved: '{name} : déplacé en position {position} sur {total}.' },
  'pt-BR': { handle: '{name}: arraste para reordenar', hint: 'Arraste a alça ou pressione Alt+↑ / Alt+↓ (Alt+Home / Alt+End: para o início / o fim).', hintHorizontal: 'Arraste-o ou pressione Alt+← / Alt+→ (Alt+Home / Alt+End: para o início / o fim).', moved: '{name}: movido para a posição {position} de {total}.' },
};

export function sortableLabel(locale) {
  const words = sortableMessages[locale] || sortableMessages.en;
  return (key, params = {}) => String(words[key] ?? sortableMessages.en[key] ?? key).replace(/\{(\w+)\}/g, (_, name) => params[name] ?? `{${name}}`);
}
