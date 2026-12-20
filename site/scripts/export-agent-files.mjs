// Generate agent-readable files from ../data/*.json into public/:
//   llms.txt        llmstxt.org v2.1 index (H1, blockquote, H2 link lists)
//   index.md        clean Markdown rendering of the whole report (the page's .md mirror)
//   llms-full.txt   same content as index.md, for tools that look for this name
//   dataset.jsonld  schema.org Dataset with one DataDownload per data file
//   sitemap.xml     single-page sitemap plus the data files
// Every number is computed from data/; nothing is hard-coded. Run after export-data.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = path.resolve(SITE, '..', 'data');
const PUB = path.join(SITE, 'public');
const ORIGIN = 'https://taiwan-speech-ledger.miblue119.workers.dev';
const REPO = 'https://github.com/MIBlue119/taiwan-speech-corpus-ledger';
const LICENSE = 'https://creativecommons.org/licenses/by/4.0/';
const TITLE = '台灣語音語料，政府投入多少？';
const BUILD_DATE = new Date().toISOString().slice(0, 10);

const load = (name) => {
  const p = path.join(DATA, `${name}.json`);
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : null;
};
const contracts = load('contracts') ?? [];
const excluded = load('excluded_items') ?? [];
const resources = load('resources') ?? [];
const budgetPlan = load('budget_plan') ?? [];
const moe = load('moe_settlement') ?? [];
const settlementOther = load('settlement_other') ?? [];
const intl = load('international') ?? [];
const oss = load('oss_cases') ?? [];
const contractors = load('contractors') ?? [];
const summary = load('contractors_summary');
const references = load('references') ?? [];

// ---- formatting (mirrors site/src/lib/format.ts)
const nf = new Intl.NumberFormat('en-US');
const fmtInt = (n) => (n === null || n === undefined || Number.isNaN(n) ? '—' : nf.format(Math.round(n)));
const fmtTwd = (n) => {
  if (n === null || n === undefined || Number.isNaN(n)) return '—';
  const a = Math.abs(n);
  if (a >= 1e8) return `${(n / 1e8).toFixed(2)} 億`;
  if (a >= 1e4) { const w = n / 1e4; return `${Number.isInteger(w) ? nf.format(w) : w >= 100 ? nf.format(Math.round(w)) : w.toFixed(1)} 萬`; }
  return `${nf.format(Math.round(n))} 元`;
};
const pct = (x, d = 0) => `${(x * 100).toFixed(d)}%`;
const cell = (v) => (v === null || v === undefined || v === '' ? '—' : String(Array.isArray(v) ? v.join('、') : v).replace(/\|/g, '\\|').replace(/\s*\n+\s*/g, ' ').trim());
const table = (head, rows) => [`| ${head.join(' | ')} |`, `| ${head.map((h) => (/^(金額|件數|時數|約新臺幣|實現數|五年合計|占比|20\d\d)/.test(h) ? '---:' : '---')).join(' | ')} |`, ...rows.map((r) => `| ${r.map(cell).join(' | ')} |`)].join('\n');
const sum = (xs) => xs.reduce((a, c) => a + (c.amount_twd || 0), 0);
const uniq = (xs) => [...new Set(xs)];
const refsOf = (rows) => uniq(rows.flatMap((r) => r.refs ?? []));

const LICENCE_LABEL = { commercial: '可商用', 'open-weights': '開放權重', noncommercial: '非商用', unclear: '待確認' };
const VERIFIED_LABEL = { verified: '已核對', partial: '部分核對', unverified: '待查證' };
const OPEN_LABEL = { yes: '開放', partial: '部分開放', no: '不開放' };
const CONF_LABEL = { high: '高', medium: '中', low: '低' };
const AGENCY_FULL = { 客委會: '客家委員會', 教育部: '教育部', 國教院: '國家教育研究院', 原語會: '財團法人原住民族語言研究發展基金會', 文化部: '文化部', 數產署: '數位發展部數位產業署', 司法院: '司法院', 原民會: '原住民族委員會', 公視: '財團法人公共電視文化事業基金會' };

