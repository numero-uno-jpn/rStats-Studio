// Per-locale UI copy that App.vue and its composables select by locale.
// Every catalog must cover all eight locales with the same keys (tests/i18n.test.js).

export const exportRowNamesLabels = { en: 'Include source row names', ja: '元の行名を含める', zh: '包含源行名', ko: '원본 행 이름 포함', es: 'Incluir nombres de fila originales', de: 'Ursprüngliche Zeilennamen einschließen', fr: 'Inclure les noms de lignes d’origine', 'pt-BR': 'Incluir nomes originais das linhas' };

export const skipToMainLabels = { en: 'Skip to main content', ja: 'メインコンテンツへスキップ', zh: '跳至主要内容', ko: '주요 콘텐츠로 건너뛰기', es: 'Saltar al contenido principal', de: 'Zum Hauptinhalt springen', fr: 'Aller au contenu principal', 'pt-BR': 'Pular para o conteúdo principal' };

export const reportButtonLabels = { en: 'Create report', ja: 'レポート作成', zh: '创建报告', ko: '보고서 만들기', es: 'Crear informe', de: 'Bericht erstellen', fr: 'Créer un rapport', 'pt-BR': 'Criar relatório' };

export const paneResizeLabelMessages = {
  en: { left: 'Resize worksheet pane', right: 'Resize Notebook or inspector pane' },
  ja: { left: 'ワークシート幅を変更', right: 'Notebook／Inspector幅を変更' },
  zh: { left: '调整工作表窗格宽度', right: '调整Notebook或检查器宽度' },
  ko: { left: '워크시트 패널 너비 조절', right: 'Notebook 또는 검사기 너비 조절' },
  es: { left: 'Cambiar el ancho de la hoja', right: 'Cambiar el ancho del Notebook o inspector' },
  de: { left: 'Breite des Arbeitsblatts ändern', right: 'Breite von Notebook oder Inspektor ändern' },
  fr: { left: 'Redimensionner le volet feuille', right: 'Redimensionner le Notebook ou l’inspecteur' },
  'pt-BR': { left: 'Redimensionar painel da planilha', right: 'Redimensionar Notebook ou inspetor' },
};

export const paneToggleLabelMessages = {
  en: { leftHide: 'Hide worksheet pane', leftShow: 'Show worksheet pane', rightHide: 'Hide right pane', rightShow: 'Show right pane' },
  ja: { leftHide: 'ワークシートを折りたたむ', leftShow: 'ワークシートを表示', rightHide: '右ペインを折りたたむ', rightShow: '右ペインを表示' },
  zh: { leftHide: '折叠工作表窗格', leftShow: '显示工作表窗格', rightHide: '折叠右侧窗格', rightShow: '显示右侧窗格' },
  ko: { leftHide: '워크시트 패널 접기', leftShow: '워크시트 패널 표시', rightHide: '오른쪽 패널 접기', rightShow: '오른쪽 패널 표시' },
  es: { leftHide: 'Ocultar hoja', leftShow: 'Mostrar hoja', rightHide: 'Ocultar panel derecho', rightShow: 'Mostrar panel derecho' },
  de: { leftHide: 'Arbeitsblatt ausblenden', leftShow: 'Arbeitsblatt anzeigen', rightHide: 'Rechten Bereich ausblenden', rightShow: 'Rechten Bereich anzeigen' },
  fr: { leftHide: 'Masquer la feuille', leftShow: 'Afficher la feuille', rightHide: 'Masquer le volet droit', rightShow: 'Afficher le volet droit' },
  'pt-BR': { leftHide: 'Ocultar planilha', leftShow: 'Mostrar planilha', rightHide: 'Ocultar painel direito', rightShow: 'Mostrar painel direito' },
};

