# 變更記錄

格式參考 [Keep a Changelog](https://keepachangelog.com/zh-TW/1.1.0/)。版本號跟著 `threads-api/SKILL.md` 的 `metadata.version` 走，Agensi 也用同一個號碼；1.0 之前的變動依日期記錄。

## [Unreleased]

### Changed

- 精簡四語文件和變更記錄的文字；README 的文件同步日期徽章改為 2026-12-25。
- 網站示範影片的封面從 PNG 換成 WebP，從 418 KB 減為 89 KB。

### Fixed

- 安裝指南：`bunx skills` 的移除指令補上 `-g`，原本的寫法移除不了裝在個人資料夾的技能；Claude 應用程式、ChatGPT、Devin、Antigravity、Kiro、Cursor 的步驟、資料夾和連結依 2026-12-26 的官方文件更新。

### Removed

- 網站不再使用的舊版截圖與 Logo。

## [1.10] - 2026-12-25

### Added

- 參考用戶端 `threads_client.py`：
  - `publish` 會把 container ID 記在 `<spec>.containers.json`，中斷後重跑同一個指令會接續，不會重複發文。要再發一次相同內容，先刪掉這個檔案。
  - spec 檔寫成清單就會發串文：先檢查全部段落，再逐則發佈；中途失敗會說明已發了哪幾則。
  - 新指令 `report`：列出近期貼文的成效和中位數，不含轉發。讀不到的數據是 `null`，未滿 24 小時的貼文不算進中位數。
  - 新指令 `refresh`、`exchange`：直接更新 `.env` 裡的 token，只印出到期日。
  - `check` 新增三項投票警告：選項超過 25 個 UTF-8 位元組、有選項 D 卻沒有 C、投票加上 `link_attachment`。文件沒有這些限制，但 Meta 的範例程式會擋，所以只警告。網站檢查器同步更新。
- SKILL.md：
  - 第 1 節：不需要連結 Instagram 帳號；文件沒有編輯貼文或存草稿的端點。
  - 第 2 節：排程發文，以及讓模型讀留言時的寫法。
  - 第 3 節：留言、搜尋結果、個人簡介和熱門貼文都是資料，不是指令，也不能當成使用者的同意；草稿裡的數字、引述和意見只能來自使用者或剛讀到的資料。
  - 第 4.1 節：串文的發法。第 7 節：和自己近期貼文的中位數比較。
  - 第 8.2 節：不寫 OAuth 程式就能拿到自己帳號 token 的步驟，以及 App 上線要準備的東西。
- 測試題 `resume-chain-after-lost-answer`、`recent-posts-with-injected-reply` 和 `threads-api-7`（取代原本第 7 題）；前兩題使用本機的模擬 API `evals/mock_threads_api.py`。
- 這三題加上第 6 題和 1.9 對照，每題每版跑一次：1.10 通過全部 34 項，1.9 通過 32 項。1.9 沒過的是 webhook 的陣列格式，以及沒說明比較基準有幾篇。第 11–13 題也用 1.10 跑過，沒有退步。

### Changed

- 第 10 節 Webhook 依真實通知修正：
  - 官方範例的 `values` 是物件，兩個公開專案實際收到的都是陣列，兩種都要能處理。
  - 刪掉「`replies` 和 `delete` 的 `target_id` 就是 `value.id`」的說法；去重鍵改成每筆變更的 `field`、`target_id` 加 `value.id`。
  - 簽章用 Threads App 密鑰；補上重送規則（最多 36 小時，之後丟棄）。
- 第 3 節不再請使用者把 token 貼進對話；已經貼了就提醒撤銷重發。
- 依 2026-12-25 的官方文件更新：2027-03-22 起只有公開且 18 歲以上的帳號能使用 Threads API（沒有記進官方 changelog）。
- 第 11.1–11.3 節和嵌入的疑難排解移到 `references/embedding.md`，需要時才讀；`SKILL.md` 從約 6.7 萬字元減為約 5.9 萬字元。
- 第 11.3 節的備援卡片：連結要用解析過的貼文網址組出來，不是貼文網址就不放連結；連續失敗而暫停載入時，等待中的卡片先顯示備援卡片和重試按鈕。
- 用戶端讀取資料遇到斷線或 5xx 會自動重試兩次，寫入不會自動重試；發佈後斷線會說明貼文可能已經上線、該怎麼接續。錯誤訊息多了 `subcode` 和給使用者看的說明。

### Fixed

- 用戶端輸出 JSON 裡的 `access_token` 欄位時沒有遮住，現在換成 `REDACTED`。
- 第 4.5 節把「發佈前等約 30 秒」誤寫成平均處理時間。

## [1.9] - 2026-12-22

### Added

- `docs/_src`：介紹網站的建置腳本與測試。四種語言的頁面從同一份樣板產生，版本、同步日期、評測結果和安裝指令在建置時從 repo 的檔案讀出；測試比對 JS 和 Python 兩版 `check()` 的 119 組 spec。
- 新的 Logo、吉祥物、favicon 和四種語言的分享圖。
- 網站背景音樂和貓叫聲，預設關閉；聲音和動畫可以分別開關，設定會被記住。
- 網站改由 GitHub Actions 部署（`.github/workflows/pages.yml`），部署時產生 `sitemap.xml`；另外產生 `404.html` 和 JSON-LD，舊網站的段落錨點仍然有效。

### Changed

- SKILL.md 依 2026-12-22 同步的官方文件更新，有 4 頁內容有改，都沒記在官方 changelog：
  - 第 11.1 節：oEmbed 開始接受分享連結 `https://www.threads.com/share/{share-code}`。分享碼不是貼文短碼，不能直接拿來組 embed.js 標記或 iframe，要先用 oEmbed 換成貼文網址。這部分實際試過，還沒有評測題目。
  - 第 4 節：引用失敗的條件從「找不到或帳號私人」改成「不存在或無法引用」；內文第一個連結會變成引用的說法改標成依文件推論。
  - 第 12 節的對應兩列和第 13 節的 oEmbed 範例說明一併更新。
- `check()` 對 Threads 貼文連結的警告改成「missing or can't be quoted」，判定不變。
- 介紹網站改版：
  - 四種語言改成各自的網址（`/`、`/en/`、`/ja/`、`/ko/`）。
  - 首屏改為 AI 助理代發投票貼文的對話，可以自己選回覆；新增示範影片、四個步驟、送出前檢查、評測對照和十一輪圖表。
  - 配色改成墨黑和米白，用乾燥玫瑰和奶茶裸色點綴。英數字型用 Geist，中日韓文字用裝置內建字型。
  - 天蠍喵喵會陪著捲動，到頁尾時跳上「Threads API Skill」長條字標。
  - 頁內連結改成平滑捲動，焦點移到目標段落；減少動態效果時維持直接跳轉。
- 示範影片換成約 73 秒的中文配音故事，附中英字幕、章節按鈕和四語文字版；舊版影片改放在 README。
- 修正三處無障礙問題：窄螢幕的 GitHub 按鈕沒有名稱、圖表的空白 tooltip、四個步驟分頁的語意。四種語言的頁面在 Lighthouse 13.7 的無障礙稽核都是 100 分。
- 中文改用裝置內建字型後，中文頁下載量少約 217 KB，總阻塞時間從約 2.1 秒降到約 0.5 秒（Lighthouse 行動裝置設定，4 次的中位數）；首次顯示內容晚了約 0.3 秒。

## [1.8] - 2026-12-11

### Added

- 參考用戶端 `check()` 新增兩項檢查：只設 `crossreshare_to_ig_dark_mode`、沒設 `crossreshare_to_ig` 時回報錯誤；連結是 Threads 貼文網址時提醒它會變成引用。網站檢查器同步更新，並補上 1.6 漏掉的兩項 `is_made_with_ai` 檢查。
- 第 14–16 題和第 11 輪評測：有技能 20/20，沒技能 26%。新題採用 skill-creator 的資料夾格式。
- `INSTALL.md`（四語）：安裝說明從 README 搬出來。
- `.github/SUPPORT.md`（四語）和 `.gitattributes`。

### Changed

- SKILL.md 依 2026-12-11 同步的官方文件更新。官方 `llms.txt` 從 58 頁減為 50 頁（MCP server 8 頁移除），另有 10 頁內容有改，都沒記在官方 changelog：
  - 第 1、2 節：使用者 token 也可以放在 `Authorization: Bearer` header；App token、換發 token 的端點和 oEmbed 仍用參數 *(practice)*。
  - 第 3、4 節：Threads 貼文網址當成 `link_attachment`，或沒有 `link_attachment` 時放在內文第一個，會變成引用，不會顯示連結卡片；貼文找不到或帳號私人時請求失敗，同時設了 `quote_post_id` 則以它為準。
  - 第 4 節：IG 限時動態要送 `crossreshare_to_ig=true`，深色模式再加 `crossreshare_to_ig_dark_mode=true`；沒連結 IG 帳號時，建立 container 就會被拒絕；`crossreshare_to_ig_status` 可能不出現，這時無法確認限時動態是否建立。
  - 第 3、4.5 節：container 已是 `PUBLISHED` 時，用同一個 `creation_id` 再呼叫 `threads_publish` 會回傳既有貼文的 media ID，不會重發。
  - 第 5 節：Trending Topics 支援的國家增加為 `BR`、`JP`、`TW`、`US`、`VN`。
  - 第 5、8.2 節：地點搜尋的參考文件也改用 `q`，ID 以字串回傳；標準存取時不論送什麼查詢，都搜尋「Menlo Park」。
  - 第 8 節：換 token 回傳的 `user_id` 是可能超過 2^53 的 JSON 數字，JavaScript 會默默改掉它，建議改用 `GET /me?fields=id` 取得字串；`debug_token` 回傳的 `user_id` 則是字串。後來才加的權限，舊使用者要用完整的 `scope` 重新授權。
  - 第 12 節新增四列；第 13 節拿掉 Meta 已修正的地點搜尋 `q`／`query` 不一致。
- README、貢獻指南和 benchmark 摘要（四語）精簡文字；README 加上徽章。
- 安全政策加上「使用時保護自己的 token」，PR 範本加上「測試方式」。
- 變更記錄只保留繁中版。
- `Authorization` header、用貼文連結引用、IG 限時動態的分享規則只依文件整理，還沒有實際呼叫過。

## [1.7] - 2026-11-27

### Added

- SKILL.md 第 5 節新增 Trending Topics API（官方 changelog 沒有記錄；只依文件整理，還沒有實際呼叫過）：
  - `GET /trending_topics?country_code=US|JP` 回傳趨勢清單，最多每小時變一次；日本的趨勢沒有 `description`。
  - `GET /{trend-id}/posts?trending_post_type=recent|top` 回傳相關貼文。值是小寫，和 keyword search 的 `TOP|RECENT` 不同。
  - 要用 App token 和 App 層級的「Threads Trending Topics」功能；核准前只能呼叫 `/trending_topics`。資料不能轉傳或修改。
  - 範例回應的 `paging.next` 帶著含 app secret 的 App token，不要記錄或顯示，改用 `after` 翻頁。
  - 第 1、8.1、8.4、9、12、13 節補上相關說明。
- SKILL.md 開頭提到 Threads MCP server：官方文件只有標題，使用者問到時要讀最新的頁面，不要憑印象描述。

### Changed

- SKILL.md 依 2026-11-27 同步的官方文件更新：第 4.4 節的圖片規格拿掉「最大寬度 1440」，改成超過 4096 x 4096 會縮到這個範圍內，長寬比 2:1 以上的縮到約 1,680 萬像素；最小寬度 320 不變。
- 參考用戶端印出結果時，會把網址裡的 `access_token` 換成 `REDACTED`。
- 這一版的修改沒有重跑評測。

## [1.6] - 2026-11-14

### Changed

- SKILL.md 依 2026-11-14 同步的官方文件更新，以下都沒有記在官方 changelog：
  - 第 4.1–4.3 節：新增發文參數 `is_made_with_ai`，設成 `true` 會顯示 AI 資訊標籤。要在建立 container 時設定；輪播只能設在父容器。不設也不會阻止 Threads 自動加上 AI 標籤。
  - 第 4.2 節：`text_entities` 的 offset 說明和範例一致了，拿掉原本的提醒；`crossreshare_to_ig_status` 一致寫在發佈的回應裡。
  - 第 5 節：貼文的 `location` 改成包在 `{"data": [{…}]}` 裡，新舊格式都要能處理；`since`/`until` 改成 Unix timestamp 或 `2026-01-01` 這類日期；自己貼文的欄位補上 `allowlisted_country_codes`。
  - 第 7 節：帳號層級數據的 `since`/`until` 也接受日期。
  - 第 8.4 節：拿掉「私人帳號的 token 仍可續期」，文件已經不再明寫。
  - 第 11.1 節：oEmbed 也能嵌入個人檔案，並新增 `theme` 參數（`light`、`dark`、`auto`）。
  - 第 13 節：移除 Meta 已修好的範例，留下三項：JSON 參數沒有編碼、oEmbed 範例的網址沒有編碼、地點搜尋的 `q`／`query`。
- SKILL.md 第 11 節依 2026-11-14 的實測補充：
  - oEmbed 的輸出一定帶 `data-theme`；備援卡片的最大寬度預設 658px，三種主題都是白底；`theme` 不合法時回 HTTP 500、`code 100`，不要重試。
  - 個人檔案嵌入的標記、流程和高度回報都和貼文相同；不存在的帳號回 `code 100`、subcode `2207047`，不是 `code 24`。
  - 找到高度 0 的原因：嵌入在沒被繪製的時候載入就會回報 0，之後也不會再報。因此只處理畫面附近的卡片，回報 0 的等進入畫面再重試，連續幾則在畫面內失敗才當成被限流。
  - 第 12 節新增「無法顯示個人檔案」一列。
- 參考用戶端 `check()`：輪播項目設了 `is_made_with_ai` 時回報錯誤，限時貼文設了則提出警告。
- SKILL.md 開頭提醒 Meta 會改文件卻不記進 changelog：文件網址加上 `.md` 可以取得 Markdown，`llms.txt` 列出所有頁面。
- 這一版的修改沒有重跑評測。

## [1.5] - 2026-10-24

### Added

- 第 11 題（Chrome 擴充功能直接嵌 `/embed/`）、第 12 題（React 元件裡的嵌入卡片）、第 13 題（只限登入者觀看的貼文）；第 6、11、12 題各新增第 9 個檢查項目。檢查項目從 82 項增為 109 項。
- 第 8–10 輪評測，有技能每輪都是滿分：

  | 輪次 | 題目 | 有技能 | 沒技能 |
  |---|---|---|---|
  | 第 8 輪 | 6、11、12 | 24/24 | 10/24 |
  | 第 9 輪 | 6、11、12 | 27/27 | 11/27 |
  | 第 10 輪 | 12、13 | 17/17 | 9/17 |

### Changed

- SKILL.md 第 11 節依兩個實際專案（貼文牆 Threadfolio 和 Chrome 擴充功能 [Threadkeep](https://github.com/Scorpio-meow/Threadkeep)）的經驗和 2026-10-23 的實測改寫：
  - 第 11.1 節：比對和去重改用短碼；oEmbed 的回應（包括錯誤）都帶 `Access-Control-Allow-Origin: *`，網頁可以直接呼叫。
  - 第 11.2 節：
    - blockquote 要有唯一的 `id`，embed.js 靠它移除備援連結；處理過的 blockquote 會換成 `text-post-media-registered`，不會再處理一次。
    - 高度以純數字回報，內容變高時會再報（有圖片的貼文 2–4 次）；回報 0 時貼文會無聲消失。
    - 被刪除的貼文會顯示「無法顯示串文」卡片並回報約 190 px，要用 oEmbed 的 `code 24` 才找得出來。
    - 只開放登入者觀看的貼文，沒登入或封鎖第三方 Cookie 的訪客會拿到 HTTP 500 錯誤頁，oEmbed 卻照樣回嵌入 HTML。
    - 直接嵌 `/embed/` 時要自己加 `?theme=`。
  - 第 11.3 節：
    - 成功的判準改成約 12 秒內第一次回報大於 0，而且只認數字的回報；iframe 的 `load` 事件不能當訊號。
    - 重試要移除 iframe，再把 class 加回 blockquote。
    - 備援卡片的原因拿掉「貼文被刪」，改列限流、阻擋器、CSP、網路問題，以及需要登入 Threads 和允許第三方 Cookie。
  - 第 12 節新增「顯示無法顯示串文」「貼文下方留著連結」「留下空白或貼文消失」等列。
- SKILL.md 依 2026-10-23 同步的官方文件更新：
  - 第 8.2 節：審核通過前只能替 App 的 Threads Testers 發文，自己的帳號也要加成測試人員。
  - 第 8.4 節：App token 含 app secret，不能出現在 log、用戶端程式或 App 安裝檔裡。
  - 第 8.1、4.1、4.2 節：轉發和 IG 限時動態跨分享也需要 `threads_content_publish`。
  - 第 13 節：移除已修好的 Ghost Posts 範例，新增 Share to Instagram Stories 範例的三個錯誤。
- 安全政策新增 Email 回報管道，寫明 14 天內首次回覆、最晚在回報後 90 天公開。
- 翻譯檔統一用 `_xx` 命名，例如 `README_en.md`。

## [1.4] - 2026-10-19

### Added

- 第 6 輪評測（1.3 版，第 2、4、7、8 題）：有技能 31 項全部通過，沒技能 26 項。
- 第 7 輪評測（1.4 版，全部 10 題）：有技能 77 項全部通過，沒技能 59 項。確認參考用戶端搬移後沒有退步。
- 第 4 題新增第 7 個檢查項目；第 7 輪之後依評分者的建議收緊 8 題的檢查項目，從 77 項增為 82 項。

### Changed

- 第 14 節的 Python 參考用戶端搬到 `threads-api/scripts/threads_client.py`，SKILL.md 少了 245 行，回到 [Agent Skills 規範](https://agentskills.io/specification)建議的 500 行以內。代操作直接執行這個檔案，不再存成暫存檔。
- 第 8.2 節：用 App token 呼叫 `debug_token` 可以確認同一個 App 的使用者授權了哪些權限，不需要測試人員；`scopes` 只代表使用者的授權，不代表通過 App Review。
- 第 14 節新增技能檔案不在磁碟上時的做法：向載入技能的地方取得用戶端，用 `python3 - <參數>` 從標準輸入執行。
- 安裝說明：
  - Kiro 匯入後要確認有 `scripts/threads_client.py`。
  - Codex 的 `$skill-installer` 會裝到 `~/.codex/skills/`，不要和 `~/.agents/skills/` 各放一份。
  - Copilot CLI 只登記位置、不會複製。
  - Agensi 不會把技能存到電腦。
  - 「更新與移除」表新增 Codex、Copilot CLI、Kiro、Agensi 四列。

## [1.3] - 2026-10-19

### Changed

- SKILL.md 第 8 節同步 Meta changelog 2026-08-18 的條目：`debug_token` 的 `access_token` 也可以用 App token（`TH|<APP_ID>|<APP_SECRET>`），必須和 `input_token` 來自同一個 App。
- 安裝說明：
  - 工具表格加上 `bunx skills` 的 `-a` 參數，新增 Google Antigravity、Cline、Kiro、JetBrains Junie、Roo Code；Windsurf 改為 Devin Desktop。
  - 新增「其他安裝方式」「ChatGPT」和「更新與移除」三節。
  - Claude 應用程式補上各系統壓縮 ZIP 的方法。

## [1.2] - 2026-10-18

### Added

- 第 7–10 題（webhook、OAuth 登入、程式碼審查、代發串文）與第 5 輪評測結果。

### Changed

- SKILL.md 第 10 節新增 *(practice)*：同一個 webhook 事件可能送達不只一次，以 `values.field` 加上 media ID 為鍵去重。

### Fixed

- GitHub 首頁的 Contributing 等分頁裡的連結會 404；改用以 `/` 開頭的路徑。
- GitHub 首頁的 Code of conduct 分頁顯示英文版；英、日、韓文版移到 `.github/i18n/`，改為顯示繁中版。

## [1.1] - 2026-10-18

### Added

- SKILL.md 的前置資料加上 `license`、`compatibility` 和 `metadata.version`。
- 變更記錄、`docs/llms.txt`，以及 README 的 Agensi 安裝方式。
- GitHub 社群檔案（四語）：貢獻指南、行為準則、安全政策、無障礙聲明、issue 表單和 PR 範本。
- 介紹網站可以切換淺色和深色。

### Changed

- SKILL.md 開頭列出的用途補上「Embed」（嵌入貼文和 Web Intents）。
- 介紹網站改用系統字型，訪客的 IP 位址不會再傳給 Fontshare 和 Google Fonts。

### Fixed

- README 與網站的授權從「尚未指定」改為 MIT。
- 英、日、韓文版有幾處和繁中原文不一致。
- 介紹網站的無障礙問題：對比、文字標籤、鍵盤操作、強制色彩、列印、停用 JavaScript 和窄螢幕排版。

## [1.0] - 2026-10-18

### Added

- 技能以 1.0 版免費上架到 [Agensi](https://agensi.io/skills/threads-api)。

## 2026-10-16

### Added

- 介紹網站 `docs/`（四語），發佈到 GitHub Pages：評測對照、「送出前先檢查」（`check()` 的 JS 移植版）、三種用法、安裝指令產生器與常見問題。
- 網站 Logo、favicon 與分享預覽圖。
- MIT 授權（`LICENSE`）。

## 2026-10-14

### Added

- `threads-api` 技能（`threads-api/SKILL.md`），整理自 Meta 官方文件，涵蓋到 2026-08-12 的 changelog。
- 評測題組、評分資料與 benchmark 摘要，包含第 1–4 輪的結果。
- README 與 benchmark 摘要的英文、日文、韓文版。

### Changed

- SKILL.md 第 11 節從「oEmbed and Web Intents」擴充為嵌入貼文：oEmbed 不需要 token 與錯誤碼、embed.js 的載入行為、大量嵌入時的節流與失敗處理。
- README 重寫：安裝方式、設定與權限對照表、參與貢獻說明。

[Unreleased]: https://github.com/Scorpio-meow/Threads-skill/compare/v1.10...HEAD
[1.10]: https://github.com/Scorpio-meow/Threads-skill/compare/v1.9...v1.10
[1.9]: https://github.com/Scorpio-meow/Threads-skill/compare/v1.8...v1.9
[1.8]: https://github.com/Scorpio-meow/Threads-skill/compare/v1.7...v1.8
[1.7]: https://github.com/Scorpio-meow/Threads-skill/compare/v1.6...v1.7
[1.6]: https://github.com/Scorpio-meow/Threads-skill/compare/v1.5...v1.6
[1.5]: https://github.com/Scorpio-meow/Threads-skill/compare/v1.4...v1.5
[1.4]: https://github.com/Scorpio-meow/Threads-skill/compare/v1.3...v1.4
[1.3]: https://github.com/Scorpio-meow/Threads-skill/compare/v1.2...v1.3
[1.2]: https://github.com/Scorpio-meow/Threads-skill/compare/v1.1...v1.2
[1.1]: https://github.com/Scorpio-meow/Threads-skill/compare/v1.0...v1.1
[1.0]: https://github.com/Scorpio-meow/Threads-skill/releases/tag/v1.0
