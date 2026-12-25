# コントリビューションガイド

[繁體中文](/.github/CONTRIBUTING.md) | [English](/.github/CONTRIBUTING_en.md) | **日本語** | [한국어](/.github/CONTRIBUTING_ko.md)

ご協力ありがとうございます！このプロジェクトは、AI アシスタント向けのスキル（`threads-api/SKILL.md`）、評価データ、紹介サイトの 3 つでできています。参加する前に[行動規範](/.github/i18n/CODE_OF_CONDUCT_ja.md)をお読みください。

## 協力できること

| やりたいこと | 方法 |
|---|---|
| スキルの内容が Meta の公式ドキュメントや API の実際の動作と違う、またはルールが抜けている | issue を作成し、「ルールの誤り・古い情報・抜け」を選ぶ |
| インストールに失敗した、スキルが有効にならない、スキルを入れても AI アシスタントが間違える | issue を作成し、「スキル使用時の問題」を選ぶ。こうした報告は新しい評価問題になることがよくあります |
| 紹介サイトの誤字、翻訳、レイアウト、アクセシビリティの問題 | issue を作成し、「サイトの問題」を選ぶ |
| 使い方の質問、新機能のアイデア | [Discussions](https://github.com/Scorpio-meow/Threads-skill/discussions) |
| セキュリティの脆弱性 | 公開せず、[セキュリティポリシー](/.github/SECURITY_ja.md)に沿って非公開で報告する |

issue や PR は繁体字中国語、英語、日本語、韓国語のどれで書いてもかまいません。どこに投稿する場合も、トークン、App シークレット、個人情報は（自分のものも含めて）貼らないでください。

## プロジェクトの構成

| パス | 内容 |
|---|---|
| [`threads-api/SKILL.md`](/threads-api/SKILL.md) | スキル本体。英語、全 14 節 |
| [`threads-api/scripts/threads_client.py`](/threads-api/scripts/threads_client.py) | 参考クライアント。使い方は SKILL.md 第 14 節 |
| [`threads-api/references/embedding.md`](/threads-api/references/embedding.md) | 埋め込みの詳細（第 11.1–11.3 節）。英語。AI が必要なときだけ読みます |
| [`evals/`](/evals/) | 評価：問題 1–13 は `evals.json`、問題 14 以降は 1 問につき 1 フォルダ（`prompt.md`、`case.yaml`、`graders/`）。`BENCHMARK*.md` は概要（4 言語）、`benchmark.json` は項目ごとの判定 |
| [`docs/`](/docs/) | 紹介サイト。[`.github/workflows/pages.yml`](/.github/workflows/pages.yml) が GitHub Pages にデプロイ（`docs/_src` は含めない）。`sitemap.xml` はデプロイ時に生成し、リポジトリには置かない |
| `README*.md` | プロジェクトの説明（4 言語） |
| `INSTALL*.md` | インストールガイド（4 言語） |
| [`CHANGELOG.md`](/CHANGELOG.md) | 変更履歴（繁体字中国語のみ） |
| [`.github/`](/.github/) | コミュニティファイル（コントリビューションガイド、行動規範、セキュリティポリシー、アクセシビリティ方針、サポート。それぞれ 4 言語）、issue フォーム、PR テンプレート。`.github/` に行動規範が複数あると GitHub が繁体字中国語版を表示するとは限らないため、行動規範の英語・日本語・韓国語版は `i18n/` に配置 |

## スキルを修正する

- `threads-api/SKILL.md` を直接修正し、英語で書いてください。
- 公式ドキュメントに基づく内容は原文の意図どおりに書いてください。ドキュメントにないエンジニアリング上の経験則には *(practice)* を、ドキュメントにないが実際のテストで確認した動作には *(observed)* を付け、確認した年月も書いてください。
- 公式ドキュメント同士が矛盾している場合やはっきりしない場合は、推測で埋めずにそのまま書いてください。
- 参考クライアント `threads-api/scripts/threads_client.py` は Python 標準ライブラリだけを使い、Python 3.8 以上で動く必要があります。コマンドや spec の形式を変えたら、第 14 節の使い方も合わせて直してください。
- サイトの「送信する前にチェック」は `threads_client.py` の `check()` を JS に移植したもの（[`docs/assets/js/client.js`](/docs/assets/js/client.js)）です。`check()` を変えたら JS 版も合わせて修正し、`docs/_src` で `PYTHON`（Python 3.8 以上のインタープリター）を設定して `bun run test` を実行し、同じ spec に対してエラー、警告、文字数、リンク数が両方で一致することを確認してください。新しいチェックのケースは [`check-parity.test.ts`](/docs/_src/test/check-parity.test.ts) に追加してください。
- スキルの内容（`scripts/` を含む）を変えたら、SKILL.md のフロントマターにある `metadata.version` を上げてください（例：1.1 → 1.2）。変更履歴と Agensi でも同じ番号を使います。

## 評価を再実行する

- スキルの内容を変えたら、Anthropic の skill-creator スキルで「スキルあり vs スキルなし」の比較（`evals/evals.json` と `evals/` の下の問題フォルダ）を再実行し、デグレしていないことを確認してから `evals/BENCHMARK*.md` と `evals/benchmark.json` を更新してください。
- 間違えやすい新しいポイントを見つけたら、skill-creator の形式で `evals/<問題名>/` に問題を追加してください。チェック項目は 1 項目につき 1 ファイルとし、どれも合否を 1 項目ずつ判定できるようにしてください。
- テスト結果が変わったら、README の「テスト結果」、README 冒頭の評価ラウンド数のバッジ、サイト上の評価の数値も更新してください。

## サイトを修正する

- 4 言語のページ（`docs/index.html`、`docs/en/`、`docs/ja/`、`docs/ko/`）は [`docs/_src`](/docs/_src/) のビルドスクリプトが生成します。これらの HTML は直接編集しないでください。テンプレートやテキストを変えたら、`docs/_src` で `bun install` のあと `bun run build` を実行し、生成されたファイルも一緒にコミットしてください。
- ビルドには環境変数 `PYTHON` が必要です。`threads_client.py check` を実行する Python 3.8 以上のインタープリターを指定します。
- テキストは `docs/_src/site/strings/{zh,en,ja,ko}.json`、レイアウトは `docs/_src/site/page.ts` と `sections.ts`、スタイルとスクリプトは `docs/assets/css/site.css` と `docs/assets/js/site.js` にあります。4 つの言語ファイルのキーは一致している必要があり、過不足があるとビルドが失敗します。
- バージョン、ドキュメントの同期日、評価結果、ラウンドごとの合格率、インストールコマンドは、ビルド時に SKILL.md、CHANGELOG.md、`evals/benchmark.json`、`evals/BENCHMARK*.md`、README から読み込みます。これらのファイルが変わったらビルドし直してください。「最近の更新」の箇条書きは手書きで、バージョンは CHANGELOG の最新版と同じでなければならず、違うとビルドが失敗します。公式ドキュメントを同期し直したときは、README 冒頭の「docs synced」バッジの日付も変えてください。
- ヒーローの会話に出るチェック結果は、ビルド時に実際に `threads_client.py check` を実行して得たものです。送信前チェックの初期内容も Python と JS の両方でチェックし、結果が違うとビルドが失敗します。
- 共有用の OG 画像は `CHROME_PATH=<Chrome または Chromium の実行ファイル> bun run og`、ロゴとファビコンは `bun run logo` で生成します。
- プレビューするには、リポジトリのルートで `bunx serve docs` を実行してください。
- サイトを修正するときは、[ACCESSIBILITY.md](/.github/ACCESSIBILITY_ja.md) に挙げた対応項目を後退させないでください。

## ドキュメントと翻訳

- README、インストールガイド、benchmark の概要、このガイド、行動規範、セキュリティポリシー、アクセシビリティ方針、サポート、issue フォーム、PR テンプレートには、繁体字中国語、英語、日本語、韓国語の 4 つの版があります。修正するときはすべての版を更新してください。書けない言語がある場合は PR でその旨を伝えてもらえれば、メンテナーが翻訳を手伝います。
- 変更は [CHANGELOG.md](/CHANGELOG.md) の `[Unreleased]` に、本文は繁体字中国語だけで記録してください。
- ドキュメントを追加・移動したら、[`docs/llms.txt`](/docs/llms.txt) のリンクも更新してください。

## プルリクエストを提出する

1. リポジトリを fork し、`main` から新しいブランチを作ります。
2. 1 つの PR では 1 つの変更だけを扱ってください。スキルの内容を変えるときは、公式ドキュメントや changelog へのリンクを PR に添えてください。実測結果の場合は、トークンを取り除いたリクエストとレスポンスを添えてください。
3. コミットメッセージは [Conventional Commits](https://www.conventionalcommits.org/ja/v1.0.0/) の形式に従ってください。例：`docs: インストール手順を更新`、`feat(site): 日本語切り替えを追加`。
4. PR テンプレートのチェックリストを 1 つずつ確認してから送信してください。

## ライセンス

あなたのコントリビューションは、このプロジェクトの [MIT ライセンス](/LICENSE)で公開されます。