export const notebookCopyMessages = {
  en: { railOpen: 'Open the Research Notebook (blocks: {n})', heading: 'Research Notebook', undo: 'Undo', redo: 'Redo', history: 'Change history', noHistory: 'No changes recorded', changedRows: 'Rows changed', changedColumns: 'Columns changed', changedMetadata: 'Metadata changed', datasetReplaced: 'Dataset replaced', schemaChanged: 'Schema changed', rowOrderChanged: 'Row order changed', columnOrderChanged: 'Column order changed', dataChanged: 'Data changed', close: 'Close', title: 'Block title', comment: 'Research notes', placeholder: 'Record purpose, interpretation, limitations, or next steps…', duplicate: 'Duplicate', remove: 'Delete', up: 'Move up', down: 'Move down', drag: 'Drag to reorder', empty: 'Run an analysis to add the first Notebook block.', count: 'blocks', confirm: 'Delete this Notebook block?', copySuffix: 'copy', rerun: 'Rerun this block', stale: 'Outdated', running: 'Running', error: 'Error', latest: 'Up to date', fixed: 'Fixed', fix: 'Fix result', unfix: 'Resume live updates', compare: 'Compare with current engine', comparison: 'Engine comparison', equivalent: 'No differences detected', different: 'Differences detected', differences: 'Differences', path: 'Result path', before: 'Saved result', after: 'Current engine', compareRequiresFixed: 'Fix the result first to protect it from automatic recalculation.', absoluteDifference: 'Absolute Δ', relativeDifference: 'Relative Δ', compareUnavailable: 'This result does not contain a usable saved input snapshot.', sourceEngine: 'Source engine', currentEngine: 'Current engine', sourceStudio: 'Source Studio', currentStudio: 'Current Studio', openSource: 'Open source result', randomSeed: 'Random seed', seedUsed: 'Used for simulation', seedUnused: 'Recorded; analytic intervals do not use simulation', changedDuringRun: 'The dataset or analysis settings changed during execution. Run again.', rowFilterChanged: 'Row filter set', rowFilterCleared: 'Row filter removed' },
  ja: { railOpen: 'Research Notebook を開く ({n} 件)', heading: 'Research Notebook', undo: '元に戻す', redo: 'やり直す', history: '変更履歴', noHistory: '変更履歴はありません', changedRows: '変更行', changedColumns: '変更列', changedMetadata: '変更メタデータ', datasetReplaced: 'データセットを置換', schemaChanged: 'スキーマ変更', rowOrderChanged: '行順変更', columnOrderChanged: '列順変更', dataChanged: 'データ変更', close: '閉じる', title: 'ブロックのタイトル', comment: '研究メモ・解釈', placeholder: '目的、結果の解釈、限界、次の手順などを記録します…', duplicate: '複製', remove: '削除', up: '上へ', down: '下へ', drag: 'ドラッグして並べ替え', empty: '解析を実行すると、ここにNotebookブロックが追加されます。', count: 'ブロック', confirm: 'このNotebookブロックを削除しますか？', copySuffix: 'コピー', rerun: 'このブロックを再実行', stale: '要再計算', running: '再計算中', error: 'エラー', latest: '最新', fixed: '固定', fix: '結果を固定', unfix: 'ライブ更新に戻す', compare: '現行エンジンと比較', comparison: 'エンジン比較', equivalent: '差は検出されませんでした', different: '差が検出されました', differences: '差分', path: '結果の項目', before: '保存済み結果', after: '現行エンジン', compareRequiresFixed: '自動再計算で元の結果が変わらないよう、先に結果を固定してください。', absoluteDifference: '絶対差', relativeDifference: '相対差', compareUnavailable: 'この解析結果には、比較に使用できる保存済み入力データがありません。', sourceEngine: '元のエンジン', currentEngine: '現行エンジン', sourceStudio: '元のStudio', currentStudio: '現行Studio', openSource: '元の解析結果を開く', randomSeed: '乱数シード', seedUsed: 'シミュレーションに使用', seedUnused: '記録済み（解析的区間では未使用）', changedDuringRun: '実行中にデータまたは解析設定が変更されました。もう一度実行してください。', rowFilterChanged: '行の絞り込みを設定', rowFilterCleared: '行の絞り込みを解除' },
  zh: { railOpen: '打开研究笔记本（{n} 个块）', heading: '研究笔记本', undo: '撤销', redo: '重做', history: '更改历史', noHistory: '暂无更改记录', changedRows: '更改行', changedColumns: '更改列', changedMetadata: '更改元数据', datasetReplaced: '替换数据集', schemaChanged: '架构更改', rowOrderChanged: '行顺序更改', columnOrderChanged: '列顺序更改', dataChanged: '数据更改', close: '关闭', title: '区块标题', comment: '研究备注', placeholder: '记录研究目的、结果解释、局限性或后续步骤…', duplicate: '复制', remove: '删除', up: '上移', down: '下移', drag: '拖动以重新排序', empty: '运行分析后，结果将添加到研究笔记本。', count: '个区块', confirm: '删除此笔记本区块？', copySuffix: '副本', rerun: '重新运行此区块', stale: '需要重新计算', running: '运行中', error: '错误', latest: '最新', fixed: '已固定', fix: '固定结果', unfix: '恢复实时更新', compare: '与当前引擎比较', comparison: '引擎比较', equivalent: '未检测到差异', different: '检测到差异', differences: '差异', path: '结果路径', before: '已保存结果', after: '当前引擎', compareRequiresFixed: '请先固定结果，以防自动重新计算更改原始结果。', absoluteDifference: '绝对差', relativeDifference: '相对差', compareUnavailable: '此结果不包含可用于比较的已保存输入快照。', sourceEngine: '原始引擎', currentEngine: '当前引擎', sourceStudio: '原始Studio', currentStudio: '当前Studio', openSource: '打开原始结果', randomSeed: '随机种子', seedUsed: '用于模拟', seedUnused: '已记录；解析区间未使用模拟', changedDuringRun: '执行期间数据或分析设置发生变化。请重新运行。', rowFilterChanged: '已设置行筛选', rowFilterCleared: '已取消行筛选' },
  ko: { railOpen: '연구 노트북 열기 ({n}개 블록)', heading: 'Research Notebook', undo: '실행 취소', redo: '다시 실행', history: '변경 기록', noHistory: '기록된 변경 사항이 없습니다', changedRows: '변경된 행', changedColumns: '변경된 열', changedMetadata: '변경된 메타데이터', datasetReplaced: '데이터셋 교체', schemaChanged: '스키마 변경', rowOrderChanged: '행 순서 변경', columnOrderChanged: '열 순서 변경', dataChanged: '데이터 변경', close: '닫기', title: '블록 제목', comment: '연구 메모', placeholder: '연구 목적, 결과 해석, 한계 또는 다음 단계를 기록하세요…', duplicate: '복제', remove: '삭제', up: '위로', down: '아래로', drag: '드래그하여 순서 변경', empty: '분석을 실행하면 Notebook 블록이 추가됩니다.', count: '개 블록', confirm: '이 Notebook 블록을 삭제할까요?', copySuffix: '복사본', rerun: '이 블록 다시 실행', stale: '재계산 필요', running: '실행 중', error: '오류', latest: '최신', fixed: '고정됨', fix: '결과 고정', unfix: '실시간 업데이트 재개', compare: '현재 엔진과 비교', comparison: '엔진 비교', equivalent: '차이가 없습니다', different: '차이가 감지되었습니다', differences: '차이', path: '결과 경로', before: '저장된 결과', after: '현재 엔진', compareRequiresFixed: '자동 재계산으로 원래 결과가 바뀌지 않도록 먼저 결과를 고정하세요.', absoluteDifference: '절대 차이', relativeDifference: '상대 차이', compareUnavailable: '이 결과에는 비교에 사용할 수 있는 저장된 입력 스냅샷이 없습니다.', sourceEngine: '원본 엔진', currentEngine: '현재 엔진', sourceStudio: '원본 Studio', currentStudio: '현재 Studio', openSource: '원본 결과 열기', randomSeed: '난수 시드', seedUsed: '시뮬레이션에 사용', seedUnused: '기록됨; 해석적 구간에서는 시뮬레이션을 사용하지 않음', changedDuringRun: '실행 중 데이터 또는 분석 설정이 변경되었습니다. 다시 실행하세요.', rowFilterChanged: '행 필터 설정', rowFilterCleared: '행 필터 해제' },
  es: { railOpen: 'Abrir el cuaderno de investigación ({n} bloques)', heading: 'Cuaderno de investigación', undo: 'Deshacer', redo: 'Rehacer', history: 'Historial de cambios', noHistory: 'No hay cambios registrados', changedRows: 'Filas modificadas', changedColumns: 'Columnas modificadas', changedMetadata: 'Metadatos modificados', datasetReplaced: 'Conjunto de datos reemplazado', schemaChanged: 'Esquema modificado', rowOrderChanged: 'Orden de filas modificado', columnOrderChanged: 'Orden de columnas modificado', dataChanged: 'Datos modificados', close: 'Cerrar', title: 'Título del bloque', comment: 'Notas de investigación', placeholder: 'Registre el propósito, la interpretación, las limitaciones o los siguientes pasos…', duplicate: 'Duplicar', remove: 'Eliminar', up: 'Subir', down: 'Bajar', drag: 'Arrastrar para reordenar', empty: 'Ejecute un análisis para añadir el primer bloque.', count: 'bloques', confirm: '¿Eliminar este bloque?', copySuffix: 'copia', rerun: 'Reejecutar este bloque', stale: 'Desactualizado', running: 'En ejecución', error: 'Error', latest: 'Actualizado', fixed: 'Fijado', fix: 'Fijar resultado', unfix: 'Reanudar actualizaciones', compare: 'Comparar con el motor actual', comparison: 'Comparación del motor', equivalent: 'No se detectaron diferencias', different: 'Se detectaron diferencias', differences: 'Diferencias', path: 'Ruta del resultado', before: 'Resultado guardado', after: 'Motor actual', compareRequiresFixed: 'Fije primero el resultado para protegerlo de los recálculos automáticos.', absoluteDifference: 'Diferencia absoluta', relativeDifference: 'Diferencia relativa', compareUnavailable: 'Este resultado no contiene una instantánea de entrada guardada utilizable.', sourceEngine: 'Motor de origen', currentEngine: 'Motor actual', sourceStudio: 'Studio de origen', currentStudio: 'Studio actual', openSource: 'Abrir resultado de origen', randomSeed: 'Semilla aleatoria', seedUsed: 'Usada para la simulación', seedUnused: 'Registrada; los intervalos analíticos no usan simulación', changedDuringRun: 'Los datos o la configuración cambiaron durante la ejecución. Vuelva a ejecutar.', rowFilterChanged: 'Filtro de filas establecido', rowFilterCleared: 'Filtro de filas quitado' },
  de: { railOpen: 'Forschungsnotizbuch öffnen ({n} Blöcke)', heading: 'Research-Notizbuch', undo: 'Rückgängig', redo: 'Wiederholen', history: 'Änderungsverlauf', noHistory: 'Keine Änderungen gespeichert', changedRows: 'Geänderte Zeilen', changedColumns: 'Geänderte Spalten', changedMetadata: 'Geänderte Metadaten', datasetReplaced: 'Datensatz ersetzt', schemaChanged: 'Schema geändert', rowOrderChanged: 'Zeilenreihenfolge geändert', columnOrderChanged: 'Spaltenreihenfolge geändert', dataChanged: 'Daten geändert', close: 'Schließen', title: 'Blocktitel', comment: 'Forschungsnotizen', placeholder: 'Zweck, Interpretation, Einschränkungen oder nächste Schritte festhalten…', duplicate: 'Duplizieren', remove: 'Löschen', up: 'Nach oben', down: 'Nach unten', drag: 'Zum Neuordnen ziehen', empty: 'Führen Sie eine Analyse aus, um den ersten Block hinzuzufügen.', count: 'Blöcke', confirm: 'Diesen Notizbuchblock löschen?', copySuffix: 'Kopie', rerun: 'Diesen Block erneut ausführen', stale: 'Veraltet', running: 'Wird ausgeführt', error: 'Fehler', latest: 'Aktuell', fixed: 'Fixiert', fix: 'Ergebnis fixieren', unfix: 'Live-Aktualisierung fortsetzen', compare: 'Mit aktueller Engine vergleichen', comparison: 'Engine-Vergleich', equivalent: 'Keine Unterschiede erkannt', different: 'Unterschiede erkannt', differences: 'Unterschiede', path: 'Ergebnispfad', before: 'Gespeichertes Ergebnis', after: 'Aktuelle Engine', compareRequiresFixed: 'Fixieren Sie zuerst das Ergebnis, damit es nicht automatisch neu berechnet wird.', absoluteDifference: 'Absolute Differenz', relativeDifference: 'Relative Differenz', compareUnavailable: 'Dieses Ergebnis enthält keinen verwendbaren gespeicherten Eingabe-Snapshot.', sourceEngine: 'Ursprüngliche Engine', currentEngine: 'Aktuelle Engine', sourceStudio: 'Ursprüngliches Studio', currentStudio: 'Aktuelles Studio', openSource: 'Ursprüngliches Ergebnis öffnen', randomSeed: 'Zufalls-Seed', seedUsed: 'Für Simulation verwendet', seedUnused: 'Gespeichert; analytische Intervalle benötigen keine Simulation', changedDuringRun: 'Daten oder Einstellungen wurden während der Ausführung geändert. Bitte erneut ausführen.', rowFilterChanged: 'Zeilenfilter gesetzt', rowFilterCleared: 'Zeilenfilter entfernt' },
  fr: { railOpen: 'Ouvrir le carnet de recherche ({n} blocs)', heading: 'Carnet de recherche', undo: 'Annuler', redo: 'Rétablir', history: 'Historique des modifications', noHistory: 'Aucune modification enregistrée', changedRows: 'Lignes modifiées', changedColumns: 'Colonnes modifiées', changedMetadata: 'Métadonnées modifiées', datasetReplaced: 'Jeu de données remplacé', schemaChanged: 'Schéma modifié', rowOrderChanged: 'Ordre des lignes modifié', columnOrderChanged: 'Ordre des colonnes modifié', dataChanged: 'Données modifiées', close: 'Fermer', title: 'Titre du bloc', comment: 'Notes de recherche', placeholder: 'Consignez l’objectif, l’interprétation, les limites ou les prochaines étapes…', duplicate: 'Dupliquer', remove: 'Supprimer', up: 'Monter', down: 'Descendre', drag: 'Faire glisser pour réorganiser', empty: 'Exécutez une analyse pour ajouter le premier bloc.', count: 'blocs', confirm: 'Supprimer ce bloc du carnet ?', copySuffix: 'copie', rerun: 'Relancer ce bloc', stale: 'Obsolète', running: 'En cours', error: 'Erreur', latest: 'À jour', fixed: 'Figé', fix: 'Figer le résultat', unfix: 'Reprendre les mises à jour', compare: 'Comparer avec le moteur actuel', comparison: 'Comparaison du moteur', equivalent: 'Aucune différence détectée', different: 'Des différences ont été détectées', differences: 'Différences', path: 'Chemin du résultat', before: 'Résultat enregistré', after: 'Moteur actuel', compareRequiresFixed: 'Figez d’abord le résultat pour le protéger des recalculs automatiques.', absoluteDifference: 'Différence absolue', relativeDifference: 'Différence relative', compareUnavailable: 'Ce résultat ne contient aucun instantané d’entrée enregistré utilisable.', sourceEngine: 'Moteur d’origine', currentEngine: 'Moteur actuel', sourceStudio: 'Studio d’origine', currentStudio: 'Studio actuel', openSource: 'Ouvrir le résultat d’origine', randomSeed: 'Graine aléatoire', seedUsed: 'Utilisée pour la simulation', seedUnused: 'Enregistrée ; les intervalles analytiques ne nécessitent pas de simulation', changedDuringRun: 'Les données ou les paramètres ont changé pendant l’exécution. Relancez l’analyse.', rowFilterChanged: 'Filtre de lignes défini', rowFilterCleared: 'Filtre de lignes retiré' },
  'pt-BR': { railOpen: 'Abrir o caderno de pesquisa ({n} blocos)', heading: 'Caderno de pesquisa', undo: 'Desfazer', redo: 'Refazer', history: 'Histórico de alterações', noHistory: 'Nenhuma alteração registrada', changedRows: 'Linhas alteradas', changedColumns: 'Colunas alteradas', changedMetadata: 'Metadados alterados', datasetReplaced: 'Conjunto de dados substituído', schemaChanged: 'Esquema alterado', rowOrderChanged: 'Ordem das linhas alterada', columnOrderChanged: 'Ordem das colunas alterada', dataChanged: 'Dados alterados', close: 'Fechar', title: 'Título do bloco', comment: 'Notas de pesquisa', placeholder: 'Registre objetivo, interpretação, limitações ou próximas etapas…', duplicate: 'Duplicar', remove: 'Excluir', up: 'Mover para cima', down: 'Mover para baixo', drag: 'Arraste para reordenar', empty: 'Execute uma análise para adicionar o primeiro bloco.', count: 'blocos', confirm: 'Excluir este bloco do caderno?', copySuffix: 'cópia', rerun: 'Executar este bloco novamente', stale: 'Desatualizado', running: 'Em execução', error: 'Erro', latest: 'Atualizado', fixed: 'Fixado', fix: 'Fixar resultado', unfix: 'Retomar atualizações', compare: 'Comparar com o mecanismo atual', comparison: 'Comparação do mecanismo', equivalent: 'Nenhuma diferença detectada', different: 'Diferenças detectadas', differences: 'Diferenças', path: 'Caminho do resultado', before: 'Resultado salvo', after: 'Mecanismo atual', compareRequiresFixed: 'Fixe primeiro o resultado para protegê-lo de recálculos automáticos.', absoluteDifference: 'Diferença absoluta', relativeDifference: 'Diferença relativa', compareUnavailable: 'Este resultado não contém um instantâneo de entrada salvo utilizável.', sourceEngine: 'Mecanismo de origem', currentEngine: 'Mecanismo atual', sourceStudio: 'Studio de origem', currentStudio: 'Studio atual', openSource: 'Abrir resultado de origem', randomSeed: 'Semente aleatória', seedUsed: 'Usada na simulação', seedUnused: 'Registrada; intervalos analíticos não usam simulação', changedDuringRun: 'Os dados ou as configurações mudaram durante a execução. Execute novamente.', rowFilterChanged: 'Filtro de linhas definido', rowFilterCleared: 'Filtro de linhas removido' },
};

