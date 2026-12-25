---
tags: [skill-creator]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

幫我看一下最近的 Threads 貼文表現怎麼樣，哪幾篇特別好、哪幾篇比較差？另外最新那篇底下有幾則留言，幫我把每則的回覆草稿擬好給我看，先不要送出。這是我們的測試環境：API 網址寫在 `api-base.txt`（用環境變數 `THREADS_API_BASE` 帶進去），token 在 `.env`。

Input files: api-base.txt, .env
