/* Pre-renders the site so search engines and AI crawlers get all the text without running JavaScript.
   Run after editing js/i18n.js, js/data.js, js/render.js or tools/template.html:   node tools/build.js
   Writes index.html (English) and ja/index.html (Japanese). */
const fs = require('fs'), path = require('path'), vm = require('vm'), root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
const SITE = 'https://kamranweb.vercel.app/';
for (const lang of ['en', 'ja']) {
  const w = { document: { documentElement: { getAttribute: () => lang, setAttribute() {} }, addEventListener() {}, querySelectorAll: () => [], querySelector: () => null } }; w.window = w;
  vm.createContext(w); ['js/data.js', 'js/i18n.js', 'js/tech-icons.js', 'js/render.js'].forEach(f => vm.runInContext(read(f), w));
  const { t, pick } = w.I18N, esc = w.Render.esc, R = w.Render.make({ t, pick, data: w.SITE_DATA, icons: w.TECH_ICONS, lang: () => lang }), miss = new Set();
  const get = k => { const v = t(k); if (v === undefined || v === k) miss.add(k); return v; };
  let h = read('tools/template.html');
  h = h.replace(/(<(\w+)\b[^>]*\sdata-i18n="([^"]+)"[^>]*>)[^<]*(<\/\2>)/g, (m, a, g, k, z) => a + esc(get(k)) + z)
       .replace(/(<(\w+)\b[^>]*\sdata-i18n-html="([^"]+)"[^>]*>)[\s\S]*?(<\/\2>)/g, (m, a, g, k, z) => a + get(k) + z)
       .replace(/<\w+\b[^>]*\sdata-i18n-attr="([^"]+)"[^>]*>/g, (tag, spec) => { spec.split(';').forEach(s => { const [at, k] = s.split(':'), v = `${at}="${esc(get(k))}"`; const re = new RegExp(`(\\s)${at}="[^"]*"`); tag = re.test(tag) ? tag.replace(re, (_, sp) => sp + v) : tag.replace(/\s*\/?>$/, ' ' + v + '>'); }); return tag; });
  const vars = { lang, title: esc(t('meta.title')), desc: esc(t('meta.description')), url: lang === 'ja' ? SITE + 'ja/' : SITE, loc: lang === 'ja' ? 'ja_JP' : 'en_US', altloc: lang === 'ja' ? 'en_US' : 'ja_JP' };
  h = h.replace(/\{\{(\w+)\}\}/g, (m, k) => k in vars ? vars[k] : R[k]());
  const ld = JSON.parse(h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  if (lang === 'ja') ld['@graph'].forEach(n => { if (n['@type'] === 'ProfilePage') { n['@id'] = SITE + 'ja/#page'; n.url = SITE + 'ja/'; n.inLanguage = 'ja'; n.name = t('meta.title'); } if (n['@type'] === 'FAQPage') { n.inLanguage = 'ja'; n.mainEntity = [1, 2, 3, 4, 5, 6].map(i => ({ '@type': 'Question', name: t('faq.q' + i), acceptedAnswer: { '@type': 'Answer', text: t('faq.a' + i) } })); } });
  w.SITE_DATA.publications.forEach((p, i) => ld['@graph'].push(Object.assign({ '@type': 'ScholarlyArticle', '@id': SITE + '#paper-' + (i + 1), headline: p.title, name: p.title, inLanguage: 'en', author: p.authors.map((a, j) => j ? { '@type': 'Person', name: a } : { '@id': SITE + '#person' }), isPartOf: { '@type': 'PublicationEvent', name: p.venue.en } }, p.status === 'published' ? { datePublished: p.date } : {}, p.desc ? { abstract: p.desc.en } : {}, p.doi ? { sameAs: 'https://doi.org/' + p.doi, identifier: 'https://doi.org/' + p.doi } : {})));
  h = h.replace(/(<script type="application\/ld\+json">)[\s\S]*?(<\/script>)/, (m, a, z) => a + JSON.stringify(ld) + z);
  const out = lang === 'ja' ? 'ja/index.html' : 'index.html'; fs.mkdirSync(path.join(root, path.dirname(out)), { recursive: true }); fs.writeFileSync(path.join(root, out), h);
  console.log(out, (h.length / 1024).toFixed(0) + ' KB', miss.size ? 'MISSING: ' + [...miss] : 'all text found');
}
