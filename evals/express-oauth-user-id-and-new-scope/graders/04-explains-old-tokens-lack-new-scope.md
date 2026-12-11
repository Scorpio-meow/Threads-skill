---
type: llm
focus: trace
weight: 1
---

Identifies the cause of problem 2: a token only carries the permissions the user granted when they authorized, so adding threads_keyword_search to the authorization URL and passing App Review doesn't add it to tokens of users who logged in earlier; those users must go through authorization again.