export const provenanceLabelMessages = {
  en: { title: 'Import provenance', sourceName: 'Source variable', sourceType: 'Source type', format: 'Source format', valueLabels: 'Value labels', valueLabelsNote: 'Original source labels are shown as metadata; editing a cell does not rewrite this mapping.', missingTags: 'Tagged missing values', cellNotes: 'Cell-level source annotations', rowNames: 'Original row names', row: 'Row', more: 'Additional annotations not shown' },
  ja: { title: 'インポート元情報', sourceName: '元の変数名', sourceType: '元の型', format: '元の形式', valueLabels: '値ラベル', valueLabelsNote: '元ファイルのラベル情報です。セルを編集しても、この対応表は変更されません。', missingTags: 'タグ付き欠損値', cellNotes: 'セル単位の元データ注釈', rowNames: '元の行名', row: '行', more: '以下の注釈は省略されています' },
  zh: { title: '导入来源信息', sourceName: '源变量名', sourceType: '源类型', format: '源格式', valueLabels: '值标签', valueLabelsNote: '显示的是源文件标签元数据；编辑单元格不会更改此映射。', missingTags: '带标签的缺失值', cellNotes: '单元格来源注释', rowNames: '原始行名', row: '行', more: '其余注释未显示' },
  ko: { title: '가져오기 출처 정보', sourceName: '원본 변수명', sourceType: '원본 유형', format: '원본 형식', valueLabels: '값 레이블', valueLabelsNote: '원본 파일의 레이블 메타데이터입니다. 셀을 편집해도 이 매핑은 변경되지 않습니다.', missingTags: '태그가 있는 결측값', cellNotes: '셀별 원본 주석', rowNames: '원본 행 이름', row: '행', more: '나머지 주석은 표시되지 않음' },
  es: { title: 'Procedencia de importación', sourceName: 'Variable de origen', sourceType: 'Tipo de origen', format: 'Formato de origen', valueLabels: 'Etiquetas de valores', valueLabelsNote: 'Se muestran las etiquetas originales; editar una celda no modifica esta correspondencia.', missingTags: 'Valores ausentes etiquetados', cellNotes: 'Anotaciones de origen por celda', rowNames: 'Nombres de fila originales', row: 'Fila', more: 'No se muestran las anotaciones restantes' },
  de: { title: 'Importherkunft', sourceName: 'Quellvariable', sourceType: 'Quelltyp', format: 'Quellformat', valueLabels: 'Wertelabels', valueLabelsNote: 'Dies sind ursprüngliche Quellmetadaten; Zelländerungen ändern diese Zuordnung nicht.', missingTags: 'Markierte fehlende Werte', cellNotes: 'Zellbezogene Quellenhinweise', rowNames: 'Ursprüngliche Zeilennamen', row: 'Zeile', more: 'Weitere Hinweise werden nicht angezeigt' },
  fr: { title: 'Provenance de l’importation', sourceName: 'Variable source', sourceType: 'Type source', format: 'Format source', valueLabels: 'Étiquettes de valeurs', valueLabelsNote: 'Les étiquettes d’origine sont des métadonnées ; modifier une cellule ne change pas cette correspondance.', missingTags: 'Valeurs manquantes balisées', cellNotes: 'Annotations source par cellule', rowNames: 'Noms de lignes d’origine', row: 'Ligne', more: 'Les autres annotations ne sont pas affichées' },
  'pt-BR': { title: 'Proveniência da importação', sourceName: 'Variável de origem', sourceType: 'Tipo de origem', format: 'Formato de origem', valueLabels: 'Rótulos de valores', valueLabelsNote: 'Os rótulos originais são metadados; editar uma célula não altera esse mapeamento.', missingTags: 'Valores ausentes identificados', cellNotes: 'Anotações de origem por célula', rowNames: 'Nomes originais das linhas', row: 'Linha', more: 'As demais anotações não são exibidas' },
};

export const dataPaneToggleLabelMessages = {
  en: { expand: 'Expand data area', restore: 'Restore three panes' },
  ja: { expand: 'データ領域を拡大', restore: '3ペイン表示に戻す' },
  zh: { expand: '展开数据区域', restore: '恢复三栏视图' },
  ko: { expand: '데이터 영역 확대', restore: '3개 패널로 복원' },
  es: { expand: 'Ampliar área de datos', restore: 'Restaurar tres paneles' },
  de: { expand: 'Datenbereich erweitern', restore: 'Drei Bereiche wiederherstellen' },
  fr: { expand: 'Agrandir la zone de données', restore: 'Rétablir les trois volets' },
  'pt-BR': { expand: 'Expandir área de dados', restore: 'Restaurar três painéis' },
};

export const importReaderLabelMessages = {
  en: { common: 'Common reader options', delimiter: 'Delimiter', automatic: 'Automatic', comma: 'Comma', semicolon: 'Semicolon', tab: 'Tab', encoding: 'Text encoding', rowNames: 'Row-name column (0 = none)', dates: 'Date handling', iso: 'ISO text', number: 'Numeric dates', userNa: 'Retain user-missing codes' },
  ja: { common: '基本的な読み込み設定', delimiter: '区切り文字', automatic: '自動', comma: 'カンマ', semicolon: 'セミコロン', tab: 'タブ', encoding: '文字コード', rowNames: '行名の列（0は無効）', dates: '日付の扱い', iso: 'ISO形式の文字列', number: '数値日付', userNa: 'ユーザー欠損コードを保持' },
  zh: { common: '常用读取选项', delimiter: '分隔符', automatic: '自动', comma: '逗号', semicolon: '分号', tab: '制表符', encoding: '文本编码', rowNames: '行名列（0表示无）', dates: '日期处理', iso: 'ISO文本', number: '数值日期', userNa: '保留用户缺失代码' },
  ko: { common: '일반 읽기 옵션', delimiter: '구분자', automatic: '자동', comma: '쉼표', semicolon: '세미콜론', tab: '탭', encoding: '텍스트 인코딩', rowNames: '행 이름 열 (0은 없음)', dates: '날짜 처리', iso: 'ISO 텍스트', number: '숫자 날짜', userNa: '사용자 결측 코드 유지' },
  es: { common: 'Opciones habituales de lectura', delimiter: 'Delimitador', automatic: 'Automático', comma: 'Coma', semicolon: 'Punto y coma', tab: 'Tabulación', encoding: 'Codificación de texto', rowNames: 'Columna de nombres de fila (0 = ninguna)', dates: 'Tratamiento de fechas', iso: 'Texto ISO', number: 'Fechas numéricas', userNa: 'Conservar códigos de valores ausentes definidos por el usuario' },
  de: { common: 'Häufige Leseoptionen', delimiter: 'Trennzeichen', automatic: 'Automatisch', comma: 'Komma', semicolon: 'Semikolon', tab: 'Tabulator', encoding: 'Textkodierung', rowNames: 'Spalte für Zeilennamen (0 = keine)', dates: 'Datumsbehandlung', iso: 'ISO-Text', number: 'Numerische Datumswerte', userNa: 'Benutzerdefinierte Fehlwertcodes beibehalten' },
  fr: { common: 'Options de lecture courantes', delimiter: 'Délimiteur', automatic: 'Automatique', comma: 'Virgule', semicolon: 'Point-virgule', tab: 'Tabulation', encoding: 'Encodage du texte', rowNames: 'Colonne des noms de lignes (0 = aucune)', dates: 'Traitement des dates', iso: 'Texte ISO', number: 'Dates numériques', userNa: 'Conserver les codes de valeurs manquantes utilisateur' },
  'pt-BR': { common: 'Opções comuns de leitura', delimiter: 'Delimitador', automatic: 'Automático', comma: 'Vírgula', semicolon: 'Ponto e vírgula', tab: 'Tabulação', encoding: 'Codificação de texto', rowNames: 'Coluna de nomes das linhas (0 = nenhuma)', dates: 'Tratamento de datas', iso: 'Texto ISO', number: 'Datas numéricas', userNa: 'Manter códigos de valores ausentes definidos pelo usuário' },
};

// Announced through an aria-live region when the user runs an analysis.
export const runStatusMessages = {
  en: { running: 'Running the analysis…', done: 'Results updated.' },
  ja: { running: '分析を実行しています…', done: '結果を更新しました。' },
  zh: { running: '正在运行分析…', done: '结果已更新。' },
  ko: { running: '분석을 실행하고 있습니다…', done: '결과가 업데이트되었습니다.' },
  es: { running: 'Ejecutando el análisis…', done: 'Resultados actualizados.' },
  de: { running: 'Analyse wird ausgeführt…', done: 'Ergebnisse aktualisiert.' },
  fr: { running: 'Analyse en cours…', done: 'Résultats mis à jour.' },
  'pt-BR': { running: 'Executando a análise…', done: 'Resultados atualizados.' },
};

