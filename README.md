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

- **主案 27 件，合計 300,684,017 元。** 其中 25 件是決標金額，合計 226,688,051 元。另 2 件是教育部委辦的合約金額，合計 73,995,966 元。資料檔是 `data/contracts.json`。25 件已對到決標公告或決算原件。C10 與 C13 兩件的金額只對到民間採購公報網的年度清單，標為 partial，金額來源寫在 `amount_ref` [TW-60][TW-61]。
- **只看語料與資料庫，是 25 件、257,564,017 元。** 主案裡有 2 件原語會族語 AI 案，含模型訓練。網站提供「全部 27 件」與「僅語料與資料庫 25 件」兩種口徑切換。
- **依決標機關分，客委會最多。** 資料檔是 `data/contracts.json` 的 `awarding_unit` 欄。國教院隸屬教育部，兩者合計 89,152,217 元。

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
- **多數案子只有一家投標。** 27 件扣掉 2 件委辦與 2 件查不到投標家數的案子，剩 23 件有決標公告，其中 17 件只有一家投標。超過一家投標的只有 C01、C06、C12、C16、C20、C21 [TW-01][TW-06][TW-12][TW-16][TW-20][TW-21]。這個數字出自 `research/01-taiwan-contracts/notes.md`，Codex 查核時重算過，結果相同。
- **可商用的語音語料要簽約付費，而且都禁止轉授權。** `data/resources.json` 收錄 24 筆可下載或可申請的資源。8 筆標為可商用，其中 R23 客語語料庫只有文字，沒有音檔。1 筆是開放權重模型，7 筆限非商用，8 筆的授權條件需要再確認 [TWR-01][TWR-02][TWR-45]。
- **國際上，同時公開預算與時數的政府案例很少。** `data/international.json` 收錄 21 個國家或地區的 40 筆紀錄。在本次找到的案例裡，能用政府金額除以時數的只有三個。荷蘭與法蘭德斯的 CGN 計畫總預算 490 萬歐元，做出 800 小時全標註語料，約每小時 216,825 元 [INTL-64][INTL-99]。日本 COJADS 以科研費除以公開時數，約每小時 103,935 元 [INTL-26]。澳洲 AusTalk 以補助額除以設計錄音量，約每小時 4,637 元 [INTL-47][INTL-48]。本次搜尋範圍有限，不代表其他國家沒有這類資料。
- **每小時成本差兩個數量級，因為量的東西不一樣。** 只買英語人工轉寫，約每小時 1,500 到 6,000 元 [INTL-87][INTL-92][INTL-93][INTL-83]。自己錄音再轉寫，商業報價約 7,448 元 [INTL-89]。韓國 AI Hub 慶尚道方言案用全類型單價帶除以目標時數，推估每小時 11,115 到 16,055 元，信心低 [INTL-01][INTL-06][INTL-09]。這些都是推估，算式與限制寫在 `research/02-international-budgets/notes.md`。
- **臺灣案子的每小時數字只能看數量級。** 合約金額除以機關自報的時數。教育部台語語料庫約 10,430 元 [TW-05][TW-59]。文化部馬祖語約 353,216 元，第 3 期還在履約 [TW-22][TW-23][TW-24][TW-54]。客委會語音資料庫有三個時點的累計時數可當分母，結果差一倍以上，見下表。分子都含平台、維運與其他工作，不是錄音單價。

  | 分子（決標金額） | ÷ 976 小時（2023 年累計）[TW-52] | ÷ 1,176 小時（2024 年 8 月累計）[TW-52] | ÷ 2,146 小時（2025 年決算累計）[TWR-96] |
  |---|---:|---:|---:|
  | 四案合計 124,650,000 [TW-01][TW-02][TW-03][TW-04] | 127,715 | 105,995 | 58,085 |
  | 三件語音資料庫案 115,400,000 [TW-01][TW-03][TW-04] | 118,238 | 98,129 | 53,774 |
  | 2021 與 2023 年兩件建置案 86,800,000 [TW-01][TW-03] | 88,934 | 73,810 | 40,447 |

  2026 年決標的第四案 28,600,000 元在 2025 年底還沒開始履約，放進分子會提高比值 [TW-04]。兩份研究筆記現在都列這三個分母。
