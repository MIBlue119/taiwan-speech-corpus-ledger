// Build-time loaders for ../data/*.json. Files may be missing while research is
// in progress; every loader returns `null` for a missing file so sections can
// render a visible 「整理中」 notice instead of failing the build.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const DATA_DIR = process.env.LEDGER_DATA_DIR ?? path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..', 'data');
export const REPO_URL = 'https://github.com/MIBlue119/taiwan-speech-corpus-ledger';
export const CHECK_DATE = '2026-12-20';
export const BUILD_DATE = new Date().toISOString().slice(0, 10);

export type Verified = 'verified' | 'partial' | 'unverified';

export interface Contract {
  id: string; agency_short: string; awarding_unit: string; year: number; title: string;
  tender_no: string | null; amount_twd: number; basis: string; category: string;
  contractor: string | null; contractor_type: string | null; contractor_note: string | null;
  period: string | null; period_estimated?: boolean; deliverables: string | null; language: string | null;
  verified: Verified; notes: string; refs: string[]; seed_sources?: string[];
  contractor_display?: string | null; contractor_id?: string | null; award_ref?: string | null; amount_ref?: string | null;
  joint_members?: string[]; exclusion_reason?: string;
}
export interface Resource {
  id: string; name: string; holder: string; language: string; hours: number | null; content: string;
  licence_class: 'commercial' | 'open-weights' | 'noncommercial' | 'unclear'; licence_label?: string;
  fee: string | null; restrictions: string; links: { label: string; url: string }[]; refs: string[]; verified?: Verified;
}
export interface BudgetRow { agency: string; item: string; y2022: number; y2023: number; y2024: number; y2025: number; y2026: number; total: number; refs: string[]; note?: string }
export interface SettlementRow { agency?: string; programme: string; year: number; field: string; amount_twd: number; doc: string; doc_url?: string | null; note?: string; refs: string[] }
export interface Intl {
  id: string; country: string; programme: string; body: string; period: string; amount_original: string; currency: string;
  amount_twd_approx: number | null; fx_note: string; scope: string; hours: number | null; cost_per_hour_twd_est: number | null | [number, number];
  cost_per_hour_twd_low?: number | null; cost_per_hour_twd_high?: number | null;
  derivation: string; open_access: 'yes' | 'partial' | 'no' | string; access_terms: string; confidence: string; refs: string[];
}
export interface OssCase {
  id: string; name: string; org: string; languages: string; hours: number | null; funding_amount_original: string; currency: string;
  funding_twd_approx: number | null; funders: string; effort: string; method: string; licence: string;
  cost_per_hour_twd_est: number | null | [number, number]; cost_per_hour_twd_low?: number | null; cost_per_hour_twd_high?: number | null;
  derivation: string; confidence: string; refs: string[];
}
export interface ContractorRow {
  contractor: string; contractor_key?: string; contractor_id?: string | null; contractor_type: string | null;
  name_variants?: string[]; contracts: string[]; contract_count?: number; total_twd: number; share_of_main_total: number;
  agencies: string[]; awarding_units?: string[]; agency_count?: number; cross_agency?: boolean; years?: number[];
  basis_mix?: Record<string, number>; amount_missing?: string[]; joint_partners?: string[]; refs: string[]; note?: string;
}
export interface ContractorSummary {
  generated_at?: string; main_total_twd: number; contract_count: number;
  unknown: { contract_count: number; total_twd: number; share_of_main_total: number };
  by_type: { contractor_type: string; contractor_count: number; contract_count: number; total_twd: number; share_of_main_total: number }[];
  cross_agency: { contractor: string; agencies: string[]; awarding_units?: string[]; contracts?: string[]; total_twd: number }[];
  top_n_share?: Record<string, number>; warnings?: string[];
}
export interface Reference {
  ref: string; title: string; publisher: string; url: string; date_published: string | null; accessed: string;
  language: string; type: string; quote?: string; snapshot: string | null; snapshot_note?: string; confidence?: string;
}

function loadObject<T>(name: string): T | null {
  const p = path.join(DATA_DIR, `${name}.json`);
  if (!fs.existsSync(p)) return null;
  return JSON.parse(fs.readFileSync(p, 'utf8')) as T;
}

function load<T>(name: string): T[] | null {
  const p = path.join(DATA_DIR, `${name}.json`);
  if (!fs.existsSync(p)) return null;
  const raw = JSON.parse(fs.readFileSync(p, 'utf8'));
  return Array.isArray(raw) ? (raw as T[]) : ((raw.rows ?? raw.items ?? raw.data ?? []) as T[]);
}

