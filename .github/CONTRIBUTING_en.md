# Contributing Guide

[繁體中文](/.github/CONTRIBUTING.md) | **English** | [日本語](/.github/CONTRIBUTING_ja.md) | [한국어](/.github/CONTRIBUTING_ko.md)

Thanks for helping out! This project has three parts: the skill for AI assistants (`threads-api/SKILL.md`), the evaluation data, and the project site. Please read the [Code of Conduct](/.github/i18n/CODE_OF_CONDUCT_en.md) before you take part.

## Ways to help

| What you want to do | How |
|---|---|
| The skill disagrees with Meta's official docs or the API's actual behavior, or a rule is missing | Open an issue with “Wrong, outdated or missing rule” |
| Installation failed, the skill didn't activate, or the assistant still gets things wrong with the skill installed | Open an issue with “Problem using the skill”; reports like these often become new eval tasks |
| Typos, translations, layout or accessibility problems on the project site | Open an issue with “Project site issue” |
| Usage questions and feature ideas | [Discussions](https://github.com/Scorpio-meow/Threads-skill/discussions) |
| Security vulnerabilities | Don't post them publicly; report them privately as described in the [Security Policy](/.github/SECURITY_en.md) |

You can write issues and PRs in Traditional Chinese, English, Japanese or Korean. Wherever you post, never include access tokens, app secrets or any personal data, including your own.

## Project structure

| Path | Contents |
|---|---|
| [`threads-api/SKILL.md`](/threads-api/SKILL.md) | The skill itself, in English, 14 sections |
| [`threads-api/scripts/threads_client.py`](/threads-api/scripts/threads_client.py) | The reference client; section 14 of SKILL.md explains how to run it |
| [`threads-api/references/embedding.md`](/threads-api/references/embedding.md) | Embedding details (sections 11.1–11.3), in English; the AI reads it only when needed |
| [`evals/`](/evals/) | Evals: tasks 1–13 are in `evals.json`, and from task 14 on each task has its own folder (`prompt.md`, `case.yaml`, `graders/`); `BENCHMARK*.md` is the summary (four languages), and `benchmark.json` holds the per-check verdicts |
| [`docs/`](/docs/) | Project site, deployed to GitHub Pages by [`.github/workflows/pages.yml`](/.github/workflows/pages.yml) (without `docs/_src`); `sitemap.xml` is generated at deploy time and isn't kept in the repo |
| `README*.md` | Project overview (four languages) |
| `INSTALL*.md` | Installation guide (four languages) |
| [`CHANGELOG.md`](/CHANGELOG.md) | Change history (Traditional Chinese only) |
| [`.github/`](/.github/) | Community files (contributing guide, the Code of Conduct, the Security Policy, the Accessibility Statement and the support page, each in four languages), issue forms and PR templates. The English, Japanese and Korean Code of Conduct live in `i18n/`, because GitHub doesn't always show the Traditional Chinese one when `.github/` holds more than one Code of Conduct |

## Changing the skill

- Edit `threads-api/SKILL.md` directly and write in English.
- Keep content from the official docs faithful to the original meaning. Mark engineering advice the docs don't cover as *(practice)*, and behavior you observed in live tests but the docs don't mention as *(observed)*, with the year and month of the observation.
- When the official docs contradict themselves or are unclear, say so plainly instead of guessing.
- The reference client `threads-api/scripts/threads_client.py` uses only the Python standard library and must run on Python 3.8 or later. When you change its commands or spec format, update the usage in section 14 too.
- The site's “Check before you send” is a JS port of `check()` in `threads_client.py` ([`docs/assets/js/client.js`](/docs/assets/js/client.js)). When you change `check()`, update the JS port too, then run `bun run test` in `docs/_src` with `PYTHON` set to a Python 3.8+ interpreter to confirm that both return the same errors, warnings, character counts and link counts for the same specs. Add cases for new checks to [`check-parity.test.ts`](/docs/_src/test/check-parity.test.ts).
- When you change the skill's content (`scripts/` included), raise `metadata.version` in the SKILL.md frontmatter (for example 1.1 → 1.2); the changelog and Agensi use the same number.

## Rerunning the evals

- After changing the skill's content, use Anthropic's skill-creator skill to rerun the with-skill vs without-skill comparison (`evals/evals.json` and the task folders under `evals/`), confirm nothing regressed, then update `evals/BENCHMARK*.md` and `evals/benchmark.json`.
- If you find a new common pitfall, add a task under `evals/<task-name>/` in skill-creator's format, with one file per checklist item, each of which can be judged pass or fail.
- When the results change, update the “Test results” section of the README, the benchmark rounds badge at the top of the README and the benchmark figures on the site as well.

## Changing the site

- The pages in all four languages (`docs/index.html`, `docs/en/`, `docs/ja/`, `docs/ko/`) are generated by the build script in [`docs/_src`](/docs/_src/), so don't edit that HTML by hand. After changing the templates or text, run `bun install` and then `bun run build` in `docs/_src`, and commit the generated files.
- The build needs the `PYTHON` environment variable: a Python 3.8+ interpreter used to run `threads_client.py check`.
- Text lives in `docs/_src/site/strings/{zh,en,ja,ko}.json`, layout in `docs/_src/site/page.ts` and `sections.ts`, and styles and scripts in `docs/assets/css/site.css` and `docs/assets/js/site.js`. The four language files must have the same keys; a missing or extra key fails the build.
- The version, docs sync date, eval results, per-round pass rates and install command are read at build time from SKILL.md, CHANGELOG.md, `evals/benchmark.json`, `evals/BENCHMARK*.md` and the README, so rebuild when those files change. The “Latest update” list is written by hand; its version must match the newest CHANGELOG entry or the build fails. When you re-sync the official docs, also update the date on the “docs synced” badge at the top of the README.
- The check result in the hero conversation comes from actually running `threads_client.py check` at build time, and the checker's default content is checked by both Python and JS; the build fails if they disagree.
- Generate the share (OG) images with `CHROME_PATH=<Chrome or Chromium executable> bun run og`, and the logo and favicons with `bun run logo`.
- To preview, run `bunx serve docs` from the repository root.
- Don't let any of the support listed in [ACCESSIBILITY.md](/.github/ACCESSIBILITY_en.md) regress when you change the site.

## Docs and translations

- The README, installation guide, benchmark summary, this guide, the Code of Conduct, the Security Policy, the Accessibility Statement, the support page, the issue forms and the PR templates each exist in Traditional Chinese, English, Japanese and Korean; please update every version. If you can't write one of the languages, say so in the PR and the maintainer will help with the translation.
- Record your changes under `[Unreleased]` in [CHANGELOG.md](/CHANGELOG.md), in Traditional Chinese only.
- When you add or move documents, update the links in [`docs/llms.txt`](/docs/llms.txt).

## Submitting a PR

1. Fork the repository and create a branch from `main`.
2. Keep each PR to one change. When you change the skill's content, link the official docs or changelog in the PR; for live test results, include the request and response with the token removed.
3. Follow the [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) format for commit messages, for example `docs: update install guide` or `feat(site): add Japanese switch`.
4. Work through the checklist in the PR template before you submit.

## License

Your contributions are released under the project's [MIT License](/LICENSE).
