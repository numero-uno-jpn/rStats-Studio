# 公開のしかた

公開先は Cloudflare Pages、URL は https://rstats-studio.emuyn.net/ (2026-12-26、ユーザーの決定)。Cloudflare は EMUYN LLC の名義。前は GitHub Pages (https://numero-uno-jpn.github.io/rStats-Studio/) で、商用の活動を中心とするサイトが禁じられているため移した。

## 仕組み
`.github/workflows/pages.yml`。テストが全部通ったビルドを、CI から Cloudflare へ送る。Cloudflare 側ではビルドしない。

| きっかけ | 動き |
|---|---|
| work ブランチへの push、PR | テストとビルドだけ |
| work ブランチで CI を手動で実行 | テストの後、試し用の URL (`preview.` で始まる `pages.dev` の URL) へ。誰でも開けるが、検索には出さない |
| `main` への push | テストの後、本番へ。新しい URL が開けることを確かめてから、前の URL を案内ページ (`moved/index.html`) に替える |

- 手動の実行は `gh workflow run pages.yml --ref work/vue3-dashboard-foundation`。その都度ユーザーに確認する
- 新しい URL が開けないときは `moved` が失敗し、前の URL はそのまま残る
- `public/_headers`: `assets/` は長く保存させる。`pages.dev` は検索に出さない
- `public/404.html`: ないと、なくなったファイルの代わりに `index.html` が返る
- Cloudflare のプロジェクト名は `rstats-studio`。なければ最初の公開で CI が作る

## 最初の設定 (画面の操作はユーザー)
1. Cloudflare に EMUYN LLC として登録し、2 段階認証を有効にする
2. API トークンを作る。権限は「Account → Cloudflare Pages → Edit」だけ
3. GitHub のリポジトリの Settings → Secrets and variables → Actions に、`CLOUDFLARE_API_TOKEN` と `CLOUDFLARE_ACCOUNT_ID` を登録する。値はチャットや文書に書かない
4. CI を手動で実行し、試し用の URL で確かめる
5. Cloudflare のプロジェクトの Custom domains に `rstats-studio.emuyn.net` を足す
6. さくらのドメインの設定で、`emuyn.net` に CNAME を足す: `rstats-studio` → 5 の画面に出る `pages.dev` の名前。5 より先にすると開けない。ほかの行とネームサーバーは変えない。操作は、さくらのコントロールパネルのドメイン一覧で `emuyn.net` の「設定 → DNSレコード設定」を開き、一番下の「新規エントリー」から。値は `rstats-studio.pages.dev.` (最後に点)
7. `main` へ反映する (時期はユーザーが決める)

**今の段階 (2026-12-26)**: 1 から 7 まで済み。`main` = `54ab26b4` を本番に公開し、前の URL は案内ページに替わった。いまの本番は `b2f7ded0` (1.0.2、2027-01-02)。試し用の URL は https://preview.rstats-studio.pages.dev/ 。

## 元に戻す
- 本番: Cloudflare のプロジェクトの Deployments で、前の公開を選んで戻す (Rollback)
- 前の URL: GitHub Actions で、移す前の `main` の実行の `deploy` を流し直す。成果物が消えていたら、移す前の版のビルドを出し直す (`base` は `/rStats-Studio/`)

## 変えてはいけないもの
- さくらの DNS の CNAME `rstats-studio`。証明書は Cloudflare が自動で取得・更新するが、この行が要る
- さくらのドメイン一覧に `rstats-studio.emuyn.net` を足さない (行き先がさくらのサーバーになるおそれがある)。さくらの SSL の設定も要らない
- URL (ドメイン名)。変えると、利用者がブラウザに保存した作業と設定が読めなくなる
## 紹介ページの写真
画面の見た目やデモを大きく変えたら、紹介ページ (仕様書 §107) の写真を撮り直す。ffmpeg が要る。`npm run build` と `npm run preview` の後に `node scripts/landing-shots.mjs` (8 言語で約 8 分。`--languages ja --demos chart` のように絞れる)。写真は `public/welcome/` に入る。
