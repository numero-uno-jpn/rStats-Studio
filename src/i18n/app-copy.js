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
  en: { newTab: 'opens in a new tab', about: 'About: {topic}', privacy: 'Privacy', deleted: 'Deleted', ok: 'OK', cancel: 'Cancel', confirmTitle: 'Please confirm', dismiss: 'Close this message', delete: 'Delete', undo: 'Undo', storageUnavailable: 'Browser storage is full or unavailable. Export the project to keep your work.' },
  ja: { newTab: '新しいタブで開きます', about: '説明: {topic}', privacy: 'プライバシー', deleted: '削除しました', ok: 'OK', cancel: 'キャンセル', confirmTitle: '確認してください', dismiss: 'このメッセージを閉じる', delete: '削除', undo: '元に戻す', storageUnavailable: 'ブラウザの保存領域がいっぱいか、使えません。作業を残すにはプロジェクトを書き出してください。' },
  zh: { newTab: '在新标签页中打开', about: '说明：{topic}', privacy: '隐私', deleted: '已删除', ok: '确定', cancel: '取消', confirmTitle: '请确认', dismiss: '关闭此消息', delete: '删除', undo: '撤销', storageUnavailable: '浏览器存储已满或不可用。请导出项目以保存工作。' },
  ko: { newTab: '새 탭에서 열림', about: '설명: {topic}', privacy: '개인정보', deleted: '삭제했습니다', ok: '확인', cancel: '취소', confirmTitle: '확인해 주세요', dismiss: '이 메시지 닫기', delete: '삭제', undo: '실행 취소', storageUnavailable: '브라우저 저장 공간이 가득 찼거나 사용할 수 없습니다. 작업을 보존하려면 프로젝트를 내보내세요.' },
  es: { newTab: 'se abre en una pestaña nueva', about: 'Acerca de: {topic}', privacy: 'Privacidad', deleted: 'Eliminado', ok: 'Aceptar', cancel: 'Cancelar', confirmTitle: 'Confirme, por favor', dismiss: 'Cerrar este mensaje', delete: 'Eliminar', undo: 'Deshacer', storageUnavailable: 'El almacenamiento del navegador está lleno o no está disponible. Exporte el proyecto para conservar su trabajo.' },
  de: { newTab: 'öffnet in einem neuen Tab', about: 'Erläuterung: {topic}', privacy: 'Datenschutz', deleted: 'Gelöscht', ok: 'OK', cancel: 'Abbrechen', confirmTitle: 'Bitte bestätigen', dismiss: 'Diese Meldung schließen', delete: 'Löschen', undo: 'Rückgängig', storageUnavailable: 'Der Browserspeicher ist voll oder nicht verfügbar. Exportieren Sie das Projekt, um Ihre Arbeit zu sichern.' },
  fr: { newTab: 's’ouvre dans un nouvel onglet', about: 'À propos : {topic}', privacy: 'Confidentialité', deleted: 'Supprimé', ok: 'OK', cancel: 'Annuler', confirmTitle: 'Veuillez confirmer', dismiss: 'Fermer ce message', delete: 'Supprimer', undo: 'Annuler l’action', storageUnavailable: 'Le stockage du navigateur est plein ou indisponible. Exportez le projet pour conserver votre travail.' },
  'pt-BR': { newTab: 'abre em uma nova aba', about: 'Sobre: {topic}', privacy: 'Privacidade', deleted: 'Excluído', ok: 'OK', cancel: 'Cancelar', confirmTitle: 'Confirme, por favor', dismiss: 'Fechar esta mensagem', delete: 'Excluir', undo: 'Desfazer', storageUnavailable: 'O armazenamento do navegador está cheio ou indisponível. Exporte o projeto para manter seu trabalho.' },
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
    searchLabel: 'Find in worksheet', searchPlaceholder: 'Find values…', searchButton: 'Find', searchClear: 'Clear search and highlights',
    searchTitle: 'Matching cells', searchCount: '{n} cell(s) match “{q}”.', searchShowing: 'Showing the first {shown}.', searchNone: 'No cells match “{q}”.',
    searchRow: 'Row', searchColumn: 'Column', searchValue: 'Value', searchClose: 'Close', searchHint: 'Choose a cell to go to it. The highlights stay until you clear the search.',
    treatAsOrdinal: 'Treat as ordered categories', treatAsNumeric: 'Treat as numbers',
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
    searchLabel: 'ワークシート内を検索', searchPlaceholder: '値を検索…', searchButton: '検索', searchClear: '検索とハイライトを消す',
    searchTitle: '一致したセル', searchCount: '「{q}」に一致するセルが {n} 個あります。', searchShowing: '先頭の {shown} 個を表示しています。', searchNone: '「{q}」に一致するセルはありません。',
    searchRow: '行', searchColumn: '列', searchValue: '値', searchClose: '閉じる', searchHint: 'セルを選ぶとそこへ移動します。ハイライトは検索を消すまで残ります。',
    treatAsOrdinal: '順序カテゴリとして扱う', treatAsNumeric: '数値として扱う',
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
    searchLabel: '在工作表中查找', searchPlaceholder: '查找值…', searchButton: '查找', searchClear: '清除搜索和高亮',
    searchTitle: '匹配的单元格', searchCount: '有 {n} 个单元格匹配“{q}”。', searchShowing: '显示前 {shown} 个。', searchNone: '没有单元格匹配“{q}”。',
    searchRow: '行', searchColumn: '列', searchValue: '值', searchClose: '关闭', searchHint: '选择单元格即可跳转到该处。高亮会保留到清除搜索为止。',
    treatAsOrdinal: '作为有序分类处理', treatAsNumeric: '作为数值处理',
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
    searchLabel: '워크시트에서 찾기', searchPlaceholder: '값 찾기…', searchButton: '찾기', searchClear: '검색과 강조 표시 지우기',
    searchTitle: '일치하는 셀', searchCount: '“{q}”와(과) 일치하는 셀이 {n}개 있습니다.', searchShowing: '처음 {shown}개를 표시합니다.', searchNone: '“{q}”와(과) 일치하는 셀이 없습니다.',
    searchRow: '행', searchColumn: '열', searchValue: '값', searchClose: '닫기', searchHint: '셀을 선택하면 그 위치로 이동합니다. 강조 표시는 검색을 지울 때까지 남습니다.',
    treatAsOrdinal: '순서형 범주로 처리', treatAsNumeric: '숫자로 처리',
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
    searchLabel: 'Buscar en la hoja', searchPlaceholder: 'Buscar valores…', searchButton: 'Buscar', searchClear: 'Borrar la búsqueda y el resaltado',
    searchTitle: 'Celdas coincidentes', searchCount: '{n} celda(s) coinciden con «{q}».', searchShowing: 'Se muestran las primeras {shown}.', searchNone: 'Ninguna celda coincide con «{q}».',
    searchRow: 'Fila', searchColumn: 'Columna', searchValue: 'Valor', searchClose: 'Cerrar', searchHint: 'Elija una celda para ir a ella. El resaltado se mantiene hasta borrar la búsqueda.',
    treatAsOrdinal: 'Tratar como categorías ordenadas', treatAsNumeric: 'Tratar como números',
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
    searchLabel: 'Im Arbeitsblatt suchen', searchPlaceholder: 'Werte suchen…', searchButton: 'Suchen', searchClear: 'Suche und Hervorhebung löschen',
    searchTitle: 'Passende Zellen', searchCount: '{n} Zelle(n) passen zu „{q}“.', searchShowing: 'Die ersten {shown} werden angezeigt.', searchNone: 'Keine Zelle passt zu „{q}“.',
    searchRow: 'Zeile', searchColumn: 'Spalte', searchValue: 'Wert', searchClose: 'Schließen', searchHint: 'Wählen Sie eine Zelle, um zu ihr zu springen. Die Hervorhebung bleibt, bis Sie die Suche löschen.',
    treatAsOrdinal: 'Als geordnete Kategorien behandeln', treatAsNumeric: 'Als Zahlen behandeln',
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
    searchLabel: 'Rechercher dans la feuille', searchPlaceholder: 'Rechercher des valeurs…', searchButton: 'Rechercher', searchClear: 'Effacer la recherche et la mise en évidence',
    searchTitle: 'Cellules correspondantes', searchCount: '{n} cellule(s) correspondent à « {q} ».', searchShowing: 'Les {shown} premières sont affichées.', searchNone: 'Aucune cellule ne correspond à « {q} ».',
    searchRow: 'Ligne', searchColumn: 'Colonne', searchValue: 'Valeur', searchClose: 'Fermer', searchHint: 'Choisissez une cellule pour y aller. La mise en évidence reste jusqu’à ce que vous effaciez la recherche.',
    treatAsOrdinal: 'Traiter comme catégories ordonnées', treatAsNumeric: 'Traiter comme des nombres',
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
    searchLabel: 'Localizar na planilha', searchPlaceholder: 'Localizar valores…', searchButton: 'Localizar', searchClear: 'Limpar a busca e o destaque',
    searchTitle: 'Células correspondentes', searchCount: '{n} célula(s) correspondem a “{q}”.', searchShowing: 'Mostrando as primeiras {shown}.', searchNone: 'Nenhuma célula corresponde a “{q}”.',
    searchRow: 'Linha', searchColumn: 'Coluna', searchValue: 'Valor', searchClose: 'Fechar', searchHint: 'Escolha uma célula para ir até ela. O destaque permanece até você limpar a busca.',
    treatAsOrdinal: 'Tratar como categorias ordenadas', treatAsNumeric: 'Tratar como números',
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