export const contracts = load<Contract>('contracts') ?? [];
export const excludedItems = load<Contract>('excluded_items');
export const resources = load<Resource>('resources');
export const budgetPlan = load<BudgetRow>('budget_plan');
export const moeSettlement = load<SettlementRow>('moe_settlement');
export const settlementOther = load<SettlementRow>('settlement_other');
export const international = load<Intl>('international');
export const ossCases = load<OssCase>('oss_cases');
export const contractorsFile = load<ContractorRow>('contractors');
export const contractorsSummary = loadObject<ContractorSummary>('contractors_summary');
export const UNKNOWN_CONTRACTOR = '未查得';
/**
 * references.json is merged by the coordinator from research/STAR/sources.jsonl.
 * Until that file exists, fall back to reading the sources.jsonl files directly
 * (read-only) so citations resolve during development builds.
 */
function loadReferences(): { rows: Reference[] | null; fallback: boolean } {
  const direct = load<Reference>('references');
  if (direct) return { rows: direct, fallback: false };
  const researchDir = path.resolve(DATA_DIR, '..', 'research');
  if (!fs.existsSync(researchDir)) return { rows: null, fallback: false };
  const seen = new Map<string, Reference>();
  for (const dir of fs.readdirSync(researchDir, { withFileTypes: true })) {
    if (!dir.isDirectory()) continue;
    const f = path.join(researchDir, dir.name, 'sources.jsonl');
    if (!fs.existsSync(f)) continue;
    for (const line of fs.readFileSync(f, 'utf8').split('\n')) {
      const t = line.trim(); if (!t) continue;
      try { const r = JSON.parse(t) as Reference; if (r.ref && !seen.has(r.ref)) seen.set(r.ref, r); } catch { /* skip bad line */ }
    }
  }
  return seen.size ? { rows: [...seen.values()], fallback: true } : { rows: null, fallback: false };
}
const refLoad = loadReferences();
export const references = refLoad.rows;
export const referencesFromFallback = refLoad.fallback;

/** Files the site expects in data/. Presence is checked on disk (references may be served from the sources.jsonl fallback but still counts as missing). */
export const EXPECTED_FILES = ['contracts', 'excluded_items', 'resources', 'budget_plan', 'moe_settlement', 'settlement_other', 'international', 'oss_cases', 'contractors', 'references'];
export const missingFiles = EXPECTED_FILES.filter((n) => !fs.existsSync(path.join(DATA_DIR, `${n}.json`)));

export const mainTotal = contracts.reduce((a, c) => a + (c.amount_twd || 0), 0);
export const allRefs = [...contracts, ...(excludedItems ?? [])].flatMap((c) => c.refs ?? []);

/** Group main contracts by a key and sum amounts, sorted descending. */
export function sumBy<T>(rows: T[], key: (r: T) => string, amount: (r: T) => number) {
  const m = new Map<string, { key: string; total: number; count: number; rows: T[] }>();
  for (const r of rows) {
    const k = key(r);
    const e = m.get(k) ?? { key: k, total: 0, count: 0, rows: [] };
    e.total += amount(r); e.count += 1; e.rows.push(r); m.set(k, e);
  }
  return [...m.values()].sort((a, b) => b.total - a.total);
}

/** Contractors: from contractors.json if present, otherwise grouped from contracts.json. */
export function contractorStats(): { rows: ContractorRow[]; derived: boolean; unknownCount: number; unknownTotal: number } {
  if (contractorsFile && contractorsFile.length) {
    const known = contractorsFile.filter((r) => r.contractor !== UNKNOWN_CONTRACTOR).sort((a, b) => b.total_twd - a.total_twd);
    const unknownRow = contractorsFile.find((r) => r.contractor === UNKNOWN_CONTRACTOR);
    const unknownContracts = contracts.filter((c) => !c.contractor);
    return {
      rows: known, derived: false,
      unknownCount: unknownRow?.contract_count ?? unknownRow?.contracts.length ?? unknownContracts.length,
      unknownTotal: unknownRow?.total_twd ?? unknownContracts.reduce((a, c) => a + c.amount_twd, 0),
    };
  }
  const known = contracts.filter((c) => c.contractor);
  const unknown = contracts.filter((c) => !c.contractor);
  const rows = sumBy(known, (c) => c.contractor as string, (c) => c.amount_twd).map((g) => ({
    contractor: g.key,
    contractor_type: g.rows[0].contractor_type,
    contracts: g.rows.map((c) => c.id),
    total_twd: g.total,
    agencies: [...new Set(g.rows.map((c) => c.agency_short))],
    share_of_main_total: mainTotal ? g.total / mainTotal : 0,
    refs: [...new Set(g.rows.flatMap((c) => c.refs ?? []))],
  }));
  return { rows, derived: true, unknownCount: unknown.length, unknownTotal: unknown.reduce((a, c) => a + c.amount_twd, 0) };
}

