# 95. `__proto__` を列名として許し、インポート・Worksheet 編集時に列値が失われる

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/services/project-file.js`、`src/services/rstats-io.js`、`src/services/worksheet-sync.js`
- **該当箇所:** `project-file.js` 76–86行・259行、`rstats-io.js` 115–120行・329–353行、`worksheet-sync.js` 29行
- **重要度:** 中（特定の列名を持つ CSV 等を読み込むと、その列の値が欠落する）

## 発生条件

CSV 等の入力ファイルに `__proto__` という列名がある。あるいはプロジェクトファイルの変数名として `__proto__` が含まれている。

## 原因

`makeVariables()` の `uniqueName()` は予約名として `__rowId` だけを別名へ変更し、`__proto__` はそのまま列名として許可する。プロジェクト読み込み時の `assertDataset()` も変数名が文字列で一意であることだけを確認し、`__proto__` を予約名として拒否しない。

一方、`readDataFile()` は通常の `{}` で row を作成し、`row[variable.name] = value` で各列の値を設定する。通常のオブジェクトで `row['__proto__']` に文字列や数値を代入すると、通常の own property として保存されず、特殊な prototype setter として処理される。そのため当該列の値が row に格納されない。

Worksheet の同期処理も同じく `row[variable.name] = value` を使うため、既存 row に own property がない場合は編集値が保存されない。

## 影響

`__proto__` 列を含むファイルを読み込むと、その列が空欄として取り込まれる可能性がある。さらに Worksheet 上で値を編集しても、変更値がデータセットへ反映されない。列が存在しているため、読み込みエラーにもならず、利用者が値の欠落に気づきにくい。

## 修正の方向

予約列名として `__proto__` を `__rowId` と同様に安全な別名へ変更する。または、データ row を `Object.create(null)` で作成する、`Object.defineProperty()` で own data property を定義するなど、任意の列名を安全に扱う。プロジェクト検証でも危険な予約名を拒否するか、読み込み時に一貫して変換する。

## 根拠の区分

- **ソースを読んで確認:** project-file.js 76–86行の `assertDataset()` は変数名の文字列型・一意性を確認するが、`__proto__` を拒否しない。259行でプロジェクト読み込み時にこの検証が実行される。
- **ソースを読んで確認:** rstats-io.js 117行は `__rowId` だけを別名にし、他の列名はそのまま使用する。
- **ソースを読んで確認:** rstats-io.js 329–353行は通常の object を作り、列名を動的プロパティとして代入する。
- **ソースを読んで確認:** worksheet-sync.js 29行も列名を動的プロパティとして代入する。
- **未確認:** `__proto__` というヘッダーを持つ CSV を読み込み、列値が欠落することの実操作確認。
