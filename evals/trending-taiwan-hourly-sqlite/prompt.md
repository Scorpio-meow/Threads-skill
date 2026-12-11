---
tags: [skill-creator]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

幫我用 Python 寫一個小工具：每小時抓一次台灣 Threads 的熱門趨勢，再把每個趨勢底下的熱門貼文（貼文 ID、作者、內文、連結、發文時間）存進 SQLite，之後我們行銷團隊要拿這些資料做內部的話題分析報表。我手上只有自己帳號的 token，放在環境變數 THREADS_ACCESS_TOKEN。