export const AGENCY_ORDER = ['客委會', '教育部', '國教院', '原語會', '文化部', '數產署', '司法院', '公視'];
export const AGENCY_FULL: Record<string, string> = {
  客委會: '客家委員會', 教育部: '教育部', 國教院: '國家教育研究院', 原語會: '財團法人原住民族語言研究發展基金會', 文化部: '文化部',
  數產署: '數位發展部數位產業署', 司法院: '司法院', 原民會: '原住民族委員會', 公視: '財團法人公共電視文化事業基金會',
};

/**
 * Parent-agency map derived from data, not hard-coded (CONTRACTOR_REQUIREMENT §4.3 says the
 * PARENT table lives in tools/build_contractors.py). contractors.json rows carry `agencies`
 * (agency_short of their contracts) and `parent_agencies`; by pairing rows whose contracts
 * leave exactly one unresolved agency with exactly one unresolved parent we recover the table.
 * Agencies that cannot be resolved map to themselves.
 */
export function parentAgencyMap(): Map<string, string> {
  const map = new Map<string, string>();
  if (!contractorsFile) return map;
  const agOf = new Map(contracts.map((c) => [c.id, c.agency_short]));
  let changed = true;
  while (changed) {
    changed = false;
    for (const r of contractorsFile) {
      const ags = [...new Set(r.contracts.map((id) => agOf.get(id)).filter(Boolean) as string[])];
      const parents = r.parent_agencies ?? [];
      const unresolved = ags.filter((a) => !map.has(a));
      const used = new Set(ags.filter((a) => map.has(a)).map((a) => map.get(a)!));
      const remaining = parents.filter((p) => !used.has(p));
      if (unresolved.length === 1 && remaining.length === 1) { map.set(unresolved[0], remaining[0]); changed = true; }
    }
  }
  return map;
}
const _parentMap = parentAgencyMap();
export const parentOf = (agencyShort: string) => _parentMap.get(agencyShort) ?? agencyShort;
export const parentMapKnown = _parentMap.size > 0;
/** Agencies whose parent differs from themselves, e.g. [['國教院','教育部'],['原語會','原民會']]. */
export const parentRegroupings = [..._parentMap.entries()].filter(([a, p]) => a !== p);

/**
 * Display name for a contractor: contracts.json carries the award notice's verbatim name in
 * `contractor` (may include an English name in parentheses) and the Chinese legal name in
 * `contractor_display`. contractors.json has no display field, so look the verbatim name up in
 * contracts.json; as a last resort strip a trailing ASCII parenthetical.
 */
const _displayByVerbatim = new Map<string, string>();
for (const c of contracts) if (c.contractor && c.contractor_display) _displayByVerbatim.set(c.contractor, c.contractor_display);
export function displayName(nameOrRow: string | { contractor: string | null; contractor_display?: string | null } | null | undefined): string {
  if (!nameOrRow) return '';
  if (typeof nameOrRow !== 'string') return nameOrRow.contractor_display ?? displayName(nameOrRow.contractor);
  return _displayByVerbatim.get(nameOrRow) ?? nameOrRow.replace(/\s*[（(][A-Za-z0-9][^（）()]*[)）]\s*$/, '').trim();
}

/** Slug for in-page anchors (#contractor-xxx). */
export const slug = (s: string) => encodeURIComponent(s.replace(/\s+/g, '').replace(/[（）()]/g, ''));

/** The award notice reference for a contract: award_ref if present, else the first tender-type ref, else the first ref. */
export function awardRef(c: Contract & { award_ref?: string | null }): Reference | null {
  const idx = refIndex();
  if (c.award_ref && idx.has(c.award_ref)) return idx.get(c.award_ref)!;
  const found = (c.refs ?? []).map((r) => idx.get(r)).filter(Boolean) as Reference[];
  return found.find((r) => r.type === 'tender') ?? found[0] ?? null;
}
let _refIndex: Map<string, Reference> | null = null;
export function refIndex(): Map<string, Reference> {
  if (!_refIndex) _refIndex = new Map((references ?? []).map((r) => [r.ref, r]));
  return _refIndex;
}

/** Years spanned by a contract: from `period` ("2021-08-26 ~ 2023-10-31") or ROC ranges in the title ("112–114 年"). */
export function spansYears(c: Contract): boolean {
  const ys = (c.period ?? '').match(/\b(20\d\d)\b/g);
  if (ys && ys.length >= 2 && ys[0] !== ys[ys.length - 1]) return true;
  const roc = c.title.match(/(\d{3})\s*[–-]\s*(\d{3})\s*年/);
  return !!roc && roc[1] !== roc[2];
}
