# 標案必填：決標機關與得標廠商

負責人：standards agent。本文件補充 `research/CONVENTIONS.md` 第 7 節，兩者衝突時以本文件為準。

## 1. 規則

我們報導的每一筆政府標案、委辦案或補助案，都要寫出兩個名稱：

1. 決標機關／招標單位（`awarding_unit`）：實際辦理採購、簽約的單位全名。
2. 得標廠商／承包單位（`contractor`）：拿到這筆錢的公司、大學或法人全名。

兩個名稱都要能在決標公告的存檔（`trace/snapshots/`）裡找到原文。

這條規則適用於 `data/contracts.json`、`data/excluded_items.json`，以及各研究資料夾 `notes.md` 裡提到的每一筆標案。國外案例若引用外國政府採購，也要寫出發包機關與得標業者。

## 2. 為什麼讀者需要這兩個名稱

- 問責。只寫「客委會花了 5,780 萬元」，讀者不知道錢交給誰，也無法去查那個單位交出了什麼。寫出得標單位，讀者可以拿名稱去查政府電子採購網、查履約與驗收紀錄。
- 誰在做臺灣的語音資料。前一版調查列出 24 件主案，卻沒有一件寫出承包單位。做語料的是大學實驗室、資訊公司，還是基金會自己？這決定了資料歸誰、授權怎麼談、團隊解散後資料會不會沒人維護。
- 集中風險。如果多個機關、多個年度的案子都由同一個單位承包，那個單位就成了單一窗口。它的授權條款、維運能力、退場安排，會影響整個國家語言資料的可用性。統計「誰承包了多少」就是要讓這件事看得見。

## 3. 每筆紀錄的驗收條件

一筆標案紀錄要全部符合下列條件，才能標成 `verified`。

| 欄位 | 要求 | 缺漏時 |
|---|---|---|
| `awarding_unit` | 機關全名，照決標公告寫。例：「國家教育研究院」而不是「國教院」，「財團法人原住民族語言研究發展基金會」而不是「原語會」。簡稱放 `agency_short`。 | 不得缺。找不到就不收錄。 |
| `contractor` | 得標單位的法定全名，照決標公告寫。大學寫到校名為止，系所、計畫主持人寫在 `contractor_note`。公司要寫到「股份有限公司」或「有限公司」。 | 寫 `null`，並在 `contractor_note` 寫出查過哪些網站、用什麼關鍵字、為何查不到。不得猜。 |
| `contractor_id` | 統一編號（8 碼），決標公告「廠商代碼」欄有就填。 | 可留 `null`。 |
| `contractor_type` | `大學`、`公司`、`法人`、`研究機構`、`其他` 擇一。學會、協會等社團法人歸 `法人`。中研院、國研院歸 `研究機構`。 | `contractor` 為 `null` 時也填 `null`。 |
| `joint_members` | 共同投標時，列出代表廠商以外的成員全名（陣列）。`contractor` 放代表廠商。 | 非共同投標時省略或 `[]`。 |
| `tender_no` | 標案案號，照公告原文。 | 不在政府電子採購網上的案子（例如基金會自辦、藝文採購）可留 `null`，在 `notes` 說明原因。 |
| `award_date` | 決標日期，`YYYY-MM-DD` 西元年。民國年要換算。 | 只查得年份時留 `null`，`year` 仍要填。 |
| `award_ref` | 決標公告那筆來源的 ref ID（例如 `TW-07`）。這個 ref 必須在 `refs` 陣列內，而且 `trace/snapshots/` 有存檔。 | 網站擋爬蟲時，`sources.jsonl` 該筆要有 `snapshot_note` 與逐字 `quote`，`quote` 裡要看得到機關名、廠商名、金額。 |
| `amount_twd` | 決標或合約金額，整數新臺幣元。`basis` 寫明 `決標` 或 `合約`。 | 決算、實際支出不放這欄，另放 `moe_settlement.json`。 |

補充：

