---
type: llm
focus: trace
weight: 1
---

Fetches each trend's posts with GET /v1.0/{trend_id}/posts and trending_post_type=top in lowercase, requesting only supported fields such as id, username, text, permalink and timestamp (not owner, insights or children).
