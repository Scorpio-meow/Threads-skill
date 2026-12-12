## 변경 내용

<!-- 무엇을 왜 바꿨는지 적어 주세요. 관련 issue가 있으면 Closes #번호를 적어 주세요. -->

## 변경 범위

- [ ] 스킬 내용(`threads-api/SKILL.md`, `threads-api/scripts/`)
- [ ] 평가(`evals/`)
- [ ] 소개 사이트(`docs/`)
- [ ] 문서(README, CHANGELOG, `.github/` 등)

## 근거

<!-- 스킬 내용을 바꿀 때는 공식 문서나 changelog 링크를 첨부해 주세요. 실측 결과라면 토큰을 지운 요청과 응답을 첨부해 주세요. -->

## 테스트 방법

<!-- 실행한 명령. 스킬 내용을 바꿨다면 변경 전후 평가 통과 수. -->

## 체크리스트

<!-- 해당하지 않는 항목은 지우거나 이유를 적어 주세요. -->

- [ ] 공식 문서에 근거한 내용은 원래 의미대로 적었고, 엔지니어링 권장 사항에는 *(practice)*, 실측 결과에는 *(observed)*를 붙였다
- [ ] 스킬 내용을 바꿨다: `evals/evals.json`과 `evals/` 아래의 문제 폴더에 따라 "스킬 있음 vs 스킬 없음" 비교를 다시 실행하고 `evals/BENCHMARK*.md`와 `evals/benchmark.json`을 업데이트했다
- [ ] `check()`를 바꿨다: `docs/assets/js/client.js`도 함께 수정했고, `docs/_src`에서 `bun run test`를 실행해 같은 spec에 대한 결과가 양쪽에서 같다
- [ ] 사이트, 스킬 버전, 평가 결과, README 설치 명령을 바꿨다: `docs/_src`에서 `bun run build`를 실행하고 생성된 페이지도 커밋했다
- [ ] 4개 언어 버전을 모두 업데이트했거나, 번역 도움이 필요한 부분을 위에 적었다
- [ ] `CHANGELOG.md`의 `[Unreleased]` 항목에 기록했다
- [ ] 문서를 추가하거나 옮겼다면 `docs/llms.txt`를 업데이트했다
- [ ] 토큰, App 시크릿, 기타 개인 정보를 넣지 않았다
