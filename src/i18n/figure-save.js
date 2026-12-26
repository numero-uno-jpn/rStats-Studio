// The dialog that saves a figure at its printed size, in the order of the languages below.
const LOCALES = ['en', 'ja', 'zh', 'ko', 'es', 'de', 'fr', 'pt-BR'];
export const FIGURE_SAVE_WORDS = {
  menu: ['Save for a paper…', '論文用に保存…', '保存为论文用图…', '논문용으로 저장…', 'Guardar para un artículo…', 'Für eine Publikation speichern…', 'Enregistrer pour un article…', 'Salvar para um artigo…'],
  title: ['Save the figure for a paper', '図を論文用に保存', '将图保存为论文用图', '그림을 논문용으로 저장', 'Guardar la figura para un artículo', 'Abbildung für eine Publikation speichern', 'Enregistrer la figure pour un article', 'Salvar a figura para um artigo'],
  width: ['Printed width', '印刷したときの幅', '印刷宽度', '인쇄 너비', 'Ancho impreso', 'Breite im Druck', 'Largeur imprimée', 'Largura impressa'],
  oneColumn: ['One column (85 mm)', '1 段の幅 (85 mm)', '单栏 (85 mm)', '1단 너비 (85 mm)', 'Una columna (85 mm)', 'Einspaltig (85 mm)', 'Une colonne (85 mm)', 'Uma coluna (85 mm)'],
  twoColumns: ['Full page width (170 mm)', '2 段の幅 (170 mm)', '双栏 (170 mm)', '2단 너비 (170 mm)', 'Ancho de página (170 mm)', 'Zweispaltig (170 mm)', 'Pleine largeur (170 mm)', 'Largura da página (170 mm)'],
  custom: ['Another width', 'ほかの幅', '其他宽度', '다른 너비', 'Otro ancho', 'Andere Breite', 'Autre largeur', 'Outra largura'],
  widthMm: ['Width (mm)', '幅 (mm)', '宽度 (mm)', '너비 (mm)', 'Ancho (mm)', 'Breite (mm)', 'Largeur (mm)', 'Largura (mm)'],
  heightMm: ['Height (mm)', '高さ (mm)', '高度 (mm)', '높이 (mm)', 'Alto (mm)', 'Höhe (mm)', 'Hauteur (mm)', 'Altura (mm)'],
  automatic: ['automatic', '自動', '自动', '자동', 'automático', 'automatisch', 'automatique', 'automática'],
  resolution: ['Resolution (PNG)', '解像度 (PNG)', '分辨率 (PNG)', '해상도 (PNG)', 'Resolución (PNG)', 'Auflösung (PNG)', 'Résolution (PNG)', 'Resolução (PNG)'],
  size: ['Finished size: {width} × {height} mm. PNG: {pixels} pixels, {dpi} dpi. The text is about {points} pt.', '仕上がり: {width} × {height} mm。PNG は {pixels} 画素、{dpi} dpi。文字は約 {points} pt です。', '成品尺寸: {width} × {height} mm。PNG 为 {pixels} 像素，{dpi} dpi。文字约 {points} pt。', '완성 크기: {width} × {height} mm. PNG는 {pixels} 픽셀, {dpi} dpi. 글자는 약 {points} pt입니다.', 'Tamaño final: {width} × {height} mm. PNG: {pixels} píxeles, {dpi} ppp. El texto mide unos {points} pt.', 'Endgröße: {width} × {height} mm. PNG: {pixels} Pixel, {dpi} dpi. Die Schrift ist etwa {points} pt groß.', 'Taille finale : {width} × {height} mm. PNG : {pixels} pixels, {dpi} ppp. Le texte fait environ {points} pt.', 'Tamanho final: {width} × {height} mm. PNG: {pixels} pixels, {dpi} dpi. O texto tem cerca de {points} pt.'],
  range: ['Enter a width from 40 to 400 mm, and a height from 30 to 400 mm or none.', '幅は 40〜400 mm、高さは 30〜400 mm か空欄にしてください。', '宽度请输入 40–400 mm，高度请输入 30–400 mm 或留空。', '너비는 40–400 mm, 높이는 30–400 mm 또는 빈칸으로 입력하세요.', 'Indique un ancho de 40 a 400 mm y un alto de 30 a 400 mm, o déjelo vacío.', 'Geben Sie eine Breite von 40 bis 400 mm und eine Höhe von 30 bis 400 mm oder keine Höhe ein.', 'Indiquez une largeur de 40 à 400 mm et une hauteur de 30 à 400 mm, ou laissez-la vide.', 'Informe uma largura de 40 a 400 mm e uma altura de 30 a 400 mm, ou deixe-a em branco.'],
  caption: ['Caption to start from', '図の説明文の下書き', '图注草稿', '그림 설명 초안', 'Borrador del pie de figura', 'Entwurf der Bildunterschrift', 'Ébauche de légende', 'Rascunho da legenda'],
  copyCaption: ['Copy the caption', '説明文をコピー', '复制图注', '설명 복사', 'Copiar el pie de figura', 'Bildunterschrift kopieren', 'Copier la légende', 'Copiar a legenda'],
  captionCopied: ['Copied the caption.', '説明文をコピーしました。', '已复制图注。', '설명을 복사했습니다.', 'Se copió el pie de figura.', 'Die Bildunterschrift wurde kopiert.', 'La légende a été copiée.', 'A legenda foi copiada.'],
  captionNotCopied: ['The caption could not be copied. Select it and copy it by hand.', '説明文をコピーできませんでした。選択してコピーしてください。', '无法复制图注。请选中后手动复制。', '설명을 복사하지 못했습니다. 직접 선택하여 복사하세요.', 'No se pudo copiar el pie de figura. Selecciónelo y cópielo a mano.', 'Die Bildunterschrift konnte nicht kopiert werden. Markieren und kopieren Sie sie von Hand.', 'La légende n’a pas pu être copiée. Sélectionnez-la et copiez-la à la main.', 'Não foi possível copiar a legenda. Selecione-a e copie-a manualmente.'],
  preview: ['Preview', '仕上がりの見本', '预览', '미리보기', 'Vista previa', 'Vorschau', 'Aperçu', 'Pré-visualização'],
};
/** figureSaveWords(locale)(key, values) */
export const figureSaveWords = (locale) => (key, values = {}) => FIGURE_SAVE_WORDS[key][Math.max(0, LOCALES.indexOf(locale))].replace(/\{(\w+)\}/g, (_, name) => values[name] ?? '');