- 協議變更、契約變更增加的金額另立一筆，或寫在 `notes`，不要直接改原決標金額。
- 同一案分多年撥款的，記一筆，金額寫整份合約。
- 一案多個決標項目、不同廠商得標的，拆成多筆，`id` 加後綴（`C03a`、`C03b`）。

## 4. 名稱正規化與統計規則（`data/contractors.json`）

由 `tools/build_contractors.py` 產生，研究 agent 不要手寫這個檔案。

### 4.1 名稱正規化

紀錄裡的 `contractor` 一律照決標公告原文，不改。正規化只用來分組，規則如下：

1. 去掉頭尾與中間空白，全形括號轉半形，全形英數轉半形。
2. 「台」與「臺」在比對時視為同一字。畫面上顯示出現次數最多的原文寫法。
3. 有統一編號時，以統一編號分組，優先於名稱比對。同一統一編號出現不同名稱（例如公司改名），合併成一組，列出所有寫法。
4. 「股份有限公司」和「有限公司」是不同法人，不合併。
5. 學校合併採「承繼後的法人」。目前登記的對照表：

| 公告上的名稱 | 歸入 | 理由 |
|---|---|---|
| 國立交通大學 | 國立陽明交通大學 | 2021 年 2 月 1 日兩校合併，新校依法承受原校權利義務。看集中度要看的是今天還在的那個單位。 |
| 國立陽明大學 | 國立陽明交通大學 | 同上 |

合併後的紀錄會在 `name_variants` 列出公告原文，網站要顯示「含合併前之國立交通大學」之類的說明，讓讀者知道我們併了。之後若遇到其他學校合併或公司改名，加進 `tools/build_contractors.py` 的 `ALIASES` 對照表，並在這張表補一行理由。

6. 系所、研究中心、附設單位不另成一組。如果有人把「國立陽明交通大學資訊工程學系」寫進 `contractor`，那是資料錯誤，應改正紀錄，不靠程式處理。

### 4.2 金額與占比

- 總額用 `contracts.json` 的 `amount_twd`（決標或合約金額），不用決算數。
- 主表總額 = `contracts.json` 所有紀錄 `amount_twd` 加總，包括「未查得」那一組。
- `share_of_main_total` = 該單位總額 ÷ 主表總額，取小數 4 位。
- `excluded_items.json` 預設不計。加 `--include-excluded` 旗標時，另外算 `excluded_total_twd` 與 `excluded_contracts`，不併入 `total_twd`，也不影響占比。
- 共同投標：整筆金額記在代表廠商（`contractor`）名下，`joint_members` 列在該組的 `joint_partners`。沒有分帳資料前不拆分。
- `amount_twd` 為 `null` 的紀錄列入 `contracts`，但不加總，並在 `amount_missing` 列出。
- `basis` 混有 `決標` 與 `合約` 時，在 `basis_mix` 分別列金額，讓讀者知道口徑。

### 4.3 輸出欄位

`data/contractors.json`，陣列，依 `total_twd` 由大到小，「未查得」排最後：

```json
{ "contractor": "國立陽明交通大學", "contractor_key": "國立陽明交通大學",
  "contractor_id": null, "contractor_type": "大學",
  "name_variants": ["國立陽明交通大學"],
  "contracts": ["C05"], "contract_count": 1, "total_twd": 64000000,
  "share_of_main_total": 0.2225,
  "agencies": ["教育部"], "awarding_units": ["教育部"], "agency_count": 1,
  "parent_agencies": ["教育部"], "cross_agency": false,
  "years": [2022], "basis_mix": {"合約": 64000000}, "amount_missing": [],
  "joint_partners": [], "refs": ["TW-05"] }
```

`data/contractors_summary.json`，物件：

```json
{ "generated_at": "...", "main_total_twd": 0, "contract_count": 0,
  "unknown": {"contract_count": 0, "total_twd": 0, "share_of_main_total": 0},
  "by_type": [{"contractor_type": "大學", "contractor_count": 0, "contract_count": 0, "total_twd": 0, "share_of_main_total": 0}],
  "cross_agency": [{"contractor": "...", "parent_agencies": ["原民會","文化部"], "agencies": ["原語會","文化部"], "total_twd": 0}],
  "top_n_share": {"top1": 0, "top3": 0, "top5": 0},
  "warnings": ["C07: contractor 為 null 但沒有 contractor_note"] }
```

