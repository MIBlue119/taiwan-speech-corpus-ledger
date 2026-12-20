# 協調者審查紀錄（Progressive export）

本專案以「階段匯出」方式進行：每個研究階段完成後先 commit，再交給與作者不同模型家族的 Codex（OpenAI gpt-6.3-astra）唯讀查核，作者依報告逐條修正並再次 commit，直到剩餘問題只剩可接受的缺口為止。每一輪的 Codex 報告都保留在本目錄，修正紀錄在各研究資料夾的 `decisions.tsv`，commit 訊息以 `stage N` 標示。

機械式檢查（`tools/verify_citations.py`：ref 存在、snapshot 存在、金額出現在引文中；`tools/build_contractors.py --strict`：每筆標案有決標機關與得標廠商）在每次 commit 前執行，結果均為 0 錯誤。

## 階段與查核輪次

| 階段 | 內容 | 作者 agent | Codex 輪次（報告） | 最終判定 |
|---|---|---|---|---|
| 0 | 原網站存檔、研究規範、工具 | 協調者 | 不適用 | — |
| 1 | 台灣標案 27 件主案、17 件另列、得標廠商、承包統計 | tw-contracts（Fable） | 第 1 輪 `stage1-taiwan-contracts-codex.md`（不通過，30 項）→ 第 2 輪 `stage1b-...-recheck`（23 項已修、7 項部分）→ 第 3 輪 `stage1c-...-final`（剩 4 個阻擋項）→ 第 4 輪 `stage1d-...-verdict` | **有條件通過**（`stage1d-...-verdict`：四個阻擋項全部解除；C10、C13 維持 partial 並在網站揭露來源限制；其餘為引文措辭） |
| 2 | 可下載資源 24 項、國家語言方案兩期經費表、教育部／客委會／原民會／文化部／司法院決算 | tw-resources（Fable） | 第 1 輪 `stage2-...`（不通過，50 項）→ 第 2 輪 `stage2b-...-recheck` → 第 3 輪 `stage2c-...-final`（剩 5 個阻擋項）→ 第 4 輪 `stage2d-...-verdict` | **有條件通過**（`stage2d-...-verdict`：五個阻擋項全部解除；兩處刊前必修為措辭與日期標示，已交作者處理） |
| 3 | Astro 網站（10 節、D3 圖表、建置時引用編號、32 項腳本驗證） | site-builder（Fable）＋ ux-opus（Opus，捲動與 RWD） | 未做 Codex 內容查核；網站所有數字由 data/*.json 建置時計算 | 腳本驗證全過 |
| 4 | 開源語料案例 24 件、成本與人時 | oss-cases（Fable） | 第 1 輪 `stage4-opensource-cost-codex.md`（不通過：預算被當成本等）→ 第 2 輪 `stage4b-...-recheck`（不通過，8 個阻擋項）→ 第 3 輪 `stage4c-...-verdict` | **有條件通過**（`stage4c-...-verdict` → 必修五項修正後 `stage4d-...-final` 確認五項全部通過；剩餘為低嚴重度引文補強與 RNZ 兩頁無法存檔） |
| 5 | 國際預算 40 筆、每小時成本基準 | intl-budgets（Fable） | 第 1 輪 `stage5-international-codex.md`（不通過：印度原幣十倍誤植等）→ 第 2 輪 `stage5b-...-recheck`（不通過，8 個阻擋項）→ 第 3 輪 `stage5c-...-verdict` | **不通過→修正中**（`stage5c-...-verdict` 9 項 → 修正後 `stage5d-...-final`：5 項結案、4 項部分修正，另發現新加坡 I14 誤寫為補助；7 項欄位層級問題已交作者再處理，之後再送一次確認） |
| 規範 | 決標機關／得標廠商必填、審查清單、承包統計腳本、個人匿名原則 | notice-opus（Opus） | 由 Opus 抽查 C01、C12、C13、C20、C22 及手語四筆與快照相符 | 通過 |
| 文件 | README、授權、issue 模板 | readme-opus（Opus） | 協調者核對數字與 data/ 一致 | — |

## 協調者的裁決

- **範圍**：以 2019–2026 為主案期間，納入前版遺漏的 2019 北科大案與 2019、2020 國教院採購，主案總額由 287,695,504 變為 300,684,017 元。網站提供「僅語料與資料庫」口徑切換（排除兩件族語 AI 案）。
- **機關歸類**：資料維持決標機關（國教院、原語會），網站另提供上層機關（教育部體系、原民會體系）檢視並說明原因。
- **個人補助受領者**：決算書中具名的個人一律寫「個人（補助，姓名略）」，保留 ref 供讀者自行查閱原文。
- **自我引用**：所有引用前版網站（raw/source-site）作為來源的段落一律改引一手來源。
- **比值不是成本**：計畫層級預算除以時數只能稱「比值」，與可辯護的每小時成本分欄呈現。
- **重複來源**：同一 URL 在兩個團隊出現兩個 ID 時，以 `alias_of` 合併，網站只編一個號。

## 已知且未解的缺口（如實列出）

- Common Voice 28.0 台灣語料的錄音授權與下載條款：Mozilla Data Collective 為純前端頁面，三次 headless 嘗試與 curl 都無法存成快照；資料標為 `unclear`。
- 客委會決算保證金明細中「建置臺灣客語語料庫勞務採購案 750,000 元」無案號，且同名案得標者與語音案不同，列為待查。
- C10、C13 兩筆國教院採購沒有單一快照同時含機關、廠商、金額，維持 `partial`。
- 日本 CSJ 的日圓預算、新加坡 NSC 預算、芬蘭 Lahjoita puhetta 預算、韓國個別語音資料集合約金額：公開文件未載。
- 四位研究 agent 的 WebSearch 配額（各 200 次）在後半段用盡，後續以 WebFetch 與 curl 補查。

## 時間線

2026-12-20 10:4x 啟動 → 11:1x 台灣兩組交付 → 11:2x 開源、國際交付；網站第一版建置 → 11:3x 首次部署（cf deploy） → 11:4x 甜甜圈圖、口徑切換 → 11:5x 三輪 Codex 修正完成 → 捲動與 RWD 修正、最終判定（見各報告檔的時間戳）。
