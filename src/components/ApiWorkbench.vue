<script setup>
import { computed, ref, watch } from 'vue';
import { apiAreas, apiFunctionIndex, apiFunctionCandidates, resolveApiFunction } from '../data/rstats-api-catalogue.js';
import { getOptionSchema } from '../data/rstats-option-schemas.js';
import { getArgumentSchema } from '../data/rstats-argument-schemas.js';
import { getApiMethodStatus } from '../data/rstats-api-status.js';
import { getApiSignature, getDefaultOverloadIndex, getGeneratedArgumentSchema, getGeneratedOptionSchema } from '../data/rstats-api-signatures.js';
import { executeApiExpression, executeApiFormula, formulaHelpExamples, parseApiCall } from '../services/formula.js';
import { loadRStats, loadRStatsArea } from '../services/rstats.js';
import { filterApiAreas } from '../services/api-search.js';

import { toAnalysisData } from '../services/analysisData.js';
import ApiOptionFields from './ApiOptionFields.vue';
import { readFileBytes } from '../services/fileBytes.js';

const props = defineProps({
  dataset: { type: Object, required: true },
  locale: { type: String, default: 'en' },
});

const words = {
  en: { nestedOptions:'Nested options', enum:'Choice', vector:'Vector', matrix:'Matrix', restArray:'Repeated positional arguments (JSON array)', useArgument:'Use argument', useOption:'Use option', omitted:'Use library default', title:'rStats.js API workbench', intro:'Explore the pinned engine API. Every listed entry is loaded on demand.', search:'Search functions', area:'API area', method:'Function', gui:'Guided GUI', formula:'Formula / API call', arguments:'Positional arguments', addArgument:'Add argument', remove:'Remove', argumentType:'Input type', column:'Dataset column', data:'Data frame', formulaString:'Formula / string', json:'JSON value', file:'File bytes', previous:'Previous result', value:'Value', options:'Options object (JSON)', optionBuilder:'Structured options', addOption:'Add option', optionKey:'Key', optionValue:'Value', optionType:'Type', string:'String', number:'Number', boolean:'Boolean', json:'JSON', null:'Null', run:'Run function', running:'Running…', docs:'API reference', result:'Result', raw:'Raw result object', noResult:'Select a function, configure its arguments, and run it.', error:'Execution error', example:'Insert example', ready:'Ready', fileNeeded:'Choose a file.', badOptions:'Options must be a JSON object.', unknownFunction:'The selected export is not a runtime function.', modeHint:'The GUI editor preserves arbitrary nested options. Use the Formula mode for compact calls and nested functions.', scope:'This is an API workbench; a catalogue entry is not marked fully integrated until its workflow has passed verification.', smokeTested:'Smoke-tested', guided:'Guided', generic:'Generic', libraryDescription:'Original library description', overloads:'overload signatures' },
  ja: { nestedOptions:'入れ子のオプション', enum:'選択肢', vector:'ベクトル', matrix:'行列', restArray:'繰り返し位置引数（JSON配列）', useArgument:'引数を指定', useOption:'オプションを使用', omitted:'ライブラリの既定値を使用', title:'rStats.js API ワークベンチ', intro:'固定したエンジンの公開APIを探索します。各エントリーポイントは必要時に読み込みます。', search:'関数を検索', area:'API領域', method:'関数', gui:'GUI設定', formula:'Formula / API呼び出し', arguments:'位置引数', addArgument:'引数を追加', remove:'削除', argumentType:'入力形式', column:'データ列', data:'データフレーム', formulaString:'Formula / 文字列', json:'JSON値', file:'ファイルデータ', previous:'直前の結果', value:'値', options:'オプションオブジェクト（JSON）', optionBuilder:'オプションの構造化編集', addOption:'オプションを追加', optionKey:'キー', optionValue:'値', optionType:'型', string:'文字列', number:'数値', boolean:'真偽値', json:'JSON', null:'null', run:'関数を実行', running:'実行中…', docs:'APIリファレンス', result:'結果', raw:'生の結果オブジェクト', noResult:'関数を選び、引数を設定して実行してください。', error:'実行エラー', example:'例を挿入', ready:'準備完了', fileNeeded:'ファイルを選択してください。', badOptions:'オプションはJSONオブジェクトで指定してください。', unknownFunction:'選択したエクスポートは実行可能な関数ではありません。', modeHint:'GUI設定では任意の入れ子オプションを保持できます。複雑な呼び出しにはFormulaモードを使用してください。', scope:'この一覧への掲載だけでは統合完了を意味しません。個別ワークフローの検証後に完了とします。', smokeTested:'テストあり', guided:'ガイド付き', generic:'汎用設定', libraryDescription:'ライブラリ原文の説明', overloads:'オーバーロード署名' },
  zh: { nestedOptions:'嵌套选项', enum:'选项', vector:'向量', matrix:'矩阵', restArray:'重复位置参数（JSON 数组）', useArgument:'使用此参数', useOption:'使用选项', omitted:'使用库默认值', title:'rStats.js API 工作台', intro:'浏览固定版本的引擎 API。各入口按需加载。', search:'搜索函数', area:'API 领域', method:'函数', gui:'图形设置', formula:'Formula / API 调用', arguments:'位置参数', addArgument:'添加参数', remove:'删除', argumentType:'输入类型', column:'数据列', data:'数据框', formulaString:'公式 / 字符串', json:'JSON 值', file:'文件数据', previous:'上一个结果', value:'值', options:'选项对象（JSON）', optionBuilder:'结构化选项', addOption:'添加选项', optionKey:'键', optionValue:'值', optionType:'类型', string:'字符串', number:'数字', boolean:'布尔值', json:'JSON', null:'Null', run:'运行函数', running:'运行中…', docs:'API 参考', result:'结果', raw:'原始结果对象', noResult:'选择函数并配置参数后运行。', error:'执行错误', example:'插入示例', ready:'就绪', fileNeeded:'请选择文件。', badOptions:'选项必须是 JSON 对象。', unknownFunction:'所选导出不是运行时函数。', modeHint:'图形编辑器保留任意嵌套选项。复杂调用可使用 Formula 模式。', scope:'目录条目不代表工作流已完成验证。', smokeTested:'已测试', guided:'引导式', generic:'通用', libraryDescription:'原始库说明', overloads:'个重载签名' },
  ko: { nestedOptions:'중첩 옵션', enum:'선택 항목', vector:'벡터', matrix:'행렬', restArray:'반복 위치 인수(JSON 배열)', useArgument:'인수 사용', useOption:'옵션 사용', omitted:'라이브러리 기본값 사용', title:'rStats.js API 작업대', intro:'고정된 엔진 API를 탐색합니다. 각 엔트리 포인트는 필요할 때 로드됩니다.', search:'함수 검색', area:'API 영역', method:'함수', gui:'GUI 설정', formula:'Formula / API 호출', arguments:'위치 인수', addArgument:'인수 추가', remove:'삭제', argumentType:'입력 유형', column:'데이터 열', data:'데이터 프레임', formulaString:'Formula / 문자열', json:'JSON 값', file:'파일 데이터', previous:'이전 결과', value:'값', options:'옵션 객체 (JSON)', optionBuilder:'구조화 옵션', addOption:'옵션 추가', optionKey:'키', optionValue:'값', optionType:'유형', string:'문자열', number:'숫자', boolean:'불리언', json:'JSON', null:'Null', run:'함수 실행', running:'실행 중…', docs:'API 참조', result:'결과', raw:'원시 결과 객체', noResult:'함수를 선택하고 인수를 설정한 다음 실행하세요.', error:'실행 오류', example:'예제 삽입', ready:'준비됨', fileNeeded:'파일을 선택하세요.', badOptions:'옵션은 JSON 객체여야 합니다.', unknownFunction:'선택한 내보내기는 런타임 함수가 아닙니다.', modeHint:'GUI 편집기는 임의의 중첩 옵션을 보존합니다. 복잡한 호출은 Formula 모드를 사용하세요.', scope:'목록에 표시된 것만으로 워크플로 검증이 완료된 것은 아닙니다.', smokeTested:'테스트됨', guided:'가이드 제공', generic:'일반 설정', libraryDescription:'라이브러리 원문 설명', overloads:'오버로드 서명' },
  es: { nestedOptions:'Opciones anidadas', enum:'Opción', vector:'Vector', matrix:'Matriz', restArray:'Argumentos posicionales repetidos (matriz JSON)', useArgument:'Usar argumento', useOption:'Usar opción', omitted:'Usar el valor predeterminado de la biblioteca', title:'Banco de trabajo de API rStats.js', intro:'Explore la API fijada del motor. Cada módulo se carga bajo demanda.', search:'Buscar funciones', area:'Área de API', method:'Función', gui:'Configuración GUI', formula:'Formula / llamada API', arguments:'Argumentos posicionales', addArgument:'Añadir argumento', remove:'Eliminar', argumentType:'Tipo de entrada', column:'Columna de datos', data:'Marco de datos', formulaString:'Fórmula / texto', json:'Valor JSON', file:'Datos del archivo', previous:'Resultado anterior', value:'Valor', options:'Objeto de opciones (JSON)', optionBuilder:'Opciones estructuradas', addOption:'Añadir opción', optionKey:'Clave', optionValue:'Valor', optionType:'Tipo', string:'Texto', number:'Número', boolean:'Booleano', json:'JSON', null:'Nulo', run:'Ejecutar función', running:'Ejecutando…', docs:'Referencia API', result:'Resultado', raw:'Objeto de resultado', noResult:'Seleccione una función, configure sus argumentos y ejecútela.', error:'Error de ejecución', example:'Insertar ejemplo', ready:'Listo', fileNeeded:'Seleccione un archivo.', badOptions:'Las opciones deben ser un objeto JSON.', unknownFunction:'La exportación seleccionada no es una función en tiempo de ejecución.', modeHint:'El editor GUI conserva opciones anidadas arbitrarias. Use Formula para llamadas compactas.', scope:'Una entrada del catálogo no se considera integrada hasta validar su flujo.', smokeTested:'Probado', guided:'Guiado', generic:'Genérico', libraryDescription:'Descripción original de la biblioteca', overloads:'firmas sobrecargadas' },
  de: { nestedOptions:'Verschachtelte Optionen', enum:'Auswahl', vector:'Vektor', matrix:'Matrix', restArray:'Wiederholte Positionsargumente (JSON-Array)', useArgument:'Argument verwenden', useOption:'Option verwenden', omitted:'Bibliotheksstandard verwenden', title:'rStats.js API-Arbeitsbereich', intro:'Erkunden Sie die festgelegte Engine-API. Jeder Einstiegspunkt wird bei Bedarf geladen.', search:'Funktionen suchen', area:'API-Bereich', method:'Funktion', gui:'GUI-Einstellungen', formula:'Formula / API-Aufruf', arguments:'Positionsargumente', addArgument:'Argument hinzufügen', remove:'Entfernen', argumentType:'Eingabetyp', column:'Datenspalte', data:'Data Frame', formulaString:'Formel / Zeichenfolge', json:'JSON-Wert', file:'Dateidaten', previous:'Vorheriges Ergebnis', value:'Wert', options:'Optionsobjekt (JSON)', optionBuilder:'Strukturierte Optionen', addOption:'Option hinzufügen', optionKey:'Schlüssel', optionValue:'Wert', optionType:'Typ', string:'Text', number:'Zahl', boolean:'Boolesch', json:'JSON', null:'Null', run:'Funktion ausführen', running:'Wird ausgeführt…', docs:'API-Referenz', result:'Ergebnis', raw:'Rohes Ergebnisobjekt', noResult:'Funktion auswählen, Argumente festlegen und ausführen.', error:'Ausführungsfehler', example:'Beispiel einfügen', ready:'Bereit', fileNeeded:'Datei auswählen.', badOptions:'Optionen müssen ein JSON-Objekt sein.', unknownFunction:'Der ausgewählte Export ist keine Laufzeitfunktion.', modeHint:'Der GUI-Editor bewahrt beliebige verschachtelte Optionen. Für kompakte Aufrufe Formula verwenden.', scope:'Ein Katalogeintrag gilt erst nach erfolgreicher Workflow-Prüfung als integriert.', smokeTested:'Getestet', guided:'Geführt', generic:'Allgemein', libraryDescription:'Originale Bibliotheksbeschreibung', overloads:'überladene Signaturen' },
  fr: { nestedOptions:'Options imbriquées', enum:'Choix', vector:'Vecteur', matrix:'Matrice', restArray:'Arguments positionnels répétés (tableau JSON)', useArgument:'Utiliser l’argument', useOption:'Utiliser l’option', omitted:'Utiliser la valeur par défaut de la bibliothèque', title:'Espace de travail API rStats.js', intro:'Explorez l’API de la version épinglée. Chaque module est chargé à la demande.', search:'Rechercher des fonctions', area:'Domaine API', method:'Fonction', gui:'Configuration GUI', formula:'Formula / appel API', arguments:'Arguments positionnels', addArgument:'Ajouter un argument', remove:'Supprimer', argumentType:'Type d’entrée', column:'Colonne de données', data:'Data frame', formulaString:'Formule / texte', json:'Valeur JSON', file:'Données du fichier', previous:'Résultat précédent', value:'Valeur', options:'Objet options (JSON)', optionBuilder:'Options structurées', addOption:'Ajouter une option', optionKey:'Clé', optionValue:'Valeur', optionType:'Type', string:'Texte', number:'Nombre', boolean:'Booléen', json:'JSON', null:'Null', run:'Exécuter la fonction', running:'Exécution…', docs:'Référence API', result:'Résultat', raw:'Objet résultat brut', noResult:'Sélectionnez une fonction, configurez ses arguments et exécutez-la.', error:'Erreur d’exécution', example:'Insérer un exemple', ready:'Prêt', fileNeeded:'Choisissez un fichier.', badOptions:'Les options doivent être un objet JSON.', unknownFunction:'L’export sélectionné n’est pas une fonction à l’exécution.', modeHint:'L’éditeur GUI conserve les options imbriquées. Utilisez Formula pour les appels compacts.', scope:'Une entrée du catalogue n’est considérée intégrée qu’après validation du flux.', smokeTested:'Testé', guided:'Guidé', generic:'Générique', libraryDescription:'Description originale de la bibliothèque', overloads:'signatures surchargées' },
  'pt-BR': { nestedOptions:'Opções aninhadas', enum:'Opção', vector:'Vetor', matrix:'Matriz', restArray:'Argumentos posicionais repetidos (array JSON)', useArgument:'Usar argumento', useOption:'Usar opção', omitted:'Usar o padrão da biblioteca', title:'Área de trabalho da API rStats.js', intro:'Explore a API fixada do mecanismo. Cada módulo é carregado sob demanda.', search:'Buscar funções', area:'Área da API', method:'Função', gui:'Configuração GUI', formula:'Formula / chamada API', arguments:'Argumentos posicionais', addArgument:'Adicionar argumento', remove:'Remover', argumentType:'Tipo de entrada', column:'Coluna de dados', data:'Data frame', formulaString:'Fórmula / texto', json:'Valor JSON', file:'Dados do arquivo', previous:'Resultado anterior', value:'Valor', options:'Objeto de opções (JSON)', optionBuilder:'Opções estruturadas', addOption:'Adicionar opção', optionKey:'Chave', optionValue:'Valor', optionType:'Tipo', string:'Texto', number:'Número', boolean:'Booleano', json:'JSON', null:'Nulo', run:'Executar função', running:'Executando…', docs:'Referência da API', result:'Resultado', raw:'Objeto de resultado bruto', noResult:'Selecione uma função, configure os argumentos e execute.', error:'Erro de execução', example:'Inserir exemplo', ready:'Pronto', fileNeeded:'Selecione um arquivo.', badOptions:'As opções devem ser um objeto JSON.', unknownFunction:'A exportação selecionada não é uma função em tempo de execução.', modeHint:'O editor GUI preserva opções aninhadas. Use Formula para chamadas compactas.', scope:'Uma entrada do catálogo só é considerada integrada após a validação do fluxo.', smokeTested:'Testado', guided:'Guiado', generic:'Genérico', libraryDescription:'Descrição original da biblioteca', overloads:'assinaturas sobrecarregadas' },
};

