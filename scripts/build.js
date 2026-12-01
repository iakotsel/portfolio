#!/usr/bin/env node
/*
 * Builds the site from content/*.md. No dependencies: run `node scripts/build.js`.
 *
 * - case-<slug>.html       one page per file in content/case-studies/ (except _template.md)
 * - writing.html           every published article in content/writing/
 * - ways-of-working.html   from content/ways-of-working.md
 * - index.html             the case-study cards and latest writing are injected between
 *                          <!-- build:cases --> / <!-- build:writing --> markers
 * - every page             the shared nav and footer are injected between
 *                          <!-- build:nav --> and <!-- build:footer --> markers
 *
 * Content rules: lines containing "TODO" and <!-- comments --> are never published,
 * and a section left with nothing else in it is hidden.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const rd = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const wr = (p, s) => fs.writeFileSync(path.join(ROOT, p), s);

/* Case studies, in the order they appear on the home page. */
const CASE_GROUPS = [
  { label: 'DTACT · 2024 – present', slugs: ['dtact-fusion-mvp', 'dtact-ai-alert-triage'] },
  { label: 'Tesla · 2018 – 2024', slugs: ['tesla-amortisation-tool', 'tesla-polish-receipts', 'tesla-tax-reconciliation'] },
];
/* Public address of the site, used for link previews (LinkedIn, Slack). */
const SITE_URL = 'https://iakotsel.github.io/portfolio/';

const CASE_ORDER = CASE_GROUPS.flatMap((g) => g.slugs);