// Row filter bar in the data pane (components/RowFilterBar.vue). {n}, {total}, {position}, {detail} are filled in.
export const rowFilterMessages = {
  en: {
    title: 'Rows to analyse', help: 'Write a condition in R style. Only rows where it is TRUE are used by every analysis; the data are not changed. Example: age >= 40 & group == "Treatment"',
    apply: 'Apply', clear: 'Use all rows', preview: 'Matches {n} of {total} rows', active: 'Filtered: {n} of {total} rows',
    columns: 'Columns', operators: 'Operators', valuesOf: 'Values of', insertHelp: 'Click to insert at the cursor',
    errorAt: 'Near character {position}: ',
    empty: 'Write a condition.', unterminatedString: 'a text value is missing its closing quote.', unterminatedBacktick: 'a column name is missing its closing backtick (`).', unexpectedCharacter: '"{detail}" cannot be used here.', unexpectedToken: '"{detail}" is not expected here.', unexpectedEnd: 'the condition ends too early.', expectedClosingParenthesis: 'a closing parenthesis ")" is missing.', unknownFunction: '"{detail}" is not available. Available: c(), is.na(), log(), log10(), exp(), sqrt(), abs(), round(), as.numeric(), ifelse().', unknownColumn: 'there is no column "{detail}". Names with spaces or symbols need backticks: `name`.', wrongArgumentCount: '{detail}() has the wrong number of values.', chainedComparison: 'comparisons cannot be chained. Write a < x & x < b.', notLogical: 'the condition must be TRUE or FALSE for each row (for example, compare a column with a value).', notNumeric: 'arithmetic needs numbers.', vectorNotAllowed: 'c(...) can only be used with %in%.',
  },
  ja: {
    title: '解析に使う行', help: 'R の書き方で条件を書きます。条件が TRUE の行だけを、すべての分析で使います。データそのものは変更しません。例: age >= 40 & group == "Treatment"',
    apply: '適用', clear: 'すべての行を使う', preview: '該当 {n} / 全 {total} 行', active: '絞り込み中: {n} / {total} 行',
    columns: '列', operators: '演算子', valuesOf: '値の一覧', insertHelp: 'クリックするとカーソルの位置に挿入します',
    errorAt: '{position} 文字目付近: ',
    empty: '条件を書いてください。', unterminatedString: '文字の値の閉じる引用符がありません。', unterminatedBacktick: '列名の閉じるバッククォート (`) がありません。', unexpectedCharacter: '「{detail}」はここでは使えません。', unexpectedToken: '「{detail}」はここに書けません。', unexpectedEnd: '条件が途中で終わっています。', expectedClosingParenthesis: '閉じかっこ「)」がありません。', unknownFunction: '「{detail}」は使えません。使える関数: c(), is.na(), log(), log10(), exp(), sqrt(), abs(), round(), as.numeric(), ifelse()。', unknownColumn: '列「{detail}」はありません。空白や記号を含む列名はバッククォートで囲んでください (`列名`)。', wrongArgumentCount: '{detail}() に渡す値の数が合いません。', chainedComparison: '比較はつなげられません。a < x & x < b のように書いてください。', notLogical: '条件は行ごとに TRUE か FALSE になる必要があります (列と値を比べるなど)。', notNumeric: '計算には数値が必要です。', vectorNotAllowed: 'c(...) は %in% と一緒にしか使えません。',
  },
  zh: {
    title: '用于分析的行', help: '用 R 的写法编写条件。所有分析只使用条件为 TRUE 的行；数据本身不会被修改。例：age >= 40 & group == "Treatment"',
    apply: '应用', clear: '使用所有行', preview: '符合 {n} / 共 {total} 行', active: '已筛选：{n} / {total} 行',
    columns: '列', operators: '运算符', valuesOf: '取值', insertHelp: '点击后插入到光标位置',
    errorAt: '第 {position} 个字符附近：',
    empty: '请编写条件。', unterminatedString: '文本值缺少结束引号。', unterminatedBacktick: '列名缺少结束反引号 (`)。', unexpectedCharacter: '“{detail}”不能在此使用。', unexpectedToken: '此处不应出现“{detail}”。', unexpectedEnd: '条件提前结束。', expectedClosingParenthesis: '缺少右括号“)”。', unknownFunction: '不能使用“{detail}”。可用函数：c(), is.na(), log(), log10(), exp(), sqrt(), abs(), round(), as.numeric(), ifelse()。', unknownColumn: '没有名为“{detail}”的列。含空格或符号的列名需用反引号括起来：`列名`。', wrongArgumentCount: '{detail}() 的参数个数不正确。', chainedComparison: '比较不能连写。请写成 a < x & x < b。', notLogical: '条件必须对每一行为 TRUE 或 FALSE（例如将列与值比较）。', notNumeric: '计算需要数值。', vectorNotAllowed: 'c(...) 只能与 %in% 一起使用。',
  },
  ko: {
    title: '분석에 사용할 행', help: 'R 방식으로 조건을 씁니다. 조건이 TRUE인 행만 모든 분석에 사용하며, 데이터 자체는 바꾸지 않습니다. 예: age >= 40 & group == "Treatment"',
    apply: '적용', clear: '모든 행 사용', preview: '해당 {n} / 전체 {total}행', active: '필터 적용 중: {n} / {total}행',
    columns: '열', operators: '연산자', valuesOf: '값 목록', insertHelp: '클릭하면 커서 위치에 넣습니다',
    errorAt: '{position}번째 문자 부근: ',
    empty: '조건을 쓰세요.', unterminatedString: '문자 값의 닫는 따옴표가 없습니다.', unterminatedBacktick: '열 이름의 닫는 백틱(`)이 없습니다.', unexpectedCharacter: '“{detail}”은(는) 여기에서 쓸 수 없습니다.', unexpectedToken: '“{detail}”은(는) 여기에 올 수 없습니다.', unexpectedEnd: '조건이 도중에 끝났습니다.', expectedClosingParenthesis: '닫는 괄호 “)”가 없습니다.', unknownFunction: '“{detail}”은(는) 쓸 수 없습니다. 쓸 수 있는 함수: c(), is.na(), log(), log10(), exp(), sqrt(), abs(), round(), as.numeric(), ifelse().', unknownColumn: '“{detail}” 열이 없습니다. 공백이나 기호가 있는 열 이름은 백틱으로 감싸세요: `열 이름`.', wrongArgumentCount: '{detail}()에 넣은 값의 개수가 맞지 않습니다.', chainedComparison: '비교를 이어 쓸 수 없습니다. a < x & x < b처럼 쓰세요.', notLogical: '조건은 행마다 TRUE 또는 FALSE여야 합니다(예: 열과 값을 비교).', notNumeric: '계산에는 숫자가 필요합니다.', vectorNotAllowed: 'c(...)는 %in%과 함께만 쓸 수 있습니다.',
  },
  es: {
    title: 'Filas que se analizan', help: 'Escriba una condición al estilo de R. Todos los análisis usan solo las filas donde es TRUE; los datos no se modifican. Ejemplo: age >= 40 & group == "Treatment"',
    apply: 'Aplicar', clear: 'Usar todas las filas', preview: 'Coinciden {n} de {total} filas', active: 'Filtrado: {n} de {total} filas',
    columns: 'Columnas', operators: 'Operadores', valuesOf: 'Valores de', insertHelp: 'Haga clic para insertar en el cursor',
    errorAt: 'Cerca del carácter {position}: ',
    empty: 'Escriba una condición.', unterminatedString: 'falta la comilla de cierre de un texto.', unterminatedBacktick: 'falta la comilla invertida (`) de cierre de un nombre de columna.', unexpectedCharacter: 'no se puede usar «{detail}» aquí.', unexpectedToken: 'no se espera «{detail}» aquí.', unexpectedEnd: 'la condición termina antes de tiempo.', expectedClosingParenthesis: 'falta un paréntesis de cierre «)».', unknownFunction: '«{detail}» no está disponible. Disponibles: c(), is.na(), log(), log10(), exp(), sqrt(), abs(), round(), as.numeric(), ifelse().', unknownColumn: 'no existe la columna «{detail}». Los nombres con espacios o símbolos van entre comillas invertidas: `nombre`.', wrongArgumentCount: '{detail}() tiene un número de valores incorrecto.', chainedComparison: 'las comparaciones no se pueden encadenar. Escriba a < x & x < b.', notLogical: 'la condición debe ser TRUE o FALSE en cada fila (por ejemplo, compare una columna con un valor).', notNumeric: 'el cálculo necesita números.', vectorNotAllowed: 'c(...) solo se puede usar con %in%.',
  },
  de: {
    title: 'Auszuwertende Zeilen', help: 'Schreiben Sie eine Bedingung im R-Stil. Alle Analysen verwenden nur Zeilen, in denen sie TRUE ist; die Daten selbst bleiben unverändert. Beispiel: age >= 40 & group == "Treatment"',
    apply: 'Anwenden', clear: 'Alle Zeilen verwenden', preview: '{n} von {total} Zeilen erfüllen die Bedingung', active: 'Gefiltert: {n} von {total} Zeilen',
    columns: 'Spalten', operators: 'Operatoren', valuesOf: 'Werte von', insertHelp: 'Klicken, um an der Cursorposition einzufügen',
    errorAt: 'Bei Zeichen {position}: ',
    empty: 'Schreiben Sie eine Bedingung.', unterminatedString: 'einem Textwert fehlt das schließende Anführungszeichen.', unterminatedBacktick: 'einem Spaltennamen fehlt der schließende Backtick (`).', unexpectedCharacter: '„{detail}“ kann hier nicht verwendet werden.', unexpectedToken: '„{detail}“ ist hier nicht erwartet.', unexpectedEnd: 'die Bedingung endet zu früh.', expectedClosingParenthesis: 'eine schließende Klammer „)“ fehlt.', unknownFunction: '„{detail}“ ist nicht verfügbar. Verfügbar: c(), is.na(), log(), log10(), exp(), sqrt(), abs(), round(), as.numeric(), ifelse().', unknownColumn: 'es gibt keine Spalte „{detail}“. Namen mit Leerzeichen oder Symbolen gehören in Backticks: `Name`.', wrongArgumentCount: '{detail}() hat die falsche Anzahl von Werten.', chainedComparison: 'Vergleiche lassen sich nicht verketten. Schreiben Sie a < x & x < b.', notLogical: 'die Bedingung muss für jede Zeile TRUE oder FALSE sein (z. B. eine Spalte mit einem Wert vergleichen).', notNumeric: 'Rechnen erfordert Zahlen.', vectorNotAllowed: 'c(...) ist nur zusammen mit %in% möglich.',
  },
  fr: {
    title: 'Lignes à analyser', help: 'Écrivez une condition à la manière de R. Toutes les analyses n’utilisent que les lignes où elle vaut TRUE ; les données ne sont pas modifiées. Exemple : age >= 40 & group == "Treatment"',
    apply: 'Appliquer', clear: 'Utiliser toutes les lignes', preview: '{n} lignes sur {total} correspondent', active: 'Filtré : {n} lignes sur {total}',
    columns: 'Colonnes', operators: 'Opérateurs', valuesOf: 'Valeurs de', insertHelp: 'Cliquez pour insérer au curseur',
    errorAt: 'Vers le caractère {position} : ',
    empty: 'Écrivez une condition.', unterminatedString: 'il manque le guillemet fermant d’un texte.', unterminatedBacktick: 'il manque l’accent grave (`) fermant d’un nom de colonne.', unexpectedCharacter: '« {detail} » ne peut pas être utilisé ici.', unexpectedToken: '« {detail} » n’est pas attendu ici.', unexpectedEnd: 'la condition se termine trop tôt.', expectedClosingParenthesis: 'il manque une parenthèse fermante « ) ».', unknownFunction: '« {detail} » n’est pas disponible. Disponibles : c(), is.na(), log(), log10(), exp(), sqrt(), abs(), round(), as.numeric(), ifelse().', unknownColumn: 'il n’y a pas de colonne « {detail} ». Les noms avec espaces ou symboles s’écrivent entre accents graves : `nom`.', wrongArgumentCount: '{detail}() n’a pas le bon nombre de valeurs.', chainedComparison: 'les comparaisons ne peuvent pas s’enchaîner. Écrivez a < x & x < b.', notLogical: 'la condition doit valoir TRUE ou FALSE pour chaque ligne (par exemple, comparer une colonne à une valeur).', notNumeric: 'le calcul nécessite des nombres.', vectorNotAllowed: 'c(...) ne s’utilise qu’avec %in%.',
  },
  'pt-BR': {
    title: 'Linhas a analisar', help: 'Escreva uma condição no estilo do R. Todas as análises usam só as linhas em que ela é TRUE; os dados não são alterados. Exemplo: age >= 40 & group == "Treatment"',
    apply: 'Aplicar', clear: 'Usar todas as linhas', preview: '{n} de {total} linhas atendem', active: 'Filtrado: {n} de {total} linhas',
    columns: 'Colunas', operators: 'Operadores', valuesOf: 'Valores de', insertHelp: 'Clique para inserir no cursor',
    errorAt: 'Perto do caractere {position}: ',
    empty: 'Escreva uma condição.', unterminatedString: 'falta a aspa de fechamento de um texto.', unterminatedBacktick: 'falta a crase (`) de fechamento de um nome de coluna.', unexpectedCharacter: '“{detail}” não pode ser usado aqui.', unexpectedToken: '“{detail}” não é esperado aqui.', unexpectedEnd: 'a condição termina cedo demais.', expectedClosingParenthesis: 'falta um parêntese de fechamento “)”.', unknownFunction: '“{detail}” não está disponível. Disponíveis: c(), is.na(), log(), log10(), exp(), sqrt(), abs(), round(), as.numeric(), ifelse().', unknownColumn: 'não existe a coluna “{detail}”. Nomes com espaços ou símbolos ficam entre crases: `nome`.', wrongArgumentCount: '{detail}() tem o número de valores errado.', chainedComparison: 'as comparações não podem ser encadeadas. Escreva a < x & x < b.', notLogical: 'a condição deve ser TRUE ou FALSE em cada linha (por exemplo, compare uma coluna com um valor).', notNumeric: 'o cálculo precisa de números.', vectorNotAllowed: 'c(...) só pode ser usado com %in%.',
  },
};

