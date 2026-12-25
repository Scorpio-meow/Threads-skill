# 貢獻指南

**繁體中文** | [English](/.github/CONTRIBUTING_en.md) | [日本語](/.github/CONTRIBUTING_ja.md) | [한국어](/.github/CONTRIBUTING_ko.md)

謝謝你願意幫忙！參與前請先讀[行為準則](/.github/CODE_OF_CONDUCT.md)。

## 可以幫忙的地方

| 想做的事 | 怎麼做 |
|---|---|
| 技能寫的和 Meta 官方文件或 API 的實際行為不一致，或漏了規則 | 開 issue，選「規則有誤、過時或缺漏」 |
| 安裝失敗、技能沒有啟用，或裝了技能 AI 助理還是出錯 | 開 issue，選「使用問題」 |
| 介紹網站的錯字、翻譯、版面或無障礙問題 | 開 issue，選「網站問題」 |
| 用法問題、新功能的想法 | [Discussions](https://github.com/Scorpio-meow/Threads-skill/discussions) |
| 資安漏洞 | 照[安全政策](/.github/SECURITY.md)私下回報 |

issue 和 PR 用繁中、英文、日文、韓文都可以。不要貼出 token、App secret 或任何私人資料，包括你自己的。

## 專案結構

| 路徑 | 內容 |
|---|---|
| [`threads-api/SKILL.md`](/threads-api/SKILL.md) | 技能本體，英文，共 14 節 |
| [`threads-api/scripts/threads_client.py`](/threads-api/scripts/threads_client.py) | 參考用戶端，用法在 SKILL.md 第 14 節 |
| [`threads-api/references/embedding.md`](/threads-api/references/embedding.md) | 嵌入貼文的細節（第 11.1–11.3 節），英文 |
| [`evals/`](/evals/) | 評測：第 1–13 題在 `evals.json`，第 14 題起每題一個資料夾（`prompt.md`、`case.yaml`、`graders/`）；`BENCHMARK*.md` 是摘要（四語），`benchmark.json` 是逐條判定 |
| [`docs/`](/docs/) | 介紹網站，由 [`.github/workflows/pages.yml`](/.github/workflows/pages.yml) 部署到 GitHub Pages（不含 `docs/_src`）；`sitemap.xml` 在部署時產生 |
| `README*.md` | 專案說明（四語） |
| `INSTALL*.md` | 安裝指南（四語） |
| [`CHANGELOG.md`](/CHANGELOG.md) | 變更記錄（只有繁中） |
| [`.github/`](/.github/) | 社群檔案、issue 表單與 PR 範本（四語）。行為準則的英、日、韓文版要放在 `i18n/`，GitHub 才會顯示繁中版 |

## 修改技能

- 內容用英文寫。
- 出自官方文件的內容照原意寫；文件沒寫的工程建議標成 *(practice)*，實測得到的行為標成 *(observed)* 並寫上年月。
- 官方文件互相矛盾或沒說清楚時照實寫，不要自行假設。
- 參考用戶端只用 Python 標準函式庫，要能在 Python 3.8 以上執行。改了指令或 spec 格式，第 14 節也要一起改。
- 網站的「送出前先檢查」是 `threads_client.py` 裡 `check()` 的 JS 移植版（[`docs/assets/js/client.js`](/docs/assets/js/client.js)）。改了 `check()` 要一起改 JS 版，在 [`check-parity.test.ts`](/docs/_src/test/check-parity.test.ts) 補上案例，再到 `docs/_src` 執行 `bun run test`，確認兩邊結果一致。
- 改了技能內容（包括 `scripts/`）就調高 SKILL.md 的 `metadata.version`，變更記錄和 Agensi 都用同一個版本號。

## 重跑評測

- 改了技能內容後，用 Anthropic 的 skill-creator 技能重跑「有技能 vs 沒技能」的比較，確認沒有退步，再更新 `evals/BENCHMARK*.md` 和 `evals/benchmark.json`。
- 發現新的易錯點時，用 skill-creator 的格式在 `evals/<題名>/` 加一題，每個檢查項目都要能判定通過與否。
- 結果有變時，README 的「測試結果」和評測輪數徽章也要更新，並重新建置網站。

## 修改網站

- 四個語言的頁面都由 [`docs/_src`](/docs/_src/) 產生，不要直接改 HTML。改完樣板或文字後，在 `docs/_src` 執行 `bun install` 和 `bun run build`，把產生的檔案一起 commit。
- 建置和測試需要環境變數 `PYTHON`，指向 Python 3.8 以上的直譯器。
- 文字在 `docs/_src/site/strings/{zh,en,ja,ko}.json`，版面在 `docs/_src/site/page.ts` 和 `sections.ts`，樣式和腳本在 `docs/assets/css/site.css`、`docs/assets/js/site.js`。四個語言檔的 key 必須一致，否則建置會失敗。
- 版本、同步日期、評測結果和安裝資訊在建置時從 SKILL.md、CHANGELOG.md、`evals/`、README 和 INSTALL 讀出，這些檔案變了就重新建置。「最近更新」是手寫的，版本號要和 CHANGELOG 最新一版相同。
- 重新同步官方文件時，README 的「docs synced」徽章也要改日期。
- 分享用的 OG 圖用 `CHROME_PATH=<Chrome 或 Chromium 執行檔> bun run og` 產生；Logo 和 favicon 用 `bun run logo` 產生。
- 預覽：在 repo 根目錄執行 `bunx serve docs`。
- 不要讓[無障礙聲明](/.github/ACCESSIBILITY.md)列出的支援項目退步。

## 文件與翻譯

- 除了 CHANGELOG，文件都有繁中、英文、日文、韓文四個版本，請一併更新。不會寫的語言在 PR 裡說明，維護者會協助翻譯。
- 把變動記在 [CHANGELOG.md](/CHANGELOG.md) 的 `[Unreleased]` 區塊，只寫繁中。
- 新增或搬移文件時，一併更新 [`docs/llms.txt`](/docs/llms.txt) 的連結。

## 提交 PR

1. Fork 這個 repo，從 `main` 開一個新分支。
2. 一個 PR 只處理一件事。改技能內容時附上官方文件的連結；實測結果附上請求與回應，並移除 token。
3. commit 訊息用 [Conventional Commits](https://www.conventionalcommits.org/zh-hant/v1.0.0/) 格式，例如 `docs: 更新安裝說明`。
4. 照 PR 範本的檢查清單確認後送出。

## 授權

你貢獻的內容會以本專案的 [MIT 授權](/LICENSE)釋出。
