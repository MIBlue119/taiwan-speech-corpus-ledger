// Client-side D3 charts. Each <figure class="chart" data-chart="type"> carries
// its data in a <script type="application/json"> child. Charts redraw on resize.
import { select } from 'd3-selection';
import { scaleLinear, scaleBand, scaleLog, scaleOrdinal } from 'd3-scale';
import { axisBottom, axisLeft } from 'd3-axis';
import { max, min, sum as d3sum } from 'd3-array';
import { arc as d3arc, pie as d3pie } from 'd3-shape';
import { fmtTwd, fmtInt } from '../lib/format';

interface BarItem { label: string; value: number; low?: number | null; high?: number | null; sub?: string; note?: string; cls?: string; href?: string; id?: string }
interface BarsData { items: BarItem[]; unit?: 'twd' | 'int' | 'twd-hour'; maxLabel?: number }
interface StackedData { years: number[]; series: { key: string; values: Record<string, number>; cls?: string }[] }
interface DonutData { items: { label: string; value: number; color?: string; cls?: string; sub?: string }[]; center?: string; centerLabel?: string; minLabelShare?: number }
interface DotsData { items: { label: string; value: number; sub?: string; cls?: string }[]; unit?: 'twd' }

const COLORS = ['#a3241b', '#2b5f8c', '#7a7670', '#c9a227', '#4f8a5b', '#b8b3aa'];
const fmt = (v: number, unit?: string) => (unit === 'int' ? fmtInt(v) : unit === 'twd-hour' ? `${fmtTwd(v)}／小時` : fmtTwd(v));
const fmtFull = (v: number, unit?: string) => (unit === 'int' ? fmtInt(v) : `${fmtInt(v)} 元`);

function tip(fig: HTMLElement) {
  let el = fig.querySelector<HTMLDivElement>('.tip');
  if (!el) { el = document.createElement('div'); el.className = 'tip'; el.setAttribute('role', 'tooltip'); fig.appendChild(el); }
  const show = (html: string, x: number, y: number) => { el!.innerHTML = html; el!.style.left = `${x}px`; el!.style.top = `${y}px`; el!.classList.add('on'); };
  const hide = () => el!.classList.remove('on');
  return { show, hide };
}
// Trim an SVG text label with "…" until it fits maxW px; the full label goes in <title>.
// Narrow layouts put labels on their own line at full width, and long official programme
// names ran past the right edge of a 375px screen and were clipped mid-word.
function fitLabel(node: SVGTextElement, full: string, maxW: number) {
  node.textContent = full;
  if (node.getComputedTextLength() <= maxW) return;
  let lo = 0, hi = full.length;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    node.textContent = full.slice(0, mid) + '…';
    if (node.getComputedTextLength() <= maxW) lo = mid; else hi = mid - 1;
  }
  node.textContent = full.slice(0, Math.max(1, lo)) + '…';
  const t = document.createElementNS('http://www.w3.org/2000/svg', 'title'); t.textContent = full; node.appendChild(t);
}
const rel = (fig: HTMLElement, e: MouseEvent) => { const r = fig.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };

function barsH(fig: HTMLElement, host: HTMLElement, data: BarsData) {
  const items = data.items;
  const width = host.clientWidth || 600;
  const narrow = width < 480;
  const labelW = narrow ? 0 : Math.min(220, Math.max(90, (data.maxLabel ?? 14) * 11));
  const rowH = narrow ? 44 : 30;
  const hasNote = items.some((d) => d.note);
  // narrow: 14px left so the '0 元' tick is not cut in half; 90px right fits '21.7 萬／小時'
  const m = { top: 6, right: narrow ? 90 : hasNote ? 250 : 96, bottom: 24, left: narrow ? 14 : labelW };
  const h = m.top + m.bottom + items.length * rowH;
  const svg = select(host).html('').append('svg').attr('viewBox', `0 0 ${width} ${h}`).attr('role', 'img');
  const vals = items.flatMap((d) => [d.value, d.high ?? d.value]);
  const x = scaleLinear().domain([0, (max(vals) ?? 1) * 1.02]).range([m.left, width - m.right]);
  const y = scaleBand<string>().domain(items.map((d) => d.label)).range([m.top, h - m.bottom]).paddingInner(narrow ? 0.55 : 0.3);
  svg.append('g').attr('class', 'grid').selectAll('line').data(x.ticks(4)).join('line').attr('x1', (d) => x(d)).attr('x2', (d) => x(d)).attr('y1', m.top).attr('y2', h - m.bottom);
  const t = tip(fig);
  const g = svg.append('g').selectAll('g').data(items).join('g').attr('transform', (d) => `translate(0,${y(d.label)})`);
  const barH = narrow ? Math.min(14, y.bandwidth()) : y.bandwidth();
  const barY = narrow ? y.bandwidth() - barH : 0;
  g.filter((d) => d.low != null && d.high != null && d.high !== d.low)
    .append('rect').attr('class', (d) => `bar ${d.cls ?? ''}`).attr('x', (d) => x(d.low!)).attr('y', barY + barH * 0.2).attr('height', barH * 0.6).attr('width', (d) => Math.max(2, x(d.high!) - x(d.low!))).attr('opacity', 0.9);
  g.filter((d) => !(d.low != null && d.high != null && d.high !== d.low))
    .append('rect').attr('class', (d) => `bar ${d.cls ?? ''}`).attr('x', x(0)).attr('y', barY).attr('height', barH).attr('width', (d) => Math.max(1.5, x(d.value) - x(0)));
  const valueText = g.append('text').attr('class', 'label').attr('x', (d) => x(d.high ?? d.value) + 6).attr('y', barY + barH / 2).attr('dy', '0.35em');
  valueText.append('tspan').text((d) => (d.low != null && d.high != null && d.high !== d.low ? `${fmtTwd(d.low)}–${fmtTwd(d.high)}` : fmt(d.value, data.unit)));
  if (!narrow) valueText.filter((d) => !!d.note).append('tspan').attr('class', 'label--muted').attr('dx', 8).text((d) => d.note!);
  if (narrow) g.append('text').attr('class', 'label').attr('x', m.left).attr('y', barY - 6).each(function (d) { fitLabel(this as SVGTextElement, d.label, width - m.left - 4); });
  else g.append('text').attr('class', 'label').attr('x', m.left - 8).attr('y', barH / 2).attr('dy', '0.35em').attr('text-anchor', 'end').text((d) => (d.label.length > 16 ? d.label.slice(0, 15) + '…' : d.label));
  svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${h - m.bottom})`).call(axisBottom(x).ticks(4).tickFormat((v) => fmtTwd(v as number)).tickSizeOuter(0));
  g.append('rect').attr('x', 0).attr('y', -2).attr('width', width).attr('height', y.bandwidth() + 4).attr('fill', 'transparent')
    .style('cursor', (d) => (d.href ? 'pointer' : 'default'))
    .attr('tabindex', (d) => (d.href ? 0 : null)).attr('role', (d) => (d.href ? 'link' : null)).attr('aria-label', (d) => (d.href ? `${d.label}，查看案件` : null))
    .on('click', (_e: MouseEvent, d) => { if (d.href) location.hash = d.href; })
    .on('keydown', (e: KeyboardEvent, d) => { if (d.href && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); location.hash = d.href; } })
    .on('mousemove', (e: MouseEvent, d) => { const [px, py] = rel(fig, e); t.show(`<b>${d.label}</b><br>${d.low != null && d.high != null ? `${fmtInt(d.low)}–${fmtInt(d.high)} 元` : fmtFull(d.value, data.unit)}${d.sub ? `<br>${d.sub}` : ''}${d.href ? '<br><span style="opacity:.7">點擊查看案件</span>' : ''}`, px, py); })
    .on('mouseleave', t.hide);
  svg.attr('aria-label', `長條圖：${items.map((d) => `${d.label} ${fmt(d.value, data.unit)}`).join('，')}`);
}

function stackedYear(fig: HTMLElement, host: HTMLElement, data: StackedData) {
  const width = host.clientWidth || 600;
  const h = Math.min(320, Math.max(220, width * 0.42));
  const m = { top: 10, right: 12, bottom: 28, left: 56 };
  const svg = select(host).html('').append('svg').attr('viewBox', `0 0 ${width} ${h}`).attr('role', 'img');
  const years = data.years.map(String);
  const totals = years.map((y) => data.series.reduce((a, s) => a + (s.values[y] ?? 0), 0));
  const x = scaleBand<string>().domain(years).range([m.left, width - m.right]).paddingInner(0.3);
  const y = scaleLinear().domain([0, (max(totals) ?? 1) * 1.08]).range([h - m.bottom, m.top]);
  const color = scaleOrdinal<string, string>().domain(data.series.map((s) => s.key)).range(COLORS);
  svg.append('g').attr('class', 'grid').selectAll('line').data(y.ticks(4)).join('line').attr('x1', m.left).attr('x2', width - m.right).attr('y1', (d) => y(d)).attr('y2', (d) => y(d));
  const t = tip(fig);
  years.forEach((yr, i) => {
    let acc = 0;
    for (const s of data.series) {
      const v = s.values[yr] ?? 0; if (!v) continue;
      svg.append('rect').attr('x', x(yr)!).attr('width', x.bandwidth()).attr('y', y(acc + v)).attr('height', Math.max(0, y(acc) - y(acc + v))).attr('fill', color(s.key)).attr('stroke', '#fff').attr('stroke-width', 1)
        .on('mousemove', (e: MouseEvent) => { const [px, py] = rel(fig, e); t.show(`<b>${yr} · ${s.key}</b><br>${fmtInt(v)} 元<br>該年合計 ${fmtTwd(totals[i])}`, px, py); }).on('mouseleave', t.hide);
      acc += v;
    }
    svg.append('text').attr('class', 'label').attr('x', x(yr)! + x.bandwidth() / 2).attr('y', y(totals[i]) - 5).attr('text-anchor', 'middle').text(fmtTwd(totals[i]));
  });
  svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${h - m.bottom})`).call(axisBottom(x).tickSizeOuter(0));
  svg.append('g').attr('class', 'axis').attr('transform', `translate(${m.left},0)`).call(axisLeft(y).ticks(4).tickFormat((v) => fmtTwd(v as number)).tickSizeOuter(0));
  svg.attr('aria-label', `堆疊長條圖，各年度決標金額：${years.map((yr, i) => `${yr} 年 ${fmtTwd(totals[i])}`).join('，')}`);
  let legend = fig.querySelector<HTMLElement>('.chart__legend');
  if (!legend) { legend = document.createElement('div'); legend.className = 'chart__legend'; host.after(legend); }
  legend.innerHTML = data.series.map((s) => `<span><i style="background:${color(s.key)}"></i>${s.key}</span>`).join('');
}

