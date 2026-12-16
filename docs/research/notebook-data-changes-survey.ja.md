# 調査メモ: 分析の後でデータが変わったときの扱い (類似アプリ)

2026-12-16 調査。jamovi と JASP の列の扱いはドキュメントに記述がなく、GitHub のソースコード (2026-12 時点の main / development ブランチ) で確かめた。推測は「推測」と書いた。仕様は `docs/NOTEBOOK_DATA_CHANGES.ja.md`。

## jamovi (データを変えると全分析を自動で再計算する)
- データの変更: 分析が使う列のデータ・型・水準・欠損値の設定が変わると、その分析は自動で再実行される。filter の変更、行の追加・削除では全分析が再実行される。公式の方針は「データを変えると、影響を受ける計算と分析はすべて自動で更新される」。https://jamovi.readthedocs.io/en/latest/usermanual/um_5_updating_data/ 、ソース `client/main/instance.ts` の `_columnsChanged`、`server/jamovi/server/instance.py` の `update_analyses`
- 列の改名: 分析の設定の列名が新しい名前に自動で書き換わる (`analyses.ts` の `notifyColumnsRenamed` → `options.renameColumn`)
- 列の削除: 割り当て欄に変数名が残り、灰色の取り消し線で表示される (`client/analysisui/variablelabel.ts` で `columnFound === false` のとき `unavaliable_variable` クラス。CSS は `line-through` と `#AAAAAA`)。結果の欄の表示は未確認 (推測: R 側のエラー表示)
- 別のデータの取り込み (Import): 分析を残したまま、列名で照合してデータだけを差し替え、全分析を再計算する。照合できない列は空欄になる。分析だけを保存したテンプレート (.omt) に新しいデータを読み込む使い方も公式の手順にある
- 保存: .omv にデータ・分析の設定・出力をまとめて保存する。https://docs.jamovi.org/_pages/info_file-format.html
- 結果の固定: 機能は見つからなかった。分析が多いと自動再計算が重いという声がある。https://forum.jamovi.org/viewtopic.php?p=8314

## JASP (自動で更新し、外部ファイルとも同期する)
- データを編集して保存すると分析が更新される。外部のデータファイルは File > Sync Data で読み直すか、別のファイルに差し替えられる (Ctrl+Y)。https://forum.cogsci.nl/discussion/comment/14589
- 外部ファイルの変更の検知: `QFileSystemWatcher` で監視し、タイムスタンプが新しくなると自動で同期する。JASP の中で手で編集すると同期は止まる (編集を外部ファイルで上書きしないため。`CommonData/datasetsyncer.cpp`)
- 列の改名: 割り当て欄の変数名が置き換わる (`ListModel::sourceVariableNamesChanged`)
- 型が許されなくなった変数: 割り当て欄から自動で外れ、Available に戻る (`ListModelAssignedInterface::refresh`)。削除された列も同じ経路と推測 (未確認)
- Sync で更新されない、落ちるという報告がフォーラムにある

## SPSS Statistics (結果は実行した時点のまま)
- Viewer の出力は実行時点の結果で、後からデータを変えても更新されない (手続きを実行する仕組みからの理解。明記した資料は未確認)
- 出力ごとの Notes 表に作成日時、入力データ、filter、weight、split、実行した Syntax が記録される。再現は Syntax の再実行。https://www.ibm.com/docs/SSLVMB_31.0.0/pdf/IBM_SPSS_Statistics_Core_System_User_Guide.pdf 、https://stats.oarc.ucla.edu/spss/seminars/introduction-to-spss-syntax/

## Stata / R Markdown / Quarto / Jupyter (実行時点の記録、再現は再実行)
- Stata: log は実行時の記録で、再現は do-file の再実行。https://www.stata.com/manuals/rlog.pdf 。推定の時点で使った列と行のデータ署名を結果に保存し、事後の計算でデータが変わっていれば "data have changed since estimation" r(459) で止める。署名には変数名、順序、保存型が含まれる。https://www.stata.com/manuals/psignestimationsample.pdf 、https://www.stata.com/manuals/ddatasignature.pdf
- Quarto: `freeze: true` は再計算せず保存した結果を使い続ける。`freeze: auto` はソースが変わったときだけ再計算する。外部データの変化は `--cache-refresh` で手動で反映する。https://quarto.org/docs/projects/code-execution.html
- Jupyter: セルの出力は最後に実行した時点のもの。実行番号が実行順の唯一の手がかり。GitHub 上の約 86 万の notebook のうち、上から順にエラーなく実行できたのは約 24%、出力を再現できたのは約 4%、実行順が前後した形跡は約 36% (Pimentel ほか)。https://par.nsf.gov/servlets/purl/10291821

## Observable / Hex / marimo / Excel (依存関係で再計算する)
- Observable: 参照先が変わると参照するセルだけを再評価する。参照先が消えると ReferenceError が下流へ伝わる。https://github.com/observablehq/runtime
- Hex: 依存関係を推論し、Auto モードでは下流を自動で再実行する。その他のモードでは、上流がより新しく実行されたセルを stale としてオレンジの波線で示す。https://learn.hex.tech/docs/explore-data/projects/project-execution/run-modes-and-cell-staleness
- marimo: 既定は自動で再実行。lazy 設定では、重い処理を stale と表示するだけにする。https://docs.marimo.io/guides/reactivity.html
- Excel: 既定は自動で再計算。手動モードではステータスバーに「Calculate」が出て F9 で再計算する。参照先を消すと #REF!。https://support.microsoft.com/en-us/office/change-formula-recalculation-iteration-or-precision-in-excel-73fc7dac-91cf-4d36-86e8-67124f6bcce4 、https://support.microsoft.com/en-us/excel/how-to-correct-a-ref-error

## 確認できなかったこと
- jamovi で列を削除したときの結果の欄の表示
- JASP で削除された列が割り当て欄から外れるか
- SPSS の出力がデータ変更で更新されないことを明記した資料
