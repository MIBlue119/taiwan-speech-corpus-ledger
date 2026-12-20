# 台灣語音語料，政府投入多少？

這個 repo 整理 2019 到 2026 年臺灣政府花在語音語料的錢：誰發包、誰承包、做出什麼、開發者能下載什麼，並和其他國家與開源專案比較成本。網站上的每個數字都對得到一個來源編號、一份 2026-12-20 存下的原文快照，以及那份快照的 sha256。

網站：https://taiwan-speech-ledger.miblue119.workers.dev
原始碼與資料：https://github.com/MIBlue119/taiwan-speech-corpus-ledger

這是前一版網站（原文存在 `raw/source-site/`）的重建與擴充版。前一版列了 24 件主案，沒有寫承包單位，也沒有存檔來源。

## 我們問了五個問題

1. 政府在語音語料上投了多少錢？預算編列、決標金額、決算實現數各是多少？
2. 錢交給了誰？哪些公司、大學、法人承包，集中在誰身上？
3. 做出了什麼？民眾和廠商現在能下載或申請哪些語料，授權條件是什麼？
4. 日本、韓國和其他國家怎麼出錢做語音語料？一小時語料大概要花多少？
5. 國外專為開源而建的語料專案花了多少錢和人力？

## 重點發現

下面的數字都由資料檔算出，算法見〈自己重算本頁數字〉一節。方括號是來源編號，可在 `data/references.json` 查到。

- **主案 27 件，合計 300,684,017 元。** 其中 25 件是決標金額，合計 226,688,051 元。另 2 件是教育部委辦的合約金額，合計 73,995,966 元。資料檔是 `data/contracts.json`。25 件已對到決標公告或決算原件，C10 與 C13 兩件只對到民間採購公報網的清單，標為 partial [TW-10][TW-60][TW-36][TW-61]。
- **依決標機關分，客委會最多。** 明細見下表，資料檔是 `data/contracts.json` 的 `agency_short` 欄。國教院隸屬教育部，兩者合計 89,152,217 元。

  | 決標機關 | 件數 | 金額（元） |
  |---|---:|---:|
  | 客家委員會 | 4 | 124,650,000 |
  | 教育部 | 3 | 77,575,966 |
  | 財團法人原住民族語言研究發展基金會 | 6 | 61,097,000 |
  | 文化部 | 3 | 25,784,800 |
  | 國家教育研究院 | 11 | 11,576,251 |
  | 合計 | 27 | 300,684,017 |

- **前三大承包單位拿走 74.0%。** 華碩雲端股份有限公司承包客委會 3 件，合計 115,400,000 元，占 38.4% [TW-01][TW-03][TW-04]。國立陽明交通大學承接教育部委辦 1 件 64,000,000 元，占 21.3% [TW-05]。意傳科技有限公司承包原語會 2 件，合計 43,120,000 元，占 14.3% [TW-20][TW-21]。資料檔是 `data/contractors.json` 與 `data/contractors_summary.json`。
- **一家廠商跨兩個上層機關。** 哈瑪星科技股份有限公司承包原語會 1 件與文化部 3 件，合計 33,096,800 元 [TW-19][TW-22][TW-23][TW-24]。
- **多數案子只有一家投標。** 27 件扣掉 2 件委辦與 2 件查不到投標家數的案子，剩 23 件有決標公告，其中 17 件只有一家投標。超過一家投標的只有 C01、C06、C12、C16、C20、C21 [TW-01][TW-06][TW-12][TW-16][TW-20][TW-21]。這個數字出自 `research/01-taiwan-contracts/notes.md`，Codex 查核時重算過一次，結果相同。
- **可商用的語音語料要簽約付費，而且都禁止轉授權。** `data/resources.json` 收錄 24 筆可下載或可申請的資源。8 筆標為可商用，其中 R23 客語語料庫只有文字，沒有音檔。另有 3 筆開放權重或公眾領域、7 筆限非商用、6 筆授權條件需要再確認 [TWR-01][TWR-02][TWR-45]。
- **國際上，同時公開預算與時數的政府案例很少。** `data/international.json` 收錄 21 個國家或地區的 34 筆紀錄。能用政府預算除以時數的案例只有三個。荷蘭與法蘭德斯的 CGN 花 490 萬歐元做 800 小時全標註語料，約每小時 216,825 元 [INTL-64][INTL-99]。日本 COJADS 約每小時 103,935 元，是上限 [INTL-26]。澳洲 AusTalk 約每小時 4,637 元，是下限 [INTL-47][INTL-48]。
- **每小時成本差兩個數量級，因為量的東西不一樣。** 只買英語人工轉寫，約每小時 1,500 到 6,000 元 [INTL-87][INTL-92][INTL-93][INTL-83]。自己錄音再轉寫，商業報價約 7,448 元，低資源語言約 3,312 到 11,420 元 [INTL-89][INTL-84]。韓國政府委託案推估每小時 11,100 到 16,100 元，信心低 [INTL-01][INTL-06][INTL-09]。這些都是推估，算式寫在 `research/02-international-budgets/notes.md`。
- **臺灣案子的每小時數字只能看數量級。** 合約金額除以機關自報的時數：教育部台語語料庫約 10,430 元 [TW-05][TW-59]，客委會語音資料庫約 88,934 到 127,715 元 [TW-01][TW-03][TW-52]，文化部馬祖語約 353,216 元 [TW-22][TW-23][TW-24][TW-54]。分子都含平台、維運與文字語料，不是錄音單價。
- **開源專案很少公布能相除的經費。** `data/oss_cases.json` 收錄 24 個案例，只有 2 個算得出每小時數字。芬蘭 Lahjoita puhetta 的現金下限約 982 元 [OSS-21][OSS-22]。Common Voice 東非計畫的計畫層級比值約 125,100 元，這不是成本 [OSS-03][OSS-05]。原語會付給族語錄音者每小時 2,500 元，是唯一能直接和國外比的臺灣數字 [TW-51]。
- **Codex 獨立查核目前兩個階段都判「不通過」。** 第一階段（臺灣標案）列出 30 個問題，第二階段（可下載資源與預算決算）列出 50 個問題。主案金額 300,684,017 元在第一階段查核中重算相符。修正正在進行，細節見〈品質流程〉。

