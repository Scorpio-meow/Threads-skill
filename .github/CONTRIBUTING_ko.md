# 기여 가이드

[繁體中文](/.github/CONTRIBUTING.md) | [English](/.github/CONTRIBUTING_en.md) | [日本語](/.github/CONTRIBUTING_ja.md) | **한국어**

도와주셔서 고맙습니다! 참여하기 전에 [행동 강령](/.github/i18n/CODE_OF_CONDUCT_ko.md)을 읽어 주세요.

## 도울 수 있는 곳

| 하고 싶은 일 | 방법 |
|---|---|
| 스킬 내용이 Meta 공식 문서나 API의 실제 동작과 다르거나, 규칙이 빠져 있음 | issue를 열고 "규칙 오류·누락·오래된 정보"를 선택 |
| 설치에 실패했거나, 스킬이 활성화되지 않거나, 스킬을 설치했는데도 AI 어시스턴트가 틀림 | issue를 열고 "스킬 사용 문제"를 선택 |
| 소개 사이트의 오타, 번역, 레이아웃, 접근성 문제 | issue를 열고 "사이트 문제"를 선택 |
| 사용법 질문, 새 기능 아이디어 | [Discussions](https://github.com/Scorpio-meow/Threads-skill/discussions) |
| 보안 취약점 | [보안 정책](/.github/SECURITY_ko.md)에 따라 비공개로 제보 |

issue와 PR은 번체 중국어, 영어, 일본어, 한국어 중 어느 언어로 써도 됩니다. 토큰, App 시크릿, 개인 정보는 본인 것을 포함해 올리지 마세요.

## 프로젝트 구성

| 경로 | 내용 |
|---|---|
| [`threads-api/SKILL.md`](/threads-api/SKILL.md) | 스킬 본체. 영어, 총 14개 섹션 |
| [`threads-api/scripts/threads_client.py`](/threads-api/scripts/threads_client.py) | 참조 클라이언트. 사용법은 SKILL.md 14절 |
| [`threads-api/references/embedding.md`](/threads-api/references/embedding.md) | 임베드 세부 내용(11.1–11.3절). 영어 |
| [`evals/`](/evals/) | 평가. 1–13번 문제는 `evals.json`에 있고, 14번 문제부터는 문제마다 폴더 하나(`prompt.md`, `case.yaml`, `graders/`). `BENCHMARK*.md`는 요약(4개 언어), `benchmark.json`은 항목별 판정 |
| [`docs/`](/docs/) | 소개 사이트. [`.github/workflows/pages.yml`](/.github/workflows/pages.yml)이 GitHub Pages로 배포(`docs/_src` 제외). `sitemap.xml`은 배포할 때 생성 |
| `README*.md` | 프로젝트 설명(4개 언어) |
| `INSTALL*.md` | 설치 가이드(4개 언어) |
| [`CHANGELOG.md`](/CHANGELOG.md) | 변경 이력(번체 중국어만) |
| [`.github/`](/.github/) | 커뮤니티 파일, issue 양식과 PR 템플릿(4개 언어). 행동 강령의 영어·일본어·한국어 버전은 `i18n/`에 두어야 GitHub가 번체 중국어 버전을 보여 줌 |

## 스킬 수정하기

- 내용은 영어로 작성하세요.
- 공식 문서에 근거한 내용은 원래 의미대로 적으세요. 문서에 없는 엔지니어링 권장 사항에는 *(practice)* 표시를, 실측으로 확인한 동작에는 *(observed)* 표시를 붙이고 연월을 적으세요.
- 공식 문서끼리 모순되거나 불분명한 부분은 추측하지 말고 그대로 적으세요.
- 참조 클라이언트는 Python 표준 라이브러리만 사용하며 Python 3.8 이상에서 동작해야 합니다. 명령이나 spec 형식을 바꾸면 14절도 함께 고치세요.
- 사이트의 "보내기 전에 먼저 검사"는 `threads_client.py`의 `check()`를 JS로 옮긴 것([`docs/assets/js/client.js`](/docs/assets/js/client.js))입니다. `check()`를 바꾸면 JS 버전도 수정하고 [`check-parity.test.ts`](/docs/_src/test/check-parity.test.ts)에 케이스를 추가한 뒤, `docs/_src`에서 `bun run test`를 실행해 양쪽 결과가 같은지 확인하세요.
- 스킬 내용(`scripts/` 포함)을 바꾸면 SKILL.md의 `metadata.version`을 올리세요. 변경 이력과 Agensi에서도 같은 번호를 씁니다.

## 평가 다시 실행하기

- 스킬 내용을 바꾼 뒤에는 Anthropic의 skill-creator 스킬로 "스킬 있음 vs 스킬 없음" 비교를 다시 실행해 성능이 떨어지지 않았는지 확인하고, `evals/BENCHMARK*.md`와 `evals/benchmark.json`을 업데이트하세요.
- 새로 실수하기 쉬운 지점을 발견하면 skill-creator 형식으로 `evals/<문제 이름>/`에 문제를 추가하세요. 모든 체크 항목은 통과 여부를 판정할 수 있어야 합니다.
- 결과가 바뀌면 README의 "테스트 결과"와 평가 라운드 수 배지도 업데이트하고 사이트를 다시 빌드하세요.

## 사이트 수정하기

- 네 언어의 페이지는 모두 [`docs/_src`](/docs/_src/)에서 생성하므로 HTML을 직접 고치지 마세요. 템플릿이나 텍스트를 바꾼 뒤 `docs/_src`에서 `bun install`과 `bun run build`를 실행하고, 생성된 파일도 함께 커밋하세요.
- 빌드와 테스트에는 환경 변수 `PYTHON`이 필요합니다. Python 3.8 이상 인터프리터를 지정하세요.
- 텍스트는 `docs/_src/site/strings/{zh,en,ja,ko}.json`, 레이아웃은 `docs/_src/site/page.ts`와 `sections.ts`, 스타일과 스크립트는 `docs/assets/css/site.css`와 `docs/assets/js/site.js`에 있습니다. 네 언어 파일의 키가 같지 않으면 빌드가 실패합니다.
- 버전, 동기화 날짜, 평가 결과, 설치 정보는 빌드할 때 SKILL.md, CHANGELOG.md, `evals/`, README와 INSTALL에서 읽어 오므로, 이 파일들이 바뀌면 다시 빌드하세요. "최근 업데이트"는 직접 쓰며, 버전 번호는 CHANGELOG의 최신 버전과 같아야 합니다.
- 공식 문서를 다시 동기화하면 README의 "docs synced" 배지 날짜도 바꾸세요.
- 공유용 OG 이미지는 `CHROME_PATH=<Chrome 또는 Chromium 실행 파일> bun run og`로, 로고와 파비콘은 `bun run logo`로 만듭니다.
- 미리 보기: 저장소 루트에서 `bunx serve docs`를 실행하세요.
- [접근성 선언문](/.github/ACCESSIBILITY_ko.md)에 적힌 지원 항목이 후퇴하지 않게 해 주세요.

## 문서와 번역

- CHANGELOG를 제외한 문서는 번체 중국어, 영어, 일본어, 한국어 네 가지 버전이 있으니 모두 업데이트해 주세요. 쓸 수 없는 언어는 PR에 적어 주시면 메인테이너가 번역을 돕겠습니다.
- 변경 사항은 [CHANGELOG.md](/CHANGELOG.md)의 `[Unreleased]` 항목에 번체 중국어로만 기록하세요.
- 문서를 추가하거나 옮기면 [`docs/llms.txt`](/docs/llms.txt)의 링크도 업데이트하세요.

## 풀 리퀘스트 제출하기

1. 저장소를 fork하고 `main`에서 새 브랜치를 만드세요.
2. PR 하나에는 변경 하나만 담아 주세요. 스킬 내용을 바꿀 때는 공식 문서 링크를 첨부하고, 실측 결과라면 토큰을 지운 요청과 응답을 첨부하세요.
3. 커밋 메시지는 [Conventional Commits](https://www.conventionalcommits.org/ko/v1.0.0/) 형식을 따르세요. 예: `docs: 설치 안내 업데이트`.
4. PR 템플릿의 체크리스트를 확인한 뒤 보내 주세요.

## 라이선스

기여한 내용은 이 프로젝트의 [MIT 라이선스](/LICENSE)로 공개됩니다.