- **開源專案沒有一個能算出可辯護的每小時成本。** `data/oss_cases.json` 收錄 24 個案例，`cost_per_hour_twd_est` 全部是 null。有 2 個案例另列計畫層級的比值，放在 `ratio_twd_per_hour`，並在 `ratio_label` 說明它不是成本。芬蘭 Lahjoita puhetta 的比值約 982 元，是 2020 年預算除以 2021 年時數 [OSS-21][OSS-22]。Common Voice 東非計畫的比值約 125,100 元，是整筆經費除以單一語言時數 [OSS-03][OSS-05]。
- **付給錄音者的錢可以直接比。** 原語會族語 AI 翻譯計畫付錄音者每完成 60 分鐘音檔 2,500 元 [TW-51]。瑞士 STT4SG-350 的參與者報酬約每錄音小時 2,793 到 5,333 元 [OSS-58]。這兩個數字都只是報酬，不含招募、品管與轉寫。
- **Codex 獨立查核：臺灣兩個階段「有條件通過」。** 臺灣標案與臺灣資源各經四輪查核，第一輪分別列出 30 與 50 個問題，第四輪判定有條件通過。開源與國際兩個階段第二輪仍不通過，修正後的第三輪判定正在執行。細節見〈品質流程〉。

## 如何重新檢視一個數字

以主案 C01「建置臺灣客語語音資料庫」29,000,000 元為例。

1. 在網站上找到這個數字旁的引用編號，例如 `[1]`。點下去會展開頁尾參考資料並跳到那一項。那一項寫出來源 ID `TW-01`，並附原始網址與「存檔」連結。
2. 在 `data/contracts.json` 找 `"id": "C01"`。`refs` 列出這筆紀錄用到的全部來源。`award_ref` 是決標公告的來源，這裡是 `TW-01`。金額另有來源時寫在 `amount_ref`，例如 C10 與 C13。
3. 在 `data/references.json` 找 `"ref": "TW-01"`。`url` 是政府電子採購網的 g0v 鏡像 API，`quote` 是作者摘錄的原文，`snapshot` 是 `trace/snapshots/TW-01.json`。`quote` 是作者寫的，不是證據。證據是下一步的快照。
4. 如果那一筆有 `alias_of` 欄位，表示同一個網址被兩個研究小組各給了一個 ID。`alias_of` 指向的是正式 ID，以它為準。網站只替正式 ID 編號，參考資料寫「亦作」列出別名。
5. 打開快照，確認機關、案號、得標廠商、金額。HTML 與 PDF 快照旁邊有同名的 `.txt` 文字檔，可以直接 `grep -F`。JSON 快照裡的中文以 `\u` 跳脫，要先解碼再搜尋：

   ```bash
   python3 -m json.tool --no-ensure-ascii trace/snapshots/TW-01.json \
     | grep -E '華碩雲端|總決標金額|標案案號'
   ```

6. 確認快照沒有被改過。`trace/fetch-log.jsonl` 記錄每次抓取的時間、HTTP 狀態碼、檔案大小與 sha256。同一個 ID 抓過不只一次時，以最後一筆為準：

   ```bash
   grep '"ref": "TW-01"' trace/fetch-log.jsonl | tail -1
   shasum -a 256 trace/snapshots/TW-01.json
   # 兩個 sha256 應為 782c83fc85d77c1826fba19f720849d4aa8091660295c8d4db9942dc99c5efad
   ```

7. 想看原網站現在的樣子，打開 `url`。原網站之後改版或下架，快照仍保留 2026-12-20 讀到的內容。

## 自己重算本頁數字

下面的指令只讀檔，不改任何東西。在 repo 根目錄執行。