const text = computed(() => words[props.locale] || words.en);
const search = ref('');
const selectedArea = ref('descriptive');
const selectedMethod = ref('mean');
const selectedOverloadIndex = ref(0);
const formulaGuiContext = ref(null);
const mode = ref('gui');
const argumentRows = ref([]);
const optionsText = ref('{}');
const optionRows = ref([]);
const formulaText = ref('mean(score)');
const running = ref(false);
const error = ref('');
const resultValue = ref(null);
const resultText = ref('');
const rawText = ref('');
const showRaw = ref(false);
const fileInputs = ref({});

const filteredAreas = computed(() => filterApiAreas(search.value));
const currentArea = computed(() => apiAreas.find((area) => area.id === selectedArea.value) || apiAreas[0]);
const selectedSignature = computed(() => getApiSignature(selectedArea.value, selectedMethod.value));
const selectedOverload = computed(() => selectedSignature.value?.signatures?.[selectedOverloadIndex.value] || selectedSignature.value?.signatures?.[0] || null);
const selectedSchema = computed(() => {
  const curated = getOptionSchema(selectedMethod.value);
  const generated = getGeneratedOptionSchema(selectedArea.value, selectedMethod.value);
  const fields = new Map((generated?.fields || []).map((field) => [field.key, field]));
  for (const field of curated?.fields || []) {
    const previous = fields.get(field.key);
    const merged = { ...previous, ...field };
    if (previous?.type && field.type && previous.type !== field.type) merged.type = 'json';
    if (previous?.options?.length || field.options?.length) {
      const curatedOptions = field.options || [];
      const curatedValues = new Set(curatedOptions.map(optionToken));
      merged.options = [ ...curatedOptions, ...(previous?.options || []).filter((option) => !curatedValues.has(optionToken(option))) ];
    }
    if (previous?.children?.length || field.children?.length) {
      merged.children = field.children?.length ? field.children : previous.children;
      if (merged.type === 'json' || merged.type === 'object') merged.type = 'object';
    }
    fields.set(field.key, merged);
  }
  let schema = fields.size ? { title:curated?.title || generated?.title || selectedMethod.value + ' options', fields:[...fields.values()] } : null;
  if (!schema || !['lm','glm'].includes(selectedMethod.value)) return schema;
  const formulaData = argumentRows.value.some((argument) => argument.kind === 'formula') && argumentRows.value.some((argument) => argument.kind === 'data');
  return { ...schema, fields:schema.fields.filter((field) => formulaData ? field.key !== 'intercept' : !['contrasts','levels'].includes(field.key)) };
});
const methods = computed(() => search.value.trim()
  ? (filteredAreas.value.find((area) => area.id === selectedArea.value)?.names || [])
  : currentArea.value.names);
