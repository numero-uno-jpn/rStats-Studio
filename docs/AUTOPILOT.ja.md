# オートパイロット

Studio の画面を、Studio が自分で操作する仕組み。開発用で、利用者には見せない (画面にも設定にも入口を置かない)。仕様書 §104。

## 使い道
- **台本**: 決まった手順を見せる。操作説明の動画と、説明書の画像に使う
- **命令**: 人や AI が 1 手ずつ操作する
- **探索**: ひとりで操作して、不具合を探す

## 始め方
- 手元: http://localhost:8770/#autopilot
- 左下の操作盤で台本を選び、「開始」を押す。アプリを初めて開いた状態に戻してから始まる (言語と配色はそのまま)
- 操作盤は Alt+Shift+A で隠す・戻す。動画を撮るときは隠す
- 速さ: 「見せる」はポインターが動き、1 文字ずつ入力し、字幕を読む時間を取る。「速い」は動きを省く

## 安全の決まり (`src/autopilot/gate.js`)
- 保存先 (`localStorage`・`sessionStorage`・IndexedDB・`BroadcastChannel`・ロック) の名前に `autopilot:<タブ>:` を付ける。利用者が保存した作業と設定は、見えも変わりもしない。閉じたタブの残りは、次に開いたときに消す
- 通信は、アプリのファイルとサンプルデータだけ。契約サーバーと Firebase へは送れない。契約の欄と共有のボタンは押さない
- ファイルの保存、印刷、コピー、外部のページを開く操作は、行わずに `outside()` に書き留める
- `e2e/autopilot.spec.js` が確かめる。`gate.js` は `main.js` の先頭で読む (順を変えない)

## 命令 (`window.rStatsAutopilot`)
| 命令 | すること |
|---|---|
| `look()` `look({ within: '.options-card' })` | 今の画面を文字で返す: 操作できるもの (`at`・種類・名前・値・選択肢)、開いている窓、知らせ、エラー、データの列、結果の表、解析の記録 |
| `do(手)` `do([手, …])` | 1 手、または続けて行う。返事は、できたか、できなかった理由 |
| `run('compare-groups')` `run({ steps })` | 台本を、今の画面から行う |
| `explore({ seed: 1, steps: 100 })` | ひとりで操作する。途中で読み込み直すことがあるので、`session.finished` が true になるまで待つ |
| `replay(手の一覧)` | 探索の手順をもう一度たどる |
| `session` | 探索の手順 (`trail`) と、見つけた問題 (`problems`) |
| `afresh({ rStatsStudioLocale: 'de' })` | 初めて開いた状態に戻す (読み込み直す) |
| `pace = 'show'` / `'fast'` | 速さ |
| `log()` `errors()` `outside()` | 行った手、画面で起きたエラー、外へ出ようとした操作 |
| `panel(false)` | 操作盤を隠す |

操作盤の命令の欄には、`look` か、手の JSON を入れる。

**AI が使うとき**: ブラウザーで JavaScript を動かせる AI (Claude など) が、`look()` で読み、`do()` で 1 手進め、また `look()` で確かめる。`controls` の `at` は、そのまま手の `at` に使える。ブラウザーのない ChatGPT の会話からは使えない。

## 手の書き方
JSON で書く。`at` は CSS セレクター。**画面の言葉は使わない** (8 言語で同じ台本を動かすため)。

| `do` | ほかに要るもの | すること |
|---|---|---|
| `click` `double` `menu` `hover` | `at` | 押す、2 回押す、右クリック、ポインターを載せる |
| `type` | `at` `text` (`stay`: 欄に残る) | 書き替える |
| `choose` | `at` `value` | `<select>` から選ぶ (一覧は、同じ見た目のものを描いて見せる) |
| `check` | `at` `on` | チェックを入れる・外す |
| `drag` | `at` と `by: [x, y]` か `to` | 引きずる |
| `press` | `keys` (`'Control+z'`) | キーを押す |
| `scroll` `mark` `unmark` | `at` | 見える所へ動かす、枠を付ける、枠を消す |
| `say` `wait` | `say` / `ms` | 字幕だけ、待つ |
| `view` `analysis` `chart` | `id` | 画面、分析、グラフの種類を選ぶ |
| `column` `columns` | `id` `value` / `values` | 列を選ぶ (値は列の ID) |
| `run` | | 分析を実行する (`expect: true`: エラーが出たら問題にする) |
| `example` | `nth` か `id` | 今の分析やグラフの例を読み込む |
| `verify` | `what` | 下の「節目の確かめ」を 1 つ行う |

