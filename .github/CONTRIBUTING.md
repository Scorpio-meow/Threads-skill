# 貢獻指南

**繁體中文** | [English](/.github/CONTRIBUTING_en.md) | [日本語](/.github/CONTRIBUTING_ja.md) | [한국어](/.github/CONTRIBUTING_ko.md)

謝謝你願意幫忙！這個專案有三部分：給 AI 助理用的技能（`threads-api/SKILL.md`）、評測資料和介紹網站。參與前請先讀[行為準則](/.github/CODE_OF_CONDUCT.md)。

## 可以幫忙的地方

| 想做的事 | 怎麼做 |
|---|---|
| 技能寫的和 Meta 官方文件或 API 的實際行為不一致，或漏了規則 | 開 issue，選「規則有誤、過時或缺漏」 |
| 安裝失敗、技能沒有啟用，或裝了技能 AI 助理還是出錯 | 開 issue，選「使用問題」；這類回報常常能變成新的評測題 |
| 介紹網站的錯字、翻譯、版面或無障礙問題 | 開 issue，選「網站問題」 |
| 用法問題、新功能的想法 | [Discussions](https://github.com/Scorpio-meow/Threads-skill/discussions) |
| 資安漏洞 | 不要公開，照[安全政策](/.github/SECURITY.md)私下回報 |

issue 和 PR 用繁中、英文、日文、韓文都可以。不論在哪裡發言，都不要貼出 token、App secret 或任何私人資料，包括你自己的。

## 專案結構

| 路徑 | 內容 |
|---|---|
| [`threads-api/SKILL.md`](/threads-api/SKILL.md) | 技能本體，英文，共 14 節 |
| [`threads-api/scripts/threads_client.py`](/threads-api/scripts/threads_client.py) | 參考用戶端，用法寫在 SKILL.md 第 14 節 |
| [`evals/`](/evals/) | 評測：第 1–13 題在 `evals.json`，第 14 題起每題一個資料夾（`prompt.md`、`case.yaml`、`graders/`）；`BENCHMARK*.md` 是摘要（四語），`benchmark.json` 是逐條判定 |
| [`docs/`](/docs/) | 介紹網站，GitHub Pages 從 `main` 的 `/docs` 發佈 |
| `README*.md` | 專案說明（四語） |
| `INSTALL*.md` | 安裝指南（四語） |
| [`CHANGELOG.md`](/CHANGELOG.md) | 變更記錄（只有繁中） |
| [`.github/`](/.github/) | 社群檔案（貢獻指南、行為準則、安全政策、無障礙聲明、取得協助，各有四語）、issue 表單與 PR 範本。行為準則的英、日、韓文版放在 `i18n/`，因為 `.github/` 裡有多份行為準則時，GitHub 不一定顯示繁中版 |

## 修改技能

- 直接修改 `threads-api/SKILL.md`，內容用英文寫。
- 出自官方文件的內容照原意寫。文件沒寫、屬於工程經驗的建議標成 *(practice)*；文件沒寫、實際測試得到的行為標成 *(observed)*，並寫上觀察的年月。
- 官方文件互相矛盾或沒說清楚時，照實寫出來，不要自行假設。
- 參考用戶端 `threads-api/scripts/threads_client.py` 只用 Python 標準函式庫，要能在 Python 3.8 以上執行。改了它的指令或 spec 格式，第 14 節的用法也要一起改。
- 網站的「送出前先檢查」是 `threads_client.py` 裡 `check()` 的 JS 移植版（[`docs/assets/js/client.js`](/docs/assets/js/client.js)）。改了 `check()` 要一起改 JS 版，並確認兩邊對同一組 spec 給出一樣的錯誤、警告、字數和連結數。
- 改了技能內容（包括 `scripts/`）就調高 SKILL.md 前置資料的 `metadata.version`（例如 1.1 → 1.2），變更記錄和 Agensi 都用同一個版本號。

## 重跑評測

- 改了技能內容後，用 Anthropic 的 skill-creator 技能重跑「有技能 vs 沒技能」的比較（`evals/evals.json` 和 `evals/` 底下的題目資料夾），確認沒有退步，再更新 `evals/BENCHMARK*.md` 和 `evals/benchmark.json`。
- 發現新的易錯點時，用 skill-creator 的格式在 `evals/<題名>/` 加一題，每個檢查項目一個檔案，都要能逐條判定通過與否。
- 測試結果有變時，README 的「測試結果」、README 開頭的評測輪數徽章和網站上的評測數字也要更新。

## 修改網站

- 純靜態網站，沒有建置步驟。用瀏覽器開 `docs/index.html` 就能預覽，或在 repo 根目錄執行 `bunx serve docs`。
- 繁中文字直接寫在 `docs/index.html`；英、日、韓文在 `docs/assets/js/lang/{en,ja,ko}.js`，用 `data-i18n` 的 key 對應。腳本產生的繁中訊息在 `docs/assets/js/lang/zh.js`。
- 網站也列了測試結果、文件同步日期和各節的重點數字，改了要一起更新。重新同步官方文件時，README 開頭的「docs synced」徽章也要改日期。
- 修改網站時，不要讓 [ACCESSIBILITY.md](/.github/ACCESSIBILITY.md) 列出的支援項目退步。

## 文件與翻譯

- README、安裝指南、benchmark 摘要、這份貢獻指南、行為準則、安全政策、無障礙聲明、取得協助、issue 表單和 PR 範本都有繁中、英文、日文、韓文四個版本，修改時請一併更新。不會寫某個語言的話在 PR 裡說明，維護者會協助翻譯。
- 把變動記在 [CHANGELOG.md](/CHANGELOG.md) 的 `[Unreleased]` 區塊，內文只寫繁中。
- 新增或搬移文件時，一併更新 [`docs/llms.txt`](/docs/llms.txt) 的連結。

## 提交 PR

1. Fork 這個 repo，從 `main` 開一個新分支。
2. 一個 PR 只處理一件事。改技能內容時，在 PR 附上官方文件或 changelog 的連結；實測結果附上請求與回應，並移除 token。
3. commit 訊息沿用 [Conventional Commits](https://www.conventionalcommits.org/zh-hant/v1.0.0/) 格式，例如 `docs: 更新安裝說明`、`feat(site): 新增日文切換`。
4. 照 PR 範本的檢查清單逐項確認後送出。

## 授權

你貢獻的內容會以本專案的 [MIT 授權](/LICENSE)釋出。
