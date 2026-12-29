/* One page per project, in English and Japanese, so each can be found, linked and shared on its own. Called by build.js. */
const S = {
  en: { home: 'Home', foot: 'Site pages', by2: '© 2026 Muhammad Kamran, full stack and AI engineer in Kitakyushu, Japan.', work: 'Projects', other: '日本語', contact: 'Contact', facts: 'Project facts', role: 'Role', stack: 'Built with', high: 'Highlights', overview: 'What it does', more: 'More projects', cta: 'Need something like this built?', ctaP: 'I build web apps and AI features for companies in Japan and abroad, and I am open to full-time roles. I usually reply within 24 hours.', write: 'Write to me', by: 'Built by Muhammad Kamran, full stack and AI engineer in Kitakyushu, Japan.', shot: 'screenshot', dl: 'Download', prods: 'Products', about: 'About the game', pf: 'Product facts' },
  ja: { home: 'ホーム', foot: 'サイトのページ', by2: '© 2026 ムハンマド・カムラン（福岡県北九州市のフルスタック＆AIエンジニア）', work: '制作実績', other: 'English', contact: 'お問い合わせ', facts: 'プロジェクト概要', role: '担当', stack: '使用技術', high: '特長', overview: '概要', more: 'その他のプロジェクト', cta: '同じような開発をお考えですか？', ctaP: '国内外の企業向けにWebアプリやAI機能を開発しています。正社員のポジションも探しています。通常24時間以内に返信します。', write: '相談する', by: '福岡県北九州市のフルスタック＆AIエンジニア、ムハンマド・カムランが開発しました。', shot: '画面', dl: 'ダウンロード', prods: 'プロダクト', about: 'ゲームについて', pf: 'プロダクト概要' }
};
const LOGO = '<svg class="km" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="15"/><g><path d="M12 15v34M32 15v34M53 15v34"/><path d="M13 34C22 31 28 25 32 15c3 13 7 18 10.500 18S50 28 53 15"/><path d="M19 32.500 31 49"/></g></svg>';
const cut = (s, n) => { if (s.length <= n) return s; const c = s.slice(0, n - 1); return (/[ ]/.test(c) ? c.slice(0, c.lastIndexOf(' ')) : c).replace(/[\s,、。:—-]+$/, '') + '…'; };

const topics = require('./topics.js');

module.exports = function pages({ lang, t, pick, esc, R, data, SITE, write }) {
  const L = S[lang], base = lang === 'ja' ? '/ja/' : '/', T = o => esc(pick(o)), plain = k => t(k).replace(/<[^>]+>/g, '');
  const michi = { id: 'michi-driving-simulator', image: 'img/projects/michi.webp', label: { en: '3D simulation · Research tool', ja: '3Dシミュレーション・研究用ツール' }, title: { en: 'MICHI 道 — Japanese Driving Simulator', ja: 'MICHI 道（日本の運転シミュレーター）' }, summary: { [lang]: plain('spot.lead') }, highlights: [1, 2, 3, 4, 5].map(i => ({ [lang]: plain('spot.d' + i) })), note: { [lang]: plain('spot.sub') + (lang === 'ja' ? '' : ' ') + plain('spot.note') }, stack: ['React 19', 'TypeScript', 'three.js', 'React Three Fiber', 'Zustand', 'Tailwind CSS', 'Vitest'], links: { live: 'https://michi-driving-sim.vercel.app', github: 'https://github.com/mohakamran/michi-driving-simulator' } };
  const svc = p => topics.nav(lang).find(n => n[0] === (p.category === 'ai' ? (/jobai|learnflow/.test(p.id) ? 'services/ai-automation' : 'services/llm-rag-development') : 'services/web-development'));
  const all = data.featured.concat(michi), own = data.products.filter(p => p.page), dir = p => own.includes(p) ? 'products/' : 'projects/', short = p => pick(p.title).split(/ — |（/)[0];
  const shell = o => { const url = SITE + (lang === 'ja' ? 'ja/' : '') + o.path, en = SITE + o.path, ja = SITE + 'ja/' + o.path;
    return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.desc)}">
