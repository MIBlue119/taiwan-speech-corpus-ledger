# 設計規範

單頁長文。白底、留白多，正文欄寬 42rem，圖表與表格可放寬到 72rem。一個主色（深紅）加一個對照用冷色（藍），其餘灰階。

## 字體

- 標題：Noto Serif TC 600/700（Google Fonts，`font-display: swap`）。
- 內文：Noto Sans TC 400–700。17px（手機）／18px（≥768px），行高 1.8。
- 表格與大數字：`font-variant-numeric: tabular-nums lining-nums`（class `tnum`）。

字級（`src/styles/global.css`）：

| 用途 | 大小 |
|---|---|
| h1 | clamp(2rem, 5.5vw, 3.4rem)，行高 1.2 |
| Hero 大數字 | clamp(3.5rem, 10vw, 6.5rem) |
| h2 | clamp(1.6rem, 3.2vw, 2.15rem) |
| h3 | clamp(1.2rem, 2vw, 1.4rem) |
| 內文 | 17/18px |
| dek、lede | 1.15rem／1.1rem |
| 表格 | 0.9rem；表頭 0.78rem |
| 圖說、註 | 0.9375rem（15px） |
| kicker、章節編號 | 0.8rem，字距 0.18em |

## 色彩（CSS 變數）

| 變數 | 值 | 用途 |
|---|---|---|
| `--red` | #a3241b | 主色：強調、主要長條、引用編號、進度條 |
| `--red-ink` | #8a1d15 | 連結 |
| `--blue` | #2b5f8c | 對照系列（國外、群眾錄音）、焦點框 |
| `--ink` / `--ink-2` / `--ink-3` | #1c1b19 / #4b4945 / #7a7670 | 文字三階 |
| `--rule` / `--rule-2` | #e4e0d9 / #cfc9bf | 分隔線 |
| `--paper-2` / `--paper-3` | #f7f5f1 / #efece6 | 說明框、badge 底 |
| `--grey-bar` | #b8b3aa | 圖表中「待查證」灰條 |
| `--ok` / `--warn` | #2f6b3a / #9a6b00 | 已核對／部分核對 badge、來源待補 |

對比：正文 #1c1b19 on #fff 約 16:1；次要文字 #7a7670 on #fff 約 4.6:1（只用於 0.85rem 以上）。

## 圖表慣例（`src/scripts/charts.ts`）

- D3 v7 只用 selection、scale、axis、array 模組，客戶端繪製，`<figure class="chart" data-chart="…">` 內用 `<script type="application/json">` 帶資料。無 JS 時顯示「圖表需要 JavaScript，數字見下表」，每張圖旁都有同資料的表格。
- 四種圖型：`bars-h`（橫條，支援 low/high 範圍與 note 標籤、href 點擊跳轉）、`stacked-year`（年度堆疊）、`dots-log`（對數尺度點圖，空心＝計畫層級、虛線＝低信心）、`donut`（甜甜圈，中間放合計；片段 ≥3% 才在圖上標百分比，弧度夠大再加金額，<3% 只在圖例標示；寬度 <560px 時圖例改直排）。
- 資料可帶 `variants: { all, corpus }`，由 figure 的 `data-variant` 選一組；「錢花在哪」的口徑 chip 就是靠這個切換。
- 金額一律 `fmtTwd`（億／萬），tooltip 顯示整數元。
- 台灣資料用紅，國外或對照用藍，待查證用灰。色彩順序：紅、藍、灰、黃、綠。
- 無動畫；不使用平滑捲動（錨點直接跳轉）；`prefers-reduced-motion` 時關閉 transition。捲動規則見 README「捲動規則與檢查」。
- 窄版（<480px）長條圖與點圖的標籤依可用寬度截斷加「…」，完整名稱放在 `<title>`（滑鼠停留或輔助科技可讀）。
- 手機（<480px）標籤移到長條上方，表格切換成卡片（`.tbl--cards`）。

## 版面元件

- `Section.astro`：`id`、`no`（兩位數編號）、`title`、`lede`，`slot="intro"` 放 42rem 正文，預設 slot 放寬版內容。
- `.wide` 72rem、`.prose` 42rem。表格外層 `.tbl`（可橫向捲動）或 `.tbl--cards`（手機卡片化，需要每個 `td` 有 `data-h`）。
- 表格斷點：`.tbl--cards` 在 <640px 變卡片；`.tbl--cards-md`（逐案查帳、另列）到 <1024px 都是卡片；`.tbl--cards-lg`（找語料、國際比較，表格寬 1,240–1,730px）到 <1200px 都是卡片。640px 以上的卡片一列兩張。卡片欄位標籤用絕對定位的 `::before`，內容照常排版，一格裡可以放多個元素。
- 仍是表格且需要橫向捲動時，第一欄固定（`position: sticky; left: 0`，最小 4.5em）。
- 卡片模式會隱藏表頭，所以逐案查帳另有「排序」下拉選單；篩選靠 `hidden` 屬性，全站有 `[hidden] { display: none !important; }`，因為卡片列的 `display: block` 會蓋掉瀏覽器預設的 hidden。
- 圖說與註（`figcaption`、`.fig-note`）15px；正文 17／18px。
- 參考資料清單預設收合在 `<details class="refs">`，每筆原文摘錄收在 `<details class="ref__quote">`；點內文 [n] 會自動展開。
- 互動元素（導覽連結、chip、按鈕、下拉選單、搜尋框）最小高度 2.5rem（40px），下拉與搜尋框字級 1rem，避免 iOS 聚焦時放大。
- `.callout`（預設紅邊）、`.callout--warn`（黃）、`.callout--blue`。
- `.flow`：三格流程圖（預算→決標→決算）。
- `.badge--verified|partial|unverified`、`.badge--commercial|open-weights|noncommercial|unclear`。

## 如何加一節

1. 在 `src/pages/index.astro` 的 `sections` 陣列加 `{ id, label }`（導覽列與進度高亮會自動跟上）。
2. 用 `<Section id no title>`，正文放進 `<Fragment slot="intro">`，每個陳述數字的句子加 `<Cite refs={…} />`；來源還沒有 ID 就寫 `TODO-REF:說明`。編號在 build 後由 `integrations/cite-numbering.mjs` 依最終 HTML 順序補上，dev 模式只會看到 `[?]`。
3. 需要資料就在 `src/lib/data.ts` 加 loader（回傳 `null` 表示檔案不存在），元件用 `<Missing file what />` 處理缺檔。
4. 圖表用 `<Chart type data caption />`，旁邊放一張同資料的表格。
5. 在 `scripts/verify-build.mjs` 的 `sections` 陣列加上新 id，`npm run build && npm run verify`。
