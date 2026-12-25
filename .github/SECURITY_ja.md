# セキュリティポリシー

[繁體中文](https://github.com/Scorpio-meow/Threads-skill/blob/HEAD/.github/SECURITY.md) | [English](https://github.com/Scorpio-meow/Threads-skill/blob/HEAD/.github/SECURITY_en.md) | **日本語** | [한국어](https://github.com/Scorpio-meow/Threads-skill/blob/HEAD/.github/SECURITY_ko.md)

## サポート対象のバージョン

修正するのは最新版（`main` ブランチ）だけです。古いバージョンを使っている場合は、まず更新してください（[インストールガイド](https://github.com/Scorpio-meow/Threads-skill/blob/HEAD/INSTALL_ja.md#更新と削除)を参照）。

## 脆弱性の報告

**脆弱性の詳細は公開せず**、次のいずれかの方法で非公開で報告してください。

1. **GitHub の非公開報告（推奨）**：リポジトリの **Security** タブで **Report a vulnerability** をクリックするか、[非公開の報告フォーム](https://github.com/Scorpio-meow/Threads-skill/security/advisories/new)を直接開いてください。報告の内容は、あなたとメンテナーだけが見られます。
2. **メール**：GitHub を使えない場合は、件名の先頭に `[Security] Threads-skill` を付けて [yao921024@gmail.com](mailto:yao921024@gmail.com) に送ってください。メールはエンドツーエンドで暗号化されないため、まず問題の概要だけを書き、詳細は返信を受け取ってから送ってください。

次の情報をできるだけ添えてください：

- 影響を受けるファイルと箇所（SKILL.md の何節かなど）
- 再現手順：使った AI ツール、モデル、プロンプト
- 考えられる影響
- 修正案（任意）

例が必要なときはダミーの値を使い、本物のトークン、App secret、他人のデータは含めないでください。

## 対応の流れと期限

個人で管理しているプロジェクトのため、報奨金制度はありません。

| 段階 | 期限 |
|---|---|
| 受領の確認と最初の返信 | 報告を受け取ってから 14 日以内 |
| 脆弱性の詳細の公開 | 修正のリリース時。遅くとも報告から 90 日後 |

1. **受領の確認**：初期の評価をお伝えします。以降の進捗は同じ報告の中で更新します。
2. **評価**：影響範囲と深刻度を確認します。脆弱性ではない場合は、理由を説明します。
3. **修正**：非公開の GitHub Security Advisory で相談します。その中の非公開フォークで修正を提出することもできます。
4. **公開**：`main` にマージして Advisory を公開し、該当する場合は CVE 番号を申請して、[CHANGELOG.md](https://github.com/Scorpio-meow/Threads-skill/blob/HEAD/CHANGELOG.md) に記録します。ご希望であれば、謝辞にお名前を記載します。

修正がリリースされるまでは、脆弱性の詳細を公開しないでください。90 日以内に修正が間に合わない場合は、期限前に理由を説明し、新しい公開日をご相談します。

## 対象範囲

### 対象

- スキルの指示が原因で、AI アシスタントがトークンや App secret を漏らす（会話、コード、log、commit への書き込みなど）。
- スキルの手順が原因で、AI アシスタントがユーザーの明確な同意なしに投稿、リプライ、削除、リプライの非表示を行う。投稿やリプライなどの外部コンテンツによる誘導（prompt injection）を含みます。
- リファレンスクライアント `threads-api/scripts/threads_client.py` の脆弱性。たとえばエラーメッセージや log へのトークンの出力。
- スキルが教える書き方そのものの脆弱性。たとえば App secret をフロントエンドのコードに置く、検証していない埋め込み HTML をそのままページに挿入するなど。
- 紹介サイト（`docs/`）の脆弱性。たとえば XSS。

### 対象外

- Meta や Threads API そのものの脆弱性：[Meta Bug Bounty](https://bugbounty.meta.com/) に報告してください。
- AI ツール（Claude Code、Codex など）そのものの脆弱性：そのツールの開発元に報告してください。
- 自分のトークンや App secret の漏えい：すぐにトークンを取り消して再発行してください。App secret は Meta のアプリ管理画面でリセットしてください。

## 利用時に自分のトークンを守るには

- トークンと App secret は環境変数か `.env` に置き、コマンドの引数には書かないでください（シェルの履歴やプロセス一覧に残ります）。`.env` が `.gitignore` に入っていることも確認してください。
- 代行操作では、投稿や削除などの前にアカウント、内容の全文、パラメータが表示されます。確認してから同意してください。
- 代行操作は `scripts/threads_client.py` を実行します。インストール前に内容を確認できます。
