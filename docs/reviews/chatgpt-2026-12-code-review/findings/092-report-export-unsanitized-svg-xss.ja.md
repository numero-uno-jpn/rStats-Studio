# 92. レポート HTML に保存済み SVG を無検証で挿入し、細工されたプロジェクトからスクリプトを実行できる

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/services/report-export.js`、`src/services/project-file.js`
- **該当箇所:** `report-export.js` 138行、`project-file.js` 118–145行・276行
- **重要度:** 高（細工されたプロジェクトを開いてレポートを書き出すと、出力 HTML を開いた環境で任意スクリプトが実行され得る）

## 発生条件

1. 外部から受け取った、または信頼できないプロジェクトファイルを開く。
2. そのファイルの report section の `snapshot.figures[].svg` に、イベント属性や script 等を含む SVG 文字列が保存されている。
3. レポートを HTML として書き出し、その HTML をブラウザーで開く。

## 原因

`parseProjectSnapshot()` はレポートを `assertReports()` で構造検証するが、各 section の `snapshot.figures` や `figure.svg` の内容は検証・サニタイズしない。

`serializeReportHtml()` は `renderSection()` 内で `figure.title` は escapeHtml() に通す一方、`figure.svg` はそのまま HTML 文字列へ連結している。SVG は HTML 文書内の active content として扱われるため、細工された SVG に含まれるイベント属性や実行可能要素が、書き出した HTML を開いた際に実行される可能性がある。

アプリ内のプレビュー iframe は sandbox 属性で制限されているが、ダウンロードされる HTML ファイル自体にはその sandbox がないため、プレビューの制限はエクスポート後の実行を防がない。

## 影響

信頼できないプロジェクトファイルに含まれた SVG を介して、レポート HTML を開いた利用者のブラウザー上でスクリプトが実行されるおそれがある。レポートは共有・提出される成果物なので、プロジェクトを開く操作と HTML を閲覧する操作が離れていても、危険な SVG がそのまま持ち出される。

## 修正の方向

保存済み SVG を HTML に挿入する前に、SVG 用の allowlist sanitizer で要素・属性・URL を検証する。script、foreignObject、on* イベント属性、危険な href／style 等を除去し、安全な SVG 要素だけを残す。サニタイズ不能な SVG は出力しないで、図の欠落を明示する。プロジェクトファイルの読み込み時だけでなく、HTML エクスポート直前にも境界で検証する。

## 根拠の区分

- **ソースを読んで確認:** report-export.js 138行は `figure.svg` を escapeHtml や sanitizer に通さず、そのまま HTML に挿入する。
- **ソースを読んで確認:** project-file.js 118–145行の `assertReports()` は section.snapshot が object であることだけを確認し、figures や svg の内容を検証しない。
- **ソースを読んで確認:** project-file.js 276行で parseProjectSnapshot() は assertReports(project.reports) を呼ぶが、SVG 内容の検証は行わない。
- **仕様上確認:** HTML 文書内に埋め込まれた SVG は、SVG の実行可能要素・イベント属性を通じてスクリプト実行の起点になり得る。
- **未確認:** 細工した project JSON をインポートし、生成した HTML を開いて実行が発生することの実操作確認。
