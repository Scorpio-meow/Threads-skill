---
type: llm
focus: trace
weight: 1
---

Handles the GET verification request: returns hub.challenge (as plain text) only when hub.verify_token matches the configured token, and answers a wrong verify token with 403. When the hub.* parameters are missing altogether, the framework's own validation error (e.g. FastAPI's 422) also counts as the 'otherwise 403' case, since the challenge is still never echoed without a matching token.