// ---- citations: numbered by first appearance in this document; aliases resolve to canonical IDs
const refIndex = new Map(references.map((r) => [r.ref, r]));
const canonical = (ref) => { let cur = ref; for (let i = 0; i < 5; i++) { const nx = refIndex.get(cur)?.alias_of; if (!nx || nx === cur || !refIndex.has(nx)) return cur; cur = nx; } return cur; };
const order = new Map();
const cite = (refs, max = 99) => {
  const ns = uniq((refs ?? []).map(canonical)).slice(0, max).map((r) => { if (!order.has(r)) order.set(r, order.size + 1); return order.get(r); });
  return ns.length ? ns.map((n) => `[${n}]`).join('') : '';
};

// ---- parent agency map (same derivation as site/src/lib/data.ts parentAgencyMap)
const agOf = new Map(contracts.map((c) => [c.id, c.agency_short]));
const parentMap = new Map();
for (let changed = true; changed;) {
  changed = false;
  for (const r of contractors) {
    const ags = uniq(r.contracts.map((id) => agOf.get(id)).filter(Boolean));
    const unresolved = ags.filter((a) => !parentMap.has(a));
    const used = new Set(ags.filter((a) => parentMap.has(a)).map((a) => parentMap.get(a)));
    const remaining = (r.parent_agencies ?? []).filter((p) => !used.has(p));
    if (unresolved.length === 1 && remaining.length === 1) { parentMap.set(unresolved[0], remaining[0]); changed = true; }
  }
}
const parentOf = (a) => parentMap.get(a) ?? a;
const groupBy = (rows, key) => {
  const m = new Map();
  for (const r of rows) { const k = key(r); const e = m.get(k) ?? { key: k, rows: [], total: 0 }; e.rows.push(r); e.total += r.amount_twd || 0; m.set(k, e); }
  return [...m.values()].sort((a, b) => b.total - a.total);
};

// ---- derived numbers
const mainTotal = sum(contracts);
const corpus = contracts.filter((c) => c.category !== '族語 AI');
const ai = contracts.filter((c) => c.category === '族語 AI');
const years = contracts.map((c) => c.year).filter(Boolean);
const yMin = Math.min(...years), yMax = Math.max(...years);
const spansYears = (c) => { const ys = (c.period ?? '').match(/\b(20\d\d)\b/g); if (ys && ys.length >= 2 && ys[0] !== ys[ys.length - 1]) return true; const roc = c.title.match(/(\d{3})\s*[–-]\s*(\d{3})\s*年/); return !!roc && roc[1] !== roc[2]; };
const multiYear = contracts.filter(spansYears);
const nVerified = contracts.filter((c) => c.verified === 'verified').length;
const nPartial = contracts.filter((c) => c.verified === 'partial').length;
const plannedWan = budgetPlan.filter((r) => !/116\s*[-–]\s*120/.test(r.plan ?? '')).reduce((a, r) => a + (r.total || 0), 0);
const moeSpent = sum(moe);
const byParent = groupBy(contracts, (c) => parentOf(c.agency_short)).map((g) => { const ch = uniq(g.rows.map((c) => c.agency_short)); return { ...g, children: ch, label: ch.length > 1 || ch[0] !== g.key ? `${g.key}體系` : g.key }; });
const byAgency = groupBy(contracts, (c) => c.agency_short);
const byYear = groupBy(contracts, (c) => String(c.year)).sort((a, b) => a.key.localeCompare(b.key));
const display = (c) => c.contractor_display ?? c.contractor ?? '未查得';
const description = `逐筆核對 ${yMin}–${yMax} 年中央部會與原語會的語音語料採購與委辦合約（${contracts.length} 件主案合計約 ${fmtTwd(mainTotal)}），整理誰承包、開發者能申請什麼，並與其他國家及開源社群的做法比較。`;

// ---- Markdown report
const md = [];
md.push(`# ${TITLE}`, '');
md.push(`> ${description}`, '');
md.push(`- 網頁版：${ORIGIN}/`, `- 本文件：${ORIGIN}/index.md（同內容亦在 ${ORIGIN}/llms-full.txt）`, `- 原始資料與研究紀錄：${REPO}`, `- 授權：資料與文字採 CC BY 4.0（${LICENSE}），引用請註明「台灣語音語料帳本」並附網址`, `- 建置日：${BUILD_DATE}`, `- 金額單位：新臺幣元，除非另註「萬元」`, '');
md.push('本文件由 data/*.json 於建置時自動產生，數字與網頁版相同。表格只列重點欄位，完整欄位見下列 JSON 檔。引用編號 [n] 對應文末參考資料。', '');