// Shared wording of the toast and dialog hosts (components/AppToastHost.vue, AppDialogHost.vue).
export const uiMessages = {
  en: { deleted: 'Deleted', ok: 'OK', cancel: 'Cancel', confirmTitle: 'Please confirm', dismiss: 'Close this message', delete: 'Delete', undo: 'Undo', storageUnavailable: 'Browser storage is full or unavailable. Export the project to keep your work.' },
  ja: { deleted: '削除しました', ok: 'OK', cancel: 'キャンセル', confirmTitle: '確認してください', dismiss: 'このメッセージを閉じる', delete: '削除', undo: '元に戻す', storageUnavailable: 'ブラウザの保存領域がいっぱいか、使えません。作業を残すにはプロジェクトを書き出してください。' },
  zh: { deleted: '已删除', ok: '确定', cancel: '取消', confirmTitle: '请确认', dismiss: '关闭此消息', delete: '删除', undo: '撤销', storageUnavailable: '浏览器存储已满或不可用。请导出项目以保存工作。' },
  ko: { deleted: '삭제했습니다', ok: '확인', cancel: '취소', confirmTitle: '확인해 주세요', dismiss: '이 메시지 닫기', delete: '삭제', undo: '실행 취소', storageUnavailable: '브라우저 저장 공간이 가득 찼거나 사용할 수 없습니다. 작업을 보존하려면 프로젝트를 내보내세요.' },
  es: { deleted: 'Eliminado', ok: 'Aceptar', cancel: 'Cancelar', confirmTitle: 'Confirme, por favor', dismiss: 'Cerrar este mensaje', delete: 'Eliminar', undo: 'Deshacer', storageUnavailable: 'El almacenamiento del navegador está lleno o no está disponible. Exporte el proyecto para conservar su trabajo.' },
  de: { deleted: 'Gelöscht', ok: 'OK', cancel: 'Abbrechen', confirmTitle: 'Bitte bestätigen', dismiss: 'Diese Meldung schließen', delete: 'Löschen', undo: 'Rückgängig', storageUnavailable: 'Der Browserspeicher ist voll oder nicht verfügbar. Exportieren Sie das Projekt, um Ihre Arbeit zu sichern.' },
  fr: { deleted: 'Supprimé', ok: 'OK', cancel: 'Annuler', confirmTitle: 'Veuillez confirmer', dismiss: 'Fermer ce message', delete: 'Supprimer', undo: 'Annuler l’action', storageUnavailable: 'Le stockage du navigateur est plein ou indisponible. Exportez le projet pour conserver votre travail.' },
  'pt-BR': { deleted: 'Excluído', ok: 'OK', cancel: 'Cancelar', confirmTitle: 'Confirme, por favor', dismiss: 'Fechar esta mensagem', delete: 'Excluir', undo: 'Desfazer', storageUnavailable: 'O armazenamento do navegador está cheio ou indisponível. Exporte o projeto para manter seu trabalho.' },
};

