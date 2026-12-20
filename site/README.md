# 台灣語音語料，政府投入多少？（網站）

Astro 靜態網站，讀取上一層 `../data/*.json`，建置成單頁長文（報導者風格的資料新聞）。部署到 Cloudflare Workers 的 static assets。

## 建置與預覽

需求：Node 22（已在 22.21 測試）。

```bash
cd site
npm install
npm run build      # prebuild 會先把 ../data/*.json 複製到 public/data/ 並產生 contracts.csv 與 TODO-CITATIONS.md
npm run preview    # http://localhost:4321
npm run verify     # 用 astro preview 起一個臨時伺服器，curl 檢查 200、章節、合計數、CSV、404
```

`npm run build` 讀不到的資料檔不會讓建置失敗。對應章節會顯示「資料整理中」，`public/data/manifest.json` 記錄本次建置時哪些檔存在、哪些缺。

## 資料從哪裡來

- `../data/contracts.json` 等檔案由研究 agent 產出，格式見 `../data/SCHEMA.md`。「誰承包」一節讀 `contractors.json` 與 `contractors_summary.json`（由 `tools/build_contractors.py` 產生），呈現規則見 `../research/CONTRACTOR_REQUIREMENT.md` §5；兩檔缺席時改由 contracts.json 逐筆彙整並標示。
- `npm run seed` 只在檔案「不存在」時，用 `../raw/source-site` 的舊版網站資料補一份種子檔（`contractor: null`、`verified: "unverified"`、`refs: []`）。它永遠不覆寫既有檔案。
- 要用另一個資料夾測試（例如 fixture），設 `LEDGER_DATA_DIR=/path/to/dir npm run build`。

資料變動後只要重新 `npm run build`；頁面上所有數字、圖表、參考資料編號都在建置時從資料檔算出。

## 引用系統

`<Cite refs={["TW-01"]} />` 在建置時只輸出 `[?]`；`integrations/cite-numbering.mjs` 在 `astro:build:done` 讀最終 HTML，依「首次出現順序」編號、排序頁尾參考資料並寫入回連 ↩（Astro 不保證元件依文件順序渲染，所以不能在渲染時編號）。因此 `astro dev` 預覽會看到 `[?]`，`npm run build` 後才是正式編號。`npm run verify` 會檢查編號順序與清單順序一致。
`references.json` 不存在時，網站會直接讀 `../research/*/sources.jsonl`（唯讀）當作參考資料，頁面上會標示這是暫代。
手寫段落若還沒有來源 ID，用 `TODO-REF:<說明>`，頁面上會顯示「來源待補」，並由 `scripts/list-todo-refs.mjs` 整理到 `TODO-CITATIONS.md`。
資料檔裡引用但 `references.json` 沒收錄的 ID，頁面會以虛線標示並在參考資料末尾列出。

## 部署（Cloudflare Workers static assets）

```bash
npm run deploy         # astro build && cf deploy（使用 Cloudflare 官方 cf CLI，需先登入）
```

設定在 `wrangler.jsonc`（name: `taiwan-speech-ledger`，assets directory `./dist`，404 用 `404-page`）；`cf deploy` 會讀這個檔的 assets 設定。沒有安裝 wrangler。
部署後把 `astro.config.mjs` 的 `site` 改成正式網域，canonical 與 Open Graph 連結才會正確。

## 目錄

```
site/
  scripts/        seed-data.mjs（種子）、export-data.mjs（複製資料到 public/data）、list-todo-refs.mjs、verify-build.mjs
  src/lib/        data.ts（讀檔與型別）、format.ts（億／萬格式）、cite.ts（引用編號）
  src/components/ 各章節的表格、圖表、Cite、ReferenceList
  src/scripts/    charts.ts（D3 客戶端圖表）
  src/pages/      index.astro（全文）、404.astro
  DESIGN.md       字級、色彩、圖表慣例、如何加一節
  TODO-CITATIONS.md  建置時自動產生
```
