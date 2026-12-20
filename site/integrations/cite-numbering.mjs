// Astro integration: number citations by first appearance in the FINAL HTML.
// Components render out of document order in Astro, so numbering at render time
// is unreliable. <Cite> emits <a class="cite__a" data-ref="TW-01">[?]</a>; the
// reference list emits <li data-ref="TW-01"> in any order. This pass assigns
// [n] by DOM order, gives every anchor an id (cite-REF-k), sorts the list and
// writes the ↩ back-links.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

export function numberCitations(html) {
  const order = []; const byRef = new Map();
  let out = html.replace(/<a class="(cite__a[^"]*)" data-ref="([^"]+)"([^>]*)>\[\?\]<\/a>/g, (_m, cls, ref, rest) => {
    let e = byRef.get(ref);
    if (!e) { e = { ref, n: order.length + 1, ids: [] }; byRef.set(ref, e); order.push(e); }
    const id = `cite-${ref}-${e.ids.length + 1}`;
    e.ids.push(id);
    const unknown = /cite--unknown/.test(cls);
    const title = unknown ? `${ref}：references.json 尚未收錄此 ID` : `參考資料 ${e.n}（${ref}）`;
    return `<a class="cite__a${unknown ? ' cite--unknown' : ''}" data-ref="${ref}" id="${id}" href="#ref-${ref}" title="${title}">[${e.n}]</a>`;
  });
  const listRe = /<ol class="ref-list" id="ref-list">([\s\S]*?)<\/ol>/;
  const m = out.match(listRe);
  if (m) {
    const items = [...m[1].matchAll(/<li id="ref-[^"]+" data-ref="([^"]+)"[^>]*>[\s\S]*?<\/li>(?=\s*(?:<li id="ref-|$))/g)];
    const sorted = items
      .map((it) => ({ ref: it[1], html: it[0], n: byRef.get(it[1])?.n ?? Number.MAX_SAFE_INTEGER }))
      .filter((it) => byRef.has(it.ref))
      .sort((a, b) => a.n - b.n)
      .map((it) => {
        const e = byRef.get(it.ref);
        const back = e.ids.map((id, i) => `<a href="#${id}" title="回到第 ${i + 1} 處引用">↩${e.ids.length > 1 ? `<sup>${i + 1}</sup>` : ''}</a>`).join('');
        return it.html.replace('<div class="ref__back" data-back></div>', `<div class="ref__back">${back}</div>`);
      });
    // replacer function: reference text may contain "$" sequences that String.replace would expand
    out = out.replace(listRe, () => `<ol class="ref-list" id="ref-list">${sorted.join('\n')}</ol>`);
  }
  return { html: out, count: order.length, uncited: m ? undefined : 0 };
}

export default function citeNumbering() {
  return {
    name: 'cite-numbering',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        for (const file of walk(root)) {
          const html = fs.readFileSync(file, 'utf8');
          if (!html.includes('class="cite__a"')) continue;
          const { html: next, count } = numberCitations(html);
          fs.writeFileSync(file, next);
          logger.info(`${path.relative(root, file)}: numbered ${count} reference(s) by first appearance`);
        }
      },
    },
  };
}
