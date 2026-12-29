/* Section markup, shared by the browser (language switch) and tools/build.js (pre-rendered HTML). No DOM access here. */
(function (root) {
  'use strict';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var OUT = 'target="_blank" rel="noopener"', ic = function (n, b) { return '<i class="fa-' + (b ? 'brands' : 'solid') + ' fa-' + n + '" aria-hidden="true"></i>'; };
  var SIGN = { scholaria: '#08694b', 'personal-doctor-ai': '#0b4f9e', 'japanese-ai-tutor': '#c42f17', 'jobai-japan': '#f6bd1b', learnflow: '#10252c', gymflow: '#0b4f9e', medicore: '#08694b', pixelforge: '#f6bd1b' };
  var TOOLS = [
    ['llm', 'brain', ['OpenAI API|openai', 'Claude & Gemini APIs|googlegemini', 'Ollama (local LLMs)|ollama', 'Prompt Engineering|', 'Structured Outputs|', 'LangChain|langchain']],
    ['rag', 'magnifying-glass', ['RAG|', 'Embeddings|', 'FAISS|', 'Pinecone|', 'Vector Databases|', 'SQLite FTS5|sqlite']],
    ['ml', 'gears', ['Chat assistants|', 'Streaming (SSE)|', 'Guardrails & safety|', 'PDF & document parsing|', 'AI workflow automation|', 'Token & cost control|']],
    ['aieng', 'flask', ['Python|python', 'FastAPI|fastapi', 'pytest|pytest', 'Test Automation|', 'Docker|docker', 'GitHub Actions CI/CD|githubactions', 'Streamlit|streamlit']],
    ['fullstack', 'layer-group', ['Laravel / PHP|laravel', 'React|react', 'Next.js|nextdotjs', 'TypeScript|typescript', 'JavaScript|javascript', 'Node.js|nodedotjs', 'Tailwind CSS|tailwindcss', 'three.js|threedotjs', 'WordPress|wordpress', 'REST APIs|']],
    ['infra', 'server', ['PostgreSQL|postgresql', 'MySQL|mysql', 'MongoDB|mongodb', 'Redis|redis', 'Git|git', 'Vercel|vercel', 'Linux / Nginx|linux']]];
  var ALIAS = {
    'OpenAI API': /openai|gpt-4o/i, 'Claude & Gemini APIs': /gemini|claude/i, 'Ollama (local LLMs)': /ollama/i, 'Prompt Engineering': ['personal-doctor-ai', 'japanese-ai-tutor', 'jobai-japan', 'learnflow'], 'Structured Outputs': /pydantic|structured output/i, 'LangChain': /langchain/i,
    'RAG': /\brag\b|retriev|page-cited|fts5/i, 'SQLite FTS5': /fts5/i, 'Chat assistants': ['scholaria', 'personal-doctor-ai', 'japanese-ai-tutor'], 'Streaming (SSE)': ['personal-doctor-ai'], 'Guardrails & safety': ['personal-doctor-ai', 'japanese-ai-tutor'], 'PDF & document parsing': ['scholaria', 'personal-doctor-ai'], 'AI workflow automation': ['jobai-japan', 'learnflow', 'japanese-ai-tutor'],
    'Python': /python/i, 'FastAPI': /fastapi/i, 'pytest': ['scholaria', 'personal-doctor-ai', 'japanese-ai-tutor'], 'Test Automation': /tests? passing|automated tests/i, 'Docker': /docker/i, 'Streamlit': /streamlit/i, 'Laravel / PHP': /laravel|\bphp\b/i, 'React': /\breact\b/i, 'Next.js': /next\.js/i, 'TypeScript': /typescript/i, 'JavaScript': /javascript|vanilla js/i, 'Node.js': /node\.js|express|\bmern\b/i, 'Tailwind CSS': /tailwind/i, 'three.js': /three\.js|react three fiber/i, 'WordPress': /wordpress/i, 'REST APIs': /rest api|rest framework|django rest/i,
    'PostgreSQL': /postgres/i, 'MySQL': /mysql/i, 'MongoDB': /mongodb|\bmern\b/i, 'Redis': /redis/i };

  function make(c) {
    var t = c.t, pick = c.pick, D = c.data, ICON = c.icons, k = function (key) { return esc(t(key)); }, tx = function (o) { return esc(pick(o)); }, img = function (p) { return '/' + p; };
    var JA = { 'Ollama (local LLMs)': 'Ollama（ローカルLLM）', 'Prompt Engineering': 'プロンプト設計', 'Structured Outputs': '構造化出力', 'Embeddings': '埋め込み（Embeddings）', 'Vector Databases': 'ベクトルデータベース', 'Chat assistants': 'チャットアシスタント', 'Streaming (SSE)': 'ストリーミング（SSE）', 'Guardrails & safety': 'ガードレール・安全対策', 'PDF & document parsing': 'PDF・文書解析', 'AI workflow automation': 'AI業務自動化', 'Token & cost control': 'トークン・コスト管理', 'Test Automation': 'テスト自動化' };
    var label = function (n) { return esc(c.lang() === 'ja' && JA[n] || n); };
    var logo = function (n) { return ICON[n] ? '<svg class="tl" viewBox="0 0 24 24" aria-hidden="true"><path d="' + ICON[n][1] + '"/></svg>' : ''; };
    var R = {};
    function index() {
      return D.featured.map(function (p) { return { p: p, id: p.id, cat: p.category, ai: p.category === 'ai', desc: p.summary, tags: p.stack.slice(0, 3), live: p.links && p.links.live, github: p.links && p.links.github, text: [p.title.en, p.title.ja, p.summary.en, p.solution && p.solution.en, p.result && p.result.en, p.stack.join(' '), p.highlights.map(function (h) { return h.en; }).join(' '), p.metric ? p.metric.label.en : ''].join(' ') }; })
        .concat(D.archive.map(function (p) { return { p: p, cat: p.category, ai: p.category === 'ai', desc: p.desc, tags: p.tags || [], live: p.live, github: p.github, text: [p.title.en, p.title.ja, p.desc.en, p.desc.ja, (p.tags || []).join(' '), p.search || ''].join(' ') }; }));
    }
    R.index = index;
    R.url = function (id, dir) { return (c.lang() === 'ja' ? '/ja' : '') + '/' + (dir || 'projects') + '/' + id + '/'; };
    R.links = function (l, cls) { return (l.live ? '<a class="' + cls + '" href="' + l.live + '" ' + OUT + '>' + ic('globe') + k('archive.viewLive') + '</a>' : '') + (l.github ? '<a class="' + cls + '" href="' + l.github + '" ' + OUT + '>' + ic('github', 1) + k('archive.viewCode') + '</a>' : ''); };
    R.cases = function () {
      var one = function (p, lead) {
        var cl = SIGN[p.id], dk = cl === '#f6bd1b';
        return '<article class="case' + (lead ? ' lead-case' : '') + (dk ? ' dk' : '') + '" id="case-' + p.id + '" style="--c:' + cl + '" data-tone="' + (dk ? 'dark' : 'light') + '"><div class="case-t"><p class="kind">' + tx(p.label) + '</p><h3>' + tx(p.title) + '</h3><p class="sum">' + tx(p.summary) + '</p><ul class="ticks">' +
          p.highlights.map(function (h) { return '<li>' + tx(h) + '</li>'; }).join('') + '</ul><p class="tools">' + esc(p.stack.join(', ')) + '</p><p class="acts"><a class="btn" href="' + R.url(p.id) + '" data-story="' + p.id + '">' + ic('book-open') + k('work.caseStudy') + '</a>' + R.links(p.links || {}, 'btn line') + '</p></div>' +
          '<div class="shot"><div class="plane"><img src="' + img(p.image) + '" srcset="' + img(p.image.replace('.webp', '-sm.webp')) + ' 640w, ' + img(p.image) + ' 1280w" sizes="(min-width:1000px) 52vw, 92vw" width="1280" height="800" loading="lazy" alt="' + tx(p.title) + '">' + (p.tablet || p.image2 ? '<span class="tab"><img src="' + img(p.tablet || p.image2) + '" width="1280" height="800" loading="lazy" alt="' + tx(p.title) + ' – ' + k('work.tablet') + '"></span>' : '') +
          (p.metric ? '<p class="met"><strong' + (/^[1-9]\d*$/.test(p.metric.value) ? ' data-n="' + p.metric.value + '"' : '') + '>' + esc(p.metric.value) + '</strong><span>' + tx(p.metric.label) + '</span></p>' : '') + '</div></div></article>';
      }, f = D.featured;
      return '<div class="leads">' + f.slice(0, 4).map(function (p) { return one(p, true); }).join('') + '</div><div class="pair" data-tone="light">' + f.slice(4).map(function (p) { return one(p); }).join('') + '</div>';
    };
    R.edu = function () {
      return [['msc', 'graduation-cap', '2024 – 2026'], ['bsc', 'code', '2016 – 2020'], ['mext', 'award', '2024 – 2026']].map(function (x) {
        return '<article class="rv"><p class="yr">' + x[2] + '</p>' + ic(x[1]) + '<h3>' + k('edu.' + x[0]) + '</h3><p class="pl">' + k('edu.' + x[0] + 'By') + '</p><p>' + k('edu.' + x[0] + 'D') + '</p></article>';
      }).join('');
    };
    R.certs = function () {
      var F = 'https://www.freecodecamp.org/certification/mohammad_kamran/';
      return [['Data Analysis with Python', 'freeCodeCamp', '2023', F + 'data-analysis-with-python-v7', 'chart-line', 'edu.c1'], ['Scientific Computing with Python', 'freeCodeCamp', '2023', F + 'scientific-computing-with-python-v7', 'python', 'edu.c2'], ['The Fundamentals of Digital Marketing', 'Google Digital Garage', '2020', '/img/certs/google-digital-marketing.webp', 'globe', 'edu.c3']].map(function (c) {
        return '<li class="rv"><a href="' + c[3] + '" ' + OUT + '>' + ic(c[4], c[4] === 'python') + '<span><b lang="en">' + c[0] + '</b><span>' + c[1] + ', ' + c[2] + '</span><span>' + k(c[5]) + '</span><em>' + k('edu.view') + ic('arrow-up-right-from-square') + '</em></span></a></li>';
      }).join('');
    };
    R.caselist = function () { return D.featured.map(function (p) { return '<li><button type="button" data-story="' + p.id + '"><img src="' + img(p.image.replace('.webp', '-sm.webp')) + '" width="640" height="400" loading="lazy" alt=""><span>' + tx(p.title).split(/ — |（/)[0] + '</span><small>' + tx(p.label) + '</small></button></li>'; }).join(''); };
    R.route = function () { return [1, 2, 3, 4, 5, 6].map(function (n, i) { return '<li><button type="button" data-go="' + i + '"><span>' + k('jr.s' + n + '.y') + '</span><span class="sr-only"> ' + k('jr.s' + n + '.t') + ', ' + k('jr.s' + n + '.p') + '. ' + k('jr.s' + n + '.d') + '</span></button></li>'; }).join(''); };
    R.roles = function () {
      return [['fl', 'rocket', 'Python, FastAPI, OpenAI API, LangChain, RAG, Streamlit, Next.js, Laravel, Docker'], ['co', 'building', 'PHP, Laravel, React, JavaScript, MySQL, WordPress, Shopify'], ['ed', 'graduation-cap', 'Python, CARLA (Unreal Engine)']].map(function (r) {
        var e = 'exp.' + r[0] + '.';
        return '<article class="role"><span class="node">' + ic(r[1]) + '</span><div><p class="when">' + k(e + 'date') + '</p><h3>' + k(e + 'role') + '</h3><p class="org">' + k(e + 'org') + '<br>' + k(e + 'type') + '</p></div><div>' + (r[0] === 'ed' ? '<p>' + k(e + 'summary') + '</p>' : '<p class="key">' + k(e + 'key') + '</p><ul class="ticks">' + [1, 2, 3].map(function (n) { return '<li>' + k(e + 'p' + n) + '</li>'; }).join('') + '</ul>') + '<ul class="chips">' + r[2].split(', ').map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul></div></article>';
      }).join('');
    };
    R.tools = function () { return TOOLS.map(function (g) { return '<section><h3>' + ic(g[1]) + k('skills.' + g[0]) + '</h3><p>' + k('skills.' + g[0] + 'Desc') + '</p><ul>' + g[2].map(function (s) { var a = s.split('|'); return '<li>' + (ALIAS[a[0]] ? '<button type="button" data-skill="' + esc(a[0]) + '">' + logo(a[1]) + label(a[0]) + '</button>' : '<span>' + label(a[0]) + '</span>') + '</li>'; }).join('') + '</ul></section>'; }).join(''); };
    R.discs = function () {
      var out = []; TOOLS.forEach(function (g) { g[2].forEach(function (s) { var a = s.split('|'); if (a[1]) out.push({ name: a[0], hex: ICON[a[1]][0], path: ICON[a[1]][1] }); }); });
      [['RAG', 'RAG'], ['FAISS', 'FAISS'], ['Structured Outputs', 'JSON'], ['Streaming (SSE)', 'SSE'], ['REST APIs', 'REST'], ['Guardrails & safety', 'Safe'], ['Pinecone', 'Vec']].forEach(function (a) { out.push({ name: a[0], short: a[1] }); });
      out.forEach(function (d) { if (d.hex === '61DAFB') d.hex = '0b9fc4'; if (d.hex === 'F7DF1E' || d.hex === 'FCC624') d.hex = 'c79200'; }); return out;
    };
    R.usedIn = function (name) {
      var a = ALIAS[name], hits = !a ? [] : index().filter(function (e) { return Array.isArray(a) ? a.indexOf(e.id) > -1 : a.test(e.text); }).sort(function (p, q) { return (q.id ? 2 : 0) + (q.ai ? 1 : 0) - ((p.id ? 2 : 0) + (p.ai ? 1 : 0)); }).slice(0, 5);
      return '<b>' + label(name) + '</b>' + (hits.length ? '<span>' + k('phys.used') + '</span>' + hits.map(function (e) { var n = tx(e.p.title).split(/ — |（/)[0]; return e.id ? '<button type="button" data-story="' + e.id + '">' + n + '</button>' : '<a href="' + (e.live || e.github) + '" ' + OUT + '>' + n + '</a>'; }).join('') : '<span>' + k('phys.daily') + '</span>');
    };
    R.steps = function () { var I = ['database', 'magnifying-glass', 'brain', 'circle-check', 'shield-halved', 'comments']; return I.map(function (n, i) { return '<li><button type="button" data-step="' + i + '"><b>' + ic(n) + k('pb.n' + (i + 1) + '.t') + '</b><span>' + k('pb.n' + (i + 1) + '.s') + '</span><span class="sr-only">' + k('pb.n' + (i + 1) + '.d') + '</span></button></li>'; }).join(''); };
    /* one small looping scene per service; colours come from the theme */
    var ART = [
      '<g class="bob"><rect class="pg" x="18" y="24" width="62" height="82" rx="6"/><path class="tx" d="M28 40h42M28 52h34M28 76h42M28 88h26"/><path class="hit" d="M28 64h38"/></g><rect class="scan" x="14" y="30" width="70" height="3" rx="1.500"/><path class="wire" d="M88 64C112 64 112 58 134 58"/><circle class="dot d1" r="4.500"/><g class="pop"><path class="bub" d="M146 26h76a10 10 0 0 1 10 10v42a10 10 0 0 1-10 10h-56l-14 12V88h-6a10 10 0 0 1-10-10V36a10 10 0 0 1 10-10z"/><path class="wr" d="M150 44h66M150 56h54"/><rect class="chip2" x="149" y="66" width="30" height="12" rx="6"/><path class="wr2" d="M155 72h18"/></g>',
      '<path class="wire" d="M56 65H104M144 65H190"/><g><rect class="pg" x="16" y="46" width="44" height="38" rx="7"/><path class="ln" d="M22 55l16 13 16-13"/></g><g class="cog"><circle class="fill" cx="124" cy="65" r="22"/><path class="on" d="M124 53v5M124 72v5M112 65h5M131 65h5M115.500 56.500l3.500 3.500M129 70l3.500 3.500M132.500 56.500 129 60M119 70l-3.500 3.500"/></g><circle class="on-f" cx="124" cy="65" r="5"/><g class="ok"><circle class="pg" cx="208" cy="65" r="19"/><path class="tick2" d="M199 65l7 7 12-14"/></g><circle class="dot d2" r="4.500"/><circle class="dot d3" r="4.500"/>',
      '<rect class="pg" x="28" y="16" width="184" height="98" rx="9"/><path class="bar3" d="M28 34h184"/><circle class="s1" cx="40" cy="25" r="2.600"/><circle class="s1" cx="49" cy="25" r="2.600"/><circle class="s1" cx="58" cy="25" r="2.600"/><rect class="soft ask" x="118" y="43" width="82" height="16" rx="8"/><path class="tx ask" d="M128 51h58"/><g class="st"><path style="--i:0" d="M42 70h112"/><path style="--i:1" d="M42 81h92"/><path style="--i:2" d="M42 92h104"/><path style="--i:3" d="M42 103h56"/></g><path class="spark" d="M192 80l3.500 8.500L204 92l-8.500 3.500L192 104l-3.500-8.500L180 92l8.500-3.500z"/>',
      '<rect class="pg" x="20" y="16" width="146" height="92" rx="8"/><path class="bar3" d="M20 32h146"/><circle class="s1" cx="31" cy="24" r="2.600"/><circle class="s1" cx="40" cy="24" r="2.600"/><g class="bl"><rect class="fill" style="--i:0" x="30" y="41" width="126" height="22" rx="4"/><rect class="soft" style="--i:1" x="30" y="70" width="38" height="28" rx="4"/><rect class="soft" style="--i:2" x="74" y="70" width="38" height="28" rx="4"/><rect class="soft" style="--i:3" x="118" y="70" width="38" height="28" rx="4"/></g><g class="ph"><rect class="pg" x="176" y="42" width="46" height="76" rx="8"/><rect class="fill" x="183" y="52" width="32" height="18" rx="3"/><path class="tx" d="M184 80h30M184 90h22M184 100h27"/></g>'
    ];
    R.offers = function () { return ['comments', 'gears', 'wand-magic-sparkles', 'laptop-code'].map(function (n, i) { var s = 'services.s' + (i + 1); return '<article><svg class="art a' + (i + 1) + '" viewBox="0 0 240 130" aria-hidden="true">' + ART[i] + '</svg><h3><a href="' + (c.lang() === 'ja' ? '/ja' : '') + '/services/' + ['llm-rag-development', 'ai-automation', 'web-development', 'web-development'][i] + '/">' + k(s + '.title') + '</a></h3><p>' + k(s + '.desc') + '</p><a href="#contact" data-subject="' + s + '.title">' + k('services.cta') + ic('arrow-right') + '</a></article>'; }).join(''); };
    var PI = ['comments', 'route', 'code', 'vial', 'rocket'];
    R.pends = function () { return PI.map(function (n) { return '<div class="pend"><span>' + ic(n) + '</span></div>'; }).join(''); };
    R.proc = function () { return PI.map(function (n, i) { return '<li>' + ic(n) + '<div><b>' + k('proc.p' + (i + 1)) + '</b><span>' + k('proc.p' + (i + 1) + 's') + '</span></div></li>'; }).join(''); };
    function cite(p) { var a = p.authors, b = (a.length > 1 ? a.slice(0, -1).join(', ') + ', & ' + a[a.length - 1] : a[0]) + ' (' + p.year + '). ' + p.title + '. '; if (p.status === 'presented') return b + 'Presented at ' + p.venue.en + ', ' + p.place.en + '. Proceedings forthcoming (Springer, Smart Innovation, Systems and Technologies).'; return b + 'In ' + p.venue.en + (p.paperId ? ' (Paper ' + p.paperId + ')' : '') + '.' + (p.doi ? ' https://doi.org/' + p.doi : ''); }
    R.pubs = function () {
      return D.publications.map(function (p) {
        var ja = c.lang() === 'ja', d = p.date.split('-').map(Number), M = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], date = ja ? d[0] + '年' + d[1] + '月' + d[2] + '日' : d[2] + ' ' + M[d[1] - 1] + ' ' + d[0];
        return '<article class="pub"><div><p class="st">' + ic('award') + k('pubs.status.' + p.status) + '</p><p>' + k('pubs.firstAuthor') + '<br>' + tx(p.topic) + '<br><time datetime="' + p.date + '">' + date + '</time><br>' + tx(p.place) + (p.paperId ? '<br>' + k('pubs.paperId') + ' ' + p.paperId : '') + '</p></div><div><h3>' + (ja && p.titleJa ? esc(p.titleJa) + '</h3><p lang="en">' + esc(p.title) + '</p>' : esc(p.title) + '</h3>') + '<p>' + esc(p.authors.join(', ')) + '<br>' + tx(p.venue) + '</p>' + (p.desc ? '<p>' + tx(p.desc) + '</p>' : '') + (p.note ? '<p>' + tx(p.note) + '</p>' : '') + '<p class="pl">' + (p.links || []).map(function (l) { return '<a href="' + l.href + '" ' + OUT + '>' + ic('arrow-up-right-from-square') + k(l.label) + '</a>'; }).join('') + (p.doi ? '<a href="https://doi.org/' + p.doi + '" ' + OUT + '>' + ic('link') + 'DOI</a>' : '') + '<button type="button" data-copy="' + esc(cite(p)) + '" data-done="toast.citeCopied">' + ic('copy') + k('pubs.cite') + '</button></p></div></article>';
      }).join('');
    };
    R.strip = function () { return D.gallery.map(function (g) { var s = '/img/gallery/' + g.id; return '<figure><button type="button" data-photo="' + g.id + '"><img src="' + s + '-sm.webp" width="' + g.w + '" height="' + g.h + '" style="aspect-ratio:' + g.w + '/' + g.h + '" loading="lazy" alt="' + tx(g.caption) + '"></button><figcaption>' + tx(g.caption) + '</figcaption></figure>'; }).join(''); };
    R.qs = function () { return [1, 2, 3, 4, 5, 6, 7].map(function (n) { return '<details' + (n === 1 || n === 3 ? ' open' : '') + '><summary>' + k('faq.q' + n) + '</summary><p>' + k('faq.a' + n) + '</p></details>'; }).join(''); };
    R.card = function (e) {
      var i = e.p.image, n = tx(e.p.title), m = '<img src="' + img(i.replace('.webp', '-sm.webp')) + '" width="640" height="400" loading="lazy" alt="' + (c.lang() === 'ja' ? n + 'の画面（' + esc(e.tags.slice(0, 2).join('・')) + '）' : 'Screenshot of ' + n + ' (' + esc(e.tags.slice(0, 2).join(', ')) + ')') + '">', to = e.live || e.github;
      return '<li class="card">' + (e.id ? '<button type="button" class="thumb" data-story="' + e.id + '">' + m + '<em>' + k('archive.featured') + '</em></button>' : to ? '<a class="thumb" href="' + to + '" ' + OUT + ' tabindex="-1">' + m + '</a>' : '<div class="thumb">' + m + '</div>') + '<h3>' + n + '</h3><p>' + tx(e.desc) + '</p><p class="tags">' + esc(e.tags.join(', ')) + '</p><p class="go">' + (e.id ? '<a href="' + R.url(e.id) + '" data-story="' + e.id + '">' + ic('book-open') + k('work.caseStudy') + '</a>' : '') + R.links(e, '') + '</p></li>';
    };
    R.products = function () {
      return D.products.map(function (p) {
        var l = p.links, w = p.wide || p.image, cap = p.video ? '<video muted loop playsinline preload="none" data-loop poster="' + img(w) + '" width="1280" height="720" aria-hidden="true" tabindex="-1"><source src="' + img(p.video) + '" type="video/mp4"></video>' : '<img src="' + img(w) + '" width="1280" height="720" loading="lazy" alt="' + tx(p.title) + '">';
        var a = function (h, i, key, b, cls) { return h ? '<a class="' + (cls || 'btn line') + '" href="' + h + '"' + (h[0] === '#' || h[0] === '/' ? '' : ' ' + OUT) + '>' + (i ? ic(i, b) : '') + '<span>' + k(key) + '</span></a>' : ''; };
        return '<li class="prod" id="product-' + p.id + '"><div class="prod-m">' + cap + '</div><div class="prod-t"><p class="prod-k">' + tx(p.label) + '</p><h3>' + tx(p.title) + '</h3><p>' + tx(p.summary) + '</p><dl><div><dt>' + k('prod.price') + '</dt><dd>' + tx(p.price) + '</dd></div><div><dt>' + k('prod.on') + '</dt><dd>' + tx(p.platforms) + '</dd></div></dl><p class="acts">' + a(l.play, 'gamepad', 'prod.play', 0, 'btn') + a(l.mac, 'apple', 'prod.mac', 1, 'btn') + a(l.win, 'windows', 'prod.win', 1, 'btn') + a(l.apps, 'download', 'prod.apps') + '</p><p class="go">' + a(p.page ? R.url(p.id, 'products') : p.more, 'book-open', 'prod.more', 0, ' ') + a(l.site, 'globe', 'prod.site', 0, ' ') + '</p></div></li>';
      }).join('');
    };
    R.portfolio = function () { return index().map(R.card).join(''); };
    R.story = function (id) {
      var p = D.featured.find(function (q) { return q.id === id; });
      return '<h2>' + tx(p.title) + '</h2><p class="big">' + tx(p.summary) + '</p><img src="' + img(p.image) + '" width="1280" height="800" alt="">' + ['role', 'problem', 'solution', 'result'].map(function (s) { return p[s] ? '<h3>' + k('work.' + s) + '</h3><p>' + tx(p[s]) + '</p>' : ''; }).join('') + '<h3>' + k('work.stack') + '</h3><p>' + esc(p.stack.join(', ')) + '</p><p class="acts">' + R.links(p.links || {}, 'btn') + '<a class="btn line" href="' + R.url(id) + '">' + ic('file-lines') + k('work.page') + '</a></p>' + (p.image2 ? '<img src="' + img(p.image2) + '" width="1280" height="800" loading="lazy" alt="">' : '');
    };
    return R;
  }
  root.Render = { make: make, esc: esc };
})(typeof window !== 'undefined' ? window : globalThis);
