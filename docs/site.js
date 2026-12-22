/* Machine Readable. Plain JavaScript, no build step.
   The catalog is read from the cards in index.html (#source). briefs.js adds optional
   details. The full text and charts of a brief load from its own GitHub repository. */
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const LOCAL = window.LOCAL_COPY;                 // only set in an offline preview

/* ---------- The catalog ---------- */
const PLACES = { denver: 'Denver', nashville: 'Nashville', davidson: 'Nashville', pittsburgh: 'Pittsburgh', us: 'United States' };
const TOPICS = [
  [/rent|hous|parcel|property|foreclos|teardown|str-|condemn/, 'Housing and property'],
  [/permit|zoning|contractor|violation/, 'Building and permits'],
  [/bike|street|sidewalk|crosswalk|signal|traffic|pavement|curb|transit/, 'Streets and transit'],
  [/budget|grant|vendor|salar|earning|spend|capital/, 'Public money'],
  [/tree|water|energy|lead|air|climate/, 'Environment and energy'],
  [/311|crime|police|health|homeless|fire/, 'Safety and services'],
];
const cap = s => s[0].toUpperCase() + s.slice(1);

const briefs = $$('#source article').map((el, order) => {
  const t = s => $(s, el)?.textContent.trim() || '';
  const repo = $('a.repo-link', el)?.href || $('a', el)?.href || '';
  const slug = repo.replace(/\/$/, '').split('/').pop();
  const id = slug.replace(/-(data-)?brief$/, '');
  const more = (window.BRIEFS || {})[slug] || {};
  const summary = t('.summary');
  const first = summary.match(/\$?\d[\d,.]*\d?(?:\s?(?:%|percent|million|billion|trillion))?/);
  return {
    id, slug, repo, order, summary,
    title: t('h3'), date: t('.date'), time: Date.parse(t('.date')) || 0, builds: t('.builds-on'),
    meta: !!el.closest('#panel-meta'),
    place: PLACES[id.split('-')[0]] || cap(id.split('-')[0]),
    figure: more.figure || (first ? first[0].replace(/\s?percent/, '%').replace(/[.,]$/, '') : ''),
    label: more.label || '',
    topic: more.topic || (TOPICS.find(([re]) => re.test(id)) || [0, 'Civic life'])[1],
    img: 'art' in more ? (more.art ? `img/${id}.webp` : '') : $('img', el)?.getAttribute('src') || '',
    raw: !('art' in more),
    path: more.brief, charts: more.charts,
  };
}).filter(b => b.title && b.slug).sort((a, b) => b.time - a.time || b.meta - a.meta || a.order - b.order);

const byId = Object.fromEntries(briefs.map(b => [b.id, b]));
for (const m of briefs) {
  m.from = m.meta ? briefs.filter(b => b !== m && m.builds.includes(b.title)) : [];
  for (const b of m.from) (b.into ||= []).push(m);
}

const art = (b, lazy = true) => `<div class="art${b.raw ? ' raw' : ''}">${b.img
  ? `<img src="${esc(b.img)}" alt="" width="1280" height="800"${lazy ? ' loading="lazy" decoding="async"' : ''}>`
  : `<div class="plate" aria-hidden="true">${esc(b.figure)}</div>`}</div>`;
const card = b => `<a class="card" href="#${b.id}">${art(b)}<div><h3>${esc(b.title)}</h3>
  ${b.label ? `<span class="fig"><b>${esc(b.figure)}</b> ${esc(b.label)}</span>` : `<span class="fig">${esc(b.summary)}</span>`}
  <p class="when">${esc(b.place)}, ${esc(b.date)}${b.meta ? '. Meta-analysis' : ''}</p></div></a>`;

/* ---------- Meta-analyses ---------- */
const wire = n => `<svg class="wire" viewBox="0 0 56 100" preserveAspectRatio="none" aria-hidden="true">${
  Array.from({ length: n }, (_, i) => `<path d="M4 ${(i + .5) / n * 100}C34 ${(i + .5) / n * 100} 22 50 52 50"/>`).join('')}</svg>`;
