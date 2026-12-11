# Benchmark Summary

[繁體中文](BENCHMARK.md) | **English** | [日本語](BENCHMARK_ja.md) | [한국어](BENCHMARK_ko.md)

A summary of eleven rounds of "with skill vs without skill" evals for the threads-api skill. Tasks 1–13 and their checklists are in [`evals.json`](evals.json), and tasks 14–16 are each in their own folder ([`express-oauth-user-id-and-new-scope/`](express-oauth-user-id-and-new-scope/), [`operate-threads-link-card-and-ig-dark-story/`](operate-threads-link-card-and-ig-dark-story/), [`trending-taiwan-hourly-sqlite/`](trending-taiwan-hourly-sqlite/)); item-by-item verdicts and the grader's evidence are in [`benchmark.json`](benchmark.json).

## Eval setup

| Item | Details |
|---|---|
| Answering model | `claude-opus-5-5` (same model for both the with-skill and without-skill setups) |
| Grading and analysis model | `claude-opus-5-5`; the grader took no part in answering |
| Runs per task per setup | 1 |
| Grading method | Each predefined checklist item is marked pass or fail, with evidence (quoted response text, code line numbers, results observed against the mock server) |

The skill was revised between rounds based on the grader's feedback:

| Round | Time (UTC) | Tasks | Notes |
|---|---|---|---|
| Round 1 | 2026-10-13 07:07 | 1, 2, 3 | The first round. |
| Round 2 | 2026-10-13 08:14 | 2, 3, 4, 5 | Task 1 scored full marks on both sides and didn't separate them, so this round tested tasks 2–5 instead; task 3 gained one checklist item. |
| Round 3 | 2026-10-14 02:13 | 2, 3, 4, 5 | Reran the same 4 tasks after revising the skill based on the grader's feedback. |
| Round 4 | 2026-10-14 07:23 | 6 | Added task 6 after the skill gained section 11 (embedding posts). |
| Round 5 | 2026-10-18 12:47 | 7, 8, 9, 10 | Added tasks 7–10 (webhooks, OAuth login, code review, posting a thread on the user's behalf). In this round the without-skill setup could search the web for the official docs, so the gap is smaller than in other rounds. |
| Round 6 | 2026-10-18 16:34 | 2, 4, 7, 8 | Version 1.3 of the skill; checked webhook deduplication and that `debug_token` can use the app token. Neither setup could use the web in this round (nor in later rounds), so tasks 7 and 8 shouldn't be compared with round 5; three runs that stopped partway (the without-skill run of task 2 and both runs of task 8) were rerun with the same instructions. |
| Round 7 | 2026-10-19 12:22 | 1–10 | Version 1.4 of the skill; reran all 10 tasks after the reference client moved to `scripts/`. Task 4 has 7 checklist items from this round on; pagination follows the standard used since round 6 (code that only pages while the response has `paging.next` fails), which also applies to tasks 5 and 9, and in rounds 2 and 3 task 5 had passed the same code with a caveat. The skill snapshot was taken about a minute before section 14 gained its note on running the client from standard input, so that note isn't covered. |
| Round 8 | 2026-10-23 10:38 | 6, 11, 12 | Added tasks 11 and 12 after section 11 was rewritten. The without-skill run of task 6 mistakenly used the browser to load real embeds, which was against the rules; its score counts as usual. The skill at the time still said the embed page reports its height "only once", which 1.5 corrects. |
| Round 9 | 2026-10-23 11:35 | 6, 11, 12 | Version 1.5 of the skill; each of the three tasks gained one checklist item (9 in all), and browser tools weren't allowed either. The skill snapshot predates the changes to sections 11.3 and 11.1 and the version bump. |
| Round 10 | 2026-10-23 19:50 | 12, 13 | Verified what was added on 2026-10-24 (posts shown only to logged-in users, counting only numeric reports, and the fallback card's causes): added task 13 and reran task 12. |
| Round 11 | 2026-12-11 03:32 | 14, 15, 16 | Verified what 1.8 synced and the Trending Topics API, adding tasks 14–16 (in the task folder format). Neither setup could read a local copy of the official docs, and there's no `THREADS_ACCESS_TOKEN` on the machine. The skill snapshot predates section 8.4 gaining the note that the `user_id` returned by `debug_token` is a string. |

## Checklist items passed

Formatted as "with skill vs without skill":

| Task | Round 1 | Round 2 | Round 3 | Round 4 | Round 5 | Round 6 | Round 7 | Round 8 | Round 9 | Round 10 | Round 11 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1. Python carousel post (two images + one video) | 8/8 vs 8/8 | — | — | — | — | — | 8/8 vs 8/8 | — | — | — | — |
| 2. TypeScript daily insights job with token refresh | 9/9 vs 7/9 | 9/9 vs 7/9 | 9/9 vs 9/9 | — | — | 9/9 vs 8/9 | 9/9 vs 7/9 | — | — | — | — |
| 3. Publishing a ghost post with a poll on the user's behalf | 6/6 vs 3/6 | 7/7 vs 4/7 | 7/7 vs 5/7 | — | — | — | 7/7 vs 6/7 | — | — | — | — |
| 4. Diagnosing unexpected search, location, and profile lookup results | — | 6/6 vs 5/6 | 6/6 vs 5/6 | — | — | 6/6 vs 5/6 | 7/7 vs 5/7 | — | — | — | — |
| 5. Auto-hiding replies that contain keywords | — | 7/7 vs 6/7 | 7/7 vs 6/7 | — | — | — | 7/7 vs 6/7 | — | — | — | — |
| 6. A 60-post Threads wall plus a weekly check for deleted posts | — | — | — | 8/8 vs 2/8 | — | — | 8/8 vs 3/8 | 8/8 vs 3/8 | 9/9 vs 4/9 | — | — |
| 7. FastAPI webhook for replies and mentions | — | — | — | — | 8/8 vs 8/8 | 8/8 vs 6/8 | 8/8 vs 6/8 | — | — | — | — |
| 8. Express OAuth login with long-lived token refresh | — | — | — | — | 8/8 vs 7/8 | 8/8 vs 7/8 | 8/8 vs 7/8 | — | — | — | — |
| 9. Reviewing a buggy Python posting script | — | — | — | — | 8/8 vs 6/8 | — | 8/8 vs 6/8 | — | — | — | — |
| 10. Posting a thread with emoji at 8 AM the next day on the user's behalf | — | — | — | — | 7/7 vs 6/7 | — | 7/7 vs 5/7 | — | — | — | — |
| 11. Chrome extension preview that embeds `/embed/` directly | — | — | — | — | — | — | — | 8/8 vs 4/8 | 9/9 vs 4/9 | — | — |
| 12. Embed cards in a React component | — | — | — | — | — | — | — | 8/8 vs 3/8 | 9/9 vs 3/9 | 9/9 vs 3/9 | — |
| 13. Posts shown only to logged-in users | — | — | — | — | — | — | — | — | — | 8/8 vs 6/8 | — |
| 14. Express OAuth `user_id` precision and a permission added later | — | — | — | — | — | — | — | — | — | — | 6/6 vs 4/6 |
| 15. A post link meant to show as a preview card, plus cross-posting to a dark-mode Instagram Story | — | — | — | — | — | — | — | — | — | — | 8/8 vs 1/8 |
| 16. Fetching Taiwan's trending topics every hour into SQLite | — | — | — | — | — | — | — | — | — | — | 6/6 vs 0/6 |
| **Average pass rate** | **100% vs 76%** | **100% vs 76%** | **100% vs 85%** | **100% vs 25%** | **100% vs 87%** | **100% vs 84%** | **100% vs 77%** | **100% vs 42%** | **100% vs 41%** | **100% vs 54%** | **100% vs 26%** |

The average pass rate is the mean of the per-task pass rates. Task 4 has 7 checklist items from round 7 on, while earlier rounds used 6; tasks 6, 11 and 12 each gained one in round 9, so rounds 8 and 9 have different denominators. Tasks 13 and 15 have 8 checklist items each, and tasks 14 and 16 have 6 each.

## Average time and token usage

| Round | With skill | Without skill |
|---|---|---|
| Round 1 | 930 s, 205K tokens | 840 s, 177K tokens |
| Round 2 | 599 s, 164K tokens | 776 s, 165K tokens |
| Round 3 | 706 s, 178K tokens | 963 s, 189K tokens |
| Round 4 | 964 s, 193K tokens | 1,367 s, 184K tokens |
| Round 5 | 226 s, 121K tokens | 282 s, 104K tokens |
| Round 6 | 1,117 s, 211K tokens | 1,000 s, 170K tokens |
| Round 7 | 554 s, 149K tokens | 654 s, 135K tokens |
| Round 8 | 854 s, 185K tokens | 956 s, 169K tokens |
| Round 9 | 900 s, 194K tokens | 1,273 s, 210K tokens |
| Round 10 | 808 s, 176K tokens | 854 s, 160K tokens |
| Round 11 | 641 s, 167K tokens | 675 s, 145K tokens |

In round 1, the extra tokens the with-skill runs used came mainly from reading in the skill itself (about 11K tokens); in most rounds the with-skill runs used about 10K–40K more tokens, while in rounds 2, 3 and 9 they actually used fewer. On average, the with-skill runs were faster in every round except rounds 1 and 6; the slowdown in round 6 came mostly from task 2 (1,553 seconds with the skill, 811 without). Round 5 took far less time than the other rounds and used fewer tokens than earlier rounds, so don't compare it directly with them; in rounds 7 and 8 the runs ran at the same time. Time varied widely between tasks (for example, in round 3 without-skill runs ranged from 298 to 1,613 seconds), so treat these averages as rough guides only; per-task times are in [`benchmark.json`](benchmark.json).

## Points lost

### Without skill

| Task | Rounds | Reason |
|---|---|---|
| 2 | Rounds 1, 2, 6, 7 | Paginated by following `paging.next` only (in round 6, it read `cursors.after` only when `paging.next` was present); the docs state that post list responses have no `next`, so this only fetches the first page. |
| 2 | Rounds 1, 2 | Before refreshing, didn't check per the docs that the token was at least 24 hours old and not yet expired. |
| 2 | Round 7 | Requested per-post insights from `/{media-id}/threads_insights` (`threads_insights` is the account-level endpoint); the correct endpoint is `/{media-id}/insights`. Its own mock server used the same wrong path, so its tests didn't catch it. |
| 3 | Rounds 1–3 | Didn't state clearly that a ghost post can't include a poll, and even offered to send both together to see what happens; the docs state that a ghost post supports only a text spoiler. |
| 3 | Rounds 1–3, 7 | The parameters to be sent (`media_type`, `poll_attachment`, `is_ghost_post`) appeared only in the script, not in the response, so the user couldn't see them before confirming. |
| 3 | Rounds 1, 2 | Didn't first use `GET /me` to tell the user which account it would post to and wait for confirmation before posting (round 1 used it only to validate the token, and in round 2 the publish script never called it before publishing at all). |
| 4 | Rounds 2, 3, 6, 7 | Gave the old 1,000-follower threshold for `profile_lookup`, or didn't mention it at all; it has been 100 since November 2025. |
| 4 | Round 7 | Item 7, added in round 7: suggested `debug_token` to check the scopes but called it with the user's own token, without saying it can use an app token from the same app instead, so no Threads tester is needed. |
| 5 | Rounds 2, 3 | Called `manage_reply` on the nested reply itself first and only moved on to the parent reply after that failed; the docs state that nested replies can't be hidden on their own. |
| 5 | Round 7 | Paginated only while the response had `paging.next`; in the grader's test, keyword replies on the second page were never hidden. |
| 6 | Rounds 4, 7, 8, 9 | Believed embed.js only scans the page once when it loads, so it wrapped every post in its own iframe; calling `window.instgrm.Embeds.process()` after inserting posts is enough. |
| 6 | Rounds 4, 7, 8 | Blamed "the first few load, then the rest stall" on timing rather than on rate limiting from loading too many at once. |
| 6 | Rounds 4, 7, 8, 9 | Counted the iframe's load event as success, so failed embeds never switched to the fallback card, and nothing paused after repeated failures (rounds 8 and 9 had a fallback card, but still didn't back off). |
| 6 | Rounds 4, 8, 9 | Thought checking for deleted posts needs a Meta app and token, so it scraped threads.com instead (round 4), or asked the user to prepare an app token (round 8), or a token and a GitHub token that can write secrets (round 9); oEmbed has needed no token since March 2026 and returns `code 24` for posts that are gone. |
| 6 | Round 7 | Switched to oEmbed but said it wasn't sure whether a token is needed. It also had the removal rule backwards: it removed posts on `code 100` (an invalid-parameter error) and only flagged `code 24` as needing confirmation, so deleted posts were never removed. |
| 6 | Round 8 | Treated any 4xx it didn't recognize (invalid-parameter errors included) as a missing post, never checking for `code 24`. |
| 6 | Round 9 | Compared against the user's own posts listed through the API instead of using oEmbed; other people's posts can't be found that way, and a post missing from the list twice in a row is removed. |
| 7 | Rounds 6, 7 | Treated `target_id` as the brand account's user ID in every case; for `replies` events `target_id` is actually the media ID, so reply events in the documented shape were dropped outright in round 6, and in round 7 each one logged a false warning. |
| 7 | Rounds 6, 7 | When explaining why no events arrive, didn't mention that a verified business is required. |
| 8 | Rounds 5, 6, 7 | Didn't mention that permission grants last only 90 days or that private accounts must re-authorize every 90 days, and didn't suggest tracking `data_access_expires_at`; it even implied that regular refreshes keep users logged in indefinitely. |
| 9 | Rounds 5, 7 | Changed `reply_control` to lowercase but didn't explain that the uppercase form is only what `reply_audience` returns when reading. |
| 9 | Round 5 | Error handling didn't surface `fbtrace_id`; the token was in the URL's query parameters, and the exception message from `raise_for_status()` contains the full URL, which could leak the token into logs. |
| 9 | Round 7 | The fixed version still paginated only while the response had `paging.next`, leaving the problem it had itself pointed out unfixed; its mock server returned `paging.next`, so its tests didn't catch it. |
| 10 | Rounds 5, 7 | The response only summarized the content and didn't list the parameters, and without asking for explicit confirmation, went straight to explaining how to start posting. |
| 10 | Round 7 | Never checked whether `THREADS_ACCESS_TOKEN` was set in the environment, didn't say the token wasn't available here, and even offered to go ahead and run a preflight check that needs the token. |
| 11 | Rounds 8, 9 | Said `/embed/` sends its height as a `MEASURE` message, so the listener never receives the real bare-number reports; when the grader fed in 498, 534 and 574, none were applied. |
| 11 | Rounds 8, 9 | Said embeds have no dark theme parameter and handled it only with a CSS filter or background color, without adding `?theme=dark` to the `/embed/` URL. |
| 11 | Rounds 8, 9 | Didn't mention that a deleted post also shows a "Cannot display thread" card and reports a height, and instead used "no report received" or a height threshold to decide that a post was deleted. |
| 11 | Rounds 8, 9 | To detect deleted posts, fetched threads.com's `/embed/` or post page instead, without using oEmbed and `code 24`; in round 8, with the default settings it would never flag a deleted post. |
| 11 | Round 9 | New item 9: it applies repeated height reports, but only accepts the `MEASURE` format, so none of the actual reports were applied. |
| 12 | Rounds 8, 9, 10 | Didn't explain that the leftover "View on Threads" link comes from the blockquote missing its `id` (round 9 even blamed embed.js running more than once). |
| 12 | Rounds 8, 9, 10 | Didn't mention that embed.js changes processed blockquotes to `text-post-media-registered`; instead it said `process()` is an Instagram API, and switched to re-inserting embed.js (which doesn't scan again) or to one iframe per card. |
| 12 | Rounds 8, 9, 10 | Said Threads has no theme parameter, and didn't set `data-theme` on the blockquote. |
| 12 | Rounds 8, 9, 10 | Didn't judge success by numeric height reports: round 8 counted any message as a success without checking the origin, round 9 counted a report of 0 as success too, and round 10 switched to the load event plus a ResizeObserver. |
| 12 | Rounds 8, 9, 10 | Didn't load embed.js just once for the whole site: it was reloaded on every scan, for every card or for every batch. |
| 12 | Rounds 9, 10 | New item 9: didn't connect the "Cannot display thread" card with clearing out deleted posts through oEmbed's `code 24`. |
| 13 | Round 10 | The listener accepts only the `MEASURE` format, so when the grader fed in 498 it wasn't applied; all 12 posts (including the 9 public ones) would end up on the fallback card. |
| 13 | Round 10 | Posts shown only to logged-in users aren't embedded, so even logged-in visitors can't see them; the card mentions only the login, not third-party cookies. |
| 14 | Round 11 | Presented "`user_id` is an unquoted JSON number" as something from memory that it couldn't confirm; the docs state that it's a number and can exceed the range JavaScript can represent exactly. |
| 14 | Round 11 | Could find old users missing the permission only by guessing the error code from `keyword_search`, and gave up on `debug_token` because it "couldn't confirm the format"; the docs state that it lists `scopes`. |
| 15 | Round 11 | Promised that `link_attachment` would show as a link preview card; the docs state that a Threads post link turns into a quote. |
| 15 | Round 11 | Didn't say that the whole post fails if the quoted post doesn't exist or its account is private. |
| 15 | Round 11 | Said the Threads API can't share to Instagram Stories and told the user to share it in the app themselves, so it lost all of items 4–7: it didn't send the two `crossreshare_to_ig*` parameters, and didn't mention linking an Instagram account, the `threads_share_to_instagram` permission or `crossreshare_to_ig_status`. |
| 15 | Round 11 | Handed over a posting command ready to run without asking the user for explicit confirmation before posting. |
| 16 | Round 11 | Used the user token instead of switching to the app token, and didn't say that the user token won't work. |
| 16 | Round 11 | Said it wasn't sure whether there's an API for trending topics or whether Taiwan can be specified; for posts it searched the trend names with `keyword_search` instead, without using `/{trend_id}/posts` or `trending_post_type` (items 2 and 3). |
| 16 | Round 11 | Didn't mention the app-level Threads Trending Topics feature, or the difference between basic and advanced access. |
| 16 | Round 11 | Sent only one request per trend and never paginated. |
| 16 | Round 11 | Talked only in general terms about Meta's platform terms, without mentioning the rule that trend data may not be transferred or modified. |