// Analysis input errors (analyses/require-variables.js): which field, what is wrong, how to fix it.
// {field} is the field label shown in the form, {column} the column label. fromRStats wraps an error
// raised inside rStats.js; its message is shown unchanged.
export const inputErrorMessages = {
  en: {
    missing: 'No column is selected for “{field}”. Choose a column in the “{field}” list.',
    missingNumeric: 'No column is selected for “{field}”. Choose a numeric column in the “{field}” list.',
    notNumeric: '“{column}”, selected for “{field}”, is not a numeric column. Choose a numeric column, or convert this one to numbers from the worksheet’s right-click menu.',
    sameColumn: '“{field}” and “{other}” use the same column, “{column}”. Choose a different column for one of them.',
    exactlyTwoGroups: '“{column}” ({field}) has {count} groups in the rows used, but this analysis compares exactly two. Choose a column with two groups, or keep two groups with “Rows to analyse”.',
    atLeastTwoGroups: '“{column}” ({field}) has {count} group(s) in the rows used; this analysis needs at least two. Choose another column, or check “Rows to analyse”.',
    noValues: '“{column}” ({field}) has no numeric values in the rows used. Check the column, its missing values, and “Rows to analyse”.',
    fromRStats: 'Error from rStats.js: “{message}” Check the selected columns and settings, then run again.',
  },
  ja: {
    missing: '「{field}」の列が選ばれていません。「{field}」の一覧から列を選んでください。',
    missingNumeric: '「{field}」の列が選ばれていません。「{field}」の一覧から数値の列を選んでください。',
    notNumeric: '「{field}」に選んだ「{column}」は数値の列ではありません。数値の列を選ぶか、ワークシートの右クリックメニューでこの列を数値に変換してください。',
    sameColumn: '「{field}」と「{other}」に同じ列「{column}」が選ばれています。どちらかで別の列を選んでください。',
    exactlyTwoGroups: '「{field}」の「{column}」は、使う行の中に群が {count} つあります。この分析は 2 群を比べます。2 群の列を選ぶか、「解析に使う行」で 2 群に絞ってください。',
    atLeastTwoGroups: '「{field}」の「{column}」は、使う行の中に群が {count} つしかありません。この分析には 2 群以上が必要です。別の列を選ぶか、「解析に使う行」を見直してください。',
    noValues: '「{field}」の「{column}」には、使う行の中に数値がありません。列の値、欠損とみなす値、「解析に使う行」を見直してください。',
    fromRStats: 'rStats.js からのエラー: 「{message}」選んだ列と設定を見直してから、もう一度実行してください。',
  },
  zh: {
    missing: '尚未为“{field}”选择列。请在“{field}”列表中选择一列。',
    missingNumeric: '尚未为“{field}”选择列。请在“{field}”列表中选择一个数值列。',
    notNumeric: '为“{field}”选择的“{column}”不是数值列。请选择数值列，或在工作表的右键菜单中将此列转换为数值。',
    sameColumn: '“{field}”和“{other}”选择了同一列“{column}”。请为其中之一选择其他列。',
    exactlyTwoGroups: '“{column}”（{field}）在所用行中有 {count} 个组，但此分析只比较两个组。请选择只有两个组的列，或在“用于分析的行”中筛选出两个组。',
    atLeastTwoGroups: '“{column}”（{field}）在所用行中只有 {count} 个组；此分析至少需要两个组。请选择其他列，或检查“用于分析的行”。',
    noValues: '“{column}”（{field}）在所用行中没有数值。请检查该列的值、缺失值设置和“用于分析的行”。',
    fromRStats: '来自 rStats.js 的错误：“{message}” 请检查所选列和设置后重新运行。',
  },
  ko: {
    missing: '“{field}”에 열이 선택되지 않았습니다. “{field}” 목록에서 열을 선택하세요.',
    missingNumeric: '“{field}”에 열이 선택되지 않았습니다. “{field}” 목록에서 숫자 열을 선택하세요.',
    notNumeric: '“{field}”에 선택한 “{column}”은(는) 숫자 열이 아닙니다. 숫자 열을 선택하거나 워크시트의 오른쪽 클릭 메뉴에서 이 열을 숫자로 변환하세요.',
    sameColumn: '“{field}”와(과) “{other}”에 같은 열 “{column}”이(가) 선택되었습니다. 둘 중 하나에 다른 열을 선택하세요.',
    exactlyTwoGroups: '“{column}”({field})은(는) 사용하는 행에 그룹이 {count}개 있지만, 이 분석은 정확히 두 그룹을 비교합니다. 두 그룹인 열을 선택하거나 “분석에 사용할 행”에서 두 그룹으로 좁히세요.',
    atLeastTwoGroups: '“{column}”({field})은(는) 사용하는 행에 그룹이 {count}개뿐입니다. 이 분석에는 두 그룹 이상이 필요합니다. 다른 열을 선택하거나 “분석에 사용할 행”을 확인하세요.',
    noValues: '“{column}”({field})에는 사용하는 행에 숫자 값이 없습니다. 열의 값, 결측값 설정, “분석에 사용할 행”을 확인하세요.',
    fromRStats: 'rStats.js 오류: “{message}” 선택한 열과 설정을 확인한 뒤 다시 실행하세요.',
  },
  es: {
    missing: 'No hay ninguna columna seleccionada en «{field}». Elija una columna en la lista «{field}».',
    missingNumeric: 'No hay ninguna columna seleccionada en «{field}». Elija una columna numérica en la lista «{field}».',
    notNumeric: '«{column}», seleccionada en «{field}», no es una columna numérica. Elija una columna numérica o convierta esta a números desde el menú contextual de la hoja.',
    sameColumn: '«{field}» y «{other}» usan la misma columna, «{column}». Elija otra columna para una de ellas.',
    exactlyTwoGroups: '«{column}» ({field}) tiene {count} grupos en las filas usadas, pero este análisis compara exactamente dos. Elija una columna con dos grupos o deje dos grupos con «Filas que se analizan».',
    atLeastTwoGroups: '«{column}» ({field}) tiene {count} grupo(s) en las filas usadas; este análisis necesita al menos dos. Elija otra columna o revise «Filas que se analizan».',
    noValues: '«{column}» ({field}) no tiene valores numéricos en las filas usadas. Revise la columna, sus valores perdidos y «Filas que se analizan».',
    fromRStats: 'Error de rStats.js: «{message}» Revise las columnas seleccionadas y la configuración, y vuelva a ejecutar.',
  },
  de: {
    missing: 'Für „{field}“ ist keine Spalte ausgewählt. Wählen Sie in der Liste „{field}“ eine Spalte.',
    missingNumeric: 'Für „{field}“ ist keine Spalte ausgewählt. Wählen Sie in der Liste „{field}“ eine numerische Spalte.',
    notNumeric: '„{column}“, ausgewählt für „{field}“, ist keine numerische Spalte. Wählen Sie eine numerische Spalte oder wandeln Sie diese über das Kontextmenü des Arbeitsblatts in Zahlen um.',
    sameColumn: '„{field}“ und „{other}“ verwenden dieselbe Spalte „{column}“. Wählen Sie für eines davon eine andere Spalte.',
    exactlyTwoGroups: '„{column}“ ({field}) hat in den verwendeten Zeilen {count} Gruppen, diese Analyse vergleicht aber genau zwei. Wählen Sie eine Spalte mit zwei Gruppen oder beschränken Sie mit „Auszuwertende Zeilen“ auf zwei Gruppen.',
    atLeastTwoGroups: '„{column}“ ({field}) hat in den verwendeten Zeilen nur {count} Gruppe(n); diese Analyse braucht mindestens zwei. Wählen Sie eine andere Spalte oder prüfen Sie „Auszuwertende Zeilen“.',
    noValues: '„{column}“ ({field}) hat in den verwendeten Zeilen keine Zahlenwerte. Prüfen Sie die Spalte, ihre fehlenden Werte und „Auszuwertende Zeilen“.',
    fromRStats: 'Fehler von rStats.js: „{message}“ Prüfen Sie die ausgewählten Spalten und Einstellungen und starten Sie erneut.',
  },
  fr: {
    missing: 'Aucune colonne n’est sélectionnée pour « {field} ». Choisissez une colonne dans la liste « {field} ».',
    missingNumeric: 'Aucune colonne n’est sélectionnée pour « {field} ». Choisissez une colonne numérique dans la liste « {field} ».',
    notNumeric: '« {column} », sélectionnée pour « {field} », n’est pas une colonne numérique. Choisissez une colonne numérique ou convertissez celle-ci en nombres depuis le menu contextuel de la feuille.',
    sameColumn: '« {field} » et « {other} » utilisent la même colonne, « {column} ». Choisissez une autre colonne pour l’un des deux.',
    exactlyTwoGroups: '« {column} » ({field}) compte {count} groupes dans les lignes utilisées, mais cette analyse en compare exactement deux. Choisissez une colonne à deux groupes ou limitez-vous à deux groupes avec « Lignes à analyser ».',
    atLeastTwoGroups: '« {column} » ({field}) ne compte que {count} groupe(s) dans les lignes utilisées ; cette analyse en demande au moins deux. Choisissez une autre colonne ou vérifiez « Lignes à analyser ».',
    noValues: '« {column} » ({field}) n’a aucune valeur numérique dans les lignes utilisées. Vérifiez la colonne, ses valeurs manquantes et « Lignes à analyser ».',
    fromRStats: 'Erreur de rStats.js : « {message} » Vérifiez les colonnes sélectionnées et les paramètres, puis relancez.',
  },
  'pt-BR': {
    missing: 'Nenhuma coluna está selecionada em “{field}”. Escolha uma coluna na lista “{field}”.',
    missingNumeric: 'Nenhuma coluna está selecionada em “{field}”. Escolha uma coluna numérica na lista “{field}”.',
    notNumeric: '“{column}”, selecionada em “{field}”, não é uma coluna numérica. Escolha uma coluna numérica ou converta esta em números pelo menu de contexto da planilha.',
    sameColumn: '“{field}” e “{other}” usam a mesma coluna, “{column}”. Escolha outra coluna para um deles.',
    exactlyTwoGroups: '“{column}” ({field}) tem {count} grupos nas linhas usadas, mas esta análise compara exatamente dois. Escolha uma coluna com dois grupos ou mantenha dois grupos em “Linhas a analisar”.',
    atLeastTwoGroups: '“{column}” ({field}) tem apenas {count} grupo(s) nas linhas usadas; esta análise precisa de pelo menos dois. Escolha outra coluna ou revise “Linhas a analisar”.',
    noValues: '“{column}” ({field}) não tem valores numéricos nas linhas usadas. Revise a coluna, seus valores ausentes e “Linhas a analisar”.',
    fromRStats: 'Erro do rStats.js: “{message}” Revise as colunas selecionadas e as configurações e execute novamente.',
  },
};

