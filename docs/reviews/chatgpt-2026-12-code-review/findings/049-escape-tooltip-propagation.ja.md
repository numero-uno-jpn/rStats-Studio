# 49. Escape で情報ツールチップを閉じても、拡大ペインまで解除される

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/components/InfoTip.vue`、`src/components/ColumnRow.vue`、`src/App.vue`
- **該当箇所:** `InfoTip.vue` 31–35行、`ColumnRow.vue` 92–95行、`App.vue` 729–733行
- **重要度:** 低〜中（Escape の操作対象が二重になる）

## 発生条件

データペインまたは中央ペインを拡大している状態で、InfoTip または ColumnRow のツールチップを開き、Escape を押す。

## 原因

両ツールチップは document の keydown リスナーで Escape を受けると、自分自身を閉じる。しかし、イベントに `preventDefault()` を設定せず、伝播も止めない。

その後イベントは window まで伝播し、App のグローバル Escape 処理が `event.defaultPrevented` を確認するが、値は false のままなので、拡大ペインも解除する。メニュー側は Escape で `preventDefault()` を行っているため、この二重処理を回避できている。

## 影響

ツールチップを閉じるための Escape が、背後のペインのレイアウト変更まで同時に実行する。特にキーボード操作では、どの UI が閉じるか予測しにくい。

## 修正の方向

InfoTip と ColumnRow の Escape ハンドラーで `event.preventDefault()` を呼び、App のグローバル処理に「Escape はツールチップが消費した」と伝える。必要なら `stopPropagation()` ではなく `defaultPrevented` による協調を統一する。

## 根拠の区分

- **ソースを読んで確認:** 両ツールチップは Escape で自身を閉じるが、イベントを prevent しない。
- **ソースを読んで確認:** App は `defaultPrevented` が false の場合に拡大ペインを解除する。
- **未確認:** 拡大ペイン上での実ブラウザー操作。
