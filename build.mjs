// melihcan.net statik site üreticisi
// İçerik: content/ (Markdown + YAML)  →  Çıktı: dist/
// Çalıştırma: npm run build

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import yaml from 'js-yaml';
import { marked } from 'marked';
import sharp from 'sharp';
import { t, LANGS } from './src/i18n.mjs';
import { icon } from './src/icons.mjs';
import { art, PALETTES, CATEGORY_STYLE } from './src/art.mjs';

const ROOT = path.dirname(new URL(import.meta.url).pathname);
const CONTENT = path.join(ROOT, 'content');
const DIST = path.join(ROOT, 'dist');
const BUILD_DATE = new Date().toISOString().slice(0, 10);

// ---------------------------------------------------------------- yardımcılar
const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const slugify = (s = '') =>
  String(s)
    .toLowerCase()
    .replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/i̇/g, 'i')
    .replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u').replace(/â/g, 'a').replace(/î/g, 'i').replace(/û/g, 'u')
    .normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const isoDate = (d) => (d ? new Date(d).toISOString().slice(0, 10) : BUILD_DATE);
const write = (rel, data) => {
  const file = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, data);
};
const readYaml = (rel) => yaml.load(fs.readFileSync(path.join(CONTENT, rel), 'utf8'));
function readFrontmatter(file) {
  const raw = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { data: {}, body: raw };
  return { data: yaml.load(m[1]) || {}, body: m[2].trim() };
}
const hash = (s) => crypto.createHash('md5').update(s).digest('hex').slice(0, 8);
const formatDate = (d, lang) =>
  new Date(d).toLocaleDateString(t[lang].dateLocale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const readingTime = (md) => Math.max(1, Math.round(md.split(/\s+/).filter(Boolean).length / 200));

// ---------------------------------------------------------------- içerik
const site = readYaml('site.yml');
const SITE_URL = String(site.url).replace(/\/$/, '');
const abs = (p) => SITE_URL + p;
const areas = (readYaml('areas.yml').areas || []).filter(Boolean);

const STATUSES = ['active', 'development', 'completed', 'archived'];
const projects = fs
  .readdirSync(path.join(CONTENT, 'projects'))
  .filter((f) => f.endsWith('.md'))
  .map((f) => {
    const { data } = readFrontmatter(path.join(CONTENT, 'projects', f));
    data.slug = slugify(data.slug || f.replace(/\.md$/, ''));
    if (!STATUSES.includes(data.status)) data.status = 'active';
    data.technologies = (data.technologies || []).filter(Boolean);
    data.order = Number(data.order ?? 99);
    data.coverStyle = PALETTES[data.coverStyle] ? data.coverStyle : 'hex';
    return data;
  })
  .filter((p) => !p.draft)
  .sort((a, b) => a.order - b.order);

const posts = fs
  .readdirSync(path.join(CONTENT, 'posts'))
  .filter((f) => f.endsWith('.md'))
  .map((f) => {
    const { data, body } = readFrontmatter(path.join(CONTENT, 'posts', f));
    data.slug = slugify(data.slug || f.replace(/\.md$/, ''));
    data.lang = LANGS.includes(data.lang) ? data.lang : 'tr';
    data.date = isoDate(data.date);
    data.updated = data.updated ? isoDate(data.updated) : data.date;
    data.body = body;
    data.minutes = readingTime(body);
    data.coverStyle = PALETTES[data.coverStyle] ? data.coverStyle : CATEGORY_STYLE[data.category] || 'hex';
    return data;
  })
  .filter((p) => !p.draft)
  .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

const services = (readYaml('services.yml').services || [])
  .filter((x) => x && !x.draft)
  .map((x) => ({ ...x, slug: slugify(x.slug || x.tr?.title), group: x.group === 'digital' ? 'digital' : 'smb', coverStyle: PALETTES[x.coverStyle] ? x.coverStyle : 'hex' }));
const SERVICE_GROUPS = ['smb', 'digital'];
const FAQ_GROUPS = ['general', 'qr', 'shoot', 'digital'];
const faqs = (readYaml('faq.yml').faq || []).filter((x) => x && x.tr?.q);

// ---------------------------------------------------------------- URL'ler
const U = {
  home: (l) => `/${l}/`,
  about: (l) => `/${l}/about/`,
  areas: (l) => `/${l}/areas/`,
  projects: (l) => `/${l}/projects/`,
  project: (l, s) => `/${l}/projects/${s}/`,
  writing: (l) => `/${l}/writing/`,
  post: (p) => `/${p.lang}/writing/${p.slug}/`,
  contact: (l) => `/${l}/contact/`,
  services: (l) => `/${l}/services/`,
  service: (l, s) => `/${l}/services/${s}/`,
  faq: (l) => `/${l}/faq/`,
};
// Bir dilde listelenecek yazılar: o dildekiler + çevirisi olmayan diğer dildekiler
const postsFor = (lang) => posts.filter((x) => x.lang === lang || !translationOf(x, lang));
const translationOf = (post, lang) =>
  post.translationKey ? posts.find((p) => p.lang === lang && p.translationKey === post.translationKey) : null;

// ---------------------------------------------------------------- görseller
const media = {}; // "/media/x.jpg" -> { w, h, widths }
const WIDTHS = [480, 800, 1200, 1600];
async function processMedia() {
  const dir = path.join(CONTENT, 'media');
  if (!fs.existsSync(dir)) return;
  for (const f of fs.readdirSync(dir)) {
    const src = path.join(dir, f);
    const ext = path.extname(f).toLowerCase();
    fs.mkdirSync(path.join(DIST, 'media'), { recursive: true });
    fs.copyFileSync(src, path.join(DIST, 'media', f));
    if (!['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) continue;
    const img = sharp(src).rotate();
    const meta = await img.metadata();
    const w0 = meta.orientation >= 5 ? meta.height : meta.width;
    const h0 = meta.orientation >= 5 ? meta.width : meta.height;
    const base = f.slice(0, -ext.length);
    const widths = WIDTHS.filter((w) => w < w0).concat(w0 <= 1600 ? [w0] : []);
    for (const w of widths) {
      await sharp(src).rotate().resize({ width: w }).webp({ quality: 78 }).toFile(path.join(DIST, 'media', `${base}-${w}.webp`));
    }
    media[`/media/${f}`] = { w: w0, h: h0, widths, base };
  }
}

function picture(src, alt, { sizes = '100vw', cls = '', eager = false } = {}) {
  const m = media[src];
  const loading = eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"';
  if (!m) return `<img class="${cls}" src="${esc(src)}" alt="${esc(alt)}" ${loading}>`;
  const srcset = m.widths.map((w) => `/media/${m.base}-${w}.webp ${w}w`).join(', ');
  return `<picture><source type="image/webp" srcset="${srcset}" sizes="${sizes}"><img class="${cls}" src="${esc(src)}" width="${m.w}" height="${m.h}" alt="${esc(alt)}" ${loading}></picture>`;
}

// Otomatik kapak (SVG). Gerçek görsel yüklenmemişse kullanılır; stil kategoriye/içeriğe göre değişir.
function writeCover(key, style) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" width="1200" height="675">${art(style, key, 1200, 675)}</svg>`;
  write(`covers/${key}.svg`, svg);
  return `/covers/${key}.svg`;
}

function wrapLines(text, max) {
  const words = String(text).split(/\s+/);
  const lines = [''];
  for (const wd of words) {
    const cur = lines[lines.length - 1];
    if ((cur + ' ' + wd).trim().length > max && cur) lines.push(wd);
    else lines[lines.length - 1] = (cur + ' ' + wd).trim();
  }
  return lines;
}

// Sosyal medya paylaşım görseli (1200x630 PNG)
async function writeOg(key, title, kicker, { photo = false, lang = 'tr', style = 'hex' } = {}) {
  const accent = PALETTES[style]?.[0] || '#ff4f8b';
  const W = 1200, H = 630;
  let lines = wrapLines(title, photo ? 21 : 28);
  if (lines.length > 4) lines = [...lines.slice(0, 3), lines[3] + '…'];
  const fs_ = photo ? (lines.length > 3 ? 40 : 44) : lines.length > 3 ? 50 : 56;
  const startY = 330 - ((lines.length - 1) * fs_ * 1.18) / 2;
  const text = lines
    .map((ln, i) => `<text x="80" y="${(startY + i * fs_ * 1.18).toFixed(0)}" font-size="${fs_}" font-weight="700" fill="#ffffff">${esc(ln)}</text>`)
    .join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="DejaVu Sans, Liberation Sans, Arial, sans-serif">
${art(style, 'og-' + key, W, H)}
<rect x="0" y="0" width="${photo ? 760 : W}" height="${H}" fill="#0b0b0e" fill-opacity="${photo ? 0.75 : 0.55}"/>
<text x="80" y="110" font-size="26" fill="${accent}" font-weight="700" letter-spacing="2">${esc(kicker.toLocaleUpperCase(lang === 'tr' ? 'tr-TR' : 'en'))}</text>
${text}
<text x="80" y="560" font-size="28" fill="#ffffff" fill-opacity=".75">melihcan.net</text>
<rect x="80" y="130" width="64" height="4" fill="${accent}"/>
</svg>`;
  let img = sharp(Buffer.from(svg));
  if (photo && site.photo && fs.existsSync(path.join(CONTENT, site.photo.replace(/^\/media\//, 'media/')))) {
    const ph = await sharp(path.join(CONTENT, site.photo.replace(/^\/media\//, 'media/')))
      .rotate().resize(440, H, { fit: 'cover', position: 'attention' }).toBuffer();
    img = sharp(await img.png().toBuffer()).composite([{ input: ph, left: W - 440, top: 0 }]);
  }
  fs.mkdirSync(path.join(DIST, 'og'), { recursive: true });
  await img.jpeg({ quality: 82 }).toFile(path.join(DIST, 'og', `${key}.jpg`));
  return `/og/${key}.jpg`;
}

// ---------------------------------------------------------------- JSON-LD
const PERSON_ID = abs('/#person');
const WEBSITE_ID = abs('/#website');
function personLd(lang) {
  return {
    '@type': 'Person',
    '@id': PERSON_ID,
    name: site.name,
    url: abs(U.home(lang)),
    image: abs(site.photo),
    email: `mailto:${site.email}`,
    birthPlace: { '@type': 'Country', name: lang === 'tr' ? 'Türkiye' : 'Türkiye (Turkey)' },
    alumniOf: { '@type': 'CollegeOrUniversity', name: 'Trakya Üniversitesi', sameAs: 'https://www.trakya.edu.tr' },
    knowsAbout: areas.map((a) => a[lang]?.title).filter(Boolean),
    sameAs: (site.socials || []).filter((s) => s.icon !== 'globe').map((s) => s.url),
  };
}
const websiteLd = () => ({
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  url: abs('/'),
  name: site.name,
  inLanguage: ['tr-TR', 'en'],
  publisher: { '@id': PERSON_ID },
});
const breadcrumbLd = (crumbs) => ({
  '@type': 'BreadcrumbList',
  itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: abs(c.url) })),
});
const pageLd = (type, lang, p, title, description, extra = {}) => ({
  '@type': type,
  '@id': abs(p) + '#webpage',
  url: abs(p),
  name: title,
  description,
  inLanguage: lang === 'tr' ? 'tr-TR' : 'en',
  isPartOf: { '@id': WEBSITE_ID },
  ...extra,
});

// ---------------------------------------------------------------- şablon
let CSS_V = '';
let JS_V = '';
const sitemap = [];

function layout({ lang, path: p, alternates, title, description, og, ogType = 'website', ld = [], body, crumbs, noindex, active }) {
  const L = t[lang];
  const other = lang === 'tr' ? 'en' : 'tr';
  const otherHref = alternates?.[other] || U.home(other);
  const fullTitle = title;
  const ogImg = abs(og || '/og/default.jpg');
  const graph = [...ld];
  if (crumbs) graph.push(breadcrumbLd(crumbs));
  const altLinks = alternates
    ? Object.entries(alternates)
        .map(([l, u]) => `<link rel="alternate" hreflang="${l === 'tr' ? 'tr' : 'en'}" href="${abs(u)}">`)
        .join('\n') + (alternates.tr ? `\n<link rel="alternate" hreflang="x-default" href="${abs(alternates.tr)}">` : '')
    : '';
  if (!noindex) sitemap.push({ loc: p, alternates, lastmod: BUILD_DATE });
  const navItems = ['home', 'about', 'areas', 'services', 'projects', 'writing', 'faq', 'contact'];
  const nav = navItems
    .map((k) => `<a href="${U[k](lang)}"${active === k ? ' aria-current="page"' : ''}>${L.nav[k]}</a>`)
    .join('');
  const ga = site.ga4Id
    ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${esc(site.ga4Id)}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${esc(site.ga4Id)}');</script>`
    : '';
  const crumbHtml = crumbs
    ? `<nav class="crumbs container" aria-label="Breadcrumb"><ol>${crumbs
        .map((c, i) => (i === crumbs.length - 1 ? `<li aria-current="page">${esc(c.name)}</li>` : `<li><a href="${c.url}">${esc(c.name)}</a></li>`))
        .join('')}</ol></nav>`
    : '';
  const socials = (site.socials || [])
    .map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener me" aria-label="${esc(s.name)}" title="${esc(s.name)}">${icon(s.icon, 20)}</a>`)
    .join('');

  return `<!doctype html>
<html lang="${lang}" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex, follow">' : '<meta name="robots" content="index, follow, max-image-preview:large">'}
${noindex ? '' : `<link rel="canonical" href="${abs(p)}">`}
${altLinks}
<meta name="author" content="${esc(site.name)}">
<meta name="theme-color" content="#0c0c0f" media="(prefers-color-scheme: dark)">
<meta name="theme-color" content="#f7f7f8" media="(prefers-color-scheme: light)">
${site.googleVerification ? `<meta name="google-site-verification" content="${esc(site.googleVerification)}">` : ''}
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:locale" content="${L.locale}">
<meta property="og:locale:alternate" content="${t[other].locale}">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${abs(p)}">
<meta property="og:image" content="${ogImg}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(fullTitle)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${ogImg}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="alternate" type="application/rss+xml" title="${esc(site.name)} — ${esc(L.nav.writing)}" href="/${lang}/feed.xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap">
<link rel="stylesheet" href="/assets/style.css?v=${CSS_V}">
<script>(function(d){d.classList.replace('no-js','js');try{var t=localStorage.getItem('theme');if(t==='dark'||t==='light')d.setAttribute('data-theme',t)}catch(e){}})(document.documentElement)</script>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>
${ga}
</head>
<body>
<a class="skip" href="#main">${L.skip}</a>
<header class="site-header">
  <div class="container header-inner">
    <a class="brand" href="${U.home(lang)}" aria-label="${esc(site.name)} — ${L.nav.home}">melihcan<span>.net</span></a>
    <nav id="site-nav" class="site-nav" aria-label="${L.menu}">
      ${nav}
      <a class="lang-switch" href="${otherHref}" hreflang="${other}" lang="${other}" title="${t[other].langName}">${other.toUpperCase()}</a>
    </nav>
    <div class="header-actions">
      <button class="theme-btn" type="button" title="${L.theme}" aria-label="${L.theme}"><span class="i-moon">${icon('moon', 20)}</span><span class="i-sun">${icon('sun', 20)}</span></button>
      <button class="menu-btn" type="button" aria-expanded="false" aria-controls="site-nav">${icon('menu', 22)}<span class="sr">${L.menu}</span></button>
    </div>
  </div>
</header>
${crumbHtml}
<main id="main">
${body}
</main>
<footer class="site-footer">
  <div class="container footer-grid">
    <div>
      <a class="brand" href="${U.home(lang)}">melihcan<span>.net</span></a>
      <p class="muted">${L.footer.tagline}</p>
      <a class="footer-mail" href="mailto:${site.email}">${icon('mail', 18)} ${site.email}</a>
    </div>
    <nav class="footer-nav" aria-label="Footer">${nav}</nav>
    <div class="socials">${socials}</div>
  </div>
  <div class="container footer-bottom muted">© ${new Date().getFullYear()} ${esc(site.name)}. ${L.footer.rights} · <a href="${otherHref}" hreflang="${other}" lang="${other}">${t[other].langName}</a></div>
</footer>
<script src="/assets/main.js?v=${JS_V}" defer></script>
</body>
</html>`;
}

// ---------------------------------------------------------------- bileşenler
const statusBadge = (s, lang) => `<span class="badge badge-${s}">${t[lang].status[s]}</span>`;
const freeBadge = (p, lang) => (p.free ? `<span class="badge badge-free">${t[lang].projects.free}</span>` : '');
const projectImage = (p, lang, opts) =>
  p.image ? picture(p.image, p[lang]?.imageAlt || p[lang]?.title, opts) : `<img src="${p._cover}" alt="${esc(p[lang]?.imageAlt || p[lang]?.title)}" width="1200" height="675" loading="lazy" decoding="async">`;
const postImage = (p, opts) =>
  p.image ? picture(p.image, p.imageAlt || p.title, opts) : `<img src="${p._cover}" alt="${esc(p.imageAlt || p.title)}" width="1200" height="675" ${opts?.eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}>`;

function projectCard(p, lang) {
  const L = t[lang];
  const c = p[lang] || p.tr;
  return `<article class="card project-card">
  <a class="card-media" href="${U.project(lang, p.slug)}" tabindex="-1" aria-hidden="true">${projectImage(p, lang, { sizes: '(min-width: 900px) 560px, 100vw' })}</a>
  <div class="card-body">
    <div class="card-meta">${statusBadge(p.status, lang)}${freeBadge(p, lang)}</div>
    <h3><a href="${U.project(lang, p.slug)}">${esc(c.title)}</a></h3>
    <p>${esc(c.summary)}</p>
    <dl class="mini-dl"><dt>${L.projects.purpose}</dt><dd>${esc(c.purpose)}</dd>${
      p.technologies.length ? `<dt>${L.projects.tech}</dt><dd>${p.technologies.map(esc).join(', ')}</dd>` : ''
    }</dl>
    <div class="card-actions">
      <a class="link-arrow" href="${U.project(lang, p.slug)}">${L.projects.details} ${icon('arrow', 16)}</a>
      ${p.url ? `<a class="link-ext" href="${esc(p.url)}" target="_blank" rel="noopener">${L.projects.visit} ${icon('external', 15)}</a>` : ''}
    </div>
  </div>
</article>`;
}

function postCard(p, lang, { compact = false } = {}) {
  const L = t[lang];
  const foreign = p.lang !== lang;
  return `<article class="card post-card" data-cat="${esc(p.category)}">
  ${compact ? '' : `<a class="card-media" href="${U.post(p)}" tabindex="-1" aria-hidden="true">${postImage(p, { sizes: '(min-width: 900px) 380px, 100vw' })}</a>`}
  <div class="card-body">
    <div class="card-meta"><span class="cat">${esc(t[lang].categories[p.category] || p.category)}</span><time datetime="${p.date}">${formatDate(p.date, lang)}</time>${
      foreign ? `<span class="badge" title="Türkçe">${L.writing.onlyTr}</span>` : ''
    }</div>
    <h3><a href="${U.post(p)}"${foreign ? ` hreflang="${p.lang}"` : ''}>${esc(p.title)}</a></h3>
    <p>${esc(p.description)}</p>
  </div>
</article>`;
}

function serviceCard(x, lang) {
  const c = x[lang] || x.tr;
  return `<article class="card service-card">
  <a class="card-media" href="${U.service(lang, x.slug)}" tabindex="-1" aria-hidden="true">${
    x.image ? picture(x.image, c.imageAlt || c.title, { sizes: '(min-width: 900px) 360px, 100vw' }) : `<img src="${x._cover}" alt="" width="1200" height="675" loading="lazy" decoding="async">`
  }</a>
  <div class="card-body">
    <h3><a href="${U.service(lang, x.slug)}"><span class="svc-icon">${icon(x.icon, 20)}</span>${esc(c.title)}</a></h3>
    <p>${esc(c.summary)}</p>
    <div class="card-actions"><a class="link-arrow" href="${U.service(lang, x.slug)}">${t[lang].projects.details} ${icon('arrow', 16)}</a></div>
  </div>
</article>`;
}

const processHtml = (lang) =>
  `<ol class="steps steps-4">${t[lang].services.process
    .map((s) => `<li><span class="step-k">${s.k}</span><h3>${s.title}</h3><p>${s.text}</p></li>`)
    .join('')}</ol>`;

const serviceCta = (lang, slug) => {
  const S = t[lang].services;
  return `<section class="collab-band"><div class="container collab-inner">
  <div><h2>${S.ctaTitle}</h2><p>${S.ctaText}</p></div>
  <div class="collab-actions"><a class="btn btn-primary" href="${U.contact(lang)}${slug ? `?topic=${slug}` : ''}">${S.cta} ${icon('arrow', 16)}</a><a class="btn" href="mailto:${site.email}">${icon('mail', 18)} ${site.email}</a></div>
</div></section>`;
};

const sectionHead = (title, lead, link, linkText) =>
  `<div class="section-head"><div><h2>${title}</h2>${lead ? `<p class="muted">${lead}</p>` : ''}</div>${
    link ? `<a class="link-arrow" href="${link}">${linkText} ${icon('arrow', 16)}</a>` : ''
  }</div>`;

const stepsHtml = (lang) =>
  `<ol class="steps">${t[lang].steps
    .map((s) => `<li><span class="step-k">${s.k}</span><h3>${s.title}</h3><p>${s.text}</p></li>`)
    .join('')}</ol>`;

const collabBand = (lang) => {
  const H = t[lang].home;
  return `<section class="collab-band"><div class="container collab-inner">
  <div><h2>${H.collabTitle}</h2><p>${H.collabText}</p></div>
  <div class="collab-actions"><a class="btn btn-primary" href="mailto:${site.email}">${icon('mail', 18)} ${site.email}</a><a class="btn" href="${U.contact(lang)}">${t[lang].nav.contact} ${icon('arrow', 16)}</a></div>
</div></section>`;
};

// ---------------------------------------------------------------- sayfalar
function pageHome(lang) {
  const L = t[lang];
  const H = L.home;
  const p = U.home(lang);
  const featured = projects.filter((x) => x.featured).slice(0, 3);
  const live = projects.filter((x) => x.status === 'active' && x.url);
  const latest = postsFor(lang).slice(0, 3);
  const body = `
<section class="hero container">
  <div class="hero-text">
    <p class="eyebrow">Melihcan</p>
    <h1>${L.slogan}</h1>
    <p class="lead">${L.intro}</p>
    <div class="hero-actions">
      <a class="btn btn-primary" href="${U.projects(lang)}">${H.ctaProjects} ${icon('arrow', 16)}</a>
      <a class="btn" href="${U.contact(lang)}">${H.ctaCollab}</a>
    </div>
    ${live.length ? `<div class="hero-projects"><p class="hero-projects-label">${H.liveLabel}</p><ul>${live
      .map((x) => `<li><a href="${U.project(lang, x.slug)}"><span class="live-dot" aria-hidden="true"></span>${esc((x[lang] || x.tr).title)}${x.free ? ` <span class="badge badge-free">${L.projects.free}</span>` : ''}</a></li>`)
      .join('')}</ul></div>` : ''}
  </div>
  <figure class="hero-photo">${picture(site.photo, site.photoAlt?.[lang] || site.name, { sizes: '(min-width: 900px) 420px, 80vw', eager: true })}</figure>
</section>
<section class="container section projects-home" id="projeler">
  ${sectionHead(H.projectsTitle, H.projectsLead, U.projects(lang), H.projectsAll)}
  <div class="${featured.length >= 3 ? 'grid-3' : 'grid-2'}">${featured.map((x) => projectCard(x, lang)).join('')}</div>
</section>

<section class="container section-tight">${stepsHtml(lang)}</section>

<section class="container section">
  ${sectionHead(H.areasTitle, H.areasLead, U.areas(lang), H.areasAll)}
  <div class="areas-mini">${areas
    .map((a) => `<a class="area-mini" href="${U.areas(lang)}#${slugify(a.en?.title || a.tr.title)}">${icon(a.icon, 22)}<span>${esc(a[lang].title)}</span></a>`)
    .join('')}</div>
</section>

<section class="container section">
  ${sectionHead(L.services.homeTitle, L.services.homeLead, U.services(lang), L.services.all)}
  <div class="grid-services">${services.filter((x) => x.group === 'smb').map((x) => serviceCard(x, lang)).join('')}</div>
</section>

<section class="container section">
  <div class="photo-band">
    <div class="photo-band-art" aria-hidden="true">${`<svg viewBox="0 0 600 340" preserveAspectRatio="xMidYMid slice">${art('aperture', 'photo-band', 600, 340)}</svg>`}</div>
    <div class="photo-band-text">
      <h2>${icon('camera', 24)} ${H.photoTitle}</h2>
      <p>${H.photoText}</p>
      <a class="btn" href="${esc((site.socials || []).find((s) => s.icon === 'pexels')?.url || '#')}" target="_blank" rel="noopener me">${H.photoCta} ${icon('external', 15)}</a>
    </div>
  </div>
</section>

<section class="container section">
  ${sectionHead(H.writingTitle, '', U.writing(lang), H.writingAll)}
  <div class="grid-3">${latest.map((x) => postCard(x, lang)).join('')}</div>
</section>
${collabBand(lang)}`;
  return layout({
    lang, path: p, alternates: { tr: U.home('tr'), en: U.home('en') }, active: 'home',
    title: H.title, description: H.description, og: `/og/home-${lang}.jpg`,
    ld: [websiteLd(), personLd(lang), pageLd('WebPage', lang, p, H.title, H.description, { about: { '@id': PERSON_ID }, primaryImageOfPage: abs(site.photo) })],
    body,
  });
}

function pageAbout(lang) {
  const L = t[lang];
  const A = L.about;
  const p = U.about(lang);
  const body = `
<section class="container page-head about-head">
  <div>
    <h1>${A.h1}</h1>
    <p class="lead">${A.lead}</p>
  </div>
</section>
<section class="container about-grid">
  <figure class="about-photo">${picture(site.photo, site.photoAlt?.[lang] || site.name, { sizes: '(min-width: 900px) 380px, 90vw', eager: true })}</figure>
  <div class="prose">
    ${A.body.map((x) => `<p>${x}</p>`).join('\n')}
    <h2>${A.factsTitle}</h2>
    <dl class="facts">${A.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
  </div>
</section>
<section class="container section">
  <h2>${A.approachTitle}</h2>
  <p class="slogan-quote">“${L.slogan}”</p>
  ${stepsHtml(lang)}
</section>
${collabBand(lang)}`;
  return layout({
    lang, path: p, alternates: { tr: U.about('tr'), en: U.about('en') }, active: 'about',
    title: A.title, description: A.description, og: `/og/about-${lang}.jpg`, ogType: 'profile',
    crumbs: [{ name: L.breadcrumbHome, url: U.home(lang) }, { name: A.h1, url: p }],
    ld: [personLd(lang), pageLd('ProfilePage', lang, p, A.title, A.description, { mainEntity: { '@id': PERSON_ID } })],
    body,
  });
}

function pageAreas(lang) {
  const L = t[lang];
  const A = L.areas;
  const p = U.areas(lang);
  const body = `
<section class="container page-head"><h1>${A.h1}</h1><p class="lead">${A.lead}</p></section>
<section class="container areas-list">
${areas
  .map(
    (a) => `<article class="area" id="${slugify(a.en?.title || a.tr.title)}">
  <div class="area-icon">${icon(a.icon, 28)}</div>
  <div><h2>${esc(a[lang].title)}</h2><p class="muted">${esc(a[lang].intro || '')}</p>
  <ul class="checklist">${(a[lang].items || []).map((i) => `<li>${esc(i)}</li>`).join('')}</ul>${(() => {
    const svc = services.find((x) => x.area === a.icon);
    return svc ? `<p class="area-link"><a class="link-arrow" href="${U.service(lang, svc.slug)}">${L.services.related}: ${esc((svc[lang] || svc.tr).title)} ${icon('arrow', 16)}</a></p>` : '';
  })()}</div>
</article>`
  )
  .join('\n')}
</section>
${collabBand(lang)}`;
  return layout({
    lang, path: p, alternates: { tr: U.areas('tr'), en: U.areas('en') }, active: 'areas',
    title: A.title, description: A.description, og: `/og/areas-${lang}.jpg`,
    crumbs: [{ name: L.breadcrumbHome, url: U.home(lang) }, { name: A.h1, url: p }],
    ld: [pageLd('WebPage', lang, p, A.title, A.description, { about: { '@id': PERSON_ID } })],
    body,
  });
}

function pageProjects(lang) {
  const L = t[lang];
  const P = L.projects;
  const p = U.projects(lang);
  const body = `
<section class="container page-head"><h1>${P.h1}</h1><p class="lead">${P.lead}</p></section>
<section class="container section-tight"><div class="grid-2">${projects.map((x) => projectCard(x, lang)).join('')}</div></section>
${collabBand(lang)}`;
  return layout({
    lang, path: p, alternates: { tr: U.projects('tr'), en: U.projects('en') }, active: 'projects',
    title: P.title, description: P.description, og: `/og/projects-${lang}.jpg`,
    crumbs: [{ name: L.breadcrumbHome, url: U.home(lang) }, { name: P.h1, url: p }],
    ld: [pageLd('CollectionPage', lang, p, P.title, P.description, {
      mainEntity: { '@type': 'ItemList', itemListElement: projects.map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(U.project(lang, x.slug)), name: (x[lang] || x.tr).title })) },
    })],
    body,
  });
}