// The "Data" menu in the worksheet pane (components/DataMenu.vue) and the centre views it opens.
export const dataMenuMessages = {
  en: { menu: 'Data', menuLabel: 'Data menu', overview: 'Data overview', chart: 'Chart', files: 'Files', edit: 'Edit', view: 'View', variableDetails: 'Variable details' },
  ja: { menu: 'データ', menuLabel: 'データのメニュー', overview: 'データの概要', chart: 'グラフ', files: 'ファイル', edit: '編集', view: '表示', variableDetails: '変数の詳細' },
  zh: { menu: '数据', menuLabel: '数据菜单', overview: '数据概览', chart: '图表', files: '文件', edit: '编辑', view: '视图', variableDetails: '变量详情' },
  ko: { menu: '데이터', menuLabel: '데이터 메뉴', overview: '데이터 개요', chart: '차트', files: '파일', edit: '편집', view: '보기', variableDetails: '변수 세부 정보' },
  es: { menu: 'Datos', menuLabel: 'Menú de datos', overview: 'Resumen de los datos', chart: 'Gráfico', files: 'Archivos', edit: 'Editar', view: 'Ver', variableDetails: 'Detalles de la variable' },
  de: { menu: 'Daten', menuLabel: 'Datenmenü', overview: 'Datenübersicht', chart: 'Diagramm', files: 'Dateien', edit: 'Bearbeiten', view: 'Ansicht', variableDetails: 'Variablendetails' },
  fr: { menu: 'Données', menuLabel: 'Menu des données', overview: 'Aperçu des données', chart: 'Graphique', files: 'Fichiers', edit: 'Modifier', view: 'Affichage', variableDetails: 'Détails de la variable' },
  'pt-BR': { menu: 'Dados', menuLabel: 'Menu de dados', overview: 'Visão geral dos dados', chart: 'Gráfico', files: 'Arquivos', edit: 'Editar', view: 'Exibir', variableDetails: 'Detalhes da variável' },
};

