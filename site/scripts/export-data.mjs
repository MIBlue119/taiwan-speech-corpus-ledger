// Copy ../data/*.json into public/data/ and generate public/data/contracts.csv
// so readers can download exactly what the page was built from.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = path.resolve(SITE, '..', 'data');
const OUT = path.join(SITE, 'public', 'data');
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const present = [];
const missing = [];
const expected = ['contracts', 'excluded_items', 'resources', 'budget_plan', 'moe_settlement', 'settlement_other', 'international', 'oss_cases', 'contractors', 'contractors_summary', 'references'];
for (const name of expected) {
  const src = path.join(DATA, `${name}.json`);
  if (fs.existsSync(src)) { fs.copyFileSync(src, path.join(OUT, `${name}.json`)); present.push(name); }
  else missing.push(name);
}

const csvCell = (v) => {
  if (v === null || v === undefined) return '';
  const s = Array.isArray(v) ? v.join(' ') : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const contractsPath = path.join(DATA, 'contracts.json');
if (fs.existsSync(contractsPath)) {
  const rows = JSON.parse(fs.readFileSync(contractsPath, 'utf8'));
  const cols = ['id', 'agency_short', 'awarding_unit', 'year', 'title', 'tender_no', 'amount_twd', 'basis', 'category', 'contractor', 'contractor_type', 'language', 'period', 'verified', 'notes', 'refs'];
  const head = ['編號', '機關', '決標機關', '年度', '案名', '標案案號', '金額（新臺幣元）', '口徑', '類別', '得標廠商', '廠商類型', '語言', '履約期間', '驗證狀態', '備註', '參考資料'];
  const lines = [head.join(','), ...rows.map((r) => cols.map((c) => csvCell(r[c])).join(','))];
  fs.writeFileSync(path.join(OUT, 'contracts.csv'), '﻿' + lines.join('\n') + '\n');
}
fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify({ built: new Date().toISOString(), present, missing }, null, 2));
console.log(`export-data: present=[${present.join(', ')}] missing=[${missing.join(', ')}]`);