$('#metas').innerHTML = briefs.filter(b => b.meta).map((b, i) => `<div class="meta${b.id === 'pittsburgh-blight-stack' ? ' first' : ''}">
  <div class="from">${b.from.map(s => `<a href="#${s.id}">${art(s)}<span>${esc(s.title)}</span></a>`).join('')}</div>
  ${wire(b.from.length)}
  <a class="result" href="#${b.id}">${art(b)}<div><h3>${esc(b.title)}</h3><p>${esc(b.summary)}</p></div></a></div>`).join('');

/* ---------- All briefs ---------- */
const state = { q: '', place: '', topic: '', view: 'pictures', all: false };
try { state.view = localStorage.getItem('mr-view') === 'list' ? 'list' : 'pictures'; } catch {}
const count = k => briefs.reduce((n, b) => (n[b[k]] = (n[b[k]] || 0) + 1, n), {});
const places = Object.entries(count('place')).sort((a, b) => b[1] - a[1]);
$('#all-title').textContent = `All ${briefs.length} briefs`;
$('#places').innerHTML = [['', briefs.length], ...places].map(([p, n]) =>
  `<button type="button" data-place="${esc(p)}">${esc(p || 'Everywhere')}<small>${n}</small></button>`).join('');
$('#topic').innerHTML = '<option value="">Every topic</option>' + Object.entries(count('topic')).sort((a, b) => b[1] - a[1])
  .map(([t, n]) => `<option value="${esc(t)}">${esc(t)} (${n})</option>`).join('');

const PAGE = 12;
function matches() {
  const words = state.q.toLowerCase().split(/\s+/).filter(Boolean);
  return briefs.filter(b => (!state.place || b.place === state.place) && (!state.topic || b.topic === state.topic) &&
    words.every(w => (b.hay ||= [b.title, b.summary, b.label, b.figure, b.place, b.topic, b.date].join(' ').toLowerCase()).includes(w)));
}
function draw() {
  const hits = matches(), filtered = state.q || state.place || state.topic;
  $$('#places button').forEach(b => b.setAttribute('aria-pressed', b.dataset.place === state.place));
  $$('#views button').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === state.view));
  $('#topic').value = state.topic;
  $('#found').innerHTML = filtered && hits.length ? `Showing ${hits.length} of ${briefs.length}, newest first. <button type="button" data-clear>Clear filters</button>` : filtered ? '' : 'Newest first.';
  const out = $('#catalog');
  if (!hits.length) {
    out.innerHTML = `<p class="none">No brief matches that yet. Try a shorter word, or <button type="button" data-clear>clear the filters</button>.</p>`;
  } else if (state.view === 'list') {
    out.innerHTML = `<div class="print"><div class="rows">${hits.map(b => `<a class="row" href="#${b.id}" data-id="${b.id}">
      <b>${esc(b.figure)}</b><span><strong>${esc(b.title)}</strong><span>${esc(b.label || b.summary)}</span></span>
      <time>${esc(b.date.replace(/^(\w{3})\w*/, '$1').replace(/, \d+$/, ''))}</time></a>`).join('')}</div><div class="peek" aria-hidden="true"></div></div>`;
    peek(hits[0].id);
  } else {
    const show = state.all || hits.length <= PAGE + 3 ? hits : hits.slice(0, PAGE);
    out.innerHTML = `<div class="grid">${show.map(card).join('')}</div>${show.length < hits.length
      ? `<button type="button" class="btn more" data-more>Show ${hits.length - show.length} more briefs</button>` : ''}`;
  }
}
function peek(id) {
  const b = byId[id], el = $('.peek');
  if (!b || !el || el.dataset.id === id) return;
  el.dataset.id = id;
  el.innerHTML = art(b, false) + `<h3>${esc(b.title)}</h3><p>${esc(b.summary)}</p>`;
  $$('.row').forEach(r => r.classList.toggle('on', r.dataset.id === id));
}
const set = o => { Object.assign(state, { all: false }, o); draw(); };
$('#q').addEventListener('input', e => set({ q: e.target.value }));
$('#topic').addEventListener('change', e => set({ topic: e.target.value }));
$('#places').addEventListener('click', e => { const b = e.target.closest('button'); if (b) set({ place: b.dataset.place }); });
$('#views').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  try { localStorage.setItem('mr-view', b.dataset.view); } catch {}
  set({ view: b.dataset.view });
});
$('.paper').addEventListener('click', e => {
  if (e.target.closest('[data-clear]')) { $('#q').value = ''; set({ q: '', place: '', topic: '' }); $('#q').focus(); }
  if (e.target.closest('[data-more]')) { set({ all: true }); $$('#catalog .card')[PAGE]?.focus({ preventScroll: true }); }
});
for (const ev of ['pointerover', 'focusin']) $('#catalog').addEventListener(ev, e => { const r = e.target.closest('.row'); if (r) peek(r.dataset.id); });
draw();