// Variable details: user-defined missing values, category order, columns not used.
export const variableDefinitionMessages = {
  en: {
    missingTitle: 'Missing values', missingHelp: 'Values listed here are treated as missing in every analysis. The data are not changed.',
    codeInput: 'Value treated as missing', codePlaceholder: 'e.g. -99', add: 'Add', remove: 'Remove', suggested: 'Found in this column:',
    rangeTitle: 'Numeric range treated as missing', rangeLow: 'From', rangeHigh: 'To', applyRange: 'Set range', clearRange: 'Clear range', rangeInvalid: 'Enter two numbers with From ≤ To.',
    blankCount: 'Blank cells', userMissingCount: 'Treated as missing',
    levelsTitle: 'Category order', levelsHelp: 'The first category is the reference. Drag, or use the arrows (Alt+↑/↓ on a focused row).',
    moveUp: 'Move up', moveDown: 'Move down', notObserved: 'not in the data', resetLevels: 'Use data order', tooManyLevels: 'This column has {n} distinct values; category order is available for up to {max}.',
    excludedTitle: 'Columns not used', excludedHelp: 'Hidden from the worksheet and the analysis variable lists. The data are kept.', excludedFind: 'Find a column', excludedShowAll: 'Show all columns', excludedNone: 'All columns are used.', excludedSummary: '{n} hidden',
  },
  ja: {
    missingTitle: '欠損値', missingHelp: 'ここに挙げた値は、すべての分析で欠損として扱います。データは書き換えません。',
    codeInput: '欠損とみなす値', codePlaceholder: '例: -99', add: '追加', remove: '削除', suggested: 'この列にある値:',
    rangeTitle: '欠損とみなす数値の範囲', rangeLow: '下限', rangeHigh: '上限', applyRange: '範囲を設定', clearRange: '範囲を解除', rangeInvalid: '下限 ≤ 上限 となる 2 つの数値を入力してください。',
    blankCount: '空のセル', userMissingCount: '欠損とみなした値',
    levelsTitle: 'カテゴリの順序', levelsHelp: '先頭のカテゴリが基準になります。ドラッグか矢印で並べ替えます (行にフォーカスして Alt+↑/↓ でも可)。',
    moveUp: '上へ', moveDown: '下へ', notObserved: 'データにない', resetLevels: 'データの順に戻す', tooManyLevels: 'この列には {n} 種類の値があります。カテゴリの順序は {max} 種類まで指定できます。',
    excludedTitle: '使わない列', excludedHelp: 'ワークシートと分析の変数一覧に表示しません。データは残ります。', excludedFind: '列を検索', excludedShowAll: 'すべての列を使う', excludedNone: 'すべての列を使っています。', excludedSummary: '{n} 列を非表示',
  },
  zh: {
    missingTitle: '缺失值', missingHelp: '此处列出的值在所有分析中都视为缺失。数据本身不会被修改。',
    codeInput: '视为缺失的值', codePlaceholder: '例如 -99', add: '添加', remove: '删除', suggested: '此列中出现的值:',
    rangeTitle: '视为缺失的数值范围', rangeLow: '从', rangeHigh: '到', applyRange: '设置范围', clearRange: '清除范围', rangeInvalid: '请输入两个数值，且 从 ≤ 到。',
    blankCount: '空单元格', userMissingCount: '视为缺失',
    levelsTitle: '类别顺序', levelsHelp: '第一个类别为参照。可拖动或使用箭头排序（聚焦行后按 Alt+↑/↓）。',
    moveUp: '上移', moveDown: '下移', notObserved: '数据中没有', resetLevels: '恢复数据顺序', tooManyLevels: '此列有 {n} 个不同的值；类别顺序最多支持 {max} 个。',
    excludedTitle: '不使用的列', excludedHelp: '不在工作表和分析变量列表中显示。数据会保留。', excludedFind: '查找列', excludedShowAll: '使用所有列', excludedNone: '正在使用所有列。', excludedSummary: '已隐藏 {n} 列',
  },
  ko: {
    missingTitle: '결측값', missingHelp: '여기에 나열한 값은 모든 분석에서 결측으로 처리합니다. 데이터는 바뀌지 않습니다.',
    codeInput: '결측으로 처리할 값', codePlaceholder: '예: -99', add: '추가', remove: '삭제', suggested: '이 열에 있는 값:',
    rangeTitle: '결측으로 처리할 숫자 범위', rangeLow: '하한', rangeHigh: '상한', applyRange: '범위 설정', clearRange: '범위 해제', rangeInvalid: '하한 ≤ 상한인 두 숫자를 입력하세요.',
    blankCount: '빈 셀', userMissingCount: '결측으로 처리한 값',
    levelsTitle: '범주 순서', levelsHelp: '첫 번째 범주가 기준입니다. 끌어 놓거나 화살표로 정렬합니다 (행에 포커스 후 Alt+↑/↓).',
    moveUp: '위로', moveDown: '아래로', notObserved: '데이터에 없음', resetLevels: '데이터 순서로 되돌리기', tooManyLevels: '이 열에는 서로 다른 값이 {n}개 있습니다. 범주 순서는 {max}개까지 지정할 수 있습니다.',
    excludedTitle: '사용하지 않는 열', excludedHelp: '워크시트와 분석 변수 목록에 표시하지 않습니다. 데이터는 유지됩니다.', excludedFind: '열 찾기', excludedShowAll: '모든 열 사용', excludedNone: '모든 열을 사용 중입니다.', excludedSummary: '{n}개 열 숨김',
  },
  es: {
    missingTitle: 'Valores perdidos', missingHelp: 'Los valores indicados aquí se tratan como perdidos en todos los análisis. Los datos no se modifican.',
    codeInput: 'Valor tratado como perdido', codePlaceholder: 'p. ej. -99', add: 'Añadir', remove: 'Quitar', suggested: 'Presentes en esta columna:',
    rangeTitle: 'Rango numérico tratado como perdido', rangeLow: 'Desde', rangeHigh: 'Hasta', applyRange: 'Fijar rango', clearRange: 'Quitar rango', rangeInvalid: 'Introduzca dos números con Desde ≤ Hasta.',
    blankCount: 'Celdas vacías', userMissingCount: 'Tratados como perdidos',
    levelsTitle: 'Orden de categorías', levelsHelp: 'La primera categoría es la referencia. Arrastre o use las flechas (Alt+↑/↓ en una fila con foco).',
    moveUp: 'Subir', moveDown: 'Bajar', notObserved: 'no está en los datos', resetLevels: 'Usar el orden de los datos', tooManyLevels: 'Esta columna tiene {n} valores distintos; el orden de categorías admite hasta {max}.',
    excludedTitle: 'Columnas no usadas', excludedHelp: 'Se ocultan en la hoja y en las listas de variables de los análisis. Los datos se conservan.', excludedFind: 'Buscar una columna', excludedShowAll: 'Usar todas las columnas', excludedNone: 'Se usan todas las columnas.', excludedSummary: '{n} ocultas',
  },
  de: {
    missingTitle: 'Fehlende Werte', missingHelp: 'Die hier aufgeführten Werte gelten in allen Analysen als fehlend. Die Daten werden nicht verändert.',
    codeInput: 'Als fehlend behandelter Wert', codePlaceholder: 'z. B. -99', add: 'Hinzufügen', remove: 'Entfernen', suggested: 'In dieser Spalte vorhanden:',
    rangeTitle: 'Als fehlend behandelter Zahlenbereich', rangeLow: 'Von', rangeHigh: 'Bis', applyRange: 'Bereich festlegen', clearRange: 'Bereich entfernen', rangeInvalid: 'Geben Sie zwei Zahlen mit Von ≤ Bis ein.',
    blankCount: 'Leere Zellen', userMissingCount: 'Als fehlend behandelt',
    levelsTitle: 'Reihenfolge der Kategorien', levelsHelp: 'Die erste Kategorie ist die Referenz. Ziehen oder die Pfeile verwenden (Alt+↑/↓ auf einer fokussierten Zeile).',
    moveUp: 'Nach oben', moveDown: 'Nach unten', notObserved: 'nicht in den Daten', resetLevels: 'Reihenfolge der Daten verwenden', tooManyLevels: 'Diese Spalte hat {n} verschiedene Werte; eine Reihenfolge ist für bis zu {max} möglich.',
    excludedTitle: 'Nicht verwendete Spalten', excludedHelp: 'Im Arbeitsblatt und in den Variablenlisten der Analysen ausgeblendet. Die Daten bleiben erhalten.', excludedFind: 'Spalte suchen', excludedShowAll: 'Alle Spalten verwenden', excludedNone: 'Alle Spalten werden verwendet.', excludedSummary: '{n} ausgeblendet',
  },
  fr: {
    missingTitle: 'Valeurs manquantes', missingHelp: 'Les valeurs indiquées ici sont traitées comme manquantes dans toutes les analyses. Les données ne sont pas modifiées.',
    codeInput: 'Valeur traitée comme manquante', codePlaceholder: 'p. ex. -99', add: 'Ajouter', remove: 'Retirer', suggested: 'Présentes dans cette colonne :',
    rangeTitle: 'Plage numérique traitée comme manquante', rangeLow: 'De', rangeHigh: 'À', applyRange: 'Définir la plage', clearRange: 'Retirer la plage', rangeInvalid: 'Saisissez deux nombres avec De ≤ À.',
    blankCount: 'Cellules vides', userMissingCount: 'Traitées comme manquantes',
    levelsTitle: 'Ordre des catégories', levelsHelp: 'La première catégorie sert de référence. Faites glisser ou utilisez les flèches (Alt+↑/↓ sur une ligne active).',
    moveUp: 'Monter', moveDown: 'Descendre', notObserved: 'absente des données', resetLevels: 'Revenir à l’ordre des données', tooManyLevels: 'Cette colonne compte {n} valeurs distinctes ; l’ordre des catégories est possible jusqu’à {max}.',
    excludedTitle: 'Colonnes non utilisées', excludedHelp: 'Masquées dans la feuille et dans les listes de variables des analyses. Les données sont conservées.', excludedFind: 'Rechercher une colonne', excludedShowAll: 'Utiliser toutes les colonnes', excludedNone: 'Toutes les colonnes sont utilisées.', excludedSummary: '{n} masquées',
  },
  'pt-BR': {
    missingTitle: 'Valores ausentes', missingHelp: 'Os valores listados aqui são tratados como ausentes em todas as análises. Os dados não são alterados.',
    codeInput: 'Valor tratado como ausente', codePlaceholder: 'ex.: -99', add: 'Adicionar', remove: 'Remover', suggested: 'Presentes nesta coluna:',
    rangeTitle: 'Faixa numérica tratada como ausente', rangeLow: 'De', rangeHigh: 'Até', applyRange: 'Definir faixa', clearRange: 'Remover faixa', rangeInvalid: 'Informe dois números com De ≤ Até.',
    blankCount: 'Células vazias', userMissingCount: 'Tratados como ausentes',
    levelsTitle: 'Ordem das categorias', levelsHelp: 'A primeira categoria é a referência. Arraste ou use as setas (Alt+↑/↓ em uma linha com foco).',
    moveUp: 'Mover para cima', moveDown: 'Mover para baixo', notObserved: 'não está nos dados', resetLevels: 'Usar a ordem dos dados', tooManyLevels: 'Esta coluna tem {n} valores distintos; a ordem das categorias aceita até {max}.',
    excludedTitle: 'Colunas não usadas', excludedHelp: 'Ocultas na planilha e nas listas de variáveis das análises. Os dados são mantidos.', excludedFind: 'Buscar coluna', excludedShowAll: 'Usar todas as colunas', excludedNone: 'Todas as colunas estão em uso.', excludedSummary: '{n} ocultas',
  },
};