const firstColumn = computed(() => props.dataset.variables[0]?.name || '');
const numericColumns = computed(() => props.dataset.variables.filter((variable) => ['number','integer'].includes(variable.type) && variable.role !== 'id'));
const categoricalColumns = computed(() => props.dataset.variables.filter((variable) => !['number','integer'].includes(variable.type) && variable.role !== 'id'));

function defaultColumn(role, offset = 0) {
  const candidates = role === 'continuous' ? numericColumns.value : role === 'categorical' ? categoricalColumns.value : props.dataset.variables;
  return candidates[offset]?.name || candidates[0]?.name || firstColumn.value;
}
function buildFormulaPreset(kind) {
  const numeric = numericColumns.value.map((variable) => variable.name);
  const categorical = categoricalColumns.value.map((variable) => variable.name);
  const y = numeric[0] || 'y';
  const x = numeric[1] || numeric[0] || 'x';
  const tick = String.fromCharCode(96);
  const term = (name) => /^[A-Za-z_][A-Za-z0-9_.]*$/.test(name) ? name : tick + name + tick;
  if (kind === 'survival') return 'Surv(' + term(y) + ', ' + term(x) + ') ~ ' + term(categorical[0] || 'group');
  return term(y) + ' ~ ' + term(x);
}
function createArgumentRow(item) {
  return {
    id: crypto.randomUUID(),
    kind: item.rest ? 'json' : item.kind,
    label: item.label,
    value: item.rest ? '[]' : item.kind === 'column' ? defaultColumn(item.role, item.offset || 0) : item.kind === 'formula' ? buildFormulaPreset(item.formula) : item.value ?? '',
    optional: Boolean(item.optional),
    rest: Boolean(item.rest),
    values: item.values || [],
    enabled: !item.optional,
    file: null,
  };
}
function getArgumentRowsSchema(methodName, area = selectedArea.value, overloadIndex = selectedOverloadIndex.value) {
  const generated = getGeneratedArgumentSchema(area, methodName, overloadIndex) || [];
  const curated = overloadIndex === 0 ? (getArgumentSchema(methodName) || []) : [];
  if (!generated.length) return curated;
  return generated.map((item, index) => ({
    ...item,
    ...(curated[index] || {}),
    optional:Boolean(item.optional),
  })).concat(curated.slice(generated.length));
}
function createArgumentRows(methodName, overloadIndex = selectedOverloadIndex.value) {
  return getArgumentRowsSchema(methodName, selectedArea.value, overloadIndex).map(createArgumentRow);
}

function changeOverload(value) {
  const index = Number(value);
  if (!Number.isInteger(index) || index < 0) return;
  selectedOverloadIndex.value = index;
  argumentRows.value = createArgumentRows(selectedMethod.value, index);
}

function createRestArgumentRow(item, nodes = []) {
  const plain = nodes.every(isPlainValueNode);
  return {
    id:crypto.randomUUID(),
    kind:plain ? 'json' : 'expression',
    label:item.label,
    value:plain ? JSON.stringify(nodes.map(astToPlainValue), null, 2) : '[' + nodes.map(astToSource).join(', ') + ']',
    optional:Boolean(item.optional),
    enabled:!item.optional,
    rest:true,
    file:null,
  };
}