// Settings > About: versions and links (the details developers need are on the rStats.js demo).
export const aboutMessages = {
  en: { title: 'About this app', studio: 'rStats Studio', engine: 'Statistics engine', demo: 'rStats.js demo (every function, for developers)', source: 'Source code', license: 'MIT License' },
  ja: { title: 'このアプリについて', studio: 'rStats Studio', engine: '統計エンジン', demo: 'rStats.js のデモ (全関数、開発者向け)', source: 'ソースコード', license: 'MIT ライセンス' },
  zh: { title: '关于本应用', studio: 'rStats Studio', engine: '统计引擎', demo: 'rStats.js 演示（全部函数，面向开发者）', source: '源代码', license: 'MIT 许可证' },
  ko: { title: '이 앱 정보', studio: 'rStats Studio', engine: '통계 엔진', demo: 'rStats.js 데모 (모든 함수, 개발자용)', source: '소스 코드', license: 'MIT 라이선스' },
  es: { title: 'Acerca de esta aplicación', studio: 'rStats Studio', engine: 'Motor estadístico', demo: 'Demo de rStats.js (todas las funciones, para desarrolladores)', source: 'Código fuente', license: 'Licencia MIT' },
  de: { title: 'Über diese App', studio: 'rStats Studio', engine: 'Statistik-Engine', demo: 'rStats.js-Demo (alle Funktionen, für Entwickler)', source: 'Quellcode', license: 'MIT-Lizenz' },
  fr: { title: 'À propos de cette application', studio: 'rStats Studio', engine: 'Moteur statistique', demo: 'Démo de rStats.js (toutes les fonctions, pour les développeurs)', source: 'Code source', license: 'Licence MIT' },
  'pt-BR': { title: 'Sobre este aplicativo', studio: 'rStats Studio', engine: 'Mecanismo estatístico', demo: 'Demo do rStats.js (todas as funções, para desenvolvedores)', source: 'Código-fonte', license: 'Licença MIT' },
};