/* ---------- Reader ---------- */
const reader = $('#reader'), home = $('#home'), HOME_TITLE = document.title;
let back = 0, open = null, spy = null;
const rawUrl = (b, p) => `https://raw.githubusercontent.com/adowlen/${b.slug}/main/${p.split('/').map(encodeURIComponent).join('/')}`;
const chartUrl = (b, p) => b.pics?.[b.charts.indexOf(p)] || rawUrl(b, p);
const nice = p => p.split('/').pop().replace(/\.\w+$/, '').replace(/^(chart_|\d+_)/, '').replace(/[_-]+/g, ' ');
const chartBtn = (b, p, alt) => `<button type="button" class="chart" aria-label="Enlarge chart: ${esc(alt || nice(p))}"><img src="${esc(chartUrl(b, p))}" alt="${esc(alt || nice(p))}" loading="lazy" crossorigin="anonymous"></button>`;

async function text(url) { const r = await fetch(url); if (!r.ok) throw new Error(r.status); return r.text(); }
async function load(b) {
  if (b.md) return b.md;
  if (LOCAL) { const c = await LOCAL(b.id); b.pics = c.charts; return b.md = c.text; }
  if (!b.path) {                                  // a new brief: ask GitHub what the repository holds
    try {
      const tree = JSON.parse(await text(`https://api.github.com/repos/adowlen/${b.slug}/git/trees/main?recursive=1`)).tree.map(f => f.path);
      b.path = tree.find(p => p === 'brief-draft.md') || tree.find(p => p === 'brief.md') || tree.find(p => /^brief\/.*\.md$/.test(p));
      b.charts = tree.filter(p => /^charts?\/.*\.(png|webp|svg|jpe?g)$/i.test(p) && !/hero/i.test(p));
    } catch {}
    b.path ||= 'README.md';
  }
  return b.md = await text(rawUrl(b, b.path));
}