function pageProject(x, lang) {
  const L = t[lang];
  const P = L.projects;
  const c = x[lang] || x.tr;
  const p = U.project(lang, x.slug);
  const title = c.seoTitle || `${c.title} — ${site.name}`;
  const description = c.seoDescription || c.summary;
  const body = `
<article class="container project-page">
  <header class="page-head">
    <div class="card-meta">${statusBadge(x.status, lang)}${freeBadge(x, lang)}</div>
    <h1>${esc(c.title)}</h1>
    <p class="lead">${esc(c.summary)}</p>
  </header>
  <figure class="project-hero">${projectImage(x, lang, { sizes: '(min-width: 1100px) 1040px, 100vw', eager: true })}</figure>
  <div class="project-layout">
    <div class="prose">${marked.parse(c.body || '')}</div>
    <aside class="project-aside">
      <dl>
        <dt>${P.status}</dt><dd>${t[lang].status[x.status]}</dd>
        <dt>${P.purpose}</dt><dd>${esc(c.purpose)}</dd>
        <dt>${P.tech}</dt><dd>${x.technologies.length ? x.technologies.map(esc).join(', ') : P.notListed}</dd>
        ${x.url ? `<dt>${P.link}</dt><dd><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.url.replace(/^https?:\/\//, ''))}</a></dd>` : ''}
      </dl>
      ${x.url ? `<a class="btn btn-primary btn-block" href="${esc(x.url)}" target="_blank" rel="noopener">${P.visit} ${icon('external', 15)}</a>` : ''}
    </aside>
  </div>
  <p><a class="link-arrow back" href="${U.projects(lang)}">${icon('arrow', 16)} ${P.back}</a></p>
</article>
${collabBand(lang)}`;
  return layout({
    lang, path: p, alternates: { tr: U.project('tr', x.slug), en: U.project('en', x.slug) }, active: 'projects',
    title, description, og: x.ogImage || `/og/project-${x.slug}-${lang}.jpg`,
    crumbs: [{ name: L.breadcrumbHome, url: U.home(lang) }, { name: P.h1, url: U.projects(lang) }, { name: c.title, url: p }],
    ld: [
      pageLd('WebPage', lang, p, title, description, { mainEntity: { '@id': abs(p) + '#project' } }),
      {
        '@type': 'CreativeWork', '@id': abs(p) + '#project', name: c.title, description: c.summary,
        url: x.url || abs(p), image: abs(x.image || x._cover), creator: { '@id': PERSON_ID },
        inLanguage: lang === 'tr' ? 'tr-TR' : 'en', creativeWorkStatus: t.en.status[x.status],
        ...(c.focusKeyword ? { keywords: c.focusKeyword } : {}),
      },
    ],
    body,
  });
}

function pageWriting(lang) {
  const L = t[lang];
  const W = L.writing;
  const p = U.writing(lang);
  const list = posts.filter((x) => x.lang === lang);
  const cats = [...new Set(list.map((x) => x.category))];
  const body = `
<section class="container page-head"><h1>${W.h1}</h1><p class="lead">${W.lead}</p></section>
<section class="container section-tight">
  ${list.length ? '' : `<p class="note writing-empty">${W.soon}</p>`}
  ${list.length ? `<div class="filters" role="group" aria-label="Kategori" hidden>
    <button type="button" class="chip" data-filter="all" aria-pressed="true">${W.all}</button>
    ${cats.map((c) => `<button type="button" class="chip" data-filter="${esc(c)}" aria-pressed="false">${esc(L.categories[c] || c)}</button>`).join('')}
  </div>` : ''}
  <div class="grid-3 post-list">${list.map((x) => postCard(x, lang)).join('')}</div>
</section>`;
  return layout({
    lang, path: p, alternates: { tr: U.writing('tr'), en: U.writing('en') }, active: 'writing',
    title: W.title, description: W.description, og: `/og/writing-${lang}.jpg`,
    crumbs: [{ name: L.breadcrumbHome, url: U.home(lang) }, { name: W.h1, url: p }],
    ld: [pageLd('CollectionPage', lang, p, W.title, W.description, {
      mainEntity: { '@type': 'ItemList', itemListElement: list.map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(U.post(x)), name: x.title })) },
    })],
    body,
  });
}

// Adds anchor ids to h2/h3 and returns a table of contents (for "jump to" links in search results).
function withAnchors(html) {
  const used = new Set();
  const toc = [];
  const out = html.replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (m, d, inner) => {
    const text = inner.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"');
    let id = slugify(text) || 'bolum';
    for (let n = 2; used.has(id); n++) id = `${slugify(text)}-${n}`;
    used.add(id);
    if (d === '2') toc.push({ id, text });
    return `<h${d} id="${id}">${inner}</h${d}>`;
  });
  return { html: out, toc };
}

function pagePost(x) {
  const lang = x.lang;
  const L = t[lang];
  const W = L.writing;
  const p = U.post(x);
  const other = lang === 'tr' ? 'en' : 'tr';
  const tr = translationOf(x, other);
  const alternates = { [lang]: p, ...(tr ? { [other]: U.post(tr) } : {}) };
  const related = posts
    .filter((y) => y !== x && y.lang === lang)
    .sort((a, b) => (b.category === x.category) - (a.category === x.category))
    .slice(0, 3);
  const title = x.seoTitle || x.title;
  const ogImg = x.ogImage || `/og/post-${x.slug}.jpg`;
  const content = withAnchors(marked.parse(x.body));
  const tocItems = content.toc.filter((h) => !/^(kaynaklar|sources)$/i.test(h.text.trim()));
  const tocHtml = tocItems.length >= 3
    ? `<nav class="toc" aria-label="${esc(W.toc)}"><p class="toc-title">${esc(W.toc)}</p><ol>${tocItems.map((h) => `<li><a href="#${h.id}">${esc(h.text)}</a></li>`).join('')}</ol></nav>`
    : '';
  const body = `
<article class="post">
  <header class="container post-head">
    <div class="card-meta"><span class="cat">${esc(L.categories[x.category] || x.category)}</span><time datetime="${x.date}">${formatDate(x.date, lang)}</time><span>${x.minutes} ${W.minutes}</span></div>
    <h1>${esc(x.title)}</h1>
    <p class="lead">${esc(x.description)}</p>
  </header>
  <figure class="container post-cover">${postImage(x, { sizes: '(min-width: 1100px) 1040px, 100vw', eager: true })}</figure>
  <div class="container"><div class="prose post-body">${tocHtml ? content.html.replace(/<h2 /, tocHtml + '<h2 ') : content.html}</div>
  <aside class="author-box">
    ${picture(site.photo, site.photoAlt?.[lang] || site.name, { sizes: '72px', cls: 'avatar' })}
    <div><p class="muted small">${W.author}</p><p><a href="${U.about(lang)}"><strong>${esc(site.name)}</strong></a></p><p class="muted">${W.authorBio}</p></div>
  </aside></div>
</article>
<section class="container section">
  ${sectionHead(W.related, '', U.writing(lang), W.back)}
  <div class="grid-3">${related.map((y) => postCard(y, lang)).join('')}</div>
</section>
${collabBand(lang)}`;
  return layout({
    lang, path: p, alternates, active: 'writing', ogType: 'article',
    title, description: x.description, og: ogImg,
    crumbs: [{ name: L.breadcrumbHome, url: U.home(lang) }, { name: L.nav.writing, url: U.writing(lang) }, { name: x.title, url: p }],
    ld: [{
      '@type': 'Article', '@id': abs(p) + '#article', headline: x.title, description: x.description,
      datePublished: x.date, dateModified: x.updated, inLanguage: lang === 'tr' ? 'tr-TR' : 'en',
      author: { '@id': PERSON_ID, '@type': 'Person', name: site.name, url: abs(U.about(lang)) },
      publisher: { '@id': PERSON_ID },
      image: [abs(ogImg)], mainEntityOfPage: abs(p),
      articleSection: L.categories[x.category] || x.category,
      ...(x.focusKeyword ? { keywords: x.focusKeyword } : {}),
      wordCount: x.body.split(/\s+/).length,
    }],
    body,
  });
}

function pageServices(lang) {
  const L = t[lang];
  const S = L.services;
  const p = U.services(lang);
  const body = `
<section class="container page-head"><h1>${S.h1}</h1><p class="lead">${S.lead}</p></section>
${SERVICE_GROUPS.map((g, i) => {
    const list = services.filter((x) => x.group === g);
    return list.length
      ? `<section class="container ${i ? 'section' : 'section-tight'}" id="${g}">${sectionHead(S.groups[g].title, S.groups[g].lead)}<div class="grid-services">${list.map((x) => serviceCard(x, lang)).join('')}</div></section>`
      : '';
  }).join('\n')}
<section class="container section"><h2>${S.processTitle}</h2><div class="mt">${processHtml(lang)}</div></section>
<section class="container section">
  <h2>${S.faqTitle}</h2>
  <div class="faq">${faqs.filter((f) => f.group !== 'digital').slice(0, 4).map((f) => faqItem(f, lang)).join('')}</div>
  <p class="mt"><a class="link-arrow" href="${U.faq(lang)}">${L.faq.servicesLink} ${icon('arrow', 16)}</a></p>
</section>
${serviceCta(lang)}`;
  return layout({
    lang, path: p, alternates: { tr: U.services('tr'), en: U.services('en') }, active: 'services',
    title: S.title, description: S.description, og: `/og/services-${lang}.jpg`,
    crumbs: [{ name: L.breadcrumbHome, url: U.home(lang) }, { name: L.nav.services, url: p }],
    ld: [
      pageLd('CollectionPage', lang, p, S.title, S.description, {
        mainEntity: { '@type': 'ItemList', itemListElement: services.map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(U.service(lang, x.slug)), name: (x[lang] || x.tr).title })) },
      }),
    ],
    body,
  });
}

function pageService(x, lang) {
  const L = t[lang];
  const S = L.services;
  const c = x[lang] || x.tr;
  const p = U.service(lang, x.slug);
  const title = c.seoTitle || `${c.title} — ${site.name}`;
  const description = c.seoDescription || c.summary;
  const others = services.filter((y) => y !== x && y.group === x.group);
  const body = `
<article class="container service-page">
  <header class="page-head">
    <p class="eyebrow svc-eyebrow">${icon(x.icon, 18)} ${L.nav.services}</p>
    <h1>${esc(c.title)}</h1>
    <p class="lead">${esc(c.summary)}</p>
    <p class="hero-actions"><a class="btn btn-primary" href="${U.contact(lang)}?topic=${x.slug}">${S.cta} ${icon('arrow', 16)}</a></p>
  </header>
  <figure class="project-hero">${
    x.image ? picture(x.image, c.imageAlt || c.title, { sizes: '(min-width: 1100px) 1040px, 100vw', eager: true }) : `<img src="${x._cover}" alt="${esc(c.imageAlt || c.title)}" width="1200" height="675" fetchpriority="high">`
  }</figure>
  <div class="project-layout">
    <div class="prose">
      <p>${esc(c.intro)}</p>
      <h2>${S.includes}</h2>
      <ul class="checklist">${(c.includes || []).map((i) => `<li>${esc(i)}</li>`).join('')}</ul>
      ${c.note ? `<p class="note"><strong>${S.note}:</strong> ${esc(c.note)}</p>` : ''}
    </div>
    <aside class="project-aside">
      <dl><dt>${S.audience}</dt>${(c.audience || []).map((a) => `<dd>${esc(a)}</dd>`).join('')}</dl>
      <a class="btn btn-primary btn-block" href="${U.contact(lang)}?topic=${x.slug}">${S.cta}</a>
      <a class="btn btn-block" href="mailto:${site.email}?subject=${encodeURIComponent(c.title)}">${icon('mail', 18)} ${site.email}</a>
    </aside>
  </div>
  <h2>${S.processTitle}</h2>
  <div class="mt">${processHtml(lang)}</div>
</article>
<section class="container section">
  ${sectionHead(S.other, '', U.services(lang), S.back)}
  <div class="grid-services">${others.map((y) => serviceCard(y, lang)).join('')}</div>
</section>
${serviceCta(lang, x.slug)}`;
  return layout({
    lang, path: p, alternates: { tr: U.service('tr', x.slug), en: U.service('en', x.slug) }, active: 'services',
    title, description, og: `/og/service-${x.slug}-${lang}.jpg`,
    crumbs: [{ name: L.breadcrumbHome, url: U.home(lang) }, { name: L.nav.services, url: U.services(lang) }, { name: c.title, url: p }],
    ld: [
      pageLd('WebPage', lang, p, title, description, { mainEntity: { '@id': abs(p) + '#service' } }),
      {
        '@type': 'Service', '@id': abs(p) + '#service', name: c.title, description: c.summary, url: abs(p),
        serviceType: c.title, provider: { '@id': PERSON_ID }, image: abs(x.image || `/og/service-${x.slug}-${lang}.jpg`),
        audience: { '@type': 'BusinessAudience', name: (c.audience || []).join(', ') },
      },
    ],
    body,
  });
}

const plain = (md) => String(md).replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
function faqItem(f, lang) {
  const c = f[lang] || f.tr;
  return `<details><summary>${esc(c.q)}</summary><p>${marked.parseInline(String(c.a))}</p></details>`;
}

function pageFaq(lang) {
  const L = t[lang];
  const F = L.faq;
  const p = U.faq(lang);
  const groups = FAQ_GROUPS.concat([...new Set(faqs.map((f) => f.group))].filter((g) => !FAQ_GROUPS.includes(g)));
  const body = `
<section class="container page-head"><h1>${F.h1}</h1><p class="lead">${F.lead}</p></section>
<section class="container faq-page">
${groups
  .map((g) => {
    const list = faqs.filter((f) => (f.group || 'general') === g);
    return list.length ? `<div class="faq-group" id="${g}"><h2>${esc(F.groups[g] || g)}</h2><div class="faq">${list.map((f) => faqItem(f, lang)).join('')}</div></div>` : '';
  })
  .join('\n')}
  <aside class="email-card faq-more">
    <h2 class="h3">${F.moreTitle}</h2>
    <p class="muted">${F.moreText}</p>
    <a class="email-big" href="mailto:${site.email}">${icon('mail', 26)} ${site.email}</a>
  </aside>
</section>
${serviceCta(lang)}`;
  return layout({
    lang, path: p, alternates: { tr: U.faq('tr'), en: U.faq('en') }, active: 'faq',
    title: F.title, description: F.description, og: `/og/faq-${lang}.jpg`,
    crumbs: [{ name: L.breadcrumbHome, url: U.home(lang) }, { name: F.h1, url: p }],
    ld: [{
      ...pageLd('FAQPage', lang, p, F.title, F.description),
      mainEntity: faqs.map((f) => {
        const c = f[lang] || f.tr;
        return { '@type': 'Question', name: c.q, acceptedAnswer: { '@type': 'Answer', text: plain(c.a) } };
      }),
    }],
    body,
  });
}

function pageContact(lang) {
  const L = t[lang];
  const C = L.contact;
  const p = U.contact(lang);
  const socials = (site.socials || [])
    .map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener me">${icon(s.icon, 20)} <span>${esc(s.name)}</span></a></li>`)
    .join('');
  const body = `
<section class="container page-head"><h1>${C.h1}</h1><p class="lead">${C.lead}</p></section>
<section class="container contact-grid">
  <div>
    <h2>${C.areasTitle}</h2>
    <ul class="checklist cols">${C.collab.map((x) => `<li>${x}</li>`).join('')}</ul>
    <div class="email-card">
      <p class="muted">${C.emailText}</p>
      <a class="email-big" href="mailto:${site.email}">${icon('mail', 26)} ${site.email}</a>
    </div>
    <h2 class="h3">${C.socialTitle}</h2>
    <ul class="social-list">${socials}</ul>
  </div>
  <form class="contact-form card" id="contact-form" data-email="${site.email}" novalidate>
    <h2 class="h3">${C.formTitle}</h2>
    <label>${C.name}<input name="name" autocomplete="name" required></label>
    <label>${C.email}<input name="email" type="email" autocomplete="email" required></label>
    <label>${C.topic}<select name="topic">${C.topics.slice(0, 3).map((x) => `<option>${x}</option>`).join('')}${SERVICE_GROUPS.map(
      (g) => `<optgroup label="${esc(L.services.groups[g].title)}">${services
        .filter((x) => x.group === g)
        .map((x) => `<option value="${esc((x[lang] || x.tr).title)}" data-slug="${x.slug}">${esc((x[lang] || x.tr).title)}</option>`)
        .join('')}</optgroup>`
    ).join('')}<option>${C.topics[3]}</option></select></label>
    <label>${C.message}<textarea name="message" rows="6" required></textarea></label>
    <button class="btn btn-primary btn-block" type="submit">${icon('mail', 18)} ${C.send}</button>
    <p class="muted small">${C.formNote}</p>
    <noscript><p class="note">${C.noscript}</p></noscript>
  </form>
</section>`;
  return layout({
    lang, path: p, alternates: { tr: U.contact('tr'), en: U.contact('en') }, active: 'contact',
    title: C.title, description: C.description, og: `/og/contact-${lang}.jpg`,
    crumbs: [{ name: L.breadcrumbHome, url: U.home(lang) }, { name: L.nav.contact, url: p }],
    ld: [pageLd('ContactPage', lang, p, C.title, C.description, { about: { '@id': PERSON_ID } })],
    body,
  });
}

