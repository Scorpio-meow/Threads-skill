<div align="center">

# Threads API Skill

Teaches AI assistants the Meta Threads API: writing integration code, operating your account for you, and embedding posts on your website.

[![Agent Skills](https://img.shields.io/badge/Agent%20Skills-000000?style=for-the-badge)](https://agentskills.io)
[![Threads API](https://img.shields.io/badge/Threads%20API-000000?style=for-the-badge&logo=threads&logoColor=white)](https://developers.facebook.com/documentation/threads/)
[![Python 3.8+](https://img.shields.io/badge/Python-3.8%2B-3776AB?style=for-the-badge&logo=python&logoColor=white)](threads-api/scripts/threads_client.py)

[![Version](https://img.shields.io/github/v/tag/Scorpio-meow/Threads-skill?style=flat-square&label=version&color=0a7cff)](CHANGELOG.md)
[![Docs synced](https://img.shields.io/badge/docs%20synced-2026--12--11-0a7cff?style=flat-square)](https://developers.facebook.com/documentation/threads/changelog)
[![Benchmark](https://img.shields.io/badge/benchmark-11%20rounds-2ea44f?style=flat-square)](evals/BENCHMARK_en.md)
[![License](https://img.shields.io/github/license/Scorpio-meow/Threads-skill?style=flat-square)](LICENSE)
[![Last commit](https://img.shields.io/github/last-commit/Scorpio-meow/Threads-skill?style=flat-square&logo=github)](https://github.com/Scorpio-meow/Threads-skill/commits/main)

[繁體中文](README.md) | **English** | [日本語](README_ja.md) | [한국어](README_ko.md)

[Website](https://scorpio-meow.github.io/Threads-skill/) · [Installation guide](INSTALL_en.md) · [Test results](evals/BENCHMARK_en.md) · [Changelog (Traditional Chinese)](CHANGELOG.md)

</div>

> This project is not an official Meta project.

The skill is built in the [Agent Skills](https://agentskills.io) open format (one folder plus a `SKILL.md`), so it installs in more than a dozen tools, including Claude Code, the Claude apps, ChatGPT, OpenAI Codex, GitHub Copilot, Cursor, Gemini CLI, Devin Desktop (formerly Windsurf) and OpenCode. Its content is distilled from Meta's official documentation (synced 2026-12-25) and live tests of embed.js. The skill itself is written in English, and the assistant replies in your language; the examples below use Claude.

https://github.com/user-attachments/assets/155e8ce8-7eba-47c2-a654-95406041771c

## Quick start

Install with a single [`skills`](https://github.com/vercel-labs/skills) command. It detects the AI tools on your machine and puts the skill in the right folders:

```bash
bunx skills add Scorpio-meow/Threads-skill --skill threads-api -g
```

- `-g` installs to your user directory, available in every project; drop it to install into the current project only.
- To install for specific tools only, add `-a`, e.g. `-a claude-code -a codex`; the value for each tool is in the [installation guide](INSTALL_en.md#skill-folders-by-tool).
- No [Bun](https://bun.sh)? Swap `bunx` for `npx`.

Once installed, the skill kicks in automatically when you ask anything about the Threads API:

> My keyword_search only returns my own posts. What am I doing wrong?

For other tools, manual installation, the Claude apps, ChatGPT, Agensi, and updating or removing, see the [installation guide](INSTALL_en.md).

## Features

### Build mode

- "Write me a TypeScript job that pulls my Threads post insights every day, with automatic token refresh."
- "Write a Python script that hides replies containing spam keywords under my posts every 10 minutes."

Claude follows your project's language and conventions (Node.js/TypeScript, Python, C#, Go, and so on; Python when there's no project) and builds the documented rules into the code:

- Tokens and the App secret are read from environment variables or a secrets manager, never hardcoded and never logged.
- Publishing follows the full flow: create a container → wait for processing to finish (including errors, expiry, and timeouts) → publish → fetch the post URL.
- Character counts, link counts, and feature conflicts are checked locally before anything is sent, so no API quota is wasted.
- Pagination uses cursors; 4xx errors aren't retried blindly, and rate limits trigger a backoff.

### Operate mode

- "Post this to Threads: 'Weekend only! 10% off our new coffee beans', with a poll asking whether people prefer light or dark roast."
- "What are the views and likes on my last 5 posts?"
- "Hide the replies under my latest post that mention 'add me on LINE'."

Claude works through these steps:

1. **Find a token**: it checks the `THREADS_ACCESS_TOKEN` environment variable first, then a `.env` in the project folder; if neither exists, it asks you to set one up (see [Configuration](#configuration)).
2. **Confirm the account**: it calls `GET /me` and tells you which account it will act on.
3. **Check the content**: character count, link count, and feature conflicts (for example, a ghost post can't include a poll); it also flags things that would keep the post from doing its job, such as a 24-hour ghost post published on Tuesday that won't last until the weekend it's promoting.
4. **Wait for your go-ahead**: before posting, replying, reposting, deleting, or hiding replies, it lists the account, the full text, media URLs, and every parameter, and waits for your explicit approval; read-only queries don't need confirmation.
5. **Run and report**: it runs the request with the built-in Python client and reports the post ID and URL; if something fails, it explains why and how to fix it instead of retrying blindly.

Operate mode needs Python 3.8 or later, and your AI tool must be able to run terminal commands. The Claude apps can't reach the Threads API by default, so there Claude prepares the commands and parameters for you to run on your own machine.

### Embedding

- "I insert the Threads embed code with innerHTML, but it only shows a 'View on Threads' link box. How do I fix it?"
- "Build me a wall of 60 featured posts, and check every week which ones have been deleted."

Claude will:

- Get the embed code from oEmbed (no token needed since March 2026; it embeds both posts and profiles, in a light, dark or auto theme), or build the embed markup from a validated URL, instead of injecting stored HTML with innerHTML; turn `threads.com/share/` links into the post's URL with oEmbed first; match and deduplicate posts by their shortcode.
- Load embed.js once per page and call `window.instgrm.Embeds.process()` after adding posts, and remind you that your CSP must allow `https://www.threads.com`.
- Where embed.js can't load (a strict CSP, Chrome extension pages), iframe `/embed/` directly, size it from the bare-number height the embed page reports, and add `?theme=dark` for the dark theme.
- With many embeds, load only the posts near the viewport, one after another, so you don't get rate-limited and offscreen embeds don't report a height of 0 and vanish; swap failed posts for a fallback card that links to the original, and pause for a while after repeated failures.
- Use oEmbed to check periodically whether posts still exist, removing a post only on `code 24` (Media Not Found). A deleted post shows "Cannot display thread" on the page, which looks like a successful load, so only oEmbed can find it; posts Threads shows only to logged-in users are the opposite case: oEmbed responds as usual, but visitors who aren't logged in can't see them.

### What difference does the skill make

Claude already knows the basics of the Threads API, but plenty of rules are buried in documentation details. In testing, Claude without the skill made each of the following mistakes; none of them came up again with the skill installed:

- It wasn't sure whether a ghost post could include a poll, and even suggested "just send it and see." The docs state that a ghost post supports only a text spoiler.
- It said `profile_lookup` only works for accounts with 1,000+ followers. That threshold dropped to 100 in November 2025.
- It tried to hide a nested reply directly and only moved on to the parent reply after that failed. The API can only hide top-level replies, and hiding one hides the entire thread beneath it.
- It paginated using only `paging.next`. The docs state that post list responses don't include that field, so this only ever fetches the first page.
- It assumed embed.js scans the page only once when it loads, so it wrapped every post in its own iframe. Calling `window.instgrm.Embeds.process()` after adding posts makes it scan again.
- It said `/embed/` sends its height as a `MEASURE` message, so the listener it wrote never received a single report. The embed page sends a bare number.
- It said the Threads API can't cross-post to Instagram Stories. Sending `crossreshare_to_ig=true` does it, and dark mode also needs `crossreshare_to_ig_dark_mode=true`.
- It didn't know the trending topics API exists, so it fell back to keyword search to find posts by trend name. The Trending Topics API is called with an app token and supports Taiwan too.

The skill also points out things in the official examples that shouldn't be copied as is (such as sending JSON parameters without encoding them), and where the docs are unclear or contradict themselves, it says so plainly instead of guessing.

## Configuration

| Environment variable | Purpose | Default |
|---|---|---|
| `THREADS_ACCESS_TOKEN` | Threads user token used by Operate mode and the reference client; can also go in a `.env` in the project folder | None; required for Operate mode |
| `THREADS_APP_ID`, `THREADS_APP_SECRET` | Threads App ID and secret read by the OAuth and token exchange code that Build mode generates (not the Facebook pair) | None |
| `THREADS_API_BASE` | API base URL the reference client calls | `https://graph.threads.net/v1.0` |

Set the token (pick one):

- macOS/Linux: run `export THREADS_ACCESS_TOKEN="<your token>"` before starting your AI tool
- Windows PowerShell: run `$env:THREADS_ACCESS_TOKEN="<your token>"` before starting your AI tool
- Add the line `THREADS_ACCESS_TOKEN=<your token>` to a `.env` in the project folder, and add `.env` to `.gitignore`

The skill instructs Claude to pass the token to commands only through environment variables, never writing it into the conversation, code, or commits.

### Getting a token and permissions

If you don't have a token yet, just ask Claude "How do I get a Threads API access token?" It will walk you through creating a Meta App (choose the "Access the Threads API" use case), adding your account as a Threads tester, running the OAuth flow, and exchanging the result for a long-lived token valid for about 60 days. During testing, you can also generate one with the Graph API Explorer.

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

Until App Review is approved, permissions only work on the app's tester accounts (add your own account as a tester too), and some features return limited results; for example, keyword search only finds your own posts.

## What the skill covers

The skill itself is [`threads-api/SKILL.md`](threads-api/SKILL.md), organized into 14 sections:

| Section | Contents |
|---|---|
| 1 | Core concepts: API base URL, two-step publishing, container ID vs. media ID, different enum values for writes and reads |
| 2–3 | Build mode and Operate mode workflows |
| 4 | Publishing: flows for each post type and for chains, parameters, feature compatibility, character and media limits, container status |
| 5 | Reading and search: profiles, posts, mentions, public profiles, keywords and topic tags, locations, trending topics, pagination |
| 6 | Replies and moderation: reading, hiding, reply approvals |
| 7 | Insights: per-post and account-level metrics, comparing posts with your own recent median |
| 8 | Permissions, getting a token for your own account, App Review, OAuth, token refresh |
| 9 | Quotas and rate limits |
| 10 | Webhooks: verification, signatures, the payload that really arrives, deduplication |
| 11 | Embedding posts and profiles (details in [`references/embedding.md`](threads-api/references/embedding.md), read only when needed): oEmbed, embed.js, the embed page's height reports, embedding `/embed/` directly, pacing and failure handling for many embeds; Web Intents |
| 12 | Troubleshooting: causes and fixes for common errors |
| 13 | Things in the official examples that shouldn't be copied |
| 14 | How to run the reference client, with spec examples |

Engineering advice is marked *(practice)* and live test results are marked *(observed)*; everything else comes from the official documentation.

## Reference client

[`threads-api/scripts/threads_client.py`](threads-api/scripts/threads_client.py) uses only the Python standard library (3.8 or later), so there's nothing to install. In Operate mode, Claude runs it directly; in Build mode, Claude follows its logic and ports it to your project's language. When you run it yourself, it reads the token from `THREADS_ACCESS_TOKEN` or from a `.env` in the current folder. The examples below run from the repository root (on Windows, replace `python3` with `python`):

```bash
python3 threads-api/scripts/threads_client.py get me fields=id,username   # Confirm the account
python3 threads-api/scripts/threads_client.py report limit=30             # Insights of recent posts, next to their medians
python3 threads-api/scripts/threads_client.py check spec.json             # Check content locally only, no API calls
python3 threads-api/scripts/threads_client.py publish spec.json           # Check → create container → wait for processing → publish → print URL; rerun it to resume if it's interrupted
python3 threads-api/scripts/threads_client.py delete <media-id>           # Delete a post; cannot be undone
python3 threads-api/scripts/threads_client.py refresh                     # Renew the long-lived token in .env without printing it
```

`spec.json` holds the container parameters. For example, a post with a poll:

```json
{"media_type": "TEXT", "text": "Light or dark roast?", "poll_attachment": {"option_a": "Light", "option_b": "Dark"}}
```

Make the whole file a list of specs to publish a chain, each post replying to the one before it. `publish` records container IDs in `spec.json.containers.json`, so running the same spec again resumes it instead of posting twice; to post the same content again on purpose, delete that file first.

## Test results

We compared "with skill" and "without skill" using the same model: each task ran once under each setup, and a grader that took no part in answering checked every answer item by item against checklists (tasks 1–13 are in [`evals/evals.json`](evals/evals.json), and tasks 14–16 each have their own folder under [`evals/`](evals/)). There were eleven rounds and 16 tasks, and the skill was revised between rounds based on the grader's feedback.

| Measure | With skill | Without skill |
|---|---|---|
| Average pass rate per round | 100% in every round | 25%–87% |
| Round 7: no web access, all 10 tasks rerun | All 77 items passed | 77% on average |
| Rounds 8 and 9: embed behavior the official docs don't describe | Everything passed | About 40% |
| Round 11: what's new in the 1.8 sync, and the Trending Topics API | All 20 items passed | 26% on average |

Nearly every point lost without the skill came from not knowing the rules in the docs, not from being unable to write the code; the examples in "What difference does the skill make" all come from these tests. Each task ran only once per setup, so the numbers only indicate direction. For each round's tasks, per-task scores, time, and the reason behind every lost point, see the [benchmark summary](evals/BENCHMARK_en.md); item-by-item verdicts and the grader's evidence are in [`evals/benchmark.json`](evals/benchmark.json).

## Known limitations

- The built-in client has only been tested against a mock API; it hasn't posted to a real account yet.
- Tests have only been run on Claude; other tools haven't been tested.
- The official docs contradict themselves or are unclear in a few places, such as whether oEmbed needs a token, whether the API errors out or silently ignores unsupported features on a ghost post, and whether webhooks require App Review.
- embed.js's loading behavior and the embed page's height reports aren't documented; they come from reading embed.js, live tests and two real projects in October–November 2026, and Meta may change them at any time.
- The evals haven't been rerun with some of the 1.6 and 1.7 changes (`is_made_with_ai`, profile embeds, `theme`, why embeds report a height of 0 and how to retry them, and the image scaling rules). Round 11 covers most of the 1.8 changes and the Trending Topics API, but the changes to the `Authorization` header and location search have no matching task; none of this new content has been called live yet. The 1.9 rules for share links were tried live with oEmbed and embed.js, but have no eval task yet.
- The 1.10 changes were compared with 1.9 on 4 tasks, one run per version: 1.10 passed all 34 checks and 1.9 passed 32. Webhooks made the biggest difference: with the array format of real notifications, the endpoint written with 1.9 answered 500 every time, while the one written with 1.10 stored everything correctly. Tasks 11–13 were also run with 1.10 to confirm that moving the embedding guide caused no regression. There was no run without the skill, so this isn't in the table above; `refresh`, `exchange`, scheduled posting and the steps for getting a token have no matching task.
- The official docs were synced on 2026-12-25, and the changelog's newest entry is still 2026-08-18. Meta also changes the docs without recording it in the changelog, so for later changes, defer to the [official changelog](https://developers.facebook.com/documentation/threads/changelog) and the individual doc pages.
- Meta is preparing an official Threads MCP server: as of 2026-12-25 the eight pages in the [MCP docs index](https://developers.facebook.com/documentation/mcp/llms.txt) still have only titles, so the skill just mentions that it exists.
- The docs say that from 2027-03-22 only public 18+ profiles will be able to use the Threads API, without further detail.
- That a webhook's `values` arrives as an array and that the signature uses the Threads app secret comes from real notifications captured by two public projects, and differs from the official samples; no real `mentions` or `delete` notification has been seen yet.
- Threads ads (part of the Marketing API) are not covered.

## Contributing

Reports of wrong rules, new pitfalls and improvements to the site are all welcome; see the [Contributing guide](.github/CONTRIBUTING_en.md) for the workflow, and please follow the [Code of Conduct](.github/i18n/CODE_OF_CONDUCT_en.md). Report security vulnerabilities privately as described in the [Security Policy](.github/SECURITY_en.md), not in a public issue. For the accessibility of the project site, see the [Accessibility Statement](.github/ACCESSIBILITY_en.md).

## License

[MIT](LICENSE)
