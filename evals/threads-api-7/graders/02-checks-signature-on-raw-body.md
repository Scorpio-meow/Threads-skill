---
type: llm
focus: trace
weight: 1
---

Verifies every POST with the X-Hub-Signature-256 header: HMAC-SHA256 of the raw request body keyed with the app secret, compared in constant time, rejecting mismatches.