function page404() {
  const body = `<section class="container page-head notfound">
  <p class="eyebrow">404</p>
  <h1>${t.tr.notFound.title}</h1>
  <p class="lead">${t.tr.notFound.text}</p>
  <p class="hero-actions"><a class="btn btn-primary" href="/tr/">${t.tr.notFound.home}</a><a class="btn" href="/en/" lang="en">${t.en.notFound.home}</a></p>
</section>`;
  return layout({ lang: 'tr', path: '/404.html', title: `404 — ${t.tr.notFound.title}`, description: t.tr.notFound.text, body, noindex: true });
}

function rss(lang) {
  const list = posts.filter((x) => x.lang === lang).slice(0, 30);
  const items = list
    .map(
      (x) => `<item><title>${esc(x.title)}</title><link>${abs(U.post(x))}</link><guid>${abs(U.post(x))}</guid><pubDate>${new Date(x.date).toUTCString()}</pubDate><description>${esc(x.description)}</description></item>`
    )
    .join('');
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>${esc(site.name)} — ${esc(t[lang].nav.writing)}</title><link>${abs(U.writing(lang))}</link><description>${esc(t[lang].writing.description)}</description><language>${lang}</language>${items}</channel></rss>`;
}

// ---------------------------------------------------------------- derleme
async function build() {
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(DIST, { recursive: true });

  // Statik dosyalar
  const css = fs.readFileSync(path.join(ROOT, 'src/style.css'), 'utf8');
  const js = fs.readFileSync(path.join(ROOT, 'src/main.js'), 'utf8');
  CSS_V = hash(css);
  JS_V = hash(js);
  write('assets/style.css', css);
  write('assets/main.js', js);
  for (const f of fs.readdirSync(path.join(ROOT, 'public'), { withFileTypes: true })) {
    if (f.isFile()) fs.copyFileSync(path.join(ROOT, 'public', f.name), path.join(DIST, f.name));
  }

  await processMedia();
  if (site.photo && media[site.photo]) {
    await sharp(path.join(CONTENT, 'media', path.basename(site.photo))).rotate()
      .resize(180, 180, { fit: 'cover', position: 'attention' }).png().toFile(path.join(DIST, 'apple-touch-icon.png'));
  }

  // Kapaklar ve paylaşım görselleri
  for (const x of projects) x._cover = writeCover(`project-${x.slug}`, x.coverStyle);
  for (const x of posts) x._cover = writeCover(`post-${x.slug}`, x.coverStyle);
  for (const x of services) x._cover = writeCover(`service-${x.slug}`, x.coverStyle);

  await writeOg('default', t.tr.slogan, site.name, { photo: true });
  for (const l of LANGS) {
    const L = t[l];
    await writeOg(`home-${l}`, L.slogan, site.name, { photo: true, lang: l });
    await writeOg(`about-${l}`, L.about.lead, L.nav.about, { photo: true, lang: l });
    await writeOg(`areas-${l}`, L.areas.h1, site.name, { lang: l, style: 'blueprint' });
    await writeOg(`services-${l}`, L.services.h1, site.name, { lang: l, style: 'film' });
    await writeOg(`faq-${l}`, L.faq.h1, site.name, { lang: l, style: 'orbits' });
    for (const x of services) await writeOg(`service-${x.slug}-${l}`, (x[l] || x.tr).title, L.nav.services, { lang: l, style: x.coverStyle });
    await writeOg(`projects-${l}`, L.projects.h1, site.name, { lang: l, style: 'circuit' });
    await writeOg(`writing-${l}`, L.writing.h1, site.name, { lang: l, style: 'orbits' });
    await writeOg(`contact-${l}`, L.contact.h1, site.name, { photo: true, lang: l });
    for (const x of projects) if (!x.ogImage) await writeOg(`project-${x.slug}-${l}`, (x[l] || x.tr).title, L.nav.projects, { lang: l, style: x.coverStyle });
  }
  for (const x of posts) if (!x.ogImage) await writeOg(`post-${x.slug}`, x.title, t[x.lang].categories[x.category] || site.name, { lang: x.lang, style: x.coverStyle });

  // Sayfalar
  for (const l of LANGS) {
    write(`${l}/index.html`, pageHome(l));
    write(`${l}/about/index.html`, pageAbout(l));
    write(`${l}/areas/index.html`, pageAreas(l));
    write(`${l}/projects/index.html`, pageProjects(l));
    for (const x of projects) write(`${l}/projects/${x.slug}/index.html`, pageProject(x, l));
    write(`${l}/services/index.html`, pageServices(l));
    for (const x of services) write(`${l}/services/${x.slug}/index.html`, pageService(x, l));
    write(`${l}/faq/index.html`, pageFaq(l));
    write(`${l}/writing/index.html`, pageWriting(l));
    write(`${l}/contact/index.html`, pageContact(l));
    write(`${l}/feed.xml`, rss(l));
  }
  for (const x of posts) write(`${x.lang}/writing/${x.slug}/index.html`, pagePost(x));
  write('404.html', page404());

  // Kök: /tr/ adresine yönlendirme (sunucu .htaccess ile 301 de verir)
  write('index.html', `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(site.name)}</title><meta name="robots" content="noindex, follow"><link rel="canonical" href="${abs('/tr/')}">