function render(b, md) {
  const dir = (b.path || '').includes('/') ? b.path.replace(/\/[^/]*$/, '/') : '';
  const resolve = h => { const u = new URL(h, 'https://x/' + dir); return decodeURIComponent(u.pathname.slice(1)) + u.hash; };
  let title = b.title;
  md = md.replace(/^\s*#\s+(.+)\n/, (_, t) => (title = t.trim(), ''));
  const used = [], toc = [], r = new marked.Renderer();
  const inline = s => s.replace(/<[^>]+>/g, '');
  r.html = h => esc(typeof h === 'string' ? h : h.text);
  r.heading = (t, level) => {
    if (level > 2) return `<h3>${t}</h3>`;
    toc.push(inline(t));
    return `<h2 id="part-${toc.length}">${t}</h2>`;
  };
  r.image = (href, _, alt) => {
    if (/^https?:/.test(href)) return `<img src="${esc(href)}" alt="${esc(alt)}" loading="lazy">`;
    let p = resolve(href);
    if (/hero\.\w+$/i.test(p)) return '';           // already at the top of the page
    if (b.charts && !b.charts.includes(p)) p = b.charts.find(c => c.split('/').pop() === p.split('/').pop());
    if (!p) return '';                              // the brief names a chart its repository doesn't have
    used.push(p);
    return chartBtn(b, p, alt);
  };
  r.link = (href, _, t) => {
    if (/^(javascript|data|vbscript):/i.test(href.trim())) return t;
    if (href.startsWith('#')) return t;
    if (!/^(https?:|mailto:)/.test(href)) return `<a href="${esc(b.repo)}/blob/main/${esc(resolve(href))}">${t}</a>`;
    const other = byId[(href.match(/github\.com\/adowlen\/([\w-]+)\/?$/) || [])[1]?.replace(/-(data-)?brief$/, '')];
    return other && other !== b ? `<a href="#${other.id}">${t}</a>` : `<a href="${esc(href)}">${t}</a>`;
  };
  r.table = (h, body) => `<div class="scroll" tabindex="0"><table><thead>${h}</thead><tbody>${body}</tbody></table></div>`;
  let html = marked.parse(md, { renderer: r, gfm: true });
  html = html.replace(/<p>(<strong>One-line summary:?<\/strong>:?\s*)?/, '<p class="lead">');
  const rest = (b.charts || []).filter(p => !used.includes(p));
  if (rest.length && !used.length) {
    const strip = `<h2 id="part-charts">Charts</h2><div class="strip" tabindex="0" aria-label="Charts, scroll sideways">${rest.map(p => chartBtn(b, p)).join('')}</div>`;
    html = html.replace('</p>', () => '</p>' + strip);
    toc.unshift('Charts');
  }
  return { title, html, toc, strip: rest.length && !used.length };
}

const bar = b => `<div class="rbar"><div class="wrap"><a href="#individual-analyses" >Back to briefs</a><div><button type="button" data-copy="link">Copy link</button><a href="${esc(b.repo)}">Data and code</a></div></div></div>`;
const top = (b, title) => `<header class="rhead"><div class="wrap"><div><h1 tabindex="-1"${title.length > 85 ? ' class="long"' : ''}>${esc(title)}</h1><p>${esc(b.place)}, ${esc(b.date)}. ${esc(b.topic)}.</p></div>${art(b, false)}</div></header>`;
function foot(b) {
  const i = briefs.indexOf(b), older = briefs[i + 1], newer = briefs[i - 1];
  return `<nav class="next" aria-label="More briefs"><div class="wrap">${[['Next brief', older], ['Newer brief', newer]].filter(x => x[1]).map(([t, x]) =>
    `<div><p>${t}</p>${card(x)}</div>`).join('')}</div></nav>`;
}
const linked = (t, list) => list?.length ? `<nav><h2>${t}</h2>${list.map(x => `<a href="#${x.id}">${esc(x.title)}</a>`).join('')}</nav>` : '';

async function read(b) {
  if (!open) back = scrollY;
  open = b;
  home.hidden = true; reader.hidden = false;
  document.title = `${b.title} - Machine Readable`;
  reader.innerHTML = bar(b) + top(b, b.title) + `<div class="wrap rbody"><div class="prose"><p class="lead">${esc(b.summary)}</p><p role="status">Loading the full brief.</p></div></div>`;
  scrollTo({ top: 0, behavior: 'instant' });
  $('h1', reader).focus({ preventScroll: true });
  let body;
  try { body = render(b, await load(b)); }
  catch {
    if (open === b) $('[role=status]', reader).innerHTML = `The full text didn't load. <a href="${esc(b.repo)}">Read it on GitHub</a>, or reload this page to try again.`;
    return;
  }
  if (open !== b) return;
  reader.innerHTML = bar(b) + top(b, body.title) + `<div class="wrap rbody"><div class="prose">${body.html}</div>
    <aside class="side"><div>
      ${body.toc.length > 1 ? `<nav class="toc"><h2>In this brief</h2>${body.toc.map((t, i) => {
        const id = body.strip ? (i ? i : 'charts') : i + 1;
        return `<button type="button" data-part="part-${id}">${t}</button>`; }).join('')}</nav>` : ''}
      ${linked('Builds on', b.from)}${linked('Used in', b.into)}
      <nav><h2>Check the work</h2><a href="${esc(b.repo)}">Data, code and sources</a><button type="button" data-copy="cite">Copy citation</button></nav>
    </div></aside></div>` + foot(b);
  $('h1', reader).focus({ preventScroll: true });
  $$('.strip .chart img', reader).forEach(shade);
  spy?.disconnect();
  spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) $$('.toc button', reader).forEach(x => x.classList.toggle('on', x.dataset.part === e.target.id));
  }), { rootMargin: '-70px 0px -65% 0px' });
  $$('.prose h2', reader).forEach(h => spy.observe(h));
}
/* Some charts are dark and some are white: match the space around each one to it. */
function shade(img) {
  const go = () => { try {
    const c = document.createElement('canvas'); c.width = c.height = 1;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0, 4, 4, 0, 0, 1, 1);
    if (x.getImageData(0, 0, 1, 1).data[0] < 90) img.parentNode.classList.add('dark');
  } catch {} };
  img.complete && img.naturalWidth ? go() : img.addEventListener('load', go, { once: true });
}
function leave() {
  if (!open) return false;
  open = null; spy?.disconnect(); reader.hidden = true; reader.innerHTML = ''; home.hidden = false; document.title = HOME_TITLE;
  size();
  return true;
}
reader.addEventListener('error', e => e.target.closest?.('.chart')?.remove(), true);
const zoom = $('#zoom');
reader.addEventListener('click', async e => {
  const c = e.target.closest('.chart'), p = e.target.closest('[data-part]'), k = e.target.closest('[data-copy]');
  if (c) { const i = $('img', c); Object.assign($('img', zoom), { src: i.currentSrc || i.src, alt: i.alt }); zoom.showModal(); }
  if (p) $('#' + p.dataset.part, reader)?.scrollIntoView();
  if (k) {
    const was = k.textContent, b = open;
    const say = k.dataset.copy === 'link' ? location.href : `Machine Readable, "${b.title}" (${b.date}), ${b.repo}`;
    try { await navigator.clipboard.writeText(say); k.textContent = 'Copied'; } catch { k.textContent = "Couldn't copy"; }
    setTimeout(() => k.textContent = was, 1600);
  }
});
zoom.addEventListener('click', e => { if (e.target.tagName !== 'IMG') zoom.close(); });
addEventListener('keydown', e => {
  if (e.key === 'Escape' && open && !zoom.open) location.hash = 'individual-analyses';
});