## 如何重新檢視一個數字

以主案 C01「建置臺灣客語語音資料庫」29,000,000 元為例。

1. 在網站上找到這個數字旁的引用編號，例如 `[1]`。點下去會跳到頁尾參考資料。那一項寫出來源 ID `TW-01`，並附原始網址與「存檔」連結。
2. 在 `data/contracts.json` 找 `"id": "C01"`。`refs` 列出 `TW-01`、`TW-45`、`TW-46`、`TW-52`，`award_ref` 是 `TW-01`。
3. 在 `data/references.json` 找 `"ref": "TW-01"`。`url` 是政府電子採購網的 g0v 鏡像 API，`quote` 是作者摘錄的欄位，`snapshot` 是 `trace/snapshots/TW-01.json`。`quote` 是作者整理的文字，不是證據。證據是下一步的快照。
4. 打開快照，確認機關、案號、得標廠商、金額。這份是 JSON，中文以 `\u` 跳脫，先解碼再搜尋：

   ```bash
   python3 -m json.tool --no-ensure-ascii trace/snapshots/TW-01.json \
     | grep -E '華碩雲端|總決標金額|標案案號'
   ```

   HTML 與 PDF 快照旁邊有同名的 `.txt` 文字檔，可以直接 `grep -F`。
5. 確認快照沒有被改過。`trace/fetch-log.jsonl` 記錄每次抓取的時間、HTTP 狀態碼、檔案大小與 sha256。同一個 ID 抓過不只一次時，以最後一筆為準：

   ```bash
   grep '"ref": "TW-01"' trace/fetch-log.jsonl | tail -1
   shasum -a 256 trace/snapshots/TW-01.json
   # 兩個 sha256 應為 782c83fc85d77c1826fba19f720849d4aa8091660295c8d4db9942dc99c5efad
   ```

6. 想看原網站現在的樣子，打開 `url`。原網站之後改版或下架，快照仍保留 2026-12-20 讀到的內容。

一個網址被兩個研究小組各給了一個 ID 時，`references.json` 在後出現的那筆加上 `alias_of`，指向先出現的 ID。網站把兩者當成同一個來源，只編一個號。

## 自己重算本頁數字

下面的指令只讀檔，不改任何東西。

