## What changed

<!-- What you changed and why. If there's a related issue, write Closes #number. -->

## Scope

- [ ] Skill content (`threads-api/SKILL.md`, `threads-api/scripts/`)
- [ ] Evals (`evals/`)
- [ ] Project site (`docs/`)
- [ ] Docs (README, CHANGELOG, `.github/` and so on)

## Source

<!-- When you change the skill's content, link the official docs or changelog; for live test results, include the request and response with the token removed. -->

## How was this tested

<!-- Commands you ran; if you changed the skill's content, the eval pass counts before and after. -->

## Checklist

<!-- Delete items that don't apply, or explain why. -->

- [ ] Content from the official docs keeps the original meaning; engineering advice is marked *(practice)* and live test results *(observed)*
- [ ] Skill content changed: reran the with-skill vs without-skill comparison against `evals/evals.json` and the task folders under `evals/` and updated `evals/BENCHMARK*.md` and `evals/benchmark.json`
- [ ] `check()` changed: updated `docs/assets/js/client.js` to match, ran `bun run test` in `docs/_src`, and both give the same results for the same specs
- [ ] Changed the site, the skill version, the eval results or the README install command: ran `bun run build` in `docs/_src` and committed the generated pages
- [ ] All four language versions are updated, or I noted above which parts need help with translation
- [ ] Recorded the change under `[Unreleased]` in `CHANGELOG.md`
- [ ] Added or moved documents: updated `docs/llms.txt`
- [ ] No tokens, app secrets or other personal data are included
