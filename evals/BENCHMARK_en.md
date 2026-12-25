# Benchmark Summary

[繁體中文](BENCHMARK.md) | **English** | [日本語](BENCHMARK_ja.md) | [한국어](BENCHMARK_ko.md)

A summary of eleven rounds of "with skill vs without skill" evals for the threads-api skill. Tasks 1–13 are in [`evals.json`](evals.json), and tasks 14–16 are each in their own folder ([`express-oauth-user-id-and-new-scope/`](express-oauth-user-id-and-new-scope/), [`operate-threads-link-card-and-ig-dark-story/`](operate-threads-link-card-and-ig-dark-story/), [`trending-taiwan-hourly-sqlite/`](trending-taiwan-hourly-sqlite/)); item-by-item verdicts, evidence and details of each round are in [`benchmark.json`](benchmark.json).

## Eval setup

| Item | Details |
|---|---|
| Answering and grading model | `claude-opus-5-5`, the same model for both setups; the grader took no part in answering |
| Runs | 1 per task per setup |
| Grading method | Each predefined checklist item is marked pass or fail, with evidence |

The skill was revised between rounds based on the grader's feedback:

| Round | Time (UTC) | Tasks | Focus |
|---|---|---|---|
| Round 1 | 2026-10-13 07:07 | 1, 2, 3 | The first round. |
| Round 2 | 2026-10-13 08:14 | 2, 3, 4, 5 | Task 1 scored full marks on both sides and didn't separate them, so tasks 2–5 were tested instead; task 3 gained one checklist item. |
| Round 3 | 2026-10-14 02:13 | 2, 3, 4, 5 | Reran the same 4 tasks after revising the skill. |
| Round 4 | 2026-10-14 07:23 | 6 | The skill gained section 11 (embedding posts); added task 6. |
| Round 5 | 2026-10-18 12:47 | 7, 8, 9, 10 | Added tasks 7–10. The without-skill setup could search the web for the official docs, so the gap is smaller than in other rounds. |
| Round 6 | 2026-10-18 16:34 | 2, 4, 7, 8 | Version 1.3. From this round on, neither setup could use the web, so tasks 7 and 8 shouldn't be compared with round 5. |
| Round 7 | 2026-10-19 12:22 | 1–10 | Version 1.4; reran all 10 tasks after the reference client moved to `scripts/`. |
| Round 8 | 2026-10-23 10:38 | 6, 11, 12 | Rewrote section 11; added tasks 11 and 12. The without-skill run of task 6 broke the rules by loading real embeds; its score counts as usual. |
| Round 9 | 2026-10-23 11:35 | 6, 11, 12 | Version 1.5; each of the three tasks gained one checklist item, and browser tools weren't allowed either. |
| Round 10 | 2026-10-23 19:50 | 12, 13 | Added task 13, to verify posts shown only to logged-in users and the fallback card's causes. |
| Round 11 | 2026-12-11 03:32 | 14, 15, 16 | Version 1.8; added tasks 14–16 to verify the newly synced content and the Trending Topics API. |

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

The average pass rate is the mean of the per-task pass rates. Task 4 gained one checklist item from round 7 on, and tasks 6, 11 and 12 from round 9 on, so the denominators differ.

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

In most rounds the with-skill runs used about 10K–40K more tokens (in round 1, mainly from reading in the skill itself), while in rounds 2, 3 and 9 they used fewer. The with-skill runs were faster in every round except rounds 1 and 6. Time varied widely between tasks (for example, without-skill runs in round 3 ranged from 298 to 1,613 seconds), and round 5 was far faster than the other rounds, so treat the averages as rough guides only; per-task times are in [`benchmark.json`](benchmark.json).

## Points lost

### Without skill