```bash
# 主案件數、總額、決標與合約分計
python3 -c "
import json; C=json.load(open('data/contracts.json'))
print(len(C), sum(c['amount_twd'] for c in C))
for b in ('決標','合約'): print(b, sum(c['amount_twd'] for c in C if c['basis']==b))"

# 依決標機關
python3 -c "
import json,collections; d=collections.Counter(); n=collections.Counter()
for c in json.load(open('data/contracts.json')): d[c['awarding_unit']]+=c['amount_twd']; n[c['awarding_unit']]+=1
[print(k,n[k],v) for k,v in d.most_common()]"

# 承包單位排名、前 N 名占比
python3 -c "
import json; S=json.load(open('data/contractors_summary.json')); print(S['top_n_share'])
[print(k['contractor'],k['contract_count'],k['total_twd'],k['share_of_main_total']) for k in json.load(open('data/contractors.json')) if k['contract_count']]"

# 資源授權分類、國際與開源筆數、來源與抓取紀錄筆數
python3 -c "
import json,collections
print(collections.Counter(r['licence_class'] for r in json.load(open('data/resources.json'))))
print(len(json.load(open('data/international.json'))), len(json.load(open('data/oss_cases.json'))))
R=json.load(open('data/references.json')); print(len(R), sum(1 for r in R if r.get('alias_of')))"
wc -l trace/fetch-log.jsonl

# 前一版 24 件的總額
python3 -c "
import csv; print(sum(int(r['金額新臺幣元']) for r in csv.DictReader(open('raw/source-site/contracts.csv',encoding='utf-8-sig'))))"
```

撰寫本文時（2026-12-20），`data/references.json` 有 368 個來源 ID，其中 20 個是 `alias_of`。`trace/fetch-log.jsonl` 有 392 行，涵蓋 376 個 ID。修正仍在進行，這兩個數字會變，以指令結果為準。

## Repo 結構

```
.
├── README.md                    本文件
├── LICENSE                      程式碼授權（MIT）
├── DATA_LICENSE.md              資料授權（CC BY 4.0）與第三方快照說明
├── .github/ISSUE_TEMPLATE/
│   └── data-correction.md       回報資料錯誤的表單
├── data/                        網站讀取的資料，所有數字的最終版本
│   ├── SCHEMA.md                每個檔案的欄位定義
│   ├── contracts.json           主案 27 件，計入總額
│   ├── excluded_items.json      另列項目，不計入總額，每筆寫明 exclusion_reason
│   ├── contractors.json         依承包單位彙整，由 tools/build_contractors.py 產生
│   ├── contractors_summary.json 承包集中度摘要，同上產生
│   ├── resources.json           可下載或可申請的語料與模型，含授權分類與費用
│   ├── budget_plan.json         國家語言整體發展方案的經費需求，單位萬元
│   ├── moe_settlement.json      教育部委辦案的決算實現數
│   ├── settlement_other.json    客委會、文化部、原民會、司法院等其他決算數
│   ├── international.json       各國政府語音語料預算與每小時推估
│   ├── oss_cases.json           國外開源語料案例的經費、人力與方法
│   └── references.json          全部來源，由 tools/merge_references.py 合併產生
├── research/                    研究筆記與原始來源清單
│   ├── CONVENTIONS.md           研究規則：引用、存檔、口徑、誠實原則
│   ├── CONTRACTOR_REQUIREMENT.md 標案必填欄位與承包統計規則
│   ├── 01-taiwan-contracts/     臺灣標案查核
│   ├── 01b-taiwan-resources/    可下載資源、方案預算與決算
│   ├── 02-international-budgets/ 各國政府預算與每小時成本
│   └── 03-opensource-cost/      開源語料案例
│       （每個資料夾都有 notes.md 敘述、sources.jsonl 來源、decisions.tsv 決策紀錄）
├── trace/
│   ├── snapshots/               2026-12-20 抓下的原文快照，HTML、PDF、JSON 各附 .txt 文字檔
│   └── fetch-log.jsonl          每次抓取的網址、時間、HTTP 狀態碼、sha256、大小
├── review/
│   ├── CHECKLIST.md             審查檢查表，協調者與 Codex 共用
│   └── stage*-codex.md          Codex 各階段查核報告（.raw 執行紀錄不入庫）
├── tools/                       見下方〈重跑工具〉
├── site/                        Astro 網站，見 site/README.md 與 site/DESIGN.md
└── raw/source-site/             前一版網站的原文、清單 CSV 與開發者指南 PDF
```

## 資料檔與授權

欄位定義在 `data/SCHEMA.md`，標案欄位的驗收條件在 `research/CONTRACTOR_REQUIREMENT.md` 第 3 節。所有金額是整數新臺幣元，只有 `budget_plan.json` 是萬元。每筆紀錄都有 `refs` 陣列，指向 `data/references.json` 的 ID。

授權分三種：

