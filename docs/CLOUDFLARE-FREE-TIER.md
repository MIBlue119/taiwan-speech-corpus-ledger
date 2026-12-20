# Cloudflare 免費方案：不產生帳單的設定與防爬蟲計畫

查核日：2026-12-20。每一條價格或限制都附當天讀過的官方文件網址。帳號現況以 `cf` CLI 唯讀查詢取得，本文件沒有改動任何 Cloudflare 設定。

## 1. 網站現在怎麼跑，為什麼不會產生帳單

### 現況（2026-12-20 唯讀查詢）

| 項目 | 現況 |
| --- | --- |
| 部署方式 | `cf deploy ./dist`，assets-only Worker `taiwan-speech-ledger`，沒有 Worker 程式碼 |
| 網址 | https://taiwan-speech-ledger.miblue119.workers.dev（workers.dev 子網域與 preview URL 都開著） |
| 自訂網域 | 沒有。Worker 的 `references.domains` 是空的 |
| Workers 方案 | 免費。帳號訂閱只有 Teams Free 與 R2 Paid（用量計費），沒有 Workers Paid |
| R2 | 帳號另有 6 個 bucket 屬於其他專案，本站不使用 R2 |
| Spend policy | `cf billing spend-policies list` 回傳空陣列 |
| 同帳號其他 Worker | 6 個（byetype、byetype-api-proxy、news-fetcher 等），共用每日請求額度 |

### 不會產生帳單的原因

1. 靜態資產請求免費且不限量。官方原文是 "Requests to static assets are free and unlimited. Requests to the Worker script (for example, in the case of SSR content) are billed according to Workers pricing." 本站沒有 Worker 程式碼，所有請求都是靜態資產請求。https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/
2. 免費方案用量超過上限時，請求失敗，不會計費，也不會自動升級到付費方案。Workers Free 每個帳號每天 100,000 個 Worker 請求，UTC 午夜（台灣時間早上 8 點）歸零，超過後回 Error 1027。https://developers.cloudflare.com/workers/platform/limits/ 與 https://developers.cloudflare.com/workers/platform/pricing/
3. 這 100,000 次是整個帳號共用的額度。https://developers.cloudflare.com/workers/platform/spend-management/ 同帳號其他 6 個 Worker 用完額度時，失敗的是那些 Worker；本站只有靜態資產請求，不受影響。

### 免費方案下的最壞情況

- **本站目前的架構。** 就算有人狂刷，靜態資產請求仍然免費、不扣額度，不會產生費用。實際的風險是被刷時 Cloudflare 照常回應，你看不到也擋不了，因為 workers.dev 不能設 WAF（見第 2 節）。
- **以後若加了 Worker 程式碼或 `run_worker_first`。** 超過每日額度的請求會收到 429 或 1027 錯誤，一樣不會計費。官方原文是 "If you exceed your free tier request limits, these requests will receive a 429 (Too Many Requests) response instead of falling back to static asset serving." https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/
- **唯一會產生帳單的路徑。** 主動升級 Workers Paid、開啟付費功能，或把本站檔案搬到 R2 並超過免費額度（見第 4 節）。

## 2. workers.dev 能做與不能做的防護

- workers.dev 是 Cloudflare 自己管理的 zone，官方說它 "is treated as a Free website and is intended for personal or hobby projects that aren't business-critical"。https://developers.cloudflare.com/workers/configuration/routing/workers-dev/
- Browser Integrity Check 在 workers.dev 上一律開啟，不能關閉。沒有正常 User-Agent 的用戶端可能收到 Error 1010。https://developers.cloudflare.com/waf/tools/browser-integrity-check/
- WAF 自訂規則、速率限制、Bot Fight Mode、Block AI bots、AI Crawl Control 都是設在你自己的 zone 上。workers.dev 不是你的 zone，所以這些都不能用。官方文件沒有一頁直接列出這件事，這是根據上面兩頁的推論。
- 實測發現，目前 workers.dev 的 `/robots.txt` 回傳的是 Cloudflare 的 Content Signals 授權前言，只有註解，沒有任何規則。本次新增的 `site/public/robots.txt` 部署後應該會取代或接在這段前言之後，部署後要用 `curl` 確認。

