# Research conventions (all agents must follow)

Goal: every number, name and claim that ends up on the website must trace back to a primary
source that a reader can open, and to a snapshot in this repo that proves what the source said
on the day we read it.

## 1. Reference IDs
- Each distinct source gets an ID: `TW-01`, `TW-02`, ... (Taiwan contracts/budget),
  `INTL-01`, ... (foreign government corpus budgets), `OSS-01`, ... (open-source corpus-building cases),
  `GEN-01`, ... (general cost benchmarks: transcription rates, labour rates, etc).
- Never reuse an ID for a different URL. One URL may be cited many times under the same ID.

## 2. Snapshot every source you cite
    tools/snap.sh <REF-ID> "<url>" "<short note>"
This writes `trace/snapshots/<REF-ID>.<ext>` (+ `.txt` extraction) and appends to `trace/fetch-log.jsonl`.
If a site blocks curl, say so in `sources.jsonl` (`"snapshot": null, "snapshot_note": "..."`) and
quote the exact passage you read with WebFetch.

## 3. sources.jsonl (one line per reference, in your research folder)
```json
{"ref":"INTL-03","title":"...","publisher":"...","url":"...","date_published":"YYYY-MM-DD or null",
 "accessed":"2026-12-20","language":"ja","type":"official|news|paper|dataset|tender|budget-doc|blog",
 "quote":"the exact sentence(s) that support the claim, verbatim, in the source language",
 "claim":"what we use this source to support, in plain Traditional Chinese",
 "currency":"JPY","amount_original":"...", "amount_twd_approx": 0, "fx_note":"rate and date used",
 "confidence":"high|medium|low","snapshot":"trace/snapshots/INTL-03.html"}
```

## 4. notes.md (your narrative findings)
- Written in Traditional Chinese (臺灣用語), plain words, no AI filler.
- Every sentence that carries a fact ends with a citation marker like `[INTL-03]`; several: `[INTL-03][INTL-04]`.
- Distinguish clearly: **預算編列 (planned)**, **決標/合約 (contracted)**, **決算/實際支出 (spent)**.
- Where you convert currency, state the rate and date once in a "匯率" section and use it consistently.
- Where a number is an estimate or derived (e.g. cost per hour = budget / hours), show the arithmetic
  and label it 推估. Follow the pstack principle "explain the number": say what the number can and
  cannot be measuring.
- End with a section `## 資料缺口` listing what you could not find, and `## 可能的錯誤` listing where
  you are least sure.

## 5. decisions.tsv
Use `tools/log.sh research/<your-folder>/decisions.tsv <phase> <decision> <why> <evidence> <result>`
for each fork, pivot, dead end or checkpoint. Not every action.

## 6. Honesty rules
- Never invent a number. If a source gives a range, keep the range.
- If a secondary source (news, blog) quotes a primary source, try to find and cite the primary.
- If two sources disagree, record both and say which you trust and why.
- Do not cite a page you did not actually open.

## 7. 標案必填欄位（使用者明確要求，缺一不可）
每一筆政府標案／委辦案在 `data/contracts.json`、`data/excluded_items.json` 與 notes.md 中都必須附上：
- **決標機關 / 招標單位 (awarding_unit)**：完整機關名稱，例如「客家委員會」、「國家教育研究院」、「財團法人原住民族語言研究發展基金會」。
- **得標廠商 / 承包單位 (contractor)**：完整名稱（公司、大學、法人）。查不到時寫 `null` 並在 `contractor_note` 說明查了哪裡、為何查不到。不得猜測。
- 來源：決標公告頁（政府電子採購網 web.pcc.gov.tw、ezbid、taiwanbuying、twtools 等）要 snapshot 存檔。
這些欄位會另外被一個 agent 用來統計「誰承包了多少」。