- `data/`、`research/` 的整理與文字採 [CC BY 4.0](DATA_LICENSE.md)。轉載請註明出處與網址。
- `tools/`、`site/` 的程式碼採 [MIT](LICENSE)。
- `trace/snapshots/` 與 `raw/source-site/` 是第三方原文，著作權屬原作者或原機關。這些檔案放在這裡只為讓讀者查證，不在上述兩種授權之內。

## 方法與口徑

**三種金額不能相加。** 預算編列是方案或預算書寫的「經費需求」，放在 `budget_plan.json`。決標或合約金額是採購網公告或委辦合約的金額，放在 `contracts.json`。決算實現數是當年度實際付出的錢，放在 `moe_settlement.json` 與 `settlement_other.json`。同一筆錢會在三個地方各出現一次。以教育部台語語料庫為例，方案五年需求 7,400 萬元 [TWR-73]，合約 6,400 萬元 [TWR-32]，三個年度已實現 4,800 萬元 [TWR-32][TWR-33][TWR-34]。三者口徑不同，差額不代表節省或超支。

**範圍是 2019 到 2026 年的語音語料案。** 主案收錄錄音、標註、語料庫建置與直接服務語料庫的系統工作。下列項目放在 `excluded_items.json` 另列，不計入總額：

| 另列項目 | 筆數 | 金額（元） | 為什麼另列 |
|---|---:|---:|---|
| 客委會語音資料庫協議變更 | 4 | 15,604,350 | 公告金額是否為淨增額未確認 [TW-25][TW-26][TW-27][TW-28] |
| 客委會臺灣客語語料庫 | 5 | 91,010,000 | 以文字語料為主，錄音與標註的金額拆不出來 [TW-43][TW-29][TW-30][TW-31][TW-32] |
| 臺灣手語語料庫與公視氣象手語 | 4 | 30,694,667 | 手語語料是影像，不是語音 [TW-38][TW-39][TW-40][TW-41] |
| 教育部台語語音輸入法 APP | 2 | 27,410,000 | 語音辨識應用，不是語料建置 [TW-42][TW-05] |
| 數產署數位產業跨域軟體基盤系統 | 2 | 893,773,000 | 母案涵蓋多項建設，語音部分拆不出來 [TW-34][TW-58] |

司法院中文語音辨識計畫是決算實現數，沒有決標廠商，放在 `settlement_other.json` [TW-35]。

**匯率用一張表。** 外幣一律以 2026-12-20 的新臺幣基準匯率換算，來源是 [INTL-99]，開源案例用同一時間的 [GEN-06]。歷年金額沒有調整物價，舊案例的新臺幣數字只能看數量級。

**為什麼總額是 3.01 億，前一版是 2.88 億。** 前一版 24 件合計 287,695,504 元，本次逐件重查，24 件沒有一件需要改金額。本次範圍從 2019 年起算，新增三件，合計 12,988,513 元：

| 新增 | 金額（元） | 來源 |
|---|---:|---|
| C25 教育部閩南語語音語料庫建置計畫，國立臺北科技大學，2019 | 9,995,966 | [TW-33] |
| C26 國教院電視台華語口語節目語音檔，2019 | 1,560,000 | [TW-62] |
| C27 國教院電視台華語口語節目語音檔，2020 | 1,432,547 | [TW-63] |

287,695,504 加 12,988,513 等於 300,684,017。

## 品質流程

**分階段產出。** 每個階段完成就 commit 一次，對應 `git log`：

| 階段 | commit | 內容 |
|---|---|---|
| 0 | `56628f4` | 存下前一版網站原文與研究規則 |
| 工具 | `c2996dc`、`fe9788f` | 來源合併、機械式引用檢查、Codex 查核腳本 |
| 規則 | `8e3f0a7`、`6f00d57` | 標案必填欄位、資料 schema、審查檢查表、承包統計程式 |
| 1、1b | `d6e6760`、`6bf7a77` | 臺灣標案 27 件查核，補齊決標日、廠商統編 |
| 2、2b-2d | `713a84b`、`bb475f3`、`83cd25e`、`4d5403d` | 可下載資源 24 筆、方案預算、決算，決算列補承包單位，個人受款者去名 |
| 3 | `f5ae20f`、`fe2c9ec`、`9fce296` | 網站初稿、誰承包章節、國際章節上線 |
| 4、4b | `b889838`、`fec740f` | 開源案例 24 個 |
| 5、5b、5c | `0313340`、`9d87ad0`、`aa44240` | 國際預算 34 筆、每小時成本、國外採購的發包與得標單位 |
| 查核 | `7ef944f`、`092309f` | Codex 第一、二階段報告 |