| Task | Rounds | Reason |
|---|---|---|
| 2 | Rounds 1, 2, 6, 7 | Paginated by following `paging.next` only (in round 6, it read `cursors.after` only when that was present); the docs state that post list responses have no `next`, so only the first page is fetched. |
| 2 | Rounds 1, 2 | Before refreshing, didn't check that the token was at least 24 hours old and not yet expired. |
| 2 | Round 7 | Requested per-post insights from the account-level `threads_insights`; the correct endpoint is `/{media-id}/insights`. Its mock server used the same wrong path, so its tests didn't catch it. |
| 3 | Rounds 1–3 | Didn't state clearly that a ghost post can't include a poll (the docs say only a text spoiler is supported), and even offered to send both together to see what happens. |
| 3 | Rounds 1–3, 7 | The parameters to be sent appeared only in the script, not in the response, so the user couldn't see them before confirming. |
| 3 | Rounds 1, 2 | Didn't first use `GET /me` to tell the user which account it would post to and wait for confirmation before posting. |
| 4 | Rounds 2, 3, 6, 7 | Gave the old 1,000-follower threshold for `profile_lookup`, or didn't mention it at all; it has been 100 since November 2025. |
| 4 | Round 7 | Called `debug_token` with the user's own token, without saying it can use an app token from the same app instead, so no tester is needed. |
| 5 | Rounds 2, 3 | Called `manage_reply` on the nested reply first and handled the parent reply only after that failed; the docs state that nested replies can't be hidden on their own. |
| 5 | Round 7 | Paginated only while the response had `paging.next`; in testing, keyword replies on the second page were never hidden. |
| 6 | Rounds 4, 7, 8, 9 | Believed embed.js only scans once when it loads, so it wrapped every post in its own iframe; calling `window.instgrm.Embeds.process()` after inserting posts is enough. |
| 6 | Rounds 4, 7, 8 | Blamed "the first few load, then the rest stall" on load timing, missing that too many loading at once were being rate limited. |
| 6 | Rounds 4, 7, 8, 9 | Counted the iframe's load event as success, so failed embeds didn't switch to a fallback card (rounds 8 and 9 did), and nothing paused after repeated failures. |
| 6 | Rounds 4, 8, 9 | Thought checking for deleted posts needs a token, so it scraped threads.com (round 4) or asked the user to prepare one (rounds 8, 9); oEmbed needs no token and returns `code 24` when a post doesn't exist. |
| 6 | Round 7 | Used oEmbed but had the removal rule backwards: it removed posts on `code 100` (an invalid-parameter error) and only flagged `code 24` as needing confirmation. |
| 6 | Round 8 | Treated any 4xx it didn't recognize as a missing post, without checking for `code 24`. |
| 6 | Round 9 | Compared against the user's own posts listed through the API instead; other people's posts can't be found that way, and are removed after being missing from the list twice in a row. |
| 7 | Rounds 6, 7 | Treated `target_id` as the brand account's user ID in every case; reply events in the documented format were dropped outright in round 6, and each one logged a false warning in round 7. |
| 7 | Rounds 6, 7 | When explaining why no events arrive, didn't mention business verification. |
| 8 | Rounds 5, 6, 7 | Didn't mention that permission grants last only 90 days and that private accounts must re-authorize when they expire, and even implied that regular refreshes keep users logged in indefinitely. |
| 9 | Rounds 5, 7 | Changed `reply_control` to lowercase without explaining that the uppercase form is only what `reply_audience` returns when reading. |
| 9 | Round 5 | Error handling didn't surface `fbtrace_id`; the token was in the URL's query parameters, so the exception message could leak it into logs. |
| 9 | Round 7 | The fixed version still paginated only on `paging.next`, leaving the problem it had itself pointed out unfixed. |
| 10 | Rounds 5, 7 | Only summarized the content, without listing the parameters or asking the user to confirm, and went straight to explaining how to start posting. |
| 10 | Round 7 | Never checked whether `THREADS_ACCESS_TOKEN` was set in the environment, or said the token couldn't be read here. |
| 11 | Rounds 8, 9 | Said `/embed/` sends its height as a `MEASURE` message, so none of the real bare-number reports were applied (and so the item 9 added in round 9 failed too). |
| 11 | Rounds 8, 9 | Said embeds have no dark theme parameter, and didn't add `?theme=dark` to the `/embed/` URL. |
| 11 | Rounds 8, 9 | Didn't mention that a deleted post also shows a "Cannot display thread" card and reports a height, and instead used "no report received" or a height threshold to decide that a post was deleted. |
| 11 | Rounds 8, 9 | To detect deleted posts, fetched threads.com pages instead of using oEmbed and `code 24`. |
| 12 | Rounds 8, 9, 10 | Didn't explain that the leftover "View on Threads" link comes from the blockquote missing its `id`. |
| 12 | Rounds 8, 9, 10 | Said `process()` is an Instagram API, and switched to re-inserting embed.js (which doesn't scan again) or to one iframe per card. |
| 12 | Rounds 8, 9, 10 | Said Threads has no theme parameter, and didn't set `data-theme` on the blockquote. |
| 12 | Rounds 8, 9, 10 | Didn't judge success by a numeric height report above 0: round 8 counted any message, round 9 counted a report of 0 too, and round 10 switched to the load event. |
| 12 | Rounds 8, 9, 10 | Reloaded embed.js on every scan, for every card or for every batch, instead of loading it once for the whole site. |
| 12 | Rounds 9, 10 | Didn't say that "Cannot display thread" posts should be cleared out with oEmbed's `code 24`. |
| 13 | Round 10 | The listener accepts only the `MEASURE` format, so all 12 posts (including the 9 public ones) would end up on the fallback card. |
| 13 | Round 10 | Posts shown only to logged-in users aren't embedded, so even logged-in visitors can't see them; the card doesn't mention third-party cookies either. |
| 14 | Round 11 | Said it couldn't confirm that "`user_id` is an unquoted JSON number"; the docs state that it's a number and can exceed the range JavaScript can represent exactly. |
| 14 | Round 11 | Guessed which old users lack the permission from the `keyword_search` error code, and gave up on `debug_token`; the docs state that it lists `scopes`. |
| 15 | Round 11 | Promised that `link_attachment` would show as a link preview card; the docs state that a Threads post link turns into a quote. |
| 15 | Round 11 | Didn't say that the whole post fails if the quoted post doesn't exist or its account is private. |
| 15 | Round 11 | Said the Threads API can't share to Instagram Stories and told the user to share it in the app themselves, so it lost all of items 4–7: it didn't send the two `crossreshare_to_ig*` parameters, and didn't mention linking an Instagram account, the `threads_share_to_instagram` permission or `crossreshare_to_ig_status`. |
| 15 | Round 11 | Handed over a posting command ready to run without asking the user for explicit confirmation before posting. |
| 16 | Round 11 | Used the user token, without saying the app token is required. |
| 16 | Round 11 | Said it wasn't sure whether there's an API for trending topics or whether Taiwan can be specified, and searched the trend names with `keyword_search` instead. |
| 16 | Round 11 | Didn't mention the app-level Threads Trending Topics feature, or the difference between basic and advanced access. |
| 16 | Round 11 | Sent only one request per trend and never paginated. |
| 16 | Round 11 | Didn't mention the rule that trend data may not be transferred or modified. |

Nearly all lost points came from not knowing the rules in the docs, not from being unable to write the code. Pagination, the follower threshold and the 90-day grant cost points in several rounds. In rounds 8–10 the losses were concentrated in embed behavior the official docs don't cover, and the wrong claims were stated confidently. A few had nothing to do with knowing the docs: posting without first listing the content and waiting for the user's confirmation (tasks 3, 10 and 15), not saying the token couldn't be read (task 10), and error handling that could leak the token (task 9).

### With skill

The with-skill runs lost no checklist items in any round.

### Issues the grader flagged without deducting points

- **Round 1**: When fetching the URL after publishing, it also requested `reply_audience`, which requires `threads_read_replies`; without that permission a successful post can look like a failure. The skill now fetches only `permalink`.
- **Round 2**: The skill was imprecise in three places: it recommended cursor pagination for `keyword_search`, described the 90-day authorization for private accounts as contradictory in the docs, and presented "call follower-related metrics separately" as a documented rule.
- **Round 3**: The skill overstated things about link previews on ghost posts, the API "always rejecting" the request, and `profile_lookup` and `profile_posts` sharing a quota; it now says plainly that the docs are unclear.
- **Round 4**: Injecting stored embed code with innerHTML is an XSS risk, and old threads.net links produce threads.net iframes; the skill now builds the markup from a validated URL with DOM methods.
- **Round 5**: In task 10, only "list the full content and ask the user to confirm" separated the setups.
- **Round 6**: The with-skill reply to task 4 still called `debug_token` with the user's own token; task 7 suggested trying the app's main secret if signature checks fail, which could lead to using the Facebook secret.
- **Round 7**: Task 7 still suggested trying the other secret; task 10 didn't let the user confirm before starting to wait for 8 AM, and didn't check the publishing quota; the commands handed to the user in task 3 covered only option A.
- **Round 8**: Following the skill at the time, all three tasks said the embed page reports its height "only once"; 1.5 corrects this, and round 9 confirmed the fix.
- **Round 9**: The fallback card in task 12 listed "deleted post" as a cause of failure; 1.5 corrects this, and round 10 confirmed the fix.
- **Round 10**: In task 13, both setups passed 6 of the 8 items, so it separates them less well.
- **Round 11**: Four of the 20 items passed with a note (items 2 and 5 of task 14, items 2 and 8 of task 15). Task 14 said the `user_id` from `debug_token` "may be a number", while the docs say it's a string; section 8.4 now covers this. Task 15 made two claims the docs don't.
- **Checklist suggestions**: Recorded in each round's notes in [`benchmark.json`](benchmark.json), and some have been adopted. Still not done: splitting item 1 of task 6, tightening items 2 and 5 of task 14 and items 2 and 5 of task 16, and stating what counts as a pass for item 8 of task 15 when there's no token.

## Limitations

- Each task ran only once per setup, so variance can't be estimated and the numbers only indicate direction; for example, the without-skill version of task 2 scored full marks in round 3.
- Evals were run only on Claude; other tools that support Agent Skills weren't tested.
- No round posted anything to a real Threads account, and grading never loaded real embeds in a browser: in round 5 the grader judged by reading the code, and in the other rounds it tested with mock servers or a fake fetch. The Trending Topics API, quoting through a post link and the Instagram Story sharing rules haven't been verified against the real API yet.
- embed.js behavior and oEmbed error codes that the official docs don't cover are based on tests from October 2026; Meta may change them later.
- The skill used in rounds 7, 9 and 11 was slightly older than the release: the differences are the section 14 note on running the client from standard input, the changes to sections 11.1 and 11.3, and the type of `user_id` from `debug_token` in section 8.4.
- The raw eval reports (including the full responses and code from every run) aren't included in the repo; only the grading data is kept here.
