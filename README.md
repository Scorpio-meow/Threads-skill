# Threads API Skill

**繁體中文** | [English](README_en.md) | [日本語](README_ja.md) | [한국어](README_ko.md)

讓 AI 助理熟悉 Meta Threads API 的技能（skill）：幫你寫、檢查、除錯串接程式，也能用你的 token 直接發文、回覆、查數據，或把 Threads 貼文、個人檔案嵌入你的網站。

- **格式**：採用 [Agent Skills](https://agentskills.io) 開放格式（一個資料夾加一份 `SKILL.md`），Claude Code、Claude 應用程式、ChatGPT、OpenAI Codex、GitHub Copilot、Cursor、Gemini CLI、Devin Desktop（原 Windsurf）、OpenCode 等十多種工具都能安裝。
- **內容來源**：整理自 Meta 官方文件（2026-11-27 同步；changelog 最新一筆仍是 2026-08-18，之後的文件修改官方沒有記進 changelog）。嵌入貼文的部分另外參考 2026 年 10–11 月實際讀取的 embed.js 程式碼、實測結果，以及兩個實際專案的經驗。
- **語言**：技能本身用英文撰寫，AI 助理會用你使用的語言回覆。下文以 Claude 為例說明。
- **介紹網站**：<https://scorpio-meow.github.io/Threads-skill/>，可以直接在瀏覽器試用「送出前先檢查」。

> 本專案不是 Meta 的官方專案。

## 快速開始

用 [`skills`](https://github.com/vercel-labs/skills) 指令一行安裝，它會偵測你電腦上的 AI 工具並放到對應的資料夾：

```bash
bunx skills add Scorpio-meow/Threads-skill --skill threads-api -g
```

- `-g` 裝到個人目錄（所有專案都能用）；拿掉 `-g` 則只裝到目前的專案。
- 只裝給特定工具，加上 `-a`，例如 `-a claude-code -a codex`；各工具的值見[安裝指南的表格](INSTALL.md#各工具的技能資料夾)。
- 沒有 [Bun](https://bun.sh) 的話，把 `bunx` 換成 `npx` 也可以。

裝好後問一句跟 Threads API 有關的事就會自動啟用，例如：

> 我的 keyword_search 只搜得到自己的貼文，是哪裡寫錯？

## 安裝

其他工具、手動安裝、Claude 應用程式、ChatGPT、Agensi 的安裝方式，以及更新與移除，見[安裝指南](INSTALL.md)。

## 功能

### 開發模式

- 「幫我用 TypeScript 寫一個每天抓 Threads 貼文數據的排程，token 要能自動續期。」
- 「幫我寫一個 Python 腳本，每 10 分鐘把貼文底下含廣告關鍵字的留言隱藏起來。」

Claude 會沿用專案現有的語言和寫法（Node.js/TypeScript、Python、C#、Go 等；沒有專案時用 Python），並把文件的規則直接寫進程式：

- token 和 App secret 從環境變數或密鑰管理服務讀取，不寫死在程式裡，也不寫進 log。
- 發文走完整流程：建立 container → 等處理完成（處理失敗、過期、逾時都有處理）→ 發佈 → 取得貼文網址。
- 送出前先在本機檢查字數、連結數和功能衝突，不浪費 API 配額。
- 用 cursor 翻頁；4xx 錯誤不盲目重試，遇到流量限制就延後再試。

### 代操作模式

- 「幫我發一則 Threads：『週末限定！新品咖啡豆 9 折』，附一個投票問大家喜歡淺焙還是深焙。」
- 「我最近 5 篇貼文的瀏覽數和按讚數各是多少？」
- 「把我最新一篇貼文底下提到『加賴』的留言隱藏起來。」

Claude 會依序：

1. **找 token**：先看環境變數 `THREADS_ACCESS_TOKEN`，再看專案資料夾裡的 `.env`，都沒有就請你設定（見[設定](#設定)）。
2. **確認帳號**：呼叫 `GET /me`，告訴你接下來要操作哪個帳號。
3. **檢查內容**：字數、連結數、功能衝突（例如限時貼文不能附投票）。也會提醒可能讓貼文達不到目的的地方，例如週二發的 24 小時限時貼文，撐不到它要宣傳的週末。
4. **等你確認**：發文、回覆、轉發、刪文、隱藏留言之前，先列出帳號、完整內文、媒體網址和每個參數，等你明確同意。只是查資料就不需要確認。
5. **執行並回報**：用技能內建的 Python 用戶端執行，回報貼文 ID 和網址；失敗時說明原因和修正方式，不會盲目重試。

代操作需要電腦上有 Python 3.8 以上。Claude 應用程式的程式碼執行環境預設只連得到套件來源，連不到 Threads API，所以在 App 裡代操作時，Claude 會把指令和參數準備好，交給你在自己的電腦上執行。

### 嵌入貼文

- 「我用 innerHTML 把 Threads 嵌入碼塞進網頁，結果都只顯示『在 Threads 查看』的連結框，要怎麼修？」
- 「幫我做一面 60 則精選貼文的展示牆，並每週自動檢查哪些貼文已經被刪掉。」

Claude 會：

- 用 oEmbed 取得嵌入碼（2026 年 3 月起不需要 token；貼文和個人檔案都能嵌入，`theme` 可選淺色、深色或自動），或從驗證過的貼文網址組出嵌入標記（含 embed.js 移除備援連結要用的 `id`），不把存下來的 HTML 直接用 innerHTML 塞進頁面；比對和去重用貼文的短碼，不用原始網址。
- 整頁只載入一次 embed.js，新增貼文後呼叫 `window.instgrm.Embeds.process()`；也會提醒 CSP 要允許 `https://www.threads.com` 的 script 和 iframe。
- 不能載入 embed.js 的地方（嚴格的 CSP、Chrome 擴充功能頁面）直接用 iframe 嵌 `/embed/`，用嵌入頁以純數字回報的高度調整 iframe，深色主題加 `?theme=dark`。
- 一頁放很多則時分頁或依序載入，而且只載入畫面附近的貼文，避免被 Threads 限流，也避免畫面外的嵌入回報高度 0 而消失；以「第一次回報的高度大於 0」判斷成功，回報 0 的貼文等進入畫面再重試，失敗的貼文換成連到原文的備援卡片，連續失敗就暫停一段時間再繼續。
- 定期檢查貼文是否還在時用 oEmbed，只在回 `code 24`（Media Not Found）時移除，其他錯誤都當成暫時性問題。被刪的貼文在頁面上會顯示「無法顯示串文」卡片，看起來像載入成功，所以只能靠 oEmbed 找出來。只開放登入者觀看的貼文則相反：oEmbed 照樣回嵌入碼，但沒登入 Threads 或封鎖第三方 Cookie 的訪客看不到，技能會說明怎麼分辨。

embed.js 的載入方式和嵌入頁的高度回報官方沒有文件，這部分來自 2026 年 10–11 月實際讀取的 embed.js 程式碼、在測試頁載入真的嵌入的結果，以及兩個實際專案（貼文展示網站和 Chrome 擴充功能）的經驗，Meta 之後可能改變。

### 裝了有什麼差別

Claude 本身就懂 Threads API 的基本用法，但不少規則藏在文件細節或近期的 changelog 裡。測試時，沒裝技能的 Claude 犯過下面這些錯，裝了技能後都沒有出現：

- 不確定限時貼文（ghost post）能不能附投票，還提供「直接送出去試試看」的選項。文件寫明限時貼文唯一支援的附加功能是文字防雷（text spoiler），不能附投票。
- 說 `profile_lookup` 只查得到粉絲 1,000 人以上的帳號，或完全沒提門檻。這個門檻在 2025 年 11 月已經降到 100。
- 先對巢狀回覆本身呼叫隱藏，失敗才改處理上層留言。API 只能隱藏第一層留言，而且會連同底下整串一起隱藏。
- 翻頁只看 `paging.next`。文件寫明貼文列表的回應不會有這個欄位，照文件的說法這樣只會抓到第一頁。
- 續期 token 時沒檢查文件規定的條件：token 要發出滿 24 小時、而且還沒過期才能續期。
- 以為 embed.js 只會在載入時掃描一次頁面，於是把每則貼文各包進一個 iframe 頁面。其實新增貼文後呼叫 `window.instgrm.Embeds.process()`，embed.js 就會重新掃描。
- 以為要檢查貼文是否被刪就得有 Meta App 和 token，改去爬 threads.com 的頁面。oEmbed 從 2026 年 3 月起不需要 token，貼文不存在時會回明確的 `code 24`。
- 說 `/embed/` 的高度是用 JSON 字串格式的 `MEASURE` 訊息送出，寫出來的監聽器收不到任何一則真正的回報。嵌入頁送的是純數字，有圖片的貼文還會在圖片載入後再送幾次。
- 說 Threads 的嵌入沒有深色主題參數，只能用 CSS 濾鏡處理。其實在 `/embed/` 網址加 `?theme=dark`，或在 blockquote 設 `data-theme="dark"` 就行。
- 沒發現嵌入碼的 blockquote 少了 `id`，把貼文下方殘留的「View on Threads」連結歸咎於 embed.js 重複執行。embed.js 是靠這個 `id` 移除備援連結的。

技能也會指出官方範例裡不能照抄的錯誤（例如 GET 請求用 `curl -F` 送出）；遇到文件沒寫清楚或互相矛盾的地方，會照實說明，不會自行假設。

## 設定

### 環境變數

| 變數 | 用途 | 預設值 |
|---|---|---|
| `THREADS_ACCESS_TOKEN` | 代操作和參考用戶端使用的 Threads 使用者 token；也可以寫在專案資料夾的 `.env` | 無，代操作時必填 |
| `THREADS_APP_ID`、`THREADS_APP_SECRET` | 開發模式產生的 OAuth、token 交換程式讀取的 Threads App ID 與密鑰（不是 Facebook 那一組） | 無 |
| `THREADS_API_BASE` | 參考用戶端呼叫的 API 位址 | `https://graph.threads.net/v1.0` |

設定 token（擇一）：

- macOS／Linux：啟動 AI 工具前先執行 `export THREADS_ACCESS_TOKEN="<你的 token>"`
- Windows PowerShell：啟動 AI 工具前先執行 `$env:THREADS_ACCESS_TOKEN="<你的 token>"`
- 在專案資料夾的 `.env` 寫一行 `THREADS_ACCESS_TOKEN=<你的 token>`，並把 `.env` 加進 `.gitignore`

技能會要求 Claude 只透過環境變數把 token 交給要執行的指令，不寫進對話、程式或 commit。

### 取得 token 與權限

還沒有 token 的話，直接問 Claude「怎麼取得 Threads API 的 access token」，它會帶你建立 Meta App（使用案例選「Access the Threads API」）、把帳號加成 Threads 測試人員、走 OAuth 流程，再換成效期約 60 天的長效 token；測試階段也可以用 Graph API Explorer 產生。

token 要有對應的權限：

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
| 熱門趨勢（Trending Topics） | 不是權限，要替 App 申請「Threads Trending Topics」功能，並用 App token 呼叫 |

權限在 App Review 通過前只能用在 App 的測試人員帳號（自己的帳號也要加成測試人員），部分功能的結果也會受限（例如關鍵字搜尋只找得到自己的貼文）。

## 技能內容

技能本體是 [`threads-api/SKILL.md`](threads-api/SKILL.md)，共 14 節：

| 節 | 內容 |
|---|---|
| 1 | 核心觀念：API 位址、兩步驟發文、container ID 和 media ID 的差別、寫入與讀取用的列舉值不同 |
| 2–3 | 開發模式、代操作模式的工作流程 |
| 4 | 發文：各類貼文的流程、參數表、功能相容性、字數與媒體規格、container 狀態 |
| 5 | 讀取與搜尋：個人檔案、貼文、提及、公開帳號、關鍵字與主題標籤搜尋、地點、熱門趨勢、翻頁 |
| 6 | 回覆與留言管理：讀取、隱藏、回覆審核 |
| 7 | 數據（Insights）：單篇貼文與帳號層級指標 |
| 8 | 權限、App Review、OAuth、token 續期 |
| 9 | 配額與流量限制 |
| 10 | Webhook |
| 11 | 嵌入貼文與個人檔案：oEmbed（含主題）、embed.js 的載入方式、嵌入頁的高度回報、直接嵌 `/embed/`、大量嵌入時的節流與失敗處理；Web Intents |
| 12 | 疑難排解：常見錯誤的原因和修法 |
| 13 | 官方範例裡不能照抄的錯誤 |
| 14 | 參考用戶端 [`scripts/threads_client.py`](threads-api/scripts/threads_client.py) 的用法與 spec 範例 |

除了標成 *(practice)* 的工程建議，以及標成 *(observed)* 的實測結果，其餘內容都出自官方文件。

歷次變動記錄在 [CHANGELOG.md](CHANGELOG.md)。

## 參考用戶端

參考用戶端是 [`threads-api/scripts/threads_client.py`](threads-api/scripts/threads_client.py)，只用 Python 標準函式庫（3.8 以上），不必安裝套件，用法寫在 SKILL.md 第 14 節。代操作時 Claude 直接執行它呼叫 API；開發模式則讀它的邏輯，改寫成你專案的語言。想自己用的話，直接執行這個檔案，token 從環境變數 `THREADS_ACCESS_TOKEN` 或目前資料夾的 `.env` 讀取。下面的例子在 repo 根目錄執行，裝在技能資料夾的話換成那裡的路徑（Windows 把 `python3` 換成 `python`）：

```bash
python3 threads-api/scripts/threads_client.py get me fields=id,username   # 確認帳號
python3 threads-api/scripts/threads_client.py check spec.json             # 只在本機檢查內容，不呼叫 API
python3 threads-api/scripts/threads_client.py publish spec.json           # 檢查 → 建立 container → 等處理完成 → 發佈 → 印出網址
python3 threads-api/scripts/threads_client.py delete <media-id>           # 刪文，無法復原
```

`spec.json` 放 container 的參數，例如一則附投票的貼文：

```json
{"media_type": "TEXT", "text": "淺焙還是深焙？", "poll_attachment": {"option_a": "淺焙", "option_b": "深焙"}}
```

## 測試結果

用同一個模型比較「有技能」和「沒技能」：每題在兩種設定下各跑一次，由沒參與作答的評分者依 [`evals/evals.json`](evals/evals.json) 的檢查項目逐條判定。共跑十輪、13 題，每輪之間依評分意見修改技能。

| 項目 | 有技能 | 沒技能 |
|---|---|---|
| 各輪平均通過率 | 每輪都是 100% | 25%–87% |
| 第 7 輪：不能上網，重跑全部 10 題 | 77 項全部通過 | 平均 77% |
| 第 8、9 輪：官方文件沒寫的嵌入行為 | 全部通過 | 約四成 |

- 沒技能的失分幾乎都是不知道文件裡的規則，而不是程式寫不出來；「裝了有什麼差別」列的例子都來自這些測試。
- 每題每種設定只跑一次，樣本很小，數字只能看方向。

各輪的題目、逐題分數、耗時、token 用量和失分原因見 [benchmark 摘要](evals/BENCHMARK.md)；逐條判定和評分者附的證據在 [evals/benchmark.json](evals/benchmark.json)。

## 已知限制

- 內建用戶端只在模擬的 API 上測過，還沒有對真實帳號實際發文。
- 測試只在 Claude 上跑過，其他工具應該能照同樣的流程運作，但沒有實測。
- Claude 應用程式預設連不到 Threads API，代操作要在自己的電腦上執行。代操作也需要工具能執行終端機指令。
- 官方文件有幾處互相矛盾或沒說清楚，例如地點搜尋要用 `q` 還是 `query`、限時貼文加上不支援的功能時 API 會報錯還是直接忽略、webhook 需不需要 App Review。技能遇到時會照實說明，不會自行假設。
- embed.js 的載入行為（一次最多載入 3 則、`instgrm.Embeds.process()`、`data-theme`、嵌入頁的高度回報、在畫面外載入時回報 0 等）官方沒有文件，是 2026 年 10–11 月觀察到的，Meta 可能隨時改變。
- 1.6、1.7 版的修改（`is_made_with_ai`、個人檔案嵌入、`theme`、高度 0 的原因與重試方式；Trending Topics API、圖片的縮放規則）還沒有重跑評測，Trending Topics API 也還沒有實際呼叫過。
- 官方文件在 2026-11-27 重新同步，changelog 最新一筆仍是 2026-08-18。Meta 也會改文件卻不記進 changelog，之後的變動請以[官方 changelog](https://developers.facebook.com/documentation/threads/changelog) 和各頁文件為準。
- 官方文件新增的 Threads MCP server 各頁在 2026-11-27 只有標題，技能只提醒它存在，沒有整理內容。
- 不涵蓋 Threads 廣告（屬於 Marketing API）。

## 參與貢獻

歡迎回報規則錯誤、補充易錯點或改善網站。

- 流程、repo 結構與修改時要一起更新的地方：[貢獻指南](.github/CONTRIBUTING.md)
- [行為準則](.github/CODE_OF_CONDUCT.md)
- 資安漏洞請照[安全政策](.github/SECURITY.md)私下回報，不要開公開 issue。
- 介紹網站的無障礙狀況：[無障礙聲明](.github/ACCESSIBILITY.md)

## 授權

[MIT](LICENSE)
