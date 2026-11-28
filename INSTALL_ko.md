# 설치 가이드

[繁體中文](INSTALL.md) | [English](INSTALL_en.md) | [日本語](INSTALL_ja.md) | **한국어**

대행 모드에는 **Python 3.8 이상**이 필요하며(참조 클라이언트는 표준 라이브러리만 쓰므로 따로 설치할 패키지가 없음), `graph.threads.net`에 연결할 수 있어야 합니다.

## 도구별 스킬 폴더

수동 설치는 `threads-api` 폴더를 도구가 읽는 스킬 폴더에 복사해서 `SKILL.md`가 `<스킬 폴더>/threads-api/SKILL.md` 위치에 오도록 하면 됩니다. 개인 폴더는 이 컴퓨터의 모든 프로젝트에서 쓰이고, 프로젝트 폴더는 프로젝트 루트 아래에 두므로 commit해서 팀과 함께 쓸 수 있습니다.

| 도구 | `-a` 값 | 개인 폴더 | 프로젝트 폴더 | 수동 호출 |
|---|---|---|---|---|
| Claude Code | `claude-code` | `~/.claude/skills/` | `.claude/skills/` | `/threads-api` |
| OpenAI Codex(CLI, IDE 확장, ChatGPT 데스크톱 앱) | `codex` | `~/.agents/skills/` | `.agents/skills/` | `/skills` 또는 `$threads-api` |
| GitHub Copilot(VS Code, Copilot CLI, JetBrains) | `github-copilot` | `~/.copilot/skills/` | `.github/skills/` | `/threads-api` |
| Cursor | `cursor` | `~/.cursor/skills/` | `.cursor/skills/` | Agent 채팅에서 `/` 입력 후 선택 |
| Gemini CLI | `gemini-cli` | `~/.gemini/skills/` | `.gemini/skills/` | `/skills list`로 로드 여부 확인 |
| Google Antigravity | `antigravity` | `~/.gemini/config/skills/` | `.agents/skills/` | — |
| Devin Desktop(구 Windsurf) | `devin` | `~/.config/devin/skills/` | `.devin/skills/` | `@threads-api` |
| OpenCode | `opencode` | `~/.config/opencode/skills/` | `.opencode/skills/` | — |
| Cline | `cline` | `~/.cline/skills/` | `.cline/skills/` | `/threads-api` |
| Kiro | `kiro-cli` | `~/.kiro/skills/` | `.kiro/skills/` | `/` 입력 후 선택 |
| JetBrains Junie | `junie` | `~/.junie/skills/` | `.junie/skills/` | `/threads-api` 또는 `$threads-api` |
| Roo Code | `roo` | `~/.roo/skills/` | `.roo/skills/` | — |

Windows에서 `~`는 사용자 폴더(`%USERPROFILE%`)입니다. 모든 도구는 대화 내용과 관련이 있으면 스킬을 자동으로 사용하며, '수동 호출' 열은 명시적으로 지정해서 쓰는 방법일 뿐입니다.