/* ---------- Addresses: #meta-analyses, #individual-analyses, #denver, #denver-311 ---------- */
let returning = false;
function route() {
  const id = decodeURIComponent(location.hash.slice(1));
  if (byId[id]) { read(byId[id]); returning = true; return; }
  const left = leave();
  const place = places.find(([p]) => p.toLowerCase().replace(/\s+/g, '-') === id);
  if (place) { set({ place: place[0] }); $('#individual-analyses').scrollIntoView({ behavior: 'instant' }); return; }
  if (left && returning && (!id || id === 'individual-analyses' || id === 'meta-analyses')) scrollTo({ top: back || $('#individual-analyses').offsetTop, behavior: 'instant' });
  else if (id === 'top') scrollTo({ top: 0 });
  else document.getElementById(id)?.scrollIntoView();
  returning = false;
}
addEventListener('hashchange', route);

/* ---------- The city: three lists of Pittsburgh parcels, read together ----------
   Counts are from stats.json in pittsburgh-blight-stack-data-brief. */
const SETS = { d: 26134, c: 2917, u: 9138, dc: 2023, du: 3604, cu: 1904, dcu: 1261, all: 142396 };
const SAY = {
  '': 'parcels in the City of Pittsburgh. Turn on a list.',
  d: 'parcels are behind on property tax.', c: 'parcels are on the condemned and dead-end list.', u: 'parcels have an unresolved enforcement case.',
  dc: 'parcels are on both lists. They owe $14.44 million.', du: 'parcels are on both lists.', cu: 'parcels are on both lists.',
  dcu: 'parcels are on all three lists. They owe $8.96 million, and no single city list shows that.',
};
const cv = $('#city'), cx = cv.getContext('2d');
let lots = [], W = 0, H = 0, unit = 10, on = new Set(['d']), raf = 0, shown = SETS.d, tick = 0;