function chooseArea(id) {
  selectedArea.value = id;
  const area = filteredAreas.value.find((item) => item.id === id) || apiAreas.find((item) => item.id === id);
  const method = area?.names.find((name) => name === selectedMethod.value) || area?.names[0];
  if (method) chooseMethod(method, id);
}
function chooseMethod(name, areaId = selectedArea.value) {
  if (areaId && areaId !== selectedArea.value) selectedArea.value = areaId;
  selectedMethod.value = name;
  selectedOverloadIndex.value = getDefaultOverloadIndex(selectedArea.value, name);
  argumentRows.value = createArgumentRows(name, selectedOverloadIndex.value);
  optionsText.value = '{}';
  optionRows.value = [];
  formulaText.value = name + '()';
  error.value = '';
  mode.value = 'gui';
}
function addArgument(kind = 'column') {
  argumentRows.value.push({ id: crypto.randomUUID(), kind, label: 'arg' + (argumentRows.value.length + 1), value: kind === 'column' ? firstColumn.value : '' , file: null });
}
function removeArgument(index) {
  argumentRows.value.splice(index, 1);
}
function dataFrame() {
  const { data } = toAnalysisData(props.dataset);
  props.dataset.variables.forEach((variable, index) => {
    const values = props.dataset.rows.map((row) => row[variable.name] ?? null);
    Object.defineProperty(data, variable.name, { value: values, enumerable: true, writable: true, configurable: true });
    data['v' + (index + 1)] = values;
  });
  return data;
}
async function resolveArgument(argument) {
  if (argument.optional && !argument.enabled) return undefined;
  if (argument.rest) {
    let value;
    if (argument.kind === 'expression') value = await executeApiExpression(argument.value || '[]', props.dataset, resultValue.value);
    else {
      try { value = JSON.parse(argument.value || '[]'); }
      catch (parseError) { throw new Error('Invalid rest-argument array: ' + parseError.message); }
    }
    if (!Array.isArray(value)) throw new Error('A rest parameter must be an array of positional arguments.');
    return value;
  }
  if (argument.kind === 'number') {
    if (String(argument.value ?? '').trim() === '') throw new Error('Enter a finite number for ' + argument.label + '.');
    const value = Number(argument.value);
    if (!Number.isFinite(value)) throw new Error('Enter a finite number for ' + argument.label + '.');
    return value;
  }
  if (argument.kind === 'boolean') return argument.value === true || argument.value === 'true';
  if (argument.kind === 'string') return String(argument.value ?? '');
  if (argument.kind === 'enum') {
    const selected = (argument.values || []).find((value) => String(value) === String(argument.value));
    return selected === undefined ? argument.value : selected;
  }
  if (argument.kind === 'vector' || argument.kind === 'matrix') {
    let value;
    try { value = JSON.parse(argument.value || (argument.kind === 'matrix' ? '[[]]' : '[]')); }
    catch (parseError) { throw new Error('Invalid ' + argument.kind + ' argument: ' + parseError.message); }
    if (!Array.isArray(value) || (argument.kind === 'matrix' && value.some((row) => !Array.isArray(row)))) {
      throw new Error('The ' + argument.kind + ' argument must be a JSON ' + (argument.kind === 'matrix' ? 'array of arrays.' : 'array.'));
    }
    return value;
  }
  if (argument.kind === 'column') {
    const variable = props.dataset.variables.find((item) => item.name === argument.value);
    if (!variable) throw new Error('Select a valid dataset column for each column argument.');
    return props.dataset.rows.map((row) => {
      const value = row[variable.name];
      if (value === null || value === undefined || value === '') return ['number', 'integer'].includes(variable.type) ? NaN : null;
      return value;
    });
  }
  if (argument.kind === 'data') return dataFrame();
  if (argument.kind === 'previous') {
    if (resultValue.value === null) throw new Error('There is no previous result to use yet.');
    return resultValue.value;
  }
  if (argument.kind === 'file') {
    if (!argument.file) throw new Error(text.value.fileNeeded);
    return readFileBytes(argument.file);
  }
  if (argument.kind === 'formula' || argument.kind === 'string') return argument.value;
  if (argument.kind === 'expression') return executeApiExpression(argument.value, props.dataset, resultValue.value);
  if (argument.kind === 'json') {
    try { return JSON.parse(argument.value || 'null'); }
    catch (parseError) { throw new Error('Invalid JSON argument: ' + parseError.message); }
  }
  throw new Error('Unsupported argument type: ' + argument.kind);
}
function currentOptions() {
  try {
    const value = JSON.parse(optionsText.value || '{}');
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  } catch {
    return {};
  }
}
function optionValueAt(path) {
  let value = currentOptions();
  for (const key of path) {
    if (!value || typeof value !== 'object' || !Object.prototype.hasOwnProperty.call(value, key)) return undefined;
    value = value[key];
  }
  return value;
}
function optionValue(key) {
  return optionValueAt([key]);
}
function optionToken(option) {
  const value = option && typeof option === 'object' ? option.value : option;
  return String(value);
}
function optionLabel(option) {
  return option && typeof option === 'object' ? option.label : String(option);
}
function setOptionValueAt(path, field, raw) {
  const options = currentOptions();
  let target = options;
  for (const key of path.slice(0, -1)) {
    if (!Object.prototype.hasOwnProperty.call(target, key) || !target[key] || typeof target[key] !== 'object' || Array.isArray(target[key])) {
      Object.defineProperty(target, key, { value:{}, enumerable:true, writable:true, configurable:true });
    }
    target = target[key];
  }
  const key = path[path.length - 1];
  if (raw === '' && field.type !== 'string') {
    delete target[key];
    if (path.length > 1 && Object.keys(target).length === 0) {
      let parent = options;
      for (const parentKey of path.slice(0, -2)) parent = parent[parentKey];
      delete parent[path[path.length - 2]];
    }
  } else if (field.type === 'number') {
    const value = Number(raw);
    if (!Number.isFinite(value)) return;
    Object.defineProperty(target, key, { value, enumerable:true, writable:true, configurable:true });
  } else if (field.type === 'json' || field.type === 'object') {
    try {
      Object.defineProperty(target, key, { value:JSON.parse(raw), enumerable:true, writable:true, configurable:true });
    } catch { error.value = 'Invalid JSON for option ' + path.join('.'); return; }
  } else if (field.type === 'boolean') {
    Object.defineProperty(target, key, { value:raw === 'true', enumerable:true, writable:true, configurable:true });
  } else {
    const selected = field.options?.find((option) => optionToken(option) === raw);
    let value = selected && typeof selected === 'object' ? selected.value : selected;
    if (value === undefined) value = raw;
    if (value === 'true') value = true;
    else if (value === 'false') value = false;
    else if (typeof value === 'string' && /^-?\\d+(?:\\.\\d+)?$/.test(value) && field.options?.some((option) => typeof (option && typeof option === 'object' ? option.value : option) === 'number')) value = Number(value);
    Object.defineProperty(target, key, { value, enumerable:true, writable:true, configurable:true });
  }
  optionsText.value = JSON.stringify(options, null, 2);
  syncOptionRowsFromText();
  error.value = '';
}
function setOptionValue(field, raw) {
  setOptionValueAt([field.key], field, raw);
}
function setOptionEnabledAt(path, field, enabled) {
  const options = currentOptions();
  let target = options;
  for (const key of path.slice(0, -1)) {
    if (!Object.prototype.hasOwnProperty.call(target, key) || !target[key] || typeof target[key] !== 'object' || Array.isArray(target[key])) {
      Object.defineProperty(target, key, { value:{}, enumerable:true, writable:true, configurable:true });
    }
    target = target[key];
  }
  const key = path[path.length - 1];
  if (!enabled) {
    delete target[key];
    if (path.length > 1 && Object.keys(target).length === 0) {
      let parent = options;
      for (const parentKey of path.slice(0, -2)) parent = parent[parentKey];
      delete parent[path[path.length - 2]];
    }
  } else {
    let value = field.default;
    if (value === undefined || value === null) {
      if (field.type === 'object' || field.type === 'record' || field.type === 'discriminatedUnion') value = {};
      else if (['nullableNumber','nullableNumberOrString','nullableString','nullableBoolean','nullableStringOrFalse','nullableStringOrArray'].includes(field.type)) value = null;
      else if (['numberOrArray','numberStringOrArray','numberOrString','numberOrBoolean'].includes(field.type)) value = 0;
      else if (['stringOrArray','numberArrayOrString'].includes(field.type)) value = '';
      else if (['booleanOrNumber','booleanOrArray','booleanOrStringArray','booleanOrBooleanArray'].includes(field.type)) value = false;
      else if (field.type === 'array') value = [];
      else if (field.type === 'boolean') value = false;
      else if (field.type === 'number') value = 0;
      else if (field.type === 'string') value = '';
      else if (field.type === 'select') {
        const option = field.options?.[0];
        value = option && typeof option === 'object' ? option.value : option ?? null;
      } else value = null;
    }
    Object.defineProperty(target, key, { value, enumerable:true, writable:true, configurable:true });
  }
  optionsText.value = JSON.stringify(options, null, 2);
  syncOptionRowsFromText();
  error.value = '';
}
function onOptionFieldChange({ path, field, raw, enabled }) {
  if (typeof enabled === 'boolean') setOptionEnabledAt(path, field, enabled);
  else setOptionValueAt(path, field, raw);
}
function syncOptionRowsFromText() {
  try {
    const value = JSON.parse(optionsText.value || '{}');
    if (!value || typeof value !== 'object' || Array.isArray(value)) return;
    optionRows.value = Object.entries(value).map(([key, item]) => ({
      id: crypto.randomUUID(),
      key,
      type: item === null ? 'null' : Array.isArray(item) || typeof item === 'object' ? 'json' : typeof item,
      value: item === null ? '' : typeof item === 'object' ? JSON.stringify(item, null, 2) : String(item),
    }));
    if (error.value.startsWith('Invalid options JSON:') || error.value === text.value.badOptions) error.value = '';
  } catch {
    // Keep the last valid structured representation while raw JSON is being edited.
  }
}
function syncOptionsFromRows() {
  const options = {};
  try {
    for (const row of optionRows.value) {
      const key = row.key.trim();
      if (!key) continue;
      let value;
      if (row.type === 'null') value = null;
      else if (row.type === 'number') {
        value = Number(row.value);
        if (!Number.isFinite(value)) throw new Error('Option ' + key + ' must be a finite number.');
      } else if (row.type === 'boolean') value = row.value === 'true';
      else if (row.type === 'json') value = JSON.parse(row.value || 'null');
      else value = row.value;
      Object.defineProperty(options, key, { value, enumerable:true, writable:true, configurable:true });
    }
    optionsText.value = JSON.stringify(options, null, 2);
    error.value = '';
  } catch (rowError) {
    error.value = rowError?.message || String(rowError);
  }
}
function addOptionRow() {
  optionRows.value.push({ id:crypto.randomUUID(), key:'', type:'json', value:'null' });
}
function removeOptionRow(index) {
  optionRows.value.splice(index, 1);
  syncOptionsFromRows();
}
function parseOptions() {
  let options;
  try { options = JSON.parse(optionsText.value || '{}'); }
  catch (parseError) { throw new Error('Invalid options JSON: ' + parseError.message); }
  if (!options || typeof options !== 'object' || Array.isArray(options)) throw new Error(text.value.badOptions);
  return options;
}
function renderResult(value, engine) {
  resultValue.value = value;
  try {
    resultText.value = typeof value === 'string' ? value : engine.formatResult(value, props.locale);
  } catch {
    resultText.value = '';
  }
  try {
    rawText.value = JSON.stringify(value, (key, item) => {
      if (typeof item === 'bigint') return String(item) + 'n';
      if (ArrayBuffer.isView(item)) return Array.from(item);
      return item;
    }, 2) ?? String(value);
  } catch {
    rawText.value = '[The result contains a circular or non-serializable value. The live result remains available for subsequent calls.]';
  }
}
async function runGui() {
  error.value = '';
  running.value = true;
  try {
    if (!apiFunctionIndex.has(selectedMethod.value)) throw new Error(text.value.unknownFunction);
    const module = await loadRStatsArea(selectedArea.value);
    const fn = module[selectedMethod.value];
    if (typeof fn !== 'function') throw new Error(text.value.unknownFunction);
    const args = [];
    for (const argument of argumentRows.value) {
      const resolved = await resolveArgument(argument);
      if (argument.rest) args.push(...resolved);
      else args.push(resolved);
    }
    const options = parseOptions();
    if (Object.keys(options).length) args.push(options);
    const value = fn(...args);
    const engine = await loadRStats();
    renderResult(value, engine);
  } catch (runError) {
    error.value = runError?.message || String(runError);
  } finally {
    running.value = false;
  }
}
async function runFormula() {
  error.value = '';
  running.value = true;
  try {
    const value = await executeApiFormula(formulaText.value, props.dataset, resultValue.value);
    const engine = await loadRStats();
    renderResult(value, engine);
  } catch (runError) {
    error.value = runError?.message || String(runError);
  } finally {
    running.value = false;
  }
}
function astToSource(node) {
  if (node.type === 'literal') {
    if (node.value === undefined) return 'undefined';
    if (Number.isNaN(node.value)) return 'NaN';
    if (node.value === Infinity) return 'Infinity';
    return JSON.stringify(node.value);
  }
  if (node.type === 'identifier') return node.name;
  if (node.type === 'array') return '[' + node.items.map(astToSource).join(', ') + ']';
  if (node.type === 'object') return '{' + node.entries.map(([key, value]) => JSON.stringify(key) + ': ' + astToSource(value)).join(', ') + '}';
  if (node.type === 'call') return node.name + '(' + node.args.map(astToSource).join(', ') + ')';
  if (node.type === 'lambda') return (node.parameters.length === 1 ? node.parameters[0] : '(' + node.parameters.join(', ') + ')') + ' => ' + astToSource(node.body);
  if (node.type === 'binary') return '(' + astToSource(node.left) + ' ' + node.operator + ' ' + astToSource(node.right) + ')';
  if (node.type === 'unary') return node.operator + astToSource(node.value);
  if (node.type === 'index') return astToSource(node.object) + '[' + astToSource(node.property) + ']';
  throw new Error('Unsupported formula node.');
}
function astToPlainValue(node) {
  if (node.type === 'literal') return node.value;
  if (node.type === 'array') return node.items.map(astToPlainValue);
  if (node.type === 'object') {
    const value = {};
    for (const [key, entry] of node.entries) {
      Object.defineProperty(value, key, { value:astToPlainValue(entry), enumerable:true, writable:true, configurable:true });
    }
    return value;
  }
  throw new Error('This expression is not a JSON-only value.');
}
function isPlainValueNode(node) {
  if (node.type === 'literal') {
    if (node.value === null) return true;
    if (typeof node.value === 'number') return Number.isFinite(node.value);
    return typeof node.value === 'string' || typeof node.value === 'boolean';
  }
  if (node.type === 'array') return node.items.every(isPlainValueNode);
  if (node.type === 'object') return node.entries.every(([, value]) => isPlainValueNode(value));
  return false;
}
function argumentToFormula(argument) {
  if (argument.optional && !argument.enabled) return argument.rest ? [] : 'undefined';
  if (argument.rest) {
    if (argument.kind === 'expression') {
      const wrapper = parseApiCall('rest(' + (argument.value || '[]') + ')');
      const array = wrapper.args[0];
      if (array?.type !== 'array') throw new Error('A rest parameter expression must be an array.');
      return array.items.map(astToSource);
    }
    let values;
    try { values = JSON.parse(argument.value || '[]'); }
    catch (parseError) { throw new Error('Invalid rest-argument array: ' + parseError.message); }
    if (!Array.isArray(values)) throw new Error('A rest parameter must be an array of positional arguments.');
    return values.map((value) => value === undefined ? 'undefined' : JSON.stringify(value));
  }
  if (argument.kind === 'number') {
    if (String(argument.value ?? '').trim() === '') throw new Error('Enter a number for ' + argument.label + '.');
    const value = Number(argument.value);
    if (!Number.isFinite(value)) throw new Error('Enter a finite number for ' + argument.label + '.');
    return String(value);
  }
  if (argument.kind === 'boolean') return argument.value === true || argument.value === 'true' ? 'true' : 'false';
  if (argument.kind === 'string') return JSON.stringify(String(argument.value ?? ''));
  if (argument.kind === 'enum') {
    const selected = (argument.values || []).find((value) => String(value) === String(argument.value));
    return selected === undefined ? JSON.stringify(argument.value) : (typeof selected === 'string' ? JSON.stringify(selected) : String(selected));
  }
  if (['vector','matrix'].includes(argument.kind)) return argument.value || (argument.kind === 'matrix' ? '[[]]' : '[]');
  if (argument.kind === 'column') {
    const name = argument.value;
    return /^[A-Za-z_$][A-Za-z0-9_$.-]*$/.test(name) ? name : 'column(' + JSON.stringify(name) + ')';
  }
  if (argument.kind === 'data') return 'data';
  if (argument.kind === 'previous') return 'result';
  if (argument.kind === 'formula' || argument.kind === 'string') return JSON.stringify(argument.value);
  if (argument.kind === 'json') return argument.value || 'null';
  if (argument.kind === 'expression') return argument.value;
  if (argument.kind === 'file') throw new Error('File arguments are configured in the GUI import workflow, not in Formula mode.');
  throw new Error('Unsupported argument type: ' + argument.kind);
}
function buildFormulaFromGui() {
  const args = [];
  for (const argument of argumentRows.value) {
    const value = argumentToFormula(argument);
    if (Array.isArray(value)) args.push(...value);
    else args.push(value);
  }
  const options = parseOptions();
  if (Object.keys(options).length) args.push(JSON.stringify(options));
  const candidates = apiFunctionCandidates.get(selectedMethod.value) || [];
  const functionName = candidates.length > 1 ? selectedArea.value + '.' + selectedMethod.value : selectedMethod.value;
  return functionName + '(' + args.join(', ') + ')';
}
function nodeToGuiArgument(node, index, methodName) {
  if (node.type === 'literal' && node.value === undefined) return { id:crypto.randomUUID(), kind:'expression', label:'arg' + (index + 1), value:'undefined', file:null };
  if (node.type === 'identifier') {
    if (node.name === 'data' || node.name === 'df') return { id:crypto.randomUUID(), kind:'data', label:'data', value:'', file:null };
    if (node.name === 'result' || node.name === 'previousResult') return { id:crypto.randomUUID(), kind:'previous', label:'result', value:'', file:null };
    const variable = props.dataset.variables.find((item) => item.name === node.name);
    if (variable) return { id:crypto.randomUUID(), kind:'column', label:'arg' + (index + 1), value:variable.name, file:null };
    const alias = node.name.match(/^v(\\d+)$/);
    if (alias && props.dataset.variables[Number(alias[1]) - 1]) return { id:crypto.randomUUID(), kind:'column', label:'arg' + (index + 1), value:props.dataset.variables[Number(alias[1]) - 1].name, file:null };
    return { id:crypto.randomUUID(), kind:'expression', label:'arg' + (index + 1), value:node.name, file:null };
  }
  if (node.type === 'call' && (node.name === 'column' || node.name === 'col') && node.args[0]?.type === 'literal') {
    return { id:crypto.randomUUID(), kind:'column', label:'arg' + (index + 1), value:String(node.args[0].value), file:null };
  }
  if (node.type === 'call') return { id:crypto.randomUUID(), kind:'expression', label:'arg' + (index + 1), value:astToSource(node), file:null };
  if (node.type === 'literal' && typeof node.value === 'string') {
    const formulaMethods = ['lm','glm','coxph','tTest','corTest','wilcoxTest','aov','lmer','glmer','clmm'];
    const isFormula = formulaMethods.includes(methodName) && node.value.includes('~');
    return { id:crypto.randomUUID(), kind:isFormula?'formula':'string', label:isFormula?'formula':'arg' + (index + 1), value:node.value, file:null };
  }
  if (isPlainValueNode(node)) return { id:crypto.randomUUID(), kind:'json', label:'arg' + (index + 1), value:JSON.stringify(astToPlainValue(node), null, 2), file:null };
  return { id:crypto.randomUUID(), kind:'expression', label:'arg' + (index + 1), value:astToSource(node), file:null };
}
function inferOverloadIndex(area, name, nodes) {
  const signatures = getApiSignature(area, name)?.signatures || [];
  if (signatures.length < 2) return 0;
  const scored = signatures.map((signature, index) => {
    const params = signature.params.filter((parameter) => !/(?:Options|Control)\b/.test(parameter.type));
    const required = params.filter((parameter) => !parameter.optional && !parameter.rest).length;
    let score = -Math.max(0, required - nodes.length) * 5;
    if (!params.some((parameter) => parameter.rest) && nodes.length > params.length) score -= (nodes.length - params.length) * 3;
    for (let i = 0; i < Math.min(nodes.length, params.length); i += 1) {
      const node = nodes[i];
      const type = params[i].type || '';
      if (node.type === 'literal') {
        if (typeof node.value === 'string') score += /\bstring\b/.test(type) ? (node.value.includes('~') ? 8 : 4) : -2;
        else if (typeof node.value === 'number') score += /\bnumber\b/.test(type) ? 4 : -2;
        else if (typeof node.value === 'boolean') score += /\bboolean\b/.test(type) ? 4 : -2;
      } else if (node.type === 'identifier') {
        if (node.name === 'undefined') score += params[i].optional ? 6 : -6;
        else if (['data','df'].includes(node.name)) score += /DataFrame/.test(type) ? 7 : /Sample/.test(type) ? 1 : -2;
        else score += /Sample|number|Vector/.test(type) ? 2 : 0;
      } else if (node.type === 'array') score += /Sample|Array|\[\]|number/.test(type) ? 4 : -1;
      else if (node.type === 'object') score += /Options|Control|object|Record/.test(type) ? 3 : -1;
      else if (node.type === 'call') score += /Sample|DataFrame|number/.test(type) ? 1 : 0;
    }
    return { index, score };
  });
  scored.sort((a, b) => b.score - a.score || a.index - b.index);
  return scored[0]?.index ?? 0;
}