どの手にも付けられるもの: `say: { ja, en }` (字幕。次の字幕まで残る)、`mark: true` (枠と、続きの番号)、`shot: '名前'` (画像にする場面)、`rest` (後の間、ミリ秒)。

できなかった理由: `missing` (見つからない)、`behind` (開いている窓の後ろか、使えなくしてある場所)、`covered` (ほかのものに隠れている)、`disabled` (押せない)、`forbidden` (契約と共有の欄)、`choice` (その選択肢がない)、`unchanged` (押しても変わらない)、`busy` (計算が終わらない)。

## 探索
操作盤に番号を入れて「ひとりで探索」を押すと、200 手動く。番号が同じなら、手順も同じになる。途中でやめるには、操作盤の「止める」か Esc キーを押す (今の 1 手が終わったところで止まる)。「一時停止」と「1 手進む」も使える。まとめて回すのは次のとおり (`npm run build` と 4173 のプレビューが要る)。

    node scripts/autopilot.mjs explore --seeds 1-10 --steps 100 --minutes 1 --workers 5 --shorten
    node scripts/autopilot.mjs replay --file autopilot-found/found.json --nth 0

- `found.json` に、問題の種類ごとに、いちばん短い手順を残す。`--shorten` は、手順を削りながらやり直して、要るものだけにする
- 続けて流している間に `npm run build` をすると、途中のファイルが変わって止まる

**1 手ごとの確かめ** (`checks.js`): エラー、終わらない計算、10 秒を超える手、押せないボタン、画面に出た `undefined`・`NaN`・`{n}`、はみ出し、例のとおりに実行したのに出たエラー、日本語・中国語・韓国語の画面に出た英語だけの知らせ

**節目の確かめ** (`verify.js`): `rerun` (再実行しても同じ数)、`undo` (セルの取り消しとやり直し)、`language` (言語を替えても同じ数)、`file` (ファイルに書き出して読む)、`reload` (読み込み直す)

作業が大きくて、読み込み直す前の控えを置けないときは、`reload` の見比べを飛ばす (`session.notCompared` に回数が残る)。`undo` は、セルを空にしたときに欠測になるかも見る (2027-01-01 に、0 になる不具合をこの操作で見つけた)。

**見つけられないもの**: 毎回同じように誤る数値、分かりにくい文、不自然な見た目。

見つかったものは、まず短い手順で再現し、画面を見て、本物か確かめ方の誤りかを決める。確かめ方の誤りなら `checks.js`・`verify.js` を直す。

## 撮影
台本を、言語と配色ごとに動画 (webm) にし、`shot` のある手で画像 (png) を残す。操作盤は写らない。

    node scripts/autopilot.mjs film --script compare-groups,chart --locale ja,en --theme light,dark --out autopilot-film

- `--script` を省くと全部の台本、`--width`・`--height` は画面の大きさ (動画も同じ大きさ)
- 動画の初めに、アプリを開くところが少し入る。音声は入らない

## 台本を足す
`src/autopilot/scripts/` にファイルを作り、`index.js` の `SCRIPTS` に足す。字幕は日本語と英語。`e2e/autopilot.spec.js` が、日本語とドイツ語で最後まで動くことを確かめる。

## できないこと
- ブラウザー自身の部品 (ファイルを選ぶ窓、保存の窓) は動かせない
- ポインターを載せたときの色の変化 (CSS の `:hover`) は出ない
