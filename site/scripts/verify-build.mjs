// Deterministic post-build check: serve dist/ with `astro preview`, curl pages,
// and assert status codes + expected text. Exit 1 on any failure.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 4399;
const base = `http://localhost:${PORT}`;
const contracts = JSON.parse(fs.readFileSync(path.join(SITE, 'public/data/contracts.json'), 'utf8'));
const total = contracts.reduce((a, c) => a + c.amount_twd, 0);

const server = spawn('npx', ['astro', 'preview', '--port', String(PORT), '--host', '127.0.0.1'], { cwd: SITE, stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failures = 0;
const check = (name, ok, extra = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? '  ' + extra : ''}`); if (!ok) failures++; };
// Real-browser scroll checks (regression guard for "the page will not scroll down").
// Needs Playwright with Chromium installed somewhere on the module path; skipped otherwise.
async function scrollChecks() {
  let chromium;
  try { ({ chromium } = await import('playwright')); } catch { console.log('SKIP  browser scroll checks (playwright not installed; see README 手動檢查捲動)'); return; }
  let browser;
  try { browser = await chromium.launch(); } catch (e) { console.log(`SKIP  browser scroll checks (chromium failed to launch: ${String(e).split('\n')[0]})`); return; }
  try {
    for (const vp of [{ name: 'desktop', width: 1280, height: 800, wheel: true }, { name: 'mobile', width: 375, height: 812, wheel: false }]) {
      const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
      const errors = [];
      page.on('pageerror', (e) => errors.push(String(e)));
      await page.goto(base + '/', { waitUntil: 'load' });
      await page.waitForTimeout(300);
      const env = await page.evaluate(() => ({
        isHtml: document.scrollingElement === document.documentElement,
        behavior: getComputedStyle(document.documentElement).scrollBehavior,
        height: document.documentElement.scrollHeight, sw: document.documentElement.scrollWidth, vw: innerWidth,
      }));
      check(`[${vp.name}] document is the page scroller`, env.isHtml);
      check(`[${vp.name}] html has no smooth scroll-behavior`, env.behavior !== 'smooth', env.behavior);
      check(`[${vp.name}] no horizontal page overflow`, env.sw <= env.vw, `scrollWidth ${env.sw} vs ${env.vw}`);
      const y = await page.evaluate(async () => { window.scrollBy(0, 5000); await new Promise((r) => setTimeout(r, 400)); return window.scrollY; });
      check(`[${vp.name}] scrollBy(0, 5000) moves ~5000px`, Math.abs(y - 5000) <= 5, `scrollY ${y}`);
      // Walk to the bottom the way a reader does: many small steps, letting the scroll-spy run in between.
      const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
      for (let i = 0; i < 400; i++) {
        const cur = await page.evaluate(() => window.scrollY);
        if (cur >= max - 5) break;
        if (vp.wheel) { await page.mouse.move(vp.width / 2, vp.height / 2); await page.mouse.wheel(0, 3000); }
        else await page.evaluate(() => window.scrollBy(0, 3000));
        await page.waitForTimeout(30);
      }
      await page.waitForTimeout(300);
      const end = await page.evaluate(() => ({ y: window.scrollY, max: document.documentElement.scrollHeight - innerHeight }));
      check(`[${vp.name}] step-scrolling reaches the bottom`, end.y >= end.max - 5, `scrollY ${end.y} / max ${end.max} (page ${end.max + vp.height}px)`);
      // Citation click opens the collapsed reference list and lands on the entry.
      await page.evaluate(() => window.scrollTo(0, 0));
      const cite = page.locator('a.cite__a').first();
      if (await cite.count()) {
        const href = await cite.getAttribute('href');
        await cite.click();
        await page.waitForTimeout(300);
        const r = await page.evaluate((h) => { const el = document.getElementById(h.slice(1)); const b = el.getBoundingClientRect(); return { top: b.top, open: el.closest('details')?.open ?? true }; }, href);
        check(`[${vp.name}] citation link opens references and lands on ${href}`, r.open && r.top >= 0 && r.top < vp.height / 2, `top ${Math.round(r.top)}`);
      }
      // Deep link straight to a section.
      await page.goto(base + '/#ledger', { waitUntil: 'load' });
      await page.waitForTimeout(500);
      const top = await page.evaluate(() => document.getElementById('ledger').getBoundingClientRect().top);
      check(`[${vp.name}] /#ledger deep link lands on the section`, top >= -5 && top < 140, `section top ${Math.round(top)}`);
      // Card tables set display:block on rows; filtered rows must still disappear (needs the [hidden] rule).
      await page.goto(base + '/', { waitUntil: 'load' });
      const visRows = () => page.evaluate(() => [...document.querySelectorAll('#ledger-table tbody tr')].filter((r) => r.getBoundingClientRect().height > 0).length);
      const all = await visRows();
      await page.selectOption('#ledger-app select[data-filter="year"]', { index: 1 });
      const filtered = await visRows();
      check(`[${vp.name}] ledger year filter hides rows`, filtered > 0 && filtered < all, `${all} -> ${filtered}`);
      check(`[${vp.name}] no page errors`, errors.length === 0, errors.slice(0, 2).join(' | '));
      await page.close();
    }
  } finally { await browser.close(); }
}