/* ---------- markdown ---------- */
function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function inline(s) {
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) => {
      const ext = /^https?:/.test(u);
      return `<a href="${u}"${ext ? ' target="_blank" rel="noopener"' : ''}>${t}</a>`;
    });
}
function parseFront(src) {
  src = src.replace(/\r\n/g, '\n');
  if (!src.startsWith('---')) return { meta: {}, body: src };
  const end = src.indexOf('\n---', 3);
  const meta = {};
  for (const line of src.slice(3, end).split('\n')) {
    const m = line.match(/^(\w+):\s*(.*)$/);
    if (!m) continue;
    let v = m[2].trim();
    if (v.startsWith('"')) v = v.slice(1, v.indexOf('"', 1));
    else v = v.replace(/\s+#.*$/, '').trim();
    if (v === 'true') v = true;
    else if (v === 'false') v = false;
    meta[m[1]] = v;
  }
  return { meta, body: src.slice(end + 4) };
}
/* Drop comments and TODO lines. */
function clean(body) {
  return body.replace(/<!--[\s\S]*?-->/g, '').split('\n').filter((l) => !/TODO/.test(l)).join('\n');
}
/* Render a block of markdown (no ## headings inside). */
function renderBlocks(md) {
  const lines = md.split('\n');
  const out = [];
  let para = [];
  let i = 0;
  const flush = () => { if (para.length) { out.push(`<p>${inline(para.join(' '))}</p>`); para = []; } };
  while (i < lines.length) {
    const line = lines[i];
    const t = line.trim();
    if (!t) { flush(); i++; continue; }
    if (t.startsWith('@include ')) {
      flush();
      out.push(rd(t.slice(9).trim()));
      i++; continue;
    }
    if (/^!\[/.test(t)) {
      flush();
      const imgs = [];
      while (i < lines.length && /^!\[/.test(lines[i].trim())) {
        const m = lines[i].trim().match(/^!\[([^\]]*)\]\(([^)]+)\)/);
        if (m) imgs.push(m);
        i++;
      }
      if (imgs.length === 1) {
        const [, alt, src] = imgs[0];
        out.push(`<figure class="md-figure grayscale"><img class="zoomable" src="${src}" alt="${esc(alt)}" loading="lazy"><figcaption class="figcaption">${inline(alt)}</figcaption></figure>`);
      } else {
        out.push('<div class="photo-grid">' + imgs.map(([, alt, src]) =>
          `<figure class="grayscale"><img class="zoomable photo" src="${src}" alt="${esc(alt)}" loading="lazy"><figcaption class="text-small">${inline(alt)}</figcaption></figure>`).join('') + '</div>');
      }
      continue;
    }
    if (/^\|/.test(t)) {
      flush();
      const rows = [];
      while (i < lines.length && /^\|/.test(lines[i].trim())) { rows.push(lines[i].trim()); i++; }
      const cells = (r) => r.replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const head = cells(rows[0]);
      const body = rows.slice(2).map(cells).filter((r) => r.some(Boolean));
      if (body.length) {
        out.push('<div class="md-table"><table><thead><tr>' + head.map((h) => `<th>${inline(h)}</th>`).join('') +
          '</tr></thead><tbody>' + body.map((r) => '<tr>' + r.map((c) => `<td>${inline(c)}</td>`).join('') + '</tr>').join('') + '</tbody></table></div>');
      }
      continue;
    }
    if (/^- /.test(t)) {
      flush();
      const items = [];
      while (i < lines.length && /^\s*- /.test(lines[i])) {
        const raw = lines[i];
        const depth = raw.match(/^\s*/)[0].length;
        const text = raw.trim().slice(2);
        if (depth > 0 && items.length) items[items.length - 1].sub.push(text);
        else items.push({ text, sub: [] });
        i++;
      }
      out.push('<ul class="md-list">' + items.map((it) => `<li>${inline(it.text)}${it.sub.length ? '<ul>' + it.sub.map((s) => `<li>${inline(s)}</li>`).join('') + '</ul>' : ''}</li>`).join('') + '</ul>');
      continue;
    }
    if (t.startsWith('<')) { flush(); out.push(line); i++; continue; }
    para.push(t);
    i++;
  }
  flush();
  return out.join('\n');
}
/* Split into ## sections; ### subsections become cards. Empty sections are dropped. */
function sections(body) {
  const parts = clean(body).split(/^## /m).slice(1);
  return parts.map((p) => {
    const nl = p.indexOf('\n');
    /* Numbers in the markdown ("1. Problem") keep the PRD order; hidden sections would leave gaps, so they aren't shown. */
    const title = p.slice(0, nl).trim().replace(/^\d+\.\s*/, '');
    const rest = p.slice(nl + 1);
    let html;
    if (/^### /m.test(rest)) {
      const [lead, ...subs] = rest.split(/^### /m);
      const cards = subs.map((s) => {
        const n = s.indexOf('\n');
        const inner = renderBlocks(s.slice(n + 1)).trim();
        return inner ? `<div class="md-card"><h3 class="text-h3">${inline(s.slice(0, n).trim())}</h3>${inner}</div>` : '';
      }).filter(Boolean);
      html = renderBlocks(lead).trim() + (cards.length ? `<div class="md-cards">${cards.join('')}</div>` : '');
    } else {
      html = renderBlocks(rest).trim();
    }
    const id = title.toLowerCase().replace(/^\d+\.\s*/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return { title, id, html };
  }).filter((s) => s.html);
}

/* ---------- shared chrome ---------- */
const NAV_ITEMS = [
  { href: 'index.html#about', label: 'About', key: 'about' },
  { href: 'index.html#cases', label: 'Case studies', key: 'cases' },
  { href: 'index.html#resume', label: 'Resume', key: 'resume' },
  { href: 'writing.html', label: 'Writing', key: 'writing' },
  { href: 'ways-of-working.html', label: 'Ways of working', key: 'wow' },
];
const MOON = '<svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';
const SUN = '<svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"></path></svg>';

function nav(current, onHome) {
  const href = (h) => (onHome && h.startsWith('index.html#') ? h.slice(10) : h);
  const cur = (k) => (k === current ? ' aria-current="page"' : '');
  return `<div class="navwrap">
  <nav class="nav" aria-label="Main">
    <button type="button" class="nav__burger" id="nav-burger" aria-label="Open menu" aria-expanded="false" aria-controls="mnav"><i></i><i></i></button>
    <a class="brand" href="${onHome ? '#top' : 'index.html'}" aria-label="Iakovos Tselentis, home">
      <img class="logo-on-dark" src="assets/logo/mark-lines-on-dark-small.svg" alt="">
      <img class="logo-on-light" src="assets/logo/mark-lines-on-light-small.svg" alt="">
      <span>Iakovos Tselentis</span>
    </a>
    <ul class="nav__menu">
${NAV_ITEMS.map((n) => `      <li><a href="${href(n.href)}"${cur(n.key)}>${n.label}</a></li>`).join('\n')}
    </ul>
    <div class="nav__end">
      <button class="theme-toggle" id="theme-toggle" type="button" aria-label="Toggle light and dark mode">${MOON}${SUN}</button>
      <a class="btn btn-primary" href="${href('index.html#contact')}">Get in touch</a>
    </div>
  </nav>
</div>

<div class="mnav" id="mnav" hidden>
${NAV_ITEMS.map((n) => `  <a href="${href(n.href)}"${cur(n.key)}>${n.label}</a>`).join('\n')}
  <a href="interests.html"${cur('interests')}>Interests</a>
  <div class="mnav__end">
    <a class="btn btn-primary" href="${href('index.html#contact')}">Get in touch</a>
    <button class="theme-toggle" type="button" data-theme-toggle aria-label="Toggle light and dark mode">${MOON}${SUN}</button>
  </div>
</div>`;
}
function footer() {
  return `<div class="container">
  <footer class="footer">
    <span class="footer__brand">
      <img class="logo-on-dark" src="assets/logo/mark-lines-on-dark-small.svg" alt="">
      <img class="logo-on-light" src="assets/logo/mark-lines-on-light-small.svg" alt="">
      Iakovos Tselentis, product manager, Netherlands.
    </span>
    <span class="footer__links"><a href="interests.html">Interests</a><a href="assets/iakovos-tselentis-cv.pdf" download>CV (PDF)</a><a href="https://www.linkedin.com/in/iakovostselentis/" target="_blank" rel="noopener">LinkedIn ↗</a></span>
  </footer>
</div>`;
}
function contactBand(heading) {
  return `<div class="container contact-wrap">
  <section class="contact-band contact-band--row">
    <h2 class="text-h2">${heading}</h2>
    <a class="btn btn-primary" href="index.html#contact">Get in touch</a>
  </section>
</div>`;
}
function page({ title, description, current, main }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description || '')}">
<meta name="theme-color" content="#080a11">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description || '')}">
<meta property="og:image" content="${SITE_URL}assets/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/logo/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="assets/logo/app-icon.svg">
<script>
(function () { try {
  var t = localStorage.getItem('theme');
  if (!t) t = matchMedia('(prefers-contrast: more)').matches ? 'contrast' : 'dark';
  document.documentElement.setAttribute('data-theme', t);
} catch (e) { document.documentElement.setAttribute('data-theme', 'dark'); } })();
</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;800&family=IBM+Plex+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="tokens.css">
</head>
<body id="top">

<!-- Generated by scripts/build.js from content/. Edit the markdown, not this file. -->
${nav(current, false)}

<main>
${main}
</main>

${footer()}

<div class="lightbox-overlay" id="lightbox">
  <button class="lightbox-close" id="lightbox-close" type="button" aria-label="Close enlarged image">&times;</button>
  <span class="blur-frame" id="lightbox-frame">
    <img id="lightbox-img" src="" alt="">
    <span class="blur-patch" id="lightbox-blur" hidden></span>
  </span>
</div>

<script src="site.js"></script>
</body>
</html>
`;
}

/* ---------- case studies ---------- */
const cases = CASE_ORDER.map((slug) => {
  const { meta, body } = parseFront(rd(`content/case-studies/${slug}.md`));
  return { slug, meta, secs: sections(body), href: `case-${slug}.html` };
});

for (const [idx, c] of cases.entries()) {
  const { meta } = c;
  const tldr = c.secs.find((s) => s.id === 'tl-dr');
  const rest = c.secs.filter((s) => s.id !== 'tl-dr');
  const facts = [['My role', meta.role], ['Timeline', meta.timeline], ['Team', meta.team], ['Headline result', meta.headline_result]]
    .filter(([, v]) => v);
  const next = cases[(idx + 1) % cases.length];
  const main = `<header class="container page-head">
  <a class="back-link" href="index.html#cases">← All case studies</a>
  <p class="eyebrow">Case study · ${esc(meta.company)} · ${esc(meta.domain)}</p>
  <h1 class="text-display-sm measure-24">${esc(meta.title)}</h1>
  ${facts.length ? `<dl class="facts">${facts.map(([k, v]) => `<div><dt class="label-sm">${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
  ${tldr ? `<div class="text-lede tldr">${tldr.html}</div>` : ''}
</header>

<div class="container prd">
  ${rest.length > 2 ? `<nav class="toc" aria-label="On this page"><p class="eyebrow-sm">On this page</p>${rest.map((s) => `<a href="#${s.id}">${esc(s.title)}</a>`).join('')}</nav>` : ''}
  <article class="prd__body">
${rest.map((s) => `    <section id="${s.id}" class="prd-section">\n      <h2 class="text-h2">${esc(s.title)}</h2>\n      <div class="md">${s.html}</div>\n    </section>`).join('\n')}
    <p class="text-small">Full write-up in progress. More detail on request.</p>
    <a class="next-link" href="${next.href}"><span class="label-sm">Next case study</span><span class="text-h3">${esc(next.meta.title)} →</span></a>
  </article>
</div>

${contactBand('Have a manual process that should be a product?')}`;
  wr(c.href, page({ title: `${meta.title}, Iakovos Tselentis`, description: meta.card_summary, current: 'cases', main }));
}

function caseCard(c) {
  const chips = (c.meta.chips || '').split(',').map((s) => s.trim()).filter(Boolean);
  return `<a class="case-card" href="${c.href}">
        <p class="eyebrow-sm">${esc(c.meta.domain)}</p>
        <h3 class="text-h3">${esc(c.meta.title)}</h3>
        <p class="text-muted">${esc(c.meta.card_summary || '')}</p>
        ${chips.length ? `<div class="chips">${chips.map((x) => `<span class="metric-chip">${esc(x)}</span>`).join('')}</div>` : ''}
        <span class="case-card__more">Read the case study →</span>
      </a>`;
}
const casesHtml = CASE_GROUPS.map((g) => `    <p class="eyebrow-sm group-label">${g.label}</p>
    <div class="case-grid">
      ${g.slugs.map((s) => caseCard(cases.find((c) => c.slug === s))).join('\n      ')}
    </div>`).join('\n');

/* ---------- writing ---------- */
const articles = fs.readdirSync(path.join(ROOT, 'content/writing'))
  .filter((f) => f.endsWith('.md') && !f.startsWith('_'))
  .map((f) => ({ slug: f.slice(0, -3), ...parseFront(rd(`content/writing/${f}`)) }))
  .filter((a) => a.meta.title && a.meta.draft !== true)
  .sort((a, b) => String(b.meta.date || '').localeCompare(String(a.meta.date || '')));

for (const a of articles.filter((a) => !a.meta.url)) {
  const body = renderBlocks(clean(a.body).replace(/^## (.*)$/gm, '<h2 class="text-h2">$1</h2>'));
  const main = `<header class="container page-head">
  <a class="back-link" href="writing.html">← All writing</a>
  <p class="eyebrow">${esc(a.meta.topic || 'Writing')}${a.meta.date ? ' · ' + esc(a.meta.date) : ''}</p>
  <h1 class="text-display-sm measure-24">${esc(a.meta.title)}</h1>
  ${a.meta.summary ? `<p class="text-lede">${esc(a.meta.summary)}</p>` : ''}
</header>
<article class="container article md">${body}</article>
${contactBand('Want to talk about this?')}`;
  wr(`writing-${a.slug}.html`, page({ title: `${a.meta.title}, Iakovos Tselentis`, description: a.meta.summary, current: 'writing', main }));
}
const articleHref = (a) => a.meta.url || `writing-${a.slug}.html`;
const articleRow = (a) => {
  const ext = !!a.meta.url;
  const src = ext ? (/notion/.test(a.meta.url) ? 'Notion ↗' : /linkedin/.test(a.meta.url) ? 'LinkedIn ↗' : 'Read ↗') : 'Read →';
  return `<a class="writing-row" href="${articleHref(a)}"${ext ? ' target="_blank" rel="noopener"' : ''} data-topic="${esc(a.meta.topic || '')}">
        <span class="writing-row__date">${esc(a.meta.date || '')}</span>
        <span class="writing-row__main"><span class="text-h3">${esc(a.meta.title)}</span>${a.meta.summary ? `<span class="text-muted">${esc(a.meta.summary)}</span>` : ''}</span>
        <span class="label-sm writing-row__src">${src}</span>
      </a>`;
};
const writingHomeHtml = articles.length
  ? `<div class="writing-list">\n      ${articles.slice(0, 3).map(articleRow).join('\n      ')}\n    </div>`
  : '<p class="text-muted">New articles are on the way.</p>';

const topics = [...new Set(articles.map((a) => a.meta.topic).filter(Boolean))];
const featured = articles.find((a) => a.meta.featured) || articles[0];
const others = articles.filter((a) => a !== featured);
wr('writing.html', page({
  title: 'Writing, Iakovos Tselentis',
  description: 'Notes on product, finance and automation by Iakovos Tselentis.',
  current: 'writing',
  main: `<header class="container page-head">
  <p class="eyebrow">Writing</p>
  <h1 class="text-display-sm measure-24">Notes on product, finance and automation</h1>
  ${topics.length > 1 ? `<div class="topic-chips" role="group" aria-label="Filter by topic"><button type="button" class="topic-chip" aria-pressed="true" data-topic="">All</button>${topics.map((t) => `<button type="button" class="topic-chip" aria-pressed="false" data-topic="${esc(t)}">${esc(t)}</button>`).join('')}</div>` : ''}
</header>
<section class="container section--tight-bottom">
  ${featured ? `<a class="writing-featured" href="${articleHref(featured)}"${featured.meta.url ? ' target="_blank" rel="noopener"' : ''} data-topic="${esc(featured.meta.topic || '')}">
    <p class="eyebrow-sm">Featured${featured.meta.topic ? ' · ' + esc(featured.meta.topic) : ''}</p>
    <h2 class="text-h1">${esc(featured.meta.title)}</h2>
    ${featured.meta.summary ? `<p class="text-muted">${esc(featured.meta.summary)}</p>` : ''}
    <span class="label-sm">${[featured.meta.date, featured.meta.read_time].filter(Boolean).map(esc).join(' · ')}${featured.meta.url ? ' Read ↗' : ' Read →'}</span>
  </a>` : '<p class="text-muted">New articles are on the way.</p>'}
  ${others.length ? `<div class="writing-list">\n      ${others.map(articleRow).join('\n      ')}\n    </div>` : ''}
  <p class="text-small">More articles on decision-making and on AI in the workplace are coming soon.</p>
</section>
${contactBand('Want to talk about any of these?')}`,
}));

/* ---------- ways of working ---------- */
{
  const { meta, body } = parseFront(rd('content/ways-of-working.md'));
  const secs = sections(body);
  const intro = secs.find((s) => s.id === 'intro');
  const rest = secs.filter((s) => s.id !== 'intro');
  wr('ways-of-working.html', page({
    title: 'Ways of working, Iakovos Tselentis',
    description: meta.description,
    current: 'wow',
    main: `<header class="container page-head">
  <p class="eyebrow">Ways of working &amp; culture</p>
  <h1 class="text-display-sm measure-24">${esc(meta.title)}</h1>
  ${intro ? `<div class="text-lede">${intro.html}</div>` : ''}
</header>
${rest.map((s) => `<section class="container section wow-section" id="${s.id}">
  <h2 class="eyebrow">${esc(s.title)}</h2>
  <div class="md">${s.html}</div>
</section>`).join('\n')}
<section class="container section wow-section">
  <h2 class="eyebrow">More on how I think</h2>
  <a class="link-row" href="writing.html"><span class="text-h3">Articles on product, finance and automation</span><span class="label-sm">All writing →</span></a>
</section>
${contactBand('Want to work this way together?')}`,
  }));
}

/* ---------- inject into hand-written pages ---------- */
function inject(file, marker, html) {
  const src = rd(file);
  const re = new RegExp(`(<!-- build:${marker} -->)[\\s\\S]*?(<!-- /build:${marker} -->)`);
  if (!re.test(src)) return;
  wr(file, src.replace(re, `$1\n${html}\n$2`));
}
inject('index.html', 'nav', nav('', true));
inject('index.html', 'footer', footer());
inject('index.html', 'cases', casesHtml);
inject('index.html', 'writing', writingHomeHtml);
inject('interests.html', 'nav', nav('interests', false));
inject('interests.html', 'footer', footer());

console.log(`Built ${cases.length} case studies, ${articles.length} published article(s), writing.html, ways-of-working.html; updated index.html and interests.html.`);
