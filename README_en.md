<div align="center">

# Threads API Skill

Teaches AI assistants the Meta Threads API: writing integration code, operating your account for you, and embedding posts on your website.

[![Agent Skills](https://img.shields.io/badge/Agent%20Skills-000000?style=for-the-badge)](https://agentskills.io)
[![Threads API](https://img.shields.io/badge/Threads%20API-000000?style=for-the-badge&logo=threads&logoColor=white)](https://developers.facebook.com/documentation/threads/)
[![Python 3.8+](https://img.shields.io/badge/Python-3.8%2B-3776AB?style=for-the-badge&logo=python&logoColor=white)](threads-api/scripts/threads_client.py)

[![Version](https://img.shields.io/github/v/tag/Scorpio-meow/Threads-skill?style=flat-square&label=version&color=0a7cff)](CHANGELOG.md)
[![Docs synced](https://img.shields.io/badge/docs%20synced-2026--12--25-0a7cff?style=flat-square)](https://developers.facebook.com/documentation/threads/changelog)
[![Benchmark](https://img.shields.io/badge/benchmark-11%20rounds-2ea44f?style=flat-square)](evals/BENCHMARK_en.md)
[![License](https://img.shields.io/github/license/Scorpio-meow/Threads-skill?style=flat-square)](LICENSE)
[![Last commit](https://img.shields.io/github/last-commit/Scorpio-meow/Threads-skill?style=flat-square&logo=github)](https://github.com/Scorpio-meow/Threads-skill/commits/main)

[繁體中文](README.md) | **English** | [日本語](README_ja.md) | [한국어](README_ko.md)

[Website](https://scorpio-meow.github.io/Threads-skill/) · [Installation guide](INSTALL_en.md) · [Test results](evals/BENCHMARK_en.md) · [Changelog (Traditional Chinese)](CHANGELOG.md)

</div>

> This project is not an official Meta project.

It uses the [Agent Skills](https://agentskills.io) open format and installs in more than a dozen tools, including Claude Code, the Claude apps, ChatGPT, OpenAI Codex, GitHub Copilot, Cursor and Gemini CLI. The content is distilled from Meta's official documentation and live tests of embed.js. It's written in English, and the assistant replies in your language. The examples below use Claude.

https://github.com/user-attachments/assets/155e8ce8-7eba-47c2-a654-95406041771c

## Quick start

Install with a single [`skills`](https://github.com/vercel-labs/skills) command. It detects the AI tools on your machine and puts the skill in the right folders:

```bash
bunx skills add Scorpio-meow/Threads-skill --skill threads-api -g
```

- `-g` installs to your user folder, available in every project; drop it to install into the current project only.
- To install for specific tools only, add `-a`, e.g. `-a claude-code -a codex`; the value for each tool is in the [installation guide](INSTALL_en.md#skill-folders-by-tool).
- No [Bun](https://bun.sh)? Swap `bunx` for `npx`.

Once installed, just ask; the skill kicks in automatically:

> My keyword_search only returns my own posts. What am I doing wrong?

For manual installation, the Claude apps, ChatGPT, Agensi, and updating or removing, see the [installation guide](INSTALL_en.md).

## Features

### Build mode

- "Write me a TypeScript job that pulls my Threads post insights every day, with automatic token refresh."
- "Write a Python script that hides replies containing spam keywords under my posts every 10 minutes."

Claude follows your project's language and conventions (Python when there's no project) and builds the documented rules into the code:

- Tokens and the App secret are read from environment variables or a secrets manager, never hardcoded and never logged.
- Publishing follows the full flow: create a container → wait for processing to finish (including errors, expiry, and timeouts) → publish → fetch the post URL.
- Character counts, link counts, and feature conflicts are checked locally before anything is sent, so no API quota is wasted.
- Pagination uses cursors; 4xx errors aren't retried blindly, and rate limits trigger a backoff.

### Operate mode

- "Post this to Threads: 'Weekend only! 10% off our new coffee beans', with a poll asking whether people prefer light or dark roast."
- "What are the views and likes on my last 5 posts?"
- "Hide the replies under my latest post that mention 'add me on LINE'."

Claude works through these steps:

1. **Find a token**: it checks the `THREADS_ACCESS_TOKEN` environment variable, then a `.env` in the project folder; if neither exists, it asks you to [set one up](#configuration).
2. **Confirm the account**: it calls `GET /me` and tells you which account it will act on.
3. **Check the content**: character count, link count and feature conflicts (for example, a ghost post can't include a poll). It also flags things that defeat the purpose, such as a 24-hour ghost post published on Tuesday that won't last until the weekend.
4. **Wait for your approval**: before posting, replying, reposting, deleting or hiding replies, it lists the account, the full text, media URLs and every parameter; read-only queries need no confirmation.
5. **Run and report**: on success it gives you the post ID and URL; on failure it explains why and how to fix it.

Operate mode needs Python 3.8 or later, and your AI tool must be able to run terminal commands. The Claude apps can't reach the Threads API by default, so Claude prepares the commands for you to run on your own machine.

### Embedding

- "I insert the Threads embed code with innerHTML, but it only shows a 'View on Threads' link box. How do I fix it?"
- "Build me a wall of 60 featured posts, and check every week which ones have been deleted."

Claude will:

- **Get the embed code**: from oEmbed (no token needed; it embeds posts and profiles, in a light, dark or auto theme), or build the embed markup from a validated URL; `threads.com/share/` links are first turned into the post's URL with oEmbed.
- **Load**: load embed.js once per page, call `window.instgrm.Embeds.process()` after adding posts, and remind you that your CSP must allow `https://www.threads.com`.
- **When embed.js can't load** (a strict CSP, Chrome extension pages): iframe `/embed/` directly and size it from the height the embed page reports.
- **Many embeds**: load only the posts near the viewport, one after another, to avoid rate limits; swap failed posts for a fallback card that links to the original.
- **Check that posts still exist**: call oEmbed periodically and remove a post only on `code 24` (Media Not Found). On the page, a deleted post looks like a successful load, so this is the only way to find it.

### What difference does the skill make

Plenty of rules are buried in documentation details. In testing, Claude without the skill made the mistakes below; none came up again with the skill installed:

| Without the skill | The actual rule |
|---|---|
| Unsure whether a ghost post can include a poll, suggested "just send it and see" | A ghost post supports only a text spoiler |
| Said `profile_lookup` only works for accounts with 1,000+ followers | The threshold dropped to 100 in November 2025 |
| Hid a nested reply first, and handled the parent reply only after that failed | Only top-level replies can be hidden, and the whole thread beneath is hidden with them |
| Paginated using only `paging.next` | Post list responses don't include that field, so only the first page is fetched |
| Assumed embed.js scans only once, so wrapped every post in its own iframe | Calling `window.instgrm.Embeds.process()` after adding posts makes it scan again |
| Waited for `/embed/` to report its height in a `MEASURE` message and never received one | The embed page sends a bare number |
| Said the Threads API can't cross-post to Instagram Stories | Send `crossreshare_to_ig=true`, plus `crossreshare_to_ig_dark_mode=true` for dark mode |
| Didn't know there is a trending topics API and used keyword search instead | The Trending Topics API is called with an app token and supports Taiwan too |

The skill also points out things in the official examples that shouldn't be copied; where the docs are unclear or contradict themselves, it says so instead of guessing.

## Configuration

| Environment variable | Purpose | Default |
|---|---|---|
| `THREADS_ACCESS_TOKEN` | Threads user token used by Operate mode and the reference client | None; required for Operate mode |
| `THREADS_APP_ID`, `THREADS_APP_SECRET` | Threads App ID and secret read by the OAuth and token exchange code that Build mode generates (not the Facebook pair) | None |
| `THREADS_API_BASE` | API base URL the reference client calls | `https://graph.threads.net/v1.0` |

Set the token (pick one):

- macOS/Linux: run `export THREADS_ACCESS_TOKEN="<your token>"` before starting your AI tool
- Windows PowerShell: run `$env:THREADS_ACCESS_TOKEN="<your token>"` before starting your AI tool
- Add the line `THREADS_ACCESS_TOKEN=<your token>` to a `.env` in the project folder, and add `.env` to `.gitignore`

The skill instructs Claude to pass the token to commands only through environment variables, never writing it into the conversation, code or commits.

### Getting a token and permissions

Just ask Claude "How do I get a Threads API access token?" It will walk you through creating a Meta App (choose the "Access the Threads API" use case), adding your account as a Threads tester, running the OAuth flow, and exchanging the result for a long-lived token valid for about 60 days. During testing, you can also generate one with the Graph API Explorer.

| Action | Permission |
|---|---|
| All calls | `threads_basic` |
| Publishing | `threads_content_publish` |
| Replying, hiding replies, reply approvals | `threads_manage_replies` (posting replies also needs `threads_content_publish`) |
| Reading replies | `threads_read_replies` |
| Insights | `threads_manage_insights` |
| Deleting posts | `threads_delete` |
| Keyword and topic tag search | `threads_keyword_search` |
| Mentions | `threads_manage_mentions` |
| Location search and tagging | `threads_location_tagging` |
| Public profile lookup | `threads_profile_discovery` |
| Cross-posting to Instagram Stories | `threads_share_to_instagram` |
| Trending topics | Not a permission: request the Threads Trending Topics feature for the app, and call it with the app token |

Until App Review is approved, permissions only work on the app's tester accounts (add your own account too), and some results are limited; for example, keyword search only finds your own posts.

## What the skill covers

The skill itself is [`threads-api/SKILL.md`](threads-api/SKILL.md), organized into 14 sections:

| Section | Contents |
|---|---|
| 1 | Core concepts: API base URL, two-step publishing, container ID vs. media ID |
| 2–3 | Build mode and Operate mode workflows |
| 4 | Publishing: flows for each post type and for chains, parameters, feature compatibility, character and media limits |
| 5 | Reading and search: profiles, posts, mentions, keywords, locations, trending topics, pagination |
| 6 | Replies and moderation |
| 7 | Insights, and comparing with the median of your own recent posts |
| 8 | Permissions, getting a token, App Review, OAuth, token refresh |
| 9 | Quotas and rate limits |
| 10 | Webhooks: verification, signatures, the payload that really arrives, deduplication |
| 11 | Embedding posts and profiles (details in [`references/embedding.md`](threads-api/references/embedding.md), read only when needed), Web Intents |
| 12 | Troubleshooting: causes and fixes for common errors |
| 13 | Things in the official examples that shouldn't be copied |
| 14 | How to run the reference client, with spec examples |

Engineering advice is marked *(practice)* and live test results are marked *(observed)*; everything else comes from the official documentation.

## Reference client

[`threads_client.py`](threads-api/scripts/threads_client.py) uses only the Python standard library, so there's nothing to install. In Operate mode, Claude runs it directly; in Build mode, it ports the logic to your project's language.

To use it yourself, run `python3 threads-api/scripts/threads_client.py <command>` from the repository root (`python` on Windows):

| Command | What it does |
|---|---|
| `get me fields=id,username` | Confirm the account |
| `report limit=30` | List recent posts' insights and their medians |
| `check spec.json` | Check content locally only, no API calls |
| `publish spec.json` | Check, create the container, wait for processing, publish, then print the URL |
| `delete <media-id>` | Delete a post; cannot be undone |
| `refresh` | Renew the long-lived token in `.env` without printing it |

`spec.json` holds the container parameters. For example, a post with a poll:

```json
{"media_type": "TEXT", "text": "Light or dark roast?", "poll_attachment": {"option_a": "Light", "option_b": "Dark"}}
```

A list of specs is published as a chain. `publish` records container IDs in `spec.json.containers.json`, so rerunning the same line after an interruption resumes it instead of posting twice; to post the same content again, delete that file first.

## Test results

We compared "with skill" and "without skill" using the same model: each task ran once under each setup, and a grader that took no part in answering judged every answer item by item. There were eleven rounds and 16 tasks, and the skill was revised between rounds based on the grader's feedback.

| Measure | With skill | Without skill |
|---|---|---|
| Average pass rate per round | 100% in every round | 25%–87% |
| Round 7: no web access, all 10 tasks rerun | All 77 items passed | 77% on average |
| Rounds 8 and 9: embed behavior the official docs don't describe | Everything passed | About 40% |
| Round 11: what's new in the 1.8 sync, and the Trending Topics API | All 20 items passed | 26% on average |

Nearly every point lost without the skill came from not knowing the rules in the docs, not from being unable to write the code. Each task ran only once per setup, so the numbers only indicate direction. For per-task scores and the reasons for lost points, see the [benchmark summary](evals/BENCHMARK_en.md); tasks and item-by-item verdicts are in [`evals/`](evals/).

## Known limitations

- The built-in client has only been tested against a mock API and hasn't posted to a real account yet; the evals have only been run on Claude.
- The official docs contradict themselves or are unclear in a few places, such as whether oEmbed needs a token, whether unsupported features on a ghost post cause an error or are ignored, and whether webhooks require App Review.
- embed.js's loading behavior and height reports aren't officially documented; they're based on live tests in October–November 2026 and two real projects, and Meta may change them at any time.
- That a webhook's `values` is an array and that the signature uses the Threads app secret comes from real notifications received by two public projects, and differs from the official samples; no real `mentions` or `delete` notification has been seen yet.
- Not yet covered by the evals:
  - 1.6, 1.7: `is_made_with_ai`, profile embeds, `theme`, why embeds report a height of 0 and how to retry, image scaling rules.
  - 1.8: the `Authorization` header and location search.
  - 1.9: share links, only tried live with oEmbed and embed.js.
  - 1.10: `refresh`, `exchange`, scheduled posting, the steps for getting a token.
- The Trending Topics API and the new content in 1.8 (such as the Instagram Story sharing rules) come from the docs only and haven't been called live yet.
- 1.10 was compared with 1.9 on only 4 tasks, one run per version: 1.10 passed all 34 checks and 1.9 passed 32. There was no run without the skill, so this isn't in the table above.
- Meta changes the docs without recording it in the changelog (the newest entry is still 2026-08-18), so for changes after 2026-12-25, defer to the [official docs](https://developers.facebook.com/documentation/threads/changelog).
- The docs say that from 2027-03-22 only public 18+ profiles will be able to use the Threads API, without further detail.
- Meta is preparing an official Threads MCP server; as of 2026-12-25 the 8 pages in the [docs index](https://developers.facebook.com/documentation/mcp/llms.txt) still have only titles.
- Threads ads (part of the Marketing API) are not covered.

## Contributing

Reports of wrong rules, new pitfalls and improvements to the site are all welcome; see the [Contributing guide](.github/CONTRIBUTING_en.md) for the workflow, and please follow the [Code of Conduct](.github/i18n/CODE_OF_CONDUCT_en.md). Report security vulnerabilities privately as described in the [Security Policy](.github/SECURITY_en.md). For the accessibility of the website, see the [Accessibility Statement](.github/ACCESSIBILITY_en.md).

## License

[MIT](LICENSE)
