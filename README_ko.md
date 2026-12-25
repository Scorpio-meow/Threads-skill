<div align="center">

# Threads API Skill

AI 어시스턴트가 Meta Threads API를 제대로 다룰 수 있게 해 줍니다: 연동 코드 작성, 계정 대행 작업, 웹사이트에 게시물 임베드.

[![Agent Skills](https://img.shields.io/badge/Agent%20Skills-000000?style=for-the-badge)](https://agentskills.io)
[![Threads API](https://img.shields.io/badge/Threads%20API-000000?style=for-the-badge&logo=threads&logoColor=white)](https://developers.facebook.com/documentation/threads/)
[![Python 3.8+](https://img.shields.io/badge/Python-3.8%2B-3776AB?style=for-the-badge&logo=python&logoColor=white)](threads-api/scripts/threads_client.py)

[![Version](https://img.shields.io/github/v/tag/Scorpio-meow/Threads-skill?style=flat-square&label=version&color=0a7cff)](CHANGELOG.md)
[![Docs synced](https://img.shields.io/badge/docs%20synced-2026--12--25-0a7cff?style=flat-square)](https://developers.facebook.com/documentation/threads/changelog)
[![Benchmark](https://img.shields.io/badge/benchmark-11%20rounds-2ea44f?style=flat-square)](evals/BENCHMARK_ko.md)
[![License](https://img.shields.io/github/license/Scorpio-meow/Threads-skill?style=flat-square)](LICENSE)
[![Last commit](https://img.shields.io/github/last-commit/Scorpio-meow/Threads-skill?style=flat-square&logo=github)](https://github.com/Scorpio-meow/Threads-skill/commits/main)

[繁體中文](README.md) | [English](README_en.md) | [日本語](README_ja.md) | **한국어**

[소개 사이트](https://scorpio-meow.github.io/Threads-skill/) · [설치 가이드](INSTALL_ko.md) · [테스트 결과](evals/BENCHMARK_ko.md) · [변경 이력(번체 중국어)](CHANGELOG.md)

</div>

> 이 프로젝트는 Meta 공식 프로젝트가 아닙니다.

[Agent Skills](https://agentskills.io) 오픈 형식을 따르므로 Claude Code, Claude 앱, ChatGPT, OpenAI Codex, GitHub Copilot, Cursor, Gemini CLI 등 10가지가 넘는 도구에 설치할 수 있습니다. 내용은 Meta 공식 문서와 embed.js 실측을 바탕으로 정리했고 영어로 작성했으며, AI 어시스턴트는 여러분의 언어로 답합니다. 아래에서는 Claude를 예로 듭니다.

https://github.com/user-attachments/assets/155e8ce8-7eba-47c2-a654-95406041771c

## 빠른 시작

[`skills`](https://github.com/vercel-labs/skills) 한 줄로 설치할 수 있습니다. 컴퓨터의 AI 도구를 감지해 알맞은 폴더에 넣어 줍니다.

```bash
bunx skills add Scorpio-meow/Threads-skill --skill threads-api -g
```

- `-g`를 붙이면 개인 폴더에 설치되어 모든 프로젝트에서 쓸 수 있고, 빼면 현재 프로젝트에만 설치됩니다.
- 특정 도구에만 설치하려면 `-a`를 붙이세요. 예: `-a claude-code -a codex`. 도구별 값은 [설치 가이드](INSTALL_ko.md#도구별-스킬-폴더)를 참고하세요.
- [Bun](https://bun.sh)이 없다면 `bunx` 대신 `npx`를 쓰세요.

설치한 뒤 바로 질문하면 스킬이 자동으로 활성화됩니다.

> keyword_search로 검색하면 내 게시물만 나오는데, 어디가 잘못된 걸까요?

수동 설치, Claude 앱, ChatGPT, Agensi, 업데이트와 제거 방법은 [설치 가이드](INSTALL_ko.md)를 참고하세요.

## 기능

### 개발 모드

- "TypeScript로 매일 Threads 게시물 인사이트를 수집하는 스케줄러를 만들어 줘. 토큰은 자동으로 갱신되게 해 줘."
- "10분마다 게시물에 달린 답글 중 광고 키워드가 들어간 걸 숨기는 Python 스크립트를 짜 줘."

Claude는 프로젝트의 언어와 스타일을 따르고(프로젝트가 없으면 Python), 문서의 규칙을 코드에 반영합니다.

- 토큰과 App secret은 환경 변수나 시크릿 관리 서비스에서 읽고, 하드코딩하지 않으며 로그에도 남기지 않습니다.
- 게시는 전체 흐름을 따릅니다: container 생성 → 처리 완료 대기(실패, 만료, 타임아웃 포함) → 게시 → 게시물 URL 가져오기.
- 전송 전에 글자 수, 링크 수, 기능 간 충돌을 로컬에서 확인해 API 할당량을 낭비하지 않습니다.
- 페이지네이션은 cursor로 하고, 4xx 오류는 무작정 재시도하지 않으며, 레이트 리밋에 걸리면 잠시 뒤 다시 시도합니다.

### 대행 모드

- "Threads에 '주말 한정! 신상 원두 10% 할인'이라고 올려 줘. 라이트 로스트와 다크 로스트 중 뭐가 좋은지 묻는 투표도 붙여 줘."
- "최근 게시물 5개의 조회수와 좋아요 수가 각각 얼마야?"
- "가장 최근 게시물에 달린 답글 중 '카톡 추가'를 언급한 걸 숨겨 줘."

Claude는 다음 순서로 진행합니다.

1. **토큰 찾기**: 환경 변수 `THREADS_ACCESS_TOKEN`, 프로젝트 폴더의 `.env` 순서로 확인하고, 둘 다 없으면 [설정](#설정)을 요청합니다.
2. **계정 확인**: `GET /me`를 호출해 어떤 계정으로 작업할지 알려 줍니다.
3. **내용 검사**: 글자 수, 링크 수, 기능 간 충돌(예: 고스트 게시물에는 투표를 붙일 수 없음)을 확인하고, 목적을 달성하지 못할 부분도 짚어 줍니다. 예를 들어 화요일에 올린 24시간 고스트 게시물은 주말까지 남아 있지 않습니다.
4. **동의 대기**: 게시, 답글, 리포스트, 삭제, 답글 숨기기 전에는 계정, 전체 본문, 미디어 URL, 모든 파라미터를 보여 줍니다. 단순 조회는 확인이 필요 없습니다.
5. **실행과 결과 보고**: 성공하면 게시물 ID와 URL을 알려 주고, 실패하면 원인과 해결 방법을 설명합니다.

대행 모드에는 Python 3.8 이상이 필요하고, AI 도구가 터미널 명령을 실행할 수 있어야 합니다. Claude 앱은 기본적으로 Threads API에 접속할 수 없으므로, Claude가 명령어를 준비하면 내 컴퓨터에서 직접 실행합니다.

### 게시물 임베드

- "Threads 임베드 코드를 innerHTML로 넣었는데 'Threads에서 보기' 링크 상자만 보여요. 어떻게 고치죠?"
- "엄선한 게시물 60개를 보여 주는 페이지를 만들고, 삭제된 게시물이 있는지 매주 자동으로 확인해 줘."

Claude는 이렇게 처리합니다.

- **임베드 코드 가져오기**: oEmbed를 쓰거나(토큰 불필요, 게시물과 프로필 모두 가능, 라이트·다크·자동 선택), 검증된 URL로 임베드 마크업을 만듭니다. `threads.com/share/` 공유 링크는 먼저 oEmbed로 게시물 URL로 바꿉니다.
- **로드**: embed.js는 페이지에서 한 번만 로드하고, 게시물을 추가한 뒤 `window.instgrm.Embeds.process()`를 호출합니다. CSP에서 `https://www.threads.com`을 허용해야 한다는 점도 알려 줍니다.
- **embed.js를 로드할 수 없을 때**(엄격한 CSP, Chrome 확장 프로그램 페이지): iframe으로 `/embed/`를 직접 임베드하고, 임베드 페이지가 보고하는 높이에 맞춰 크기를 조정합니다.
- **대량 임베드**: 화면 근처의 게시물만 순서대로 불러와 레이트 리밋을 피하고, 실패한 게시물은 원문 링크가 있는 대체 카드로 바꿉니다.
- **게시물이 남아 있는지 확인**: oEmbed를 주기적으로 호출하고, `code 24`(Media Not Found)가 돌아올 때만 삭제합니다. 삭제된 게시물은 페이지에서는 로드에 성공한 것처럼 보이므로 이 방법으로만 찾을 수 있습니다.

### 설치하면 달라지는 점

많은 규칙이 문서의 세부 사항에 숨어 있습니다. 테스트에서 스킬이 없는 Claude는 아래와 같은 실수를 했고, 스킬을 설치한 뒤에는 다시 나타나지 않았습니다.

| 스킬 없음 | 실제 규칙 |
|---|---|
| 고스트 게시물에 투표를 붙일 수 있는지 확신하지 못하고 "일단 보내 보자"고 권함 | 고스트 게시물은 텍스트 스포일러만 지원 |
| `profile_lookup`은 팔로워 1,000명 이상인 계정만 조회된다고 함 | 2025년 11월부터 기준이 100명으로 낮아짐 |
| 중첩 답글을 먼저 숨기고, 실패하면 상위 답글을 처리 | 최상위 답글만 숨길 수 있고, 아래 스레드 전체가 함께 숨겨짐 |
| 페이지네이션에서 `paging.next`만 확인 | 게시물 목록 응답에는 이 필드가 없어 첫 페이지만 가져옴 |
| embed.js가 한 번만 훑는다고 생각해 게시물마다 iframe으로 감쌈 | 게시물을 추가한 뒤 `window.instgrm.Embeds.process()`를 호출하면 다시 훑음 |
| `/embed/`가 `MEASURE` 메시지로 높이를 보고하길 기다려 하나도 받지 못함 | 임베드 페이지는 순수 숫자를 보냄 |
| Threads API로는 Instagram 스토리에 함께 공유할 수 없다고 함 | `crossreshare_to_ig=true`를 보내면 되고, 다크 모드에는 `crossreshare_to_ig_dark_mode=true`도 추가 |
| 트렌드 토픽 API를 몰라 키워드 검색으로 대신함 | Trending Topics API는 앱 토큰으로 호출하며 대만도 지원 |

스킬은 공식 예제 중 그대로 따라 하면 안 되는 부분도 짚어 줍니다. 문서가 불분명하거나 서로 모순될 때는 임의로 가정하지 않고 사실대로 설명합니다.

## 설정

| 환경 변수 | 용도 | 기본값 |
|---|---|---|
| `THREADS_ACCESS_TOKEN` | 대행 모드와 참조 클라이언트가 쓰는 Threads 사용자 토큰 | 없음, 대행 모드에서는 필수 |
| `THREADS_APP_ID`, `THREADS_APP_SECRET` | 개발 모드에서 생성한 OAuth·토큰 교환 코드가 읽는 Threads App ID와 시크릿(Facebook 쪽 값이 아님) | 없음 |
| `THREADS_API_BASE` | 참조 클라이언트가 호출하는 API 주소 | `https://graph.threads.net/v1.0` |

토큰 설정(택 1):

- macOS/Linux: AI 도구를 실행하기 전에 `export THREADS_ACCESS_TOKEN="<토큰>"` 실행
- Windows PowerShell: AI 도구를 실행하기 전에 `$env:THREADS_ACCESS_TOKEN="<토큰>"` 실행
- 프로젝트 폴더의 `.env`에 `THREADS_ACCESS_TOKEN=<토큰>` 한 줄을 적고, `.env`를 `.gitignore`에 추가

스킬은 Claude가 토큰을 환경 변수를 통해서만 명령에 전달하도록 하며, 대화나 코드, commit에는 남기지 않게 합니다.

### 토큰과 권한 받기

Claude에게 "Threads API access token은 어떻게 받나요?"라고 물어보면 Meta App 생성(사용 사례는 "Access the Threads API" 선택), 계정을 Threads 테스터로 추가, OAuth 흐름 진행, 유효 기간 약 60일의 장기 토큰으로 교환하는 과정까지 안내해 줍니다. 테스트 단계에서는 Graph API Explorer로 생성할 수도 있습니다.

| 작업 | 권한 |
|---|---|
| 모든 호출 | `threads_basic` |
| 게시 | `threads_content_publish` |
| 답글 작성, 답글 숨기기, 답글 검토 | `threads_manage_replies`(답글 작성에는 `threads_content_publish`도 필요) |
| 답글 읽기 | `threads_read_replies` |
| 인사이트 조회 | `threads_manage_insights` |
| 게시물 삭제 | `threads_delete` |
| 키워드·토픽 태그 검색 | `threads_keyword_search` |
| 멘션 | `threads_manage_mentions` |
| 위치 검색과 태그 | `threads_location_tagging` |
| 공개 계정 조회 | `threads_profile_discovery` |
| Instagram 스토리에 함께 공유 | `threads_share_to_instagram` |
| 트렌드 토픽(Trending Topics) | 권한이 아님: 앱에 "Threads Trending Topics" 기능을 신청하고 앱 토큰으로 호출 |

App Review를 통과하기 전에는 권한을 앱의 테스터 계정에만 쓸 수 있고(본인 계정도 추가해야 함), 일부 결과도 제한됩니다. 예를 들어 키워드 검색에서는 내 게시물만 검색됩니다.

## 스킬 내용

스킬 본체는 [`threads-api/SKILL.md`](threads-api/SKILL.md)이며, 총 14개 섹션으로 구성되어 있습니다.

| 섹션 | 내용 |
|---|---|
| 1 | 핵심 개념: API 주소, 2단계 게시, container ID와 media ID의 차이 |
| 2–3 | 개발 모드, 대행 모드의 작업 흐름 |
| 4 | 게시: 게시물 유형별 흐름과 연속 게시, 파라미터, 기능 호환성, 글자 수와 미디어 사양 |
| 5 | 읽기와 검색: 프로필, 게시물, 멘션, 키워드, 위치, 트렌드 토픽, 페이지네이션 |
| 6 | 답글과 답글 관리 |
| 7 | 인사이트(Insights), 내 최근 게시물의 중앙값과 비교 |
| 8 | 권한, 토큰 받기, App Review, OAuth, 토큰 갱신 |
| 9 | 할당량과 레이트 리밋 |
| 10 | Webhook: 검증, 서명, 실제로 도착하는 데이터 형식, 중복 제거 |
| 11 | 게시물과 프로필 임베드(자세한 내용은 [`references/embedding.md`](threads-api/references/embedding.md), 필요할 때만 읽음), Web Intents |
| 12 | 문제 해결: 자주 발생하는 오류의 원인과 해결 방법 |
| 13 | 공식 예제 중 그대로 따라 하면 안 되는 부분 |
| 14 | 참조 클라이언트 사용법과 spec 예시 |

*(practice)* 표시는 엔지니어링 권장 사항, *(observed)* 표시는 실측 결과이며, 나머지는 모두 공식 문서에 근거합니다.

## 참조 클라이언트

[`threads_client.py`](threads-api/scripts/threads_client.py)는 Python 표준 라이브러리만 사용하므로 패키지를 설치할 필요가 없습니다. 대행 모드에서는 Claude가 직접 실행하고, 개발 모드에서는 이 로직을 프로젝트의 언어로 다시 작성합니다.

직접 쓰려면 저장소 루트에서 `python3 threads-api/scripts/threads_client.py <명령>`를 실행하세요(Windows에서는 `python`).

| 명령 | 동작 |
|---|---|
| `get me fields=id,username` | 계정 확인 |
| `report limit=30` | 최근 게시물의 성과와 중앙값 표시 |
| `check spec.json` | 로컬에서 내용만 검사, API 호출 없음 |
| `publish spec.json` | 검사, container 생성, 처리 완료 대기, 게시 후 URL 출력 |
| `delete <media-id>` | 게시물 삭제, 되돌릴 수 없음 |
| `refresh` | `.env`의 장기 토큰 갱신, 토큰은 출력하지 않음 |

`spec.json`에는 container 파라미터를 넣습니다. 예를 들어 투표가 붙은 게시물은 다음과 같습니다.

```json
{"media_type": "TEXT", "text": "라이트 로스트 vs 다크 로스트?", "poll_attachment": {"option_a": "라이트", "option_b": "다크"}}
```

spec 목록으로 쓰면 연속 게시물이 됩니다. `publish`는 container ID를 `spec.json.containers.json`에 기록하므로, 중단된 뒤 같은 줄을 다시 실행하면 이어서 진행하며 중복 게시하지 않습니다. 같은 내용을 다시 올리려면 먼저 이 파일을 삭제하세요.

## 테스트 결과

같은 모델로 "스킬 있음"과 "스킬 없음"을 비교했습니다. 각 문제를 두 설정에서 한 번씩 실행하고, 답변에 참여하지 않은 채점자가 항목별로 판정했습니다. 총 열한 라운드, 16개 문제이며 라운드 사이마다 채점 의견을 반영해 스킬을 수정했습니다.

| 항목 | 스킬 있음 | 스킬 없음 |
|---|---|---|
| 라운드별 평균 통과율 | 모든 라운드에서 100% | 25%–87% |
| 7라운드: 웹 없이 10개 문제 모두 다시 실행 | 77개 항목 모두 통과 | 평균 77% |
| 8, 9라운드: 공식 문서에 없는 임베드 동작 | 모두 통과 | 40% 정도 |
| 11라운드: 1.8에서 동기화한 새 내용과 트렌드 토픽 API | 20개 항목 모두 통과 | 평균 26% |

스킬이 없을 때의 감점은 거의 모두 코드를 못 짜서가 아니라 문서에 있는 규칙을 몰라서 생겼습니다. 문제마다 설정별로 한 번씩만 실행했으므로 수치는 경향 정도로만 봐 주세요. 문제별 점수와 감점 원인은 [benchmark 요약](evals/BENCHMARK_ko.md)을, 문제와 항목별 판정은 [`evals/`](evals/)를 참고하세요.

## 알려진 제한 사항

- 내장 클라이언트는 모의 API에서만 테스트했고 실제 계정으로 게시해 보지 않았으며, 평가는 Claude에서만 진행했습니다.
- 공식 문서에는 서로 모순되거나 불분명한 부분이 몇 군데 있습니다. 예를 들어 oEmbed에 토큰이 필요한지, 고스트 게시물에 지원하지 않는 기능을 붙이면 오류가 나는지 무시되는지, webhook에 App Review가 필요한지 등입니다.
- embed.js의 로딩 동작과 높이 보고는 공식 문서에 없습니다. 2026년 10–11월의 실측과 실제 프로젝트 두 개에 근거하며, Meta가 언제든 바꿀 수 있습니다.
- Webhook의 `values`가 배열이고 서명에 Threads 앱 시크릿을 쓴다는 점은 공개 프로젝트 두 곳이 받은 실제 알림에 근거하며, 공식 예시와 다릅니다. `mentions`와 `delete`는 아직 실제 사례를 확인하지 못했습니다.
- 평가에서 아직 다루지 않은 내용:
  - 1.6, 1.7: `is_made_with_ai`, 프로필 임베드, `theme`, 높이 0의 원인과 재시도, 이미지 축소 규칙.
  - 1.8: `Authorization` 헤더, 위치 검색.
  - 1.9: 공유 링크. oEmbed와 embed.js로만 실제로 시험했습니다.
  - 1.10: `refresh`, `exchange`, 예약 게시, 토큰을 받는 순서.
- Trending Topics API와 1.8의 새 내용(Instagram 스토리 공유 규칙 등)은 문서만 보고 정리했으며, 아직 실제로 호출해 보지 않았습니다.
- 1.10은 1.9와 4개 문제로만 비교했습니다(문제당 버전별 1회). 1.10은 34개 항목을 모두 통과했고 1.9는 32개를 통과했습니다. 스킬 없이 실행한 결과가 없어 위 표에는 넣지 않았습니다.
- Meta는 changelog에 기록하지 않고 문서를 고치기도 합니다(최신 항목은 여전히 2026-08-18). 2026-12-25 이후의 변경 사항은 [공식 문서](https://developers.facebook.com/documentation/threads/changelog)를 따르세요.
- 공식 문서에 따르면 2027-03-22부터는 공개 상태이면서 만 18세 이상인 계정만 Threads API를 쓸 수 있습니다. 그 밖의 세부 내용은 없습니다.
- Meta가 공식 Threads MCP server를 준비하고 있습니다. 2026-12-25 기준 [문서 목록](https://developers.facebook.com/documentation/mcp/llms.txt)의 8개 페이지는 아직 제목만 있습니다.
- Threads 광고(Marketing API에 속함)는 다루지 않습니다.

## 기여하기

규칙 오류 제보, 실수하기 쉬운 지점 추가, 사이트 개선 모두 환영합니다. 절차는 [기여 가이드](.github/CONTRIBUTING_ko.md)를 참고하시고, [행동 강령](.github/i18n/CODE_OF_CONDUCT_ko.md)을 지켜 주세요. 보안 취약점은 [보안 정책](.github/SECURITY_ko.md)에 따라 비공개로 제보해 주세요. 사이트의 접근성은 [접근성 선언문](.github/ACCESSIBILITY_ko.md)을 참고하세요.

## 라이선스

[MIT](LICENSE)