<meta name="author" content="Muhammad Kamran"><meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1"><meta name="theme-color" content="#d2341a">
<link rel="canonical" href="${url}"><link rel="alternate" hreflang="en" href="${en}"><link rel="alternate" hreflang="ja" href="${ja}"><link rel="alternate" hreflang="x-default" href="${en}">
<meta property="og:type" content="${o.type}"><meta property="og:site_name" content="Muhammad Kamran"><meta property="og:url" content="${url}"><meta property="og:title" content="${esc(o.title)}"><meta property="og:description" content="${esc(o.desc)}"><meta property="og:image" content="${o.og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(o.alt)}"><meta property="og:locale" content="${lang === 'ja' ? 'ja_JP' : 'en_US'}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(o.title)}"><meta name="twitter:description" content="${esc(o.desc)}"><meta name="twitter:image" content="${o.og}"><meta name="twitter:creator" content="@being_m_kamran">
<link rel="icon" href="/favicon.ico" sizes="32x32"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<script>try{var d=document.documentElement;if(localStorage.getItem('km-mode')==='dark')d.classList.add('dark');var k=JSON.parse(localStorage.getItem('km-tint')||'null');if(k)for(var n in k.v)d.style.setProperty(n,k.v[n])}catch(e){}</script>
<link rel="preload" as="font" type="font/woff2" href="/fonts/overpass-var.woff2" crossorigin>${lang === 'ja' ? '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@400;500;700&display=swap" media="print" onload="this.media=\'all\'">' : ''}
<link rel="stylesheet" href="/css/site.css"><link rel="stylesheet" href="/css/icons.css">
<script type="application/ld+json">${JSON.stringify(o.ld)}</script>
</head>
<body><div class="pg">
<header class="pg-bar"><a class="mark" href="${base}" aria-label="Muhammad Kamran">${LOGO}<span>Kamran</span></a><a class="hide-s" href="${base}projects/">${L.work}</a><a href="${lang === 'ja' ? '/' : '/ja/'}${o.path}" lang="${lang === 'ja' ? 'en' : 'ja'}" hreflang="${lang === 'ja' ? 'en' : 'ja'}">${L.other}</a><a class="btn" href="${base}#contact">${L.contact}</a></header>
<main>
${o.body}
</main>
<footer class="pg-f"><nav aria-label="${L.foot}"><a href="${base}">${L.home}</a>${topics.nav(lang).map(n => `<a href="${base}${n[0]}/">${n[1]}</a>`).join('')}</nav><p>${L.by2} <a href="https://github.com/mohakamran" rel="me noopener" target="_blank">GitHub</a> <a href="https://www.linkedin.com/in/mokamran/" rel="me noopener" target="_blank">LinkedIn</a></p></footer></div></body></html>
`; };
  own.concat(all).forEach(p => {
    const i = all.indexOf(p), game = i < 0, l = p.links, path = dir(p) + p.id + '/', url = SITE + (lang === 'ja' ? 'ja/' : '') + path, en = SITE + path, ja = SITE + 'ja/' + path, name = pick(p.title), kind = pick(p.label);
    const title = cut(name.replace(' — ', ': '), 44) + ' | ' + (lang === 'ja' ? 'ムハンマド・カムラン' : 'Muhammad Kamran'), desc = cut(pick(p.summary) + (lang === 'ja' ? '' : ' ') + p.stack.slice(0, 4).join(', ') + '.', lang === 'ja' ? 115 : 158), og = SITE + 'img/og/' + p.id + '.jpg';
    const ld = { '@context': 'https://schema.org', '@graph': [
      { '@type': 'BreadcrumbList', itemListElement: [[L.home, SITE + (lang === 'ja' ? 'ja/' : '')], game ? [L.prods, SITE + (lang === 'ja' ? 'ja/' : '') + '#products'] : [L.work, SITE + (lang === 'ja' ? 'ja/' : '') + 'projects/'], [short(p), url]].map((c, n) => ({ '@type': 'ListItem', position: n + 1, name: c[0], item: c[1] })) },
      Object.assign({ '@type': p.links.live ? 'WebApplication' : 'SoftwareSourceCode', '@id': url + '#project', name, url, description: pick(p.summary), image: SITE + p.image, inLanguage: lang, keywords: p.stack.join(', '), author: { '@type': 'Person', '@id': SITE + '#person', name: 'Muhammad Kamran', url: SITE, jobTitle: 'Full Stack & AI Engineer' } }, game ? { '@type': 'VideoGame', '@id': url + '#game', applicationCategory: 'GameApplication', operatingSystem: 'macOS 13.3+, Windows 10, Windows 11', gamePlatform: ['macOS', 'Windows'], genre: pick(p.label), playMode: 'SinglePlayer', sameAs: l.site, downloadUrl: [l.mac, l.win], offers: { '@type': 'Offer', price: '0', priceCurrency: 'JPY', availability: 'https://schema.org/InStock' } } : p.links.live ? { applicationCategory: p.id === 'pixelforge' ? 'MultimediaApplication' : 'SimulationApplication', operatingSystem: 'Any', sameAs: p.links.live } : { codeRepository: p.links.github, programmingLanguage: p.stack[0] })] };
    const sec = (h, b) => b ? `<section><h2>${esc(h)}</h2><p>${b}</p></section>` : '', next = game ? [all[all.length - 1], all[0], all[1]] : [1, 2, 3].map(n => all[(i + n) % all.length]);
    const html = shell({ title, desc, path, og, alt: name, type: 'article', ld, body: `<nav aria-label="Breadcrumb"><ol class="crumb"><li><a href="${base}">${L.home}</a></li><li>${game ? `<a href="${base}#products">${L.prods}</a>` : `<a href="${base}projects/">${L.work}</a>`}</li><li aria-current="page">${esc(short(p))}</li></ol></nav>