結論：要真正擋爬蟲，必須把網站掛到你自己 zone 上的自訂網域。只用 workers.dev 時，能做的只有本次加入的 robots.txt、Content Signals 與 `_headers`。

## 3. 建議的免費防護組合（掛上自訂網域之後）

### 3.1 先選網域

帳號裡有 5 個 Free 方案 zone。Bot Fight Mode 與 Block AI bots 是整個 zone 的開關，會影響同一個 zone 底下的所有主機名稱。Bot Fight Mode 也不能用 WAF 規則或 Page Rules 略過。https://developers.cloudflare.com/bots/get-started/bot-fight-mode/

所以如果選 byetype.com 這類有 API 流量（byetype-api-proxy）的 zone，開 Bot Fight Mode 可能擋到 API 或手機 App 的正常請求。建議用一個沒有 API 流量的 zone，例如只放靜態網站的網域，或另買一個網域。買網域要錢，由擁有者決定。

### 3.2 掛自訂網域

Dashboard 路徑：Workers & Pages → taiwan-speech-ledger → Settings → Domains & Routes → Add → Custom domain，輸入主機名稱（例如 `ledger.<你的網域>`）。Cloudflare 會自動建立 DNS 記錄與憑證，前提是該主機名稱沒有既有的 CNAME。https://developers.cloudflare.com/workers/configuration/routing/custom-domains/

掛上之後，要同步修改兩處網址：`site/astro.config.mjs` 的 `site`，以及 `site/scripts/export-agent-files.mjs` 與 `site/public/robots.txt`、`site/public/_headers` 裡的 `taiwan-speech-ledger.miblue119.workers.dev`。如果決定關掉 workers.dev，要在設定檔寫 `workers_dev = false`。只在 Dashboard 關掉的話，下次部署會被打開。https://developers.cloudflare.com/workers/configuration/routing/workers-dev/

### 3.3 要開的設定

以下指令都先加 `--dry-run` 檢查，確認後再拿掉。`<zone>` 換成 zone ID 或網域。`cf bot-management update` 送出的是 HTTP PUT。執行前先跑 `cf bot-management get -z <zone>` 存下現有設定，執行後再 get 一次，確認其他欄位沒有被重設。

| 設定 | 建議值 | 方案限制與來源 | 指令或 Dashboard 路徑 |
| --- | --- | --- | --- |
| Bot Fight Mode | 開 | 免費，對整個 zone 生效，不能用 WAF 略過。https://developers.cloudflare.com/bots/get-started/bot-fight-mode/ | `cf bot-management update -z <zone> --fight-mode true --dry-run` |
| AI Labyrinth | 開 | 免費方案可用，對不守規矩的爬蟲送出假連結迷宮。https://blog.cloudflare.com/ai-labyrinth/ 、https://developers.cloudflare.com/bots/plans/free/ | `cf bot-management update -z <zone> --crawler-protection enabled --dry-run` |
| Block AI bots | 不開 | 免費方案可用。https://developers.cloudflare.com/bots/additional-configurations/block-ai-bots/ 理由見 3.4 | Security → Bots，保持關閉 |
| Managed robots.txt | 不開 | 所有方案可用，會加在你的 robots.txt 前面。https://developers.cloudflare.com/bots/additional-configurations/managed-robots-txt/ 本站已有自己的 robots.txt 與 Content Signals | 保持 `is_robots_txt_managed: false` |
| Browser Integrity Check | 開（預設） | 自有 zone 可關，預設開。https://developers.cloudflare.com/waf/tools/browser-integrity-check/ | `cf zones settings get browser_check -z <zone>` 確認是 `on` |
| Security Level | 平時不動，遭攻擊時才開 Under Attack | 現在只是 Under Attack 模式的開關，threat score 已停用。https://developers.cloudflare.com/waf/tools/security-level/ | 遭攻擊時：`cf zones settings edit security_level -z <zone> --body '{"value":"under_attack"}' --dry-run`，事後改回 |
| 速率限制規則 | 1 條，見下方 | Free 方案 1 條、以 IP 計數、計數期間 10 秒、封鎖 10 秒，欄位只有 Path 與 Verified Bot。https://developers.cloudflare.com/waf/rate-limiting-rules/ | Security → WAF → Rate limiting rules |
| WAF 自訂規則 | 1 到 2 條，見下方 | Free 方案 5 條，不能用 regex。https://developers.cloudflare.com/waf/custom-rules/ | Security → WAF → Custom rules |

