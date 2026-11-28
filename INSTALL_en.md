# Installation guide

[繁體中文](INSTALL.md) | **English** | [日本語](INSTALL_ja.md) | [한국어](INSTALL_ko.md)

Operate mode needs **Python 3.8 or later** (the reference client uses only the standard library, so there's nothing to install) and access to `graph.threads.net`.

## Skill folders by tool

Manual installation means copying the `threads-api` folder into the skill folder your tool reads, so that `SKILL.md` ends up at `<skill folder>/threads-api/SKILL.md`. The user folder applies to every project on this machine; the project folder lives under the project root and can be committed so your team shares it.

| Tool | `-a` value | User folder | Project folder | Invoke manually |
|---|---|---|---|---|
| Claude Code | `claude-code` | `~/.claude/skills/` | `.claude/skills/` | `/threads-api` |
| OpenAI Codex (CLI, IDE extension, ChatGPT desktop app) | `codex` | `~/.agents/skills/` | `.agents/skills/` | `/skills` or `$threads-api` |
| GitHub Copilot (VS Code, Copilot CLI, JetBrains) | `github-copilot` | `~/.copilot/skills/` | `.github/skills/` | `/threads-api` |
| Cursor | `cursor` | `~/.cursor/skills/` | `.cursor/skills/` | Type `/` in Agent chat and pick it |
| Gemini CLI | `gemini-cli` | `~/.gemini/skills/` | `.gemini/skills/` | `/skills list` to check it loaded |
| Google Antigravity | `antigravity` | `~/.gemini/config/skills/` | `.agents/skills/` | — |
| Devin Desktop (formerly Windsurf) | `devin` | `~/.config/devin/skills/` | `.devin/skills/` | `@threads-api` |
| OpenCode | `opencode` | `~/.config/opencode/skills/` | `.opencode/skills/` | — |
| Cline | `cline` | `~/.cline/skills/` | `.cline/skills/` | `/threads-api` |
| Kiro | `kiro-cli` | `~/.kiro/skills/` | `.kiro/skills/` | Type `/` and pick it |
| JetBrains Junie | `junie` | `~/.junie/skills/` | `.junie/skills/` | `/threads-api` or `$threads-api` |
| Roo Code | `roo` | `~/.roo/skills/` | `.roo/skills/` | — |

On Windows, `~` is your user folder (`%USERPROFILE%`). Every tool uses the skill automatically when the conversation calls for it; the "Invoke manually" column just shows how to request it explicitly.

- Codex, Copilot, Cursor, Gemini CLI, OpenCode, Devin Desktop, Junie and Roo Code also read `~/.agents/skills/`, so if you use several of them, one copy there serves them all. Claude Code reads only `~/.claude/skills/`.
- `bunx skills` keeps one copy in the shared `.agents/skills/` folder (`~/.agents/skills/` with `-g`) and links it for the other tools. If a tool doesn't see the skill afterwards, install it by hand into the folder from the table.
- Tools not in the table (Amp, Goose, Kilo Code, Trae, Qwen Code and more) can use `bunx skills` too; see the [skills README](https://github.com/vercel-labs/skills) for their `-a` values.
- Devin Desktop still reads the Windsurf-era `~/.codeium/windsurf/skills/` and `.windsurf/skills/`.

## Manual install

The example below copies to `~/.agents/skills/`. For other tools, set `TARGET` to the path from the table above.

macOS/Linux:

```bash
git clone --depth 1 https://github.com/Scorpio-meow/Threads-skill.git
TARGET=~/.agents/skills
mkdir -p "$TARGET"
cp -r Threads-skill/threads-api "$TARGET/"
```

Windows PowerShell:

```powershell
git clone --depth 1 https://github.com/Scorpio-meow/Threads-skill.git
$TARGET = "$HOME\.agents\skills"
New-Item -ItemType Directory -Force $TARGET | Out-Null
Copy-Item -Recurse -Force Threads-skill\threads-api "$TARGET\"
```

If your tool doesn't pick up the new skill, restart it.

## Other ways to install

- **GitHub CLI** (2.90 or later; `gh skill` is in public preview). `--agent` takes the same values as `-a` in the table.

  ```bash
  gh skill install Scorpio-meow/Threads-skill threads-api --agent claude-code --scope user
  ```

- **OpenAI Codex**: in Codex, enter

  ```text
  $skill-installer install https://github.com/Scorpio-meow/Threads-skill/tree/main/threads-api
  ```

  The installer puts it in `~/.codex/skills/threads-api` (`$CODEX_HOME/skills/` if you set `CODEX_HOME`), not in `~/.agents/skills/` from the table. Codex reads both, but its docs list only `~/.agents/skills/` as the personal folder, and its source code marks `~/.codex/skills/` as deprecated and kept for backward compatibility; to use `~/.agents/skills/`, install with `bunx skills` or copy by hand instead. Don't keep a copy in both: Codex doesn't merge skills with the same name, so both show up in the skill selectors.

  Codex runs commands in a sandbox with network access off by default, so it asks before operate mode reaches the Threads API. To always allow it, add this to `~/.codex/config.toml`:

  ```toml
  [sandbox_workspace_write]
  network_access = true
  ```

- **GitHub Copilot CLI**: after cloning, run `copilot skill add Threads-skill/threads-api`; if you add it mid-session, load it with `/skills reload`. Adding a folder registers its location rather than copying it, so keep the cloned folder. Put it in a repository's `.github/skills/` and commit it, and the Copilot cloud agent uses it too.
- **Gemini CLI**: installs for your user by default; add `--scope workspace` to install into the current project only.

  ```bash
  gemini skills install https://github.com/Scorpio-meow/Threads-skill.git --path threads-api
  ```

- **Kiro**: in the Kiro panel, open **Agent Steering & Skills** → **+** → **Import a skill** → **GitHub**, and paste a URL that points to the skill's subfolder: `https://github.com/Scorpio-meow/Threads-skill/tree/main/threads-api`. Kiro's docs don't say whether importing brings along subfolders, so after importing, check that the skill folder contains `scripts/threads_client.py`; if it doesn't, copy the whole `threads-api` folder by hand instead.
- **Devin Desktop**: manage skills from **⋯** → **Skills** at the top right of the Cascade panel.
- **Cline**: new skills are on by default; toggle them in the **Skills** tab at the bottom of the Cline panel.

## Claude apps (web/desktop)

1. Turn on code execution: on Pro and Max plans, enable "Code execution and file creation" under **Settings > Capabilities**; on Team and Enterprise plans, an organization owner must enable "Code execution and file creation" and "Skills" in the organization settings.
2. Zip the `threads-api` folder **on its own**, so the top level of the ZIP is the `threads-api/` folder. GitHub's "Download ZIP" gives you the whole repo (with `Threads-skill-main/` at the top level), which can't be uploaded as is.
   - macOS/Linux: in the `Threads-skill` folder, run `zip -r ../threads-api.zip threads-api -x '*.DS_Store'`.
   - Windows: in File Explorer, right-click the `threads-api` folder → **Compress to ZIP file** (on Windows 10, **Send to → Compressed (zipped) folder**).
3. Go to **Customize > Skills**, click **+** → **Create skill** → **Upload a skill**, and upload the ZIP. If your UI shows **Settings > Capabilities** instead, click **Upload skill** in its Skills section.

Uploaded skills are private to your account; to share one with your whole organization, an owner has to provision it. The apps' code environment can't reach the Threads API by default, so run operate mode on your own machine. If the UI has changed, follow the [official guide](https://support.claude.com/en/articles/12512180-using-skills-in-claude).

## ChatGPT

According to the [official help article](https://help.openai.com/en/articles/20001066-skills-in-chatgpt), skills in ChatGPT are available to eligible Business, Enterprise, Healthcare and Edu users, and your workspace settings decide whether you can upload one.

1. Zip the `threads-api` folder as described in the previous section.
2. In the sidebar, open **Plugins** → the **Skills** tab → **Create** → **Upload from your computer**, and upload the ZIP.
3. Type `@` in a chat to pick `threads-api`, or let ChatGPT decide when to use it.

Skills don't sync between ChatGPT and Codex yet, so install it in Codex separately.

## Agensi

The skill is also listed for free on [Agensi](https://agensi.io/skills/threads-api). On the skill page, click "Copy prompt to install" and paste the copied prompt into your AI assistant; it connects to Agensi and installs the skill. Assistants already connected to the Agensi connector load the latest version from Agensi each time they use it.

Agensi doesn't store the skill on your computer, and its [terms](https://agensi.io/terms) don't allow saving any part of it, so the `scripts/threads_client.py` that Operate mode runs isn't on your machine. In that case the skill tells the AI assistant to fetch the file from Agensi and pass it to Python on standard input (stdin) instead of saving it. If you rely on Operate mode, install with one of the methods above instead.

Updates to this repository reach Agensi only after Agensi approves them, so this repository always has the latest content.

## Updating and removing

| Installed with | Update | Remove |
|---|---|---|
| `bunx skills` | `bunx skills update threads-api` | `bunx skills remove threads-api` |
| `gh skill` | `gh skill update` | Delete the `threads-api` folder |
| Codex (`$skill-installer`) | Delete the `~/.codex/skills/threads-api` folder, then install again (the installer stops if the folder already exists) | Delete the `~/.codex/skills/threads-api` folder |
| Copilot CLI (`copilot skill add`) | Run `git pull` in the `Threads-skill` folder; in a running session, also run `/skills reload` | `copilot skill remove` with the path of the `threads-api` folder (this only unregisters it; the files stay) |
| Gemini CLI | Uninstall, then install again | `gemini skills uninstall threads-api` |
| Kiro | Delete `threads-api` from the skills folder, then import again | Delete `threads-api` from the skills folder |
| Manual copy | Run `git pull` in the `Threads-skill` folder, then copy again | Delete the `threads-api` folder |
| Claude apps, ChatGPT | Delete the old one, then upload the new ZIP | Delete it on the Skills page |
| Agensi | Nothing to do: it loads the latest version from Agensi each time | Nothing is stored on your computer, so there's nothing to remove |

Kiro's docs don't cover updating or removing; imported skills are copied into the skills folder (`~/.kiro/skills/` or `.kiro/skills/`), so the table deletes that folder.

## Official docs for each tool

If paths or UIs have changed, defer to the official docs: [Claude Code](https://code.claude.com/docs/en/skills)・[Claude apps](https://support.claude.com/en/articles/12512180-using-skills-in-claude)・[ChatGPT](https://help.openai.com/en/articles/20001066-skills-in-chatgpt)・[OpenAI Codex](https://learn.chatgpt.com/docs/build-skills)・[GitHub Copilot](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-skills)・[VS Code](https://code.visualstudio.com/docs/agent-customization/agent-skills)・[Cursor](https://cursor.com/docs/skills)・[Gemini CLI](https://geminicli.com/docs/cli/skills/)・[Google Antigravity](https://antigravity.google/docs/skills)・[Devin Desktop](https://docs.devin.ai/desktop/cascade/skills)・[OpenCode](https://opencode.ai/docs/skills)・[Cline](https://docs.cline.bot/customization/skills)・[Kiro](https://kiro.dev/docs/skills/)・[JetBrains Junie](https://junie.jetbrains.com/docs/agent-skills.html)・[Roo Code](https://roocodeinc.github.io/Roo-Code/features/skills/)・[skills](https://github.com/vercel-labs/skills)・[gh skill](https://cli.github.com/manual/gh_skill_install)