<h1>${T(p.title)}</h1><p class="big">${T(p.summary)}</p>
<p class="acts">${game ? `<a class="btn" href="${l.mac}"><i class="fa-brands fa-apple" aria-hidden="true"></i>${t('prod.mac')}</a><a class="btn" href="${l.win}"><i class="fa-brands fa-windows" aria-hidden="true"></i>${t('prod.win')}</a><a class="btn line" href="${l.site}" target="_blank" rel="noopener"><i class="fa-solid fa-globe" aria-hidden="true"></i>${t('prod.site')}</a>` : R.links(p.links, 'btn')}</p>
<img class="hero-img" src="/${p.image}" width="1280" height="800" fetchpriority="high" alt="${esc(name + ' ' + L.shot)}">
<div class="pg-g"><div>${sec(t('work.problem'), p.problem && T(p.problem))}${sec(t('work.solution'), p.solution && T(p.solution))}${sec(t('work.result'), p.result && T(p.result))}${sec(game ? L.about : L.overview, p.note && T(p.note))}<section><h2>${L.high}</h2><ul class="ticks">${p.highlights.map(h => `<li>${T(h)}</li>`).join('')}</ul></section></div>
<aside><h2>${game ? L.pf : L.facts}</h2><p>${esc(kind)}</p>${game ? `<h2>${t('prod.price')}</h2><p>${T(p.price)}</p><h2>${t('prod.on')}</h2><p>${T(p.platforms)}<br><a href="${l.help}" target="_blank" rel="noopener">${t('prod.how')}</a><br><a href="${l.github}" target="_blank" rel="noopener">${t('archive.viewCode')}</a></p>` : ''}${p.role ? `<h2>${L.role}</h2><p>${T(p.role)}</p>` : ''}<h2>${L.stack}</h2><p>${esc(p.stack.join(', '))}</p><p class="note">${L.by}</p></aside></div>
${p.image2 ? `<img class="hero-img" src="/${p.image2}" width="1280" height="800" loading="lazy" alt="${esc(name + ' ' + L.shot + ' 2')}">` : ''}
<section class="more"><h2>${L.more}</h2><ul>${next.map(q => `<li><a href="${base}projects/${q.id}/"><img src="/${q.image.replace('.webp', '-sm.webp')}" width="640" height="400" loading="lazy" alt="">${T(q.title)}</a></li>`).join('')}</ul></section>
<section class="pg-cta"><h2>${L.cta}</h2><p>${L.ctaP}</p><p class="acts"><a class="btn" href="${base}#contact">${L.write}</a><a class="btn line" href="${base}${svc(p)[0]}/">${svc(p)[1]}</a></p></section>` });
    write((lang === 'ja' ? 'ja/' : '') + path + 'index.html', html);
  });
  topics({ lang, t, pick, esc, R, data, all, own, shell, SITE, write });
  return own.concat(all).map(p => Object.assign({ path: dir(p) + p.id + '/' }, p));
};
