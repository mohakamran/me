/* Pre-renders the site so search engines and AI crawlers get all the text without running JavaScript.
   Run after editing js/i18n.js, js/data.js, js/render.js or tools/template.html:   node tools/build.js
   Writes index.html (English) and ja/index.html (Japanese). */
const fs = require('fs'), path = require('path'), vm = require('vm'), root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
const SITE = 'https://kamranweb.vercel.app/';
let list; const today = new Date().toISOString().slice(0, 10), SM = fs.existsSync(path.join(root, 'sitemap.xml')) ? read('sitemap.xml') : '', dates = {};
/* a page keeps its old date until its content really changes, so search engines can trust lastmod */
const norm = s => s.replace(/"dateModified":"[^"]*"/g, '');
const save = (f, h) => { const u = SITE + f.replace(/index\.html$/, ''), p = path.join(root, f), old = fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : '', was = (SM.split('<loc>' + u + '</loc>')[1] || '').match(/<lastmod>([^<]+)/); dates[u] = was && norm(old) === norm(h) ? was[1] : today; fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, h.replace(/"dateModified":"[^"]*"/g, '"dateModified":"' + dates[u] + '"')); };
for (const lang of ['en', 'ja']) {
  const w = { document: { documentElement: { getAttribute: () => lang, setAttribute() {} }, addEventListener() {}, querySelectorAll: () => [], querySelector: () => null } }; w.window = w;
  vm.createContext(w); ['js/data.js', 'js/i18n.js', 'js/tech-icons.js', 'js/render.js'].forEach(f => vm.runInContext(read(f), w));
  const { t, pick } = w.I18N, esc = w.Render.esc, R = w.Render.make({ t, pick, data: w.SITE_DATA, icons: w.TECH_ICONS, lang: () => lang }), miss = new Set();
  const get = k => { const v = t(k); if (v === undefined || v === k) miss.add(k); return v; };
  let h = read('tools/template.html');
  h = h.replace(/(<(\w+)\b[^>]*\sdata-i18n="([^"]+)"[^>]*>)[^<]*(<\/\2>)/g, (m, a, g, k, z) => a + esc(get(k)) + z)
       .replace(/(<(\w+)\b[^>]*\sdata-i18n-html="([^"]+)"[^>]*>)[\s\S]*?(<\/\2>)/g, (m, a, g, k, z) => a + get(k) + z)
       .replace(/<\w+\b[^>]*\sdata-i18n-attr="([^"]+)"[^>]*>/g, (tag, spec) => { spec.split(';').forEach(s => { const [at, k] = s.split(':'), v = `${at}="${esc(get(k))}"`; const re = new RegExp(`(\\s)${at}="[^"]*"`); tag = re.test(tag) ? tag.replace(re, (_, sp) => sp + v) : tag.replace(/\s*\/?>$/, ' ' + v + '>'); }); return tag; });
  const vars = { lang, base: lang === 'ja' ? '/ja/' : '/', title: esc(t('meta.title')), desc: esc(t('meta.description')), url: lang === 'ja' ? SITE + 'ja/' : SITE, loc: lang === 'ja' ? 'ja_JP' : 'en_US', altloc: lang === 'ja' ? 'en_US' : 'ja_JP' };
  h = h.replace(/\{\{(\w+)\}\}/g, (m, k) => k in vars ? vars[k] : R[k]());
  const ld = JSON.parse(h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  const root2 = lang === 'ja' ? SITE + 'ja/' : SITE;
  ld['@graph'].forEach(n => {
    if (n['@type'] === 'ProfilePage') { n['@id'] = lang === 'ja' ? SITE + 'ja/#page' : n['@id']; n.url = root2; n.inLanguage = lang; n.name = t('meta.title'); n.dateModified = new Date().toISOString().slice(0, 10); }
    if (n['@type'] === 'FAQPage') { n.inLanguage = lang; n.mainEntity = [1, 2, 3, 4, 5, 6, 7].map(i => ({ '@type': 'Question', name: t('faq.q' + i), acceptedAnswer: { '@type': 'Answer', text: t('faq.a' + i) } })); }
  });
  ld['@graph'] = ld['@graph'].filter(n => n['@type'] !== 'ItemList'); ld['@graph'].push({ '@type': 'ItemList', '@id': root2 + '#case-studies', name: t('work.title').replace(/<[^>]+>/g, ''), itemListElement: w.SITE_DATA.featured.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: pick(p.title), url: root2 + 'projects/' + p.id + '/' })) });
  ld['@graph'].push({ '@type': 'ItemList', '@id': root2 + '#products', name: t('prod.title'), itemListElement: w.SITE_DATA.products.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: pick(p.title), url: root2 + (p.page ? 'products/' : 'projects/') + p.id + '/' })) });
  w.SITE_DATA.publications.forEach((p, i) => ld['@graph'].push(Object.assign({ '@type': 'ScholarlyArticle', '@id': SITE + '#paper-' + (i + 1), headline: p.title, name: p.title, inLanguage: 'en', author: p.authors.map((a, j) => j ? { '@type': 'Person', name: a } : { '@id': SITE + '#person' }), isPartOf: { '@type': 'PublicationEvent', name: p.venue.en } }, p.status === 'published' ? { datePublished: p.date } : {}, p.desc ? { abstract: p.desc.en } : {}, p.doi ? { sameAs: 'https://doi.org/' + p.doi, identifier: 'https://doi.org/' + p.doi } : {})));
  h = h.replace(/(<script type="application\/ld\+json">)[\s\S]*?(<\/script>)/, (m, a, z) => a + JSON.stringify(ld) + z);
  const out = lang === 'ja' ? 'ja/index.html' : 'index.html'; save(out, h);
  console.log(out, (h.length / 1024).toFixed(0) + ' KB', miss.size ? 'MISSING: ' + [...miss] : 'all text found');
  list = require('./pages.js')({ lang, t, pick, esc, R, data: w.SITE_DATA, SITE, write: save });
}
/* sitemap: home and every project, each with its language pair */
const alt = p => `<xhtml:link rel="alternate" hreflang="en" href="${SITE + p}"/><xhtml:link rel="alternate" hreflang="ja" href="${SITE}ja/${p}"/><xhtml:link rel="alternate" hreflang="x-default" href="${SITE + p}"/>`;
const u = (loc, p, imgs) => `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${dates[loc]}</lastmod>\n    ${alt(p)}\n${imgs.map(i => `    <image:image><image:loc>${SITE + i}</image:loc></image:image>`).join('\n')}\n  </url>\n`, homeImgs = ['img/kamran-portrait.webp'].concat(list.map(p => p.image));
fs.writeFileSync(path.join(root, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' + u(SITE, '', homeImgs) + u(SITE + 'ja/', '', homeImgs) + list.map(p => { const f = p.path, im = [p.image].concat(p.image2 || []); return u(SITE + f, f, im) + u(SITE + 'ja/' + f, f, im); }).join('') + require('./topics.js').nav('en').map(n => u(SITE + n[0] + '/', n[0] + '/', []) + u(SITE + 'ja/' + n[0] + '/', n[0] + '/', [])).join('') + '</urlset>\n');
console.log('sitemap', Object.keys(dates).length, 'pages');