function rng(seed) { return () => (seed = seed * 16807 % 2147483647) / 2147483647; }
/* Three rivers meet at a point; each bank has its own street grid. */
function banks(w, h) {
  const px = w * .4, py = h * .5;
  const up = x => py - (x - px) * .42 - Math.sin((x - px) / w * 5) * h * .05;      // north river
  const dn = x => py + (x - px) * .34 + Math.sin((x - px) / w * 7) * h * .09;      // south river
  const ow = x => py + Math.sin((px - x) / w * 6) * h * .06 - (px - x) * .12;      // west river
  const r = Math.max(7, Math.min(w, h) * .03);
  return (x, y) => {
    if (x < px) return Math.abs(y - ow(x)) < r * 1.35 ? -1 : y < ow(x) ? 0 : 2;
    if (Math.abs(y - up(x)) < r * 1.15 || Math.abs(y - dn(x)) < r * 1.15) return -1;
    return y < up(x) ? 0 : y > dn(x) ? 2 : 1;
  };
}
const TILT = [-.2, .32, .11];
function build() {
  const need = Math.round(SETS.all / unit), where = banks(W, H), diag = Math.hypot(W, H);
  const make = s => {
    const out = [], lw = s, lh = s * 1.45;
    TILT.forEach((a, g) => {
      const c = Math.cos(a), n = Math.sin(a), bx = lw * 8 + s * 1.1, by = lh * 2 + s * 1.1;
      for (let j = -Math.ceil(diag / by); j < diag / by; j++) for (let i = -Math.ceil(diag / bx); i < diag / bx; i++)
        for (let q = 0; q < 16; q++) {
          const u = i * bx + (q % 8) * lw, v = j * by + (q >> 3) * lh;
          const x = W / 2 + u * c - v * n, y = H / 2 + u * n + v * c;
          if (x < -4 || y < -4 || x > W + 4 || y > H + 4 || where(x, y) !== g) continue;
          out.push({ g, u, v, x, y, w: lw * .74, h: lh * .74 });
        }
    });
    return out;
  };
  let lo = 1, hi = 40, best = [];
  for (let k = 0; k < 16; k++) { const m = (lo + hi) / 2, t = make(m); if (t.length >= need) { best = t; lo = m; } else hi = m; }
  const r = rng(77);
  best = best.map(l => [r(), l]).sort((a, b) => a[0] - b[0]).slice(0, need).map(x => x[1]);
  const hubs = [[.68, .2, .13], [.83, .4, .12], [.2, .24, .13], [.5, .83, .13], [.74, .8, .11], [.1, .8, .12]];
  for (const l of best) {
    l.heat = Math.max(...hubs.map(([x, y, s]) => Math.exp(-((l.x / W - x) ** 2 + (l.y / H - y) ** 2) / (2 * s * s))));
    l.in = ''; l.tone = 0; l.go = 0; l.wait = Math.hypot(l.x - W * .4, l.y - H * .5) / diag * 420;
  }
  /* Split the overlaps into separate groups, then hand them out near the hubs. */
  const n = k => Math.round(SETS[k] / unit), dcu = n('dcu'), dc = n('dc') - dcu, du = n('du') - dcu, cu = n('cu') - dcu;
  const groups = [['dcu', dcu], ['dc', dc], ['du', du], ['cu', cu], ['c', n('c') - dcu - dc - cu], ['u', n('u') - dcu - du - cu], ['d', n('d') - dcu - dc - du]];
  const queue = best.map(l => [l.heat + r() * .75, l]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
  const total = groups.reduce((s, g) => s + g[1], 0), pool = queue.slice(0, total).map(l => [r(), l]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  let at = 0;
  for (const [k, c] of groups) for (let i = 0; i < c; i++) pool[at++].in = k;
  lots = best;
}
const target = l => { const k = [...on]; if (!k.length) return .25; const hit = k.filter(x => l.in.includes(x)).length; return hit === k.length ? 1 : hit ? .5 : 0; };
/* 0 dark, .25 all parcels, .5 on some of the lists, 1 on every list turned on */
const RAMP = Array.from({ length: 21 }, (_, i) => {
  const t = i / 20, stops = [[0, [27, 62, 66]], [.25, [70, 122, 122]], [.5, [36, 142, 130]], [1, [255, 180, 22]]];
  const k = stops.findIndex(s => s[0] >= t) || 1, [a, A] = stops[k - 1], [b, B] = stops[k], f = (t - a) / (b - a);
  return `rgb(${A.map((v, j) => Math.round(v + (B[j] - v) * f))})`;
});
function paint() {
  const dpr = Math.min(devicePixelRatio || 1, 2), few = on.size && lots.filter(l => target(l) === 1).length < lots.length * .06;
  cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  cx.fillStyle = '#0b2529'; cx.fillRect(0, 0, W, H);
  const bins = new Map();
  for (const l of lots) { const k = l.g * 100 + Math.round(l.tone * 20); (bins.get(k) || bins.set(k, []).get(k)).push(l); }
  for (const [k, list] of [...bins].sort((a, b) => a[0] % 100 - b[0] % 100)) {
    const g = Math.floor(k / 100), t = k % 100, c = Math.cos(TILT[g]), n = Math.sin(TILT[g]);
    cx.setTransform(dpr * c, dpr * n, -dpr * n, dpr * c, dpr * W / 2, dpr * H / 2);
    if (t > 14) {                                 // lamplight around a lit parcel, stronger when few are lit
      cx.fillStyle = `rgba(245,168,0,${few ? .26 : .1})`;
      const e = few ? 1.25 : .7;
      for (const l of list) cx.fillRect(l.u - l.w * e, l.v - l.h * e, l.w * (1 + 2 * e), l.h * (1 + 2 * e));
    }
    cx.fillStyle = RAMP[t];
    const e = t > 14 && few ? .22 : 0;
    for (const l of list) cx.fillRect(l.u - l.w * e, l.v - l.h * e, l.w * (1 + 2 * e), l.h * (1 + 2 * e));
  }
}
function light(now) {
  cancelAnimationFrame(raf);
  for (const l of lots) { l.a = l.tone; l.b = target(l); }
  if (now || calm) { for (const l of lots) l.tone = l.b; paint(); return; }
  const t0 = performance.now();
  const step = t => {
    let busy = false;
    for (const l of lots) if (l.a !== l.b) {
      const f = Math.min(1, Math.max(0, (t - t0 - l.wait) / 320));
      l.tone = l.a + (l.b - l.a) * f; if (f < 1) busy = true;
    }
    paint(); if (busy) raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
}
function say() {
  const k = 'dcu'.split('').filter(x => on.has(x)).join(''), to = SETS[k || 'all'], from = shown, t0 = performance.now();
  $('#join-t').textContent = SAY[k];
  cancelAnimationFrame(tick);
  const put = v => $('#join-n').textContent = Math.round(v).toLocaleString('en-US');
  shown = to;
  if (calm) return put(to);
  const step = t => { const f = Math.min(1, Math.max(0, (t - t0) / 600)); put(from + (to - from) * (1 - (1 - f) ** 3)); if (f < 1) tick = requestAnimationFrame(step); };
  tick = requestAnimationFrame(step);
}
function size() {
  const r = cv.getBoundingClientRect();
  if (!r.width || (Math.abs(r.width - W) < 2 && Math.abs(r.height - H) < 2)) return;
  W = r.width; H = r.height;
  const dpr = Math.min(devicePixelRatio || 1, 2); cv.width = W * dpr; cv.height = H * dpr;
  unit = W * H < 260000 ? 20 : 10;
  $('#city-note').textContent = `Each light is ${unit} of the city's 142,396 parcels. The layout is an illustration, not a map.`;
  build(); light(true);
}
$('.lists').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const k = b.dataset.list; on.has(k) ? on.delete(k) : on.add(k);
  b.setAttribute('aria-pressed', on.has(k)); light(); say();
});
const watch = new ResizeObserver(size); watch.observe(cv);

if (location.hash) route();
}