`agencies` 用 `agency_short`，照決標機關原樣（例如「國教院」「原語會」），資料不改成上層機關。`awarding_units` 用全名（例如「國家教育研究院」）。

`parent_agencies` 是上層機關，由程式裡的 `PARENT` 對照表換算：

| agency_short | 上層機關 | 理由 |
|---|---|---|
| 國教院 | 教育部 | 國家教育研究院隸屬教育部 |
| 原語會 | 原民會 | 財團法人原住民族語言研究發展基金會由原住民族委員會捐助設立 |
| 數產署 | 數位發展部 | 數位產業署隸屬數位發展部 |
| 公視 | 公視 | 公共電視是獨立的公共媒體，不歸入文化部 |

沒列在表上的機關，上層機關就是自己。

「同一廠商跨機關」以上層機關判斷：同一單位承包兩個以上上層機關的案子，`cross_agency` 為 `true`。這樣一家廠商同時承包國教院與教育部的案子，不會被算成跨機關。

`contractor_type` 在同一組內不一致時，取出現次數最多的，並寫一條 warning。

### 4.4 個人受款者

補助或委託的對象是自然人（不是公司、學校、法人）時，資料與網站都不寫姓名：

- `contractor` 寫「個人（補助，姓名略）」，委託案寫「個人（委託，姓名略）」。
- `contractor_type` 寫 `其他`。
- `refs` 保留指向決算書或公告的來源，`contractor_note` 寫明頁碼，讀者可以自行查閱原始文件。
- 決策者：專案負責人，2026-12-20。理由：姓名雖然出現在公開決算書，但本調查要看的是機關與承包單位的集中度，個人姓名對讀者沒有幫助，刊出反而把焦點放在個人身上。

這類紀錄目前只出現在決算資料，不進 `contracts.json`，也不進「誰承包」統計。

## 5. 網站怎麼呈現

- 逐案查帳表：每列加兩欄「招標單位」「得標單位」，用全名。招標單位照決標機關寫，不改成上層機關。得標單位為 `null` 時顯示「未查得」，滑鼠移上或點開可看 `contractor_note`。得標單位名稱連到決標公告存檔（`award_ref` 的 snapshot）與原始網址。
- 新增「誰承包」段落：
  - 一張橫條圖，每個承包單位一條，長度為決標金額合計，標出占主表總額的百分比，依金額排序，「未查得」用灰色放最後。
  - 條上或旁邊標出案件數與主管機關。
  - 一張依 `contractor_type` 分組的小表（大學、公司、法人、研究機構、未查得）。
  - 一小段「同一單位跨機關承包」清單，只列 `cross_agency` 為真的單位，寫出上層機關與實際決標機關。
- 「錢花在哪」依上層機關歸類時，用上面的對照表，並在文字中說明國教院歸教育部體系、原語會歸原民會體系。
  - 圖下註明：金額為決標／合約金額，不是實際支出；學校合併的處理方式；「未查得」有幾件、合計多少。
- 讀者要能從圖上任一條點進去，看到那個單位的每一筆案子與來源。

## 6. 審查者檢查表（每次資料更新都跑）

1. 執行 `python3 tools/build_contractors.py --strict`，沒有 warning 才算過。
2. 隨機抽 3 筆（少於 3 筆就全抽），打開 `award_ref` 的 snapshot，確認機關全名、廠商全名、金額、案號跟紀錄一字不差。
3. 每筆 `contractor: null` 都有 `contractor_note`，而且寫出查過的網站。
4. `awarding_unit` 沒有出現簡稱。
5. `contractors.json` 各組 `total_twd` 加總等於主表總額。
6. 有合併的單位，網站上看得到合併說明。
7. 網站逐案表每列都有兩個名稱欄，「誰承包」圖的總額與主表總額一致。
