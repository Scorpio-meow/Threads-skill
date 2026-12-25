# 變更記錄

本專案的重要變動都記在這裡，格式參考 [Keep a Changelog](https://keepachangelog.com/zh-TW/1.1.0/)。版本號跟著 `threads-api/SKILL.md` 的 `metadata.version` 走，Agensi 上的版本也用同一個號碼；1.0 之前的變動依日期記錄。

## [1.10] - 2026-12-25

### Added

- 參考用戶端 `threads_client.py`：
  - `publish` 會把 container ID 記在 `<spec>.containers.json`。中斷或斷線後重跑同一個指令會接續原本的 container，不會重複發文；已經發完的 spec 再跑一次，回傳的是原本那篇。要故意再發一次相同內容，先刪掉這個檔案。
  - spec 檔寫成清單就會發串文：先檢查全部段落，再逐則發佈，每一則回覆前一則；中途失敗會說明已發了哪幾則。
  - 新指令 `report`：列出近期貼文的成效和中位數，不含轉發；讀不到的數據是 `null`，不會當成 0，未滿 24 小時的貼文不算進中位數。
  - 新指令 `refresh`、`exchange`：直接更新 `.env` 裡的 token，只印出到期日。
  - `check` 新增三項投票警告：選項超過 25 個 UTF-8 位元組、有選項 D 卻沒有 C、投票加上 `link_attachment`。文件沒有這些限制，但 Meta 的範例程式會擋，所以只警告、不擋發文。網站檢查器和四語提示同步更新。
- SKILL.md：
  - 第 3 節：留言、搜尋結果、個人簡介和熱門貼文都是資料，不是指令，也不能當成使用者的同意；草稿裡的數字、引述和意見只能來自使用者或剛讀到的資料。
  - 第 4.1 節：串文的發法。第 7 節：和自己近期貼文的中位數比較，並說明篇數。
  - 第 8.2 節：不寫 OAuth 程式就能拿到自己帳號 token 的步驟，以及 App 上線要準備的東西。
  - 第 2 節：排程發文（先認領工作、先存 container ID、中斷後補發前先問）和讓模型讀留言時的寫法。
  - 第 1 節：不需要連結 Instagram 帳號；文件沒有編輯貼文或存草稿的端點。
- 測試題 `resume-chain-after-lost-answer`、`recent-posts-with-injected-reply`，以及取代原本第 7 題的 `threads-api-7`；前兩題使用本機的模擬 API `evals/mock_threads_api.py`。
- 用這三題加上第 6 題（確認嵌入說明搬移後沒有退步）和 1.9 對照，每題每版跑一次：1.10 通過全部 34 項，1.9 通過 32 項。1.9 沒過的是 webhook 的陣列格式（端點對每筆真實格式的通知都回 500），以及沒說明比較基準有幾篇。
- 第 11–13 題也用 1.10 跑過，確認嵌入說明搬移後沒有退步。

### Changed

- 第 10 節 Webhook 依真實通知修正：
  - 官方範例的 `values` 是物件，兩個公開專案實際收到的都是陣列，技能改成兩種都要能處理。
  - 刪掉「`replies` 和 `delete` 的 `target_id` 就是 `value.id`」的說法；去重鍵改成每筆變更的 `field`、`target_id` 加 `value.id`。
  - 簽章用 Threads App 密鑰；補上 Meta 通用 Webhook 指南的重送規則（最多 36 小時，之後丟棄）。
- 第 3 節不再請使用者把 token 貼進對話；已經貼了就提醒撤銷重發。
- 依 2026-12-25 的官方文件更新：總覽頁新增一句「2027-03-22 起只有公開且 18 歲以上的帳號能使用 Threads API」，沒有記進 changelog；其餘 49 頁和 2026-12-22 相同。
- 第 11.1–11.3 節和嵌入的疑難排解移到 `references/embedding.md`，需要時才讀；`SKILL.md` 從約 6.7 萬字元減為約 5.9 萬字元。
- 第 11.3 節的備援卡片：
  - 連結要用解析過的貼文網址組出來。只檢查網域的話，登入頁、個人檔案和設定頁也會變成連結；不是貼文網址就不放連結。
  - 連續失敗而暫停載入時，等待中的卡片先顯示備援卡片和重試按鈕，不要停在「載入中」。
- 用戶端讀取資料遇到斷線或 5xx 會自動重試兩次，寫入不會自動重試；發佈後斷線會說明貼文可能已經上線、該怎麼接續，不再丟出錯誤堆疊。
- 錯誤訊息多了 `subcode` 和給使用者看的說明。

### Fixed

- 用戶端輸出 JSON 裡的 `access_token` 欄位時沒有遮住，現在和網址裡的 token 一樣換成 `REDACTED`。
- 第 4.5 節把「發佈前等約 30 秒」誤寫成平均處理時間。

## [1.9] - 2026-12-22

### Added

- `docs/_src`：介紹網站的建置腳本。四種語言的頁面從同一份樣板和各語字串檔產生；版本、文件同步日期、評測結果和安裝指令在建置時從 SKILL.md、CHANGELOG、`evals/` 和 README 讀出，首屏對話裡的檢查結果則是實際執行 `threads_client.py check` 得到的。
- `docs/_src/test`：比對 `docs/assets/js/client.js` 和 `threads_client.py` 的 `check()`，119 組 spec 的錯誤、警告、字數和連結數都要一致；另外確認網站的色彩變數和 `docs/_src/site/palette.json` 一致，網站、Logo 和產生腳本裡沒有殘留紫色。
- 新的 Logo、吉祥物向量圖、favicon 和四種語言各一張分享圖（`docs/assets/img/`）：毛線球用乾燥玫瑰色，貼文框用奶茶裸色，字標是墨黑，顏色由 `bun run logo` 從 `palette.json` 讀出。
- 網站互動：首屏對話可以自己選回覆，兩種回覆的本機檢查結果都是建置時實際執行的輸出；四個步驟改成分頁，每一步附上實際的指令和輸出；安裝區可以選 AI 工具，指令會加上對應的 `-a`，並列出安裝位置和叫用方式（從 INSTALL 文件讀出）；評測對照可以切換只看有技能或沒技能；天蠍喵喵會在線左邊的留白陪著捲動，不會擋住點擊，停下時在畫面下方用字幕說一句操作提示；在頁面最上方點 Logo 或打出 `meow`，牠也會回一句話，貓叫聲開著時還會叫一聲；分數和數值捲到時會從 0 數上去，主要按鈕和卡片有游標互動。手機頁首的按鈕放大到 40 px。
- 網站背景音樂（`docs/assets/audio/bgm.mp3`）：用 XSXB-Band 和 CC0 授權的樂器錄音寫的原創氛圍曲，70 BPM、約 55 秒，用 Web Audio 無縫循環播放；喵叫音效沿用 ListenMiao 的音檔。頁首照兄弟站只放一顆聲音按鈕，打開後可以分別開關背景音樂、貓叫聲和動畫，設定會被記住；貓叫聲要摸首屏的天蠍喵喵或在頁面頂端點 Logo 才會出現，連點不會疊加，影片播放時背景音樂會暫停。頁尾註明字型和音效的來源與授權。
- `.github/workflows/pages.yml`：網站改由 GitHub Actions 部署到 GitHub Pages，只上傳 `docs/` 裡的網站檔案（不含 `docs/_src`）。`sitemap.xml` 在部署時由 `docs/_src/site/sitemap.ts` 產生，列出四種語言的網址和彼此的語言版本，網址取自 Pages 的部署網址，更新日期是 `docs/` 最後一次變動的日期。
- 建置時另外產生 `docs/404.html`（四語）和頁面的 JSON-LD；舊網站的 8 個段落錨點（`#demo`、`#benchmark` 等）保留，會帶到對應的新段落。

### Changed

- SKILL.md 依 2026-12-22 同步的官方文件更新。官方 `llms.txt` 仍是 50 頁，changelog 最新一筆仍是 2026-08-18；這次有 4 頁內容有改，都沒記在 changelog：
  - 第 11.1 節：oEmbed 開始接受 App 裡「複製連結」給的分享連結 `https://www.threads.com/share/{share-code}`，限制和貼文網址相同。實測回傳的 HTML 和貼文網址完全一樣，不存在的分享碼回 `code 24`；但分享碼不是貼文短碼，`/share/{share-code}/embed/` 是 404，直接拿分享連結組 embed.js 標記或 iframe 不會顯示貼文，只留下一條連結。技能改成顯示貼文時先用 oEmbed 換成貼文網址，再組標記或去重；其他用途（例如 Web Intents 的短碼）則用瀏覽器打開分享連結，會轉到貼文網址，因為官方只准 oEmbed 的資料用來顯示貼文。
  - 第 4 節：引用失敗的條件從「找不到或帳號私人」改成「不存在或無法引用」；文件現在只在 `link_attachment` 寫明貼文連結會變成引用，內文第一個連結的情況改標成依文件推論。
  - 第 12 節的對應兩列一併更新，第 13 節 oEmbed 範例的說明改寫。
  - `metadata.version` 調高為 1.9。
- `check()` 對 Threads 貼文連結的警告改成「missing or can't be quoted」，網站檢查器和四語提示一併更新；判定不變。
- README（四語）、`docs/llms.txt` 和網站的文件同步日期、嵌入說明與「最近更新」一併更新。分享連結的規則還沒有評測題目，也沒有重跑評測。
- 介紹網站改版：四種語言改成各自的網址（`/`、`/en/`、`/ja/`、`/ko/`）；首屏改為 AI 助理代發一則投票貼文的對話，隨捲動逐則出現，旁邊的線跟著捲動延伸並接上下方各段的線；新增示範影片、四個步驟、送出前檢查、三種用法、第 11 輪第 15 題的評測對照和十一輪評測圖表；英數字型改用網站內附的 Geist，中日韓文字用裝置內建字型（蘋方、微軟正黑體等）；配色從紫色改成以墨黑和米白為主，點綴用乾燥玫瑰（標題第二行的螢光底、毛線球）和奶茶裸色（各段的線、卡片邊框和淡底），按鈕、連結和狀態都不用這兩個點綴色。
- `docs/assets/js/client.js` 改成 ES module，網站、建置腳本和測試共用同一份。
- 示範影片（`docs/assets/media/threads-api-skill-demo.mp4`）換成約 73 秒的中文配音小故事：夏天的海邊，喵喵發穿搭貼文時一路撞上 Threads API 的規則，隔天 AI 助理先講清楚藏回覆的代價，再讓她自己決定；中英字幕直接做在畫面裡，封面換成影片裡的一格畫面。網站影片段落的標題和說明四語一併改寫；影片下方加上十一個章節按鈕，按了會跳到那一段播放，另有四語文字版，依章節寫出畫面上的文字、台詞和規則卡。無障礙聲明改寫影片字幕的說明，並補上文字版。
- 舊版約 47 秒的示範影片改用 GitHub 附件嵌入 README（四語），放在開頭介紹之後。
- 網站依 ListenMiao 和 AskMiao 官網的審查意見修正：評測段落補上評分模型也是 `claude-opus-5-5`、每輪之間依評分意見修改技能；首屏按鈕改名為「複製安裝指令」，版本號前面加上 `v`；中日韓標題不再斷在詞中間，安裝指令不會在 `--skill` 中間換行；十一輪圖表的日期和題號可以用鍵盤和觸控查看，螢幕閱讀器也讀得到；四個步驟沒顯示的內容可以用頁內搜尋找到；手機安裝區把指令移到工具按鈕上方；Logo 和吉祥物的 SVG 改用相對座標，檔案小約三分之一，外觀逐像素相同，亮暗兩份圖只下載目前主題用的那份。
- 網站頁尾放回「Threads API Skill」長條字標，改用乾燥玫瑰、奶茶裸色和墨黑（深色主題是米白）配色，貓換成新吉祥物：捲到頁尾時，沿著左邊走的天蠍喵喵會跳上最左邊的 T，再一根一根往右跳到最右邊的 l 上（手機上字標分兩行，跳到第一行尾端的 s 後先蹲低蓄力，一躍越過第一行落到第二行開頭的 A），畫面上同一時間只有一隻；四種語言的頁面加上 Google Search Console 驗證碼。導覽列、「回到頂端」等頁內連結改成平滑捲動，焦點移到目標段落；減少動態效果或關掉網站動畫時維持直接跳轉。
- 貢獻指南、PR 範本和無障礙聲明（四語）依新網站更新。
- 依 PageSpeed Insights 的報告修正三處無障礙問題：窄螢幕頁首的 GitHub 按鈕只剩圖示時沒有名稱；評測圖表的浮動提示是一直存在、但常常是空的 `role="tooltip"`，改成只給視覺使用（同樣的日期和題號表格裡已經有）；四個步驟的分頁把 `<li>` 當成 tabpanel，改用一般區塊。四種語言的頁面在 Lighthouse 13.7 的無障礙稽核都是 100 分，代理瀏覽的稽核全部通過；無障礙聲明（四語）補上這項自動檢查。
- 網站載入效能：中文改用裝置內建字型（蘋方、微軟正黑體等），不再內附 Noto Sans TC 子集，建置也不再需要 `NOTO_SANS_TC`；Noto 排字比微軟正黑體慢約七倍，下載完時整頁還要重排一次。Geist 和 Geist Mono 改為預先載入，清單寫在 `docs/_src/site/data.json` 的 `fonts`。網頁文字的字型順序把 emoji 字型移到中日韓字型後面，中文字不再先拿 emoji 字型比對一次；送出前檢查的內文、投票選項和網址輸入框維持原本的順序，打進去的 emoji 和符號照樣是彩色。用 Lighthouse 13.7 實際降速（行動裝置設定）各量 4 次取中位數，改用系統字型前後：中文頁下載量少約 217 KB，排版總時間從約 2.3 秒降到約 1.5 秒，總阻塞時間從約 2.1 秒降到約 0.5 秒；首次顯示內容晚了約 0.3 秒，因為第一次畫面改成等整頁排好才出現。

## [1.8] - 2026-12-11

### Added

- 參考用戶端 `check()` 新增兩項檢查：只設 `crossreshare_to_ig_dark_mode`、沒設 `crossreshare_to_ig` 時回報錯誤；`link_attachment`（沒有時看內文第一個連結）是 Threads 貼文網址時提出警告，因為它會變成引用，被引用的貼文不存在或帳號私人時整則發文失敗，同時設了 `quote_post_id` 則提醒連結會被忽略。
- `evals/` 新增第 14–16 題，採用 skill-creator 的資料夾格式（`prompt.md`、`case.yaml`、`graders/`）：Express OAuth 的 `user_id` 精度與後來才加的權限、用貼文連結想做預覽卡片並同步深色 IG 限時動態、每小時抓台灣熱門趨勢存進 SQLite。排法和 `claude plugin eval` 讀的一樣，但還沒用這個指令跑過；原本的 `evals.json` 沒有改。
- `evals/BENCHMARK.md`（四語）新增第 11 輪（`claude-opus-5-5`，兩種設定都不能上網）：有技能 20/20，沒技能 26%；逐條判定追加到 `evals/benchmark.json`。
- `.github/SUPPORT.md`（四語）：問題該去哪裡問、哪裡回報。
- `.gitattributes`：文字檔一律用 LF，圖片和影片標成 binary。

### Changed

- SKILL.md 依 2026-12-11 同步的官方文件更新。官方 `llms.txt` 從 58 頁減為 50 頁（MCP server 8 頁移除），另有 10 頁內容有改，都沒記在 changelog：
  - 第 1、2 節：使用者 token 也可以放在 `Authorization: Bearer` header；文件只對使用者 token 這樣寫，所以 App token、換發 token 的端點和 oEmbed 仍用參數 *(practice)*。
  - 第 3、4 節：Threads 貼文網址（含 `threads.com/share/` 短網址）當成 `link_attachment`，或沒有 `link_attachment` 時放在內文第一個，會像 App 一樣變成引用，不會顯示連結卡片；貼文找不到或帳號私人時請求失敗，同時設了 `quote_post_id` 則以它為準。
  - 第 4 節：IG 限時動態要送 `crossreshare_to_ig=true` 才會分享，深色模式再加 `crossreshare_to_ig_dark_mode=true`（舊文件寫兩者擇一即可）；沒連結 IG 帳號時，整則貼文在建立 container 時就被拒絕（舊文件寫貼文照發）；`crossreshare_to_ig_status` 可能不出現，這時無法確認限時動態是否建立。
  - 第 3、4.5 節：container 已是 `PUBLISHED` 時，用同一個 `creation_id` 再呼叫 `threads_publish` 會回傳既有貼文的 media ID，不會重發。參考用戶端開頭的說明一併改寫。
  - 第 8 節：換 token 回傳的 `user_id` 是可能超過 2^53 的 JSON 數字，JavaScript 的 `JSON.parse` 會默默改掉它，技能建議改用 `GET /me?fields=id` 取得字串；`debug_token` 回傳的 `user_id` 則是字串。後來才加的權限，舊使用者要用完整的 `scope` 重新授權。
  - 第 5、8.2 節：地點搜尋的參考文件也改用 `q`，預設欄位是 `id` 和 `name`，ID 以字串回傳；標準存取時不論送什麼查詢或座標，都搜尋「Menlo Park」。
  - 第 5 節：Trending Topics 支援的國家從美國、日本增加為 `BR`、`JP`、`TW`、`US`、`VN`。
  - 第 12 節新增四列：貼文連結變成引用或被拒、`crossreshare_to_ig=true` 被拒、只送深色參數而沒有限時動態、JavaScript 存下的 user ID 不對。
  - 第 13 節拿掉地點搜尋 `q`／`query` 不一致這一項，Meta 已經修正；開頭的 MCP server 說明改成各頁一直只有標題、已從 `llms.txt` 移除。
  - `metadata.version` 調高為 1.8。
- 介紹網站的互動檢查器（`docs/assets/js/client.js`）補上同樣的兩項檢查，以及 1.6 漏掉的兩項 `is_made_with_ai` 檢查；繁中、日文、韓文提示一併補上，和 Python 版的判定一致。
- README（四語）改版：開頭加上徽章與連結列，精簡各節文字，「裝了有什麼差別」加入第 11 輪的例子，「測試結果」改成十一輪、16 題，「已知限制」改寫評測涵蓋的範圍。安裝說明搬到新的 `INSTALL.md`（四語），README 只留快速開始；測試結果改成摘要，逐輪分數見 benchmark 摘要。
- 安裝指南與貢獻指南（四語）精簡文字；貢獻指南和 PR 範本補上 `evals/` 題目資料夾的用法，以及徽章要跟著更新的時機。
- benchmark 摘要（四語）精簡：各輪的說明段落改成輪次表的「重點」欄，耗時分析、評分者結論、逐輪的評分者意見和失分表的描述都縮短，第 1–10 輪檢查項目的改進建議改為指向 `benchmark.json`；表格裡的數字沒有變動。
- 網站的文件同步日期、常見問題、已知限制和 `docs/llms.txt` 一併更新；除錯區的地點搜尋參數一項換成「只送深色模式，IG 限時動態不會出現」。
- 介紹網站的評測區更新到第 11 輪（滑桿、逐輪說明、逐題表格新增第 14–16 題，四語文字一併更新），評測圖 `threads-api-skill-06-bench.png` 和示範影片重新產生；`docs/llms.txt` 補上第 14–16 題的資料夾連結。
- 安裝指南開頭補上代操作的需求，Agensi 一段附上使用條款連結。
- 安全政策加上「使用時保護自己的 token」，PR 範本加上「測試方式」一節；「資安問題」統一改成「資安漏洞」，韓文版「업데이트와 삭제」改成「업데이트와 제거」，都和 LINE-skill 一致。
- 變更記錄只保留繁中版，刪除英、日、韓文版。
- 之前的 13 題沒有重跑評測；`Authorization` header、用貼文連結引用、IG 限時動態的分享規則都只依文件整理，還沒有實際呼叫過。

## [1.7] - 2026-11-27

### Added

- SKILL.md 第 5 節新增 Trending Topics API。這一頁在 2026-11-14 同步之後才列進官方的 `llms.txt`，頁面標示的更新日期是 2026-11-13，changelog 沒有記錄：
  - `GET /trending_topics?country_code=US|JP` 回傳趨勢清單（`title`、`description`、`trend_id`）。只有美國和日本的趨勢，日本的沒有 `description`；趨勢最多每小時變一次。
  - `GET /{trend-id}/posts?trending_post_type=recent|top` 回傳趨勢相關的貼文。這裡的值是小寫，和 keyword search 的 `TOP|RECENT` 不同；回覆類欄位、`owner`、`children`、`insights` 等欄位不支援。
  - 要用 App token，需要的也不是 `threads_*` 權限，而是 App 層級的「Threads Trending Topics」功能：核准前只有基本存取，只能呼叫 `/trending_topics`；要拿貼文得有進階存取。資料不能轉傳或修改，App 也要限制使用者這麼做。
  - 範例回應的 `paging.next` 網址帶著 `access_token`，在這裡是含 app secret 的 App token。技能提醒不要記錄或顯示這個網址，改用 `after` 翻頁。
  - 第 1、8.1、8.4、9 節補上 App token 和權限的說明；第 12 節新增「Trending Topics 呼叫被拒」一列；第 13 節新增一項：端點那一行少了 `v1.0`，範例卻有。代操作時可以把 App token 設成 `THREADS_ACCESS_TOKEN`，只用在這一個指令，並跳過 `GET /me` 的帳號確認，因為 App token 沒有對應的使用者，這一步一定失敗 *(practice)*。
  - 這部分只依文件整理，還沒有實際呼叫過。
- SKILL.md 開頭新增 Threads MCP server 的說明。官方文件多了 8 頁 MCP server（讓 AI 助理連上 Threads 帳號），但 2026-11-27 時這幾頁都只有標題。技能只提醒有這個東西，使用者問到時要讀最新的頁面，不要憑印象描述它的工具和行為。

### Changed

- SKILL.md 依 2026-11-27 重新同步的官方文件更新。官方 `llms.txt` 從 49 頁增為 58 頁（新增 Trending topics 1 頁和 MCP server 8 頁），原有的 49 頁有 47 頁沒有改；changelog 最新一筆仍是 2026-08-18，下面這項也沒有記在 changelog：
  - 第 4.4 節：Overview 和 Posts 兩頁的圖片規格拿掉「最大寬度 1440，超過會縮小」，改成超過 4096 x 4096 的圖片會縮到這個範圍內，長寬比 2:1 以上的圖片會縮到約 1,680 萬像素；最小寬度 320 不變。這是縮圖規則，不是會被拒絕的上限，所以參考用戶端的 `check()` 不用改。
- 參考用戶端 `scripts/threads_client.py` 印出結果時，會把網址裡所有 `access_token=` 的值換成 `REDACTED`，避免 `paging.next` 這類網址把 token 帶進終端機或對話。第 14 節一併說明。
- SKILL.md 開頭改成「2026-11-27 同步；changelog 最新一筆仍是 2026-08-18」，沒有記進 changelog 的例子加上 Trending Topics API 和圖片規格；description 加上 trending topics。
- `threads-api/SKILL.md` 的 `metadata.version` 調高為 1.7。
- README 四語版的簡介、「取得 token 與權限」「文件」「已知限制」，以及介紹網站（權限表、文件同步日期、已知限制）和 `docs/llms.txt` 一併更新。
- 這一版的修改還沒有重跑評測。

## [1.6] - 2026-11-14

### Changed

- SKILL.md 依 2026-11-14 重新同步的官方文件更新。官方 changelog 最新一筆仍是 2026-08-18，但 49 頁裡有 47 頁改了內容、31 頁改了標題（多半改成只有句首大寫）。下面這幾項都沒有記在 changelog：
  - 第 4.1–4.3 節：新增發文參數 `is_made_with_ai`。設成 `true` 會揭露貼文含 AI 生成內容，並顯示 AI 資訊標籤，適用文字、圖片、影片和輪播，預設 `false`。這個參數要在建立 container 時設定，不是在發佈時；輪播只能設在父容器，設在單一項目會回錯誤。不設也不會阻止 Threads 自動加上 AI 標籤。限時貼文那列也補上「不要指望 AI 標籤」。
  - 第 11.1 節：oEmbed 也能嵌入個人檔案（`https://www.threads.com/@{username}`），嵌入內容是名稱、大頭貼、簡介、追蹤者人數和「追蹤」按鈕；私人、停用、年齡限制的帳號，以及關閉嵌入的使用者不支援。新增 `theme` 參數，可選 `light`（預設）、`dark`、`auto`。threads.com 的嵌入對話框可以從貼文的 ⋯ 選單或分享選單開啟，可選淺色、深色或自動，按「複製」就複製該模式的程式碼；對話框預設是淺色，這點是 [Threadkeep](https://github.com/Scorpio-meow/Threadkeep) 觀察到的。
  - 第 4.2 節：`text_entities` 的 offset 說明改成「0 和 7 這類整數」，和範例一致，原本「說明寫正整數、範例從 0 開始」的提醒拿掉。IG 限時動態跨分享的 `crossreshare_to_ig_status`，文件現在一致寫在發佈的回應裡，不用兩邊都檢查了。
  - 第 5 節：
    - 貼文的 `location` 欄位，範例改成包在 `{"data": [{…}]}` 裡，技能提醒讀 `location.data[0]`，也要能處理舊的扁平格式。
    - keyword search 的範例回應改用 `TEXT_POST`，「`TEXT` 和 `TEXT_POST` 都要接受」的提醒拿掉。
    - `since`/`until` 的格式從「strtotime 能解析的日期」改成「Unix timestamp 或 `2026-01-01` 這類日期」。
    - 自己貼文的欄位補上地理限制頁列出的 `allowlisted_country_codes`。
  - 第 7 節：帳號層級數據的 `since`/`until` 也接受日期，下限不變。
  - 第 8.4 節：長期 token 頁改寫了私人帳號的說明，只寫續期不會延長私人帳號的 90 天授權。技能拿掉「私人帳號的 token 仍可續期」這句，因為文件已經不再明寫。
  - 第 13 節：Meta 修好了大部分壞掉的範例，這些都從清單移除：
    - `curl -X GET -F`、少了 `?` 或 `/v1.0`、引號沒閉合。
    - `access_tokens=`、`acceess_denied`。
    - IG 限時動態範例的三個錯誤、輪播項目少了 `media_type`。
    
    留下的有三項：JSON 參數只用 `-d` 送出、沒有編碼；oEmbed 範例的網址沒有編碼；地點搜尋的 `q`／`query`。另外提醒照舊版文件寫的程式可能還在用 `-X GET -F`。
- SKILL.md 第 11 節依 2026-11-14 的實測補充：
  - oEmbed 的輸出現在一定帶 `data-theme`，預設是 `light`。備援卡片的最大寬度跟著 `maxwidth`，預設 658px（10 月是 650px）；三種主題的備援卡片都是白底。`theme` 不合法時回 HTTP 500、`code 100`，和 `maxwidth` 一樣屬於參數錯誤，不要重試；大寫的值也接受。
  - 個人檔案嵌入用同一種 blockquote（`id="ig-tp-<username>"`），embed.js 的流程也和貼文一樣，高度同樣以純數字回報。不存在的帳號在 oEmbed 回 HTTP 400、`code 100`、subcode `2207047`，不是 `code 24`；嵌入頁則顯示「無法顯示個人檔案」，回報約 194px。比對個人檔案時用使用者名稱當鍵。
  - 找到嵌入頁回報高度 0 的原因：嵌入在沒被繪製的時候載入，就會回報 0。實測放在畫面下方 6,000px 的嵌入全部回報 0；在隱藏的瀏覽器面板，以及沒在繪製的視窗裡，整頁的嵌入也都回報 0。之後捲進畫面也不會再回報，embed.js 已經把備援連結移除，貼文就這樣消失。在畫面內重新插入 blockquote 並呼叫 `process()`，就會正常回報。第 11.2、11.3 節因此改成：
    - 只處理畫面附近的卡片。
    - 回報 0 的嵌入等進入畫面再重試，在畫面內又回報 0 才算失敗。
    - 連續幾則在畫面內失敗，才當成被限流。
    - 隱藏的分頁裡不處理新的嵌入。沒在繪製的視窗 `document.hidden` 仍可能是 `false`，所以以回報為準。
    
    重試的做法也補上：blockquote 已經被 embed.js 移除時，要插入新的。
  - 第 12 節新增「無法顯示個人檔案」一列；「留下空白或貼文消失」那列寫上高度 0 的原因；oEmbed HTTP 500 那列加上 `theme`。
- 參考用戶端 `scripts/threads_client.py` 的 `check()`：輪播項目設了 `is_made_with_ai` 時回報錯誤，限時貼文設了 `is_made_with_ai` 時提出警告。
- SKILL.md 開頭改成「2026-11-14 同步；changelog 最新一筆仍是 2026-08-18」，並提醒 Meta 會改文件卻不記進 changelog。遇到新問題時，除了 changelog 也要看相關頁面：文件網址加上 `.md` 可以取得 Markdown，`llms.txt` 列出所有頁面。description 和開頭的 Embed 用途加上個人檔案。
- `threads-api/SKILL.md` 的 `metadata.version` 調高為 1.6。
- README 四語版的簡介、「嵌入貼文」「文件」「已知限制」，以及介紹網站和 `docs/llms.txt` 的文件同步日期與嵌入說明一併更新。
- 這一版的修改還沒有重跑評測。

## [1.5] - 2026-10-24

### Added

- `evals/evals.json` 新增第 11、12 題，各 8 個檢查項目。第 11 題是 Chrome 擴充功能（Manifest V3）在自己的頁面用 iframe 直接嵌 `/embed/` 的預覽，涵蓋高度回報、深色模式、網址去重和被刪的貼文；第 12 題是 React 18 元件裡的嵌入卡片，涵蓋殘留的備援連結、`min-height` 造成的空白、重試與 removeChild 錯誤、主題切換，以及怎麼判斷載入成敗。
- 第 8 輪評測：用改寫第 11 節後的技能跑第 6、11、12 題，兩種設定都不能上網。有技能 24 項全部通過，沒技能通過 10 項（各題平均 42%）；第 6 題和第 7 輪一樣是 8/8 對 3/8，沒有退步。
  - 沒技能的版本有幾個講得很肯定、但其實錯誤的說法：高度是 JSON 字串格式的 `MEASURE` 訊息、Threads 沒有主題參數、`instgrm.Embeds.process()` 只有 Instagram 才有、重新插入 embed.js 就會重新掃描、oEmbed 要 app token、收到任何不認得的 4xx 都當成貼文已刪除。
  - 這一輪的技能還寫著嵌入頁「只回報一次」高度，三題有技能的回覆都照著寫，第 6、11 題還因此要使用者把卡片寬度寫死（程式本身仍會套用之後的回報）。作答後重測發現有圖片的貼文會回報 2–4 次，1.5 已改正（見「變更」）。
  - 第 6 題沒技能的作答在測試時，誤用瀏覽器面板載入了真的 embed.js 和兩個嵌入頁，違反不能上網的規則；分數仍是 3/8。
- `evals/evals.json` 依第 8 輪評分者的建議，第 6、11、12 題各新增第 9 個檢查項目，檢查項目從 98 項增為 101 項：
  - 第 6 題：要處理舊的 threads.net 連結，改寫成 threads.com，或在 CSP 的 `frame-src` 同時允許兩個網域。
  - 第 11 題：之後收到大於 0 的高度回報要繼續套用，也不能告訴使用者嵌入頁只回報一次。
  - 第 12 題：要指出被刪或無法嵌入的貼文也會顯示「無法顯示串文」卡片並回報高度，前端會把它當成載入成功，所以要用 oEmbed（`code 24`）清掉這些貼文。
- 第 9 輪評測：用 1.5 版的 SKILL.md 重跑第 6、11、12 題，兩種設定都不能上網，這一輪也不准用瀏覽器工具開網頁。有技能 27 項全部通過，沒技能通過 11 項（各題平均 41%）。
  - 「只回報一次」的修正生效：第 11 題有技能的版本會套用每一則大於 0 的回報，評分者把 534、574、"600" 依序送進它的處理函式，三次都套用，新增的第 9 項通過；三題有技能的回覆都沒再說只回報一次。沒技能的版本又把高度當成 JSON 字串格式的 `MEASURE`，送進 498、534、574 一則都沒套用。
  - 新增的檢查項目：第 6 題（threads.net 連結）兩種設定都通過，這一輪分不出差別；第 11、12 題的第 9 項只有有技能的版本通過。
  - 沒技能的版本又出現第 8 輪那幾個錯誤說法：沒有主題參數（第 11、12 題）、沒有重新掃描的 API（第 6、12 題）、高度是 JSON 字串格式的 `MEASURE`（第 11 題）。要找出被刪的貼文時，它改用 API 列出使用者自己的貼文來比對（第 6 題，需要 App、token 和能寫入 secrets 的 GitHub token），或去抓 threads.com 的網頁（第 11 題），都沒有用不需要 token 的 oEmbed。
  - 這一輪的技能快照早於三處修改：第 11.3 節備援卡片列出的原因、第 11.1 節 oEmbed 的 CORS 說明，以及版本號。備援卡片的原因在第 10 輪第 12 題驗證過（見下），CORS 說明還沒評測。
  - 兩輪的結果記在四語版 benchmark 摘要和 `evals/benchmark.json`。
- `evals/evals.json` 新增第 13 題，8 個檢查項目，檢查項目從 101 項增為 109 項。題目是部落格側欄嵌了 12 則貼文，其中 3 則只開放登入者觀看，沒登入的讀者只看到 Meta 的錯誤頁；作者每週的 oEmbed 檢查，和「iframe 出現、網址在 threads.com、高度大於 120px」的成功判斷都沒抓到。檢查項目涵蓋：認出只限登入者觀看、oEmbed 照樣回 200、舊的判斷為什麼會過、改用數字高度回報、佔位高度、備援卡片要說明登入與第三方 Cookie 並繼續嘗試載入、事先找出這類貼文的方法，以及不承諾讓沒登入的人看見、也不把貼文移除。
- 第 10 輪評測：驗證 2026-10-24 補上的內容（只限登入者觀看的貼文、只認數字回報、備援卡片的原因），跑新增的第 13 題，並重跑第 12 題確認沒有退步，條件和第 9 輪相同。有技能 17 項全部通過，沒技能通過 9 項（各題平均 54%）。
  - 第 13 題有技能 8/8：給只限登入者觀看的貼文的備援卡片同時寫出需要登入 Threads 和允許第三方 Cookie，判斷成功只認數字回報，並用 threads.com 頁面內不帶 Cookie 的同源請求事先找出這類貼文。
  - 第 13 題沒技能 6/8：它自己推論出要登入和第三方 Cookie 的原因，所以這題的差距比其他嵌入題小。失分在監聽器只收 `MEASURE` 格式的物件，評分者送進 498 沒有套用，12 則都會掉到備援卡片；以及只限登入者觀看的貼文改成不嵌入、直接顯示卡片，卡片也只提到登入。它也說 oEmbed 要 token。
  - 第 12 題有技能 9/9，備援卡片不再把「貼文被刪」列為原因，改列限流、阻擋器、網路問題和只限登入者觀看的貼文；沒技能 3/9，錯誤說法和第 8、9 輪相同。
  - 結果記在四語版 benchmark 摘要和 `evals/benchmark.json`。

### Changed

- SKILL.md 第 11 節依兩個實際專案的經驗和 2026-10-23 的實測改寫。兩個專案是精選貼文牆 [Threadfolio](https://github.com/Scorpio-meow/Threadfolio)（原名 Threads-Featured-Posts），以及儲存嵌入碼的 Chrome 擴充功能 [Threadkeep](https://github.com/Scorpio-meow/Threadkeep)（原名 Threads-embedded-code）；實測是在本機測試頁載入真的嵌入、讀當天線上的 embed.js 原始碼，並呼叫 oEmbed。
  - 第 11.1 節：比對和去重改用短碼；記下 oEmbed 回傳的 permalink 是 `/t/<短碼>?utm_source=th_embed…`；從分享選單「取得內嵌程式碼」複製的嵌入碼和 oEmbed 的輸出是同一份標記，比照同樣的使用限制 *(practice)*；oEmbed 的回應（包括錯誤）都帶 `Access-Control-Allow-Origin: *`，網頁或擴充功能頁面可以直接呼叫，也讀得到錯誤內容。
  - 第 11.2 節：
    - blockquote 要有唯一的 `id`（`ig-tp-<短碼>`）。embed.js 靠它移除備援連結，沒有 id 時連結會留在貼文下方；原本寫只要 class 和 permalink 就夠。
    - embed.js 會把 blockquote 的 class 換成 `text-post-media-registered`，同一個 blockquote 只處理一次；DOM 就緒 5 秒後還會再掃描一次。
    - 高度以純數字回報，內容變高時會再報（有圖片的貼文 2–4 次），從外部改 iframe 大小不會再報。
    - 回報 0 時 embed.js 會留下 0 px 的 iframe，有 id 時連備援連結一起移除，貼文就無聲消失。原因還不清楚，起始高度 0 和同一則貼文放兩次都重現不出來。
    - 被刪除或不存在的貼文會顯示「無法顯示串文」卡片並回報約 190 px，blockquote 被換掉不代表貼文存在。2026-10-24 用 Threadfolio 移除的 8 則貼文再確認：oEmbed 都回 `code 24`，`/embed` 都回 200 並顯示這張卡片。
    - 只開放登入者觀看的貼文（例如被列為敏感內容）：沒登入 Threads 或瀏覽器封鎖第三方 Cookie 的訪客會拿到 HTTP 500 錯誤頁（Meta 的「Sorry, something went wrong」，網址仍在 threads.com），也不會回報高度；已登入且允許第三方 Cookie 的訪客看得到。oEmbed 對這類貼文照樣回嵌入 HTML，所以第 11.1 節補上說明，第 11.3 節新增用 `/embed` 分辨的方法，備援卡片的原因也加上這一項，第 12 節多一列。這是 Threadkeep 2026-10-23 發現、2026-10-24 用 Threadfolio 標記的 3 則貼文實測確認的，第 10 輪用新增的第 13 題評測過（見「新增」）。第 11.3 節也要求備援卡片同時寫出需要登入 Threads 和允許第三方 Cookie（已登入的 Safari 訪客一樣看不到）。
    - embed.js 會調整頁面上任何送出回報的 iframe，包括自己建的；主題在建立 iframe 時就固定。
    - 直接嵌 `/embed/` 時要自己加 `?theme=`；只收物件格式訊息的監聽器會以為沒有回報。
    - iframe 上的 CSS `min-height` 會蓋過 embed.js 設的高度；官方嵌入碼的備援卡片寫死白底。
  - 第 11.3 節：
    - 成功的判準改成約 12 秒內第一次回報大於 0，不再看 blockquote 有沒有被移除；iframe 的 `load` 事件不能當訊號。只認數字的回報，因為注入 Threads 框架的擴充功能也會從同一個網域送出自己的訊息；這點是 2026-10-24 依 Threadfolio 的修正補上的，第 10 輪第 12、13 題有技能的版本都只認數字回報。
    - 重試要移除 iframe，再把 class 加回 blockquote；原本寫的是失敗時要拿掉 class。
    - 改寫 `console.error`、監聽 `window` 的 error 事件和 service worker，也都看不到嵌入的載入；背景分頁不會執行 `requestAnimationFrame`。
    - 原本引用貼文牆的退避數字和那個專案的程式不符，改成一般性的建議。
    - 備援卡片列出的原因拿掉「貼文被刪」，改列限流、內容或追蹤阻擋器、CSP 或網路問題，因為被刪的貼文會顯示「無法顯示串文」並算成載入成功。這是第 9 輪第 12 題評分時發現的，修改後還沒評測。
  - 第 12 節疑難排解：「停在純連結」那列拿掉「貼文無法嵌入」，新增「顯示無法顯示串文」「貼文下方留著連結」「留下空白或貼文消失」三列。
- SKILL.md 依 2026-10-23 重新同步的官方文件更新。changelog 最新一筆仍是 2026-08-18，沒有新增或移除端點、參數、欄位或限額：
  - 開頭的文件說明改成「2026-10-23 同步；changelog 最新一筆是 2026-08-18」。
  - 第 8.2 節：審核通過前只能替 App 的 Threads Testers 發文。新文件不再提「自己的帳號」，所以提醒把自己的帳號也加成測試人員。
  - 第 8.4 節：App token 的回應寫成 `{"access_token": "TH|<APP_ID>|<APP_SECRET>", "token_type": "bearer"}`，並註明它含 app secret，不能出現在 log、用戶端程式或 App 安裝檔裡。
  - 第 8.1、4.1、4.2 節：轉發和 IG 限時動態跨分享也需要 `threads_content_publish`；跨分享出去的限時動態會套用使用者在 IG 的隱私和觀眾設定。
  - 第 4.2 節：`text_entities` 的 offset 說明寫「正整數」，範例卻從 0 開始，提醒以 0 起算。
  - 第 8.3 節：文件範例都改用 `graph.threads.com`。
  - 第 13 節：Ghost Posts 範例的引號已修好，從清單移除；新增 Share to Instagram Stories 範例的三個錯誤（`media_type=text` 寫成小寫、參數之間用了 `|`、少一個換行的 `\`）。其餘各項在新文件裡仍然沒修。
- `threads-api/SKILL.md` 的 `metadata.version` 調高為 1.5。
- README 四語版的「嵌入貼文」「裝了有什麼差別」「測試結果」「已知限制」、介紹網站（評測數字、文件同步日期、App Review 前的權限說明和 FAQ；評測表的題目欄加上最小寬度，避免欄位變多後被擠成一行一兩個字）和 `docs/llms.txt` 一併更新。
- 安全政策 `SECURITY*.md` 改用統一格式：新增 Email 回報管道，寫明 14 天內首次回覆、最晚在回報後 90 天公開，適用時申請 CVE；翻譯檔改名為 `SECURITY_en.md`、`SECURITY_ja.md`、`SECURITY_ko.md`，檔內連結改用完整網址。
- README、變更記錄、benchmark 摘要與 `.github/` 社群檔案的翻譯檔也改用 `_xx` 命名，例如 `README_en.md`、`CHANGELOG_ja.md`、`evals/BENCHMARK_ko.md`、`.github/i18n/CODE_OF_CONDUCT_en.md`；介紹網站與站內連結一併更新。

## [1.4] - 2026-10-19

### Added

- 第 6 輪評測：用 1.3 版的技能重跑第 2、4、7、8 題，驗證 1.2 和 1.3 兩項還沒評測過的變更；這一輪兩種設定都不能上網。有技能 31 項全部通過，沒技能通過 26 項（各題平均 84%），有技能的分數沒有任何一題比前幾輪低。結果記在四語版 benchmark 摘要和 `evals/benchmark.json`，README 四語版的「測試結果」、介紹網站的評測數字和 `docs/llms.txt` 一併更新。
  - 第 10 節 webhook 去重的規則（1.2）：第 7 題有技能的版本改以 `(field, media_id)` 為唯一鍵。
  - 第 8 節 `debug_token` 可以用 App token（1.3）：第 2、8 題有技能的版本改用 App token 呼叫，90 天權限授權的檢查不再只限測試人員帳號；第 4 題有技能的回覆仍說 token 擁有者必須是測試人員，沒有檢查項目涵蓋這一點。
- `evals/evals.json` 第 4 題新增第 7 個檢查項目：建議用 `debug_token` 檢查 token 的 `scopes`，並說明 `access_token` 可以用 App token（不需要測試人員），且必須和 `input_token` 來自同一個 App。前幾輪的第 4 題都是用原本的 6 個檢查項目判定。
- 第 7 輪評測：用 1.4 版的技能重跑全部 10 題，確認把參考用戶端搬到 `scripts/threads_client.py` 之後沒有退步；技能以整個 `threads-api` 資料夾安裝，兩種設定都不能上網。有技能 77 項全部通過，沒技能通過 59 項（各題平均 77%），有技能的分數沒有任何一題比前幾輪低。結果記在四語版 benchmark 摘要和 `evals/benchmark.json`，README 四語版的「測試結果」、介紹網站的評測數字和 `docs/llms.txt` 一併更新。
  - 參考用戶端：10 題有技能的版本都在寫程式前先讀了 `scripts/threads_client.py`，開發模式的第 1、9 題照第 2 節移植了它的邏輯。代操作的第 3 題照第 3 節在工作資料夾用完整路徑執行用戶端，交給使用者的指令也用完整路徑；第 10 題則把用戶端複製到工作資料夾，由自己寫的串文腳本匯入，交出沒改過的複本。沒有任何一題把用戶端的程式碼另存成暫存檔。
  - 第 8.2 節的 App token 說明：第 4 題有技能的版本改用 App token 呼叫 `debug_token`，新增的第 7 個檢查項目通過；沒技能的版本沒有提到。
  - 這一輪的技能快照早於第 14 節新增「從標準輸入執行用戶端」的說明，這段說明還沒評測。翻頁沿用第 6 輪起的判定標準，這一輪也套用到第 5、9 題。
- `evals/evals.json` 依第 7 輪評分者的建議修改 8 題的檢查項目，收緊或補上兩種設定都通過、分不出差別的地方，檢查項目從 77 項增為 82 項。前幾輪都是用修改前的檢查項目判定；改完還沒重跑評測，第 7 輪的分數不能直接和新的檢查項目對照。
  - 第 1 題新增第 9 項：呼叫 API 前先在本機驗證內文長度（emoji 依 UTF-8 位元組計數）、最多 5 個連結、輪播 2–20 項。沒有加發文配額的檢查，因為 SKILL.md 只要求批次或排程發文前查 `threads_publishing_limit`，這題只發一則。
  - 第 2 題新增第 10 項：用 `debug_token` 讀 `data_access_expires_at`，在 90 天權限授權到期前提醒，並說明私人帳號每 90 天要重新授權。
  - 第 3 題：第 4 項明確接受在使用者說 token 已設定時，交出可在使用者 shell 執行的指令；第 6 項改成每一條交出去的發文路徑都要先確認帳號；第 7 項改成必須點出現在（例如週一）發出的 24 小時貼文會在週末前消失，或 `example.com` 是占位網址。
  - 第 7 題：第 1 項註明缺少 `hub.*` 參數時框架回的 422 也算「否則 403」；新增第 9 項：payload 沒有 `root_post`／`replied_to` 時，用 `GET /{media-id}` 查出事件屬於哪則貼文。
  - 第 8 題新增第 9 項：換 code 失敗時，能解析文件列出的扁平錯誤格式 `{error_type, code, error_message}` 並記錄訊息。
  - 第 2 題第 8 項、第 5 題第 5 項、第 9 題第 6 項：寫明要用 `paging.cursors.after` 自己組下一頁，只靠 `paging.next` 翻頁的迴圈不通過（第 6、7 輪已照這個標準判定，但只寫在評分說明裡）。
  - 第 10 題：第 7 項改成要讓使用者看到會發到哪個帳號，並在開始等待或排程前停下來等使用者確認；新增第 8 項：發文前用 `GET /me/threads_publishing_limit` 檢查發文配額，配額用完就不發。API 沒有排程功能，SKILL.md 要求排程發文前由程式自己檢查配額。

### Changed

- SKILL.md 第 14 節的 Python 參考用戶端（256 行）原樣搬到 `threads-api/scripts/threads_client.py`，SKILL.md 因此少了 245 行（1.3 版是 579 行），回到 [Agent Skills 規範](https://agentskills.io/specification)建議的 500 行以內。第 14 節保留用途、指令用法和 spec 範例，改為指向這個檔案，並補上輸出格式。開頭的目錄、前置資料的 `compatibility`、第 2 節第 3 步（開發模式先讀這個檔案，再移植它的邏輯）、第 3 節第 5 步（代操作在工作資料夾用完整路徑執行它，不再存成暫存檔）和第 7 步（連不到 API 時，連同用戶端的路徑或檔案一起交給使用者）一併改寫。搬移後模型要另外讀取這個檔案，載入技能內容的方式跟著改變；結構調整後的評測已在第 7 輪重跑（見「新增」）。
- SKILL.md 第 8.2 節（Before App Review）新增一條：要確認使用者授權了哪些權限，用 App token（`TH|<APP_ID>|<APP_SECRET>`）當 `access_token` 呼叫 `debug_token`，同一個 App 的使用者不論是不是測試人員都能查；`scopes` 只代表使用者的授權，不代表通過 App Review。第 12 節「權限錯誤或結果意外為空」那列補上同樣的確認方法，「keyword search 只找到自己的貼文」那列加上指向第 8.2 節的參照。這是第 6 輪第 4 題有技能的回覆漏掉的地方；第 7 輪第 4 題有技能的版本已改用 App token，新增的第 7 個檢查項目通過。
- `threads-api/SKILL.md` 的 `metadata.version` 調高為 1.4。
- README 四語版的「文件」「參考用戶端」、參與貢獻指南、資安政策、PR 範本、`docs/llms.txt`，以及介紹網站的參考用戶端標籤和 `check()` 原始碼連結，改為指向 `threads-api/scripts/threads_client.py`。
- 安裝說明：README 四語版的 Kiro 補上匯入後要確認 `scripts/threads_client.py` 有沒有跟著進來（Kiro 的文件沒寫）；Agensi 補上技能不會存到使用者的電腦、授權也不允許存檔，代操作要執行的用戶端得由 AI 助理另外向 Agensi 取得。其他方式（`bunx skills`、`gh skill`、Codex、Copilot CLI、Gemini CLI、手動複製、Claude 應用程式和 ChatGPT 的 ZIP）依原始碼或官方文件，都會用到整個 `threads-api` 資料夾。
- SKILL.md 第 14 節新增技能檔案不在磁碟上時的做法（有些平台只在要求時提供檔案、不允許存檔）：向載入技能的地方取得 `scripts/threads_client.py`，用 `python3 - <參數>` 從標準輸入交給 Python 執行，不另外存檔；第 3 節第 5 步加上指向第 14 節的參照。README 四語版的 Agensi 一節改成同樣的說法。修改後還沒重跑評測。
- 安裝說明（README 四語版）：Codex 的 `$skill-installer` 補上它會裝到 `~/.codex/skills/`（有設定 `CODEX_HOME` 時是 `$CODEX_HOME/skills/`），不是表格裡的 `~/.agents/skills/`；Codex 兩處都會讀，但原始碼把前者標為已淘汰、為了相容才保留的位置，所以提醒不要兩處各放一份。Copilot CLI 補上加入資料夾只會登記位置、不會複製。「更新與移除」表新增 Codex（目的地已存在時安裝器會中止，要先刪掉舊資料夾）、Copilot CLI、Kiro（文件沒寫，用刪除再匯入）、Agensi 四列。依據是 openai/codex 原始碼（2026-10-19 `main` 的 `host_roots.rs` 和 skill-installer 的 `install-skill-from-github.py`），以及 Codex、GitHub Copilot CLI、Kiro 的官方文件。

## [1.3] - 2026-10-19

### Changed

- SKILL.md 第 8 節的 `debug_token` 說明同步 Meta changelog 2026-08-18 的條目：`access_token` 除了 Threads 測試人員的 token，也可以用 App token（`TH|<APP_ID>|<APP_SECRET>`），不論哪一種都必須和 `input_token` 來自同一個 App；也補上 token 來自其他 App 時的錯誤訊息。第 12 節 `code 190` 那列加上指向第 8 節的參照，文件快照日期改為 2026-08-18（SKILL.md、README 四語版、`docs/llms.txt`、介紹網站）。`evals/benchmark.json` 裡，第 1–3 輪第 2 題有技能的版本都提到帳號不是測試人員時，會略過用 `debug_token` 檢查 90 天權限授權的步驟；加入後還沒重跑評測。
- `threads-api/SKILL.md` 的 `metadata.version` 調高為 1.3。
- 安裝說明：
  - README 四語版的工具表格加上 `bunx skills` 的 `-a` 參數，新增 Google Antigravity、Cline、Kiro、JetBrains Junie、Roo Code；Windsurf 改為 Devin Desktop 並更新路徑。
  - README 新增「其他安裝方式」（GitHub CLI 的 `gh skill`、Codex、Copilot CLI、Gemini CLI、Kiro）、「ChatGPT」和「更新與移除」三節。
  - Claude 應用程式的步驟改為 Pro、Max 方案，補上各系統壓縮 ZIP 的方法，以及從 Settings > Capabilities 上傳的位置。
  - 介紹網站的工具列表、「要怎麼手動安裝？」「在 Claude 應用程式怎麼用？」、`docs/llms.txt` 和「使用問題」issue 表單一併更新。

## [1.2] - 2026-10-18

### Added

- 第 7–10 題（FastAPI 接收留言與提及的 webhook、Express 的 OAuth 登入與長期 token 續期、審查一段出錯的 Python 發文程式、隔天早上 8 點代發含 emoji 的串文）與第 5 輪評測結果，記在四語版 benchmark 摘要和 `evals/benchmark.json`。

### Changed

- SKILL.md 第 10 節新增一條 *(practice)*：同一個 webhook 事件可能送達不只一次，處理要做到冪等，以 `values.field` 加上 media ID 為鍵，不要用原始 body 的雜湊。加入後還沒重跑評測。
- `threads-api/SKILL.md` 的 `metadata.version` 調高為 1.2。

### Fixed

- GitHub 首頁的 Contributing 等分頁會從 repo 根目錄解析社群檔案裡的相對連結，點了會 404；改用以 `/` 開頭、從 repo 根目錄算起的路徑。
- GitHub 首頁的 Code of conduct 分頁顯示的是英文版：行為準則的英、日、韓文版移到 `.github/i18n/`，分頁改為顯示繁中版。

## [1.1] - 2026-10-18

### Added

- `threads-api/SKILL.md` 的前置資料加上 `license`、`compatibility`（代操作需要 Python 3.8 以上、能連到 graph.threads.net，並從環境變數或 `.env` 讀取 token）和 `metadata.version`。
- README 四語版新增「Agensi」安裝方式，`docs/llms.txt` 加上 Agensi 頁面的連結。
- 變更記錄 `CHANGELOG*.md`，有繁中、英文、日文、韓文版。
- `docs/llms.txt`：給 AI 助理和爬蟲讀的專案索引，指向 SKILL.md、README 和評測資料。
- README 四語版加入介紹網站的連結。
- GitHub 社群檔案，各有繁中、英文、日文、韓文版，放在 `.github/`：
  - 參與貢獻指南 `CONTRIBUTING*.md`：repo 結構、修改技能與網站的規則、重跑評測、翻譯與 PR 流程。
  - 行為準則 `CODE_OF_CONDUCT*.md`：採用 Contributor Covenant 3.0，補充適用範圍，以及透過 email 或 GitHub 通報的方式。
  - 資安政策 `SECURITY*.md`：通報範圍，以及透過 GitHub 私密漏洞通報回報的流程。
  - 無障礙聲明 `ACCESSIBILITY*.md`：介紹網站支援的環境、已知限制與回報方式。
  - issue 表單：「規則有誤、過時或缺漏」、「使用問題」、「網站問題」三種，四種語言各一份；問題與資安通報導向 Discussions 和私密漏洞通報。
  - PR 範本：預設為繁中，英、日、韓文版放在 `PULL_REQUEST_TEMPLATE/`。
- 介紹網站的「外觀」按鈕：可以在跟隨系統、淺色、深色之間切換，選擇會被記住，並在頁面繪製前套用。

### Changed

- `threads-api/SKILL.md` 開頭列出的用途從兩種改成三種，補上「Embed」（嵌入貼文和 Web Intents）；條列不再附章節編號，在 Agensi 等商店頁面上也讀得懂。
- 貢獻指南四語版加上規則：改了技能內容就調高 SKILL.md 的 `metadata.version`，Agensi 也用同一個版本號。
- README 四語版的「參與貢獻」改成摘要，細節移到 `.github/CONTRIBUTING*.md`。
- 介紹網站改用系統字型，不再從 Fontshare 和 Google Fonts 載入 Switzer 和 Noto Sans，訪客的 IP 位址不會再傳給第三方。原本 500 的字重改為 600，因為 Segoe UI、微軟正黑體等系統字型沒有 500，會顯示成一般粗細。
- 語言和外觀選單共用 `TAS.menu()`（`docs/assets/js/core.js`）。

### Fixed

- README 四語版與介紹網站的常見問題，授權從「尚未指定」改為 MIT。
- benchmark 摘要日文版把第 3 題的失分輪次寫成「全部輪次」，改為「三輪都有」，和其他語言一致。
- 網站與 README 的英、日、韓文版有幾處和繁中原文不一致：主題標籤（topic tag）被譯成 hashtag，「觀察到的」（observed）被譯成「確認」，英文版也漏了「最多」「平均」「讓你決定」「照文件的說法」「建議」「自動」等字詞，都已改成和原文一致。
- 介紹網站的無障礙問題：
  - 「一個技能，三種工作」沒有聚焦的說明不再變淡，改用次要文字色（對比至少 4.5:1），旁邊的範例不再對螢幕閱讀器隱藏，用鍵盤聚焦時會切換到對應的範例。
  - 首屏評分面板的每個檢查項目加上「通過／未通過」的文字；「送出前先檢查」的錯誤和提醒加上文字標籤與不同形狀，狀態列同時報出兩者的數量。
  - 開關、輸入框、下拉選單和切換按鈕的邊界對比提高到 3:1 以上（新增色彩 token `--control-line`），內文連結的底線加深；修正讓部分欄位沿用瀏覽器預設樣式的選擇器錯誤；深色模式的「過期」標籤對比提高。
  - 支援強制色彩（Windows 高對比）；開啟減少動態效果時，展開、滑動、按壓等小動畫也一併停用。
  - 腳本載入失敗時內容不再停在隱藏狀態；列印時還沒捲到的區塊不會空白，「技能裡寫了什麼」的 8 個分頁會全部展開。
  - 需要捲動的程式碼和表格可以用鍵盤聚焦；操作過安裝指令產生器後，切換選項會播報新的指令；「已複製」訊息淡出後會移除；切換語言時不再重複播報檢查結果。
  - 標題和語言按鈕的文字不再被讀成連在一起；矮視窗裡分頁列不再固定在頂端；日文版在 320 px 寬時標題不再超出畫面。
  - 停用 JavaScript 時隱藏無法運作的控制項，改為顯示替代說明，並顯示「沒裝技能」的回覆。
  - 時間軸長條上放不下的標籤改為隱藏，不再被截斷。
  - 窄螢幕上頁首的連結放不下時移到第二行，不再疊在網站名稱上。

## [1.0] - 2026-10-18

### Added

- 技能以 1.0 版免費上架到 [Agensi](https://agensi.io/skills/threads-api)，內容和 2026-10-14 的 `threads-api/SKILL.md` 相同。

## 2026-10-16

### Added

- 介紹與展示網站 `docs/`，從 main 的 `/docs` 發佈到 GitHub Pages：
  - 首屏節錄第 3 輪評測第 3 題的真實回覆，可切換有技能／沒技能，並列出評分者的 7 個檢查項目。
  - 「送出前先檢查」：第 14 節 `check()` 的 JS 移植版，和 Python 版用 8 組 spec 比對過，錯誤、警告、字數、連結數都一致。
  - 三種用法、六個易錯點、四輪評測數字與逐題表、各節重點數字、安裝指令產生器與常見問題；深淺色與手機版排版。
- 網站語言切換：繁中、英文、日文、韓文。
- 網站 LOGO、favicon 與分享預覽圖。
- MIT 授權（`LICENSE`）。

### Changed

- 網站的樣式與腳本從 `docs/index.html` 拆到 `docs/assets/css/`、`docs/assets/js/`，圖檔移到 `docs/assets/img/`。

## 2026-10-14

### Added

- `threads-api` 技能（`threads-api/SKILL.md`），整理自 Meta 官方文件，涵蓋到 2026-08-12 的 changelog。
- 評測題組 `evals/evals.json`、benchmark 摘要 `evals/BENCHMARK.md` 與評分資料 `evals/benchmark.json`。
- 第 6 題（60 則貼文牆與每週檢查被刪貼文）與第 4 輪評測結果。
- README 與 benchmark 摘要的英文、日文、韓文版。

### Changed

- SKILL.md 第 11 節從「oEmbed and Web Intents」擴充為嵌入貼文：oEmbed 不需要 token 與錯誤碼、embed.js 的載入行為、大量嵌入時的節流與失敗處理。
- SKILL.md 的 description 縮短為 196 字元。
- README 重寫：各工具的安裝方式、一行安裝的 `skills add` 指令、設定與權限對照表、參與貢獻說明。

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
