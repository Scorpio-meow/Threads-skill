<div align="center">

# Threads API Skill

AI アシスタントが Meta Threads API を使いこなせるようにします：連携コードの作成、アカウントの代行操作、投稿のサイトへの埋め込み。

[![Agent Skills](https://img.shields.io/badge/Agent%20Skills-000000?style=for-the-badge)](https://agentskills.io)
[![Threads API](https://img.shields.io/badge/Threads%20API-000000?style=for-the-badge&logo=threads&logoColor=white)](https://developers.facebook.com/documentation/threads/)
[![Python 3.8+](https://img.shields.io/badge/Python-3.8%2B-3776AB?style=for-the-badge&logo=python&logoColor=white)](threads-api/scripts/threads_client.py)

[![Version](https://img.shields.io/github/v/tag/Scorpio-meow/Threads-skill?style=flat-square&label=version&color=0a7cff)](CHANGELOG.md)
[![Docs synced](https://img.shields.io/badge/docs%20synced-2026--12--25-0a7cff?style=flat-square)](https://developers.facebook.com/documentation/threads/changelog)
[![Benchmark](https://img.shields.io/badge/benchmark-11%20rounds-2ea44f?style=flat-square)](evals/BENCHMARK_ja.md)
[![License](https://img.shields.io/github/license/Scorpio-meow/Threads-skill?style=flat-square)](LICENSE)
[![Last commit](https://img.shields.io/github/last-commit/Scorpio-meow/Threads-skill?style=flat-square&logo=github)](https://github.com/Scorpio-meow/Threads-skill/commits/main)

[繁體中文](README.md) | [English](README_en.md) | **日本語** | [한국어](README_ko.md)

[紹介サイト](https://scorpio-meow.github.io/Threads-skill/) · [インストールガイド](INSTALL_ja.md) · [テスト結果](evals/BENCHMARK_ja.md) · [変更履歴（繁体字中国語）](CHANGELOG.md)

</div>

> Meta 公式のプロジェクトではありません。

[Agent Skills](https://agentskills.io) オープン形式を採用しているので、Claude Code、Claude アプリ、ChatGPT、OpenAI Codex、GitHub Copilot、Cursor、Gemini CLI など 10 種類以上のツールにインストールできます。内容は Meta の公式ドキュメントと embed.js の実測をもとに英語でまとめたもので、AI アシスタントはあなたの言語で返答します。以下では Claude を例にします。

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

手動インストール、Claude アプリ、ChatGPT、Agensi、更新・削除については[インストールガイド](INSTALL_ja.md)を参照してください。

## 機能

### 開発モード

- 「TypeScript で、Threads の投稿データを毎日取得するスケジュール処理を書いて。トークンは自動で延長されるようにしたい。」
- 「投稿についた広告キーワードを含むリプライを、10 分ごとに非表示にする Python スクリプトを書いて。」

Claude はプロジェクトの言語や書き方に合わせ（プロジェクトがない場合は Python）、ドキュメントのルールをコードに落とし込みます。

- トークンと App secret は環境変数やシークレット管理サービスから読み込み、ハードコードせず、ログにも出しません。
- 投稿は一連の手順をすべて踏みます：container を作成 → 処理の完了を待つ（失敗・期限切れ・タイムアウトを含む）→ 公開 → 投稿の URL を取得。
- 送信前にローカルで文字数、リンク数、機能の競合をチェックし、API のクォータを無駄にしません。
- ページングには cursor を使います。4xx エラーはむやみにリトライせず、レート制限にかかったら時間をおいて再試行します。

### 代行操作モード

- 「Threads に投稿して：『週末限定！新しいコーヒー豆が 10% オフ』。浅煎りと深煎りどっちが好きか聞くアンケートも付けて。」
- 「最近の投稿 5 件の閲覧数といいね数をそれぞれ教えて。」
- 「最新の投稿についたリプライのうち、『LINE 追加』に触れているものを非表示にして。」

Claude は次の順に進めます。

1. **トークンを探す**：まず環境変数 `THREADS_ACCESS_TOKEN` を確認し、次にプロジェクトフォルダの `.env` を確認します。どちらにもなければ設定をお願いします（[設定](#設定)を参照）。
2. **アカウントを確認する**：`GET /me` を呼び出し、操作するアカウントを伝えます。
3. **内容をチェックする**：文字数、リンク数、機能の競合（たとえばゴースト投稿にはアンケートを付けられない）を確認し、目的を果たせない点も指摘します。たとえば火曜日に投稿した 24 時間のゴースト投稿は、週末まで残りません。
4. **確認を待つ**：投稿、リプライ、リポスト、投稿の削除、リプライの非表示の前に、アカウント、本文全体、メディアの URL、すべてのパラメータを示します。データを取得するだけなら確認は不要です。
5. **実行して報告する**：成功したら投稿 ID と URL を伝え、失敗したら原因と直し方を説明します。

代行操作には Python 3.8 以上が必要で、AI ツールがターミナルのコマンドを実行できることも必要です。Claude アプリはデフォルトでは Threads API に接続できないため、Claude がコマンドを用意し、あなた自身の PC で実行してもらいます。

### 投稿の埋め込み

- 「innerHTML で Threads の埋め込みコードを入れているのに、『Threads で見る』のリンク枠しか表示されない。どう直せばいい？」
- 「厳選した投稿 60 件を並べるページを作って、削除された投稿がないか毎週自動でチェックしたい。」

Claude は次のように対応します。

- **埋め込みコードを取得する**：oEmbed（トークン不要。投稿もプロフィールも埋め込め、ライト、ダーク、自動を選べます）か、検証済みの URL から埋め込み用のマークアップを組み立てます。`threads.com/share/` の共有リンクは、先に oEmbed で投稿の URL に直します。
- **読み込む**：embed.js はページで 1 回だけ読み込み、投稿を追加したら `window.instgrm.Embeds.process()` を呼びます。CSP で `https://www.threads.com` を許可する必要があることも伝えます。
- **embed.js を読み込めないとき**（厳しい CSP、Chrome 拡張機能のページ）：iframe で `/embed/` を直接埋め込み、埋め込みページが報告する高さに合わせてサイズを調整します。
- **大量に埋め込む**：画面の近くにある投稿だけを順番に読み込み、レート制限を避けます。失敗した投稿は元の投稿へのリンク付きの代替カードに差し替えます。
- **投稿が残っているか確認する**：oEmbed で定期的にチェックし、`code 24`（Media Not Found）が返ったときだけ削除します。削除された投稿はページ上で読み込みに成功したように見えるため、この方法でしか見つけられません。

### 導入すると何が変わるか

多くのルールはドキュメントの細部に埋もれています。テストでは、スキルなしの Claude が次のようなミスをしましたが、スキルを導入するとどれも起きませんでした。

| スキルなし | 実際のルール |
|---|---|
| ゴースト投稿にアンケートを付けられるか自信がなく、「送ってみる」ことを勧めた | ゴースト投稿で使えるのはテキストのネタバレ防止だけ |
| `profile_lookup` で調べられるのはフォロワー 1,000 人以上のアカウントだけだと説明した | 2025 年 11 月に条件が 100 人まで引き下げられた |
| ネストされたリプライを非表示にしようとし、失敗してから上位のリプライを処理した | 非表示にできるのは最上位のリプライだけで、下のスレッドもまとめて非表示になる |
| ページングで `paging.next` しか見ていない | 投稿一覧のレスポンスにこのフィールドはなく、最初のページしか取得できない |
| embed.js は一度しか走査しないと思い込み、投稿を 1 件ずつ別の iframe に入れた | 投稿を追加したあと `window.instgrm.Embeds.process()` を呼べば走査し直す |
| `/embed/` の高さを `MEASURE` メッセージで待ち、1 件も受け取れなかった | 埋め込みページが送るのは数値だけ |
| Threads API では Instagram ストーリーズに同時シェアできないと説明した | `crossreshare_to_ig=true` を送ればよく、ダークモードには `crossreshare_to_ig_dark_mode=true` も付ける |
| トレンドトピック API を知らず、キーワード検索で代用した | Trending Topics API は App トークンで呼び出し、台湾にも対応 |

スキルは、公式サンプルのうちそのまま真似してはいけない箇所も指摘します。ドキュメントがあいまいな箇所や矛盾している箇所は、勝手に推測せず、そのとおりに説明します。

## 設定

| 環境変数 | 用途 | デフォルト値 |
|---|---|---|
| `THREADS_ACCESS_TOKEN` | 代行操作とリファレンスクライアントが使う Threads のユーザートークン | なし（代行操作では必須） |
| `THREADS_APP_ID`、`THREADS_APP_SECRET` | 開発モードで生成する OAuth・トークン交換のコードが読み込む Threads の App ID とシークレット（Facebook 側のものではありません） | なし |
| `THREADS_API_BASE` | リファレンスクライアントが呼び出す API のベース URL | `https://graph.threads.net/v1.0` |

トークンの設定方法（いずれか 1 つ）：

- macOS／Linux：AI ツールを起動する前に `export THREADS_ACCESS_TOKEN="<あなたのトークン>"` を実行します
- Windows PowerShell：AI ツールを起動する前に `$env:THREADS_ACCESS_TOKEN="<あなたのトークン>"` を実行します
- プロジェクトフォルダの `.env` に `THREADS_ACCESS_TOKEN=<あなたのトークン>` と 1 行書き、`.env` を `.gitignore` に追加します

スキルは Claude に対し、トークンは環境変数経由でのみ実行するコマンドに渡し、会話、コード、commit には書き込まないよう求めています。

### トークンと権限の取得

Claude に「Threads API のアクセストークンはどうやって取得するの？」と聞くと、Meta App の作成（ユースケースは「Access the Threads API」を選択）、アカウントの Threads テスターへの追加、OAuth フロー、有効期間が約 60 日の長期トークンへの交換まで案内してくれます。テスト段階なら Graph API Explorer でも生成できます。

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

App Review を通過するまでは、権限は App のテスターのアカウントにしか使えず（自分のアカウントも追加が必要）、一部の機能は結果も制限されます。たとえばキーワード検索では自分の投稿しか見つかりません。

## スキルの内容

スキル本体は [`threads-api/SKILL.md`](threads-api/SKILL.md) で、全 14 節あります。

| 節 | 内容 |
|---|---|
| 1 | 基本概念：API のベース URL、2 段階の投稿、container ID と media ID の違い |
| 2–3 | 開発モード・代行操作モードのワークフロー |
| 4 | 投稿：投稿の種類ごとと連投の手順、パラメータ、機能の互換性、文字数とメディアの仕様 |
| 5 | 取得と検索：プロフィール、投稿、メンション、キーワード、場所、トレンドトピック、ページング |
| 6 | リプライの管理 |
| 7 | インサイト（Insights）と、自分の最近の投稿の中央値との比較 |
| 8 | 権限、トークンの取得、App Review、OAuth、トークンの延長 |
| 9 | クォータとレート制限 |
| 10 | Webhook：検証、署名、実際に届くデータの形式、重複の除去 |
| 11 | 投稿とプロフィールの埋め込み（詳細は [`references/embedding.md`](threads-api/references/embedding.md) にあり、必要なときだけ読み込み）、Web Intents |
| 12 | トラブルシューティング：よくあるエラーの原因と対処法 |
| 13 | 公式サンプルのうちそのまま真似してはいけない箇所 |
| 14 | リファレンスクライアントの使い方と spec の例 |

*(practice)* と付いているのはエンジニアリング上の推奨事項、*(observed)* と付いているのは実測結果で、それ以外はすべて公式ドキュメントに基づいています。

## リファレンスクライアント

[`threads_client.py`](threads-api/scripts/threads_client.py) は Python の標準ライブラリだけで動くため、パッケージのインストールは不要です。代行操作では Claude がこれを直接実行し、開発モードではそのロジックをプロジェクトの言語で書き直します。

自分で使う場合は、リポジトリのルートで `python3 threads-api/scripts/threads_client.py <コマンド>` を実行します（Windows では `python`）。

| コマンド | 動作 |
|---|---|
| `get me fields=id,username` | アカウントを確認 |
| `report limit=30` | 最近の投稿の成績と中央値を表示 |
| `check spec.json` | ローカルで内容をチェックするだけで、API は呼び出さない |
| `publish spec.json` | チェックし、container を作成して処理完了を待ち、公開して URL を表示 |
| `delete <media-id>` | 投稿を削除（元に戻せない） |
| `refresh` | `.env` の長期トークンを、表示せずに更新 |

`spec.json` には container のパラメータを書きます。たとえばアンケート付きの投稿なら次のとおりです。

```json
{"media_type": "TEXT", "text": "浅煎りと深煎り、どっち？", "poll_attachment": {"option_a": "浅煎り", "option_b": "深煎り"}}
```

spec のリストを書くと連投になります。`publish` は container ID を `spec.json.containers.json` に記録するので、中断後に同じ行を再実行すれば続きから進み、二重に投稿されません。同じ内容をもう一度投稿するときは、先にこのファイルを削除します。

## テスト結果

同じモデルで「スキルあり」と「スキルなし」を比較しました。各問題を両方の設定で 1 回ずつ実行し、回答に関わっていない採点者が 1 項目ずつ判定しています。計 11 ラウンド・16 問で、ラウンドの合間に採点者の指摘をもとにスキルを修正しました。

| 項目 | スキルあり | スキルなし |
|---|---|---|
| ラウンドごとの平均合格率 | 全ラウンドで 100% | 25%–87% |
| ラウンド 7：Web なしで全 10 問を再実行 | 77 項目すべて合格 | 平均 77% |
| ラウンド 8・9：公式ドキュメントに書かれていない埋め込みの挙動 | すべて合格 | 4 割ほど |
| ラウンド 11：1.8 で同期した新しい内容とトレンドトピック API | 20 項目すべて合格 | 平均 26% |

スキルなしでの失点はほぼすべて、コードが書けないからではなく、ドキュメントのルールを知らないことが原因です。各問題・各設定とも 1 回しか実行していないため、数字は傾向を見る程度にとどめてください。問題ごとの点数と失点の原因は [benchmark の概要](evals/BENCHMARK_ja.md)、問題と項目ごとの判定は [`evals/`](evals/) を参照してください。

## 既知の制限

- 組み込みクライアントはモックの API でしかテストしておらず、実際のアカウントでの投稿はまだ試していません。評価は Claude でしか実行していません。
- 公式ドキュメントには、矛盾していたりあいまいだったりする箇所がいくつかあります。たとえば、oEmbed にトークンが必要かどうか、ゴースト投稿に非対応の機能を付けるとエラーになるのか無視されるのか、webhook に App Review が必要かどうか、などです。
- embed.js の読み込みの挙動と高さの報告は公式ドキュメントに書かれておらず、2026 年 10–11 月の実測と 2 つの実際のプロジェクトに基づいています。Meta がいつ変更してもおかしくありません。
- Webhook の `values` が配列であることと、署名に Threads App の secret を使うことは、2 つの公開プロジェクトが受け取った実際の通知に基づいており、公式の例とは異なります。`mentions` と `delete` の実例はまだ確認できていません。
- まだ評価していない内容：
  - 1.6・1.7：`is_made_with_ai`、プロフィールの埋め込み、`theme`、高さ 0 の原因と再試行、画像の縮小ルール。
  - 1.8：`Authorization` header、場所の検索。
  - 1.9：共有リンク。oEmbed と embed.js で実際に試しただけです。
  - 1.10：`refresh`、`exchange`、予約投稿、トークンを取得する手順。
- Trending Topics API と 1.8 の新しい内容（Instagram ストーリーズのシェアのルールなど）はドキュメントだけに基づいており、まだ実際には呼び出していません。
- 1.10 は 4 問で 1.9 と比較しただけです（各問題・各バージョン 1 回ずつ）。1.10 は 34 項目すべて、1.9 は 32 項目に合格しました。スキルなしの実行はしていないため、上の表には含めていません。
- Meta は changelog に記載せずにドキュメントを変更することがあります（最新の項目は引き続き 2026-08-18）。2026-12-25 より後の変更は[公式ドキュメント](https://developers.facebook.com/documentation/threads/changelog)を基準にしてください。
- 公式ドキュメントによると、2027-03-22 以降に Threads API を使えるのは、公開かつ 18 歳以上のアカウントだけです。それ以上の詳細は書かれていません。
- Meta は公式の Threads MCP server を準備しています。2026-12-25 の時点で[ドキュメントの索引](https://developers.facebook.com/documentation/mcp/llms.txt)にある 8 ページは、まだタイトルだけです。
- Threads 広告（Marketing API の範囲）は対象外です。

## コントリビューション

ルールの誤りの報告、間違えやすいポイントの追加、サイトの改善を歓迎します。手順は[コントリビューションガイド](.github/CONTRIBUTING_ja.md)を参照し、[行動規範](.github/i18n/CODE_OF_CONDUCT_ja.md)を守ってください。セキュリティの脆弱性は[セキュリティポリシー](.github/SECURITY_ja.md)に沿って非公開で報告してください。サイトのアクセシビリティについては[アクセシビリティ方針](.github/ACCESSIBILITY_ja.md)を参照してください。

## ライセンス

[MIT](LICENSE)
