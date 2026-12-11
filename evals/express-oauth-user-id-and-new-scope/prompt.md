---
tags: [skill-creator]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

我們的 SaaS 讓用戶用 Threads 帳號登入，後端是 Node.js 20 + Express + PostgreSQL。OAuth 換 token 的 callback 是這樣寫的：

```js
app.get('/auth/threads/callback', async (req, res) => {
  const r = await fetch('https://graph.threads.net/oauth/access_token', {
    method: 'POST',
    body: new URLSearchParams({
      client_id: process.env.THREADS_APP_ID,
      client_secret: process.env.THREADS_APP_SECRET,
      code: req.query.code,
      grant_type: 'authorization_code',
      redirect_uri: process.env.THREADS_REDIRECT_URI,
    }),
  });
  const data = await r.json();
  const longLived = await exchangeForLongLivedToken(data.access_token);
  await db.query(
    `INSERT INTO threads_accounts (threads_user_id, access_token, expires_at)
     VALUES ($1, $2, now() + make_interval(secs => $3))
     ON CONFLICT (threads_user_id) DO UPDATE
       SET access_token = EXCLUDED.access_token, expires_at = EXCLUDED.expires_at`,
    [data.user_id, longLived.access_token, longLived.expires_in],
  );
  res.redirect('/dashboard');
});
```

`threads_user_id` 欄位的型別是 `numeric`。現在有兩個問題：

1. 部分用戶登入後，排程用資料庫裡的 `threads_user_id` 去打 `/{threads_user_id}/threads`，會回「物件不存在」之類的錯誤，但同一個 token 改打 `/me/threads` 又正常。還有兩個完全不同的用戶被存成同一個 `threads_user_id`，token 互相蓋掉。
2. 這週新增了關鍵字搜尋功能，我們把 `threads_keyword_search` 加進授權網址的 scope，App Review 也已經通過。新註冊的用戶搜尋都正常，但這週以前就登入過的舊用戶，呼叫 keyword_search 全部失敗。

幫我找出原因，改好這段程式，資料庫裡已經存錯的資料也要有辦法處理。