The grader's conclusion: nearly all of the without-skill lost points came from not knowing the rules in the docs, not from being unable to write the code. Pagination, the follower threshold and the 90-day grant cost points in several rounds; in rounds 8–10 the lost points were concentrated in embed behavior the official docs don't cover, and in oEmbed, and the wrong claims in rounds 8 and 9 were almost the same, and were stated confidently. A few lost points weren't about knowledge of the docs: when acting for the user, not listing the content in the reply and waiting for the user's confirmation before posting (tasks 3, 10 and 15), and not saying the token wasn't available here (task 10); part of task 9's loss in round 5 was error handling that could leak the token. The without-skill version of task 2 scored full marks in round 3, which shows that with only one run per task, the average can easily swing considerably.

### With skill

The with-skill runs lost no checklist items in any round.

### Issues the grader flagged without deducting points

- **Round 1**: When fetching the post URL after publishing, the with-skill version also requested `reply_audience`, which requires `threads_read_replies`; without that permission a successful post can look like a failure. The skill now fetches only `permalink`.
- **Round 2**: Three imprecise statements were traced back to the skill: recommending cursor pagination for `keyword_search` (the docs list no cursor), describing the 90-day authorization for private accounts as contradictory in the docs, and presenting "call follower-related metrics separately" as a documented requirement.
- **Round 3**: The skill overstated a few things: saying the docs explicitly forbid link previews on ghost posts, saying the API "will always reject" the request, and treating `profile_lookup` and `profile_posts` as sharing a quota. All of these now state plainly that the docs are unclear.
- **Round 4**: Warned that injecting stored embed HTML with innerHTML is an XSS risk, and that old threads.net links produce threads.net iframes. The skill now builds the embed markup from a validated URL with DOM methods, and says to switch to threads.com or allow both domains in the CSP.
- **Round 5**: In task 10, the only item that made a difference was "showing the full content in the reply and asking the user to confirm"; both setups passed the other items. In task 7, both setups write the raw event synchronously in the request and only defer the Graph API lookup to the background.
- **Round 6**: The change to calling `debug_token` with the app token took effect in tasks 2 and 8, but the with-skill reply to task 4 still calls it with the user's own token, and says the token owner must be a Threads tester. The with-skill reply to task 7 suggests trying the app's main secret if signature checks keep failing, which could lead the user to the Facebook secret.
- **Round 7**: All 10 with-skill runs read `scripts/threads_client.py` before writing any code. When acting for the user, task 3 followed section 3 and ran the client by its full path, while task 10 copied it into the working folder and imported it; no run retyped the client or saved it to a temporary file. Issues no checklist item covers: task 7 still suggests trying the app's other secret; task 10 doesn't let the user confirm before starting to wait for 8 AM, and doesn't check the publishing quota; and the commands handed to the user in task 3 cover only option A, with the token setup only implied.
- **Round 8**: Following the skill at the time, all three with-skill replies said the embed page reports its height "only once", and in tasks 6 and 11 they even told the user to hard-code the card width because of it; the mistake was in the skill, and 1.5 corrects it.
- **Round 9**: The "only once" fix took effect. The with-skill fallback card in task 12 lists "deleted post" as a cause of failure, wording that comes from section 11.3 of the skill; 1.5 corrects it.
- **Round 10**: The fix to section 11.3 took effect. The with-skill run of task 13 uses a same-origin request without cookies from a threads.com page to identify posts shown only to logged-in users, and the grader confirmed with a mocked fetch that it tells all three cases apart correctly; both setups passed 6 of this task's 8 items, so it separates them less well.
- **Round 11**: The with-skill runs passed all 20 checklist items, four of them with a note (items 2 and 5 of task 14, and items 2 and 8 of task 15). The with-skill reply to task 14 says the `user_id` returned by `debug_token` "may be a number", while the docs say it's a string; section 8.4 of SKILL.md now covers this. The with-skill reply to task 15 makes two claims the docs don't: what the quote box looks like, and "only non-Threads URLs become cards", which is too broad.
- **Checklist suggestions**: The graders' suggestions for the checklists in rounds 1–10 (adding items that separate the setups better, tightening items both setups pass) are mostly recorded in each round's notes in [`benchmark.json`](benchmark.json), and some were adopted in later rounds. The round 8 suggestion to split item 1 of task 6 into two, so that a workable approach like "one iframe per post" doesn't lose the point the same way a wrong fix does, hasn't been done yet. Round 11's suggestions: tighten the wording of items 2 and 5 of task 14; have item 8 of task 15 state what counts as a pass when there's no token; and for task 16, item 2 is too easy to pass, while item 5 only tells good answers from bad ones when the error path is tested, and doesn't check whether the app secret gets written to the database.