```bash
# 主案件數、總額、決標與合約分計、僅語料與資料庫口徑
python3 -c "
import json; C=json.load(open('data/contracts.json'))
print(len(C), sum(c['amount_twd'] for c in C))
for b in ('決標','合約'): print(b, sum(c['amount_twd'] for c in C if c['basis']==b))
D=[c for c in C if c['category']=='語料與資料庫']; print('語料與資料庫', len(D), sum(c['amount_twd'] for c in D))"

# 依決標機關
python3 -c "
import json,collections; d=collections.Counter(); n=collections.Counter()
for c in json.load(open('data/contracts.json')): d[c['awarding_unit']]+=c['amount_twd']; n[c['awarding_unit']]+=1
[print(k,n[k],v) for k,v in d.most_common()]"

# 承包單位排名、前 N 名占比
python3 -c "
import json; print(json.load(open('data/contractors_summary.json'))['top_n_share'])
[print(k['contractor'],k['contract_count'],k['total_twd'],k['share_of_main_total']) for k in json.load(open('data/contractors.json')) if k['contract_count']]"

# 客委會每小時比值的三個分母
python3 -c "
for n in (124650000,115400000,86800000): print(n,[round(n/d) for d in (976,1176,2146)])"

# 資源授權分類、國際與開源筆數、開源比值
python3 -c "
import json,collections
print(collections.Counter(r['licence_class'] for r in json.load(open('data/resources.json'))))
I=json.load(open('data/international.json')); print(len(I), len({i['country'] for i in I}), collections.Counter(i['open_access'] for i in I))
O=json.load(open('data/oss_cases.json')); print(len(O), [(o['id'],o['ratio_twd_per_hour']) for o in O if o.get('ratio_twd_per_hour')])"

# 來源、別名、抓取紀錄、快照檔數
python3 -c "
import json,collections
R=json.load(open('data/references.json')); print(len(R), sum(1 for r in R if r.get('alias_of')))
L=[json.loads(l) for l in open('trace/fetch-log.jsonl') if l.strip()]
print(len(L), len({d['ref'] for d in L}), collections.Counter(d['http_status'] for d in L))"
ls trace/snapshots | wc -l

# 前一版 24 件的總額
python3 -c "
import csv; print(sum(int(r['金額新臺幣元']) for r in csv.DictReader(open('raw/source-site/contracts.csv',encoding='utf-8-sig'))))"
```

撰寫本文時（2026-12-20），結果如下。研究小組修正時這些數字會變，以指令結果為準。