速率限制規則，只套在資料檔路徑。整份資料集只有 13 個檔案，正常讀者或 AI 代理一次全抓也只要 13 個請求。

```
名稱：data-downloads
條件：(starts_with(http.request.uri.path, "/data/") and not cf.client.bot)
計數：同一 IP，每 10 秒超過 50 個請求
動作：Block，持續 10 秒
```

WAF 自訂規則，阻擋 robots.txt 已列名、但不一定遵守的爬蟲：

```
名稱：block-abusive-crawlers
條件：(http.user_agent contains "Bytespider") or (http.user_agent contains "img2dataset") or (http.user_agent contains "MJ12bot") or (http.user_agent contains "DotBot") or (http.user_agent contains "BLEXBot") or (http.user_agent contains "DataForSeoBot")
動作：Block
```

用指令建立規則時，先用 `cf rulesets entrypoint get` 取得 zone 的 `http_ratelimit` 與 `http_request_firewall_custom` 兩個 phase 的 ruleset ID，再用 `cf rulesets rules create <ruleset-id> -z <zone> --body '<JSON>' --dry-run`。JSON 格式用 `cf schema rulesets rules create` 查。

快取不用另外設。Workers 靜態資產本來就從 Cloudflare 邊緣回應，而且免費。不要開 Workers Caching（見第 4 節）。

### 3.4 為什麼不開「Block AI bots」

這個網站的目的是讓大家查得到政府花在語音語料上的錢，AI 助理也是讀者。Block AI bots 會一起擋掉 ChatGPT-User、Claude-User 這類使用者當下叫 AI 來讀網頁的請求，也會擋掉 AI 搜尋。

本站改用三層做法：

1. robots.txt 的 Content Signals 表明 `search=yes, ai-input=yes, ai-train=yes`，讓守規矩的 AI 公司知道可以用。語法與定義見 https://blog.cloudflare.com/content-signals-policy/ 。Anthropic 表示自 2026-10-30 起會辨識機器可讀的訓練退出訊號。https://support.claude.com/en/articles/8896518
2. robots.txt 點名不需要的爬蟲。這只約束守規矩的爬蟲。
3. 自訂網域上的 WAF 規則、速率限制、Bot Fight Mode 與 AI Labyrinth 負責擋不守規矩的爬蟲。Cloudflare 2025-08-04 的報告指出 Perplexity 曾用一般瀏覽器 User-Agent 繞過封鎖，Cloudflare 已把它的特徵加進免費方案也有的 AI 爬蟲規則。https://blog.cloudflare.com/perplexity-is-using-stealth-undeclared-crawlers-to-evade-website-no-crawl-directives/

## 4. 不要開的東西