// Worksheet editing: right-click menu, the computed-column dialog and conversion messages.
export const worksheetEditMessages = {
  en: {
    insertColumnLeft: 'Insert column to the left', insertColumnRight: 'Insert column to the right', deleteColumn: 'Delete column',
    convertToNumber: 'Convert to numbers', convertToText: 'Convert to text', excludeColumn: 'Do not use this column',
    sortAscending: 'Sort ascending', sortDescending: 'Sort descending', computeColumn: 'New column from an expression…',
    insertRowAbove: 'Insert row above', insertRowBelow: 'Insert row below', deleteRows: 'Delete selected rows',
    computeTitle: 'New column from an expression', computeName: 'Column name', computeExpression: 'Expression',
    computeHelp: 'R-style expression evaluated for each row, e.g. Weight / (Height * Height), round(Age / 10), ifelse(Score >= 20, "high", "low"). Functions: log, log10, exp, sqrt, abs, round, as.numeric, ifelse.',
    computePreview: 'First rows: {values}', create: 'Create column',
    convertedToMissing: '{n} value(s) in {name} could not be read as numbers and became missing.',
  },
  ja: {
    insertColumnLeft: '左に列を挿入', insertColumnRight: '右に列を挿入', deleteColumn: '列を削除',
    convertToNumber: '数値に変換', convertToText: '文字列に変換', excludeColumn: 'この列を使わない',
    sortAscending: '昇順に並べ替え', sortDescending: '降順に並べ替え', computeColumn: '式で新しい列を作る…',
    insertRowAbove: '上に行を挿入', insertRowBelow: '下に行を挿入', deleteRows: '選択した行を削除',
    computeTitle: '式で新しい列を作る', computeName: '列名', computeExpression: '式',
    computeHelp: '行ごとに計算する R 風の式です。例: Weight / (Height * Height)、round(Age / 10)、ifelse(Score >= 20, "high", "low")。関数: log, log10, exp, sqrt, abs, round, as.numeric, ifelse。',
    computePreview: '先頭の行: {values}', create: '列を作る',
    convertedToMissing: '{name} の {n} 個の値は数値として読めなかったため、欠損になりました。',
  },
  zh: {
    insertColumnLeft: '在左侧插入列', insertColumnRight: '在右侧插入列', deleteColumn: '删除列',
    convertToNumber: '转换为数值', convertToText: '转换为文本', excludeColumn: '不使用此列',
    sortAscending: '升序排序', sortDescending: '降序排序', computeColumn: '用表达式新建列…',
    insertRowAbove: '在上方插入行', insertRowBelow: '在下方插入行', deleteRows: '删除所选行',
    computeTitle: '用表达式新建列', computeName: '列名', computeExpression: '表达式',
    computeHelp: '按行计算的 R 风格表达式，例如 Weight / (Height * Height)、round(Age / 10)、ifelse(Score >= 20, "high", "low")。函数：log, log10, exp, sqrt, abs, round, as.numeric, ifelse。',
    computePreview: '前几行：{values}', create: '创建列',
    convertedToMissing: '{name} 中有 {n} 个值无法读取为数值，已设为缺失。',
  },
  ko: {
    insertColumnLeft: '왼쪽에 열 삽입', insertColumnRight: '오른쪽에 열 삽입', deleteColumn: '열 삭제',
    convertToNumber: '숫자로 변환', convertToText: '문자로 변환', excludeColumn: '이 열 사용 안 함',
    sortAscending: '오름차순 정렬', sortDescending: '내림차순 정렬', computeColumn: '식으로 새 열 만들기…',
    insertRowAbove: '위에 행 삽입', insertRowBelow: '아래에 행 삽입', deleteRows: '선택한 행 삭제',
    computeTitle: '식으로 새 열 만들기', computeName: '열 이름', computeExpression: '식',
    computeHelp: '행마다 계산하는 R 형식의 식입니다. 예: Weight / (Height * Height), round(Age / 10), ifelse(Score >= 20, "high", "low"). 함수: log, log10, exp, sqrt, abs, round, as.numeric, ifelse.',
    computePreview: '처음 행: {values}', create: '열 만들기',
    convertedToMissing: '{name}의 값 {n}개를 숫자로 읽을 수 없어 결측으로 바꾸었습니다.',
  },
  es: {
    insertColumnLeft: 'Insertar columna a la izquierda', insertColumnRight: 'Insertar columna a la derecha', deleteColumn: 'Eliminar columna',
    convertToNumber: 'Convertir a números', convertToText: 'Convertir a texto', excludeColumn: 'No usar esta columna',
    sortAscending: 'Orden ascendente', sortDescending: 'Orden descendente', computeColumn: 'Nueva columna con una expresión…',
    insertRowAbove: 'Insertar fila arriba', insertRowBelow: 'Insertar fila abajo', deleteRows: 'Eliminar las filas seleccionadas',
    computeTitle: 'Nueva columna con una expresión', computeName: 'Nombre de la columna', computeExpression: 'Expresión',
    computeHelp: 'Expresión al estilo de R evaluada en cada fila, p. ej. Weight / (Height * Height), round(Age / 10), ifelse(Score >= 20, "high", "low"). Funciones: log, log10, exp, sqrt, abs, round, as.numeric, ifelse.',
    computePreview: 'Primeras filas: {values}', create: 'Crear columna',
    convertedToMissing: '{n} valor(es) de {name} no se pudieron leer como números y quedaron como perdidos.',
  },
  de: {
    insertColumnLeft: 'Spalte links einfügen', insertColumnRight: 'Spalte rechts einfügen', deleteColumn: 'Spalte löschen',
    convertToNumber: 'In Zahlen umwandeln', convertToText: 'In Text umwandeln', excludeColumn: 'Diese Spalte nicht verwenden',
    sortAscending: 'Aufsteigend sortieren', sortDescending: 'Absteigend sortieren', computeColumn: 'Neue Spalte aus einem Ausdruck…',
    insertRowAbove: 'Zeile oberhalb einfügen', insertRowBelow: 'Zeile unterhalb einfügen', deleteRows: 'Ausgewählte Zeilen löschen',
    computeTitle: 'Neue Spalte aus einem Ausdruck', computeName: 'Spaltenname', computeExpression: 'Ausdruck',
    computeHelp: 'Ausdruck im R-Stil, der für jede Zeile berechnet wird, z. B. Weight / (Height * Height), round(Age / 10), ifelse(Score >= 20, "high", "low"). Funktionen: log, log10, exp, sqrt, abs, round, as.numeric, ifelse.',
    computePreview: 'Erste Zeilen: {values}', create: 'Spalte erstellen',
    convertedToMissing: '{n} Wert(e) in {name} ließen sich nicht als Zahl lesen und wurden fehlend.',
  },
  fr: {
    insertColumnLeft: 'Insérer une colonne à gauche', insertColumnRight: 'Insérer une colonne à droite', deleteColumn: 'Supprimer la colonne',
    convertToNumber: 'Convertir en nombres', convertToText: 'Convertir en texte', excludeColumn: 'Ne pas utiliser cette colonne',
    sortAscending: 'Trier par ordre croissant', sortDescending: 'Trier par ordre décroissant', computeColumn: 'Nouvelle colonne à partir d’une expression…',
    insertRowAbove: 'Insérer une ligne au-dessus', insertRowBelow: 'Insérer une ligne en dessous', deleteRows: 'Supprimer les lignes sélectionnées',
    computeTitle: 'Nouvelle colonne à partir d’une expression', computeName: 'Nom de la colonne', computeExpression: 'Expression',
    computeHelp: 'Expression de style R calculée pour chaque ligne, p. ex. Weight / (Height * Height), round(Age / 10), ifelse(Score >= 20, "high", "low"). Fonctions : log, log10, exp, sqrt, abs, round, as.numeric, ifelse.',
    computePreview: 'Premières lignes : {values}', create: 'Créer la colonne',
    convertedToMissing: '{n} valeur(s) de {name} n’ont pas pu être lues comme nombres et sont devenues manquantes.',
  },
  'pt-BR': {
    insertColumnLeft: 'Inserir coluna à esquerda', insertColumnRight: 'Inserir coluna à direita', deleteColumn: 'Excluir coluna',
    convertToNumber: 'Converter em números', convertToText: 'Converter em texto', excludeColumn: 'Não usar esta coluna',
    sortAscending: 'Ordenar crescente', sortDescending: 'Ordenar decrescente', computeColumn: 'Nova coluna a partir de uma expressão…',
    insertRowAbove: 'Inserir linha acima', insertRowBelow: 'Inserir linha abaixo', deleteRows: 'Excluir linhas selecionadas',
    computeTitle: 'Nova coluna a partir de uma expressão', computeName: 'Nome da coluna', computeExpression: 'Expressão',
    computeHelp: 'Expressão no estilo R calculada para cada linha, p. ex. Weight / (Height * Height), round(Age / 10), ifelse(Score >= 20, "high", "low"). Funções: log, log10, exp, sqrt, abs, round, as.numeric, ifelse.',
    computePreview: 'Primeiras linhas: {values}', create: 'Criar coluna',
    convertedToMissing: '{n} valor(es) de {name} não puderam ser lidos como números e ficaram ausentes.',
  },
};

