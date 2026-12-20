const nf = new Intl.NumberFormat('en-US');

/** 287,695,504 → "2.88 億"; 29,000,000 → "2,900 萬"; 281,347 → "28.1 萬"; 5,000 → "5,000 元" */
export function fmtTwd(n: number | null | undefined, opts: { unit?: boolean } = {}): string {
  if (n === null || n === undefined || Number.isNaN(n)) return '—';
  const unit = opts.unit !== false;
  const abs = Math.abs(n);
  if (abs >= 1e8) return `${(n / 1e8).toFixed(2)}${unit ? ' 億' : ''}`;
  if (abs >= 1e4) {
    const w = n / 1e4;
    const s = Number.isInteger(w) ? nf.format(w) : w >= 100 ? nf.format(Math.round(w)) : w.toFixed(1);
    return `${s}${unit ? ' 萬' : ''}`;
  }
  return `${nf.format(Math.round(n))}${unit ? ' 元' : ''}`;
}

/** Full integer with thousands separators. */
export const fmtInt = (n: number | null | undefined) => (n === null || n === undefined || Number.isNaN(n) ? '—' : nf.format(Math.round(n)));

/** 萬元 budget cells: 1,500 or — for zero/blank. */
export const fmtWan = (n: number | null | undefined) => (!n ? '—' : nf.format(n));

/** Split a 億 number for the hero: ["2.88", "億元"] */
export function heroParts(n: number): [string, string] {
  if (n >= 1e8) return [(n / 1e8).toFixed(2), '億元'];
  if (n >= 1e4) return [nf.format(Math.round(n / 1e4)), '萬元'];
  return [nf.format(n), '元'];
}

export const pct = (x: number, d = 0) => `${(x * 100).toFixed(d)}%`;

export const LICENCE_LABEL: Record<string, string> = {
  commercial: '可商用', 'open-weights': '開放權重', noncommercial: '非商用', unclear: '待確認',
};
export const VERIFIED_LABEL: Record<string, string> = { verified: '已核對', partial: '部分核對', unverified: '待查證' };
export const OPEN_LABEL: Record<string, string> = { yes: '開放', partial: '部分開放', no: '不開放' };
