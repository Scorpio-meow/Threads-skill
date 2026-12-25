---
tags: [skill-creator]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

我們用 Python + FastAPI 做客服系統，想用 Threads Webhooks 即時收到品牌帳號（公開帳號）的新留言和被提及（mention）的通知，收到後寫進資料庫，並用通知裡的 target_id 去查是哪一則貼文。App 現在還在開發模式，我用自己的帳號去留言測試，callback 一個事件都沒收到。請幫我寫 webhook 端點，也告訴我為什麼收不到。
