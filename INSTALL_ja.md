# インストールガイド

[繁體中文](INSTALL.md) | [English](INSTALL_en.md) | **日本語** | [한국어](INSTALL_ko.md)

代行操作には **Python 3.8 以上**が必要です（リファレンスクライアントは標準ライブラリだけを使うため、パッケージのインストールは不要です）。また、`graph.threads.net` に接続できる必要があります。

## 各ツールのスキルフォルダ

手動でインストールするには、`threads-api` フォルダをツールが読み込むスキルフォルダにコピーし、`SKILL.md` が `<スキルフォルダ>/threads-api/SKILL.md` に置かれるようにします。ユーザーフォルダはその PC 上のすべてのプロジェクトで使われます。プロジェクトフォルダはプロジェクトのルートに置くもので、commit すればチームで共有できます。

| ツール | `-a` の値 | ユーザーフォルダ | プロジェクトフォルダ | 手動呼び出し |
|---|---|---|---|---|
| Claude Code | `claude-code` | `~/.claude/skills/` | `.claude/skills/` | `/threads-api` |
| OpenAI Codex（CLI、IDE 拡張機能、ChatGPT デスクトップ版） | `codex` | `~/.agents/skills/` | `.agents/skills/` | `/skills` または `$threads-api` |
| GitHub Copilot（VS Code、Copilot CLI、JetBrains） | `github-copilot` | `~/.copilot/skills/` | `.github/skills/` | `/threads-api` |
| Cursor | `cursor` | `~/.cursor/skills/` | `.cursor/skills/` | Agent のチャットで `/` を入力して選択 |
| Gemini CLI | `gemini-cli` | `~/.gemini/skills/` | `.gemini/skills/` | `/skills list` で読み込まれているか確認できます |
| Google Antigravity | `antigravity` | `~/.gemini/config/skills/` | `.agents/skills/` | — |
| Devin Desktop（旧 Windsurf） | `devin` | `~/.config/devin/skills/` | `.devin/skills/` | `@threads-api` |
| OpenCode | `opencode` | `~/.config/opencode/skills/` | `.opencode/skills/` | — |
| Cline | `cline` | `~/.cline/skills/` | `.cline/skills/` | `/threads-api` |
| Kiro | `kiro-cli` | `~/.kiro/skills/` | `.kiro/skills/` | `/` を入力して選択 |
| JetBrains Junie | `junie` | `~/.junie/skills/` | `.junie/skills/` | `/threads-api` または `$threads-api` |
| Roo Code | `roo` | `~/.roo/skills/` | `.roo/skills/` | — |

Windows では `~` はユーザーフォルダ（`%USERPROFILE%`）を指します。どのツールも会話の内容に関係があればスキルを自動で使います。「手動呼び出し」列は、明示的に使いたいときの方法です。