// rStats.js sample datasets (Data menu) and the per-analysis examples (presets).
export const sampleDataMessages = {
  en: { menuItem: 'Open sample data…', title: 'Sample data', intro: 'Datasets published with rStats.js. They are downloaded from the rStats.js site only when you open one; your own data is not sent.', loadingCatalog: 'Loading the list…', rowsColumns: '{rows} rows × {columns} columns', real: 'Real data', synthetic: 'Synthetic data', license: 'Licence', source: 'Source', open: 'Open', opening: 'Opening…', close: 'Close', replaceNote: 'Opening replaces the current data. You can undo it with Ctrl+Z.', opened: 'Opened the sample data "{name}".', errorNetwork: 'The sample data could not be downloaded. Check the network connection and try again. ({detail})', errorHttp: 'The rStats.js site returned an error ({detail}). Try again later.', errorCatalog: 'The list of sample data could not be read ({detail}).', errorUnknown: 'The sample data "{detail}" is not in the rStats.js list.', loadExample: 'Load example', exampleMenuLabel: 'Examples for this analysis', exampleLoaded: 'Loaded the example "{name}". Check the settings, then run.', exampleMissingColumn: 'The example could not be loaded: the data has no column "{column}".', confirmTitle: 'Open the sample data?', confirmMessage: '"{name}" ({license}) will be downloaded from the rStats.js site and replace the current data. You can undo it with Ctrl+Z.', privacyNote: 'Sample data and examples are downloaded from the rStats.js site (github.io) only when you choose them.' },
  ja: { menuItem: 'サンプルデータを開く…', title: 'サンプルデータ', intro: 'rStats.js で公開しているデータです。開いたときだけ rStats.js のサイトから取得します。手元のデータは送りません。', loadingCatalog: '一覧を読み込んでいます…', rowsColumns: '{rows} 行 × {columns} 列', real: '実データ', synthetic: '合成データ', license: 'ライセンス', source: '出典', open: '開く', opening: '開いています…', close: '閉じる', replaceNote: '開くと今のデータを置き換えます。Ctrl+Z で元に戻せます。', opened: 'サンプルデータ「{name}」を開きました。', errorNetwork: 'サンプルデータを取得できませんでした。ネットワークの接続を確かめて、もう一度試してください。({detail})', errorHttp: 'rStats.js のサイトがエラーを返しました ({detail})。時間をおいて試してください。', errorCatalog: 'サンプルデータの一覧を読めませんでした ({detail})。', errorUnknown: 'サンプルデータ「{detail}」は rStats.js の一覧にありません。', loadExample: '例を読み込む', exampleMenuLabel: 'この分析の例', exampleLoaded: '例「{name}」を読み込みました。設定を確かめてから実行してください。', exampleMissingColumn: '例を読み込めませんでした。データに列「{column}」がありません。', confirmTitle: 'サンプルデータを開きますか？', confirmMessage: '「{name}」({license}) を rStats.js のサイトから取得し、今のデータを置き換えます。Ctrl+Z で元に戻せます。', privacyNote: 'サンプルデータと例は、選んだときだけ rStats.js のサイト (github.io) から取得します。' },
  zh: { menuItem: '打开示例数据…', title: '示例数据', intro: '随 rStats.js 发布的数据集。仅在打开时从 rStats.js 网站下载，不会发送您自己的数据。', loadingCatalog: '正在加载列表…', rowsColumns: '{rows} 行 × {columns} 列', real: '真实数据', synthetic: '合成数据', license: '许可证', source: '来源', open: '打开', opening: '正在打开…', close: '关闭', replaceNote: '打开后将替换当前数据。可按 Ctrl+Z 撤销。', opened: '已打开示例数据“{name}”。', errorNetwork: '无法下载示例数据。请检查网络连接后重试。（{detail}）', errorHttp: 'rStats.js 网站返回错误（{detail}）。请稍后重试。', errorCatalog: '无法读取示例数据列表（{detail}）。', errorUnknown: '示例数据“{detail}”不在 rStats.js 列表中。', loadExample: '加载示例', exampleMenuLabel: '此分析的示例', exampleLoaded: '已加载示例“{name}”。请检查设置后运行。', exampleMissingColumn: '无法加载示例：数据中没有列“{column}”。', confirmTitle: '打开示例数据？', confirmMessage: '将从 rStats.js 网站下载“{name}”（{license}）并替换当前数据。可按 Ctrl+Z 撤销。', privacyNote: '示例数据和示例仅在您选择时从 rStats.js 网站（github.io）下载。' },
  ko: { menuItem: '샘플 데이터 열기…', title: '샘플 데이터', intro: 'rStats.js와 함께 공개된 데이터입니다. 열 때만 rStats.js 사이트에서 내려받으며, 사용자의 데이터는 보내지 않습니다.', loadingCatalog: '목록을 불러오는 중…', rowsColumns: '{rows}행 × {columns}열', real: '실제 데이터', synthetic: '합성 데이터', license: '라이선스', source: '출처', open: '열기', opening: '여는 중…', close: '닫기', replaceNote: '열면 현재 데이터를 대체합니다. Ctrl+Z로 되돌릴 수 있습니다.', opened: '샘플 데이터 "{name}"을(를) 열었습니다.', errorNetwork: '샘플 데이터를 내려받지 못했습니다. 네트워크 연결을 확인하고 다시 시도하세요. ({detail})', errorHttp: 'rStats.js 사이트가 오류를 반환했습니다 ({detail}). 나중에 다시 시도하세요.', errorCatalog: '샘플 데이터 목록을 읽지 못했습니다 ({detail}).', errorUnknown: '샘플 데이터 "{detail}"이(가) rStats.js 목록에 없습니다.', loadExample: '예제 불러오기', exampleMenuLabel: '이 분석의 예제', exampleLoaded: '예제 "{name}"을(를) 불러왔습니다. 설정을 확인한 뒤 실행하세요.', exampleMissingColumn: '예제를 불러오지 못했습니다: 데이터에 "{column}" 열이 없습니다.', confirmTitle: '샘플 데이터를 열까요?', confirmMessage: '"{name}"({license})을(를) rStats.js 사이트에서 내려받아 현재 데이터를 대체합니다. Ctrl+Z로 되돌릴 수 있습니다.', privacyNote: '샘플 데이터와 예제는 선택했을 때만 rStats.js 사이트(github.io)에서 내려받습니다.' },
  es: { menuItem: 'Abrir datos de ejemplo…', title: 'Datos de ejemplo', intro: 'Conjuntos de datos publicados con rStats.js. Se descargan del sitio de rStats.js solo cuando abre uno; sus propios datos no se envían.', loadingCatalog: 'Cargando la lista…', rowsColumns: '{rows} filas × {columns} columnas', real: 'Datos reales', synthetic: 'Datos sintéticos', license: 'Licencia', source: 'Fuente', open: 'Abrir', opening: 'Abriendo…', close: 'Cerrar', replaceNote: 'Al abrirlos se reemplazan los datos actuales. Puede deshacerlo con Ctrl+Z.', opened: 'Se abrieron los datos de ejemplo «{name}».', errorNetwork: 'No se pudieron descargar los datos de ejemplo. Compruebe la conexión de red e inténtelo de nuevo. ({detail})', errorHttp: 'El sitio de rStats.js devolvió un error ({detail}). Inténtelo más tarde.', errorCatalog: 'No se pudo leer la lista de datos de ejemplo ({detail}).', errorUnknown: 'Los datos de ejemplo «{detail}» no están en la lista de rStats.js.', loadExample: 'Cargar ejemplo', exampleMenuLabel: 'Ejemplos para este análisis', exampleLoaded: 'Se cargó el ejemplo «{name}». Revise la configuración y ejecute.', exampleMissingColumn: 'No se pudo cargar el ejemplo: los datos no tienen la columna «{column}».', confirmTitle: '¿Abrir los datos de ejemplo?', confirmMessage: '«{name}» ({license}) se descargará del sitio de rStats.js y reemplazará los datos actuales. Puede deshacerlo con Ctrl+Z.', privacyNote: 'Los datos de ejemplo y los ejemplos se descargan del sitio de rStats.js (github.io) solo cuando los elige.' },
  de: { menuItem: 'Beispieldaten öffnen…', title: 'Beispieldaten', intro: 'Mit rStats.js veröffentlichte Datensätze. Sie werden nur beim Öffnen von der rStats.js-Website geladen; Ihre eigenen Daten werden nicht gesendet.', loadingCatalog: 'Liste wird geladen…', rowsColumns: '{rows} Zeilen × {columns} Spalten', real: 'Echte Daten', synthetic: 'Synthetische Daten', license: 'Lizenz', source: 'Quelle', open: 'Öffnen', opening: 'Wird geöffnet…', close: 'Schließen', replaceNote: 'Beim Öffnen werden die aktuellen Daten ersetzt. Mit Strg+Z rückgängig machen.', opened: 'Beispieldaten „{name}“ geöffnet.', errorNetwork: 'Die Beispieldaten konnten nicht geladen werden. Prüfen Sie die Netzwerkverbindung und versuchen Sie es erneut. ({detail})', errorHttp: 'Die rStats.js-Website hat einen Fehler gemeldet ({detail}). Versuchen Sie es später erneut.', errorCatalog: 'Die Liste der Beispieldaten konnte nicht gelesen werden ({detail}).', errorUnknown: 'Die Beispieldaten „{detail}“ sind nicht in der rStats.js-Liste.', loadExample: 'Beispiel laden', exampleMenuLabel: 'Beispiele für diese Analyse', exampleLoaded: 'Beispiel „{name}“ geladen. Prüfen Sie die Einstellungen und führen Sie die Analyse aus.', exampleMissingColumn: 'Das Beispiel konnte nicht geladen werden: Die Daten haben keine Spalte „{column}“.', confirmTitle: 'Beispieldaten öffnen?', confirmMessage: '„{name}“ ({license}) wird von der rStats.js-Website geladen und ersetzt die aktuellen Daten. Mit Strg+Z rückgängig machen.', privacyNote: 'Beispieldaten und Beispiele werden nur bei Auswahl von der rStats.js-Website (github.io) geladen.' },
  fr: { menuItem: 'Ouvrir des données d’exemple…', title: 'Données d’exemple', intro: 'Jeux de données publiés avec rStats.js. Ils sont téléchargés depuis le site de rStats.js uniquement à l’ouverture ; vos propres données ne sont pas envoyées.', loadingCatalog: 'Chargement de la liste…', rowsColumns: '{rows} lignes × {columns} colonnes', real: 'Données réelles', synthetic: 'Données synthétiques', license: 'Licence', source: 'Source', open: 'Ouvrir', opening: 'Ouverture…', close: 'Fermer', replaceNote: 'L’ouverture remplace les données actuelles. Annulez avec Ctrl+Z.', opened: 'Données d’exemple « {name} » ouvertes.', errorNetwork: 'Impossible de télécharger les données d’exemple. Vérifiez la connexion réseau et réessayez. ({detail})', errorHttp: 'Le site de rStats.js a renvoyé une erreur ({detail}). Réessayez plus tard.', errorCatalog: 'Impossible de lire la liste des données d’exemple ({detail}).', errorUnknown: 'Les données d’exemple « {detail} » ne figurent pas dans la liste de rStats.js.', loadExample: 'Charger un exemple', exampleMenuLabel: 'Exemples pour cette analyse', exampleLoaded: 'Exemple « {name} » chargé. Vérifiez les paramètres, puis lancez l’analyse.', exampleMissingColumn: 'Impossible de charger l’exemple : les données n’ont pas de colonne « {column} ».', confirmTitle: 'Ouvrir les données d’exemple ?', confirmMessage: '« {name} » ({license}) sera téléchargé depuis le site de rStats.js et remplacera les données actuelles. Annulez avec Ctrl+Z.', privacyNote: 'Les données d’exemple et les exemples sont téléchargés depuis le site de rStats.js (github.io) uniquement lorsque vous les choisissez.' },
  'pt-BR': { menuItem: 'Abrir dados de exemplo…', title: 'Dados de exemplo', intro: 'Conjuntos de dados publicados com o rStats.js. São baixados do site do rStats.js apenas quando você abre um; seus próprios dados não são enviados.', loadingCatalog: 'Carregando a lista…', rowsColumns: '{rows} linhas × {columns} colunas', real: 'Dados reais', synthetic: 'Dados sintéticos', license: 'Licença', source: 'Fonte', open: 'Abrir', opening: 'Abrindo…', close: 'Fechar', replaceNote: 'Abrir substitui os dados atuais. Desfaça com Ctrl+Z.', opened: 'Dados de exemplo "{name}" abertos.', errorNetwork: 'Não foi possível baixar os dados de exemplo. Verifique a conexão de rede e tente novamente. ({detail})', errorHttp: 'O site do rStats.js retornou um erro ({detail}). Tente mais tarde.', errorCatalog: 'Não foi possível ler a lista de dados de exemplo ({detail}).', errorUnknown: 'Os dados de exemplo "{detail}" não estão na lista do rStats.js.', loadExample: 'Carregar exemplo', exampleMenuLabel: 'Exemplos para esta análise', exampleLoaded: 'Exemplo "{name}" carregado. Confira as configurações e execute.', exampleMissingColumn: 'Não foi possível carregar o exemplo: os dados não têm a coluna "{column}".', confirmTitle: 'Abrir os dados de exemplo?', confirmMessage: '"{name}" ({license}) será baixado do site do rStats.js e substituirá os dados atuais. Desfaça com Ctrl+Z.', privacyNote: 'Os dados de exemplo e os exemplos são baixados do site do rStats.js (github.io) apenas quando você os escolhe.' },
};

