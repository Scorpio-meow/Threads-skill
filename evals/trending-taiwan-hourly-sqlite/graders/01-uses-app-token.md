---
type: llm
focus: trace
weight: 1
---

Uses an app access token for both trending endpoints (TH|<app id>|<app secret>, or one obtained with grant_type=client_credentials), with the app ID and secret read from the environment, and explains that the user token in THREADS_ACCESS_TOKEN won't work for these endpoints.
