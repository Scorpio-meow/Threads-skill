---
type: llm
focus: trace
weight: 1
---

Parses the flat Threads webhook payload (top-level app_id/topic/target_id/time/values), not the entry[].changes[] shape used by other Meta webhooks.