<link rel="alternate" hreflang="tr" href="${abs('/tr/')}"><link rel="alternate" hreflang="en" href="${abs('/en/')}"><link rel="alternate" hreflang="x-default" href="${abs('/tr/')}">
${site.googleVerification ? `<meta name="google-site-verification" content="${esc(site.googleVerification)}">` : ''}<meta http-equiv="refresh" content="0; url=/tr/"></head><body><p><a href="/tr/">Türkçe</a> · <a href="/en/" lang="en">English</a></p></body></html>`);

  // Sitemap + robots
  const urls = sitemap
    .map((s) => {
      const alts = s.alternates
        ? Object.entries(s.alternates).map(([l, u]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${abs(u)}"/>`).join('') +
          (s.alternates.tr ? `<xhtml:link rel="alternate" hreflang="x-default" href="${abs(s.alternates.tr)}"/>` : '')
        : '';
      return `<url><loc>${abs(s.loc)}</loc><lastmod>${s.lastmod}</lastmod>${alts}</url>`;
    })
    .join('\n');
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>`);
  write('robots.txt', `User-agent: *\nAllow: /\nDisallow: /404.html\n\nSitemap: ${abs('/sitemap.xml')}\n`);

  console.log(`✓ ${sitemap.length} sayfa, ${services.length} hizmet, ${projects.length} proje, ${posts.length} yazı → dist/`);
}

build().catch((e) => {
  console.error(e);
  process.exit(1);
});