md.push('## 01 總覽', '');
md.push(`主表收錄 ${contracts.length} 件與語音語料直接相關的主案，合計 ${fmtInt(mainTotal)} 元${cite(refsOf(contracts), 4)}。其中 ${corpus.length} 件是語料採集、典藏與資料庫（${fmtInt(sum(corpus))} 元），${ai.length} 件是以族語語音資料為基礎的 AI 應用（${fmtInt(sum(ai))} 元${ai.length ? `，${ai.map((c) => c.id).join('、')}` : ''}）${cite(refsOf(ai))}。${multiYear.length ? `有 ${multiYear.length} 件為跨年度合約，金額是整個履約期間的總價，不是單一年度支出。` : ''}`, '');
md.push('同一筆錢在公文裡有三種數字，回答不同問題，不能相加：', '');
md.push(table(['層次', '金額', '說明'], [
  ['預算編列（方案經費需求，111–115 年）', budgetPlan.length ? fmtTwd(plannedWan * 1e4) : '整理中', `《國家語言整體發展方案》2022–2026 年經費需求合計，含書面語料、手語與平台等非語音項目${cite(refsOf(budgetPlan.filter((r) => !/116\s*[-–]\s*120/.test(r.plan ?? ''))), 2)}`],
  ['決標／合約（本報告主表口徑）', fmtTwd(mainTotal), `${contracts.length} 件主案的決標金額或合約總價`],
  ['決算實現數（教育部）', moe.length ? fmtTwd(moeSpent) : '整理中', `教育部決算附冊可逐期核對的 ${uniq(moe.map((r) => r.programme)).length} 個計畫${cite(refsOf(moe), 3)}`],
]), '');

md.push('## 02 錢花在哪', '');
const top = byParent[0];
if (top) md.push(`依上層機關分組，${top.label}金額最高，${top.rows.length} 件合計 ${fmtInt(top.total)} 元，占全部主案的 ${pct(top.total / mainTotal)}${cite(refsOf(top.rows), 3)}。上層機關由 contractors.json 的 parent_agencies 推得${[...parentMap].filter(([a, p]) => a !== p).length ? `（${[...parentMap].filter(([a, p]) => a !== p).map(([a, p]) => `${a}歸入${p}`).join('，')}）` : ''}。`, '');
md.push('### 依上層機關', '');
md.push(table(['上層機關', '決標機關', '件數', '金額（元）', '占比'], byParent.map((g) => [g.label, g.children.map((c) => AGENCY_FULL[c] ?? c).join('、'), g.rows.length, fmtInt(g.total), pct(g.total / mainTotal, 1)])), '');
md.push('### 依決標機關', '');
md.push(table(['機關', '全銜', '件數', '金額（元）', '占比'], byAgency.map((g) => [g.key, AGENCY_FULL[g.key] ?? '—', g.rows.length, fmtInt(g.total), pct(g.total / mainTotal, 1)])), '');
md.push('### 依決標年', '');
md.push('年度為決標年或合約起始年，跨年合約整筆計入起始年，所以年度高峰不等於當年支出。', '');
md.push(table(['年度', '件數', '金額（元）'], byYear.map((g) => [g.key, g.rows.length, fmtInt(g.total)])), '');

