# Security Policy

[繁體中文](https://github.com/Scorpio-meow/Threads-skill/blob/HEAD/.github/SECURITY.md) | **English** | [日本語](https://github.com/Scorpio-meow/Threads-skill/blob/HEAD/.github/SECURITY_ja.md) | [한국어](https://github.com/Scorpio-meow/Threads-skill/blob/HEAD/.github/SECURITY_ko.md)

## Supported versions

Only the latest version (the `main` branch) gets fixes. If you're on an older version, please update first (see the [installation guide](https://github.com/Scorpio-meow/Threads-skill/blob/HEAD/INSTALL_en.md#updating-and-removing)).

## Reporting a vulnerability

**Please don't disclose vulnerability details publicly.** Report privately through one of these channels:

1. **GitHub private reporting (preferred)**: go to the repository's **Security** tab and click **Report a vulnerability**, or open the [reporting form](https://github.com/Scorpio-meow/Threads-skill/security/advisories/new) directly. Only you and the maintainer can see it.
2. **Email**: if you can't use GitHub, write to [yao921024@gmail.com](mailto:yao921024@gmail.com) with a subject starting with `[Security] Threads-skill`. Email isn't end-to-end encrypted, so start with a short summary and send the details after you get a reply.

Please include as much of the following as you can:

- The affected file and passage, for example which section of SKILL.md
- Steps to reproduce: the AI tool, the model and your prompt
- The possible impact
- A suggested fix (optional)

Use fake values when you need an example; don't include real tokens, app secrets or anyone else's data.

## Response process and timelines

This project is maintained by one person and has no bug bounty.

| Stage | Timeline |
|---|---|
| Acknowledge and first reply | Within 14 days of the report |
| Public disclosure | When the fix is released, and no later than 90 days after the report |

1. **Acknowledge**: share an initial assessment; later progress is posted in the same report.
2. **Assess**: confirm the impact and severity; if it isn't a vulnerability, explain why.
3. **Fix**: discuss it with you in a private GitHub Security Advisory, where you can also submit a fix on a private fork.
4. **Release**: merge into `main`, publish the Advisory, request a CVE ID when applicable, and record it in [CHANGELOG.md](https://github.com/Scorpio-meow/Threads-skill/blob/HEAD/CHANGELOG.md). You'll be credited if you wish.

Please don't disclose details before the fix is released. If a fix can't be ready within 90 days, the maintainer will explain why before the deadline and agree on a new disclosure date with you.

## Scope

### In scope

- Instructions in the skill that make an AI assistant leak a token or app secret, for example into the chat, code, logs or commits.
- Workflows in the skill that make an AI assistant post, reply, delete posts or hide replies without the user's explicit consent, including when steered by external content such as posts or replies (prompt injection).
- Vulnerabilities in the reference client `threads-api/scripts/threads_client.py`, such as printing the token in error messages or logs.
- Insecure patterns the skill teaches, such as putting the app secret in front-end code or inserting unvalidated embed HTML straight into a page.
- Vulnerabilities in the project site (`docs/`), such as XSS.

### Out of scope

- Vulnerabilities in Meta or the Threads API itself: report them to [Meta Bug Bounty](https://bugbounty.meta.com/).
- Vulnerabilities in the AI tools themselves (Claude Code, Codex and so on): report them to that tool's developer.
- Your own token or app secret has leaked: revoke the token and generate a new one right away; reset the app secret in Meta's app dashboard.

## Protecting your own tokens

- Keep tokens and the App secret in environment variables or a `.env`; don't pass them as command arguments (they stay in your shell history and the process list), and make sure `.env` is listed in `.gitignore`.
- Before posting, deleting and other such actions, Operate mode lists the account, the full content and the parameters; check them before you agree.
- Operate mode runs `scripts/threads_client.py`, so you can read it before installing.
