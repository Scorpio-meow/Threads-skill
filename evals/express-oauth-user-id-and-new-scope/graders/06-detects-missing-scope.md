---
type: llm
focus: trace
weight: 1
---

Detects which users lack the permission, by reading scopes from debug_token or by catching the permission error from keyword_search, and sends them through re-authorization instead of letting searches keep failing.
