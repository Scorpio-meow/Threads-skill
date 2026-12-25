<div align="center">

# Threads API Skill

AI アシスタントが Meta Threads API を使いこなせるようにします：連携コードの作成、アカウントの代行操作、投稿のサイトへの埋め込み。

[![Agent Skills](https://img.shields.io/badge/Agent%20Skills-000000?style=for-the-badge)](https://agentskills.io)
[![Threads API](https://img.shields.io/badge/Threads%20API-000000?style=for-the-badge&logo=threads&logoColor=white)](https://developers.facebook.com/documentation/threads/)
[![Python 3.8+](https://img.shields.io/badge/Python-3.8%2B-3776AB?style=for-the-badge&logo=python&logoColor=white)](threads-api/scripts/threads_client.py)

[![Version](https://img.shields.io/github/v/tag/Scorpio-meow/Threads-skill?style=flat-square&label=version&color=0a7cff)](CHANGELOG.md)
[![Docs synced](https://img.shields.io/badge/docs%20synced-2026--12--11-0a7cff?style=flat-square)](https://developers.facebook.com/documentation/threads/changelog)
[![Benchmark](https://img.shields.io/badge/benchmark-11%20rounds-2ea44f?style=flat-square)](evals/BENCHMARK_ja.md)
[![License](https://img.shields.io/github/license/Scorpio-meow/Threads-skill?style=flat-square)](LICENSE)
[![Last commit](https://img.shields.io/github/last-commit/Scorpio-meow/Threads-skill?style=flat-square&logo=github)](https://github.com/Scorpio-meow/Threads-skill/commits/main)

[繁體中文](README.md) | [English](README_en.md) | **日本語** | [한국어](README_ko.md)

[紹介サイト](https://scorpio-meow.github.io/Threads-skill/) · [インストールガイド](INSTALL_ja.md) · [テスト結果](evals/BENCHMARK_ja.md) · [変更履歴（繁体字中国語）](CHANGELOG.md)

</div>

> Meta 公式のプロジェクトではありません。

スキルは [Agent Skills](https://agentskills.io) オープン形式（フォルダ 1 つと `SKILL.md` 1 ファイル）を採用しているので、Claude Code、Claude アプリ、ChatGPT、OpenAI Codex、GitHub Copilot、Cursor、Gemini CLI、Devin Desktop（旧 Windsurf）、OpenCode など 10 種類以上のツールにインストールできます。内容は Meta の公式ドキュメント（2026-12-25 に同期）と embed.js の実測をもとにまとめたものです。スキル本体は英語で書かれていますが、AI アシスタントはあなたの言語で返答します。以下では Claude を例にします。

https://github.com/user-attachments/assets/155e8ce8-7eba-47c2-a654-95406041771c

## クイックスタート

[`skills`](https://github.com/vercel-labs/skills) を使えば 1 行でインストールできます。PC にある AI ツールを検出し、対応するフォルダに配置します。

```bash
bunx skills add Scorpio-meow/Threads-skill --skill threads-api -g
```

- `-g` を付けるとユーザーディレクトリにインストールされ、すべてのプロジェクトで使えます。外すと現在のプロジェクトにだけインストールされます。
- 特定のツールにだけインストールしたい場合は `-a` を付けます（例：`-a claude-code -a codex`）。各ツールの値は[インストールガイド](INSTALL_ja.md#各ツールのスキルフォルダ)を参照してください。
- [Bun](https://bun.sh) がなければ、`bunx` を `npx` に置き換えてください。

インストール後、Threads API に関する質問をすると、スキルが自動で有効になります。

> keyword_search で自分の投稿しかヒットしないんだけど、どこが間違ってる？

ほかのツール、手動インストール、Claude アプリ、ChatGPT、Agensi、更新・削除については[インストールガイド](INSTALL_ja.md)を参照してください。

## 機能

### 開発モード

- 「TypeScript で、Threads の投稿データを毎日取得するスケジュール処理を書いて。トークンは自動で延長されるようにしたい。」
- 「投稿についた広告キーワードを含むリプライを、10 分ごとに非表示にする Python スクリプトを書いて。」

Claude はプロジェクトの言語や書き方（Node.js/TypeScript、Python、C#、Go など。プロジェクトがない場合は Python）に合わせ、ドキュメントのルールをコードに落とし込みます。

- トークンと App secret は環境変数やシークレット管理サービスから読み込み、ハードコードせず、ログにも出しません。
- 投稿は一連の手順をすべて踏みます：container を作成 → 処理の完了を待つ（失敗・期限切れ・タイムアウトにも対応）→ 公開 → 投稿の URL を取得。
- 送信前にローカルで文字数、リンク数、機能の競合をチェックし、API のクォータを無駄にしません。
- ページングには cursor を使います。4xx エラーはむやみにリトライせず、レート制限にかかったら時間をおいて再試行します。

### 代行操作モード

- 「Threads に投稿して：『週末限定！新しいコーヒー豆が 10% オフ』。浅煎りと深煎りどっちが好きか聞くアンケートも付けて。」
- 「最近の投稿 5 件の閲覧数といいね数をそれぞれ教えて。」
- 「最新の投稿についたリプライのうち、『LINE 追加』に触れているものを非表示にして。」

Claude は次の順に進めます。

1. **トークンを探す**：まず環境変数 `THREADS_ACCESS_TOKEN` を確認し、次にプロジェクトフォルダの `.env` を確認します。どちらにもなければ設定をお願いします（[設定](#設定)を参照）。
2. **アカウントを確認する**：`GET /me` を呼び出し、操作するアカウントを伝えます。
3. **内容をチェックする**：文字数、リンク数、機能の競合（たとえばゴースト投稿にはアンケートを付けられない）を確認し、目的を果たせなくなりそうな点も指摘します。たとえば火曜日に 24 時間のゴースト投稿をしても、宣伝したい週末までは残りません。
4. **確認を待つ**：投稿、リプライ、リポスト、投稿の削除、リプライの非表示を行う前に、アカウント、本文全体、メディアの URL、各パラメータを一覧で示し、明確な同意を待ちます。データを取得するだけなら確認は不要です。
5. **実行して報告する**：組み込みの Python クライアントで実行し、投稿 ID と URL を報告します。失敗した場合は原因と対処法を説明し、むやみにリトライはしません。

代行操作には Python 3.8 以上が必要で、AI ツールがターミナルのコマンドを実行できることも必要です。Claude アプリはデフォルトでは Threads API に接続できないため、その場合は Claude がコマンドとパラメータを用意し、あなた自身の PC で実行してもらう形になります。

### 投稿の埋め込み

- 「innerHTML で Threads の埋め込みコードを入れているのに、『Threads で見る』のリンク枠しか表示されない。どう直せばいい？」
- 「厳選した投稿 60 件を並べるページを作って、削除された投稿がないか毎週自動でチェックしたい。」

Claude は次のように対応します。

- 埋め込みコードは oEmbed で取得するか（2026 年 3 月からトークン不要。投稿もプロフィールも埋め込め、ライト、ダーク、自動を選べます）、検証済みの URL から埋め込み用のマークアップを組み立てます。保存しておいた HTML を innerHTML で挿入することはしません。`threads.com/share/` の共有リンクは、先に oEmbed で投稿の URL に直します。照合や重複排除には投稿のショートコードを使います。
- embed.js はページで 1 回だけ読み込み、投稿を追加したら `window.instgrm.Embeds.process()` を呼びます。CSP で `https://www.threads.com` を許可する必要があることも伝えます。
- embed.js を読み込めない場所（厳しい CSP、Chrome 拡張機能のページ）では iframe で `/embed/` を直接埋め込み、埋め込みページが数値だけで報告する高さに合わせてサイズを調整します。ダークテーマには `?theme=dark` を付けます。
- 大量に埋め込むときは、画面の近くにある投稿だけを順番に読み込み、レート制限を避けるとともに、画面外の埋め込みが高さ 0 を報告して消えてしまうのを防ぎます。失敗した投稿は元の投稿へのリンク付きの代替カードに差し替え、失敗が続いたらしばらく一時停止します。
- 投稿がまだ存在するかは oEmbed で定期的にチェックし、`code 24`（Media Not Found）が返ったときだけ削除します。削除された投稿はページ上で「スレッドを表示できません」と表示され、読み込みに成功したように見えるため、oEmbed でしか見つけられません。ログインしたユーザーにだけ公開されている投稿は逆で、oEmbed は通常どおり応答しますが、ログインしていない訪問者には表示されません。

### 導入すると何が変わるか

Claude はもともと Threads API の基本的な使い方を知っていますが、ルールの多くはドキュメントの細部に埋もれています。テストでは、スキルなしの Claude が次のようなミスをしましたが、スキルを導入した状態ではどれも起きませんでした。

- ゴースト投稿にアンケートを付けられるか自信がなく、「送ってみる」ことまで勧めました。ドキュメントには、ゴースト投稿で使える追加機能はテキストのネタバレ防止だけだと明記されています。
- `profile_lookup` で調べられるのはフォロワー 1,000 人以上のアカウントだけだと説明しました。この条件は 2025 年 11 月に 100 人まで引き下げられています。
- まずネストされたリプライに非表示を実行し、失敗してから上位のリプライを処理しました。API で非表示にできるのは最上位のリプライだけで、その下のスレッドもまとめて非表示になります。
- ページングで `paging.next` しか見ていませんでした。ドキュメントには投稿一覧のレスポンスにこのフィールドは含まれないと明記されており、これでは最初のページしか取得できません。
- embed.js は読み込み時に一度しか走査しないと思い込み、投稿を 1 件ずつ別の iframe に入れていました。投稿を追加したあとに `window.instgrm.Embeds.process()` を呼べば走査し直します。
- `/embed/` の高さは `MEASURE` メッセージで送られると説明し、書いたリスナーは報告を 1 件も受け取れませんでした。埋め込みページが送るのは数値だけです。
- Threads API では Instagram ストーリーズに同時シェアできないと説明しました。`crossreshare_to_ig=true` を送れば済み、ダークモードにするには `crossreshare_to_ig_dark_mode=true` も付けます。
- トレンドトピック API があることを知らず、トレンド名でキーワード検索して投稿を探しました。Trending Topics API は App トークンで呼び出し、台湾にも対応しています。

スキルは、公式サンプルのうちそのまま真似してはいけない箇所（たとえば JSON パラメータをエンコードせずに送っている箇所）も指摘します。ドキュメントがあいまいな箇所や矛盾している箇所では、勝手に推測せず、そのとおりに説明します。

## 設定

| 環境変数 | 用途 | デフォルト値 |
|---|---|---|
| `THREADS_ACCESS_TOKEN` | 代行操作とリファレンスクライアントが使う Threads のユーザートークン。プロジェクトフォルダの `.env` に書くこともできます | なし（代行操作では必須） |
| `THREADS_APP_ID`、`THREADS_APP_SECRET` | 開発モードで生成する OAuth・トークン交換のコードが読み込む Threads の App ID とシークレット（Facebook 側のものではありません） | なし |
| `THREADS_API_BASE` | リファレンスクライアントが呼び出す API のベース URL | `https://graph.threads.net/v1.0` |

トークンの設定方法（いずれか 1 つ）：

- macOS／Linux：AI ツールを起動する前に `export THREADS_ACCESS_TOKEN="<あなたのトークン>"` を実行します
- Windows PowerShell：AI ツールを起動する前に `$env:THREADS_ACCESS_TOKEN="<あなたのトークン>"` を実行します
- プロジェクトフォルダの `.env` に `THREADS_ACCESS_TOKEN=<あなたのトークン>` と 1 行書き、`.env` を `.gitignore` に追加します

スキルは Claude に対し、トークンは環境変数経由でのみ実行するコマンドに渡し、会話、コード、commit には書き込まないよう求めています。

### トークンと権限の取得

まだトークンがない場合は、Claude に「Threads API のアクセストークンはどうやって取得するの？」と聞いてください。Meta App の作成（ユースケースは「Access the Threads API」を選択）、アカウントを Threads テスターとして追加、OAuth フロー、有効期間が約 60 日の長期トークンへの交換まで案内してくれます。テスト段階なら Graph API Explorer で生成することもできます。

| 操作 | 権限 |
|---|---|
| すべての呼び出し | `threads_basic` |
| 投稿 | `threads_content_publish` |
| リプライ、リプライの非表示、リプライの承認 | `threads_manage_replies`（リプライを投稿するには `threads_content_publish` も必要） |
| リプライの取得 | `threads_read_replies` |
| インサイトの取得 | `threads_manage_insights` |
| 投稿の削除 | `threads_delete` |
| キーワード・トピックタグ検索 | `threads_keyword_search` |
| メンション | `threads_manage_mentions` |
| 場所の検索とタグ付け | `threads_location_tagging` |
| 公開アカウントの検索 | `threads_profile_discovery` |
| Instagram ストーリーズへの同時シェア | `threads_share_to_instagram` |
| トレンドトピック（Trending Topics） | 権限ではない：App に「Threads Trending Topics」機能を申請し、App トークンで呼び出す |

App Review を通過するまでは、権限は App のテスターのアカウントにしか使えず（自分のアカウントもテスターとして追加する必要があります）、一部の機能は結果も制限されます。たとえばキーワード検索では自分の投稿しか見つかりません。

## スキルの内容

スキル本体は [`threads-api/SKILL.md`](threads-api/SKILL.md) で、全 14 節あります。

| 節 | 内容 |
|---|---|
| 1 | 基本概念：API のベース URL、2 段階の投稿、container ID と media ID の違い、書き込み用と読み取り用で列挙値が異なること |
| 2–3 | 開発モード・代行操作モードのワークフロー |
| 4 | 投稿：投稿の種類ごとの手順と連投、パラメータ、機能の互換性、文字数とメディアの仕様、container のステータス |
| 5 | 取得と検索：プロフィール、投稿、メンション、公開アカウント、キーワード・トピックタグ、場所、トレンドトピック、ページング |
| 6 | リプライの管理：取得、非表示、リプライの承認 |
| 7 | インサイト（Insights）：投稿単位とアカウント単位の指標、自分の最近の投稿の中央値との比較 |
| 8 | 権限、自分のアカウントのトークンを取得する手順、App Review、OAuth、トークンの延長 |
| 9 | クォータとレート制限 |
| 10 | Webhook：検証、署名、実際に届くデータの形式、重複の除去 |
| 11 | 投稿とプロフィールの埋め込み（詳細は [`references/embedding.md`](threads-api/references/embedding.md) にあり、必要なときだけ読み込みます）：oEmbed、embed.js、埋め込みページの高さの報告、`/embed/` の直接埋め込み、大量に埋め込むときのペース調整と失敗時の処理、Web Intents |
| 12 | トラブルシューティング：よくあるエラーの原因と対処法 |
| 13 | 公式サンプルのうちそのまま真似してはいけない箇所 |
| 14 | リファレンスクライアントの使い方と spec の例 |

*(practice)* と付いているのはエンジニアリング上の推奨事項、*(observed)* と付いているのは実測結果で、それ以外はすべて公式ドキュメントに基づいています。

## リファレンスクライアント

[`threads-api/scripts/threads_client.py`](threads-api/scripts/threads_client.py) は Python の標準ライブラリ（3.8 以上）だけで動くため、パッケージのインストールは不要です。代行操作では Claude がこれを直接実行し、開発モードではそのロジックを参考にして、プロジェクトの言語で書き直します。自分で使う場合、トークンは `THREADS_ACCESS_TOKEN` か、カレントフォルダの `.env` から読み込みます。以下はリポジトリのルートで実行する例です（Windows では `python3` を `python` に置き換えます）。

```bash
python3 threads-api/scripts/threads_client.py get me fields=id,username   # アカウントを確認
python3 threads-api/scripts/threads_client.py report limit=30             # 最近の投稿の成績を中央値と並べて表示
python3 threads-api/scripts/threads_client.py check spec.json             # ローカルで内容をチェックするだけで、API は呼び出さない
python3 threads-api/scripts/threads_client.py publish spec.json           # チェック → container を作成 → 処理完了を待つ → 公開 → URL を表示。中断しても同じ行を再実行すれば続きから
python3 threads-api/scripts/threads_client.py delete <media-id>           # 投稿を削除（元に戻せない）
python3 threads-api/scripts/threads_client.py refresh                     # .env の長期トークンを、表示せずに更新
```

`spec.json` には container のパラメータを書きます。たとえばアンケート付きの投稿なら次のとおりです。

```json
{"media_type": "TEXT", "text": "浅煎りと深煎り、どっち？", "poll_attachment": {"option_a": "浅煎り", "option_b": "深煎り"}}
```

ファイル全体を spec のリストにすると、それぞれが直前の投稿に返信する連投になります。`publish` は container ID を `spec.json.containers.json` に記録するので、同じ spec を再実行しても続きから進むだけで、二重に投稿されることはありません。同じ内容をあえてもう一度投稿するときは、先にこのファイルを削除します。

## テスト結果

同じモデルで「スキルあり」と「スキルなし」を比較しました。各問題を両方の設定で 1 回ずつ実行し、回答に関わっていない採点者がチェック項目に沿って 1 項目ずつ判定しています（問題 1–13 は [`evals/evals.json`](evals/evals.json)、問題 14–16 は [`evals/`](evals/) の下のそれぞれのフォルダ）。計 11 ラウンド・16 問で、ラウンドの合間に採点者の指摘をもとにスキルを修正しました。

| 項目 | スキルあり | スキルなし |
|---|---|---|
| ラウンドごとの平均合格率 | 全ラウンドで 100% | 25%–87% |
| ラウンド 7：Web なしで全 10 問を再実行 | 77 項目すべて合格 | 平均 77% |
| ラウンド 8・9：公式ドキュメントに書かれていない埋め込みの挙動 | すべて合格 | 4 割ほど |
| ラウンド 11：1.8 で同期した新しい内容とトレンドトピック API | 20 項目すべて合格 | 平均 26% |

スキルなしでの失点はほぼすべて、コードが書けないからではなく、ドキュメントのルールを知らないことが原因で、「導入すると何が変わるか」の例はすべてこのテストから取っています。各問題・各設定とも 1 回しか実行していないため、数字は傾向を見る程度にとどめてください。各ラウンドの問題、問題ごとの点数、所要時間、失点の原因は [benchmark の概要](evals/BENCHMARK_ja.md)を、項目ごとの判定と採点者の根拠は [`evals/benchmark.json`](evals/benchmark.json) を参照してください。

## 既知の制限

- 組み込みクライアントはモックの API でしかテストしておらず、実際のアカウントでの投稿はまだ試していません。
- テストは Claude でしか実行しておらず、ほかのツールでは検証していません。
- 公式ドキュメントには、互いに矛盾していたりあいまいだったりする箇所がいくつかあります。たとえば、oEmbed にトークンが必要かどうか、ゴースト投稿に非対応の機能を付けたときに API がエラーを返すのか無視するのか、webhook に App Review が必要かどうか、などです。
- embed.js の読み込みの挙動と埋め込みページの高さの報告は公式ドキュメントに書かれておらず、2026 年 10–11 月に embed.js のコードを読んだ結果、実測、2 つの実際のプロジェクトでの経験に基づいています。Meta がいつ変更してもおかしくありません。
- バージョン 1.6・1.7 の変更の一部（`is_made_with_ai`、プロフィールの埋め込み、`theme`、高さ 0 の原因と再試行の方法、画像の縮小ルール）は、まだ評価を再実行していません。ラウンド 11 は 1.8 の変更の大部分と Trending Topics API を扱っていますが、`Authorization` ヘッダーと場所の検索の変更に対応する問題はありません。これらの新しい内容はいずれもまだ実際には呼び出していません。1.9 の共有リンクのルールは oEmbed と embed.js で実際に試しましたが、対応する評価の問題はまだありません。
- 1.10 の変更は 4 問で 1.9 と比較しました（各バージョン 1 回ずつ）。1.10 は 34 項目すべて、1.9 は 32 項目に合格しています。最も差が出たのは Webhook で、実際の通知と同じ配列形式で試すと、1.9 で書いたエンドポイントは毎回 500 を返し、1.10 で書いたものはすべて正しく保存しました。第 11～13 問も 1.10 で実行し、埋め込みの説明を移したことによる後退がないことを確認しました。スキルなしの実行はしていないため、上の表には含めていません。`refresh`、`exchange`、予約投稿、トークンを取得する手順に対応する問題はありません。
- 公式ドキュメントは 2026-12-25 に同期しており、changelog の最新の項目は引き続き 2026-08-18 のものです。Meta は changelog に記載せずにドキュメントを変更することもあるため、それ以降の変更は[公式 changelog](https://developers.facebook.com/documentation/threads/changelog) と各ページのドキュメントを参照してください。
- Meta は公式の Threads MCP server を準備しています。2026-12-25 の時点で [MCP ドキュメントの索引](https://developers.facebook.com/documentation/mcp/llms.txt)にある 8 ページはまだタイトルだけなので、スキルはこれがあることを伝えるだけです。
- 公式ドキュメントによると、2027-03-22 以降に Threads API を使えるのは、公開かつ 18 歳以上のアカウントだけです。それ以上の詳細は書かれていません。
- Webhook の `values` が実際には配列で届くことと、署名に Threads App の secret を使うことは、2 つの公開プロジェクトが受け取った実際の通知に基づいており、公式の例とは異なります。`mentions` と `delete` の実例はまだ確認できていません。
- Threads 広告（Marketing API の範囲）は対象外です。

## コントリビューション

ルールの誤りの報告、間違えやすいポイントの追加、サイトの改善を歓迎します。手順は[コントリビューションガイド](.github/CONTRIBUTING_ja.md)を参照し、[行動規範](.github/i18n/CODE_OF_CONDUCT_ja.md)を守ってください。セキュリティの脆弱性は公開の issue ではなく、[セキュリティポリシー](.github/SECURITY_ja.md)に沿って非公開で報告してください。サイトのアクセシビリティについては[アクセシビリティ方針](.github/ACCESSIBILITY_ja.md)を参照してください。

## ライセンス

[MIT](LICENSE)