**機械檢查。** `tools/verify_citations.py` 檢查四件事：資料檔用到的每個 ID 都在 `references.json`；每個快照檔都存在，沒有快照的要寫原因；`notes.md` 裡每個 `[ID]` 都查得到；有金額的紀錄，金額數字出現在引文裡。撰寫本文時，結果是 368 個來源、0 個硬錯誤、0 個警告。`tools/build_contractors.py --strict` 檢查標案必填欄位，結束代碼為 0。

**Codex 跨模型查核。** `tools/codex_verify.sh` 請另一個模型家族的 Codex（OpenAI gpt-6.3-astra）唯讀開啟每份快照，對照每個數字與名稱。它被要求查證快照本身，不採信作者寫的 `quote`。目前結果：

| 階段 | 報告 | 結論 | 問題數（高／中／低） |
|---|---|---|---|
| 1 臺灣標案 | `review/stage1-taiwan-contracts-codex.md` | 不通過 | 30（10／18／2） |
| 2 資源、預算、決算 | `review/stage2-taiwan-resources-codex.md` | 不通過 | 50（20／27／3） |
| 3 網站 | 無 | 尚未查核 | |
| 2b 資源重查 | 執行中 | 尚無結論 | |
| 4 開源案例 | 無 | 執行紀錄只有一行，沒有產出報告 | |
| 5 國際預算 | 無 | 執行紀錄只有一行，沒有產出報告 | |

第一階段的高嚴重度問題包括：國教院電視節目採購的用途寫成已確認，其實是推定；客語語料庫另列的理由寫「純文字」，但快照顯示含音檔；客委會 API 的發布日期與數量寫錯；司法院決算數混在標案表裡。第二階段指出原民會捐助紀錄年度錯置、得標廠商誤認、授權限制誤述與時數計算錯誤。研究小組正在依報告修正。撰寫本文時，修正已改到工作目錄但還沒 commit，例如司法院決算已移到 `settlement_other.json`，APP 與數產署續案已另立 X14b、X15b。修正完成後會重跑 Codex。

**協調者審查。** 協調者（Claude Opus）依 `review/CHECKLIST.md` 審查各階段產出。目前 `review/` 裡只有 Codex 報告，協調者的審查結果寫在 commit 訊息與各資料夾的 `decisions.tsv`，沒有獨立存檔。

**已知問題與資料缺口。** 每份 `notes.md` 結尾都有「資料缺口」與「可能的錯誤」兩節。主要的幾項：

- C10 與 C13 沒有取得政府電子採購網原始決標公告，金額依賴民間清單 [TW-60][TW-61]。
- 教育部兩件委辦只有決算的合約金額，沒有合約本文與驗收報告 [TW-05][TW-33]。
- 客委會四筆協議變更是否可與原契約相加，沒有結算資料可確認。
- 關鍵字普查只查採購網案名。以補助或委辦進行、案名不含關鍵字的案子會漏掉。
- 客委會語音時數有 300、396、2,146 小時三種說法，來源各不相同 [TWR-02][TWR-05][TWR-96]。
- 教育部 6,136 小時台語語料沒有公開申請入口，也不知道和 TAT_MOE 的 208 小時是否重疊 [TWR-38][TWR-07]。
- 日本 CSJ 的經費、韓國各語音資料集的單案金額、新加坡 NSC 的預算都查不到。
- Mozilla 基金會對 Common Voice 的年度支出查不到，官網與 Form 990 頁面對抓取回 403。
- 研究途中 WebSearch 額度用完。臺灣資源與國際兩個階段的後半段改用 curl 與 headless 瀏覽器查證，可能漏掉新聞類旁證。
- 抓取紀錄裡有 12 次 HTTP 429、5 次 403、4 次 404。多數之後重抓成功。TWR-37、INTL-13、OSS-09、OSS-59 四個來源沒有可用快照，原因寫在各自的 `snapshot_note`。

## 在本機重建與部署

網站需要 Node 22 以上。

```bash
cd site
npm ci
npm run build    # prebuild 先把 ../data/*.json 複製到 public/data/，產生 contracts.csv
npm run verify   # 起臨時伺服器，檢查章節、合計數、CSV、404、引用編號順序
npm run preview  # http://localhost:4321
```

引用編號在 `npm run build` 之後才會出現。`npm run dev` 只會顯示 `[?]`。

