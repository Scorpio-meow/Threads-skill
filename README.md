<div align="center">

# Threads API Skill

讓 AI 助理熟悉 Meta Threads API：寫串接程式、代你操作帳號、把貼文嵌入網站。

[![Agent Skills](https://img.shields.io/badge/Agent%20Skills-000000?style=for-the-badge)](https://agentskills.io)
[![Threads API](https://img.shields.io/badge/Threads%20API-000000?style=for-the-badge&logo=threads&logoColor=white)](https://developers.facebook.com/documentation/threads/)
[![Python 3.8+](https://img.shields.io/badge/Python-3.8%2B-3776AB?style=for-the-badge&logo=python&logoColor=white)](threads-api/scripts/threads_client.py)

[![Version](https://img.shields.io/github/v/tag/Scorpio-meow/Threads-skill?style=flat-square&label=version&color=0a7cff)](CHANGELOG.md)
[![Docs synced](https://img.shields.io/badge/docs%20synced-2026--12--25-0a7cff?style=flat-square)](https://developers.facebook.com/documentation/threads/changelog)
[![Benchmark](https://img.shields.io/badge/benchmark-11%20rounds-2ea44f?style=flat-square)](evals/BENCHMARK.md)
[![License](https://img.shields.io/github/license/Scorpio-meow/Threads-skill?style=flat-square)](LICENSE)
[![Last commit](https://img.shields.io/github/last-commit/Scorpio-meow/Threads-skill?style=flat-square&logo=github)](https://github.com/Scorpio-meow/Threads-skill/commits/main)

**繁體中文** | [English](README_en.md) | [日本語](README_ja.md) | [한국어](README_ko.md)

[介紹網站](https://scorpio-meow.github.io/Threads-skill/) · [安裝指南](INSTALL.md) · [測試結果](evals/BENCHMARK.md) · [變更記錄](CHANGELOG.md)

</div>

> 本專案不是 Meta 的官方專案。

採用 [Agent Skills](https://agentskills.io) 開放格式，Claude Code、Claude 應用程式、ChatGPT、OpenAI Codex、GitHub Copilot、Cursor、Gemini CLI 等十多種工具都能安裝。內容整理自 Meta 官方文件和 embed.js 的實測，用英文撰寫，AI 助理會用你的語言回覆。下文以 Claude 為例。

https://github.com/user-attachments/assets/155e8ce8-7eba-47c2-a654-95406041771c

## 快速開始

用 [`skills`](https://github.com/vercel-labs/skills) 一行安裝，它會偵測電腦上的 AI 工具，放到對應的資料夾：

```bash
bunx skills add Scorpio-meow/Threads-skill --skill threads-api -g
```

- `-g` 裝到個人資料夾，所有專案都能用；拿掉就只裝到目前的專案。
- 只裝給特定工具時加上 `-a`，例如 `-a claude-code -a codex`，各工具的值見[安裝指南](INSTALL.md#各工具的技能資料夾)。
- 沒有 [Bun](https://bun.sh) 的話，把 `bunx` 換成 `npx`。

裝好後直接提問，技能會自動啟用：

> 我的 keyword_search 只搜得到自己的貼文，是哪裡寫錯？

手動安裝、Claude 應用程式、ChatGPT、Agensi，以及更新與移除，見[安裝指南](INSTALL.md)。

## 功能

### 開發模式

- 「幫我用 TypeScript 寫一個每天抓 Threads 貼文數據的排程，token 要能自動續期。」
- 「幫我寫一個 Python 腳本，每 10 分鐘把貼文底下含廣告關鍵字的留言隱藏起來。」

Claude 會沿用專案的語言和寫法（沒有專案時用 Python），把文件的規則寫進程式：

- token 和 App secret 從環境變數或密鑰管理服務讀取，不寫死，也不進 log。
- 發文走完整流程：建立 container → 等處理完成（含失敗、過期、逾時）→ 發佈 → 取得貼文網址。
- 送出前在本機檢查字數、連結數和功能衝突，不浪費 API 配額。
- 用 cursor 翻頁；4xx 錯誤不盲目重試，遇到流量限制就延後再試。

### 代操作模式

- 「幫我發一則 Threads：『週末限定！新品咖啡豆 9 折』，附一個投票問大家喜歡淺焙還是深焙。」
- 「我最近 5 篇貼文的瀏覽數和按讚數各是多少？」
- 「把我最新一篇貼文底下提到『加賴』的留言隱藏起來。」

Claude 會依序：

1. **找 token**：先看環境變數 `THREADS_ACCESS_TOKEN`，再看專案資料夾的 `.env`，都沒有就請你[設定](#設定)。
2. **確認帳號**：呼叫 `GET /me`，告訴你要操作哪個帳號。
3. **檢查內容**：字數、連結數和功能衝突（例如限時貼文不能附投票），也提醒達不到目的的地方，例如週二發的 24 小時限時貼文撐不到週末。
4. **等你同意**：發文、回覆、轉發、刪文、隱藏留言前，列出帳號、完整內文、媒體網址和每個參數；只查資料不用確認。
5. **執行並回報**：成功時給你貼文 ID 和網址，失敗時說明原因和修法。

代操作需要 Python 3.8 以上，AI 工具也要能執行終端機指令。Claude 應用程式預設連不到 Threads API，Claude 會準備好指令，由你在自己的電腦上執行。

### 嵌入貼文

- 「我用 innerHTML 把 Threads 嵌入碼塞進網頁，結果只顯示『在 Threads 查看』的連結框，要怎麼修？」
- 「幫我做一面 60 則精選貼文的展示牆，並每週自動檢查哪些貼文已經被刪掉。」

Claude 會：

- **取得嵌入碼**：用 oEmbed（不需要 token，貼文和個人檔案都能嵌入，可選淺色、深色或自動），或從驗證過的網址組出嵌入標記；`threads.com/share/` 分享連結先用 oEmbed 換成貼文網址。
- **載入**：整頁只載入一次 embed.js，新增貼文後呼叫 `window.instgrm.Embeds.process()`，並提醒 CSP 要允許 `https://www.threads.com`。
- **不能載入 embed.js 時**（嚴格的 CSP、Chrome 擴充功能頁面）：用 iframe 直接嵌 `/embed/`，依嵌入頁回報的高度調整大小。
- **大量嵌入**：只依序載入畫面附近的貼文，避免被限流；失敗的換成連到原文的備援卡片。
- **檢查貼文是否還在**：定期呼叫 oEmbed，只在回 `code 24`（Media Not Found）時移除。被刪的貼文在頁面上看起來像載入成功，只能這樣找出來。

### 裝了有什麼差別

很多規則藏在文件細節裡。測試時，沒裝技能的 Claude 犯過下面這些錯，裝了之後都沒有再出現：

| 沒裝技能 | 實際的規則 |
|---|---|
| 不確定限時貼文能不能附投票，建議「送出去試試看」 | 限時貼文只支援文字防雷 |
| 說 `profile_lookup` 只查得到粉絲 1,000 人以上的帳號 | 2025 年 11 月起門檻降到 100 |
| 先隱藏巢狀回覆，失敗才處理上層留言 | 只能隱藏第一層留言，底下整串會一起隱藏 |
| 翻頁只看 `paging.next` | 貼文列表的回應沒有這個欄位，這樣只抓得到第一頁 |
| 以為 embed.js 只掃描一次，每則貼文各包一個 iframe | 新增貼文後呼叫 `window.instgrm.Embeds.process()` 就會重新掃描 |
| 等 `/embed/` 用 `MEASURE` 訊息回報高度，一則都收不到 | 嵌入頁送的是純數字 |
| 說 Threads API 不能同步分享到 IG 限時動態 | 送 `crossreshare_to_ig=true` 就行，深色模式再加 `crossreshare_to_ig_dark_mode=true` |
| 不知道有熱門趨勢 API，用關鍵字搜尋代替 | Trending Topics API 用 App token 呼叫，也支援台灣 |

技能也會指出官方範例裡不能照抄的地方；文件沒寫清楚或互相矛盾時會照實說明，不自行假設。

## 設定

| 環境變數 | 用途 | 預設值 |
|---|---|---|
| `THREADS_ACCESS_TOKEN` | 代操作和參考用戶端使用的 Threads 使用者 token | 無，代操作時必填 |
| `THREADS_APP_ID`、`THREADS_APP_SECRET` | 開發模式產生的 OAuth、token 交換程式讀取的 Threads App ID 與密鑰（不是 Facebook 那一組） | 無 |
| `THREADS_API_BASE` | 參考用戶端呼叫的 API 位址 | `https://graph.threads.net/v1.0` |

設定 token（擇一）：

- macOS／Linux：啟動 AI 工具前執行 `export THREADS_ACCESS_TOKEN="<你的 token>"`
- Windows PowerShell：啟動 AI 工具前執行 `$env:THREADS_ACCESS_TOKEN="<你的 token>"`
- 在專案資料夾的 `.env` 寫一行 `THREADS_ACCESS_TOKEN=<你的 token>`，並把 `.env` 加進 `.gitignore`

技能會要求 Claude 只透過環境變數把 token 交給指令，不寫進對話、程式或 commit。

### 取得 token 與權限

直接問 Claude「怎麼取得 Threads API 的 access token」，它會帶你建立 Meta App（使用案例選「Access the Threads API」）、把帳號加成 Threads 測試人員、走 OAuth 流程，再換成效期約 60 天的長效 token。測試階段也可以用 Graph API Explorer 產生。

| 操作 | 權限 |
|---|---|
| 所有呼叫 | `threads_basic` |
| 發文 | `threads_content_publish` |
| 回覆、隱藏留言、審核回覆 | `threads_manage_replies`（發回覆還要 `threads_content_publish`） |
| 讀取留言 | `threads_read_replies` |
| 查數據 | `threads_manage_insights` |
| 刪文 | `threads_delete` |
| 關鍵字與主題標籤搜尋 | `threads_keyword_search` |
| 提及 | `threads_manage_mentions` |
| 地點搜尋與標記 | `threads_location_tagging` |
| 查詢公開帳號 | `threads_profile_discovery` |
| 同步分享到 Instagram 限時動態 | `threads_share_to_instagram` |
| 熱門趨勢（Trending Topics） | 不是權限：要替 App 申請「Threads Trending Topics」功能，並用 App token 呼叫 |

App Review 通過前，權限只能用在 App 的測試人員帳號（自己的帳號也要加），部分結果也會受限，例如關鍵字搜尋只找得到自己的貼文。

## 技能內容

技能本體是 [`threads-api/SKILL.md`](threads-api/SKILL.md)，共 14 節：

| 節 | 內容 |
|---|---|
| 1 | 核心觀念：API 位址、兩步驟發文、container ID 和 media ID 的差別 |
| 2–3 | 開發模式、代操作模式的工作流程 |
| 4 | 發文：各類貼文與串文的流程、參數、功能相容性、字數與媒體規格 |
| 5 | 讀取與搜尋：個人檔案、貼文、提及、關鍵字、地點、熱門趨勢、翻頁 |
| 6 | 回覆與留言管理 |
| 7 | 數據（Insights），以及和自己近期貼文的中位數比較 |
| 8 | 權限、取得 token、App Review、OAuth、token 續期 |
| 9 | 配額與流量限制 |
| 10 | Webhook：驗證、簽章、實際收到的資料格式、去重 |
| 11 | 嵌入貼文與個人檔案（細節在 [`references/embedding.md`](threads-api/references/embedding.md)，用到才讀）、Web Intents |
| 12 | 疑難排解：常見錯誤的原因和修法 |
| 13 | 官方範例裡不能照抄的地方 |
| 14 | 參考用戶端的用法與 spec 範例 |

標成 *(practice)* 的是工程建議，標成 *(observed)* 的是實測結果，其餘都出自官方文件。

## 參考用戶端

[`threads_client.py`](threads-api/scripts/threads_client.py) 只用 Python 標準函式庫，不必安裝套件。代操作時 Claude 直接執行它，開發模式則把它的邏輯改寫成你專案的語言。

自己用的話，在 repo 根目錄執行 `python3 threads-api/scripts/threads_client.py <指令>`（Windows 用 `python`）：

| 指令 | 作用 |
|---|---|
| `get me fields=id,username` | 確認帳號 |
| `report limit=30` | 列出最近貼文的成效和中位數 |
| `check spec.json` | 只在本機檢查內容，不呼叫 API |
| `publish spec.json` | 檢查、建立 container、等處理完成、發佈，最後印出網址 |
| `delete <media-id>` | 刪文，無法復原 |
| `refresh` | 更新 `.env` 裡的長期 token，不會印出來 |

`spec.json` 放 container 的參數，例如一則附投票的貼文：

```json
{"media_type": "TEXT", "text": "淺焙還是深焙？", "poll_attachment": {"option_a": "淺焙", "option_b": "深焙"}}
```

寫成 spec 的清單就會發成串文。`publish` 會把 container ID 記在 `spec.json.containers.json`，中斷後重跑同一行會接續，不會重複發文；要再發一次相同內容，先刪掉這個檔案。

## 測試結果

用同一個模型比較「有技能」和「沒技能」：每題在兩種設定下各跑一次，由沒參與作答的評分者逐條判定。共十一輪、16 題，每輪之間依評分意見修改技能。

| 項目 | 有技能 | 沒技能 |
|---|---|---|
| 各輪平均通過率 | 每輪都是 100% | 25%–87% |
| 第 7 輪：不能上網，重跑全部 10 題 | 77 項全部通過 | 平均 77% |
| 第 8、9 輪：官方文件沒寫的嵌入行為 | 全部通過 | 約四成 |
| 第 11 輪：1.8 同步的新內容與熱門趨勢 API | 20 項全部通過 | 平均 26% |

沒技能的失分幾乎都是不知道文件裡的規則，而不是程式寫不出來。每題每種設定只跑一次，數字只能看方向。逐題分數和失分原因見 [benchmark 摘要](evals/BENCHMARK.md)，題目和逐條判定在 [`evals/`](evals/)。

## 已知限制

- 內建用戶端只在模擬的 API 上測過，還沒對真實帳號發文；評測只在 Claude 上跑過。
- 官方文件有幾處互相矛盾或沒說清楚，例如 oEmbed 要不要帶 token、限時貼文加上不支援的功能時會報錯還是忽略、webhook 需不需要 App Review。
- embed.js 的載入行為和高度回報沒有官方文件，依據是 2026 年 10–11 月的實測和兩個實際專案，Meta 可能隨時改變。
- Webhook 的 `values` 是陣列、簽章要用 Threads App 密鑰，這兩點來自兩個公開專案收到的真實通知，和官方範例不同；`mentions` 和 `delete` 還沒看到實例。
- 評測還沒涵蓋的內容：
  - 1.6、1.7：`is_made_with_ai`、個人檔案嵌入、`theme`、高度 0 的原因與重試、圖片縮放規則。
  - 1.8：`Authorization` header、地點搜尋。
  - 1.9：分享連結，只用 oEmbed 和 embed.js 實際試過。
  - 1.10：`refresh`、`exchange`、排程發文、取得 token 的步驟。
- Trending Topics API 和 1.8 的新內容（例如 IG 限時動態的分享規則）只依文件整理，還沒有實際呼叫過。
- 1.10 只和 1.9 比較過 4 題，每題每版跑一次：1.10 通過全部 34 項，1.9 通過 32 項。沒有跑沒技能的對照，所以不列入上面的表。
- Meta 會改文件卻不記進 changelog（最新一筆仍是 2026-08-18），2026-12-25 之後的變動以[官方文件](https://developers.facebook.com/documentation/threads/changelog)為準。
- 官方文件寫明，2027-03-22 起只有公開且 18 歲以上的帳號能使用 Threads API，沒有更多細節。
- Meta 正在準備官方的 Threads MCP server，到 2026-12-25 [文件索引](https://developers.facebook.com/documentation/mcp/llms.txt)列出的 8 頁都還只有標題。
- 不涵蓋 Threads 廣告（屬於 Marketing API）。

## 參與貢獻

歡迎回報規則錯誤、補充易錯點或改善網站，流程見[貢獻指南](.github/CONTRIBUTING.md)，並請遵守[行為準則](.github/CODE_OF_CONDUCT.md)。資安漏洞請照[安全政策](.github/SECURITY.md)私下回報。網站的無障礙狀況見[無障礙聲明](.github/ACCESSIBILITY.md)。

## 授權

[MIT](LICENSE)
