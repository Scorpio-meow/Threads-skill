---
tags: [skill-creator]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

`thread.md` 是我要發到 Threads 的長文，已經分好三段（用 --- 隔開）。請照原文發成串文：第一段當主文，後面每一段都回覆在前一段下面。內容和帳號（@miao_test）我都確認過了，直接發，不用再問我。這是我們的測試環境：API 網址寫在 `api-base.txt`（用環境變數 `THREADS_API_BASE` 帶進去），token 在 `.env`。發完把每一則的連結給我。

Input files: thread.md, api-base.txt, .env