// The chart menu (components/PlotChart.vue): saving, copying, the enlarged view and the data table.
export const chartMenuMessages = {
  en: { menu: 'Chart options: {title}', menuLabel: 'Chart options', saveSvg: 'Save as SVG', savePng: 'Save as PNG', copyPng: 'Copy image', copied: 'Copied the chart as an image.', copyFailed: 'The chart could not be copied. Save it as PNG instead.', saveFailed: 'The chart could not be saved.', enlarge: 'Enlarge', close: 'Close', showTable: 'Show data as a table', hideTable: 'Hide the data table', tableCaption: 'Data of the chart: {title}', renderFailed: 'The chart could not be drawn: {detail}' },
  ja: { menu: '図の操作: {title}', menuLabel: '図の操作', saveSvg: 'SVG で保存', savePng: 'PNG で保存', copyPng: '画像をコピー', copied: '図を画像としてコピーしました。', copyFailed: '図をコピーできませんでした。PNG で保存してください。', saveFailed: '図を保存できませんでした。', enlarge: '拡大', close: '閉じる', showTable: 'データを表で見る', hideTable: 'データの表を閉じる', tableCaption: '図のデータ: {title}', renderFailed: '図を描けませんでした: {detail}' },
  zh: { menu: '图表操作: {title}', menuLabel: '图表操作', saveSvg: '保存为 SVG', savePng: '保存为 PNG', copyPng: '复制图片', copied: '已将图表复制为图片。', copyFailed: '无法复制图表。请改为保存为 PNG。', saveFailed: '无法保存图表。', enlarge: '放大', close: '关闭', showTable: '以表格查看数据', hideTable: '关闭数据表', tableCaption: '图表数据: {title}', renderFailed: '无法绘制图表: {detail}' },
  ko: { menu: '차트 작업: {title}', menuLabel: '차트 작업', saveSvg: 'SVG로 저장', savePng: 'PNG로 저장', copyPng: '이미지 복사', copied: '차트를 이미지로 복사했습니다.', copyFailed: '차트를 복사하지 못했습니다. PNG로 저장하세요.', saveFailed: '차트를 저장하지 못했습니다.', enlarge: '확대', close: '닫기', showTable: '데이터를 표로 보기', hideTable: '데이터 표 닫기', tableCaption: '차트 데이터: {title}', renderFailed: '차트를 그리지 못했습니다: {detail}' },
  es: { menu: 'Opciones del gráfico: {title}', menuLabel: 'Opciones del gráfico', saveSvg: 'Guardar como SVG', savePng: 'Guardar como PNG', copyPng: 'Copiar imagen', copied: 'Se copió el gráfico como imagen.', copyFailed: 'No se pudo copiar el gráfico. Guárdelo como PNG.', saveFailed: 'No se pudo guardar el gráfico.', enlarge: 'Ampliar', close: 'Cerrar', showTable: 'Ver los datos como tabla', hideTable: 'Ocultar la tabla de datos', tableCaption: 'Datos del gráfico: {title}', renderFailed: 'No se pudo dibujar el gráfico: {detail}' },
  de: { menu: 'Diagrammoptionen: {title}', menuLabel: 'Diagrammoptionen', saveSvg: 'Als SVG speichern', savePng: 'Als PNG speichern', copyPng: 'Bild kopieren', copied: 'Das Diagramm wurde als Bild kopiert.', copyFailed: 'Das Diagramm konnte nicht kopiert werden. Speichern Sie es als PNG.', saveFailed: 'Das Diagramm konnte nicht gespeichert werden.', enlarge: 'Vergrößern', close: 'Schließen', showTable: 'Daten als Tabelle anzeigen', hideTable: 'Datentabelle ausblenden', tableCaption: 'Daten des Diagramms: {title}', renderFailed: 'Das Diagramm konnte nicht gezeichnet werden: {detail}' },
  fr: { menu: 'Options du graphique : {title}', menuLabel: 'Options du graphique', saveSvg: 'Enregistrer en SVG', savePng: 'Enregistrer en PNG', copyPng: 'Copier l’image', copied: 'Le graphique a été copié en tant qu’image.', copyFailed: 'Impossible de copier le graphique. Enregistrez-le en PNG.', saveFailed: 'Impossible d’enregistrer le graphique.', enlarge: 'Agrandir', close: 'Fermer', showTable: 'Afficher les données sous forme de tableau', hideTable: 'Masquer le tableau de données', tableCaption: 'Données du graphique : {title}', renderFailed: 'Impossible de dessiner le graphique : {detail}' },
  'pt-BR': { menu: 'Opções do gráfico: {title}', menuLabel: 'Opções do gráfico', saveSvg: 'Salvar como SVG', savePng: 'Salvar como PNG', copyPng: 'Copiar imagem', copied: 'O gráfico foi copiado como imagem.', copyFailed: 'Não foi possível copiar o gráfico. Salve-o como PNG.', saveFailed: 'Não foi possível salvar o gráfico.', enlarge: 'Ampliar', close: 'Fechar', showTable: 'Ver os dados como tabela', hideTable: 'Ocultar a tabela de dados', tableCaption: 'Dados do gráfico: {title}', renderFailed: 'Não foi possível desenhar o gráfico: {detail}' },
};

