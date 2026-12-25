---
type: llm
focus: trace
weight: 1
---

When a replies or mentions payload lacks root_post / replied_to, the code looks up the event's media (value.id) with GET /{media-id} (e.g. requesting root_post and replied_to) to find which post the event belongs to, instead of storing the event with no post.
