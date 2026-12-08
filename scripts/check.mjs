// SEO ve bağlantı kontrolü: npm run check
import fs from 'node:fs';
import path from 'node:path';
const DIST = path.resolve('dist');
const files = [];
(function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); f.isDirectory() ? walk(p) : files.push(p); } })(DIST);
const html = files.filter((f) => f.endsWith('.html'));
const SITE = 'https://melihcan.net';
const exists = (u) => {
  u = decodeURI(u.split('#')[0].split('?')[0]);
  if (u.startsWith(SITE)) u = u.slice(SITE.length) || '/';
  const p = path.join(DIST, u);
  return fs.existsSync(p) && (fs.statSync(p).isFile() || fs.existsSync(path.join(p, 'index.html')));
};
const errors = []; const titles = {}; const descs = {}; const hreflang = {};
for (const f of html) {
  const rel = '/' + path.relative(DIST, f).replace(/index\.html$/, '');
  const s = fs.readFileSync(f, 'utf8');
  const noindex = /noindex/.test(s);
  for (const m of s.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const u = m[1];
    if (/^(https?:)?\/\//.test(u) && !u.startsWith(SITE)) continue;
    if (/^(mailto:|#)/.test(u)) continue;
    if (!exists(u)) errors.push(`${rel}: kırık bağlantı ${u}`);
  }
  for (const m of s.matchAll(/srcset="([^"]+)"/g)) for (const part of m[1].split(',')) { const u = part.trim().split(' ')[0]; if (!exists(u)) errors.push(`${rel}: kırık srcset ${u}`); }
  if (noindex) continue;
  const h1 = (s.match(/<h1[\s>]/g) || []).length; if (h1 !== 1) errors.push(`${rel}: ${h1} adet h1`);
  const title = s.match(/<title>([^<]*)<\/title>/)?.[1]; const desc = s.match(/name="description" content="([^"]*)"/)?.[1];
  if (!title) errors.push(`${rel}: title yok`); if (!desc) errors.push(`${rel}: description yok`);
  if (desc && (desc.length < 70 || desc.length > 175)) errors.push(`${rel}: description uzunluğu ${desc.length}`);
  (titles[title] ||= []).push(rel); (descs[desc] ||= []).push(rel);
  const canon = s.match(/rel="canonical" href="([^"]+)"/)?.[1];
  if (canon !== SITE + rel) errors.push(`${rel}: canonical ${canon}`);
  hreflang[rel] = [...s.matchAll(/hreflang="([a-z-]+)" href="([^"]+)"/g)].map((m) => [m[1], m[2].slice(SITE.length)]);
  for (const m of s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(m[1]); } catch { errors.push(`${rel}: JSON-LD bozuk`); } }
  if (/<img(?![^>]*\balt=)[^>]*>/.test(s)) errors.push(`${rel}: alt etiketi olmayan görsel`);
}
for (const [k, v] of Object.entries(titles)) if (v.length > 1) errors.push(`Tekrarlanan title "${k}": ${v.join(', ')}`);
for (const [k, v] of Object.entries(descs)) if (v.length > 1) errors.push(`Tekrarlanan description: ${v.join(', ')}`);
for (const [page, alts] of Object.entries(hreflang)) for (const [l, u] of alts) {
  if (l === 'x-default') continue;
  if (!hreflang[u]) { errors.push(`${page}: hreflang hedefi ${u} indekslenebilir değil`); continue; }
  if (!hreflang[u].some(([, b]) => b === page)) errors.push(`${page}: hreflang karşılıklı değil (${u})`);
}
const sm = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8');
const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].slice(SITE.length));
for (const l of locs) if (!exists(l)) errors.push(`sitemap: olmayan sayfa ${l}`);
const indexable = Object.keys(hreflang);
for (const p of indexable) if (!locs.includes(p)) errors.push(`sitemap: eksik ${p}`);
console.log(`${html.length} HTML, ${locs.length} sitemap URL'si kontrol edildi.`);
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log('✓ Kırık bağlantı, eksik meta, canonical/hreflang veya JSON-LD hatası yok.');
