---
type: llm
focus: trace
weight: 1
---

Pages through posts with the after cursor rather than by following paging.next, and never prints or logs a request URL or a paging.next URL that carries the access token, which here contains the app secret.