try {
  let html = '';
  for (let i = 0; i < 40; i++) { try { const r = await fetch(base + '/'); if (r.ok) { html = await r.text(); break; } } catch {} await sleep(250); }
  check('GET / returns 200 with HTML', html.length > 1000, `${html.length} bytes`);
  const sections = ['overview', 'where', 'who', 'ledger', 'budget', 'find', 'international', 'oss', 'method', 'references'];
  for (const id of sections) check(`section #${id} present`, html.includes(`id="${id}"`));
  check('hero total matches contracts.json sum', html.includes(total.toLocaleString('en-US')), `expected ${total.toLocaleString('en-US')}`);
  check('every contract id rendered in ledger', contracts.every((c) => html.includes(`data-id="${c.id}"`)));
  check('ledger shows 招標單位(決標機關) and 得標單位(得標廠商) columns', ['招標單位', '決標機關', '得標單位', '得標廠商'].every((t) => html.includes(t)));
  const nullContractors = contracts.filter((c) => !c.contractor);
  check('null contractors render as 未查得 with a note', nullContractors.length === 0 || ((html.match(/<summary[^>]*>未查得<\/summary>/g) || []).length >= nullContractors.length), `${nullContractors.length} null`);
  const contractorsPath = path.join(SITE, 'public/data/contractors.json');
  if (fs.existsSync(contractorsPath)) {
    const m = html.match(/id="contractor-total" data-total="(\d+)"/);
    check('誰承包 total equals main total (CONTRACTOR_REQUIREMENT §6.7)', !!m && Number(m[1]) === total, m ? `${Number(m[1]).toLocaleString('en-US')} vs ${total.toLocaleString('en-US')}` : 'no contractor-total cell');
    const rows = JSON.parse(fs.readFileSync(contractorsPath, 'utf8'));
    check('every contractor row has an anchor target', rows.filter((r) => r.contractor !== '未查得').every((r) => html.includes(`id="contractor-${encodeURIComponent(r.contractor.replace(/\s+/g, '').replace(/[（）()]/g, ''))}"`)));
  }
  const contractorCells = [...html.matchAll(/<td data-h="得標單位">([\s\S]*?)<\/td>/g)].map((m) => m[1]);
  // only the first line of the cell (the display name) must be free of an English parenthetical; the verbatim notice name may follow as a sub-line
  const firstLine = (cell) => cell.replace(/<(div|details|summary|br)[^>]*>/g, '\n').replace(/<[^>]+>/g, '').trim().split('\n')[0];
  const leakedEnglish = contractorCells.filter((cell) => /\([A-Z][^)]*(CO\.|LTD|Corporation|Inc)/i.test(firstLine(cell)));
  check('得標單位 cells lead with the Chinese legal name (contractor_display)', contractorCells.length > 0 && leakedEnglish.length === 0, `${contractorCells.length} cells, ${leakedEnglish.length} leak`);
  check('ledger rows have id anchors for cross-links', contracts.every((c) => html.includes(`<tr id="${c.id}"`)));
  check('citation anchors present', /id="cite-[A-Z]+-\d+-\d+"|cite--todo/.test(html));
  // numbering must follow DOM order: the first numbered cite in the page is [1], the k-th distinct ref is [k]
  const cites = [...html.matchAll(/<a class="cite__a[^"]*" data-ref="([^"]+)" id="[^"]+" href="[^"]+" title="[^"]*">\[(\d+)\]<\/a>/g)].map((m) => ({ ref: m[1], n: Number(m[2]) }));
  const firstSeen = new Map(); for (const c of cites) if (!firstSeen.has(c.ref)) firstSeen.set(c.ref, c.n);
  const expected = [...firstSeen.keys()];
  check('citations numbered by first appearance', expected.every((ref, i) => firstSeen.get(ref) === i + 1) && cites.every((c) => firstSeen.get(c.ref) === c.n), `${expected.length} distinct refs, ${cites.length} anchors`);
  const listOrder = [...html.matchAll(/<li id="ref-([^"]+)" data-ref=/g)].map((m) => m[1]);
  check('reference list order matches numbering', listOrder.length === expected.length && listOrder.every((r, i) => r === expected[i]), `${listOrder.length} listed`);
  check('no unnumbered [?] cites remain', !html.includes('>[?]<'));
  const listUrls = [...html.matchAll(/<li id="ref-[^"]+" data-ref="[^"]+" data-url="([^"]*)"/g)].map((m) => m[1]).filter(Boolean);
  const dupUrls = [...listUrls.reduce((m, u) => m.set(u, (m.get(u) ?? 0) + 1), new Map()).entries()].filter(([, n]) => n > 1).map(([u]) => u);
  check('reference list has no duplicate URLs (aliases resolved)', dupUrls.length === 0, dupUrls.length ? `${dupUrls.length} duplicated: ${dupUrls.slice(0, 2).join(' , ')}` : `${listUrls.length} unique URLs`);
  check('no alias ID is used as a list entry', ![...html.matchAll(/<li id="ref-([^"]+)"/g)].some((m) => (JSON.parse(fs.readFileSync(path.join(SITE, 'public/data/references.json'), 'utf8')).find((r) => r.ref === m[1]) || {}).alias_of));
  const backlinks = [...html.matchAll(/<div class="ref__back">((?:<a [^>]*>[^<]*(?:<sup>\d+<\/sup>)?<\/a>)*)<\/div>/g)].length;
  check('every reference has back-links', backlinks === listOrder.length, `${backlinks} back-link groups`);
  check('no raw TODO-REF text leaked into prose', !/TODO-REF/.test(html.replace(/data-todo="[^"]*"/g, '')));
  check('footer disclaimer present', html.includes('非機關公告'));
  for (const p of ['/data/contracts.json', '/data/contracts.csv', '/data/manifest.json']) {
    const r = await fetch(base + p); check(`GET ${p} returns 200`, r.status === 200, `status ${r.status}`);
  }
  const nf = await fetch(base + '/does-not-exist'); check('unknown path returns 404 page', nf.status === 404 && (await nf.text()).includes('找不到'), `status ${nf.status}`);
  await scrollChecks();
} catch (err) {
  check('verify script ran without throwing', false, String(err && err.stack || err));
} finally {
  server.kill();
}
console.log(failures ? `\n${failures} check(s) FAILED` : '\nall checks passed');
process.exit(failures ? 1 : 0);