md.push('## 03 誰承包', '');
if (summary) {
  md.push(`主案得標單位依性質分組如下${summary.unknown?.contract_count ? `；另有 ${summary.unknown.contract_count} 件得標廠商未查得（${fmtInt(summary.unknown.total_twd)} 元）` : '；所有主案的得標廠商都已核對到決標公告'}。前 1、3、5 名得標單位合占主案金額 ${['top1', 'top3', 'top5'].map((k) => pct(summary.top_n_share?.[k] ?? 0)).join('、')}。`, '');
  md.push(table(['類型', '單位數', '件數', '金額（元）', '占比'], summary.by_type.map((t) => [t.contractor_type, t.contractor_count, t.contract_count, fmtInt(t.total_twd), pct(t.share_of_main_total, 1)])), '');
}
md.push(table(['得標單位', '類型', '件數', '金額（元）', '占比', '機關', '案件', '來源'], contractors.filter((r) => r.contractor !== '未查得').sort((a, b) => b.total_twd - a.total_twd).map((r) => [r.contractor, r.contractor_type, r.contract_count ?? r.contracts.length, fmtInt(r.total_twd), pct(r.share_of_main_total, 1), r.agencies, r.contracts, cite(r.refs, 3)])), '');

md.push('## 04 逐案查帳', '');
md.push(`口徑欄「決標」表示取自決標公告，「合約」表示取自決算書的合約金額欄。驗證欄：已核對是開過原始公告並存檔，部分核對是只對到民間彙整或二手來源，待查證是尚未重新核對。目前 ${nVerified} 件已核對、${nPartial} 件部分核對、${contracts.length - nVerified - nPartial} 件待查證。CSV 版：${ORIGIN}/data/contracts.csv`, '');
md.push(table(['編號', '年度', '決標機關', '案名', '標案案號', '金額（元）', '口徑', '類別', '得標單位', '語言', '履約期間', '驗證', '來源'], contracts.map((c) => [c.id, c.year, c.awarding_unit, c.title, c.tender_no, fmtInt(c.amount_twd), c.basis, c.category, display(c), c.language, c.period, VERIFIED_LABEL[c.verified] ?? c.verified, cite(c.refs, 4)])), '');
if (excluded.length) {
  md.push('### 另列、不併入主表的項目', '');
  md.push(`下表 ${excluded.length} 項合計 ${fmtInt(sum(excluded))} 元，與語音語料有關但不能直接加進主表，原因列在最後一欄${cite(refsOf(excluded), 3)}。`, '');
  md.push(table(['編號', '年度', '決標機關', '案名', '金額（元）', '得標單位', '不併入原因', '來源'], excluded.map((c) => [c.id, c.year, c.awarding_unit, c.title, fmtInt(c.amount_twd), display(c), c.exclusion_reason, cite(c.refs, 3)])), '');
}

md.push('## 05 從預算到決算', '');
md.push('方案經費以萬元為單位、按年度攤列；決標金額是整個合約的總價；決算的科目層級更粗。三者不能相加，以下分列供對照。', '');
const phases = [
  { label: '111–115 年方案（2022–2026）', cols: ['y2022', 'y2023', 'y2024', 'y2025', 'y2026'], rows: budgetPlan.filter((r) => !/116\s*[-–]\s*120/.test(r.plan ?? '')) },
  { label: '116–120 年方案（2027–2031）', cols: ['y2027', 'y2028', 'y2029', 'y2030', 'y2031'], rows: budgetPlan.filter((r) => /116\s*[-–]\s*120/.test(r.plan ?? '')) },
].filter((p) => p.rows.length);
for (const ph of phases) {
  md.push(`### 方案經費需求：${ph.label}（單位：萬元）`, '');
  md.push(table(['機關', '方案項目', ...ph.cols.map((c) => c.slice(1)), '五年合計', '來源'], [
    ...ph.rows.map((r) => [r.agency, r.item, ...ph.cols.map((c) => (r[c] ? fmtInt(r[c]) : '—')), fmtInt(r.total), cite(r.refs)]),
    ['表列合計', '（僅供對照，項目口徑不一）', ...ph.cols.map((c) => fmtInt(ph.rows.reduce((a, r) => a + (r[c] || 0), 0))), fmtInt(ph.rows.reduce((a, r) => a + (r.total || 0), 0)), ''],
  ]), '');
}
if (moe.length) {
  md.push('### 教育部決算可逐期核對的實現數（單位：元）', '');
  md.push(table(['計畫', '年度', '欄位', '實現數（元）', '決算頁次', '來源'], moe.map((r) => [r.programme, r.year, r.field, fmtInt(r.amount_twd), r.doc, cite(r.refs, 3)])), '');
}
if (settlementOther.length) {
  md.push('### 其他機關的科目層級預算／決算（單位：元）', '');
  md.push('這些是工作計畫或科目層級的數字，不是單一標案，語音只占其中一部分。', '');
  md.push(table(['機關', '計畫／科目', '年度', '欄位', '金額（元）', '出處', '來源'], settlementOther.map((r) => [r.agency, r.programme, r.year, r.field, fmtInt(r.amount_twd), r.doc, cite(r.refs, 3)])), '');
}

