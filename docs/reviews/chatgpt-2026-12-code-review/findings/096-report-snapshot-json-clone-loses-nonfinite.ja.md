# 96. レポート作成時の JSON clone が NaN／Infinity を null に変換し、保存内容を壊す

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/services/report-section.js`、`src/services/project-file.js`
- **該当箇所:** `report-section.js` 6行・30–45行、`project-file.js` 13行・182行
- **重要度:** 中（レポートに保存した結果・データ・図の元データで非有限値が失われる）

## 発生条件

分析結果や入力データのスナップショットに `NaN`、`Infinity`、`-Infinity` が含まれた状態で、その結果をレポートへ追加する。

## 原因

`report-section.js` の `clone()` は `JSON.parse(JSON.stringify(value))` で値を複製する。JSON.stringify は非有限数値を `null` に変換し、オブジェクト内の undefined プロパティを削除する。

この clone はレポート section の snapshot 作成時に、入力データや結果の値を複製するために使われる。そのため、レポート section に追加された時点で非有限値が null に変わる。

一方、`project-file.js` には非有限数値を `{$number: ...}` に変換する `writeNumbers()` があり、レポート全体を保存する際にも使用される。しかし report-section の clone ですでに null に変換された値は、後段の writeNumbers() では復元できない。

## 影響

非有限値を含む結果や図の元データをレポートへ追加すると、元の `NaN`／`Infinity` が null として保存される。レポートの再読み込みや HTML 出力時に、欠損値と非有限値を区別できなくなり、元の分析結果とレポートの表示が一致しない可能性がある。

## 修正の方向

レポート snapshot の複製には、非有限数値を保持できる structuredClone() などを使う。または project-file.js の writeNumbers()/readNumbers() と同じ表現を用いて、複製時にも非有限値を保持する。undefined の扱いも、配列・オブジェクトそれぞれで意図を明確にする。

## 根拠の区分

- **ソースを読んで確認:** report-section.js 6行は JSON.stringify/parse による clone を定義する。
- **ソースを読んで確認:** 同ファイル30–45行は snapshot の作成時に clone を使用し、入力・結果データを複製する。
- **ソースを読んで確認:** project-file.js 13行は非有限数値を `$number` 表現へ変換する仕組みを定義し、182行でレポート保存に適用する。
- **仕様上確認:** JSON.stringify は NaN／Infinity を null に変換し、undefined のオブジェクトプロパティを省略する。
- **未確認:** 非有限値を含む分析結果をレポートに追加し、保存・再読み込み後に null へ変わることの実操作確認。
