// The figure editor (components/FigureEditor.vue), in the order of the languages below.
const LOCALES = ['en', 'ja', 'zh', 'ko', 'es', 'de', 'fr', 'pt-BR'];
export const FIGURE_EDITOR_WORDS = {
  title: ['Edit the figure', '図の編集', '编辑图', '그림 편집', 'Editar la figura', 'Abbildung bearbeiten', 'Modifier la figure', 'Editar a figura'],
  tools: ['Tools', '道具', '工具', '도구', 'Herramientas', 'Werkzeuge', 'Outils', 'Ferramentas'],
  select: ['Select', '選ぶ', '选择', '선택', 'Seleccionar', 'Auswählen', 'Sélectionner', 'Selecionar'],
  text: ['Text', '文字', '文字', '글자', 'Texto', 'Text', 'Texte', 'Texto'],
  line: ['Line', '線', '线条', '선', 'Línea', 'Linie', 'Ligne', 'Linha'],
  arrow: ['Arrow', '矢印', '箭头', '화살표', 'Flecha', 'Pfeil', 'Flèche', 'Seta'],
  box: ['Box', '四角', '矩形', '사각형', 'Rectángulo', 'Rechteck', 'Rectangle', 'Retângulo'],
  bracket: ['Significance bracket', '有意差の括弧', '显著性括号', '유의성 괄호', 'Corchete de significación', 'Signifikanzklammer', 'Crochet de signification', 'Colchete de significância'],
  undo: ['Undo', '元に戻す', '撤销', '실행 취소', 'Deshacer', 'Rückgängig', 'Annuler', 'Desfazer'],
  redo: ['Redo', 'やり直す', '重做', '다시 실행', 'Rehacer', 'Wiederholen', 'Rétablir', 'Refazer'],
  showHidden: ['Show hidden parts ({n})', '隠したものを戻す ({n})', '恢复隐藏的部分 ({n})', '숨긴 항목 다시 표시 ({n})', 'Mostrar lo oculto ({n})', 'Ausgeblendetes zeigen ({n})', 'Afficher les éléments masqués ({n})', 'Mostrar itens ocultos ({n})'],
  canvas: ['Figure being edited. The arrow keys move the chosen part.', '編集中の図。選んだものは矢印キーで動かせます', '正在编辑的图。用方向键移动所选内容。', '편집 중인 그림입니다. 선택한 항목은 방향키로 움직입니다.', 'Figura en edición. Las teclas de flecha mueven el elemento elegido.', 'Abbildung in Bearbeitung. Die Pfeiltasten verschieben das ausgewählte Element.', 'Figure en cours de modification. Les touches fléchées déplacent l’élément choisi.', 'Figura em edição. As teclas de seta movem o item escolhido.'],
  part: ['Part to edit', '編集するもの', '要编辑的内容', '편집할 항목', 'Elemento a editar', 'Zu bearbeitendes Element', 'Élément à modifier', 'Item a editar'],
  nothing: ['Nothing chosen', '選んでいません', '未选择任何内容', '선택한 항목 없음', 'Nada seleccionado', 'Nichts ausgewählt', 'Aucune sélection', 'Nada selecionado'],
  several: ['{n} parts chosen', '{n} 個を選択中', '已选择 {n} 项', '{n}개 선택됨', '{n} elementos seleccionados', '{n} Elemente ausgewählt', '{n} éléments sélectionnés', '{n} itens selecionados'],
  howSelect: ['Click a part of the figure. Hold Shift to choose several and line them up.', '図の中の文字や線をクリックして選びます。Shift を押しながらクリックすると、複数を選んで位置をそろえられます。', '点击图中的文字或线条进行选择。按住 Shift 点击可选择多个并对齐位置。', '그림의 항목을 클릭해 선택합니다. Shift를 누른 채 클릭하면 여러 개를 선택해 위치를 맞출 수 있습니다.', 'Haga clic en un elemento de la figura. Mantenga pulsada la tecla Mayús para elegir varios y alinearlos.', 'Klicken Sie auf ein Element der Abbildung. Halten Sie die Umschalttaste gedrückt, um mehrere auszuwählen und auszurichten.', 'Cliquez sur un élément de la figure. Maintenez la touche Maj pour en choisir plusieurs et les aligner.', 'Clique em um item da figura. Segure Shift para escolher vários e alinhá-los.'],
  howTurn: ['Drag a corner of the box to resize the text, and the round handle to turn it (with Shift in steps of 15°).', '枠の角をドラッグすると文字の大きさが、丸いつまみをドラッグすると角度が変わります (Shift を押している間は 15° ごと)。', '拖动边框的角可调整文字大小，拖动圆形手柄可旋转 (按住 Shift 时以 15° 为步长)。', '상자의 모서리를 끌면 글자 크기가, 둥근 손잡이를 끌면 각도가 바뀝니다(Shift를 누르면 15°씩).', 'Arrastre una esquina del recuadro para cambiar el tamaño del texto y el control redondo para girarlo (con Mayús, en pasos de 15°).', 'Ziehen Sie an einer Ecke des Rahmens, um die Textgröße zu ändern, und am runden Griff, um den Text zu drehen (mit Umschalttaste in Schritten von 15°).', 'Faites glisser un coin du cadre pour redimensionner le texte, et la poignée ronde pour le faire pivoter (avec Maj, par pas de 15°).', 'Arraste um canto da caixa para redimensionar o texto e a alça redonda para girá-lo (com Shift, em passos de 15°).'],
  howText: ['Click where the text should start.', '文字を置く所をクリックしてください。', '点击要放置文字的位置。', '글자를 넣을 위치를 클릭하세요.', 'Haga clic donde deba empezar el texto.', 'Klicken Sie dorthin, wo der Text beginnen soll.', 'Cliquez à l’endroit où le texte doit commencer.', 'Clique onde o texto deve começar.'],
  howDraw: ['Drag from one end to the other.', '端から端までドラッグしてください。', '从一端拖动到另一端。', '한쪽 끝에서 다른 쪽 끝까지 끌어 주세요.', 'Arrastre de un extremo al otro.', 'Ziehen Sie von einem Ende zum anderen.', 'Faites glisser d’une extrémité à l’autre.', 'Arraste de uma ponta à outra.'],
  content: ['Text', '文字', '文字', '글자', 'Texto', 'Text', 'Texte', 'Texto'],
  mark: ['Mark', '記号', '符号', '기호', 'Símbolo', 'Zeichen', 'Symbole', 'Símbolo'],
  size: ['Text size (px)', '文字の大きさ (px)', '文字大小 (px)', '글자 크기 (px)', 'Tamaño del texto (px)', 'Textgröße (px)', 'Taille du texte (px)', 'Tamanho do texto (px)'],
  angle: ['Angle (°, clockwise)', '角度 (°、時計回り)', '角度 (°，顺时针)', '각도 (°, 시계 방향)', 'Ángulo (°, sentido horario)', 'Winkel (°, im Uhrzeigersinn)', 'Angle (°, sens horaire)', 'Ângulo (°, sentido horário)'],
  bold: ['Bold', '太字', '粗体', '굵게', 'Negrita', 'Fett', 'Gras', 'Negrito'],
  italic: ['Italic', '斜体', '斜体', '기울임꼴', 'Cursiva', 'Kursiv', 'Italique', 'Itálico'],
  colour: ['Colour', '色', '颜色', '색', 'Color', 'Farbe', 'Couleur', 'Cor'],
  lineWidth: ['Line width (px)', '線の太さ (px)', '线宽 (px)', '선 굵기 (px)', 'Grosor de línea (px)', 'Linienstärke (px)', 'Épaisseur du trait (px)', 'Espessura da linha (px)'],
  wholeAxis: ['Change all the labels of this axis', 'この軸の目盛りの文字をまとめて変える', '更改此坐标轴的全部刻度标签', '이 축의 눈금 글자를 모두 바꾸기', 'Cambiar todas las etiquetas de este eje', 'Alle Beschriftungen dieser Achse ändern', 'Modifier toutes les étiquettes de cet axe', 'Alterar todos os rótulos deste eixo'],
  wholeKind: ['Change all the values of this kind', 'この種類の値をまとめて変える', '更改此类的全部数值', '이 종류의 값을 모두 바꾸기', 'Cambiar todos los valores de este tipo', 'Alle Werte dieser Art ändern', 'Modifier toutes les valeurs de ce type', 'Alterar todos os valores deste tipo'],
  hide: ['Hide', '隠す', '隐藏', '숨기기', 'Ocultar', 'Ausblenden', 'Masquer', 'Ocultar'],
  hideLayer: ['Hide this whole layer', 'この種類をまとめて隠す', '隐藏整个此类', '이 종류 전체 숨기기', 'Ocultar toda esta capa', 'Diese ganze Ebene ausblenden', 'Masquer toute cette couche', 'Ocultar toda esta camada'],
  remove: ['Delete', '削除', '删除', '삭제', 'Eliminar', 'Löschen', 'Supprimer', 'Excluir'],
  dataStays: ['Marks that show the data cannot be moved or resized, so that the figure agrees with the data.', 'データを表す点や線は、図がデータと食い違わないように、動かしたり大きさを変えたりできません。', '表示数据的点和线不能移动或改变大小，以免图与数据不一致。', '데이터를 나타내는 점과 선은 그림이 데이터와 어긋나지 않도록 옮기거나 크기를 바꿀 수 없습니다.', 'Las marcas que representan datos no se pueden mover ni redimensionar, para que la figura concuerde con los datos.', 'Elemente, die Daten darstellen, lassen sich weder verschieben noch in der Größe ändern, damit die Abbildung mit den Daten übereinstimmt.', 'Les marques qui représentent les données ne peuvent être ni déplacées ni redimensionnées, afin que la figure reste conforme aux données.', 'As marcas que representam dados não podem ser movidas nem redimensionadas, para que a figura concorde com os dados.'],
  numbersStay: ['The numbers of an axis cannot be rewritten or moved, so that the scale stays true.', '軸の目盛りの数は、目盛りが正しく読めるように、書き換えや移動ができません。', '坐标轴的刻度数值不能改写或移动，以保证刻度读数正确。', '축의 눈금 숫자는 눈금을 올바르게 읽을 수 있도록 고쳐 쓰거나 옮길 수 없습니다.', 'Los números de un eje no se pueden reescribir ni mover, para que la escala siga siendo correcta.', 'Die Zahlen einer Achse lassen sich weder umschreiben noch verschieben, damit die Skala richtig bleibt.', 'Les nombres d’un axe ne peuvent être ni réécrits ni déplacés, afin que l’échelle reste exacte.', 'Os números de um eixo não podem ser reescritos nem movidos, para que a escala continue correta.'],
  resultsStay: ['The results written in the figure cannot be rewritten or moved, so that they agree with the analysis.', '図に書かれた計算結果は、分析と食い違わないように、書き換えや移動ができません。', '图中写出的分析结果不能改写或移动，以免与分析不一致。', '그림에 적힌 분석 결과는 분석과 어긋나지 않도록 고쳐 쓰거나 옮길 수 없습니다.', 'Los resultados escritos en la figura no se pueden reescribir ni mover, para que concuerden con el análisis.', 'Die in der Abbildung angegebenen Ergebnisse lassen sich weder umschreiben noch verschieben, damit sie mit der Analyse übereinstimmen.', 'Les résultats inscrits dans la figure ne peuvent être ni réécrits ni déplacés, afin qu’ils restent conformes à l’analyse.', 'Os resultados escritos na figura não podem ser reescritos nem movidos, para que concordem com a análise.'],
  align: ['Line up', '位置をそろえる', '对齐', '위치 맞춤', 'Alinear', 'Ausrichten', 'Aligner', 'Alinhar'],
  left: ['Left', '左', '左对齐', '왼쪽', 'Izquierda', 'Links', 'Gauche', 'Esquerda'],
  centre: ['Centre', '左右の中央', '水平居中', '가로 가운데', 'Centro', 'Zentriert', 'Centre', 'Centro'],
  right: ['Right', '右', '右对齐', '오른쪽', 'Derecha', 'Rechts', 'Droite', 'Direita'],
  top: ['Top', '上', '顶端对齐', '위', 'Arriba', 'Oben', 'Haut', 'Topo'],
  middle: ['Middle', '上下の中央', '垂直居中', '세로 가운데', 'Medio', 'Mittig', 'Milieu', 'Meio'],
  bottom: ['Bottom', '下', '底端对齐', '아래', 'Abajo', 'Unten', 'Bas', 'Base'],
  newText: ['Text', '文字', '文字', '글자', 'Texto', 'Text', 'Texte', 'Texto'],
  notKept: ['The edited figure is not kept in the app: save it here. The figure of the analysis stays as it was.', '編集した図はアプリに残りません。ここで保存してください。分析の結果の図は、元のままです。', '编辑后的图不会保留在应用中，请在此保存。分析结果中的图保持原样。', '편집한 그림은 앱에 남지 않으니 여기에서 저장하세요. 분석 결과의 그림은 그대로입니다.', 'La figura editada no se conserva en la aplicación: guárdela aquí. La figura del análisis queda como estaba.', 'Die bearbeitete Abbildung bleibt nicht in der App erhalten: Speichern Sie sie hier. Die Abbildung der Analyse bleibt unverändert.', 'La figure modifiée n’est pas conservée dans l’application : enregistrez-la ici. La figure de l’analyse reste telle quelle.', 'A figura editada não fica guardada no aplicativo: salve-a aqui. A figura da análise continua como estava.'],
  leaveTitle: ['Close without saving the edits?', '編集を保存せずに閉じますか？', '不保存编辑内容就关闭吗？', '편집 내용을 저장하지 않고 닫을까요?', '¿Cerrar sin guardar los cambios?', 'Ohne Speichern der Änderungen schließen?', 'Fermer sans enregistrer les modifications ?', 'Fechar sem salvar as alterações?'],
  leaveMessage: ['The edits to this figure will be lost.', 'この図の編集は失われます。', '对此图的编辑将丢失。', '이 그림의 편집 내용이 사라집니다.', 'Se perderán los cambios hechos en esta figura.', 'Die Änderungen an dieser Abbildung gehen verloren.', 'Les modifications de cette figure seront perdues.', 'As alterações feitas nesta figura serão perdidas.'],
  leave: ['Close', '閉じる', '关闭', '닫기', 'Cerrar', 'Schließen', 'Fermer', 'Fechar'],
  stay: ['Keep editing', '編集を続ける', '继续编辑', '계속 편집', 'Seguir editando', 'Weiter bearbeiten', 'Continuer à modifier', 'Continuar editando'],
};
export const FIGURE_LAYERS = {
  dot: ['Points', '点', '点', '점', 'Puntos', 'Punkte', 'Points', 'Pontos'],
  circle: ['Points', '点', '点', '점', 'Puntos', 'Punkte', 'Points', 'Pontos'],
  line: ['Line', '線', '线条', '선', 'Línea', 'Linie', 'Ligne', 'Linha'],
  link: ['Lines', '線', '连线', '연결선', 'Líneas', 'Linien', 'Lignes', 'Linhas'],
  rule: ['Straight lines', '直線', '直线', '직선', 'Líneas rectas', 'Gerade Linien', 'Lignes droites', 'Linhas retas'],
  tick: ['Short lines', '短い線', '短线', '짧은 선', 'Líneas cortas', 'Kurze Striche', 'Traits courts', 'Traços curtos'],
  bar: ['Bars', '棒', '条形', '막대', 'Barras', 'Balken', 'Barres', 'Barras'],
  rect: ['Rectangles', '長方形', '长方形', '직사각형', 'Rectángulos', 'Rechtecke', 'Rectangles', 'Retângulos'],
  cell: ['Cells', 'マス', '单元格', '칸', 'Celdas', 'Zellen', 'Cellules', 'Células'],
  area: ['Band', '帯', '色带', '띠', 'Banda', 'Band', 'Bande', 'Faixa'],
  'linear-regression': ['Regression line', '回帰直線', '回归直线', '회귀직선', 'Recta de regresión', 'Regressionsgerade', 'Droite de régression', 'Reta de regressão'],
  frame: ['Axis line', '軸の線', '坐标轴线', '축선', 'Línea del eje', 'Achsenlinie', 'Ligne d’axe', 'Linha do eixo'],
  grid: ['Grid', '格子線', '网格线', '격자선', 'Cuadrícula', 'Gitterlinien', 'Grille', 'Grade'],
  'axis tick': ['Axis ticks', '軸の目盛り', '坐标轴刻度', '축 눈금', 'Marcas del eje', 'Achsenteilstriche', 'Graduations des axes', 'Marcas dos eixos'],
  legend: ['Legend', '凡例', '图例', '범례', 'Leyenda', 'Legende', 'Légende', 'Legenda'],
  arrow: ['Arrows', '矢印', '箭头', '화살표', 'Flechas', 'Pfeile', 'Flèches', 'Setas'],
};
const OTHER_SHAPE = ['Shape', '図形', '图形', '도형', 'Forma', 'Form', 'Forme', 'Forma'];

export function figureEditorWords(locale) {
  const at = Math.max(0, LOCALES.indexOf(locale));
  const word = (key, values = {}) => FIGURE_EDITOR_WORDS[key][at].replace(/\{(\w+)\}/g, (_, name) => values[name] ?? '');
  /** The name of a layer of marks from Plot's label for it ("dot", "x-axis tick", "y-grid"). */
  word.layer = (name) => (FIGURE_LAYERS[name] ?? FIGURE_LAYERS[/-axis tick/.test(name) ? 'axis tick' : /grid/.test(name) ? 'grid' : name.split('-')[0]] ?? OTHER_SHAPE)[at];
  return word;
}
