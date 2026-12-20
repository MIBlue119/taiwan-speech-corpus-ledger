// Seed data/*.json from raw/source-site ONLY when the target file does not exist.
// Research agents own data/; this never overwrites.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = process.env.LEDGER_ROOT ?? path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const RAW = path.join(ROOT, 'raw', 'source-site');
const DATA = path.join(ROOT, 'data');
fs.mkdirSync(DATA, { recursive: true });

const html = fs.readFileSync(path.join(RAW, 'index.html'), 'utf8');
const csv = fs.readFileSync(path.join(RAW, 'contracts.csv'), 'utf8').replace(/^﻿/, '');

const decode = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/　/g, ' ').trim();
const text = (s) => decode(s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
const num = (s) => Number(text(s).replace(/[^0-9.]/g, ''));
const links = (s) => [...s.matchAll(/<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => ({ label: text(m[2]), url: decode(m[1]) }));
const rows = (tableHtml) => [...tableHtml.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map((m) => [...m[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((c) => c[1])).filter((r) => r.length);
const tableAfter = (marker, cls) => {
  const i = html.indexOf(marker);
  if (i < 0) throw new Error('marker not found: ' + marker);
  const re = new RegExp(`<table class="${cls}"[\\s\\S]*?<\\/table>`);
  const m = html.slice(i).match(re);
  if (!m) throw new Error('table not found after ' + marker);
  return m[0];
};

function writeIfMissing(name, data) {
  const p = path.join(DATA, name);
  if (fs.existsSync(p)) { console.log(`keep   ${name} (exists, owned by research)`); return; }
  fs.writeFileSync(p, JSON.stringify(data, null, 2) + '\n');
  console.log(`seed   ${name} (${Array.isArray(data) ? data.length + ' rows' : 'object'})`);
}

// ---- contracts.json from contracts.csv
const AWARDING = { 客委會: '客家委員會', 原語會: '財團法人原住民族語言研究發展基金會', 文化部: '文化部', 教育部: '教育部' };
const LANG = (t, a) => /客/.test(t) ? '客語' : /馬祖/.test(t) ? '馬祖語' : /原住民/.test(t) ? '原住民族語' : /華語/.test(t) ? '華語' : /台語|閩南語/.test(t) ? '臺灣台語' : null;
function parseCsv(s) {
  const out = []; let row = [], cell = '', q = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === '"' && s[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell); out.push(row); row = []; cell = ''; }
    else if (c !== '\r') cell += c;
  }
  if (cell || row.length) { row.push(cell); out.push(row); }
  return out.filter((r) => r.some((x) => x.trim()));
}
const [, ...crows] = parseCsv(csv);
const contracts = crows.map((r, i) => {
  const [agency, year, title, amount, basis, category, note, src1, src2] = r;
  const isNaer = agency === '教育部' && /國教院/.test(note);
  const tender = (note.match(/\b(\d{6,10}|\d{3}[A-Z]\d{3})\b/) || [])[1] ?? null;
  return {
    id: `C${String(i + 1).padStart(2, '0')}`,
    agency_short: agency,
    awarding_unit: isNaer ? '國家教育研究院' : AWARDING[agency],
    year: Number(year),
    title: title.trim(),
    tender_no: tender,
    amount_twd: Number(amount),
    basis: basis.trim(),
    category: category.trim(),
    contractor: null,
    contractor_type: null,
    contractor_note: '種子資料（取自前版網站），得標廠商待查證',
    period: null,
    deliverables: null,
    language: LANG(title, agency),
    verified: 'unverified',
    notes: note.trim(),
    refs: [],
    seed_sources: [src1, src2].filter(Boolean).map((u) => u.trim()),
  };
});
writeIfMissing('contracts.json', contracts);

// ---- excluded_items.json from table.supp
const EXCL_AGENCY = { 客委會: '客家委員會', 教育部: '教育部', 數產署: '數位發展部數位產業署', 司法院: '司法院' };
const excluded = rows(tableAfter('哪些金額另列', 'supp')).map((c, i) => {
  const agency = text(c[0]); const title = text(c[2]); const reason = text(c[4]);
  const tender = (title.match(/\b(\d{6,10})\b/) || [])[1] ?? null;
  return {
    id: `X${String(i + 1).padStart(2, '0')}`,
    agency_short: agency,
    awarding_unit: EXCL_AGENCY[agency] ?? agency,
    year: num(c[1]),
    title,
    tender_no: tender,
    amount_twd: num(c[3]),
    basis: /實現數/.test(reason) ? '決算' : '決標',
    category: /AI|辨識/.test(title) ? '族語 AI' : '語料與資料庫',
    contractor: null, contractor_type: null,
    contractor_note: '種子資料（取自前版網站），得標廠商待查證',
    period: null, deliverables: null,
    language: LANG(title, agency),
    verified: 'unverified',
    notes: '',
    exclusion_reason: reason,
    refs: [],
    seed_sources: links(c[5]).map((l) => l.url),
  };
});
writeIfMissing('excluded_items.json', excluded);

// ---- resources.json from table.resources
const LIC = { biz: 'commercial', model: 'open-weights', study: 'noncommercial', ask: 'unclear' };
const resources = rows(tableAfter('哪些成果可以拿來訓練', 'resources')).map((c, i) => {
  const name = text((c[0].match(/<b>([\s\S]*?)<\/b>/) || [, ''])[1]);
  const language = text((c[0].match(/<small>([\s\S]*?)<\/small>/) || [, ''])[1]);
  const lic = (c[2].match(/<em class="(\w+)"/) || [])[1];
  const fee = text((c[2].match(/<small>([\s\S]*?)<\/small>/) || [, ''])[1]);
  const content = text(c[1]);
  const hoursM = content.match(/([\d,.]+)\s*h\b/);
  return {
    id: `R${String(i + 1).padStart(2, '0')}`,
    name,
    holder: name.split(' ')[0],
    language,
    hours: hoursM ? Number(hoursM[1].replace(/,/g, '')) : null,
    content,
    licence_class: LIC[lic] ?? 'unclear',
    licence_label: text(c[2].match(/<em[^>]*>([\s\S]*?)<\/em>/)?.[1] ?? ''),
    fee: fee || null,
    restrictions: text(c[3]),
    links: links(c[4]),
    verified: 'unverified',
    refs: [],
  };
});
writeIfMissing('resources.json', resources);

// ---- budget_plan.json (萬元)
const budgetTable = (() => { const i = html.indexOf('各部會原先規劃多少經費'); const m = html.slice(i).match(/<table[\s\S]*?<\/table>/); return m[0]; })();
const budget = rows(budgetTable).map((c) => ({
  agency: text(c[0]), item: text(c[1]),
  y2022: num(c[2]), y2023: num(c[3]), y2024: num(c[4]), y2025: num(c[5]), y2026: num(c[6]), total: num(c[7]),
  unit: '萬元', verified: 'unverified', refs: [],
}));
writeIfMissing('budget_plan.json', budget);

// ---- moe_settlement.json
let lastProg = '';
const settle = rows(tableAfter('教育部有多少支出能逐期核對', 'pay')).map((c) => {
  let programme = text(c[0]); if (programme === '同一案') programme = lastProg; lastProg = programme;
  const l = links(c[4])[0];
  return { programme, year: num(c[1]), field: text(c[2]), amount_twd: num(c[3]), doc: l?.label ?? text(c[4]), doc_url: l?.url ?? null, verified: 'unverified', refs: [] };
});
writeIfMissing('moe_settlement.json', settle);

// ---- settlement_other.json (客委會 審定決算，立法院預算中心表 1)
writeIfMissing('settlement_other.json', [
  { agency: '客委會', programme: '客語建設及系統應用', year: 2021, field: '審定決算', amount_twd: 34162000, doc: '立法院預算中心 表 1', doc_url: 'https://www.ly.gov.tw/Pages/Detail.aspx?nodeid=55829&pid=246273', note: '工作含書面語料、辭庫與輸入法，無法單獨推算錄音費', verified: 'unverified', refs: [] },
  { agency: '客委會', programme: '客語建設及系統應用', year: 2022, field: '審定決算', amount_twd: 38450000, doc: '立法院預算中心 表 1', doc_url: 'https://www.ly.gov.tw/Pages/Detail.aspx?nodeid=55829&pid=246273', note: '', verified: 'unverified', refs: [] },
  { agency: '客委會', programme: '客語建設及系統應用', year: 2023, field: '審定決算', amount_twd: 44198000, doc: '立法院預算中心 表 1', doc_url: 'https://www.ly.gov.tw/Pages/Detail.aspx?nodeid=55829&pid=246273', note: '', verified: 'unverified', refs: [] },
]);

console.log('done');