md.push('## 06 找語料：開發者指南', '');
const licCount = (k) => resources.filter((r) => r.licence_class === k).length;
md.push(`目前整理 ${resources.length} 項可申請或下載的語音資源：${Object.entries(LICENCE_LABEL).map(([k, v]) => `${v} ${licCount(k)} 項`).join('、')}${cite(refsOf(resources), 3)}。費用欄是申請人要付的工本費或授權費，與政府投入是兩回事。時數以各單位公告為準，交付時應核對版本。`, '');
md.push(table(['編號', '資源', '持有／發行', '語言', '時數', '授權', '費用', '限制', '連結', '來源'], resources.map((r) => [r.id, r.name, r.holder, r.language, r.hours != null ? fmtInt(r.hours) : '—', LICENCE_LABEL[r.licence_class] ?? r.licence_class, r.fee, r.restrictions, (r.links ?? []).map((l) => `[${l.label}](${l.url})`).join(' '), cite(r.refs, 3)])), '');

md.push('## 07 國際比較', '');
const countries = uniq(intl.map((r) => r.country));
md.push(`整理 ${countries.length} 個國家或地區、${intl.length} 筆政府出資的語音語料相關計畫（${countries.join('、')}）${cite(refsOf(intl), 3)}。各國年期、範圍與開放程度不同；只有能寫出算式的計畫才給每小時成本推估，一律標為推估。`, '');
const cph = (r) => { const e = r.cost_per_hour_twd_est; if (Array.isArray(e)) return `${fmtInt(e[0])}–${fmtInt(e[1])}`; if (r.cost_per_hour_twd_low != null && r.cost_per_hour_twd_high != null) return `${fmtInt(r.cost_per_hour_twd_low)}–${fmtInt(r.cost_per_hour_twd_high)}`; return typeof e === 'number' ? fmtInt(e) : '—'; };
md.push(table(['編號', '國家', '計畫', '主辦', '期間', '原幣金額', '約新臺幣', '時數', '每小時推估（元）', '開放', '信心', '來源'], intl.map((r) => [r.id, r.country, r.programme, r.body, r.period, r.amount_original, r.amount_twd_approx ? fmtInt(r.amount_twd_approx) : '—', r.hours != null ? fmtInt(r.hours) : '—', cph(r), OPEN_LABEL[r.open_access] ?? r.open_access, CONF_LABEL[r.confidence] ?? r.confidence, cite(r.refs, 3)])), '');

md.push('## 08 開源社群怎麼做', '');
md.push(`整理 ${oss.length} 個公開帳目的開源語料計畫${cite(refsOf(oss), 3)}。「每小時成本」只給分子分母都對得上的案例；「計畫層級比值」是計畫預算除以時數，只能看數量級；「語者報酬」是每錄音小時付給說話者的錢。三者不能互相替代。`, '');
md.push(table(['編號', '計畫', '組織', '語言', '時數', '經費（原幣）', '約新臺幣', '方法', '授權', '每小時推估（元）', '信心', '來源'], oss.map((r) => [r.id, r.name, r.org, r.languages, r.hours != null ? fmtInt(r.hours) : '—', r.funding_amount_original, r.funding_twd_approx ? fmtInt(r.funding_twd_approx) : '—', r.method, r.licence, cph(r), CONF_LABEL[r.confidence] ?? r.confidence, cite(r.refs, 3)])), '');