| 項目 | 數量 |
|---|---:|
| `data/references.json` 來源 ID | 381 |
| 其中帶 `alias_of` 的別名 | 20 |
| `trace/fetch-log.jsonl` 行數 | 415 |
| 抓取紀錄涵蓋的 ID | 391 |
| `trace/snapshots/` 檔案數，含 `.txt` 文字檔 | 732 |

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
│   ├── excluded_items.json      另列項目 17 筆，不計入總額，每筆寫明 exclusion_reason
│   ├── contractors.json         依承包單位彙整，由 tools/build_contractors.py 產生
│   ├── contractors_summary.json 承包集中度摘要，同上產生
│   ├── resources.json           可下載或可申請的語料與模型 24 筆，含授權分類與費用
│   ├── budget_plan.json         國家語言整體發展方案兩期的經費需求 20 列，單位萬元
│   ├── moe_settlement.json      教育部委辦案的決算實現數 7 列
│   ├── settlement_other.json    客委會、文化部、原民會、司法院等其他決算數 21 列
│   ├── international.json       各國政府語音語料預算與每小時推估 40 筆
│   ├── oss_cases.json           國外開源語料案例 24 個，經費、人力、方法與比值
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
│   ├── COORDINATOR-LOG.md       協調者紀錄：各階段、Codex 輪次、裁決與未解缺口
│   └── stage*-codex.md          Codex 每一輪的查核報告（.raw 執行紀錄不入庫）
├── tools/                       見下方〈重跑工具〉
├── site/                        Astro 網站，見 site/README.md 與 site/DESIGN.md
└── raw/source-site/             前一版網站的原文、清單 CSV 與開發者指南 PDF
```

## 資料檔與授權

欄位定義在 `data/SCHEMA.md`，標案欄位的驗收條件在 `research/CONTRACTOR_REQUIREMENT.md` 第 3 節。所有金額是整數新臺幣元，只有 `budget_plan.json` 是萬元。每筆紀錄都有 `refs` 陣列，指向 `data/references.json` 的 ID。

幾個容易誤讀的欄位：

- `contracts.json` 的 `contractor` 照決標公告原文，可能含英文名。網站顯示 `contractor_display`。
- `contracts.json` 的 `award_ref` 是決標公告的來源，`amount_ref` 是金額另有出處時的來源。
- `contracts.json` 的 `period_estimated` 為 true 時，履約期間是公告上的預估值，不是實際完成日。
- `budget_plan.json` 的 `plan` 是方案期別，值為 `111-115（2022–2026）` 或 `116-120（2027–2031）`。
- `international.json` 的 `open_access` 有 `yes`、`partial`、`no`、`unknown` 四種值。`unknown` 表示快照裡找不到授權條件。
- `oss_cases.json` 的 `cost_per_hour_twd_est` 只放有來源支撐的成本。計畫經費除以時數放在 `ratio_twd_per_hour`，說明在 `ratio_label`。付給錄音者的報酬放在 `participant_pay_per_recorded_hour`。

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
| 客委會臺灣客語語料庫 | 5 | 91,010,000 | 書面與口語混合語料，錄音與標註的金額拆不出來 [TW-43][TW-29][TW-30][TW-31][TW-32] |
| 臺灣手語語料庫與公視氣象手語 | 4 | 30,694,667 | 手語語料是影像，不是語音 [TW-38][TW-39][TW-40][TW-41] |
| 教育部台語語音輸入法 APP | 2 | 27,410,000 | 語音辨識應用，不是語料建置 [TW-42][TW-05] |
| 數產署數位產業跨域軟體基盤系統 | 2 | 893,773,000 | 母案涵蓋多項建設，語音部分拆不出來 [TW-34][TW-58] |

司法院中文語音辨識計畫是決算實現數，放在 `settlement_other.json` [TW-35]。

**匯率用一張表。** 外幣一律以 2026-12-20 的新臺幣基準匯率換算。國際研究用 [INTL-99]，取三位有效數字。開源研究用同一時間的 [GEN-06]。歷年金額沒有調整物價，舊案例的新臺幣數字只能看數量級。

**比值不是成本。** 計畫層級的經費除以時數，只稱「比值」，和有來源支撐的每小時成本分欄呈現。網站也分開畫。

**為什麼總額是 3.01 億，前一版是 2.88 億。** 前一版 24 件合計 287,695,504 元，本次逐件重查，24 件沒有一件需要改金額。本次範圍從 2019 年起算，新增三件，合計 12,988,513 元：

| 新增 | 金額（元） | 來源 |
|---|---:|---|
| C25 教育部閩南語語音語料庫建置計畫，國立臺北科技大學，2019 | 9,995,966 | [TW-33] |
| C26 國教院電視台華語口語節目語音檔，2019 | 1,560,000 | [TW-62] |
| C27 國教院電視台華語口語節目語音檔，2020 | 1,432,547 | [TW-63] |

287,695,504 加 12,988,513 等於 300,684,017。

## 品質流程

**分階段產出。** 每個階段完成就 commit 一次，交給 Codex 查核，作者依報告修正後再 commit。commit 訊息以 `stage N` 標示，用 `git log --oneline` 可以看到完整順序：

| 階段 | 內容 | 主要 commit |
|---|---|---|
| 0 | 存下前一版網站原文與研究規則 | `56628f4` |
| 工具與規則 | 來源合併、機械式引用檢查、Codex 查核腳本、標案必填欄位、承包統計程式 | `8e3f0a7`、`c2996dc`、`6f00d57` |
| 1 臺灣標案 | 27 件主案與另列項目，四輪修正 | `d6e6760`、`6bf7a77`、`aa26c89`、`278bd39`、`e748008`、`164064c` |
| 2 臺灣資源與預算決算 | 24 筆資源、方案兩期、決算，修正多輪 | `713a84b`、`2c02c27`、`61d4c6a`、`6ca2f03`、`ddb1954`、`93ebc5f` |
| 3 網站 | Astro 網站、誰承包、口徑切換、甜甜圈圖、捲動修正 | `f5ae20f`、`a01fe38`、`80eac2e`、`1b0f624` |
| 4 開源案例 | 24 個案例，比值與成本分欄 | `b889838`、`209f67f`、`773371e` |
| 5 國際預算 | 40 筆紀錄、每小時成本基準 | `0313340`、`d4da037`、`dea1086` |

**機械檢查。** `tools/verify_citations.py` 檢查四件事。資料檔用到的每個 ID 都要在 `references.json`。每個快照檔都要存在，沒有快照的要寫原因。`notes.md` 裡每個 `[ID]` 都要查得到。有金額的紀錄，金額數字要出現在引文裡。撰寫本文時，結果是 381 個來源、0 個硬錯誤、0 個警告。`tools/build_contractors.py --strict` 檢查標案必填欄位，結束代碼為 0。

**Codex 跨模型查核。** `tools/codex_verify.sh` 請另一個模型家族的 Codex（OpenAI gpt-6.3-astra）唯讀開啟每份快照，對照每個數字與名稱。它被要求查證快照本身，不採信作者寫的 `quote`。每一輪報告都在 `review/`：

| 階段 | 輪次 | 結論 | 報告檔 |
|---|---|---|---|
| 1 臺灣標案 | 1 | 不通過，30 個問題 | `review/stage1-taiwan-contracts-codex.md` |
| | 2 | 不通過 | `review/stage1b-taiwan-contracts-recheck-codex.md` |
| | 3 | 不通過，剩 4 個阻擋問題 | `review/stage1c-taiwan-contracts-final-codex.md` |
| | 4 | 有條件通過 | `review/stage1d-taiwan-contracts-verdict-codex.md` |
| 2 臺灣資源與預算決算 | 1 | 不通過，50 個問題 | `review/stage2-taiwan-resources-codex.md` |
| | 2 | 不通過 | `review/stage2b-taiwan-resources-recheck-codex.md` |
| | 3 | 不通過，剩 5 個阻擋問題 | `review/stage2c-taiwan-resources-final-codex.md` |
| | 4 | 有條件通過 | `review/stage2d-taiwan-resources-verdict-codex.md` |
| 3 網站 | 無 | 未做 Codex 內容查核，數字在建置時由 `data/` 算出 | 無 |
| 4 開源案例 | 1 | 不通過 | `review/stage4-opensource-cost-codex.md` |
| | 2 | 不通過 | `review/stage4b-opensource-cost-recheck-codex.md` |
| | 3 | 有條件通過（6/8 阻擋項解除，5 項必修交作者） | `review/stage4c-opensource-cost-verdict-codex.md` |
| | 4 | 有條件通過（5 項必修全部結案；剩低嚴重度引文補強） | `review/stage4d-opensource-cost-final-codex.md` |
| 5 國際預算 | 1 | 不通過 | `review/stage5-international-codex.md` |
| | 2 | 不通過 | `review/stage5b-international-recheck-codex.md` |
| | 3 | 不通過（8 個阻擋項中 7 個解除；9 項欄位層級問題交作者） | `review/stage5c-international-verdict-codex.md` |
| | 4 | 不通過（5 項結案、4 項部分修正；7 項欄位層級問題再交作者，待第 5 輪確認） | `review/stage5d-international-final-codex.md` |

「有條件通過」表示阻擋問題已解除，但報告仍列出刊前要改的地方。第一階段剩下的是 C10、C13 沒有單一快照同時含機關、廠商與金額，以及搜尋統計與引文措辭，後兩項在 `164064c` 修正。第二階段剩下授權分類措辭與司法院決標日期兩處，在 `93ebc5f` 修正。這兩次修正還沒有再經 Codex 確認。

**協調者紀錄。** [`review/COORDINATOR-LOG.md`](review/COORDINATOR-LOG.md) 記錄每個階段由哪個 agent 負責、Codex 跑了幾輪、協調者做了哪些裁決，以及還沒解決的缺口。範圍、機關歸類、個人受款者去名、比值與成本分欄等決定都寫在那裡。

**已知問題與資料缺口。** 每份 `notes.md` 結尾都有「資料缺口」與「可能的錯誤」兩節。主要的幾項：

- C10 與 C13 沒有取得政府電子採購網原始決標公告，金額依賴民間清單，維持 partial [TW-60][TW-61]。
- 教育部兩件委辦只有決算的合約金額，沒有合約本文與驗收報告 [TW-05][TW-33]。
- 客委會四筆協議變更是否可與原契約相加，沒有結算資料可確認。
- 關鍵字普查只查採購網案名。以補助或委辦進行、案名不含關鍵字的案子會漏掉。
- 客委會語音時數有 300、396、2,146 小時等多種說法，來源各不相同 [TWR-02][TWR-05][TWR-96]。
- 教育部 6,136 小時台語語料沒有公開申請入口，也不知道和 TAT_MOE 的 208 小時是否重疊 [TWR-38][TWR-07]。
- Common Voice 臺灣語料的下載條款存不到快照，授權標為需確認。
- 日本 CSJ、新加坡 NSC、芬蘭 Lahjoita puhetta 的預算，以及韓國各語音資料集的單案金額，公開文件都沒有寫。
- Mozilla 基金會對 Common Voice 的年度支出查不到。
- 研究途中四個研究 agent 的 WebSearch 額度都用完，後半段改用 WebFetch、curl 與 headless 瀏覽器查證，可能漏掉新聞類旁證。
- 抓取紀錄裡有 12 次 HTTP 429、10 次 404、8 次 403。多數之後重抓成功，404 的查詢結果也存成快照。TWR-37、OSS-09、OSS-59 三個來源沒有可用快照，原因寫在各自的 `snapshot_note`。

## 在本機重建與部署

網站需要 Node 22 以上。

```bash
cd site
npm ci
npm run build    # prebuild 先把 ../data/*.json 複製到 public/data/，產生 contracts.csv
npm run verify   # 起臨時伺服器，檢查章節、合計數、CSV、404、引用編號順序
npm run preview  # http://localhost:4321
```

`npm run verify` 在找得到 Playwright 與 Chromium 時，會用桌機與手機兩種寬度實際開頁，檢查頁面能捲到底、點引用會展開參考資料並落在該筆、深連結落在該節。找不到 Playwright 時會印 `SKIP`，手動檢查步驟寫在 `site/README.md`。引用編號在 `npm run build` 之後才會出現，`npm run dev` 只會顯示 `[?]`。

網站部署在 Cloudflare Workers static assets，設定在 `site/wrangler.jsonc`。`cf` CLI 不支援舊版 Pages，所以直接部署 `dist`。先用 `cf` 登入，再執行：

```bash
cd site && npm run build && cf deploy ./dist
```

網站有這些互動：決標機關與承包單位類型的甜甜圈圖、主案口徑切換（全部 27 件或僅語料與資料庫 25 件）、可折疊的參考資料、依決標機關或上層機關檢視。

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
- `contractor`：得標單位法定全名，照公告原文。查不到寫 `null`，並在 `contractor_note` 寫查過哪些網站與關鍵字。
- `contractor_type`：大學、公司、法人、研究機構、其他。
- `tender_no`：案號。沒有案號的委辦案在 `notes` 說明。
- `award_date`、`year`、`amount_twd`、`basis`（決標或合約）。
- `award_ref`：決標公告的來源 ID，而且要在 `refs` 裡、要有快照。金額來自別的文件時，另填 `amount_ref`。

流程是先用 `tools/snap.sh` 存快照，把來源加進對應資料夾的 `sources.jsonl`，再改資料檔，最後跑 `merge_references.py`、`build_contractors.py --strict` 與 `verify_citations.py`。三個都通過再送 pull request。

## 致謝與免責

前一版網站的清單是本次查核的起點。標案資料透過 g0v 標案瀏覽鏡像 API 讀取政府電子採購網。研究、程式與文字由 Claude（Anthropic）多個 agent 協作完成，Codex（OpenAI）獨立查核，專案負責人決定範圍與取捨。

本 repo 是獨立的資料整理，不是任何機關的公告。授權條件、費用、申請方式以申請當時機關或發行單位的有效文件為準。快照只代表 2026-12-20 讀到的內容。

## English summary

This repository asks how much Taiwan's government spent on speech corpora from 2019 to 2026, who received the money, and what developers can download today. It lists 27 main contracts worth NT$300,684,017 in award or contract value and names every awarding agency and contractor. Related items such as contract amendments, sign-language corpora, and large IT programmes sit in a separate table that is not added to the total. Three contractors received 74.0% of the main total. Of 23 tenders with a published bidder count, 17 had a single bidder. The repo also covers 24 downloadable resources and their licences, 40 foreign government records with cost-per-hour estimates, and 24 open-source corpus projects. Every figure cites a reference ID in `data/references.json`. That ID points to a snapshot taken on 2026-12-20 in `trace/snapshots/`, with its sha256 in `trace/fetch-log.jsonl`. An independent Codex review passed the two Taiwan stages with conditions after four rounds. Final rounds for the international and open-source stages are running. Data is CC BY 4.0 and code is MIT. The site is at https://taiwan-speech-ledger.miblue119.workers.dev.