| 項目 | 原因與來源 |
| --- | --- |
| Workers Paid | 每帳號每月 5 美元起，本站用不到。https://developers.cloudflare.com/workers/platform/pricing/ |
| Workers Caching | 開了以後，連靜態資產請求都按 Worker 請求計費。原文 "requests served from the Worker's cache are billed at the same per-request rate as requests that invoke the Worker. This includes requests to static assets." https://developers.cloudflare.com/workers/platform/pricing/ |
| `run_worker_first` 或加 Worker 程式碼 | 會讓請求改走 Worker、開始扣每日 100,000 次額度。https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/ |
| 把資料檔搬到 R2 公開 bucket | 帳號已有 R2 Paid 用量計費訂閱。R2 出站免費，但超過每月 1,000 萬次 Class B 讀取後每百萬次 0.36 美元。https://developers.cloudflare.com/r2/pricing/ |
| Pay per crawl | 封閉測試，向爬蟲收費，本站要的是讓人讀，不是收費。https://developers.cloudflare.com/ai-crawl-control/features/pay-per-crawl/what-is-pay-per-crawl/ |
| Markdown for Agents | 只有 Pro 以上方案。本站已在建置時產生 `/index.md`，效果相同且免費。https://developers.cloudflare.com/fundamentals/reference/markdown-for-agents/ |
| Argo、Images、Load Balancing、Advanced Rate Limiting | 都是付費加購，本站不需要。本次沒有讀這幾項的定價頁。 |

## 5. 要監看的數字

| 看什麼 | 在哪裡 | 警戒線 |
| --- | --- | --- |
| 帳號每日 Worker 請求數 | Dashboard → Workers & Pages → Overview | 超過 70,000 次／日（額度的 70%）就檢查是哪個 Worker。本站沒有 Worker 程式碼，正常應該不占額度 |
| 本站請求趨勢 | Workers & Pages → taiwan-speech-ledger → Metrics，保留 32 天。https://developers.cloudflare.com/workers/observability/metrics-and-analytics/ | 單日請求量突然變成平常的 10 倍以上，就到 Security Events 查來源 |
| 安全事件 | 掛上自訂網域後，該 zone 的 Security → Events | 同一 ASN 或 User-Agent 大量被擋，就把它加進 WAF 規則 |
| 帳單 | Dashboard → Billing | 本站相關項目應該永遠是 0 美元 |

官方通知目錄裡沒有找到 Workers 用量專用的提醒。https://developers.cloudflare.com/notifications/notification-available/ 2026-11-13 新增的 spend limits 與電子郵件提醒在 Billing → Spend limits，文件沒寫免費方案能不能用，而且官方說它「不保證帳單上限」。https://developers.cloudflare.com/billing/manage/spend-management/ 在確認之前，建議每週手動看一次 Overview。

## 6. 部署後檢查

本次在本機用 Wrangler 驗證過 `_headers`。`cf deploy ./dist` 是否同樣解析 `_headers`，官方文件沒有寫，部署後要用下面的指令確認：

```sh
curl -sI https://taiwan-speech-ledger.miblue119.workers.dev/ | grep -i '^link'
curl -sI https://taiwan-speech-ledger.miblue119.workers.dev/data/contracts.json | grep -i 'access-control-allow-origin\|cache-control'
curl -s -o /dev/null -w '%{http_code}\n' https://taiwan-speech-ledger.miblue119.workers.dev/_headers   # 應該是 404
curl -s https://taiwan-speech-ledger.miblue119.workers.dev/robots.txt | grep Content-Signal
```

如果 `_headers` 被當成一般檔案回傳 200，或回應裡沒有 `Link` 與 `Access-Control-Allow-Origin`，就改用 `npx wrangler deploy` 部署。`site/wrangler.jsonc` 已經指向 `./dist`，Wrangler 會解析 `_headers`。

## 7. 部署路徑的實測結果（2026-12-20 12:17）

- `cf deploy ./dist`（目錄形式）**不會**套用 `public/_headers`：線上回應沒有 Link、CORS 與安全標頭。
- 改用專案形式：`site/cloudflare.config.ts`（assets-only，無 entrypoint，`env.ASSETS` 綁定）＋ `site/wrangler.config.ts`（`assetsDirectory: "dist"`），執行 `npm run build && cf deploy`。實測線上 `/` 帶 Link 與 CSP Report-Only，`/data/*.json` 帶 `Access-Control-Allow-Origin: *` 與 `max-age=300`，`/_astro/*` 為 `immutable`，`/_headers` 本身回 404（未被公開）。
- `npm run deploy` 已改為這個流程。仍是免費的 assets-only Worker，沒有 Worker 程式碼，不會計入 10 萬次／日的 Worker 請求配額。