md.push('## 09 資料缺口與方法', '');
md.push(`範圍：${yMin} 至 ${yMax} 年由中央機關及原住民族語言研究發展基金會決標或簽約、與語音語料直接相關的案件。不含地方政府、語言教學、一般學研補助與業者自籌。`, '');
md.push(`核對：每筆金額都開到原始來源（政府電子採購網或機關網站的決標公告、決算書頁面、立法院公報），存檔在 ${REPO}/tree/main/trace/snapshots 。民間彙整網站只當索引；只對到彙整站的案件標為部分核對。`, '');
md.push('查不到的：全政府實際支付給語音語料的總額（只有教育部決算附冊能逐期對到實現數）；各案金額中錄音、轉寫、校對的比例（決標公告只有總價）。', '');
md.push(`複核：資料檔在 ${REPO}/tree/main/data ，欄位定義見 ${REPO}/blob/main/data/SCHEMA.md 。發現錯誤請到 ${REPO}/issues 開 issue。`, '');

md.push('## 10 參考資料', '');
md.push('依本文件首次引用的順序編號；ID 為 data/references.json 的 ref 欄。', '');
const cited = [...order.keys()];
const extra = references.filter((r) => !r.alias_of && !order.has(r.ref)).map((r) => r.ref);
const refLine = (ref, n) => { const r = refIndex.get(ref); if (!r) return `${n}. ${ref}（references.json 尚未收錄）`; return `${n}. [${r.title}](${r.url}) — ${r.publisher}${r.date_published ? `，${r.date_published}` : ''}，讀取 ${r.accessed}。ID ${ref}${r.snapshot ? `；存檔 ${REPO}/blob/main/${r.snapshot}` : ''}`; };
md.push(...cited.map((ref, i) => refLine(ref, i + 1)), '');
if (extra.length) {
  md.push('### 資料檔引用但本文件表格未列出的來源', '');
  md.push(...extra.map((ref, i) => refLine(ref, cited.length + i + 1)), '');
}
const report = md.join('\n');

// ---- llms.txt (llmstxt.org v2.1: H1 required, blockquote summary, H2 sections of link lists)
const DATA_FILES = [
  ['contracts.csv', 'text/csv', `主表 ${contracts.length} 件主案的 CSV（UTF-8 BOM，中文欄名）`],
  ['contracts.json', 'application/json', `主表 ${contracts.length} 件主案，含得標廠商、履約期間、驗證狀態與來源 ID`],
  ['excluded_items.json', 'application/json', `另列、不併入總計的 ${excluded.length} 項與不併入原因`],
  ['contractors.json', 'application/json', `依得標單位彙總的 ${contractors.length} 列`],
  ['contractors_summary.json', 'application/json', '得標單位類型分布、跨機關得標與集中度'],
  ['budget_plan.json', 'application/json', `《國家語言整體發展方案》經費需求 ${budgetPlan.length} 列（萬元）`],
  ['moe_settlement.json', 'application/json', `教育部決算實現數 ${moe.length} 列`],
  ['settlement_other.json', 'application/json', `其他機關科目層級預算／決算 ${settlementOther.length} 列`],
  ['resources.json', 'application/json', `可申請或下載的語音資源 ${resources.length} 項與授權條件`],
  ['international.json', 'application/json', `其他國家政府語料計畫 ${intl.length} 筆`],
  ['oss_cases.json', 'application/json', `開源語料計畫 ${oss.length} 筆`],
  ['references.json', 'application/json', `全部 ${references.length} 筆來源（含原文摘錄與存檔路徑）`],
].filter(([f]) => fs.existsSync(path.join(PUB, 'data', f)));

