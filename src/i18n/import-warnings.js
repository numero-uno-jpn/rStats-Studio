// What the readers of files say in English about the lines they had to put right, in the language of the screen; rarer
// remarks stay as they are. Also why a file could not be read.
import { RESULT_TABLE_LOCALES } from './result-tables.js';

// [en, ja, zh, ko, es, de, fr, pt-BR]
const TEXTS = {
  wide: ['Some lines have more values than there are column names (line {lines}). The extra values are in the added columns {names}. Check these lines.', '列名の数より値が多い行があります ({lines} 行目)。余った値は、足した列 {names} に入れました。その行を確かめてください。', '有些行的值多于列名 (第 {lines} 行)。多出的值放在新增的列 {names} 中。请检查这些行。', '열 이름보다 값이 많은 행이 있습니다({lines}번째 행). 남은 값은 추가한 열 {names}에 넣었습니다. 해당 행을 확인하세요.', 'Algunas líneas tienen más valores que nombres de columna (línea {lines}). Los valores sobrantes están en las columnas añadidas {names}. Revise esas líneas.', 'Einige Zeilen haben mehr Werte als Spaltennamen (Zeile {lines}). Die überzähligen Werte stehen in den ergänzten Spalten {names}. Prüfen Sie diese Zeilen.', 'Certaines lignes ont plus de valeurs que de noms de colonnes (ligne {lines}). Les valeurs en trop sont dans les colonnes ajoutées {names}. Vérifiez ces lignes.', 'Algumas linhas têm mais valores do que nomes de colunas (linha {lines}). Os valores a mais estão nas colunas acrescentadas {names}. Verifique essas linhas.'],
  first: ['Some lines have more values than there are column names. The extra values are in the added columns {names}. Check the file.', '列名の数より値が多い行があります。余った値は、足した列 {names} に入れました。ファイルを確かめてください。', '有些行的值多于列名。多出的值放在新增的列 {names} 中。请检查文件。', '열 이름보다 값이 많은 행이 있습니다. 남은 값은 추가한 열 {names}에 넣었습니다. 파일을 확인하세요.', 'Algunas líneas tienen más valores que nombres de columna. Los valores sobrantes están en las columnas añadidas {names}. Revise el archivo.', 'Einige Zeilen haben mehr Werte als Spaltennamen. Die überzähligen Werte stehen in den ergänzten Spalten {names}. Prüfen Sie die Datei.', 'Certaines lignes ont plus de valeurs que de noms de colonnes. Les valeurs en trop sont dans les colonnes ajoutées {names}. Vérifiez le fichier.', 'Algumas linhas têm mais valores do que nomes de colunas. Os valores a mais estão nas colunas acrescentadas {names}. Verifique o arquivo.'],
  short: ['Some lines have fewer values than there are columns (line {lines}). The others were read as missing.', '列の数より値が少ない行があります ({lines} 行目)。足りない所は欠損値にしました。', '有些行的值少于列数 (第 {lines} 行)。缺少的部分按缺失值读取。', '열보다 값이 적은 행이 있습니다({lines}번째 행). 모자란 곳은 결측값으로 읽었습니다.', 'Algunas líneas tienen menos valores que columnas (línea {lines}). Los que faltan se leyeron como ausentes.', 'Einige Zeilen haben weniger Werte als Spalten (Zeile {lines}). Die übrigen wurden als fehlend gelesen.', 'Certaines lignes ont moins de valeurs que de colonnes (ligne {lines}). Les autres ont été lues comme manquantes.', 'Algumas linhas têm menos valores do que colunas (linha {lines}). Os demais foram lidos como ausentes.'],
  quote: ['A quotation mark is never closed (line {lines}). It was read as an ordinary character. Check this line.', '引用符 (") が閉じられていません ({lines} 行目)。ふつうの文字として読みました。その行を確かめてください。', '引号没有闭合 (第 {lines} 行)。已按普通字符读取。请检查该行。', '따옴표가 닫히지 않았습니다({lines}번째 행). 일반 문자로 읽었습니다. 해당 행을 확인하세요.', 'Hay unas comillas sin cerrar (línea {lines}). Se leyeron como un carácter normal. Revise esa línea.', 'Ein Anführungszeichen wird nicht geschlossen (Zeile {lines}). Es wurde als normales Zeichen gelesen. Prüfen Sie diese Zeile.', 'Un guillemet n’est pas fermé (ligne {lines}). Il a été lu comme un caractère ordinaire. Vérifiez cette ligne.', 'Há aspas que não foram fechadas (linha {lines}). Foram lidas como um caractere comum. Verifique essa linha.'],
  trailing: ['Every line ends with a separator that the line of names does not have. The empty last column was left out.', 'どの行も、列名の行にはない区切り文字で終わっています。空の最後の列は除きました。', '每一行末尾都有列名行所没有的分隔符。已去掉空的最后一列。', '모든 행이 열 이름 행에는 없는 구분 문자로 끝납니다. 비어 있는 마지막 열은 제외했습니다.', 'Todas las líneas terminan con un separador que la línea de nombres no tiene. Se omitió la última columna vacía.', 'Jede Zeile endet mit einem Trennzeichen, das die Zeile der Namen nicht hat. Die leere letzte Spalte wurde weggelassen.', 'Chaque ligne se termine par un séparateur absent de la ligne des noms. La dernière colonne vide a été omise.', 'Todas as linhas terminam com um separador que a linha de nomes não tem. A última coluna vazia foi omitida.'],
  zeros: ['Kept as text, because numbers would lose leading zeros or digits: {names}', '数値にすると先頭の 0 や桁が失われるため、文字のまま読みました: {names}', '若转为数值会丢失前导零或位数，因此保留为文本: {names}', '숫자로 바꾸면 앞의 0이나 자릿수가 사라지므로 문자로 읽었습니다: {names}', 'Se dejaron como texto, porque como números perderían ceros iniciales o cifras: {names}', 'Als Text belassen, weil Zahlen führende Nullen oder Stellen verlieren würden: {names}', 'Conservées en texte, car des nombres perdraient des zéros initiaux ou des chiffres : {names}', 'Mantidas como texto, porque números perderiam zeros à esquerda ou dígitos: {names}'],
  userMissing: ['{n} values that the file defines as missing were made missing.', 'ファイルで欠損値と決められている値 {n} 個を、欠損値にしました。', '文件中定义为缺失的 {n} 个值已设为缺失值。', '파일에서 결측으로 정의된 값 {n}개를 결측값으로 바꿨습니다.', '{n} valores que el archivo define como ausentes se marcaron como ausentes.', '{n} Werte, die in der Datei als fehlend definiert sind, wurden als fehlend gesetzt.', '{n} valeurs que le fichier définit comme manquantes ont été mises à manquant.', '{n} valores que o arquivo define como ausentes foram marcados como ausentes.'],
  infinite: ['{n} values that are not finite numbers were made missing.', '有限の数でない値 {n} 個を、欠損値にしました。', '{n} 个非有限数值已设为缺失值。', '유한한 수가 아닌 값 {n}개를 결측값으로 바꿨습니다.', '{n} valores que no son números finitos se marcaron como ausentes.', '{n} Werte, die keine endlichen Zahlen sind, wurden als fehlend gesetzt.', '{n} valeurs qui ne sont pas des nombres finis ont été mises à manquant.', '{n} valores que não são números finitos foram marcados como ausentes.'],
  empty: ['The file is empty.', 'ファイルの中身が空です。', '文件是空的。', '파일이 비어 있습니다.', 'El archivo está vacío.', 'Die Datei ist leer.', 'Le fichier est vide.', 'O arquivo está vazio.'],
  kind: ['Files of this kind ({kind}) cannot be read. These can: {kinds}', 'この種類のファイル ({kind}) は読み込めません。読み込めるもの: {kinds}', '无法读取此类文件 ({kind})。可读取: {kinds}', '이 종류의 파일({kind})은 읽을 수 없습니다. 읽을 수 있는 종류: {kinds}', 'No se pueden leer archivos de este tipo ({kind}). Se pueden leer: {kinds}', 'Dateien dieser Art ({kind}) können nicht gelesen werden. Lesbar sind: {kinds}', 'Les fichiers de ce type ({kind}) ne peuvent pas être lus. Types lisibles : {kinds}', 'Arquivos deste tipo ({kind}) não podem ser lidos. Podem ser lidos: {kinds}'],
  broken: ['This is not a readable Excel file (.xlsx). It may be damaged, protected by a password, or of another kind.', 'Excel ファイル (.xlsx) として読めません。壊れているか、パスワードで保護されているか、別の種類のファイルかもしれません。', '无法作为 Excel 文件 (.xlsx) 读取。文件可能已损坏、受密码保护，或是其他类型。', 'Excel 파일(.xlsx)로 읽을 수 없습니다. 손상되었거나 암호로 보호되었거나 다른 종류의 파일일 수 있습니다.', 'No se puede leer como archivo de Excel (.xlsx). Puede estar dañado, protegido con contraseña o ser de otro tipo.', 'Die Datei ist nicht als Excel-Datei (.xlsx) lesbar. Sie ist vielleicht beschädigt, durch ein Kennwort geschützt oder von anderer Art.', 'Ce fichier n’est pas lisible comme fichier Excel (.xlsx). Il est peut-être endommagé, protégé par un mot de passe ou d’un autre type.', 'Não é possível ler como arquivo do Excel (.xlsx). Ele pode estar danificado, protegido por senha ou ser de outro tipo.'],
};
const LINES = '\\(?lines? (?<lines>[\\d, ]+)(?<more> and \\d+ more)?\\)?';
const KINDS = [
  [new RegExp(`^${LINES} (?:has|have) more fields than the \\d+ columns: the columns (?<names>.+) were added$`), 'wide'],
  [/^the first lines have \d+ fields but there are \d+ names: the other columns were named (?<names>.+)$/, 'first'],
  [new RegExp(`^${LINES} (?:has|have) fewer than \\d+ fields`), 'short'],
  [new RegExp(`^a quote is never closed ${LINES}`), 'quote'],
  [/^Every row ends with a separator/, 'trailing'],
  [/^Kept as text, because numbers would lose leading zeros or digits: (?<names>.+)$/, 'zeros'],
  [/^(?<n>\d+) user-missing value/, 'userMissing'],
  [/^(?<n>\d+) non-finite numeric value/, 'infinite'],
  [/^no lines available in input/, 'empty'],
  [/^Unsupported file type: (?<kind>.*?)\. Supported: (?<kinds>.+)$/, 'kind'],
  [/ZIP end-of-central-directory/, 'broken'],
];

/** A remark, or the error, of a reader of files in the language of the screen. */
export function importText(message, locale) {
  for (const [pattern, key] of KINDS) {
    const found = pattern.exec(message);
    if (!found) continue;
    const words = TEXTS[key][Math.max(0, RESULT_TABLE_LOCALES.indexOf(locale))];
    const { more, ...given } = found.groups ?? {};
    const values = { ...given, ...(more ? { lines: `${given.lines}, …` } : {}), ...(given.names ? { names: given.names.replace(' to ', '–') } : {}) };
    return words.replace(/\{(\w+)\}/g, (_, name) => values[name] ?? '');
  }
  return message;
}