function syncFormulaToGui(preferredGuiContext = null) {
  const ast = parseApiCall(formulaText.value);
  const resolved = resolveApiFunction(ast.name, selectedArea.value);
  if (!resolved) throw new Error('Unknown rStats.js function: ' + ast.name);
  selectedArea.value = resolved.area;
  selectedMethod.value = resolved.functionName;
  const nodes = ast.args.slice();
  optionsText.value = '{}';
  if (nodes.length && nodes[nodes.length - 1].type === 'object' && isPlainValueNode(nodes[nodes.length - 1])) {
    optionsText.value = astToSource(nodes.pop());
  }
  const preserveOverload = preferredGuiContext
    && preferredGuiContext.area === resolved.area
    && preferredGuiContext.method === resolved.functionName
    && preferredGuiContext.formula === formulaText.value;
  selectedOverloadIndex.value = preserveOverload
    ? preferredGuiContext.overloadIndex
    : inferOverloadIndex(resolved.area, resolved.functionName, nodes);
  syncOptionRowsFromText();
  const schema = getArgumentRowsSchema(resolved.functionName, resolved.area, selectedOverloadIndex.value);
  const rows = [];
  if (!schema.length) {
    rows.push(...nodes.map((node, index) => nodeToGuiArgument(node, index, resolved.functionName)));
  } else {
    for (let index = 0; index < schema.length; index += 1) {
      const item = schema[index];
      if (item.rest) {
        rows.push(createRestArgumentRow(item, nodes.slice(index)));
        break;
      }
      const node = nodes[index];
      if (node) {
        const row = nodeToGuiArgument(node, index, resolved.functionName);
        const optional = Boolean(item.optional);
        if (node.type === 'literal' && ['number','boolean','string','enum'].includes(item.kind)) {
          row.kind = item.kind;
          row.value = String(node.value);
        } else if (node.type === 'array' && ['vector','matrix'].includes(item.kind)) {
          row.kind = isPlainValueNode(node) ? item.kind : 'expression';
          row.value = isPlainValueNode(node) ? JSON.stringify(astToPlainValue(node), null, 2) : astToSource(node);
        }
        row.values = item.values || [];
        rows.push({ ...row, optional, enabled: !optional || !(node.type === 'literal' && node.value === undefined) });
      } else if (item.optional) {
        rows.push(createArgumentRow(item));
      }
    }
    for (let index = schema.length; index < nodes.length; index += 1) {
      rows.push(nodeToGuiArgument(nodes[index], index, resolved.functionName));
    }
  }
  argumentRows.value = rows;
}
function setMode(nextMode) {
  error.value = '';
  if (nextMode === 'formula') {
    try {
      formulaText.value = buildFormulaFromGui();
      formulaGuiContext.value = {
        formula: formulaText.value,
        area: selectedArea.value,
        method: selectedMethod.value,
        overloadIndex: selectedOverloadIndex.value,
      };
    } catch (modeError) { error.value = modeError?.message || String(modeError); return; }
    mode.value = 'formula';
    return;
  }
  try { syncFormulaToGui(formulaGuiContext.value); }
  catch (modeError) { error.value = modeError?.message || String(modeError); return; }
  formulaGuiContext.value = null;
  mode.value = 'gui';
}
function insertExample(example) {
  formulaGuiContext.value = null;
  formulaText.value = example;
  mode.value = 'formula';
}
function copyResult() {
  if (resultText.value) navigator.clipboard?.writeText(resultText.value);
}
function downloadResult() {
  const blob = new Blob([rawText.value || resultText.value], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'rstats-studio-api-result.json';
  anchor.click();
  URL.revokeObjectURL(url);
}
argumentRows.value = createArgumentRows(selectedMethod.value);
watch(search, () => {
  if (!filteredAreas.value.some((area) => area.id === selectedArea.value) && filteredAreas.value.length) chooseArea(filteredAreas.value[0].id);
});
watch(() => [argumentRows.value, optionsText.value, selectedMethod.value], () => {
  if (mode.value !== 'gui') return;
  try { formulaText.value = buildFormulaFromGui(); } catch { /* Keep intermediate edits while the user is typing. */ }
}, { deep: true });

watch(() => props.locale, async () => {
  if (resultValue.value === null) return;
  try { renderResult(resultValue.value, await loadRStats()); } catch { /* Keep the existing output if locale formatting fails. */ }
});
</script>

<template>
  <section class="api-workbench">
    <header class="api-workbench-heading">
      <div><span class="api-eyebrow">rStats.js 1.44.7</span><h2>{{ text.title }}</h2><p>{{ text.intro }}</p></div>
      <a href="https://numero-uno-jpn.github.io/rStats.js/api/" target="_blank" rel="noopener noreferrer">{{ text.docs }} ↗</a>
    </header>
    <div class="api-workbench-grid">
      <aside class="api-catalogue">
        <label class="api-search"><span>{{ text.search }}</span><input v-model="search" type="search" :placeholder="text.search" /></label>
        <label class="api-area-select"><span>{{ text.area }}</span><select :value="selectedArea" @change="chooseArea($event.target.value)"><option v-for="area in filteredAreas" :key="area.id" :value="area.id">{{ area.label }} ({{ area.names.length }})</option></select></label>
        <div class="api-method-list" role="listbox" :aria-label="text.method">
          <button v-for="name in methods" :key="name" type="button" class="api-method" :class="{active:selectedMethod===name}" @click="chooseMethod(name)"><span>{{ name }}</span><small class="api-method-status" :class="'status-'+getApiMethodStatus(name, selectedArea)">{{ text[getApiMethodStatus(name, selectedArea)] }}</small></button>
          <p v-if="!methods.length" class="api-empty">{{ text.noResult }}</p>
        </div>
      </aside>
      <div class="api-editor">
        <div class="api-method-heading"><div><span class="api-eyebrow">{{ currentArea.label }}</span><h3>{{ selectedMethod }}</h3></div><span class="api-state">{{ text.ready }}</span></div>
        <p v-if="selectedOverload?.signature" class="api-signature">{{ selectedOverload.signature }}</p>
        <p v-if="selectedOverload?.description" class="api-description"><span>{{ text.libraryDescription }} · </span>{{ selectedOverload.description }}</p>
        <label v-if="selectedSignature?.signatures?.length > 1" class="api-overload-picker"><span>{{ text.overloads }}</span><select :value="String(selectedOverloadIndex)" @change="changeOverload($event.target.value)"><option v-for="(signature,index) in selectedSignature.signatures" :key="index" :value="String(index)">{{ index + 1 }}</option></select></label>
        <details v-if="selectedSignature?.signatures?.length > 1" class="api-overloads"><summary>{{ selectedSignature.signatures.length }} {{ text.overloads }}</summary><pre v-for="(signature,index) in selectedSignature.signatures" :key="index">{{ signature.signature }}</pre></details>
        <div class="api-mode-tabs" role="tablist">
          <button type="button" role="tab" :aria-selected="mode==='gui'" :class="{active:mode==='gui'}" @click="setMode('gui')">{{ text.gui }}</button>
          <button type="button" role="tab" :aria-selected="mode==='formula'" :class="{active:mode==='formula'}" @click="setMode('formula')">{{ text.formula }}</button>
        </div>
        <div v-if="mode==='gui'" class="api-gui-editor">
          <div class="api-field-heading"><strong>{{ text.arguments }}</strong><button type="button" class="api-add" @click="addArgument()">{{ text.addArgument }} ＋</button></div>
          <div v-for="(argument,index) in argumentRows" :key="argument.id" class="api-argument-row">
            <label><span>{{ argument.label || (text.argumentType + ' ' + (index + 1)) }} <small v-if="argument.optional"><input v-model="argument.enabled" type="checkbox" /> {{ text.useArgument }}</small><small v-if="argument.rest">{{ text.restArray }}</small></span><select v-if="argument.rest" v-model="argument.kind"><option value="json">{{ text.json }}</option><option value="expression">{{ text.formula }}</option></select><select v-else v-model="argument.kind" :disabled="argument.optional && !argument.enabled"><option value="column">{{ text.column }}</option><option value="data">{{ text.data }}</option><option value="number">{{ text.number }}</option><option value="boolean">{{ text.boolean }}</option><option value="string">{{ text.string }}</option><option value="enum">{{ text.enum }}</option><option value="vector">{{ text.vector }}</option><option value="matrix">{{ text.matrix }}</option><option value="formula">{{ text.formulaString }}</option><option value="json">{{ text.json }}</option><option value="expression">{{ text.formula }}</option><option value="file">{{ text.file }}</option><option value="previous">{{ text.previous }}</option></select></label>
            <div v-if="argument.optional && !argument.enabled" class="api-argument-omitted">{{ text.omitted }}</div>
            <label v-else-if="argument.kind==='column'"><span>{{ text.value }}</span><select v-model="argument.value"><option v-for="variable in dataset.variables" :key="variable.id" :value="variable.name">{{ variable.label || variable.name }}</option></select></label>
            <label v-else-if="argument.kind==='file'" class="api-file"><span>{{ text.value }}</span><input type="file" @change="argument.file=$event.target.files?.[0] || null" /></label>
            <label v-else-if="argument.kind==='number'"><span>{{ text.value }}</span><input v-model="argument.value" type="number" step="any" /></label>
            <label v-else-if="argument.kind==='boolean'"><span>{{ text.value }}</span><select v-model="argument.value"><option value="true">true</option><option value="false">false</option></select></label>
            <label v-else-if="argument.kind==='string'"><span>{{ text.value }}</span><input v-model="argument.value" type="text" /></label>
            <label v-else-if="argument.kind==='enum'"><span>{{ text.value }}</span><select v-model="argument.value"><option v-for="option in argument.values" :key="String(option)" :value="String(option)">{{ option }}</option></select></label>
            <label v-else-if="['vector','matrix','formula','json','expression'].includes(argument.kind)"><span>{{ text.value }}</span><textarea v-model="argument.value" rows="3" :placeholder="argument.kind==='matrix' ? '[[1, 2], [3, 4]]' : ['vector','json'].includes(argument.kind) ? '[1, 2, 3]' : argument.kind==='expression' ? 'pnorm(1.96)' : 'y ~ x'"></textarea></label>
            <div v-else class="api-argument-binding">{{ argument.kind==='data' ? 'data' : 'result' }}</div>
            <button type="button" class="api-remove" :aria-label="text.remove" @click="removeArgument(index)">×</button>
          </div>
          <div v-if="!argumentRows.length" class="api-no-arguments">{{ text.noResult }}</div>
          <div v-if="selectedSchema?.fields?.length" class="api-option-schema">
            <h4>{{ selectedSchema.title }}</h4>
            <ApiOptionFields
              :fields="selectedSchema.fields"
              :options="currentOptions()"
              :text="text"
              @change="onOptionFieldChange"
            />
          </div>
          <details class="api-option-builder">
            <summary>{{ text.optionBuilder }} · {{ optionRows.length }}</summary>
            <div class="api-option-builder-content">
              <div class="api-field-heading"><strong>{{ text.optionBuilder }}</strong><button type="button" class="api-add" @click="addOptionRow">{{ text.addOption }} ＋</button></div>
              <div v-for="(option,index) in optionRows" :key="option.id" class="api-option-row">
                <label><span>{{ text.optionKey }}</span><input v-model="option.key" type="text" placeholder="optionName" @change="syncOptionsFromRows" /></label>
                <label><span>{{ text.optionType }}</span><select v-model="option.type" @change="syncOptionsFromRows"><option value="string">{{ text.string }}</option><option value="number">{{ text.number }}</option><option value="boolean">{{ text.boolean }}</option><option value="null">{{ text.null }}</option><option value="json">{{ text.json }}</option></select></label>
                <label v-if="option.type==='boolean'"><span>{{ text.optionValue }}</span><select v-model="option.value" @change="syncOptionsFromRows"><option value="true">true</option><option value="false">false</option></select></label>
                <label v-else-if="option.type==='null'"><span>{{ text.optionValue }}</span><input :value="'null'" disabled /></label>
                <label v-else-if="option.type==='json'"><span>{{ text.optionValue }}</span><textarea v-model="option.value" rows="2" @change="syncOptionsFromRows"></textarea></label>
                <label v-else><span>{{ text.optionValue }}</span><input v-model="option.value" :type="option.type==='number'?'number':'text'" @change="syncOptionsFromRows" /></label>
                <button type="button" class="api-remove" :aria-label="text.remove" @click="removeOptionRow(index)">×</button>
              </div>
            </div>
          </details>
          <label class="api-options"><span>{{ text.options }}</span><textarea v-model="optionsText" rows="5" spellcheck="false" @input="syncOptionRowsFromText"></textarea></label>
          <p class="api-mode-hint">{{ text.modeHint }}</p>
          <button type="button" class="api-run" :disabled="running" @click="runGui">{{ running ? text.running : text.run }}</button>
        </div>
        <div v-else class="api-formula-editor">
          <label><span>{{ text.formula }}</span><textarea v-model="formulaText" rows="7" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea></label>
          <div class="api-examples"><span>{{ text.example }}:</span><button v-for="example in formulaHelpExamples(dataset.variables.map(v=>v.name))" :key="example" type="button" @click="insertExample(example)">{{ example }}</button></div>
          <p class="api-mode-hint">{{ text.modeHint }}</p>
          <button type="button" class="api-run" :disabled="running" @click="runFormula">{{ running ? text.running : text.run }}</button>
        </div>
        <section class="api-result">
          <div class="api-result-heading"><strong>{{ text.result }}</strong><div v-if="resultValue!==null"><button type="button" @click="copyResult">{{ text.copy || 'Copy' }}</button><button type="button" @click="downloadResult">{{ text.download || 'Download' }}</button></div></div>
          <div v-if="error" class="api-error" role="alert"><strong>{{ text.error }}</strong><p>{{ error }}</p></div>
          <pre v-else-if="resultValue!==null" class="api-output">{{ resultText || rawText }}</pre>
          <p v-else class="api-empty">{{ text.noResult }}</p>
          <details v-if="resultValue!==null"><summary>{{ text.raw }}</summary><pre class="api-output">{{ rawText }}</pre></details>
        </section>
      </div>
    </div>
    <p class="api-scope-note">{{ text.scope }}</p>
  </section>
</template>

<style scoped>
.api-workbench{display:flex;flex-direction:column;gap:13px;min-width:0}.api-workbench-heading{display:flex;justify-content:space-between;align-items:flex-start;gap:15px;padding:4px 0 12px}.api-workbench-heading h2{margin:4px 0 6px;color:var(--theme-text-primary);font-size:20px}.api-workbench-heading p{margin:0;color:var(--theme-text-secondary);font-size:14px;line-height:1.6}.api-workbench-heading a{white-space:nowrap;font-size:14px;font-weight:650}.api-eyebrow{color:var(--theme-text-secondary);font-size:14px;font-weight:750;letter-spacing:.09em}.api-workbench-grid{display:grid;grid-template-columns:minmax(190px,250px) minmax(0,1fr);gap:13px;align-items:start}.api-catalogue,.api-editor{min-width:0;border:1px solid var(--theme-border);border-radius:9px;background:var(--theme-bg-primary)}.api-catalogue{padding:12px}.api-search,.api-area-select{display:flex;flex-direction:column;gap:6px;margin-bottom:12px;color:var(--theme-text-primary);font-size:14px;font-weight:700}.api-search input,.api-area-select select{width:100%;min-height:36px;padding:7px 9px;border:1px solid var(--theme-input-border);border-radius:6px;background:var(--theme-bg-primary);color:var(--theme-text-primary);font-size:14px}.api-method-list{max-height:590px;overflow:auto;border-top:1px solid var(--theme-border);padding-top:7px}.api-method{display:flex;align-items:center;justify-content:space-between;gap:7px;width:100%;padding:7px 9px;border:1px solid transparent;border-radius:5px;background:transparent;color:var(--theme-text-primary);text-align:left;font:14px ui-monospace,SFMono-Regular,Consolas,monospace}.api-method:hover{background:var(--theme-btn-secondary-hover)}.api-method-status{flex-shrink:0;color:var(--theme-text-secondary);font:14px/1.2 system-ui,sans-serif}.api-method-status.status-smokeTested{color:var(--theme-success)}.api-method-status.status-guided{color:var(--theme-brand-primary)}.api-method.active{border-color:var(--theme-border-hover);background:color-mix(in srgb,var(--theme-brand-primary) 10%,var(--theme-bg-primary));color:var(--theme-brand-primary);font-weight:700}.api-editor{padding:15px}.api-method-heading,.api-result-heading,.api-field-heading{display:flex;align-items:center;justify-content:space-between;gap:10px}.api-method-heading h3{margin:4px 0 0;color:var(--theme-text-primary);font:600 18px ui-monospace,SFMono-Regular,Consolas,monospace}.api-state{padding:4px 8px;border-radius:20px;background:var(--theme-bg-secondary);color:var(--theme-text-secondary);font-size:14px}.api-mode-tabs{display:flex;gap:5px;margin:15px 0 13px;padding-bottom:8px;border-bottom:1px solid var(--theme-border)}.api-mode-tabs button{padding:8px 11px;border:1px solid transparent;border-radius:6px;background:transparent;color:var(--theme-text-secondary);font-size:14px;font-weight:650}.api-mode-tabs button.active{border-color:var(--theme-border-hover);background:color-mix(in srgb,var(--theme-brand-primary) 10%,var(--theme-bg-primary));color:var(--theme-brand-primary)}.api-field-heading{margin-bottom:9px;color:var(--theme-text-primary);font-size:14px}.api-add,.api-remove{border:1px solid var(--theme-border);border-radius:5px;background:var(--theme-bg-primary);color:var(--theme-brand-primary);font-size:14px}.api-add{padding:6px 9px}.api-argument-row{display:grid;grid-template-columns:minmax(120px,.75fr) minmax(130px,1fr) 28px;gap:8px;align-items:end;padding:9px;margin-bottom:7px;border:1px solid var(--theme-border);border-radius:7px;background:var(--theme-bg-primary)}.api-argument-row label,.api-options,.api-formula-editor label{display:flex;flex-direction:column;gap:5px;min-width:0;color:var(--theme-text-secondary);font-size:14px;font-weight:700}.api-argument-row select,.api-argument-row textarea,.api-options textarea,.api-formula-editor textarea{width:100%;min-height:34px;padding:7px 8px;border:1px solid var(--theme-input-border);border-radius:5px;background:var(--theme-bg-primary);color:var(--theme-text-primary);font:14px/1.5 ui-monospace,SFMono-Regular,Consolas,monospace}.api-argument-row textarea,.api-options textarea,.api-formula-editor textarea{resize:vertical}.api-argument-row input[type=file]{max-width:100%;font-size:14px}.api-remove{width:28px;height:31px;font-size:17px}.api-argument-omitted{align-self:center;color:var(--theme-text-secondary);font-size:14px;font-style:italic}.api-argument-row small{display:inline-flex;align-items:center;gap:4px;margin-left:6px;font-size:14px;font-weight:500}.api-argument-binding{align-self:center;color:var(--theme-brand-primary);font:14px ui-monospace,SFMono-Regular,Consolas,monospace}.api-no-arguments,.api-empty,.api-mode-hint,.api-scope-note{color:var(--theme-text-secondary);font-size:14px;line-height:1.6}.api-no-arguments{padding:12px;border:1px dashed var(--theme-border);border-radius:6px}.api-signature{margin:6px 0 4px;color:var(--theme-text-primary);font:14px/1.55 ui-monospace,SFMono-Regular,Consolas,monospace;overflow-wrap:anywhere}.api-description{margin:0 0 10px;color:var(--theme-text-secondary);font-size:14px;line-height:1.5}.api-overloads{margin:6px 0 10px;padding:7px 9px;background:var(--theme-bg-secondary);border-radius:5px;font-size:14px}.api-overloads summary{cursor:pointer;font-weight:700}.api-overloads pre{white-space:pre-wrap;overflow-wrap:anywhere;margin:6px 0;color:var(--theme-text-primary)}.api-option-schema{margin-top:14px;padding:12px;border:1px solid var(--theme-border);border-radius:7px;background:var(--theme-bg-primary)}.api-option-schema h4{margin:0 0 9px;color:var(--theme-text-primary);font-size:14px}.api-option-field{padding:8px 0;border-top:1px solid var(--theme-border)}.api-option-field label{display:flex;flex-direction:column;gap:5px;color:var(--theme-text-primary);font-size:14px;font-weight:700}.api-option-field label small{color:var(--theme-text-secondary);font-weight:400}.api-option-field select,.api-option-field input,.api-option-field textarea{width:100%;min-height:33px;padding:6px 8px;border:1px solid var(--theme-input-border);border-radius:5px;background:var(--theme-bg-primary);color:var(--theme-text-primary);font:14px ui-monospace,SFMono-Regular,Consolas,monospace}.api-option-nested{min-width:0;border:1px solid var(--api-border);border-radius:8px;padding:7px 9px;background:var(--api-surface-soft)}.api-option-nested summary{cursor:pointer;font-weight:600;font-size:14px}.api-option-child{display:grid;grid-template-columns:1fr;gap:4px;padding:8px 0 0 10px}.api-option-child p{margin:0;color:var(--api-muted);font-size:14px}.api-option-field p{margin:4px 0 0;color:var(--theme-text-secondary);font-size:14px;line-height:1.5}.api-option-builder{margin-top:14px;padding:10px 12px;border:1px solid var(--theme-border);border-radius:7px;background:var(--theme-bg-primary)}.api-option-builder summary{cursor:pointer;color:var(--theme-text-primary);font-size:14px;font-weight:700}.api-option-builder-content{padding-top:10px}.api-option-row{display:grid;grid-template-columns:minmax(90px,.8fr) minmax(85px,.6fr) minmax(110px,1fr) 28px;gap:7px;align-items:end;padding:8px 0;border-top:1px solid var(--theme-border)}.api-option-row label{display:flex;flex-direction:column;gap:5px;min-width:0;color:var(--theme-text-secondary);font-size:14px;font-weight:700}.api-option-row input,.api-option-row select,.api-option-row textarea{width:100%;min-height:32px;padding:6px 7px;border:1px solid var(--theme-input-border);border-radius:5px;background:var(--theme-bg-primary);color:var(--theme-text-primary);font:14px ui-monospace,SFMono-Regular,Consolas,monospace}.api-option-row textarea{resize:vertical}.api-options{margin-top:14px}.api-options textarea{font-size:14px}.api-mode-hint{margin:9px 0}.api-run{min-height:38px;padding:8px 14px;border:1px solid var(--theme-brand-primary);border-radius:6px;background:var(--theme-brand-primary);color:var(--dads-on-brand);font-size:14px;font-weight:700}.api-run:disabled{opacity:.55;cursor:wait}.api-formula-editor>label{color:var(--theme-text-primary);font-size:14px}.api-formula-editor textarea{min-height:150px;background:var(--theme-bg-primary);font-size:14px}.api-examples{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:10px}.api-examples span{color:var(--theme-text-secondary);font-size:14px}.api-examples button{padding:5px 7px;border:1px solid var(--theme-border);border-radius:5px;background:var(--theme-bg-secondary);color:var(--theme-brand-primary);font:14px ui-monospace,SFMono-Regular,Consolas,monospace}.api-result{margin-top:18px;padding-top:14px;border-top:1px solid var(--theme-border)}.api-result-heading{margin-bottom:9px;color:var(--theme-text-primary);font-size:14px}.api-result-heading div{display:flex;gap:6px}.api-result-heading button{padding:5px 8px;border:1px solid var(--theme-border);border-radius:5px;background:var(--theme-bg-primary);color:var(--theme-brand-primary);font-size:14px}.api-output{max-height:520px;overflow:auto;margin:0;padding:13px;border:1px solid var(--theme-border);border-radius:6px;background:var(--theme-bg-secondary);color:var(--theme-text-primary);white-space:pre-wrap;overflow-wrap:anywhere;font:14px/1.65 ui-monospace,SFMono-Regular,Consolas,monospace}.api-result details{margin-top:9px;color:var(--theme-text-secondary);font-size:14px}.api-result summary{cursor:pointer;padding:6px 0}.api-error{padding:11px;border:1px solid var(--theme-error);border-radius:6px;background:color-mix(in srgb,var(--theme-error) 8%,var(--theme-bg-primary));color:var(--theme-error);font-size:14px}.api-error p{white-space:pre-wrap;overflow-wrap:anywhere}.api-scope-note{margin:0;padding:10px 12px;border-left:3px solid var(--theme-brand-primary);background:color-mix(in srgb,var(--theme-brand-primary) 10%,var(--theme-bg-primary))}
@media(max-width:900px){.api-workbench-grid{grid-template-columns:minmax(160px,210px) minmax(0,1fr)}}@media(max-width:700px){.api-workbench-heading{flex-direction:column}.api-workbench-grid{grid-template-columns:1fr}.api-method-list{max-height:190px}.api-argument-row{grid-template-columns:1fr 28px}.api-option-row{grid-template-columns:1fr 1fr 1fr 28px}.api-argument-row label:nth-child(2){grid-column:1}.api-remove{grid-column:2;grid-row:1}}
</style>
