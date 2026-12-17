# ChatGPT への依頼の型

`<...>` を入れ替えて使います。1 回目は 1 関数だけ、確かめた後に 1 分野の一部、最後に残りをまとめて頼みます。

---

GitHub の `numero-uno-jpn/rStats-Studio` の `work/rstats-ui` ブランチで作業してください。

まず `docs/rstats-ui/CHATGPT_BRIEF.md` を読み、そこに書いてある手本の 4 ファイルを読んでください。決まりはすべてその文書にあります。

今回の対象は次の関数です (`docs/rstats-ui/FUNCTIONS.md` の `<分野>` の節)。

<関数名を 1 行に 1 つ>

それぞれについて、rstats-ui のメタデータ (`https://cdn.jsdelivr.net/npm/@numero-uno-jpn/rstats-ui@0.2.0/metadata/index.json` と、その関数が載っている同じ場所のファイル) を読み、`src/generated/bindings/<分野>/<関数名>.js` を書いて、`src/generated/bindings/index.js` に足し、`docs/rstats-ui/FUNCTIONS.md` の状態を `済` にしてください。

テストは実行しないでください。終わったら `work/rstats-ui` にコミットし、文書の「終わったら報告すること」の 3 点を報告してください。