部署到 Cloudflare Workers static assets，設定在 `site/wrangler.jsonc`。先用 Cloudflare 的 `cf` CLI 登入，再執行：

```bash
cd site
npm run deploy   # astro build && cf deploy
```

部署後把 `site/astro.config.mjs` 的 `site` 改成正式網域。

### 重跑工具

| 指令 | 作用 |
|---|---|
| `tools/snap.sh <ID> "<url>" "<備註>"` | 抓一個網址，存到 `trace/snapshots/<ID>.*`，產生 `.txt`，在 `fetch-log.jsonl` 加一行 |
| `python3 tools/merge_references.py` | 把各研究資料夾的 `sources.jsonl` 合併成 `data/references.json`，同網址標 `alias_of` |
| `python3 tools/verify_citations.py` | 機械式引用檢查，有硬錯誤時結束代碼為 1 |
| `python3 tools/build_contractors.py --strict --include-excluded` | 產生 `contractors.json` 與 `contractors_summary.json`，有警告時結束代碼為 1 |
| `python3 tools/fixtures/test_build_contractors.py` | 用虛構資料測試承包統計程式 |
| `tools/codex_verify.sh <stage> <檔案...>` | 請 Codex 唯讀查核，寫出 `review/<stage>-codex.md`，需要已登入的 `codex` CLI |
| `tools/log.sh <decisions.tsv> <階段> <決定> <理由> <證據> <結果>` | 在決策紀錄加一行 |

`merge_references.py` 與 `build_contractors.py` 會覆寫 `data/` 下的檔案。只想檢查時，`build_contractors.py` 可加 `--out-dir` 寫到別處。

## 回報錯誤與新增資料

**回報錯誤。** 請開 issue，選「資料更正」範本。一則好的回報有四樣東西：

1. 位置：網站章節與引用編號，或資料檔與紀錄 ID，例如 `data/contracts.json` C07。
2. 我們寫了什麼：原句或欄位值。
3. 你看到的原文：從快照或原始文件逐字複製，附頁碼或行號。
4. 連結：原始文件網址，以及 `trace/snapshots/` 的檔名。

**新增一筆標案。** 依 `research/CONTRACTOR_REQUIREMENT.md` 第 3 節，每筆都要有：

- `awarding_unit`：決標機關全名，照公告寫，簡稱放 `agency_short`。
- `contractor`：得標單位法定全名。查不到寫 `null`，並在 `contractor_note` 寫查過哪些網站與關鍵字。
- `contractor_type`：大學、公司、法人、研究機構、其他。
- `tender_no`：案號。沒有案號的委辦案在 `notes` 說明。
- `award_date`、`year`、`amount_twd`、`basis`（決標或合約）。
- `award_ref`：決標公告的來源 ID，而且要在 `refs` 裡、要有快照。

流程是先用 `tools/snap.sh` 存快照，把來源加進對應資料夾的 `sources.jsonl`，再改資料檔，最後跑 `merge_references.py`、`build_contractors.py --strict` 與 `verify_citations.py`。三個都通過再送 pull request。

## 致謝與免責

前一版網站的清單是本次查核的起點。標案資料透過 g0v 標案瀏覽鏡像 API 讀取政府電子採購網。研究、程式與文字由 Claude（Anthropic）多個 agent 協作完成，Codex（OpenAI）獨立查核，專案負責人決定範圍與取捨。

本 repo 是獨立的資料整理，不是任何機關的公告。授權條件、費用、申請方式以申請當時機關或發行單位的有效文件為準。快照只代表 2026-12-20 讀到的內容。

## English summary

This repository asks how much Taiwan's government spent on speech corpora from 2019 to 2026, who received the money, and what developers can download today. It lists 27 main contracts worth NT$300,684,017 in award or contract value, names every awarding agency and contractor, and keeps related items such as contract amendments, sign-language corpora, and large IT programmes in a separate table that is not added to the total. Three contractors received 74.0% of the main total. Of 23 tenders with a published bidder count, 17 had a single bidder. The repo also covers 24 downloadable resources and their licences, 34 foreign government programmes with cost-per-hour estimates, and 24 open-source corpus projects. Every figure cites a reference ID in `data/references.json`, which points to a snapshot taken on 2026-12-20 in `trace/snapshots/` with its sha256 in `trace/fetch-log.jsonl`. An independent Codex review failed stages 1 and 2. Fixes are in progress. Data is CC BY 4.0 and code is MIT.
