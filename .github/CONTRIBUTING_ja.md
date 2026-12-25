# コントリビューションガイド

[繁體中文](/.github/CONTRIBUTING.md) | [English](/.github/CONTRIBUTING_en.md) | **日本語** | [한국어](/.github/CONTRIBUTING_ko.md)

ご協力ありがとうございます！参加する前に[行動規範](/.github/i18n/CODE_OF_CONDUCT_ja.md)をお読みください。

## 協力できること

| やりたいこと | 方法 |
|---|---|
| スキルの内容が Meta の公式ドキュメントや API の実際の動作と違う、またはルールが抜けている | issue を作成し、「ルールの誤り・古い情報・抜け」を選ぶ |
| インストールに失敗した、スキルが有効にならない、スキルを入れても AI アシスタントが間違える | issue を作成し、「スキル使用時の問題」を選ぶ |
| 紹介サイトの誤字、翻訳、レイアウト、アクセシビリティの問題 | issue を作成し、「サイトの問題」を選ぶ |
| 使い方の質問、新機能のアイデア | [Discussions](https://github.com/Scorpio-meow/Threads-skill/discussions) |
| セキュリティの脆弱性 | [セキュリティポリシー](/.github/SECURITY_ja.md)に沿って非公開で報告する |

issue や PR は繁体字中国語、英語、日本語、韓国語のどれで書いてもかまいません。トークン、App secret、個人情報は（自分のものも含めて）貼らないでください。

## プロジェクトの構成

| パス | 内容 |
|---|---|
| [`threads-api/SKILL.md`](/threads-api/SKILL.md) | スキル本体。英語、全 14 節 |
| [`threads-api/scripts/threads_client.py`](/threads-api/scripts/threads_client.py) | リファレンスクライアント。使い方は SKILL.md 第 14 節 |
| [`threads-api/references/embedding.md`](/threads-api/references/embedding.md) | 埋め込みの詳細（第 11.1–11.3 節）。英語 |
| [`evals/`](/evals/) | 評価：問題 1–13 は `evals.json`、問題 14 以降は 1 問につき 1 フォルダ（`prompt.md`、`case.yaml`、`graders/`）。`BENCHMARK*.md` は概要（4 言語）、`benchmark.json` は項目ごとの判定 |
| [`docs/`](/docs/) | 紹介サイト。[`.github/workflows/pages.yml`](/.github/workflows/pages.yml) が GitHub Pages にデプロイ（`docs/_src` は除く）。`sitemap.xml` はデプロイ時に生成 |
| `README*.md` | プロジェクトの説明（4 言語） |
| `INSTALL*.md` | インストールガイド（4 言語） |
| [`CHANGELOG.md`](/CHANGELOG.md) | 変更履歴（繁体字中国語のみ） |
| [`.github/`](/.github/) | コミュニティファイル、issue フォーム、PR テンプレート（4 言語）。GitHub に繁体字中国語版を表示させるため、行動規範の英語・日本語・韓国語版は `i18n/` に配置 |

## スキルを修正する

- 内容は英語で書きます。
- 公式ドキュメントに基づく内容は原文の意図どおりに書きます。ドキュメントにないエンジニアリング上の推奨には *(practice)* を、実測で確認した動作には *(observed)* を付け、年月を書きます。
- 公式ドキュメント同士が矛盾している場合やはっきりしない場合は、推測せずにそのまま書きます。
- リファレンスクライアントは Python の標準ライブラリだけを使い、Python 3.8 以上で動く必要があります。コマンドや spec の形式を変えたら、第 14 節も合わせて直します。
- サイトの「送信する前にチェック」は `threads_client.py` の `check()` を JS に移植したもの（[`docs/assets/js/client.js`](/docs/assets/js/client.js)）です。`check()` を変えたら JS 版も直し、[`check-parity.test.ts`](/docs/_src/test/check-parity.test.ts) にケースを追加して、`docs/_src` で `bun run test` を実行し、両方の結果が一致することを確認します。
- スキルの内容（`scripts/` を含む）を変えたら、SKILL.md の `metadata.version` を上げます。変更履歴と Agensi でも同じ番号を使います。

## 評価を再実行する

- スキルの内容を変えたら、Anthropic の skill-creator スキルで「スキルあり vs スキルなし」の比較を再実行し、デグレがないことを確認してから `evals/BENCHMARK*.md` と `evals/benchmark.json` を更新します。
- 間違えやすい新しいポイントを見つけたら、skill-creator の形式で `evals/<問題名>/` に問題を追加します。チェック項目はすべて合否を判定できるようにします。
- 結果が変わったら、README の「テスト結果」と評価ラウンド数のバッジも更新し、サイトをビルドし直します。

## サイトを修正する

- 4 言語のページはすべて [`docs/_src`](/docs/_src/) が生成するため、HTML は直接編集しないでください。テンプレートやテキストを変えたら、`docs/_src` で `bun install` と `bun run build` を実行し、生成されたファイルも一緒にコミットします。
- ビルドとテストには、Python 3.8 以上のインタープリターを指す環境変数 `PYTHON` が必要です。
- テキストは `docs/_src/site/strings/{zh,en,ja,ko}.json`、レイアウトは `docs/_src/site/page.ts` と `sections.ts`、スタイルとスクリプトは `docs/assets/css/site.css` と `docs/assets/js/site.js` にあります。4 つの言語ファイルのキーが一致しないと、ビルドが失敗します。
- バージョン、同期日、評価結果、インストール情報は、ビルド時に SKILL.md、CHANGELOG.md、`evals/`、README、INSTALL から読み込むため、これらが変わったらビルドし直します。「最近の更新」は手書きで、バージョン番号は CHANGELOG の最新版と合わせます。
- 公式ドキュメントを同期し直したときは、README の「docs synced」バッジの日付も変えます。
- 共有用の OG 画像は `CHROME_PATH=<Chrome または Chromium の実行ファイル> bun run og`、ロゴとファビコンは `bun run logo` で生成します。
- プレビューするには、リポジトリのルートで `bunx serve docs` を実行します。
- [アクセシビリティ方針](/.github/ACCESSIBILITY_ja.md)に挙げた対応項目を後退させないでください。

## ドキュメントと翻訳

- CHANGELOG 以外のドキュメントには、繁体字中国語、英語、日本語、韓国語の 4 つの版があります。まとめて更新してください。書けない言語がある場合は PR で伝えてもらえれば、メンテナーが翻訳を手伝います。
- 変更は [CHANGELOG.md](/CHANGELOG.md) の `[Unreleased]` に、繁体字中国語だけで記録します。
- ドキュメントを追加・移動したら、[`docs/llms.txt`](/docs/llms.txt) のリンクも更新します。

## プルリクエストを提出する

1. リポジトリを fork し、`main` から新しいブランチを作ります。
2. 1 つの PR では 1 つの変更だけを扱います。スキルの内容を変えるときは、公式ドキュメントへのリンクを添えてください。実測結果は、トークンを取り除いたリクエストとレスポンスを添えてください。
3. コミットメッセージは [Conventional Commits](https://www.conventionalcommits.org/ja/v1.0.0/) の形式にします。例：`docs: インストール手順を更新`。
4. PR テンプレートのチェックリストを確認してから送信します。

## ライセンス

あなたのコントリビューションは、このプロジェクトの [MIT ライセンス](/LICENSE)で公開されます。
