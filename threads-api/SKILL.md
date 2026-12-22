---
name: threads-api
description: "Use for Meta's Threads API and embedding Threads posts or profiles: code that posts, reads, searches, fetches trending topics, moderates, pulls insights or handles tokens/webhooks, and posting, replying or pulling stats for the user."
license: MIT
compatibility: "Operate mode runs the bundled client scripts/threads_client.py (Python 3.8+, standard library only) and needs HTTPS access to graph.threads.net plus THREADS_ACCESS_TOKEN from the environment or a .env file in the working folder. Build and Embed don't run it and need no token."
metadata:
  author: Scorpio-meow
  version: "1.9"
---

# Threads API

Playbook for Meta's Threads API, distilled from the official docs (synced 2026-12-22; the changelog's newest entry is still **2026-08-18**, although the pages have changed since without changelog entries, e.g. `is_made_with_ai`, oEmbed's `theme`, profile embeds, the Trending Topics API, the image size rules, quoting a post through its link, the Instagram Story sharing rules and share links in oEmbed). It serves three jobs:

- **Build** — write, review or debug code that calls the API.
- **Operate** — call the API on the user's own account: post, reply, delete, hide replies, read insights.
- **Embed** — show Threads posts or profiles on a website with oEmbed and embed.js, or add "share to Threads" buttons with Web Intents.