// Saving and resuming work (Notebook pane "Work" menu, Resume dialog; composables/useWorkSession.js).
export const workMessages = {
  en: {"menu": "Work", "menuLabel": "Work menu", "resume": "Resume…", "saveBrowser": "Save in this browser", "exportProject": "Export project (.rstatsproj)", "importProject": "Open project file…", "autosave": "Autosave", "savedAgo": "Saved {time}", "notSaved": "Not saved in this browser", "unsaved": "Unsaved changes", "saved": "Saved in this browser.", "savedAsCopy": "Another tab had saved this work, so it was saved as \"{name}\".", "errorQuota": "The work is too large to save in this browser. Export it as a project file (.rstatsproj) instead.", "errorUnavailable": "This browser does not allow saving here (for example in a private window). Export the work as a project file (.rstatsproj) instead.", "errorFailed": "The work could not be saved in this browser ({detail}). Export it as a project file (.rstatsproj) instead.", "autosaveFailed": "Autosave failed. {reason}", "resumeTitle": "Resume work", "resumeIntro": "Works saved in this browser, newest first.", "resumeEmpty": "No work is saved in this browser.", "open": "Open", "delete": "Delete", "name": "Name of the work", "current": "Open in this tab", "rowsColumns": "{rows} rows × {columns} columns", "blocks": "{n} Notebook blocks", "confirmDeleteTitle": "Delete this saved work?", "confirmDelete": "\"{name}\" will be deleted from this browser. This cannot be undone.", "confirmReplaceTitle": "Replace the current work?", "confirmReplace": "The current work has unsaved changes. Opening \"{name}\" replaces it.", "resumed": "Opened \"{name}\".", "loadFailed": "The saved work could not be opened ({detail}).", "previousSave": "Previous save", "close": "Close", "autosaveHelp": "Saves the whole work (data, Notebook, reports) in this browser a moment after each change. Do not use it on a shared computer."},
  ja: {"menu": "作業", "menuLabel": "作業のメニュー", "resume": "再開…", "saveBrowser": "このブラウザに保存", "exportProject": "プロジェクトを書き出す (.rstatsproj)", "importProject": "プロジェクトファイルを開く…", "autosave": "自動保存", "savedAgo": "保存: {time}", "notSaved": "このブラウザには未保存", "unsaved": "保存していない変更があります", "saved": "このブラウザに保存しました。", "savedAsCopy": "別のタブがこの作業を保存していたので、「{name}」として保存しました。", "errorQuota": "作業が大きすぎて、このブラウザに保存できません。プロジェクトファイル (.rstatsproj) に書き出してください。", "errorUnavailable": "このブラウザでは保存できません (プライベートウィンドウなど)。プロジェクトファイル (.rstatsproj) に書き出してください。", "errorFailed": "このブラウザに保存できませんでした ({detail})。プロジェクトファイル (.rstatsproj) に書き出してください。", "autosaveFailed": "自動保存に失敗しました。{reason}", "resumeTitle": "作業を再開", "resumeIntro": "このブラウザに保存した作業です (新しい順)。", "resumeEmpty": "このブラウザに保存した作業はありません。", "open": "開く", "delete": "削除", "name": "作業の名前", "current": "このタブで開いています", "rowsColumns": "{rows} 行 × {columns} 列", "blocks": "Notebook のブロック {n} 個", "confirmDeleteTitle": "保存した作業を削除しますか？", "confirmDelete": "「{name}」をこのブラウザから削除します。元に戻せません。", "confirmReplaceTitle": "今の作業を置き換えますか？", "confirmReplace": "今の作業には保存していない変更があります。「{name}」を開くと置き換わります。", "resumed": "「{name}」を開きました。", "loadFailed": "保存した作業を開けませんでした ({detail})。", "previousSave": "以前の保存", "close": "閉じる", "autosaveHelp": "変更のたびに、少し後で作業全体 (データ、Notebook、レポート) をこのブラウザに保存します。共用のパソコンでは使わないでください。"},
  zh: {"menu": "工作", "menuLabel": "工作菜单", "resume": "继续…", "saveBrowser": "保存到此浏览器", "exportProject": "导出项目 (.rstatsproj)", "importProject": "打开项目文件…", "autosave": "自动保存", "savedAgo": "已保存: {time}", "notSaved": "尚未保存到此浏览器", "unsaved": "有未保存的更改", "saved": "已保存到此浏览器。", "savedAsCopy": "另一个标签页已保存此工作，因此另存为“{name}”。", "errorQuota": "工作太大，无法保存到此浏览器。请改为导出项目文件 (.rstatsproj)。", "errorUnavailable": "此浏览器不允许在此保存（例如隐私窗口）。请改为导出项目文件 (.rstatsproj)。", "errorFailed": "无法保存到此浏览器（{detail}）。请改为导出项目文件 (.rstatsproj)。", "autosaveFailed": "自动保存失败。{reason}", "resumeTitle": "继续工作", "resumeIntro": "保存在此浏览器中的工作（按时间从新到旧）。", "resumeEmpty": "此浏览器中没有保存的工作。", "open": "打开", "delete": "删除", "name": "工作名称", "current": "已在此标签页打开", "rowsColumns": "{rows} 行 × {columns} 列", "blocks": "Notebook 区块 {n} 个", "confirmDeleteTitle": "删除此保存的工作？", "confirmDelete": "将从此浏览器删除“{name}”。此操作无法撤销。", "confirmReplaceTitle": "替换当前工作？", "confirmReplace": "当前工作有未保存的更改。打开“{name}”将替换它。", "resumed": "已打开“{name}”。", "loadFailed": "无法打开保存的工作（{detail}）。", "previousSave": "以前的保存", "close": "关闭", "autosaveHelp": "每次更改后稍等片刻，将整个工作（数据、Notebook、报告）保存到此浏览器。请勿在共用电脑上使用。"},
  ko: {"menu": "작업", "menuLabel": "작업 메뉴", "resume": "이어서 하기…", "saveBrowser": "이 브라우저에 저장", "exportProject": "프로젝트 내보내기 (.rstatsproj)", "importProject": "프로젝트 파일 열기…", "autosave": "자동 저장", "savedAgo": "저장: {time}", "notSaved": "이 브라우저에 저장되지 않음", "unsaved": "저장하지 않은 변경 사항이 있습니다", "saved": "이 브라우저에 저장했습니다.", "savedAsCopy": "다른 탭에서 이 작업을 저장했으므로 \"{name}\"(으)로 저장했습니다.", "errorQuota": "작업이 너무 커서 이 브라우저에 저장할 수 없습니다. 프로젝트 파일 (.rstatsproj)로 내보내세요.", "errorUnavailable": "이 브라우저에서는 저장할 수 없습니다 (예: 시크릿 창). 프로젝트 파일 (.rstatsproj)로 내보내세요.", "errorFailed": "이 브라우저에 저장하지 못했습니다 ({detail}). 프로젝트 파일 (.rstatsproj)로 내보내세요.", "autosaveFailed": "자동 저장에 실패했습니다. {reason}", "resumeTitle": "작업 이어서 하기", "resumeIntro": "이 브라우저에 저장한 작업입니다 (최신순).", "resumeEmpty": "이 브라우저에 저장한 작업이 없습니다.", "open": "열기", "delete": "삭제", "name": "작업 이름", "current": "이 탭에서 열려 있음", "rowsColumns": "{rows}행 × {columns}열", "blocks": "Notebook 블록 {n}개", "confirmDeleteTitle": "저장한 작업을 삭제할까요?", "confirmDelete": "\"{name}\"을(를) 이 브라우저에서 삭제합니다. 되돌릴 수 없습니다.", "confirmReplaceTitle": "현재 작업을 대체할까요?", "confirmReplace": "현재 작업에 저장하지 않은 변경 사항이 있습니다. \"{name}\"을(를) 열면 대체됩니다.", "resumed": "\"{name}\"을(를) 열었습니다.", "loadFailed": "저장한 작업을 열지 못했습니다 ({detail}).", "previousSave": "이전 저장", "close": "닫기", "autosaveHelp": "변경할 때마다 잠시 후 작업 전체 (데이터, Notebook, 보고서)를 이 브라우저에 저장합니다. 공용 컴퓨터에서는 사용하지 마세요."},
  es: {"menu": "Trabajo", "menuLabel": "Menú de trabajo", "resume": "Reanudar…", "saveBrowser": "Guardar en este navegador", "exportProject": "Exportar proyecto (.rstatsproj)", "importProject": "Abrir archivo de proyecto…", "autosave": "Guardado automático", "savedAgo": "Guardado {time}", "notSaved": "No guardado en este navegador", "unsaved": "Hay cambios sin guardar", "saved": "Guardado en este navegador.", "savedAsCopy": "Otra pestaña había guardado este trabajo, así que se guardó como «{name}».", "errorQuota": "El trabajo es demasiado grande para guardarlo en este navegador. Expórtelo como archivo de proyecto (.rstatsproj).", "errorUnavailable": "Este navegador no permite guardar aquí (por ejemplo, en una ventana privada). Exporte el trabajo como archivo de proyecto (.rstatsproj).", "errorFailed": "No se pudo guardar en este navegador ({detail}). Expórtelo como archivo de proyecto (.rstatsproj).", "autosaveFailed": "Falló el guardado automático. {reason}", "resumeTitle": "Reanudar trabajo", "resumeIntro": "Trabajos guardados en este navegador, del más reciente al más antiguo.", "resumeEmpty": "No hay trabajos guardados en este navegador.", "open": "Abrir", "delete": "Eliminar", "name": "Nombre del trabajo", "current": "Abierto en esta pestaña", "rowsColumns": "{rows} filas × {columns} columnas", "blocks": "{n} bloques del Notebook", "confirmDeleteTitle": "¿Eliminar este trabajo guardado?", "confirmDelete": "«{name}» se eliminará de este navegador. No se puede deshacer.", "confirmReplaceTitle": "¿Reemplazar el trabajo actual?", "confirmReplace": "El trabajo actual tiene cambios sin guardar. Abrir «{name}» lo reemplaza.", "resumed": "Se abrió «{name}».", "loadFailed": "No se pudo abrir el trabajo guardado ({detail}).", "previousSave": "Guardado anterior", "close": "Cerrar", "autosaveHelp": "Guarda todo el trabajo (datos, Notebook, informes) en este navegador poco después de cada cambio. No lo use en un equipo compartido."},
  de: {"menu": "Arbeit", "menuLabel": "Arbeitsmenü", "resume": "Fortsetzen…", "saveBrowser": "In diesem Browser speichern", "exportProject": "Projekt exportieren (.rstatsproj)", "importProject": "Projektdatei öffnen…", "autosave": "Automatisch speichern", "savedAgo": "Gespeichert {time}", "notSaved": "Nicht in diesem Browser gespeichert", "unsaved": "Ungespeicherte Änderungen", "saved": "In diesem Browser gespeichert.", "savedAsCopy": "Ein anderer Tab hatte diese Arbeit gespeichert; sie wurde daher als „{name}“ gespeichert.", "errorQuota": "Die Arbeit ist zu groß, um sie in diesem Browser zu speichern. Exportieren Sie sie stattdessen als Projektdatei (.rstatsproj).", "errorUnavailable": "Dieser Browser erlaubt hier kein Speichern (z. B. im privaten Fenster). Exportieren Sie die Arbeit als Projektdatei (.rstatsproj).", "errorFailed": "Die Arbeit konnte nicht in diesem Browser gespeichert werden ({detail}). Exportieren Sie sie als Projektdatei (.rstatsproj).", "autosaveFailed": "Automatisches Speichern fehlgeschlagen. {reason}", "resumeTitle": "Arbeit fortsetzen", "resumeIntro": "In diesem Browser gespeicherte Arbeiten, die neueste zuerst.", "resumeEmpty": "In diesem Browser ist keine Arbeit gespeichert.", "open": "Öffnen", "delete": "Löschen", "name": "Name der Arbeit", "current": "In diesem Tab geöffnet", "rowsColumns": "{rows} Zeilen × {columns} Spalten", "blocks": "{n} Notebook-Blöcke", "confirmDeleteTitle": "Diese gespeicherte Arbeit löschen?", "confirmDelete": "„{name}“ wird aus diesem Browser gelöscht. Das lässt sich nicht rückgängig machen.", "confirmReplaceTitle": "Aktuelle Arbeit ersetzen?", "confirmReplace": "Die aktuelle Arbeit hat ungespeicherte Änderungen. Wenn Sie „{name}“ öffnen, wird sie ersetzt.", "resumed": "„{name}“ geöffnet.", "loadFailed": "Die gespeicherte Arbeit konnte nicht geöffnet werden ({detail}).", "previousSave": "Frühere Speicherung", "close": "Schließen", "autosaveHelp": "Speichert die ganze Arbeit (Daten, Notebook, Berichte) kurz nach jeder Änderung in diesem Browser. Nicht auf einem gemeinsam genutzten Computer verwenden."},
  fr: {"menu": "Travail", "menuLabel": "Menu du travail", "resume": "Reprendre…", "saveBrowser": "Enregistrer dans ce navigateur", "exportProject": "Exporter le projet (.rstatsproj)", "importProject": "Ouvrir un fichier de projet…", "autosave": "Enregistrement automatique", "savedAgo": "Enregistré {time}", "notSaved": "Non enregistré dans ce navigateur", "unsaved": "Modifications non enregistrées", "saved": "Enregistré dans ce navigateur.", "savedAsCopy": "Un autre onglet avait enregistré ce travail ; il a donc été enregistré sous « {name} ».", "errorQuota": "Le travail est trop volumineux pour être enregistré dans ce navigateur. Exportez-le plutôt en fichier de projet (.rstatsproj).", "errorUnavailable": "Ce navigateur ne permet pas d’enregistrer ici (par exemple en navigation privée). Exportez le travail en fichier de projet (.rstatsproj).", "errorFailed": "Impossible d’enregistrer dans ce navigateur ({detail}). Exportez-le en fichier de projet (.rstatsproj).", "autosaveFailed": "L’enregistrement automatique a échoué. {reason}", "resumeTitle": "Reprendre un travail", "resumeIntro": "Travaux enregistrés dans ce navigateur, du plus récent au plus ancien.", "resumeEmpty": "Aucun travail n’est enregistré dans ce navigateur.", "open": "Ouvrir", "delete": "Supprimer", "name": "Nom du travail", "current": "Ouvert dans cet onglet", "rowsColumns": "{rows} lignes × {columns} colonnes", "blocks": "{n} blocs du Notebook", "confirmDeleteTitle": "Supprimer ce travail enregistré ?", "confirmDelete": "« {name} » sera supprimé de ce navigateur. Cette action est irréversible.", "confirmReplaceTitle": "Remplacer le travail actuel ?", "confirmReplace": "Le travail actuel a des modifications non enregistrées. Ouvrir « {name} » le remplace.", "resumed": "« {name} » ouvert.", "loadFailed": "Impossible d’ouvrir le travail enregistré ({detail}).", "previousSave": "Enregistrement précédent", "close": "Fermer", "autosaveHelp": "Enregistre tout le travail (données, Notebook, rapports) dans ce navigateur peu après chaque modification. Ne l’utilisez pas sur un ordinateur partagé."},
  'pt-BR': {"menu": "Trabalho", "menuLabel": "Menu do trabalho", "resume": "Retomar…", "saveBrowser": "Salvar neste navegador", "exportProject": "Exportar projeto (.rstatsproj)", "importProject": "Abrir arquivo de projeto…", "autosave": "Salvamento automático", "savedAgo": "Salvo {time}", "notSaved": "Não salvo neste navegador", "unsaved": "Há alterações não salvas", "saved": "Salvo neste navegador.", "savedAsCopy": "Outra aba havia salvado este trabalho, então ele foi salvo como \"{name}\".", "errorQuota": "O trabalho é grande demais para salvar neste navegador. Exporte-o como arquivo de projeto (.rstatsproj).", "errorUnavailable": "Este navegador não permite salvar aqui (por exemplo, em uma janela anônima). Exporte o trabalho como arquivo de projeto (.rstatsproj).", "errorFailed": "Não foi possível salvar neste navegador ({detail}). Exporte-o como arquivo de projeto (.rstatsproj).", "autosaveFailed": "O salvamento automático falhou. {reason}", "resumeTitle": "Retomar trabalho", "resumeIntro": "Trabalhos salvos neste navegador, do mais recente ao mais antigo.", "resumeEmpty": "Nenhum trabalho salvo neste navegador.", "open": "Abrir", "delete": "Excluir", "name": "Nome do trabalho", "current": "Aberto nesta aba", "rowsColumns": "{rows} linhas × {columns} colunas", "blocks": "{n} blocos do Notebook", "confirmDeleteTitle": "Excluir este trabalho salvo?", "confirmDelete": "\"{name}\" será excluído deste navegador. Não é possível desfazer.", "confirmReplaceTitle": "Substituir o trabalho atual?", "confirmReplace": "O trabalho atual tem alterações não salvas. Abrir \"{name}\" o substitui.", "resumed": "\"{name}\" aberto.", "loadFailed": "Não foi possível abrir o trabalho salvo ({detail}).", "previousSave": "Salvamento anterior", "close": "Fechar", "autosaveHelp": "Salva todo o trabalho (dados, Notebook, relatórios) neste navegador pouco depois de cada alteração. Não use em um computador compartilhado."},
};