function dotsLog(fig: HTMLElement, host: HTMLElement, data: DotsData) {
  const items = data.items.filter((d) => d.value > 0).sort((a, b) => b.value - a.value);
  const width = host.clientWidth || 600;
  const narrow = width < 480;
  const rowH = narrow ? 46 : 32;
  const m = { top: 8, right: 80, bottom: 30, left: narrow ? 8 : 230 };
  const h = m.top + m.bottom + items.length * rowH;
  const svg = select(host).html('').append('svg').attr('viewBox', `0 0 ${width} ${h}`).attr('role', 'img');
  const lo = (min(items, (d) => d.value) ?? 1) / 2, hi = (max(items, (d) => d.value) ?? 10) * 2;
  const x = scaleLog().domain([lo, hi]).range([m.left, width - m.right]);
  const y = scaleBand<string>().domain(items.map((d) => d.label)).range([m.top, h - m.bottom]).paddingInner(0.4);
  const ticks = [1e6, 1e7, 1e8, 1e9, 1e10, 1e11].filter((v) => v >= lo && v <= hi);
  svg.append('g').attr('class', 'grid').selectAll('line').data(ticks).join('line').attr('x1', (d) => x(d)).attr('x2', (d) => x(d)).attr('y1', m.top).attr('y2', h - m.bottom);
  const t = tip(fig);
  const g = svg.append('g').selectAll('g').data(items).join('g').attr('transform', (d) => `translate(0,${y(d.label)! + (narrow ? y.bandwidth() - 10 : y.bandwidth() / 2)})`);
  g.append('line').attr('x1', m.left).attr('x2', (d) => x(d.value)).attr('stroke', '#e4e0d9');
  g.append('circle').attr('cx', (d) => x(d.value)).attr('r', 6)
    .attr('class', (d) => `dot ${d.cls ?? ''}`)
    .attr('fill', (d) => (d.cls === 'tw' ? '#a3241b' : /dot--programme/.test(d.cls ?? '') ? '#fff' : '#2b5f8c'))
    .attr('stroke', (d) => (d.cls === 'tw' ? '#a3241b' : /dot--low/.test(d.cls ?? '') ? '#9a6b00' : '#2b5f8c'))
    .attr('stroke-width', 2).attr('stroke-dasharray', (d) => (/dot--low/.test(d.cls ?? '') ? '3 2' : null));
  g.append('text').attr('class', 'label').attr('x', (d) => x(d.value) + 10).attr('dy', '0.35em').text((d) => fmtTwd(d.value));
  if (narrow) g.append('text').attr('class', 'label').attr('x', m.left).attr('y', -16).each(function (d) { fitLabel(this as SVGTextElement, d.label, width - m.left - 4); });
  else g.append('text').attr('class', 'label').attr('x', m.left - 10).attr('dy', '0.35em').attr('text-anchor', 'end').each(function (d) { fitLabel(this as SVGTextElement, d.label, m.left - 14); });
  g.append('rect').attr('x', 0).attr('y', -rowH / 2).attr('width', width).attr('height', rowH).attr('fill', 'transparent')
    .on('mousemove', (e: MouseEvent, d) => { const [px, py] = rel(fig, e); t.show(`<b>${d.label}</b><br>約 ${fmtInt(d.value)} 元${d.sub ? `<br>${d.sub}` : ''}`, px, py); }).on('mouseleave', t.hide);
  svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${h - m.bottom})`).call(axisBottom(x).tickValues(ticks).tickFormat((v) => fmtTwd(v as number)).tickSizeOuter(0));
  svg.attr('aria-label', `對數尺度點圖：${items.map((d) => `${d.label} 約 ${fmtTwd(d.value)}`).join('，')}`);
}

function donut(fig: HTMLElement, host: HTMLElement, data: DonutData) {
  const items = data.items.filter((d) => d.value > 0);
  const total = d3sum(items, (d) => d.value) || 1;
  const width = host.clientWidth || 600;
  const narrow = width < 560;
  const size = narrow ? Math.min(width, 340) : 360;
  const r = size / 2;
  const minShare = data.minLabelShare ?? 0.03;
  const color = (d: DonutData['items'][number], i: number) => d.color ?? (d.cls === 'muted' ? '#b8b3aa' : COLORS[i % COLORS.length]);
  host.innerHTML = '';
  const wrap = document.createElement('div'); wrap.className = `donut${narrow ? ' donut--stack' : ''}`; host.appendChild(wrap);
  const svgHost = document.createElement('div'); svgHost.className = 'donut__svg'; wrap.appendChild(svgHost);
  const svg = select(svgHost).append('svg').attr('viewBox', `0 0 ${size} ${size}`).attr('role', 'img').style('max-width', `${size}px`);
  const g = svg.append('g').attr('transform', `translate(${r},${r})`);
  const pie = d3pie<DonutData['items'][number]>().value((d) => d.value).sort(null).padAngle(0.01);
  const arcs = pie(items);
  const arcGen = d3arc<any>().innerRadius(r * 0.62).outerRadius(r * 0.92).cornerRadius(2);
  const labelArc = d3arc<any>().innerRadius(r * 0.77).outerRadius(r * 0.77);
  const t = tip(fig);
  g.selectAll('path').data(arcs).join('path').attr('d', arcGen).attr('fill', (d, i) => color(d.data, i)).attr('stroke', '#fff').attr('stroke-width', 1.5)
    .on('mousemove', (e: MouseEvent, d) => { const [px, py] = rel(fig, e); t.show(`<b>${d.data.label}</b><br>${fmtInt(d.data.value)} 元 · ${((d.data.value / total) * 100).toFixed(1)}%${d.data.sub ? `<br>${d.data.sub}` : ''}`, px, py); })
    .on('mouseleave', t.hide);
  // in-slice labels only for slices at or above the threshold; smaller ones are labelled in the legend
  const big = arcs.filter((d) => d.data.value / total >= minShare && (d.endAngle - d.startAngle) > 0.28);
  const lbl = g.selectAll('text').data(big).join('text').attr('transform', (d) => `translate(${labelArc.centroid(d)})`).attr('text-anchor', 'middle').attr('fill', '#fff').attr('font-size', 11).attr('font-weight', 600);
  lbl.append('tspan').attr('x', 0).attr('dy', '-0.2em').text((d) => `${((d.data.value / total) * 100).toFixed(d.data.value / total >= 0.1 ? 0 : 1)}%`);
  lbl.filter((d) => (d.endAngle - d.startAngle) > 0.6).append('tspan').attr('x', 0).attr('dy', '1.2em').attr('font-weight', 400).text((d) => fmtTwd(d.data.value));
  const center = g.append('text').attr('text-anchor', 'middle').attr('fill', '#1c1b19');
  center.append('tspan').attr('x', 0).attr('dy', '-0.1em').attr('font-size', narrow ? 20 : 24).attr('font-weight', 700).attr('font-family', "'Noto Serif TC', serif").text(data.center ?? fmtTwd(total));
  center.append('tspan').attr('x', 0).attr('dy', '1.6em').attr('font-size', 11).attr('fill', '#7a7670').text(data.centerLabel ?? '合計');
  const legend = document.createElement('ul'); legend.className = 'donut__legend'; wrap.appendChild(legend);
  legend.innerHTML = arcs.map((d, i) => `<li><i style="background:${color(d.data, i)}"></i><span class="donut__name">${d.data.label}</span><span class="donut__val tnum">${((d.data.value / total) * 100).toFixed(1)}% · ${fmtTwd(d.data.value)}${d.data.value / total < minShare ? ' <small>(&lt;3%)</small>' : ''}</span></li>`).join('');
  svg.attr('aria-label', `甜甜圈圖，合計 ${fmtInt(total)} 元：${items.map((d) => `${d.label} ${((d.value / total) * 100).toFixed(1)}%`).join('，')}`);
}

const RENDER: Record<string, (fig: HTMLElement, host: HTMLElement, data: any) => void> = { 'bars-h': barsH, 'stacked-year': stackedYear, 'dots-log': dotsLog, donut };

function draw(fig: HTMLElement) {
  const type = fig.dataset.chart!;
  const host = fig.querySelector<HTMLElement>('.chart__svg');
  const script = fig.querySelector<HTMLScriptElement>('script[type="application/json"]');
  if (!host || !script || !RENDER[type]) return;
  try {
    let data = JSON.parse(script.textContent || '{}');
    // Optional per-scope variants: { variants: { all: {...}, corpus: {...} } }; the figure's data-variant picks one.
    if (data && data.variants) { const keys = Object.keys(data.variants); data = data.variants[fig.dataset.variant && data.variants[fig.dataset.variant] ? fig.dataset.variant : keys[0]]; }
    RENDER[type](fig, host, data); fig.querySelector('.chart-fallback')?.remove();
  }
  catch (err) { console.error('chart failed', type, err); }
}
const figs = [...document.querySelectorAll<HTMLElement>('figure.chart[data-chart]')];
figs.forEach(draw);
// Labels are trimmed by measured text width; if Noto Sans TC was still loading, the first
// draw measured the fallback font and long labels came out too wide. Redraw once it lands.
if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(() => figs.forEach(draw));
let raf = 0;
// Mobile browsers fire resize when the address bar shows or hides during a scroll.
// Redrawing then rebuilt every chart mid-gesture and the page height jumped under the
// finger, so a real resize redraws only when the width changes. Synthetic resize events
// from the 錢花在哪 chips (isTrusted === false) always redraw.
let lastW = innerWidth;
addEventListener('resize', (e) => {
  if (e.isTrusted && innerWidth === lastW) return;
  lastW = innerWidth;
  cancelAnimationFrame(raf); raf = requestAnimationFrame(() => figs.forEach(draw));
}, { passive: true });