Statements are from the docs unless tagged *(practice)*, which marks engineering advice. If the API behaves differently from what's written here, or the user asks about something newer than the snapshot, check the live changelog (https://developers.facebook.com/documentation/threads/changelog) and the relevant page, since Meta also changes pages without a changelog entry: any docs URL plus `.md` returns the page as Markdown, and https://developers.facebook.com/documentation/threads/llms.txt lists the pages. The user's local copy of the docs works too, if one is available. Threads ads live in the Marketing API and are out of scope. Meta has also started documenting a Threads MCP server for connecting AI assistants to a Threads account (https://developers.facebook.com/documentation/threads/mcp-server). Its pages only ever had titles, and on 2026-12-11 they were gone from `llms.txt`, although that URL still served a title-only page; if the user asks about it, read the live pages rather than describing its tools or behaviour from memory.

Contents: 1 Core facts · 2 Build mode · 3 Operate mode · 4 Publishing · 5 Reading & search · 6 Replies & moderation · 7 Insights · 8 Auth & permissions · 9 Quotas · 10 Webhooks · 11 Embedding, oEmbed & Web Intents · 12 Troubleshooting · 13 Doc examples not to copy · 14 Reference client (`scripts/threads_client.py`)

## 1. Core facts (most bugs come from missing one of these)

- **Base URL** `https://graph.threads.net/v1.0/` (`graph.threads.com` is equivalent). Include `v1.0` on every Graph call; only the token endpoints in §8 are documented without it. `me` can stand in for `{threads-user-id}`.
- **Auth**: send `access_token` (query string for GET/DELETE, form body for POST). A user token may go in an `Authorization: Bearer <token>` header instead; the docs say so for user tokens only *(not yet tested live)*. *(practice: the header keeps the token out of URLs and access logs; keep app-token calls, the token endpoints in §8 and oEmbed on the documented parameter)*. These are Threads user tokens from the Threads OAuth flow (§8), not Facebook or Instagram tokens; the Trending Topics endpoints (§5) take the app token instead (§8.4). A Meta app has two ID/secret pairs; use the **Threads app ID / Threads app secret**.
- **Media goes by URL.** There is no upload endpoint: `image_url` / `video_url` must be publicly downloadable when Meta fetches them. Local files must be hosted first *(practice: S3/GCS/R2/CDN; if signed, keep the URL valid until processing finishes)*.
- **Publishing is two steps**: create a container (`POST /me/threads`), then publish it (`POST /me/threads_publish` with `creation_id`). Only text posts can skip step 2, via `auto_publish_text=true`. Containers not published within 24 h expire.
- **Container ID ≠ media ID.** Step 1 returns a container ID (used only for status checks and publishing); step 2 returns the media ID used for everything afterwards (permalink, insights, replies, delete).
- **No native scheduling.** To post later, the app runs the calls itself and should enforce the 250-posts/24 h quota itself *(practice: create the container shortly before publishing, since containers expire)*.
- **Write and read enums differ** — never compare one against the other:

| | When creating | When reading |
|---|---|---|
| post type | `media_type`: `TEXT`, `IMAGE`, `VIDEO`, `CAROUSEL` | `media_type`: `TEXT_POST`, `IMAGE`, `VIDEO`, `CAROUSEL_ALBUM`, `AUDIO`, `REPOST_FACADE` (poll and GIF posts read back as `TEXT_POST`) |
| who can reply | `reply_control`: `everyone`, `accounts_you_follow`, `mentioned_only`, `parent_post_author_only`, `followers_only` | `reply_audience`: the same values in UPPER_CASE |

  Keyword search's `media_type` filter takes `TEXT`, `IMAGE`, `VIDEO`.
- **Parameter encoding**: `poll_attachment`, `text_entities`, `text_attachment` and `gif_attachment` are JSON strings inside the form/query; `children` and `allowlisted_country_codes` are comma-separated; booleans are `true`/`false`.
- **Errors**: the docs only show the flat shape from the code exchange, `{"error_type": "OAuthException", "code": 400, "error_message": "…"}`. Live Graph calls return the standard Meta envelope `{"error": {"message", "type", "code", "fbtrace_id"}}`, where `code: 190` ("Invalid OAuth 2.0 Access Token") means a bad or expired token *(observed from the live API; not in this doc set)*. Parse both; log `fbtrace_id`, never the token.

## 2. Build mode — writing or fixing code

1. **Match the project.** Look for `package.json`/`tsconfig.json` (Node/TS: built-in `fetch` on Node 18+, or the project's HTTP client), `pyproject.toml`/`requirements.txt` (Python: the project's `requests`/`httpx`/`aiohttp`), `*.csproj` (C#: `HttpClient`), `go.mod`, and follow the existing style (sync vs async, config, logging). With no project and no stated stack, use Python with `requests`.
2. **Put the rules in the code, not in comments:**
   - Config from the environment or a secret store (`THREADS_ACCESS_TOKEN`; `THREADS_APP_ID`/`THREADS_APP_SECRET` for OAuth). The app secret stays server-side.
   - One request helper that adds the token (parameter or `Authorization: Bearer` header, §1), encodes params per §1, raises a typed error carrying `code`/`type`/`message`/`fbtrace_id`, and never logs the token.
   - Publish = create → poll status until `FINISHED` (handle `ERROR` with its `error_message`, `EXPIRED`, and a timeout) → publish → fetch `?fields=permalink` (§4.5). Keep that last lookup to `permalink`: fields such as `reply_audience` need extra permissions (`threads_read_replies`), and a failed lookup after a successful publish makes a good post look like a failure.
   - Validate inputs locally (§4.3–4.4) before spending quota; check `threads_publishing_limit` before batch or scheduled posting.
   - Paginate with `paging.cursors.after`, and `limit` ≤ 100 where the endpoint takes it (§5).
   - Don't blindly retry 4xx errors; back off on rate-limit errors.
3. **Read the reference client (`scripts/threads_client.py`, §14) and port its logic** rather than improvising the flow.
4. **Deliver** runnable files plus a line or two on configuring and running them. Size the work to the request: when the user asks for a function or module, give them that with the helpers it needs and a short usage example. Check it against a quick mock if that helps, but don't ship a large test suite, CLI or extra tooling nobody asked for; mention worthwhile extras in a sentence instead. Raise a gotcha only where the code handles it or the user's request runs into it.
5. **Reviewing or debugging**: check §1 and §12–13 first. Usual culprits: write/read enum mix-ups, no publish step, publishing before `FINISHED`, non-public media URLs, the Facebook app ID/secret instead of the Threads pair, a missing permission or tester role, JSON params sent unencoded, `curl -F` on a GET.

Official extras: sample app https://github.com/fbsamples/threads_api, Postman collection https://www.postman.com/meta/threads/overview (may lag the docs).

## 3. Operate mode — acting on the user's account

Publishing, replying, reposting, deleting and hiding replies change a real, public account; deletes are permanent and limited to 100/day. Work through these steps in order:

1. **Find the token.** Check `THREADS_ACCESS_TOKEN` in the environment, then a `.env` in the working/project folder. If neither exists, say so and ask the user to set it (or paste it, if they prefer). If they say it's already set but your shell can't see it, it most likely lives on their own machine: run the client there if you can reach that machine, otherwise hand over the command (step 7). Never echo the token, write it into chat, scripts or commits — pass it through the environment of the command that needs it. No token yet → walk them through §8.2–8.3.
2. **Verify** with `GET /me?fields=id,username` before anything else, and tell the user which account you're about to act on. `code 190` → expired or invalid (§8.4).
3. **Validate** the request against §4.3–4.4 (length, link count, feature compatibility, poll limits, media types). If it can't be done as asked, explain the conflict and offer the closest valid alternatives; never silently drop or change a requested feature. Then check the request against what the user is trying to achieve, and mention anything that would undercut it: timing (when the post goes up, and when a ghost post or poll will be gone, relative to what it promotes), links that look like placeholders or test hosts, a poll whose question isn't in the text (polls have no question field), a link the user expects to show as a preview card on a media post, or a link to another Threads post, which becomes a quote rather than a card (§4.3).
4. **Confirm before anything public or destructive.** Show exactly what will be sent, in the reply itself rather than only in a file: account, final text verbatim, media URLs, every parameter (e.g. `is_ghost_post=true`, `poll_attachment={…}`) and the counted length. Then wait for an explicit yes. "Just post it" approves exactly the content the user gave; it doesn't cover anything you had to change or choose for them. Read-only calls (profile, posts, insights, quotas) need no confirmation.
5. **Execute** with the reference client (`scripts/threads_client.py`, §14) where the token is available (the user's machine if the token lives there; copy the script over if that machine doesn't have this skill). Call it by its full path from the working folder, since it reads `.env` from the current folder (§14 covers skills whose files aren't on disk), and run `check spec.json` before `publish spec.json`.
6. **Report** the media ID and permalink, or the exact error, what it means and the fix (§12). Never retry a failed publish blindly. The client logs each container ID to stderr; check it with `get <container-id> fields=status,error_message`. `FINISHED` means publish that same container (`post me/threads_publish creation_id=<container-id>`) instead of creating a new one. `PUBLISHED` means it already went out; the same command then returns the existing post's media ID without posting it again.
7. If the API host can't be reached from your shell (proxy or DNS errors), say so and hand over the ready-to-run spec, command and token setup (PowerShell: `$env:THREADS_ACCESS_TOKEN="..."`; bash: `export THREADS_ACCESS_TOKEN=...`) instead of trying other routes. The command needs `scripts/threads_client.py`: give its full path if this skill is installed on the user's machine, otherwise hand over the file too.

## 4. Publishing

### 4.1 Flows

- **Text / image / video**: `POST /me/threads` with `media_type` + `text` / `image_url` / `video_url` + options → wait for `FINISHED` (§4.5) → `POST /me/threads_publish` with `creation_id=<container id>` → `{"id": "<media id>"}`.
- **Text in one call**: add `auto_publish_text=true` (TEXT only). The docs don't show what this call returns, so when you need the permalink afterwards, use the two-step flow or read the newest item of `/me/threads`.
- **Carousel** (2–20 images/videos, mixing allowed; counts as one post): create each item with `media_type=IMAGE|VIDEO`, `is_carousel_item=true`, its URL and optional `alt_text` → *(practice)* wait until every item is `FINISHED`, videos especially → create the parent with `media_type=CAROUSEL`, `children=<id1>,<id2>,…` plus the post-level fields (`text`, `reply_control`, `topic_tag`, spoilers, `is_made_with_ai`, …) → publish the parent.
- **Reply**: a normal container plus `reply_to_id=<media id>` → publish. Needs `threads_content_publish` + `threads_manage_replies`, and either owning the root post or holding `threads_keyword_search` / `threads_manage_mentions` (which lets you answer public posts found via search or mentions). 1,000 replies/24 h. *(practice: for long text, chain replies under your own post.)*
- **Quote**: a normal container plus `quote_post_id=<media id>`. A text post can also quote through `link_attachment` set to the post's permalink (`https://www.threads.com/@{username}/post/{shortcode}`) or share link (`https://www.threads.com/share/{share-code}`), or with that URL as the first link of its text (§4.3); if both are set, `quote_post_id` wins and the link is ignored. Either way the request fails if the quoted post doesn't exist or you can't quote it, e.g. because its owner's profile is private.
- **Repost**: `POST /{media-id}/repost` (no container; needs `threads_content_publish`) → `{"id": "<repost id>"}`; reposts read back as `REPOST_FACADE` with `reposted_post`.
- **Delete**: `DELETE /{media-id}` → `{"success": true, "deleted_id": "…"}`. Own posts only, needs `threads_delete`, 100 deletes/24 h, permanent.
- If the user enabled fediverse sharing, eligible API posts are shared to the fediverse too.

### 4.2 Container parameters (`POST /{user}/threads`)

| Param | Works with | Notes |
|---|---|---|
| `media_type` | all | `TEXT`, `IMAGE`, `VIDEO`, `CAROUSEL`; always send it, carousel items included |
| `text` | all | Required for TEXT; 500-char limit (§4.4) |
| `image_url` / `video_url` | IMAGE / VIDEO | Public URL |
| `is_carousel_item` | carousel items | `true` |
| `children` | CAROUSEL | Comma-separated item container IDs, 2–20 |
| `reply_to_id` | any | Media ID being answered |
| `quote_post_id` | any | Media ID being quoted |
| `reply_control` | any | `everyone`, `accounts_you_follow`, `mentioned_only`, `parent_post_author_only`, `followers_only` |
| `enable_reply_approvals` | not ghost posts | Replies wait for approval (§6) |
| `topic_tag` | any | 1–50 chars, no `.` or `&`; one topic per post; preferred over an in-text `#tag` |
| `link_attachment` | TEXT only | URL shown as a preview card. Without it, the first URL in a text-only post becomes the card. A Threads post URL quotes that post instead of making a card (§4.3) |
| `poll_attachment` | TEXT only | `{"option_a":"…","option_b":"…","option_c":"…","option_d":"…"}`: a and b required, c and d optional, each 1–25 chars. There's no poll-duration parameter; read `expiration_timestamp` |
| `gif_attachment` | TEXT only | `{"gif_id":"<GIPHY id>","provider":"GIPHY"}`. GIPHY only (Tenor support ended 2026-03-31) |
| `text_attachment` | TEXT only | `{"plaintext": "≤10,000 chars", "link_attachment_url": "…", "text_with_styling_info": [{"offset":0,"length":7,"styling_info":["bold","italic"]}]}`; styles `bold`, `italic`, `highlight`, `underline`, `strikethrough`, ranges must not overlap. Not with a poll; no `link_attachment_url` if the post has `link_attachment` |
| `text_entities` | text spoilers | `[{"entity_type":"SPOILER","offset":0,"length":5}]`, ≤10 entities; offsets are 0-based *(practice: the docs don't define the offset unit; test with emoji or CJK text)* |
| `is_spoiler_media` | IMAGE, VIDEO, CAROUSEL | On a carousel, set it on the parent; it covers every item |
| `alt_text` | IMAGE, VIDEO (incl. carousel items) | ≤1,000 chars; not for TEXT |
| `is_ghost_post` | TEXT only | Auto-archives after 24 h. Can't be a reply, and reply approvals can't be enabled. Beyond that the docs only say text spoilers are the one supported feature, so expect polls, GIFs, link/text attachments and quotes not to work, and don't count on location, geo-gating, topic tags, cross-sharing or the AI label either. The docs don't say whether the API rejects these with an error or silently drops them, nor whether a URL typed into the text gets a preview card; say that rather than promising either outcome |
| `allowlisted_country_codes` | any | ISO 3166-1 alpha-2, comma-separated (`US,CA`); only when `GET /me?fields=is_eligible_for_geo_gating` is true. The author always sees the post |
| `location_id` | any | From `GET /location_search` (§5); needs `threads_location_tagging` |
| `crossreshare_to_ig` / `crossreshare_to_ig_dark_mode` | any | `crossreshare_to_ig=true` also shares the post to the linked Instagram account as a Story, in light mode; for dark mode add `crossreshare_to_ig_dark_mode=true` on the same request (the dark-mode flag alone shares nothing). Needs `threads_share_to_instagram` on top of `threads_content_publish`. Without a linked Instagram account, container creation is rejected. The Story goes through the normal Instagram Story flow, so the account's Instagram privacy and Story-audience settings apply. The `threads_publish` response can carry `crossreshare_to_ig_status` (`SUCCESS`/`FAILED`): a Story that fails after publishing leaves the Threads post up, and a missing status confirms nothing about the Story |
| `is_made_with_ai` | TEXT, IMAGE, VIDEO, CAROUSEL (parent only) | `true` discloses AI-generated content and shows the AI info label, like the composer's AI-label option; default `false`. Set it on the container, not on `threads_publish`. Leaving it off doesn't stop Threads' automatic AI labeling |
| `auto_publish_text` | TEXT only | Publish without step 2 |

### 4.3 Compatibility traps

- TEXT-only features (link card, poll, GIF, text attachment, ghost post, auto-publish) can't be combined with image, video or carousel posts. A URL typed into the text of a media post stays plain text: it still counts toward the link limit but gets no preview card.
- Ghost posts: TEXT only, never a reply, no reply approvals; per the docs, text spoilers are the only supported feature. If the user wants a poll, link card, GIF, text attachment or quote on a disappearing post, explain that the docs don't support it (they don't say whether the API errors out or silently drops it) and offer the alternatives (ghost post without it, or a regular post with it).
- Polls: TEXT only and never together with a text attachment.
- Links: at most 5 unique URLs per post, counting URLs in `text` plus `link_attachment` / `text_attachment.link_attachment_url` when different. More fails at container creation with `THREADS_API__LINK_LIMIT_EXCEEDED`.
- In-text tags (legacy): the first valid `#tag` wins; it ends at whitespace, `.`, `&`, `@`, `!`, `?`, `,`, `;` or `:`; `#1` (digits only) isn't a tag.
- Media spoilers need IMAGE, VIDEO or CAROUSEL; text spoilers go in `text_entities`.
- AI label: on a carousel, `is_made_with_ai` goes on the parent; `is_made_with_ai=true` on a carousel item returns an error.
- Links to Threads posts: a Threads post URL (permalink or `threads.com/share/` link) that would become the link card quotes that post instead of showing a card. The docs say so for `link_attachment`; since they also make the first link of a text-only post the link attachment when there's none, expect the same for a post URL placed first in the text. The container is rejected if the post doesn't exist or can't be quoted (e.g. its owner is private); with `quote_post_id` also set, the link is ignored. No parameter turns a Threads post link into a card, so tell the user the post will appear as a quote, and check that the linked post is public and still exists.
- Instagram Story sharing: `crossreshare_to_ig=true` turns it on; `crossreshare_to_ig_dark_mode=true` only picks the dark theme and shares nothing by itself. An account with no linked Instagram account gets the container rejected, so the whole post fails, not just the Story.

### 4.4 Limits and media specs

- Text 500 chars, with emojis counted as their UTF-8 byte length (most emoji 4, ☕️ 6). Text attachment 10,000; alt text 1,000; topic tag 50; poll option 25.
- Carousel 2–20 items. 250 published posts per profile per 24 h (a carousel counts once).
- **Images**: JPEG or PNG, ≤ 8 MB, aspect ratio ≤ 10:1, width ≥ 320 px (narrower images are scaled up), sRGB (others converted). Large images are scaled down, not rejected: anything over 4096 × 4096 px is scaled to fit inside it, and images at 2:1 or wider are scaled down to about 16.8 megapixels. Earlier versions of the docs gave a 1440 px maximum width instead.
- **Videos**: MOV or MP4 with no edit lists and the moov atom at the front; H.264 or HEVC, progressive, closed GOP, 4:2:0; 23–60 fps; ≤ 1920 px wide; aspect 0.01:1–10:1 (9:16 recommended); ≤ 100 Mbps VBR; AAC ≤ 48 kHz, mono or stereo, 128 kbps; > 0 and ≤ 300 s; ≤ 1 GB.
  *(practice)* Conform a file with `ffmpeg -i in.mov -vf "scale='min(1920,iw)':-2" -c:v libx264 -pix_fmt yuv420p -r 30 -c:a aac -ar 48000 -ac 2 -b:a 128k -movflags +faststart -use_editlist 0 out.mp4` (without `-use_editlist 0`, ffmpeg writes edit lists).

### 4.5 Container status

`GET /{container-id}?fields=status,error_message` → `IN_PROGRESS`, `FINISHED`, `ERROR`, `EXPIRED` (not published within 24 h) or `PUBLISHED`.
`error_message` values: `FAILED_DOWNLOADING_VIDEO`, `FAILED_PROCESSING_AUDIO`, `FAILED_PROCESSING_VIDEO`, `INVALID_ASPEC_RATIO` (sic; match it exactly), `INVALID_BIT_RATE`, `INVALID_DURATION`, `INVALID_FRAME_RATE`, `INVALID_AUDIO_CHANNELS`, `INVALID_AUDIO_CHANNEL_LAYOUT`, `UNKNOWN`.
The docs put average processing at about 30 s and recommend polling about once a minute for at most 5 minutes *(practice: text and images are usually ready within seconds, so check early and back off; give videos the whole window)*. If `threads_publish` returns no media ID, check the status instead of creating another container. Once it's `PUBLISHED`, sending `threads_publish` again with the same `creation_id` returns the existing post's media ID instead of posting again.

## 5. Reading and search

- **Profile**: `GET /me?fields=id,username,name,threads_profile_picture_url,threads_biography,is_verified` (also `is_eligible_for_geo_gating`, `recently_searched_keywords`). Only the token's own user.
- **Own posts**: `GET /me/threads?fields=…&since=…&until=…&limit=…` returns top-level posts only (replies: §6). Fields: `id, media_product_type, media_type, media_url, permalink, owner, username, text, timestamp, shortcode, thumbnail_url, children, is_quote_post, quoted_post, reposted_post, alt_text, link_attachment_url, gif_url, poll_attachment, topic_tag, is_spoiler_media, text_entities, text_attachment, has_replies, reply_audience, is_verified, profile_picture_url, location_id`, plus `allowlisted_country_codes` (geo-gating page). Nested objects need sub-field syntax: `poll_attachment{option_a,option_b,option_c,option_d,option_a_votes_percentage,option_b_votes_percentage,option_c_votes_percentage,option_d_votes_percentage,total_votes,expiration_timestamp}`, `location{id,name,address,city,country,latitude,longitude,postal_code}`. The current docs show `location` wrapped as `{"data": [{…}]}` (earlier versions showed a flat object), so read `location.data[0]` and accept the flat shape too. `permalink` is omitted for copyright-flagged media; `owner` appears only on your own top-level posts.
- **One post**: `GET /{media-id}?fields=…`. Until `threads_basic` has advanced access, only posts by Threads testers are readable.
- **Ghost posts**: `GET /me/ghost_posts` (`ghost_post_status` `ACTIVE`/`ARCHIVED`, `ghost_post_expiration_timestamp`).
- **Mentions**: `GET /me/mentions?fields=…` needs `threads_manage_mentions`; posts by private accounts are excluded.
- **Public profiles** (`threads_profile_discovery`): `GET /profile_lookup?username=<exact, no @>` → `username, name, profile_picture_url, biography, follower_count, likes_count, quotes_count, reposts_count, views_count, is_verified` (`follower_count` is the current total; the likes, quotes, reposts and views counts cover the past 7 days); `GET /profile_posts?username=…&fields=…` takes the own-posts fields minus `owner`. Only public profiles with ≥ 100 followers. Each endpoint's page lists 1,000 requests per rolling 24 h without saying whether the two share one quota *(practice: budget as if they do)*. With standard access only some official Meta accounts can be reached, including @meta, @threads, @instagram and @facebook.
- **Keyword / topic search** (`threads_keyword_search`): `GET /keyword_search?q=…` with optional `search_type=TOP|RECENT`, `search_mode=KEYWORD|TAG` (TAG = topic-tag search), `media_type=TEXT|IMAGE|VIDEO`, `author_username=<exact, no @>`, `since`, `until`, `limit`, `fields` (no `owner`). 2,200 queries per user per 24 h across all apps; queries with no results don't count; sensitive keywords return `[]`. Results use the read enums (`TEXT_POST`, …). Recent queries: `GET /me?fields=recently_searched_keywords`.
- **Locations** (`threads_location_tagging`): `GET /location_search?q=…` or `?latitude=…&longitude=…` (both together; can combine with `q`), `fields=id,name,address,city,country,latitude,longitude,postal_code` (default `id,name`); IDs come back as strings (older examples showed numbers); not paginated; 500 searches/24 h. With standard access it searches "Menlo Park" whatever query or coordinates you send (§8.2). One location: `GET /{location-id}?fields=…`.
- **Trending topics** (app token, §8.4; the **Threads Trending Topics** feature, not a `threads_*` scope, §8.1) *(docs only, not yet called live)*:
  - `GET /trending_topics?country_code=BR|JP|TW|US|VN` → `{"trends": [{title, description, trend_id}]}`. Only trends shown in Brazil, Japan, Taiwan, the US and Vietnam are available (the list was US and JP only on 2026-11-27), and JP trends have no `description`. Topics change at most once an hour *(practice: cache them for up to an hour instead of polling)*.
  - `GET /{trend-id}/posts?trending_post_type=recent|top&fields=…` → `data[]` of posts plus `paging`. The values are lowercase, unlike keyword search's `TOP|RECENT`. Common fields are `id, username, text, timestamp, media_type, media_url, gif_url, permalink`, and other media fields work too, except the reply fields (`conversation, has_replies, hide_status, is_reply, is_reply_owned_by_me, replied_to, replies, reply_approval_status, reply_approvals_enabled, reply_audience, root_post`) and `owner, allowlisted_country_codes, ghost_post_status, ghost_post_expiration_timestamp, children, poll_attachment, text_attachment, text_entities, deleted_at, insights, location_id`.
  - Without approval for the feature, the app gets basic access, which covers `/trending_topics` only. `/{trend-id}/posts` needs advanced access.
  - The data may only be read: the app may not transfer or modify it and must stop its users from doing so. Standard rate limits apply (§9).
  - The example's `paging.next` URL carries `access_token`, which here is the app token with the app secret inside. Never log, print or pass that URL to a browser; page with `after=<cursor>` instead.
  - *(practice)* In operate mode, run the reference client with the app token as `THREADS_ACCESS_TOKEN` for that command only (`get trending_topics country_code=JP`, `get <trend-id>/posts trending_post_type=top fields=id,username,text,permalink`), and skip §3 step 2: an app token has no user, so `GET /me` fails with it, which doesn't mean the token expired. The client masks `access_token=` values inside URLs in what it prints (§14).
- **Paging and filters**: `/threads`, `/replies`, `/mentions`, `/ghost_posts` and `/profile_posts` take `since`/`until` (Unix timestamp or a date such as `2026-01-01`; ≥ `1688540400`; `until` ≤ now), `limit` (default 25, max 100) and `before`/`after` cursors (never both). `/{media-id}/replies`, `/conversation` and `/pending_replies` take only `reverse` and `before`/`after` (plus `approval_status` on pending replies). `keyword_search` takes `since`/`until`/`limit` but documents no cursors. List responses carry `paging.cursors.before/after`, and the docs say they include no `next`/`previous` URLs (the trending posts example does show `paging.next`), so build the next request yourself with `after=<cursor>` and stop when there's no `after` or `data` comes back empty *(practice: if a `paging.next` URL does show up, following it is fine in code, but code that depends on it stops after the first page; the reference client prints it with the token masked, so page with `after` there)*.

## 6. Replies and moderation

- **Read** (`threads_read_replies`): `GET /{media-id}/replies` (direct replies only; recurse where `has_replies` is true) or `GET /{media-id}/conversation` (all depths, flattened; call it on root posts). `reverse` defaults to `true` (newest first). Extra fields: `root_post`, `replied_to`, `is_reply`, `is_reply_owned_by_me`, `hide_status` (`NOT_HUSHED`, `UNHUSHED`, `HIDDEN`, `COVERED`, `BLOCKED`, `RESTRICTED`), `reply_audience`; `username`/`permalink` only for public users and yourself; `is_verified`/`profile_picture_url` only on direct replies. The user's own replies: `GET /me/replies`.
- **Hide/unhide** (`threads_manage_replies`): `POST /{reply-id}/manage_reply` with `hide=true|false`. It works on top-level replies only, and hiding one hides its whole branch. A nested reply can't be hidden on its own: the only lever is hiding its top-level ancestor, which takes the ancestor and its other replies with it, so surface that trade-off rather than calling `manage_reply` on the nested ID. Only replies on the user's own posts can be moderated.
- **Near-real-time moderation**: the `replies` webhook (§10) avoids polling; polling `/{media-id}/replies` also works within the app-level rate limit (§9).
- **Who can reply**: `reply_control` at creation (§4.2).
- **Reply approvals**: create with `enable_reply_approvals=true`; list with `GET /{media-id}/pending_replies` (`approval_status=pending|ignored`, case-sensitive, default both; field `reply_approval_status`); decide with `POST /{reply-id}/manage_pending_reply` and `approve=true|false` (ignored replies can still be approved later).

## 7. Insights (`threads_manage_insights`)

**Per post**: `GET /{media-id}/insights?metric=views,likes,replies,reposts,quotes,shares` → `data[]` of `{name, period: "lifetime", values: [{value}], title, description, id}`. Values are lifetime totals *(practice: for daily numbers, store a snapshot each day and take differences)*. On a root post `replies` counts all replies, on a reply only direct ones; metrics of nested replies aren't included. Reposts (`REPOST_FACADE`) return an empty list. `views` and `shares` are labelled "in development".

**Per account**: `GET /me/threads_insights?metric=…&since=<unix>&until=<unix>`

| Metric | Response shape | Notes |
|---|---|---|
| `views` | time series `values: [{value, end_time}]` | profile views |
| `likes`, `replies`, `reposts`, `quotes` | `total_value: {value}` | `replies` counts top-level replies |
| `clicks` | `link_total_values: [{value, link_url}]` | clicks on shared links |
| `followers_count` | `total_value: {value}` | no `since`/`until` |
| `follower_demographics` | "Total Value" per the docs, but the per-breakdown structure isn't shown; log the raw JSON first and parse defensively | needs `breakdown=country`, `city`, `age` or `gender` (exactly one per call); ≥ 100 followers; no `since`/`until` |

Here `since`/`until` take a Unix timestamp or a date such as `2026-01-01`, on or after `1712991600` (2024-04-13); the default range is yesterday → today; data before 2024-06-01 isn't guaranteed. *(practice, not a documented rule: since those two metrics don't support `since`/`until` and demographics takes one `breakdown` per call, the simplest setup is one call for `followers_count` and one per breakdown, separate from the date-ranged metrics.)*

## 8. Auth, permissions, app review

### 8.1 Permissions

| Permission | Needed for |
|---|---|
| `threads_basic` | every endpoint (always required) |
| `threads_content_publish` | creating/publishing posts, replies and reposts (also required for `crossreshare_to_ig*`); the post and reply fields of `threads_publishing_limit` |
| `threads_manage_replies` | POST reply endpoints (publishing replies, `manage_reply`, `manage_pending_reply`) |
| `threads_read_replies` | GET replies, conversation, pending replies; reading the `reply_audience` field; reply webhooks |
| `threads_manage_insights` | insights |
| `threads_delete` | deleting posts; delete webhooks |
| `threads_keyword_search` | keyword/topic search (and replying to posts found that way) |
| `threads_manage_mentions` | mentions endpoint and webhooks (and replying to mentions) |
| `threads_location_tagging` | `location_search`, `location_id` |
| `threads_profile_discovery` | `profile_lookup`, `profile_posts` |
| `threads_share_to_instagram` | `crossreshare_to_ig*` |

The Trending Topics API (§5) isn't on this list: it needs the app-level **Threads Trending Topics** feature, which grants basic access (`/trending_topics` only) until it's approved and advanced access (`/{trend-id}/posts` too) once it is, and it's called with the app token, not a user token.

### 8.2 Before App Review

- Create the app with the **Access the Threads API** use case; add permissions under Use cases → Customize. Settings holds the Threads app ID/secret, valid OAuth redirect URIs, and the deauthorize and data-deletion callback URLs.
- Test with **Threads Testers**: App roles → Roles → Add People → Threads Tester; the person accepts under Threads → Settings → Account → Website permissions. Testers can grant every permission; test tokens can come from the Graph API Explorer or the OAuth flow.
- Until a permission is approved (App Review, app published): publishing works only on behalf of the app's Threads Testers (the current docs no longer mention your own account, so add it as a tester too); `GET /{media-id}` only reads testers' posts; keyword search only finds the user's own posts; location search searches "Menlo Park" whatever the query or coordinates; mentions only come from testers; profile discovery only reaches some official Meta accounts (including @meta, @threads, @instagram, @facebook).
- To see what a user granted, call `debug_token` (§8.4) with the app token (`TH|<APP_ID>|<APP_SECRET>`) as `access_token`; it works for any user of the same app, tester or not. `scopes` shows grants, not App Review approval.

### 8.3 OAuth flow

1. Send the user to `https://threads.com/oauth/authorize?client_id=<THREADS_APP_ID>&redirect_uri=<registered URI>&scope=threads_basic,threads_content_publish,…&response_type=code&state=<csrf>` (on Android open it in a browser or webview, not the app).
2. The callback receives `?code=…#_`; strip the trailing `#_`. Codes last 1 h and work once. A denial returns `error=access_denied&error_reason=user_denied`.
3. Exchange it server-side: `POST https://graph.threads.net/oauth/access_token` (the docs' examples use `graph.threads.com`; both work) with `client_id`, `client_secret`, `code`, `grant_type=authorization_code`, `redirect_uri` (identical to step 1, and the dashboard may have added a trailing slash) → `{access_token, token_type: "bearer", user_id}`, valid 1 h. `user_id` is a JSON number and can exceed 2^53, so parsers that store numbers as doubles, such as JavaScript's `JSON.parse`, change it without an error. Use a parser that keeps large numbers intact, or ignore it and read the ID as a string from `GET /me?fields=id` with the new token.
4. Long-lived: `GET https://graph.threads.net/access_token?grant_type=th_exchange_token&client_secret=…&access_token=<short-lived>` → `{access_token, token_type, expires_in}` (about 60 days). The short-lived token must still be valid; server-side only.

Users grant only what `scope` lists, so list every permission the app needs there. When a new feature needs another permission, users who authorized earlier must authorize again before calls that need it work for them; send the full list then too, not just the new permission. `debug_token` (§8.4) shows what a token was granted.

### 8.4 Keeping tokens alive

- Refresh: `GET https://graph.threads.net/refresh_access_token?grant_type=th_refresh_token&access_token=<long-lived>` → a new 60-day token. Allowed once the token is ≥ 24 h old, and only while it's unexpired; an expired token can't be refreshed, so the user must authorize again.
- *(practice)* Refresh on a schedule well before expiry (e.g. when < 10 days remain, or weekly), store the new token and its expiry (from `expires_in`) atomically, and alert a human when a refresh fails.
- Permission grants last 90 days. Refreshing a long-lived token extends the grant another 90 days only for public profiles; for private profiles it doesn't, so those users must authorize again every 90 days. Read `data_access_expires_at` from `debug_token` and prompt re-authorization before it passes.
- Inspect a token: `GET /v1.0/debug_token?access_token=<app token, or a Threads tester's user token>&input_token=<token>` → `data{type, application, is_valid, issued_at, expires_at, data_access_expires_at, scopes[], user_id}`. Here `user_id` is a numeric string, unlike the bare number the code exchange returns (§8.3). The app token (`TH|<APP_ID>|<APP_SECRET>`, next item) is accepted since 2026-08-18, so a server can inspect its users' tokens without a tester. Either way, `access_token` must come from the same app as `input_token` (the users can differ); a token issued by another app fails with "The App_id in the input_token did not match the Viewing App". `scopes` lists what the user granted, not whether App Review approved those permissions; check approval in the App Dashboard.
- App token (server-side, for app-level calls such as `debug_token` and the Trending Topics API): `GET https://graph.threads.net/oauth/access_token?client_id=…&client_secret=…&grant_type=client_credentials` → `{"access_token": "TH|<APP_ID>|<APP_SECRET>", "token_type": "bearer"}`, or pass that same string directly as `access_token`. It contains the app secret, so keep it out of logs, client code and app binaries.

## 9. Quotas and rate limits

Per profile, rolling 24 h: **250 posts** (enforced at `threads_publish`), **1,000 replies**, **100 deletes**, **500 location searches**; keyword search 2,200 queries; `profile_lookup` and `profile_posts` 1,000 requests each per their pages (whether shared isn't stated). oEmbed: 1,000 requests/hour (loading embeds on a page has no documented limit; see §11.3). The Trending Topics API has no quota of its own beyond the standard limits, and its topics change at most once an hour.

`GET /me/threads_publishing_limit?fields=quota_usage,config,reply_quota_usage,reply_config,delete_quota_usage,delete_config,location_search_quota_usage,location_search_config` → `data[0]` holds each `*_usage` plus a `{quota_total, quota_duration: 86400}` config. Permissions depend on the fields: post fields need `threads_basic` + `threads_content_publish`; reply fields add `threads_manage_replies`; delete fields need `threads_basic` + `threads_delete`; location-search fields need `threads_basic` + `threads_location_tagging`.

App-level, per app–user pair, rolling 24 h: calls ≤ 4800 × impressions (impressions count as at least 10); CPU time ≤ 720000 × impressions; total time ≤ 2880000 × impressions.

## 10. Webhooks

- Setup: Use cases → Customize → Settings → add **Get real-time notifications with Threads Webhooks**; set the callback URL and verify token; subscribe to fields.
- Fields: `replies` (topic `moderate`; `threads_read_replies`), `delete` (`moderate`; `threads_delete`), `mentions` (`interaction`; `threads_manage_mentions`, plus `threads_read_replies` for `has_replies`/`is_reply`/`replied_to`/`root_post`), `publish` (`interaction`; also fires for the user's replies).
- Delivery requires the app in Live mode (Advanced Access for tech providers), a verified business, and the user's granted permissions; replies and mentions only fire on media owned by non-private accounts; delete and publish fire for public accounts or private ones that authorized the app. The docs conflict on App Review: the webhooks page says Advanced Access is needed to get notifications for all fields, the app-setup page says App Review isn't required — if a Live app gets no events, check Advanced Access next.
- Payload (flat, not the `entry[].changes[]` shape of other Meta webhooks): `{"app_id","topic","target_id","time","subscription_id","has_uid_field","values":{"value":{…media fields…},"field":"replies|mentions|delete|publish"}}`. `target_id` is the media ID for `replies` and `delete`, but the mentioned user's ID for `mentions`. Delete payloads carry `deleted_at`.
- *(general Meta webhooks behavior, outside this doc set)* Answer the GET verification by echoing `hub.challenge` when `hub.verify_token` matches; verify each POST's `X-Hub-Signature-256` (HMAC-SHA256 of the raw body with the app secret); return 200 quickly and process asynchronously.
- *(practice)* The same event can arrive more than once: make processing idempotent, keyed on `values.field` plus the media ID (`values.value.id`; for `replies` and `delete` that's also `target_id`), not on a hash of the raw body, since a redelivery isn't guaranteed to be byte-identical.

## 11. Embedding posts and profiles, oEmbed and Web Intents

### 11.1 Getting the embed HTML

- **oEmbed**: `GET https://graph.threads.net/v1.0/oembed?url=<URL-encoded post or profile URL>&maxwidth=<320–658>&theme=<light|dark|auto>` → `{type: "rich", version: "1.0", html, provider_name, provider_url, width}`. Works for text, image, video and carousel posts, but not for posts from private, inactive or age-restricted accounts or geo-gated posts *(observed 2026-10-24: posts Threads shows only to logged-in users, e.g. ones marked sensitive, still get HTML here, although most visitors can't see the embed; §11.2)*. 1,000 requests/hour. There's no `maxheight`: the embed is responsive, so its height follows the width and the content. Documented URL forms: posts `https://www.threads.com/@{username}/post/{shortcode}`, `https://www.threads.com/t/{shortcode}` and `https://www.threads.com/share/{share-code}` (share links, below), profiles `https://www.threads.com/@{username}` *(observed: `threads.net` hosts, trailing slashes and query strings are accepted too; the returned HTML uses `https://www.threads.com/t/{shortcode}?utm_source=th_embed&utm_campaign=threads_api`, or `https://www.threads.com/@{username}?utm_source=…` for a profile, as its permalink)*.
- **Profiles**: a profile URL returns an embed with the user's name, profile picture, bio, follower count and a **Follow** button, in the same response fields. Profiles of private, inactive or age-restricted accounts, and of users who turned off embeds, aren't supported. *(observed 2026-11-14: the HTML is the same `text-post-media` blockquote with `id="ig-tp-<username>"`; an unknown username returns HTTP 400 `code 100` subcode `2207047`, like a URL that isn't a Threads URL, not `code 24`.)*
- **Share links**: `https://www.threads.com/share/{share-code}` is what **Copy link** in the app's ⋯ menu gives, so accept it wherever users paste post links. It must point to a public post that can be embedded, with the same limits as a permalink. *(observed 2026-12-22: oEmbed returns exactly the HTML it returns for the permalink, with `/t/{shortcode}` as the post's URL; a made-up share code returns `code 24`.)* The share code isn't the shortcode, and embed.js doesn't resolve it: *(observed)* `/share/{share-code}/embed/` is an HTTP 404, so a blockquote or iframe built by hand from a share link never renders and stays a plain link. *(practice: to show the post, send the share link through oEmbed, and take the post's URL from the `data-text-post-permalink` in its HTML if you build the markup yourself or key embeds by shortcode. For anything other than showing it, such as a Web Intent's `*_shortcode`, get the URL by opening the share link in a browser, which redirects to the permalink, because the docs limit oEmbed data to display (Terms, below).)*
- **Theme**: `theme=light` (the default), `dark`, or `auto`, which follows the viewer's appearance setting. *(observed 2026-11-14: oEmbed writes the choice onto the blockquote as `data-theme`, `light` included; uppercase values are accepted; the fallback's inline style stays white in every mode.)*
- **Post identity** *(practice)*: one post shows up under several URLs (both hosts, `/t/`, `/@user/post/` or a share link, with or without a query, fragment or trailing slash). Key, dedupe and compare saved posts by the shortcode, taken from `/(?:post|t)/([A-Za-z0-9_-]+)` after dropping the query and fragment, rather than by the raw URL. A share link has no shortcode in it, so resolve it first (above). Key profile embeds by the username of a `/@<username>` URL with no further path.
- **Token**: none since 2026-03-03, per the changelog *(observed 2026-10: token-less calls succeed, and responses, errors included, carry `Access-Control-Allow-Origin: *`, so page or extension code can call it and read the error body)*. The App Access Tokens page still says oEmbed needs an app token; if a token-less call is ever refused, call it server-side with one (§8.4), never from browser code.
- **Errors** *(observed 2026-10)*:
  - Missing or non-embeddable post → HTTP 400, `code 24`, `error_subcode 4279056` ("Media Not Found", `is_transient: false`).
  - Not a Threads post URL → 400, `code 100`, subcode `2207047`.
  - `maxwidth` outside 320–658 → HTTP **500**, `code 100` ("Param maxwidth must be…"); a `theme` other than light, dark or auto → the same, "Param theme must be one of {AUTO, DARK, LIGHT}". These are validation errors, so don't retry them.
- **By hand** (posts only): on threads.com, choose **Get embed code** from the post's ⋯ menu, or **Embed code** from its share menu. The dialog previews **Light**, **Dark** or **Auto**, and **Copy** copies the code for the selected mode *(observed by Threadkeep: the dialog opens on Light)*. The link text is in the viewer's UI language; oEmbed's is English. Otherwise it's the same markup as oEmbed's HTML.
- **Terms**: the HTML, content and metadata may only be used to show the post or profile. The docs rule out consuming, manipulating, extracting or persisting them for anything else, analytics included. *(practice: keep the permalink as your record and fetch the HTML when you render or build the page; don't derive search indexes, stats or datasets from it. Treat embed code copied from the share menu the same way, since it's the same markup. Scraping threads.com pages instead is outside the API, and Meta's terms restrict automated collection.)*

### 11.2 How the embed renders

Everything in this subsection was observed in embed.js and live embeds since 2026-10 (last checked 2026-11-14). It's undocumented and may change. Profile embeds go through the same flow as posts.

- **Markup**: the HTML is `<blockquote class="text-post-media" data-text-post-permalink="<permalink>" data-text-post-version="0" id="ig-tp-<shortcode or username>" style="…" data-theme="<theme>">` around a "View on Threads" link with the Threads logo, then `<script async src="https://www.threads.com/embed.js">`. The inline style hard-codes a white card (`background:#FFF`, `min-width:270px`, `max-width` from `maxwidth`, 658px by default), so the fallback stays white on a dark page until the embed replaces it.
- **Lifecycle**:
  - embed.js turns each `blockquote.text-post-media` into an iframe of `<permalink minus query>/embed/<query>`, inserted before the blockquote at height 0. The iframe takes over the `text-post-media` class and the blockquote's class becomes `text-post-media-registered`, so each blockquote is processed once.
  - It loads **at most 3 at a time**. A slot frees when an iframe reports its height or after 10 s. It also re-scans once, 5 s after the DOM is ready.
  - The embed page reports its height as a bare number via `postMessage` from `https://www.threads.com` (`https://www.threads.net` for a threads.net iframe): once it has rendered, and again whenever its content changes height (posts with images sent 2–4 reports as the media loaded). Resizing the iframe from outside doesn't bring a new report. Keep listening, and apply every report above 0.
  - On that report embed.js sets the iframe's `style.height` and removes the element whose `id` the blockquote had. A blockquote without an `id` is never removed, so its link stays under the rendered post.
  - embed.js sizes whichever iframe on the page sent the report, including iframes you created yourself.
- **What the report means**:
  - A deleted post, or a shortcode that never existed, still renders a card: the embed page (HTTP 200) shows "Cannot display thread" (in the viewer's language), reports about 190 px, and embed.js removes the fallback just as for a real post. An unknown username does the same with "Cannot display profile". A replaced blockquote doesn't prove the post or profile exists.
  - A post Threads shows only to logged-in users (e.g. marked sensitive) gets an HTTP 500 error page instead (Meta's "Sorry, something went wrong", still on threads.com, so the frame's URL and origin look normal), and no height report, for viewers who aren't logged in to Threads or whose browser blocks third-party cookies (Safari and private windows do by default). Logged-in viewers who allow third-party cookies see the post. oEmbed returns HTML for these posts as usual.
  - An embed reports `0` when it loads while it isn't being rendered *(observed 2026-11-14)*. Embeds placed 6,000 px below the fold reported 0 within about a second, and so did every embed on a page open in a hidden browser pane or in a window that wasn't being painted. The same embeds reported real heights near the top of a visible page. No new report comes when the embed later scrolls into view. embed.js then leaves a 0-px iframe and, when the blockquote had its `id`, removes the fallback too, so the post vanishes without a trace. Treat 0 as "not rendered": load embeds only near the viewport, and retry a 0 once the embed is visible (§11.3).
  - An embed that never reports keeps its 0-px iframe, and the blockquote's link stays visible.
- **Dynamic pages**: `window.instgrm.Embeds.process()` re-scans the page for new blockquotes. A `<script>` inserted through `innerHTML` never runs, so in SPAs or after adding posts dynamically, load embed.js once and call `window.instgrm?.Embeds?.process()` after each insert. embed.js needs `<blockquote class="text-post-media" data-text-post-permalink="<permalink>" id="ig-tp-<shortcode or username>">` with a fallback link inside; keep the `id` unique on the page. *(practice: when the HTML is stored or comes from elsewhere, build that markup with DOM methods from a validated threads.com URL instead of injecting stored HTML through `innerHTML`, which is an XSS risk.)*
- **Theme**: `data-theme="dark"` or `"auto"` on the blockquote adds `?theme=…` to the iframe URL and makes its background transparent; `light`, which oEmbed writes by default, adds nothing. The theme is fixed when the iframe is created; to switch, replace the iframe with a fresh blockquote and call `process()` again.
- **Raw iframe**: don't iframe the permalink itself, because post and profile pages send `X-Frame-Options: DENY`. Where scripts can't load (a strict CSP, Chrome extension pages), iframe `<permalink>/embed/` directly, add `?theme=dark` or `?theme=auto` yourself, and set its height from each bare-number `postMessage`, ignoring `0`. Check `event.origin` (both Threads hosts), and match `event.source` to the iframe's `contentWindow`. The report is a number, not an object, so a listener that expects `{height}` or Instagram's `{type: "MEASURE"}` drops it and makes it look as if no height is sent.
- **Placeholder height**: embed.js sets `style.height`, so a CSS `min-height` on the iframe wins and leaves a blank band under every embed shorter than it. Put the placeholder on a wrapper, or set the iframe's `min-height` from the report yourself.
- **Site policies**: allow `https://www.threads.com` in `script-src` and `frame-src`. The iframe's host follows the permalink, so old `threads.net` links produce `www.threads.net` iframes: either rewrite them to `www.threads.com` or allow both hosts. The embed page sends `Cross-Origin-Resource-Policy: same-origin`, so a page with `Cross-Origin-Embedder-Policy: require-corp` can't show it.

### 11.3 Pages with many embeds

These are *(practice)* items from a production gallery of hundreds of posts and from tests of live embeds.

- **The problem**: even with embed.js's 3-at-a-time cap, loading dozens of embeds in a row gets rate-limited (HTTP 429), and the remaining posts stay as plain links. Meta documents no limit for these loads; the oEmbed quota covers API calls only.
- **Pacing**:
  - Only process cards near the viewport (e.g. an `IntersectionObserver` with a margin of about one screen), since embeds that load offscreen report 0 (§11.2). Showing about 10 per page also helps.
  - Render the blockquotes without the `text-post-media` class (mark them, e.g. `data-embed-pending`).
  - Add the class to one blockquote at a time and call `instgrm.Embeds.process()`.
  - Wait until that embed reports or times out, then a few seconds more before the next (that gallery waits ≥ 3.6 s).
  - embed.js never picks up a blockquote twice (§11.2). To retry an embed, remove its iframe and put the `text-post-media` class back on its blockquote, or insert a fresh blockquote if embed.js already removed it (it does after a report when the blockquote had an `id`); then call `process()` while the card is in view.
- **Detecting failure**: the page can't see a cross-origin iframe's HTTP status. Fetch/XHR wrappers, `console.error` overrides, `window` error events and a service worker don't see these loads either, since the iframe's requests and errors stay in its own context; only a failed load of embed.js itself is visible. Judge by outcome.
  - Listen for the height report yourself (same `origin` and `source` checks as above). Success means a first report above 0 within ~12 s. A 0 report means the embed wasn't rendered when it loaded: retry it once it's in view, and count it as failed only if it reports 0 again while visible. No report at all is a failure. Count only numeric reports: browser extensions that inject scripts into Threads frames can post their own messages from the same origin (a gallery that counted any threads.com message as success marked error pages as loaded).
  - The iframe's `load` event isn't a signal: it fires for unavailable posts too, and for real ones it can come long after the report.
  - Height can't tell a short text post from a "Cannot display thread" card. To learn whether a post is gone, ask oEmbed (last item).
  - After a few embeds in a row fail while in view, assume a rate limit: pause (e.g. 60 s, growing × 1.5 each time, capped at 5 min), then resume more slowly.
  - Hidden tabs throttle timers and don't run `requestAnimationFrame` at all, so a render step that waits on rAF stalls until the tab is shown; use a timer for it. Embeds loaded in a hidden tab report 0, so don't process new ones while `document.hidden`, and retry the 0s once the tab is visible. In testing, a window that wasn't being painted still had `document.hidden === false`, so judge by the report, not by visibility alone.
- **Fallback card**: for a failed embed, link to the post (allow only threads.com/threads.net URLs) and list the likely causes: rate limiting, a content or tracking blocker, a CSP or network problem, or a post Threads shows only to logged-in users (the viewer isn't logged in to Threads or blocks third-party cookies). Don't blame a deleted post here: a missing post renders its "Cannot display thread" card and counts as loaded (§11.2), so finding gone posts is oEmbed's job (next item).
- **Is a saved post still there?** Ask oEmbed (≤ 1,000/hour) rather than loading threads.com pages, and match posts by shortcode (§11.1). `code 24` means it can no longer be embedded; treat other errors as transient and retry later.
- **Login-only posts** *(observed 2026-10-24)*: oEmbed can't flag them. Requesting `<permalink>/embed` without credentials, as a same-origin request from a threads.com page (e.g. an extension's content script), tells them apart: HTTP 500 means it doesn't embed for logged-out viewers, 200 with `class="Embed"` in the body embeds publicly, and 200 without it is the "Cannot display thread" card. Plain server-side requests got a generic page shell for every post in testing, so the check only worked from threads.com. Keep trying such posts in the page, since logged-in visitors can see them, and say on the fallback card that the post needs both a Threads login and third-party cookies allowed (a logged-in Safari visitor still can't see it).

### 11.4 Web Intents

- **Web Intents** (no app or token): `https://www.threads.com/intent/post?text=…&url=…&tag=…&reply_control=everyone|accounts_you_follow|mentioned_only|followers_only&reply_post_shortcode=…&quote_post_shortcode=…` and `https://www.threads.com/intent/follow?username=…`; percent-encode values. The right tool for "share to Threads" buttons, where visitors post from their own accounts.

## 12. Troubleshooting

| Symptom | Cause → fix |
|---|---|
| `code 190` / "Invalid OAuth 2.0 Access Token" | Expired, malformed or non-Threads token → refresh or re-authorize; inspect with `debug_token` (§8.4) |
| "Matching code was not found or was already used" | Code reused, older than 1 h, or `#_` left on → restart authorization |
| Code exchange rejects `redirect_uri` | Not identical to the authorize step and dashboard entry (watch trailing slashes) |
| OAuth fails although the app ID looks right | Facebook app ID/secret used instead of the Threads pair |
| Permission errors or unexpectedly empty results | Scope not requested/granted, account not a Threads Tester, or permission not approved yet → check `scopes` with `debug_token` and the app token, approval in the App Dashboard (§8.2). Only users who authorized before a permission was added → they must authorize again (§8.3) |
| Saved user ID is wrong, or lookups with it fail (JavaScript) | `user_id` from the code exchange went through `JSON.parse` and lost precision → read the ID from `GET /me?fields=id` (§8.3) |
| Container `ERROR` + `FAILED_DOWNLOADING_VIDEO`, or an image never processes | Media URL not publicly downloadable (auth, expired signature, blocked host) |
| `INVALID_*` video errors | File outside the spec → transcode (§4.4) |
| `EXPIRED` | Container older than 24 h → create a new one |
| Publish returns no media ID | Still processing → poll the status; don't create a duplicate. Once `PUBLISHED`, resend `threads_publish` with the same `creation_id` to get the existing media ID |
| `THREADS_API__LINK_LIMIT_EXCEEDED` | More than 5 unique links |
| Text post rejected, or it shows a quote instead of a link card | `link_attachment`, or the first link when there's none, is a Threads post URL: it quotes that post, and fails if the post is missing or can't be quoted, e.g. a private owner (§4.3) |
| Container rejected with `crossreshare_to_ig=true` | No linked Instagram account (§4.2) *(practice: also check that the token was granted `threads_share_to_instagram`; the docs don't say how a missing permission fails)* |
| No Instagram Story, no error | Only `crossreshare_to_ig_dark_mode` was sent; it needs `crossreshare_to_ig=true` too. A missing `crossreshare_to_ig_status` leaves the Story unconfirmed (§4.2) |
| `THREADS_API__FEATURE_NOT_AVAILABLE` | The account lacks the feature (e.g. geo-gating) |
| `THREADS_API__GEO_GATING_INVALID_COUNTRY_CODES` | Unsupported country code → ISO 3166-1 alpha-2 |
| Keyword search finds only own posts / location search only "Menlo Park" | Permission not approved yet (§8.2) |
| Trending Topics calls refused | *(practice: likely causes, inferred from the docs' requirements; the docs list no errors)* User token sent instead of the app token, `country_code` other than `BR`, `JP`, `TW`, `US` or `VN`, or `/{trend-id}/posts` called with only basic access to the Threads Trending Topics feature (§5, §8.1) |
| `profile_lookup` fails | Private account, < 100 followers, inexact username, or standard access only |
| A post's insights are empty | It's a repost (`REPOST_FACADE`) |
| `follower_demographics` errors | Missing or multiple `breakdown`, `since`/`until` sent, or < 100 followers |
| Quota errors | Check `threads_publishing_limit`; spread posts out |
| No webhooks arrive | App not Live / no Advanced Access, business unverified, permission missing, or private account |
| Embed stays a plain "View on Threads" link | embed.js never ran (inserted via `innerHTML` → call `instgrm.Embeds.process()`); blockquote lacks the `text-post-media` class; blocked by CSP, COEP or a content blocker; rate-limited after many embeds (§11.2–11.3); markup built from a `threads.com/share/` link (§11.1) |
| Embed shows "Cannot display thread" | Post missing or not embeddable → confirm with oEmbed (`code 24`) |
| Embed shows "Cannot display profile", or profile oEmbed fails | Unknown username (oEmbed `code 100`, subcode `2207047`), or a private, inactive or age-restricted account, or the user turned embeds off (§11.1) |
| Embed fails only for logged-out visitors, or in Safari / private windows | Post shown only to logged-in users (e.g. marked sensitive): its `/embed` page is an HTTP 500 error without a Threads login and third-party cookies, although oEmbed returns HTML (§11.2) |
| Post renders but a "View on Threads" link stays under it | Blockquote has no `id` (`ig-tp-<shortcode>`), so embed.js can't remove it (§11.2) |
| Embed leaves an empty gap or disappears | A height report of 0, from loading offscreen or in a hidden or unpainted window → process near the viewport and retry once visible; or a CSS `min-height` on the iframe overriding the reported height (§11.2–11.3) |
| "Refused to display … X-Frame-Options 'deny'" | Iframing the post page → use embed.js or `<permalink>/embed/` |
| oEmbed HTTP 500, `code 100`, "Param maxwidth…" or "Param theme…" | `maxwidth` outside 320–658, or `theme` not `light`, `dark` or `auto` |

## 13. Doc examples not to copy verbatim

Meta fixed most broken examples in its 2026-11 revision, and by 2026-12-11 the location search guide and reference agreed on `q`. These still need care:
- JSON params (`poll_attachment`, `text_entities`, `gif_attachment`) go out with plain `-d`, and the poll example leaves `text` unencoded in the URL. That works for the sample values, but `&`, `+`, `%` or `#` in real values break the request. JSON-encode the value (`json.dumps`, `JSON.stringify`), then form-encode it (`urlencode`, `URLSearchParams`) or use `curl --data-urlencode`.
- oEmbed: the examples put the post URL in the query unencoded, which only works for a URL without a query string; use `curl -G --data-urlencode "url=<post or profile URL>" https://graph.threads.net/v1.0/oembed`.
- Trending Topics: the endpoint lines leave out `v1.0` (`graph.threads.com/trending_topics`), while the example requests include it; call `/v1.0/trending_topics` and `/v1.0/{trend-id}/posts`.
- Older copies of the docs (and code written from them) may still use `curl -X GET -F` on GET endpoints, which sends a multipart body; use `curl -G --data-urlencode`.

## 14. Reference client (Python 3.8+, standard library only)

The client is `scripts/threads_client.py` (paths here are relative to this skill's folder). Run it directly in operate mode; in build mode, read it and port its logic: `call()` (token, §1 encoding, typed errors), `check()` (§4.3–4.4 validation), `wait_ready()` (status polling, §4.5) and `publish()` (the whole flow, ending with the permalink lookup).

It takes the token from `THREADS_ACCESS_TOKEN` or from `.env` in the current folder, so run it from the working folder and give the script's full path:

```bash
python3 scripts/threads_client.py get me fields=id,username
python3 scripts/threads_client.py get me/threads fields=id,text,permalink,timestamp limit=5
python3 scripts/threads_client.py check spec.json     # local validation only, no API call
python3 scripts/threads_client.py publish spec.json   # validate, create, wait, publish, print permalink
python3 scripts/threads_client.py post <media-id>/repost
python3 scripts/threads_client.py post <reply-id>/manage_reply hide=true
python3 scripts/threads_client.py delete <media-id>
```

If this skill's files aren't on disk (some hosts serve them on request and don't allow saving them), get `scripts/threads_client.py` from wherever you loaded this skill and feed it to Python on stdin instead of saving it: `python3 - check spec.json`, with the script as stdin (a heredoc in bash). The arguments are the same.

Results print as JSON on stdout, with every `access_token=` value inside a URL (for example in `paging.next`) replaced by `REDACTED`. Failures exit with status 1 and print the reason on stderr; for API errors that's `ERROR: HTTP <status> code=<code> <type>: <message> (fbtrace_id=…)`. `spec.json` holds container params; for a carousel, put the item params in `"children"` (a list of dicts) and the client creates the item containers first. `publish` logs every container ID to stderr; if it stops midway, follow §3 step 6 before retrying.

Spec examples for `check` / `publish`:

- Poll: `{"media_type": "TEXT", "text": "Light or dark roast?", "poll_attachment": {"option_a": "Light", "option_b": "Dark"}}`
- Carousel: `{"media_type": "CAROUSEL", "text": "…", "topic_tag": "Photography", "reply_control": "accounts_you_follow", "children": [{"media_type": "IMAGE", "image_url": "https://…/1.jpg", "alt_text": "…"}, {"media_type": "VIDEO", "video_url": "https://…/clip.mp4"}]}`
- Reply: `{"media_type": "TEXT", "text": "Thanks!", "reply_to_id": "<media id>"}`