- Codex, Copilot, Cursor, Gemini CLI, OpenCode, Devin Desktop, Junie, Roo Code는 `~/.agents/skills/`도 읽으므로, 여러 도구를 함께 쓴다면 여기에 하나만 두면 공유됩니다. Claude Code는 `~/.claude/skills/`만 읽습니다.
- `bunx skills`는 공유 폴더인 `.agents/skills/`(`-g`를 붙이면 `~/.agents/skills/`)에 하나를 두고, 다른 도구에는 링크를 만듭니다. 설치 후 도구가 스킬을 인식하지 못하면 아래 수동 설치로 표의 폴더에 넣으세요.
- 표에 없는 도구(Amp, Goose, Kilo Code, Trae, Qwen Code 등)도 `bunx skills`로 설치할 수 있습니다. `-a` 값은 [skills README](https://github.com/vercel-labs/skills)를 참고하세요.
- Devin Desktop은 Windsurf 시절의 `~/.codeium/windsurf/skills/`와 `.windsurf/skills/`도 계속 읽습니다.

## 수동 설치

아래는 `~/.agents/skills/`에 복사하는 예시입니다. 다른 도구라면 `TARGET`을 위 표의 경로로 바꾸세요.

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

도구가 새 스킬을 인식하지 못하면 한 번 재시작하세요.

## 그 밖의 설치 방법

- **GitHub CLI**(2.90 이상, `gh skill`은 현재 public preview): `--agent` 값은 표의 `-a`와 같습니다.

  ```bash
  gh skill install Scorpio-meow/Threads-skill threads-api --agent claude-code --scope user
  ```

- **OpenAI Codex**: Codex에서 다음을 입력합니다.

  ```text
  $skill-installer install https://github.com/Scorpio-meow/Threads-skill/tree/main/threads-api
  ```

  설치 프로그램은 `~/.codex/skills/threads-api`(`CODEX_HOME`을 설정했다면 `$CODEX_HOME/skills/`)에 설치하며, 표의 `~/.agents/skills/`가 아닙니다. Codex는 두 위치를 모두 읽지만, 공식 문서에 나온 개인 폴더는 `~/.agents/skills/`뿐이고 Codex 소스 코드는 `~/.codex/skills/`를 호환성을 위해 남겨 둔 지원 중단 위치로 표시합니다. `~/.agents/skills/`에 두려면 `bunx skills`나 수동 복사로 설치하세요. 두 위치에 하나씩 두지 마세요. Codex는 이름이 같은 스킬을 합치지 않아 둘 다 스킬 선택 목록에 나타납니다.

  Codex는 기본적으로 샌드박스에서 명령어를 실행하고 네트워크를 쓰지 않으므로, 대행 모드가 Threads API에 접속할 때 먼저 승인을 요청합니다. 항상 허용하려면 `~/.codex/config.toml`에 다음을 추가하세요.

  ```toml
  [sandbox_workspace_write]
  network_access = true
  ```

- **GitHub Copilot CLI**: clone한 뒤 `copilot skill add Threads-skill/threads-api`를 실행합니다. 세션 중간에 추가했다면 `/skills reload`로 불러오세요. 폴더를 추가하면 복사하지 않고 위치만 등록하므로, clone한 폴더는 남겨 두세요. 저장소의 `.github/skills/`에 넣고 commit하면 클라우드의 Copilot cloud agent도 사용합니다.
- **Gemini CLI**: 기본적으로 개인 범위에 설치되며, `--scope workspace`를 붙이면 현재 프로젝트에만 설치됩니다.

  ```bash
  gemini skills install https://github.com/Scorpio-meow/Threads-skill.git --path threads-api
  ```

- **Kiro**: Kiro 패널에서 **Agent Steering & Skills** → **+** → **Import a skill** → **GitHub**를 선택하고, 스킬이 있는 하위 폴더를 가리키는 URL을 붙여 넣습니다: `https://github.com/Scorpio-meow/Threads-skill/tree/main/threads-api`. Kiro 문서에는 가져올 때 하위 폴더도 함께 들어오는지 나와 있지 않으므로, 가져온 뒤 스킬 폴더에 `scripts/threads_client.py`가 있는지 확인하세요. 없다면 `threads-api` 폴더 전체를 직접 복사하세요.
- **Devin Desktop**: Cascade 패널 오른쪽 위의 **⋯** → **Skills**에서 스킬을 관리할 수 있습니다.
- **Cline**: 새 스킬은 기본으로 켜져 있으며, Cline 패널 아래쪽의 **Skills** 탭에서 켜고 끌 수 있습니다.

## Claude 앱(웹/데스크톱)

1. 코드 실행을 켭니다. Pro, Max 플랜은 **Settings > Capabilities**에서 "Code execution and file creation"을 켜고, Team, Enterprise 플랜은 조직 소유자가 조직 설정에서 "Code execution and file creation"과 "Skills"를 켜야 합니다.
2. `threads-api` 폴더**만** 따로 ZIP으로 압축합니다. ZIP 최상위에 `threads-api/` 폴더가 있어야 합니다. GitHub의 "Download ZIP"으로 받으면 repo 전체(최상위가 `Threads-skill-main/`)가 내려받아지므로 그대로 업로드할 수 없습니다.
   - macOS/Linux: `Threads-skill` 폴더에서 `zip -r ../threads-api.zip threads-api -x '*.DS_Store'`를 실행합니다.
   - Windows: 파일 탐색기에서 `threads-api` 폴더를 마우스 오른쪽 버튼으로 클릭 → "ZIP 파일로 압축"(Windows 10은 "보내기 → 압축(ZIP) 폴더").
3. **Customize > Skills**에서 **+** → **Create skill** → **Upload a skill**을 눌러 ZIP을 업로드합니다. 화면이 **Settings > Capabilities**라면 Skills 섹션에서 **Upload skill**을 누르세요.

업로드한 스킬은 내 계정에서만 쓸 수 있으며, 조직 전체에서 쓰려면 조직 소유자가 배포해야 합니다. 앱의 코드 실행 환경은 기본적으로 Threads API에 접속할 수 없으므로, 대행 모드는 내 컴퓨터에서 실행하세요. UI가 바뀌었다면 [공식 안내](https://support.claude.com/en/articles/12512180-using-skills-in-claude)를 따르세요.

## ChatGPT

[공식 안내](https://help.openai.com/en/articles/20001066-skills-in-chatgpt)에 따르면 ChatGPT의 스킬은 현재 Business, Enterprise, Healthcare, Edu 플랜의 대상 사용자가 쓸 수 있고, 업로드 가능 여부는 워크스페이스 설정에 따라 다릅니다.

1. 앞 섹션의 방법으로 `threads-api` 폴더를 ZIP으로 압축합니다.
2. 사이드바의 **Plugins** → **Skills** 탭 → **Create** → **Upload from your computer**를 눌러 ZIP을 업로드합니다.
3. 대화에서 `@`를 입력해 `threads-api`를 고르거나, ChatGPT가 알아서 판단하게 둡니다.

ChatGPT와 Codex의 스킬은 아직 동기화되지 않으므로, Codex에는 따로 설치하세요.

## Agensi

이 스킬은 [Agensi](https://agensi.io/skills/threads-api)에도 무료로 올라가 있습니다. 스킬 페이지에서 "Copy prompt to install"을 누르고 복사한 프롬프트를 AI 어시스턴트에 붙여 넣으면, Agensi에 연결해 스킬을 설치합니다. Agensi 커넥터에 이미 연결된 어시스턴트는 사용할 때마다 Agensi에서 최신 버전을 불러옵니다.

Agensi는 스킬을 컴퓨터에 저장하지 않으며, [이용 약관](https://agensi.io/terms)상 저장도 허용되지 않습니다. 그래서 대행 모드에서 실행하는 `scripts/threads_client.py`는 로컬에 없습니다. 이때는 스킬의 안내에 따라 AI 어시스턴트가 Agensi에서 이 파일을 가져와, 저장하지 않고 표준 입력(stdin)으로 Python에 넘겨 실행합니다. 대행 모드를 안정적으로 쓰려면 위의 다른 방법으로 설치하세요.

이 저장소의 업데이트는 Agensi 심사를 통과한 뒤에야 Agensi에 반영되므로, 최신 내용은 이 저장소를 기준으로 하세요.

## 업데이트와 제거

| 설치 방법 | 업데이트 | 제거 |
|---|---|---|
| `bunx skills` | `bunx skills update threads-api` | `bunx skills remove threads-api` |
| `gh skill` | `gh skill update` | `threads-api` 폴더 삭제 |
| Codex(`$skill-installer`) | `~/.codex/skills/threads-api` 폴더를 삭제한 뒤 다시 설치(폴더가 이미 있으면 설치 프로그램이 중단됨) | `~/.codex/skills/threads-api` 폴더 삭제 |
| Copilot CLI(`copilot skill add`) | `Threads-skill` 폴더에서 `git pull` 실행. 세션 중이라면 `/skills reload`도 실행 | `copilot skill remove`에 `threads-api` 폴더 경로 지정(등록만 해제하고 파일은 남음) |
| Gemini CLI | 제거 후 다시 설치 | `gemini skills uninstall threads-api` |
| Kiro | 스킬 폴더의 `threads-api`를 삭제한 뒤 다시 가져오기 | 스킬 폴더의 `threads-api` 삭제 |
| 수동 복사 | `Threads-skill` 폴더에서 `git pull`을 실행한 뒤 다시 복사 | `threads-api` 폴더 삭제 |
| Claude 앱, ChatGPT | 이전 것을 삭제하고 새 ZIP 업로드 | Skills 페이지에서 삭제 |
| Agensi | 필요 없음. 사용할 때마다 Agensi에서 최신 버전을 불러옴 | 컴퓨터에 저장되지 않으므로 필요 없음 |

Kiro 문서에는 업데이트와 제거 방법이 나와 있지 않습니다. 가져온 스킬은 스킬 폴더(`~/.kiro/skills/` 또는 `.kiro/skills/`)에 복사되므로, 표에서는 그 폴더를 삭제하는 방법으로 적었습니다.

## 도구별 공식 문서

경로나 UI가 바뀌었다면 공식 문서를 따르세요: [Claude Code](https://code.claude.com/docs/en/skills)・[Claude 앱](https://support.claude.com/en/articles/12512180-using-skills-in-claude)・[ChatGPT](https://help.openai.com/en/articles/20001066-skills-in-chatgpt)・[OpenAI Codex](https://learn.chatgpt.com/docs/build-skills)・[GitHub Copilot](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-skills)・[VS Code](https://code.visualstudio.com/docs/agent-customization/agent-skills)・[Cursor](https://cursor.com/docs/skills)・[Gemini CLI](https://geminicli.com/docs/cli/skills/)・[Google Antigravity](https://antigravity.google/docs/skills)・[Devin Desktop](https://docs.devin.ai/desktop/cascade/skills)・[OpenCode](https://opencode.ai/docs/skills)・[Cline](https://docs.cline.bot/customization/skills)・[Kiro](https://kiro.dev/docs/skills/)・[JetBrains Junie](https://junie.jetbrains.com/docs/agent-skills.html)・[Roo Code](https://roocodeinc.github.io/Roo-Code/features/skills/)・[skills](https://github.com/vercel-labs/skills)・[gh skill](https://cli.github.com/manual/gh_skill_install)