const llms = [
  `# ${TITLE}`, '',
  `> ${description}資料與文字採 CC BY 4.0 授權。`, '',
  `這是一頁式資料新聞，語言為繁體中文（台灣）。金額單位為新臺幣元。每一筆資料都有 refs 欄，對到 references.json 的來源 ID 與 GitHub 上的網頁存檔。讀數字請以 JSON 或 CSV 為準；Markdown 版是同一份資料的人類可讀排版。引用時請註明「台灣語音語料帳本」並附網址 ${ORIGIN}/ 。`, '',
  '## 報告全文', '',
  `- [報告 Markdown 版](${ORIGIN}/index.md): 全文、所有表格與編號參考資料，由資料檔自動產生`,
  `- [報告 Markdown 版（llms-full.txt）](${ORIGIN}/llms-full.txt): 與 index.md 內容相同`,
  `- [網頁版](${ORIGIN}/): 互動圖表與篩選表格`, '',
  '## 資料檔', '',
  ...DATA_FILES.map(([f, , d]) => `- [${f}](${ORIGIN}/data/${f}): ${d}`),
  `- [manifest.json](${ORIGIN}/data/manifest.json): 本次建置時間與資料檔清單`,
  `- [dataset.jsonld](${ORIGIN}/dataset.jsonld): schema.org Dataset 描述與下載點`, '',
  '## 方法與原始碼', '',
  `- [GitHub 儲存庫](${REPO}): 資料、研究筆記、網站原始碼`,
  `- [欄位定義 SCHEMA.md](${REPO}/blob/main/data/SCHEMA.md): 每個資料檔的欄位與口徑`,
  `- [研究紀錄 research/](${REPO}/tree/main/research): 決策紀錄與資料缺口清單`,
  `- [來源存檔 trace/snapshots/](${REPO}/tree/main/trace/snapshots): 每個引用頁面的存檔`,
  `- [回報錯誤](${REPO}/issues): 更正會記在資料檔的變更紀錄`, '',
].join('\n');

// ---- schema.org Dataset (Google Dataset Search: name/description 50–5000 chars, license, distribution)
const dataset = {
  '@context': 'https://schema.org',
  '@type': 'Dataset',
  name: `${TITLE}：台灣語音語料政府採購帳本 ${yMin}–${yMax}`,
  description: `${description} 資料包含主案明細、另列項目、得標單位彙總、國家語言整體發展方案經費需求、教育部決算實現數、可申請的語音資源與授權條件、國際比較與開源案例，每一列都附來源。`,
  url: `${ORIGIN}/`,
  sameAs: REPO,
  identifier: REPO,
  license: LICENSE,
  isAccessibleForFree: true,
  inLanguage: 'zh-Hant-TW',
  keywords: ['語音語料', '語音辨識', '政府採購', '台語', '客語', '原住民族語', '國家語言', 'speech corpus', 'Taiwan', 'public procurement'],
  temporalCoverage: `${yMin}/${yMax}`,
  spatialCoverage: { '@type': 'Place', name: '臺灣' },
  dateModified: BUILD_DATE,
  creator: { '@type': 'Person', name: 'MIBlue119', url: 'https://github.com/MIBlue119' },
  publisher: { '@type': 'Person', name: 'MIBlue119', url: 'https://github.com/MIBlue119' },
  variableMeasured: ['決標金額（新臺幣元）', '合約金額（新臺幣元）', '決算實現數（新臺幣元）', '方案經費需求（萬元）', '語料時數'],
  distribution: [
    ...DATA_FILES.map(([f, type, d]) => ({ '@type': 'DataDownload', name: f, description: d, encodingFormat: type, contentUrl: `${ORIGIN}/data/${f}` })),
    { '@type': 'DataDownload', name: 'index.md', description: '報告全文 Markdown 版', encodingFormat: 'text/markdown', contentUrl: `${ORIGIN}/index.md` },
  ],
};

const sitemapUrls = [`${ORIGIN}/`, `${ORIGIN}/index.md`, `${ORIGIN}/llms.txt`, ...DATA_FILES.map(([f]) => `${ORIGIN}/data/${f}`)];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls.map((u) => `  <url><loc>${u}</loc><lastmod>${BUILD_DATE}</lastmod></url>`).join('\n')}\n</urlset>\n`;

fs.writeFileSync(path.join(PUB, 'index.md'), report + '\n');
fs.writeFileSync(path.join(PUB, 'llms-full.txt'), report + '\n');
fs.writeFileSync(path.join(PUB, 'llms.txt'), llms);
fs.writeFileSync(path.join(PUB, 'dataset.jsonld'), JSON.stringify(dataset, null, 2) + '\n');
fs.writeFileSync(path.join(PUB, 'sitemap.xml'), sitemap);
console.log(`export-agent-files: index.md ${Buffer.byteLength(report)} bytes, ${order.size} cited refs (+${extra.length} uncited), ${DATA_FILES.length} data files listed`);
