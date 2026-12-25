# 기여 가이드

[繁體中文](/.github/CONTRIBUTING.md) | [English](/.github/CONTRIBUTING_en.md) | [日本語](/.github/CONTRIBUTING_ja.md) | **한국어**

도와주셔서 고맙습니다! 이 프로젝트는 AI 어시스턴트용 스킬(`threads-api/SKILL.md`), 평가 데이터, 소개 사이트의 세 부분으로 이루어져 있습니다. 참여하기 전에 [행동 강령](/.github/i18n/CODE_OF_CONDUCT_ko.md)을 읽어 주세요.

## 도울 수 있는 곳

| 하고 싶은 일 | 방법 |
|---|---|
| 스킬 내용이 Meta 공식 문서나 API의 실제 동작과 다르거나, 규칙이 빠져 있음 | issue를 열고 "규칙 오류·누락·오래된 정보"를 선택 |
| 설치에 실패했거나, 스킬이 활성화되지 않거나, 스킬을 설치했는데도 AI 어시스턴트가 틀림 | issue를 열고 "스킬 사용 문제"를 선택. 이런 제보는 새 평가 문제로 이어지는 경우가 많습니다 |
| 소개 사이트의 오타, 번역, 레이아웃, 접근성 문제 | issue를 열고 "사이트 문제"를 선택 |
| 사용법 질문, 새 기능 아이디어 | [Discussions](https://github.com/Scorpio-meow/Threads-skill/discussions) |
| 보안 취약점 | 공개하지 말고 [보안 정책](/.github/SECURITY_ko.md)에 따라 비공개로 제보 |

issue와 PR은 번체 중국어, 영어, 일본어, 한국어 중 어느 언어로 써도 됩니다. 어디에 글을 쓰든 토큰, App 시크릿, 개인 정보는 (본인 것을 포함해) 올리지 마세요.

## 프로젝트 구성

| 경로 | 내용 |
|---|---|
| [`threads-api/SKILL.md`](/threads-api/SKILL.md) | 스킬 본체. 영어, 총 14개 섹션 |
| [`threads-api/scripts/threads_client.py`](/threads-api/scripts/threads_client.py) | 참고 클라이언트. 사용법은 SKILL.md 14절 |
| [`threads-api/references/embedding.md`](/threads-api/references/embedding.md) | 임베드 세부 내용(11.1–11.3절). 영어. AI가 필요할 때만 읽음 |
| [`evals/`](/evals/) | 평가. 1–13번 문제는 `evals.json`에 있고, 14번 문제부터는 문제마다 폴더 하나(`prompt.md`, `case.yaml`, `graders/`). `BENCHMARK*.md`는 요약(4개 언어), `benchmark.json`은 항목별 판정 |
| [`docs/`](/docs/) | 소개 사이트. [`.github/workflows/pages.yml`](/.github/workflows/pages.yml)이 GitHub Pages로 배포(`docs/_src` 제외). `sitemap.xml`은 배포할 때 만들며 저장소에는 두지 않음 |
| `README*.md` | 프로젝트 설명(4개 언어) |
| `INSTALL*.md` | 설치 가이드(4개 언어) |
| [`CHANGELOG.md`](/CHANGELOG.md) | 변경 이력(번체 중국어만) |
| [`.github/`](/.github/) | 커뮤니티 파일(기여 가이드, 행동 강령, 보안 정책, 접근성 선언문, 도움 받기, 각각 4개 언어), issue 양식과 PR 템플릿. `.github/`에 행동 강령이 여러 개 있으면 GitHub가 번체 중국어 버전을 보여 준다는 보장이 없어서, 행동 강령의 영어·일본어·한국어 버전은 `i18n/`에 둠 |

## 스킬 수정하기

- `threads-api/SKILL.md`를 직접 수정하고, 영어로 작성하세요.
- 공식 문서에 근거한 내용은 원래 의미대로 적으세요. 문서에 없는 엔지니어링 경험에 따른 권장 사항에는 *(practice)*를, 문서에는 없지만 실제 테스트에서 확인한 동작에는 *(observed)*를 붙이고 확인한 연월도 적어 주세요.
- 공식 문서끼리 서로 맞지 않거나 분명하지 않은 부분은 추측으로 채우지 말고 그대로 적으세요.
- 참고 클라이언트 `threads-api/scripts/threads_client.py`는 Python 표준 라이브러리만 사용하며, Python 3.8 이상에서 동작해야 합니다. 명령어나 spec 형식을 바꾸면 14절의 사용법도 함께 고치세요.
- 사이트의 "보내기 전에 먼저 검사"는 `threads_client.py`의 `check()`를 JS로 옮긴 것([`docs/assets/js/client.js`](/docs/assets/js/client.js))입니다. `check()`를 바꾸면 JS 버전도 함께 수정하고, `docs/_src`에서 `PYTHON`(Python 3.8 이상 인터프리터)을 설정하고 `bun run test`를 실행해 같은 spec에 대해 오류, 경고, 글자 수, 링크 수가 양쪽에서 같게 나오는지 확인하세요. 새 검사의 케이스는 [`check-parity.test.ts`](/docs/_src/test/check-parity.test.ts)에 추가하세요.
- 스킬 내용(`scripts/` 포함)을 바꾸면 SKILL.md 프런트매터의 `metadata.version`을 올리세요(예: 1.1 → 1.2). 변경 이력과 Agensi에서도 같은 번호를 씁니다.

## 평가 다시 실행하기

- 스킬 내용을 바꾼 뒤에는 Anthropic의 skill-creator 스킬로 "스킬 있음 vs 스킬 없음" 비교(`evals/evals.json`과 `evals/` 아래의 문제 폴더)를 다시 실행해 성능이 떨어지지 않았는지 확인하고, `evals/BENCHMARK*.md`와 `evals/benchmark.json`을 업데이트하세요.
- 새로 실수하기 쉬운 지점을 발견하면 skill-creator 형식으로 `evals/<문제 이름>/`에 문제를 추가하세요. 체크 항목은 하나에 파일 하나씩 두고, 모두 통과 여부를 하나씩 판정할 수 있어야 합니다.
- 테스트 결과가 바뀌면 README의 "테스트 결과", README 상단의 평가 라운드 수 배지, 사이트의 평가 수치도 업데이트하세요.

## 사이트 수정하기

- 네 언어의 페이지(`docs/index.html`, `docs/en/`, `docs/ja/`, `docs/ko/`)는 [`docs/_src`](/docs/_src/)의 빌드 스크립트가 만듭니다. 이 HTML은 직접 고치지 마세요. 템플릿이나 텍스트를 바꾼 뒤 `docs/_src`에서 `bun install`, 이어서 `bun run build`를 실행하고, 생성된 파일도 함께 커밋하세요.
- 빌드에는 환경 변수 `PYTHON`이 필요합니다. `threads_client.py check`를 실행할 Python 3.8 이상 인터프리터입니다.
- 텍스트는 `docs/_src/site/strings/{zh,en,ja,ko}.json`, 레이아웃은 `docs/_src/site/page.ts`와 `sections.ts`, 스타일과 스크립트는 `docs/assets/css/site.css`와 `docs/assets/js/site.js`에 있습니다. 네 언어 파일의 키는 같아야 하며, 빠지거나 남는 키가 있으면 빌드가 실패합니다.
- 버전, 문서 동기화 날짜, 평가 결과, 라운드별 통과율, 설치 명령은 빌드할 때 SKILL.md, CHANGELOG.md, `evals/benchmark.json`, `evals/BENCHMARK*.md`, README에서 읽어 옵니다. 이 파일들이 바뀌면 다시 빌드하세요. "최근 업데이트" 목록은 직접 쓰며, 버전은 CHANGELOG의 최신 버전과 같아야 합니다. 다르면 빌드가 실패합니다. 공식 문서를 다시 동기화하면 README 상단의 "docs synced" 배지 날짜도 바꾸세요.
- 첫 화면 대화의 검사 결과는 빌드할 때 실제로 `threads_client.py check`를 실행해 얻은 것입니다. 보내기 전 검사의 기본 내용도 Python과 JS로 각각 검사하며, 결과가 다르면 빌드가 실패합니다.
- 공유용 OG 이미지는 `CHROME_PATH=<Chrome 또는 Chromium 실행 파일> bun run og`로, 로고와 파비콘은 `bun run logo`로 만듭니다.
- 미리 보려면 저장소 루트에서 `bunx serve docs`를 실행하세요.
- 사이트를 수정할 때 [ACCESSIBILITY.md](/.github/ACCESSIBILITY_ko.md)에 적힌 지원 항목이 후퇴하지 않게 해 주세요.

## 문서와 번역

- README, 설치 가이드, benchmark 요약, 이 가이드, 행동 강령, 보안 정책, 접근성 선언문, 도움 받기, issue 양식, PR 템플릿은 번체 중국어, 영어, 일본어, 한국어 네 가지 버전이 있으니 수정할 때 모두 업데이트해 주세요. 쓸 수 없는 언어가 있으면 PR에 적어 주시면 메인테이너가 번역을 돕겠습니다.
- 변경 사항은 [CHANGELOG.md](/CHANGELOG.md)의 `[Unreleased]` 항목에 본문은 번체 중국어로만 기록하세요.
- 문서를 추가하거나 옮기면 [`docs/llms.txt`](/docs/llms.txt)의 링크도 업데이트하세요.

## 풀 리퀘스트 제출하기

1. 저장소를 fork하고 `main`에서 새 브랜치를 만드세요.
2. PR 하나에는 변경 하나만 담아 주세요. 스킬 내용을 바꿀 때는 공식 문서나 changelog 링크를 PR에 첨부하고, 실측 결과라면 토큰을 지운 요청과 응답을 첨부하세요.
3. 커밋 메시지는 [Conventional Commits](https://www.conventionalcommits.org/ko/v1.0.0/) 형식을 따르세요. 예: `docs: 설치 안내 업데이트`, `feat(site): 일본어 전환 추가`.
4. PR 템플릿의 체크리스트를 하나씩 확인한 뒤 보내 주세요.

## 라이선스

기여한 내용은 이 프로젝트의 [MIT 라이선스](/LICENSE)로 공개됩니다.