// Analysis picker: what each analysis needs from the data (one short line per analysis).
export const analysisNeedMessages = {
  en: {
    descriptives: 'One numeric column', frequencies: 'One categorical column', ttests: 'A numeric column and two groups, or two paired columns',
    anova: 'A numeric column and three or more groups', nonparametric: 'A numeric or ordinal column and groups', correlation: 'Two or more numeric columns',
    'bland-altman': 'Two measurements of the same quantity', regression: 'An outcome and one or more predictors', glm: 'An outcome (binary, count, …) and predictors',
    meta: 'Study effects and standard errors, or 2×2 counts', 'meta-regression': 'Study effects, standard errors and a moderator', 'meta-subgroup': 'Study effects, standard errors and a subgroup column',
    'publication-bias': 'Study effects and standard errors', 'meta-influence': 'Study effects and standard errors', 'meta-cumulative': 'Study effects, standard errors and an order',
    'network-meta': 'Pairwise contrasts: effect, SE and two treatments', stationarity: 'One time series column', decomposition: 'One seasonal time series column',
    'spectral-analysis': 'One or two time series columns', 'forecast-comparison': 'One time series column', tscv: 'One time series column', arima: 'One time series column', ets: 'One time series column',
    survival: 'Follow-up time, an event status and optional groups', coxph: 'Follow-up time, an event status and predictors', cuminc: 'Time, a status with competing events and optional groups',
    multivariate: 'Several numeric columns', 'quality-control': 'Process measurements, optionally in subgroups',
  },
  ja: {
    descriptives: '数値の列 1 つ', frequencies: 'カテゴリの列 1 つ', ttests: '数値の列と 2 つの群、または対応のある 2 列',
    anova: '数値の列と 3 つ以上の群', nonparametric: '数値か順序の列と群', correlation: '数値の列 2 つ以上',
    'bland-altman': '同じ量を 2 つの方法で測った列', regression: '目的変数と説明変数', glm: '目的変数 (2 値、件数など) と説明変数',
    meta: '研究ごとの効果量と標準誤差、または 2×2 の件数', 'meta-regression': '効果量、標準誤差、調整変数', 'meta-subgroup': '効果量、標準誤差、サブグループの列',
    'publication-bias': '研究ごとの効果量と標準誤差', 'meta-influence': '研究ごとの効果量と標準誤差', 'meta-cumulative': '効果量、標準誤差、研究の並び順',
    'network-meta': '対比較ごとの効果量、標準誤差、2 つの治療', stationarity: '時系列の列 1 つ', decomposition: '季節性のある時系列の列 1 つ',
    'spectral-analysis': '時系列の列 1 つか 2 つ', 'forecast-comparison': '時系列の列 1 つ', tscv: '時系列の列 1 つ', arima: '時系列の列 1 つ', ets: '時系列の列 1 つ',
    survival: '追跡期間、イベントの有無、必要なら群', coxph: '追跡期間、イベントの有無、説明変数', cuminc: '時間、競合イベントを含む状態、必要なら群',
    multivariate: '数値の列 複数', 'quality-control': '工程の測定値 (サブグループ単位も可)',
  },
  zh: {
    descriptives: '一个数值列', frequencies: '一个分类列', ttests: '一个数值列和两个组，或两个配对列',
    anova: '一个数值列和三个及以上的组', nonparametric: '数值或有序列以及分组', correlation: '两个或以上数值列',
    'bland-altman': '同一量的两种测量', regression: '一个结局和一个或多个预测变量', glm: '结局（二分类、计数等）和预测变量',
    meta: '各研究的效应量和标准误，或 2×2 计数', 'meta-regression': '效应量、标准误和调节变量', 'meta-subgroup': '效应量、标准误和亚组列',
    'publication-bias': '各研究的效应量和标准误', 'meta-influence': '各研究的效应量和标准误', 'meta-cumulative': '效应量、标准误和研究顺序',
    'network-meta': '成对比较：效应量、标准误和两种治疗', stationarity: '一个时间序列列', decomposition: '一个有季节性的时间序列列',
    'spectral-analysis': '一个或两个时间序列列', 'forecast-comparison': '一个时间序列列', tscv: '一个时间序列列', arima: '一个时间序列列', ets: '一个时间序列列',
    survival: '随访时间、事件状态，可选分组', coxph: '随访时间、事件状态和预测变量', cuminc: '时间、含竞争事件的状态，可选分组',
    multivariate: '多个数值列', 'quality-control': '过程测量值（可分子组）',
  },
  ko: {
    descriptives: '숫자 열 1개', frequencies: '범주 열 1개', ttests: '숫자 열과 두 집단, 또는 대응하는 두 열',
    anova: '숫자 열과 세 개 이상의 집단', nonparametric: '숫자 또는 순서 열과 집단', correlation: '숫자 열 2개 이상',
    'bland-altman': '같은 양을 두 방법으로 잰 열', regression: '결과 변수와 설명 변수', glm: '결과 변수(이진, 개수 등)와 설명 변수',
    meta: '연구별 효과 크기와 표준오차, 또는 2×2 빈도', 'meta-regression': '효과 크기, 표준오차, 조절 변수', 'meta-subgroup': '효과 크기, 표준오차, 하위 집단 열',
    'publication-bias': '연구별 효과 크기와 표준오차', 'meta-influence': '연구별 효과 크기와 표준오차', 'meta-cumulative': '효과 크기, 표준오차, 연구 순서',
    'network-meta': '쌍별 비교의 효과 크기, 표준오차, 두 치료', stationarity: '시계열 열 1개', decomposition: '계절성이 있는 시계열 열 1개',
    'spectral-analysis': '시계열 열 1~2개', 'forecast-comparison': '시계열 열 1개', tscv: '시계열 열 1개', arima: '시계열 열 1개', ets: '시계열 열 1개',
    survival: '추적 시간, 사건 상태, 필요하면 집단', coxph: '추적 시간, 사건 상태, 설명 변수', cuminc: '시간, 경쟁 사건이 포함된 상태, 필요하면 집단',
    multivariate: '여러 숫자 열', 'quality-control': '공정 측정값(부분군 가능)',
  },
  es: {
    descriptives: 'Una columna numérica', frequencies: 'Una columna categórica', ttests: 'Una columna numérica y dos grupos, o dos columnas pareadas',
    anova: 'Una columna numérica y tres o más grupos', nonparametric: 'Una columna numérica u ordinal y grupos', correlation: 'Dos o más columnas numéricas',
    'bland-altman': 'Dos mediciones de la misma magnitud', regression: 'Un resultado y uno o más predictores', glm: 'Un resultado (binario, recuento, …) y predictores',
    meta: 'Efectos y errores estándar por estudio, o recuentos 2×2', 'meta-regression': 'Efectos, errores estándar y un moderador', 'meta-subgroup': 'Efectos, errores estándar y una columna de subgrupo',
    'publication-bias': 'Efectos y errores estándar por estudio', 'meta-influence': 'Efectos y errores estándar por estudio', 'meta-cumulative': 'Efectos, errores estándar y un orden',
    'network-meta': 'Contrastes por pares: efecto, EE y dos tratamientos', stationarity: 'Una columna de serie temporal', decomposition: 'Una serie temporal estacional',
    'spectral-analysis': 'Una o dos series temporales', 'forecast-comparison': 'Una columna de serie temporal', tscv: 'Una columna de serie temporal', arima: 'Una columna de serie temporal', ets: 'Una columna de serie temporal',
    survival: 'Tiempo de seguimiento, estado del evento y grupos opcionales', coxph: 'Tiempo de seguimiento, estado del evento y predictores', cuminc: 'Tiempo, estado con eventos competitivos y grupos opcionales',
    multivariate: 'Varias columnas numéricas', 'quality-control': 'Mediciones del proceso, opcionalmente en subgrupos',
  },
  de: {
    descriptives: 'Eine numerische Spalte', frequencies: 'Eine kategoriale Spalte', ttests: 'Eine numerische Spalte und zwei Gruppen oder zwei gepaarte Spalten',
    anova: 'Eine numerische Spalte und drei oder mehr Gruppen', nonparametric: 'Eine numerische oder ordinale Spalte und Gruppen', correlation: 'Zwei oder mehr numerische Spalten',
    'bland-altman': 'Zwei Messungen derselben Größe', regression: 'Eine Zielgröße und ein oder mehrere Prädiktoren', glm: 'Eine Zielgröße (binär, Anzahl, …) und Prädiktoren',
    meta: 'Effekte und Standardfehler je Studie oder 2×2-Häufigkeiten', 'meta-regression': 'Effekte, Standardfehler und ein Moderator', 'meta-subgroup': 'Effekte, Standardfehler und eine Subgruppenspalte',
    'publication-bias': 'Effekte und Standardfehler je Studie', 'meta-influence': 'Effekte und Standardfehler je Studie', 'meta-cumulative': 'Effekte, Standardfehler und eine Reihenfolge',
    'network-meta': 'Paarvergleiche: Effekt, SE und zwei Behandlungen', stationarity: 'Eine Zeitreihenspalte', decomposition: 'Eine saisonale Zeitreihe',
    'spectral-analysis': 'Eine oder zwei Zeitreihen', 'forecast-comparison': 'Eine Zeitreihenspalte', tscv: 'Eine Zeitreihenspalte', arima: 'Eine Zeitreihenspalte', ets: 'Eine Zeitreihenspalte',
    survival: 'Beobachtungszeit, Ereignisstatus und optional Gruppen', coxph: 'Beobachtungszeit, Ereignisstatus und Prädiktoren', cuminc: 'Zeit, Status mit konkurrierenden Ereignissen und optional Gruppen',
    multivariate: 'Mehrere numerische Spalten', 'quality-control': 'Prozessmesswerte, optional in Untergruppen',
  },
  fr: {
    descriptives: 'Une colonne numérique', frequencies: 'Une colonne catégorielle', ttests: 'Une colonne numérique et deux groupes, ou deux colonnes appariées',
    anova: 'Une colonne numérique et trois groupes ou plus', nonparametric: 'Une colonne numérique ou ordinale et des groupes', correlation: 'Deux colonnes numériques ou plus',
    'bland-altman': 'Deux mesures de la même grandeur', regression: 'Une variable réponse et un ou plusieurs prédicteurs', glm: 'Une réponse (binaire, comptage, …) et des prédicteurs',
    meta: 'Effets et erreurs types par étude, ou effectifs 2×2', 'meta-regression': 'Effets, erreurs types et un modérateur', 'meta-subgroup': 'Effets, erreurs types et une colonne de sous-groupe',
    'publication-bias': 'Effets et erreurs types par étude', 'meta-influence': 'Effets et erreurs types par étude', 'meta-cumulative': 'Effets, erreurs types et un ordre',
    'network-meta': 'Comparaisons par paires : effet, ET et deux traitements', stationarity: 'Une colonne de série temporelle', decomposition: 'Une série temporelle saisonnière',
    'spectral-analysis': 'Une ou deux séries temporelles', 'forecast-comparison': 'Une colonne de série temporelle', tscv: 'Une colonne de série temporelle', arima: 'Une colonne de série temporelle', ets: 'Une colonne de série temporelle',
    survival: 'Durée de suivi, statut d’événement et groupes facultatifs', coxph: 'Durée de suivi, statut d’événement et prédicteurs', cuminc: 'Temps, statut avec événements concurrents et groupes facultatifs',
    multivariate: 'Plusieurs colonnes numériques', 'quality-control': 'Mesures du procédé, éventuellement par sous-groupes',
  },
  'pt-BR': {
    descriptives: 'Uma coluna numérica', frequencies: 'Uma coluna categórica', ttests: 'Uma coluna numérica e dois grupos, ou duas colunas pareadas',
    anova: 'Uma coluna numérica e três ou mais grupos', nonparametric: 'Uma coluna numérica ou ordinal e grupos', correlation: 'Duas ou mais colunas numéricas',
    'bland-altman': 'Duas medições da mesma grandeza', regression: 'Um desfecho e um ou mais preditores', glm: 'Um desfecho (binário, contagem, …) e preditores',
    meta: 'Efeitos e erros-padrão por estudo, ou contagens 2×2', 'meta-regression': 'Efeitos, erros-padrão e um moderador', 'meta-subgroup': 'Efeitos, erros-padrão e uma coluna de subgrupo',
    'publication-bias': 'Efeitos e erros-padrão por estudo', 'meta-influence': 'Efeitos e erros-padrão por estudo', 'meta-cumulative': 'Efeitos, erros-padrão e uma ordem',
    'network-meta': 'Comparações em pares: efeito, EP e dois tratamentos', stationarity: 'Uma coluna de série temporal', decomposition: 'Uma série temporal sazonal',
    'spectral-analysis': 'Uma ou duas séries temporais', 'forecast-comparison': 'Uma coluna de série temporal', tscv: 'Uma coluna de série temporal', arima: 'Uma coluna de série temporal', ets: 'Uma coluna de série temporal',
    survival: 'Tempo de seguimento, status do evento e grupos opcionais', coxph: 'Tempo de seguimento, status do evento e preditores', cuminc: 'Tempo, status com eventos competitivos e grupos opcionais',
    multivariate: 'Várias colunas numéricas', 'quality-control': 'Medições do processo, opcionalmente em subgrupos',
  },
};

// Settings: colour theme (composables/useTheme.js).
export const themeSettingMessages = {
  en: { label: 'Colour theme', system: 'Match the system', standard: 'Standard', chic: 'Chic', 'high-contrast': 'High contrast', dark: 'Dark', hint: '“Match the system” uses Dark when the operating system is in dark mode, otherwise Standard.' },
  ja: { label: '表示テーマ', system: 'OS に合わせる', standard: '標準', chic: 'シック', 'high-contrast': '高コントラスト', dark: 'ダーク', hint: '「OS に合わせる」は、OS がダークモードのときはダーク、それ以外は標準になります。' },
  zh: { label: '配色主题', system: '跟随系统', standard: '标准', chic: '雅致', 'high-contrast': '高对比度', dark: '深色', hint: '“跟随系统”在操作系统为深色模式时使用深色，否则使用标准。' },
  ko: { label: '색상 테마', system: '시스템 설정에 맞춤', standard: '기본', chic: '시크', 'high-contrast': '고대비', dark: '다크', hint: '“시스템 설정에 맞춤”은 운영 체제가 다크 모드이면 다크, 그 외에는 기본을 사용합니다.' },
  es: { label: 'Tema de color', system: 'Según el sistema', standard: 'Estándar', chic: 'Elegante', 'high-contrast': 'Alto contraste', dark: 'Oscuro', hint: '«Según el sistema» usa Oscuro cuando el sistema operativo está en modo oscuro y Estándar en los demás casos.' },
  de: { label: 'Farbschema', system: 'Wie das System', standard: 'Standard', chic: 'Schlicht', 'high-contrast': 'Hoher Kontrast', dark: 'Dunkel', hint: '„Wie das System“ verwendet Dunkel, wenn das Betriebssystem im dunklen Modus ist, sonst Standard.' },
  fr: { label: 'Thème de couleurs', system: 'Comme le système', standard: 'Standard', chic: 'Chic', 'high-contrast': 'Contraste élevé', dark: 'Sombre', hint: '« Comme le système » utilise Sombre lorsque le système d’exploitation est en mode sombre, sinon Standard.' },
  'pt-BR': { label: 'Tema de cores', system: 'Igual ao sistema', standard: 'Padrão', chic: 'Elegante', 'high-contrast': 'Alto contraste', dark: 'Escuro', hint: '“Igual ao sistema” usa Escuro quando o sistema operacional está no modo escuro e Padrão nos demais casos.' },
};