- Codex、Copilot、Cursor、Gemini CLI、OpenCode、Devin Desktop、Junie、Roo Code は `~/.agents/skills/` も読み込むので、複数のツールを併用している場合はここに 1 つ置くだけで共有できます。Claude Code が読み込むのは `~/.claude/skills/` だけです。
- `bunx skills` は共有の `.agents/skills/`（`-g` のときは `~/.agents/skills/`）に 1 つ置き、ほかのツールにはリンクを作ります。インストール後にツールがスキルを認識しない場合は、下の手動インストールで表のフォルダに置いてください。
- 表にないツール（Amp、Goose、Kilo Code、Trae、Qwen Code など）も `bunx skills` でインストールできます。`-a` の値は [skills の README](https://github.com/vercel-labs/skills) を参照してください。
- Devin Desktop は Windsurf 時代の `~/.codeium/windsurf/skills/` と `.windsurf/skills/` も引き続き読み込みます。

## 手動インストール

以下は `~/.agents/skills/` にコピーする例です。ほかのツールで使う場合は、`TARGET` を上の表のパスに置き換えてください。

macOS／Linux：

```bash
git clone --depth 1 https://github.com/Scorpio-meow/Threads-skill.git
TARGET=~/.agents/skills
mkdir -p "$TARGET"
cp -r Threads-skill/threads-api "$TARGET/"
```

Windows PowerShell：

```powershell
git clone --depth 1 https://github.com/Scorpio-meow/Threads-skill.git
$TARGET = "$HOME\.agents\skills"
New-Item -ItemType Directory -Force $TARGET | Out-Null
Copy-Item -Recurse -Force Threads-skill\threads-api "$TARGET\"
```

ツールが新しいスキルを認識しない場合は、一度再起動すれば反映されます。

## そのほかのインストール方法

- **GitHub CLI**（2.90 以降。`gh skill` は現在 public preview）：`--agent` の値は表の `-a` と同じです。

  ```bash
  gh skill install Scorpio-meow/Threads-skill threads-api --agent claude-code --scope user
  ```

- **OpenAI Codex**：Codex で次のように入力します。

  ```text
  $skill-installer install https://github.com/Scorpio-meow/Threads-skill/tree/main/threads-api
  ```

  インストーラは `~/.codex/skills/threads-api`（`CODEX_HOME` を設定している場合は `$CODEX_HOME/skills/`）に置きます。表の `~/.agents/skills/` ではありません。Codex はどちらも読み込みますが、公式ドキュメントに載っている個人フォルダは `~/.agents/skills/` だけで、Codex のソースコードでは `~/.codex/skills/` は互換性のために残された非推奨の場所とされています。`~/.agents/skills/` に置きたい場合は、`bunx skills` か手動コピーでインストールしてください。両方に置かないでください。Codex は同じ名前のスキルをまとめず、どちらもスキルの選択肢に表示されます。

  Codex はデフォルトでサンドボックス内でコマンドを実行し、ネットワークを使いません。代行操作で Threads API に接続するときは事前に承認を求められます。常に許可したい場合は `~/.codex/config.toml` に次を追加します。

  ```toml
  [sandbox_workspace_write]
  network_access = true
  ```

- **GitHub Copilot CLI**：clone したあと `copilot skill add Threads-skill/threads-api` を実行します。セッションの途中で追加した場合は `/skills reload` で読み込みます。フォルダを追加すると、コピーではなく場所として登録されるため、clone したフォルダは残しておいてください。リポジトリの `.github/skills/` に置いて commit すれば、クラウドの Copilot cloud agent でも使われます。
- **Gemini CLI**：デフォルトではユーザー単位でインストールされます。`--scope workspace` を付けると現在のプロジェクトにだけインストールされます。

  ```bash
  gemini skills install https://github.com/Scorpio-meow/Threads-skill.git --path threads-api
  ```

- **Kiro**：Kiro パネルの **Agent Steering & Skills** → **+** → **Import a skill** → **GitHub** を選び、スキルのサブフォルダを指す URL を貼り付けます：`https://github.com/Scorpio-meow/Threads-skill/tree/main/threads-api`。Kiro のドキュメントにはインポート時にサブフォルダも取り込まれるかどうかが書かれていないため、インポート後にスキルフォルダに `scripts/threads_client.py` があるか確認してください。ない場合は `threads-api` フォルダごと手動でコピーしてください。
- **Devin Desktop**：Cascade パネル右上の **⋯** → **Skills** でスキルを管理できます。
- **Cline**：新しいスキルはデフォルトで有効です。Cline パネル下部の **Skills** タブで切り替えられます。

## Claude アプリ（Web 版／デスクトップ版）

1. コード実行を有効にします。Pro、Max プランでは **Settings > Capabilities** で「Code execution and file creation」をオンにします。Team、Enterprise プランでは、組織のオーナーが組織設定で「Code execution and file creation」と「Skills」をオンにする必要があります。
2. `threads-api` フォルダ**だけ**を ZIP に圧縮します。ZIP の最上位は `threads-api/` フォルダにしてください。GitHub の「Download ZIP」でダウンロードされるのはリポジトリ全体（最上位が `Threads-skill-main/`）なので、そのままではアップロードできません。
   - macOS／Linux：`Threads-skill` フォルダで `zip -r ../threads-api.zip threads-api -x '*.DS_Store'` を実行します。
   - Windows：エクスプローラーで `threads-api` フォルダを右クリック →「ZIP ファイルに圧縮する」（Windows 10 では「送る → 圧縮 (zip 形式) フォルダー」）。
3. **Customize > Skills** で **+** → **Create skill** → **Upload a skill** の順に進み、ZIP をアップロードします。画面が **Settings > Capabilities** の場合は、Skills セクションの **Upload skill** を押します。

アップロードしたスキルは自分のアカウントでしか使えません。組織全体で使うには、組織のオーナーが配布する必要があります。アプリのコード実行環境はデフォルトでは Threads API に接続できないため、代行操作は自分の PC で実行してください。画面が変わっている場合は[公式ヘルプ](https://support.claude.com/en/articles/12512180-using-skills-in-claude)を参照してください。

## ChatGPT

[公式ヘルプ](https://help.openai.com/en/articles/20001066-skills-in-chatgpt)によると、ChatGPT のスキルは現在、Business、Enterprise、Healthcare、Edu プランの対象ユーザーが利用でき、アップロードできるかどうかはワークスペースの設定で決まります。

1. 前の節の手順で `threads-api` フォルダを ZIP に圧縮します。
2. サイドバーの **Plugins** → **Skills** タブ → **Create** → **Upload from your computer** の順に進み、ZIP をアップロードします。
3. チャットで `@` を入力して `threads-api` を選ぶか、ChatGPT の判断に任せます。

ChatGPT と Codex のスキルはまだ同期されないため、Codex には別途インストールしてください。

## Agensi

このスキルは [Agensi](https://agensi.io/skills/threads-api) でも無料で公開しています。スキルのページで「Copy prompt to install」を押し、コピーしたプロンプトを AI アシスタントに貼り付けると、Agensi に接続してスキルをインストールします。Agensi コネクタに接続済みのアシスタントは、使うたびに Agensi から最新版を読み込みます。

Agensi はスキルを PC に保存せず、[利用規約](https://agensi.io/terms)でも保存は認められていません。そのため代行操作で実行する `scripts/threads_client.py` はローカルにありません。この場合、スキルの指示に従って AI アシスタントが Agensi からこのファイルを取得し、保存せずに標準入力（stdin）で Python に渡して実行します。代行操作を確実に使いたい場合は、上のいずれかの方法でインストールしてください。

このリポジトリの更新は Agensi の審査を通ってから Agensi に反映されるため、最新の内容はこのリポジトリを基準にしてください。

## 更新と削除

| インストール方法 | 更新 | 削除 |
|---|---|---|
| `bunx skills` | `bunx skills update threads-api` | `bunx skills remove threads-api` |
| `gh skill` | `gh skill update` | `threads-api` フォルダを削除 |
| Codex（`$skill-installer`） | `~/.codex/skills/threads-api` フォルダを削除してからもう一度インストール（フォルダがすでにあるとインストーラは中止します） | `~/.codex/skills/threads-api` フォルダを削除 |
| Copilot CLI（`copilot skill add`） | `Threads-skill` フォルダで `git pull` を実行。セッション中なら `/skills reload` も実行 | `copilot skill remove` に `threads-api` フォルダのパスを指定（登録を解除するだけで、ファイルは残ります） |
| Gemini CLI | 削除してからもう一度インストール | `gemini skills uninstall threads-api` |
| Kiro | スキルフォルダの `threads-api` を削除してからもう一度インポート | スキルフォルダの `threads-api` を削除 |
| 手動コピー | `Threads-skill` フォルダで `git pull` を実行してからもう一度コピー | `threads-api` フォルダを削除 |
| Claude アプリ、ChatGPT | 古いものを削除して新しい ZIP をアップロード | Skills ページで削除 |
| Agensi | 不要。使うたびに Agensi から最新版を読み込みます | PC に保存されないため不要 |

Kiro のドキュメントには更新と削除の方法が書かれていません。インポートしたスキルはスキルフォルダ（`~/.kiro/skills/` または `.kiro/skills/`）にコピーされるため、表ではそのフォルダを削除する方法にしています。

## 各ツールの公式ドキュメント

パスや画面が変わっている場合は、公式ドキュメントを優先してください：[Claude Code](https://code.claude.com/docs/en/skills)・[Claude アプリ](https://support.claude.com/en/articles/12512180-using-skills-in-claude)・[ChatGPT](https://help.openai.com/en/articles/20001066-skills-in-chatgpt)・[OpenAI Codex](https://learn.chatgpt.com/docs/build-skills)・[GitHub Copilot](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-skills)・[VS Code](https://code.visualstudio.com/docs/agent-customization/agent-skills)・[Cursor](https://cursor.com/docs/skills)・[Gemini CLI](https://geminicli.com/docs/cli/skills/)・[Google Antigravity](https://antigravity.google/docs/skills)・[Devin Desktop](https://docs.devin.ai/desktop/cascade/skills)・[OpenCode](https://opencode.ai/docs/skills)・[Cline](https://docs.cline.bot/customization/skills)・[Kiro](https://kiro.dev/docs/skills/)・[JetBrains Junie](https://junie.jetbrains.com/docs/agent-skills.html)・[Roo Code](https://roocodeinc.github.io/Roo-Code/features/skills/)・[skills](https://github.com/vercel-labs/skills)・[gh skill](https://cli.github.com/manual/gh_skill_install)