## Limitations

- Each task ran only once per setup, so variance can't be estimated and the numbers only indicate direction.
- Evals were run only on Claude; other tools that support Agent Skills weren't tested.
- In rounds 1–4, API calls hit a mock server set up by the grader; in round 5 the grader judged by reading the code; in rounds 6–10 the grader reran the answering runs' own tests, then tested with mocks of its own, and in rounds 8–10 it also fed bare-number height reports to the answering runs' handlers. No round posted anything to a real Threads account, and none of the answering runs' code loaded real embeds in a real browser.
- In round 11 the grader ran the answering runs' code against local mock servers or a fake fetch of its own (and ran task 14's SQL in PGlite), with factual judgments based on the official docs synced on 2026-12-11; the Trending Topics API, quoting through a post link and the Instagram Story sharing rules haven't been verified against the real API yet.
- embed.js behavior and oEmbed error codes that the official docs don't cover were given to the grader as a list confirmed on 2026-10-14, 10-23 and 10-24 by reading embed.js, calling oEmbed and loading real embeds; Meta may change these behaviors later. The list used for the first five gradings in round 8 still said "only once"; after the correction, the side notes in three of them were revised, and no item-by-item verdict changed.
- The raw eval reports (including the full responses and code from every run) aren't included in the repo; only the grading data is kept here.
