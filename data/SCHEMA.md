# Data schemas (site reads these files; research agents write them)

All money in integer 新臺幣元 unless stated. All files are UTF-8 JSON arrays unless stated.
Every record carries `refs: ["TW-01", ...]` pointing at IDs in `data/references.json`.

## contracts.json  (主案，納入總計)
{ "id":"C01", "agency_short":"客委會", "awarding_unit":"客家委員會", "year":2021,
  "title":"建置臺灣客語語音資料庫", "tender_no":"110394030", "amount_twd":29000000,
  "basis":"決標|合約", "category":"語料與資料庫|族語 AI",
  "contractor":"國立陽明交通大學", "contractor_type":"大學|公司|法人|研究機構|其他", "contractor_note":null,
  "period":"2021-xx ~ 2023-xx or null", "deliverables":"成果一兩句（有來源）", "language":"客語",
  "verified":"verified|partial|unverified", "notes":"", "refs":["TW-01","TW-02"] }

## excluded_items.json  (另列，不納入總計) — same fields + "exclusion_reason"

## resources.json  (找語料／開發者指南)
{ "id":"R01", "name":"客委會 HAT", "holder":"客家委員會／計算語言學學會", "language":"客語",
  "hours":976, "content":"...", "licence_class":"commercial|open-weights|noncommercial|unclear",
  "fee":"3 組 ASR 共 3,000 元", "restrictions":"...", "links":[{"label":"公司表","url":"..."}], "refs":[...] }

## budget_plan.json   rows of 國家語言整體發展方案 經費需求 (unit 萬元)
{ "agency":"客委會", "item":"臺灣客語語音資料庫", "y2022":1500,"y2023":2000,"y2024":1500,"y2025":1500,"y2026":1500,"total":8000, "refs":[...] }

## moe_settlement.json  rows of 決算實現數
{ "programme":"陽明交大／閩南語語料庫建置", "year":2023, "field":"年度實現數", "amount_twd":18500000, "doc":"112 決算 p.78", "refs":[...] }

## international.json
{ "id":"I01", "country":"韓國", "programme":"AI Hub 음성 데이터 (데이터댐)", "body":"NIA / 과기정통부",
  "period":"2020-2023", "amount_original":"...", "currency":"KRW", "amount_twd_approx":0, "fx_note":"",
  "scope":"幾小時、哪些語言/方言、是否含標註", "hours":null, "cost_per_hour_twd_est":null, "derivation":"算式",
  "open_access":"yes|partial|no", "access_terms":"...", "confidence":"high|medium|low", "refs":[...] }

## oss_cases.json
{ "id":"O01", "name":"Mozilla Common Voice", "org":"Mozilla Foundation", "languages":"...", "hours":0,
  "funding_amount_original":"...", "currency":"USD", "funding_twd_approx":0, "funders":"...",
  "effort":"人時 / FTE / 志工人數（有來源）", "method":"crowdsourced|paid recording|found data|mixed",
  "licence":"CC0", "cost_per_hour_twd_est":null, "derivation":"算式", "confidence":"...", "refs":[...] }

## contractors.json  (統計：誰承包)
{ "contractor":"國立陽明交通大學", "contractor_type":"大學", "contracts":["C05"], "total_twd":64000000,
  "agencies":["教育部"], "share_of_main_total":0.22, "refs":[...] }

## references.json  (merged from every research/*/sources.jsonl; the site renders this as 參考資料)
{ "ref":"TW-01", "title":"...", "publisher":"...", "url":"...", "date_published":null, "accessed":"2026-12-20",
  "language":"zh-TW", "type":"tender", "quote":"...", "snapshot":"trace/snapshots/TW-01.html", "confidence":"high" }
