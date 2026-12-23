/* "Ask my work": a small, real vector search that runs in the browser.
   Every project, paper and FAQ answer becomes a TF-IDF vector; a question is matched by cosine similarity (no LLM, no server).
   The star map only shows the result: angle and distance on it are for display. */
(function () {
  'use strict';
  var STOP = {}; 'a an the and or of to in on for with is are was were be do does did he his she it its this that these those i you your my me we our what which who how can could would has have had at by from as about any some show tell give list please kamran muhammad project projects use uses used using built build building made make work works experience'.split(' ').forEach(function (w) { STOP[w] = 1; });
  var SAME = { chatbot: 'chat', hospital: 'health', medical: 'health', doctor: 'health', clinic: 'health', shop: 'commerce', store: 'commerce', ecommerce: 'commerce', shopify: 'commerce shopify', document: 'pdf document', paper: 'research paper', driving: 'driving simulator', cv: 'resume', visa: 'visa work', hire: 'role available', job: 'job role', stores: 'commerce', shops: 'commerce', store: 'commerce', school: 'school learning', language: 'language english japanese', '病院': '医療', '通販': 'EC', 'ecサイト': 'commerce shopify', '論文': '論文 研究' };
  var JST = {}; 'プロ ロジ ジェ ェク クト 開発 発経 経験 使っ った 内容 すか せま'.split(' ').forEach(function (w) { JST[w] = 1; });
  function words(s) {
    var out = [], low = String(s || '').toLowerCase(); Object.keys(SAME).forEach(function (k) { if (/[^\x00-\x7f]/.test(k) && low.indexOf(k) > -1) low += ' ' + SAME[k].toLowerCase(); });
    (low.match(/[a-z0-9][a-z0-9+#]*(?:\.js)?/g) || []).forEach(function (w) { (SAME[w] || w).split(' ').forEach(function (v) { if (STOP[v]) return; if (v.length > 4) v = v.replace(/(ations?|ings?|ies|es|s|ed)$/, ''); out.push(v); }); });
    (low.match(/[\u3040-\u30ff\u3400-\u9fff]+/g) || []).forEach(function (r) { for (var i = 0; i < r.length - 1; i++) { var g = r.substr(i, 2); if (!/^[\u3040-\u309f]{2}$/.test(g) && !JST[g]) out.push(g); } });
    return out;
  }
  // two vectors per item (title + tags, and body), so a long description does not water down a clear title match
  function index(docs) {
    var df = {}, N = docs.length;
    function count(s) { var c = {}; words(s).forEach(function (w) { c[w] = (c[w] || 0) + 1; }); return c; }
    docs.forEach(function (d) { d.a1 = count(d.head); d.b1 = count(d.body); Object.keys(Object.assign({}, d.a1, d.b1)).forEach(function (w) { df[w] = (df[w] || 0) + 1; }); });
    function vec(tf) { var v = {}, n = 0; Object.keys(tf).forEach(function (w) { if (!df[w]) return; v[w] = (1 + Math.log(tf[w])) * Math.log(1 + N / df[w]); n += v[w] * v[w]; }); n = Math.sqrt(n) || 1; Object.keys(v).forEach(function (w) { v[w] /= n; }); return v; }
    function cos(a, b) { return Object.keys(a).reduce(function (t, w) { return t + a[w] * (b[w] || 0); }, 0); }
    docs.forEach(function (d) { d.va = vec(d.a1); d.vb = vec(d.b1); });
    return function (q) {
      var v = vec(count(q)), work = /project|built|build|app|プロジェクト|開発経験|実績/i.test(q), him = !work && /\b(he|him|you|can|does|available|visa|speak|contact|hire|where|when)\b|話せ|ビザ|採用|働け|連絡/i.test(q), paper = /research|paper|publi|論文|研究/i.test(q);
      return docs.map(function (d) { return { d: d, s: (0.6 * cos(v, d.va) + 0.4 * cos(v, d.vb)) * (d.kind === 0 ? 1.25 : 1) * (d.kind === 3 ? work ? 0.45 : him ? 2.6 : 1 : d.kind === 2 && paper ? 1.5 : 1) }; }).filter(function (r) { return r.s > 0.045; }).sort(function (a, b) { return b.s - a.s; });
    };
  }
  function init(o) {
    var D = o.data, two = function (x) { return x && x.en ? x.en + ' ' + (x.ja || '') : x || ''; }, docs = [], seen = {}, I = window.I18N;
    D.featured.forEach(function (p) { seen[p.id] = 1; docs.push({ kind: 0, id: p.id, title: p.title, text: p.summary, head: two(p.title) + ' ' + two(p.label) + ' ' + p.stack.join(' '), body: two(p.summary) + ' ' + p.highlights.map(two).join(' ') + ' ' + p.category }); });
    D.archive.forEach(function (p) { docs.push({ kind: 1, url: p.live || p.github, title: p.title, text: p.desc, head: two(p.title) + ' ' + p.tags.join(' '), body: two(p.desc) + ' ' + p.category }); });
    D.publications.forEach(function (p) { docs.push({ kind: 2, url: '#publications', title: { en: p.title, ja: p.titleJa }, text: p.desc, head: p.title + ' ' + p.titleJa + ' paper research 論文 研究', body: two(p.desc) + ' ' + two(p.venue) }); });
    [1, 2, 3, 4, 5, 6, 7].forEach(function (i) { var g = function (k) { return I.t(k); }; docs.push({ kind: 3, url: '#faq', key: i, head: o.both('faq.q' + i), body: o.both('faq.a' + i) }); });
    var find = index(docs), cv = o.canvas, x = cv.getContext('2d'), W = 0, H = 0, hits = [], q = null, on = false, tm = 0, last = 0, hover = null;
    var COL = ['#ff8f75', '#ffffff', '#f6bd1b', '#6fd3a6'], count = [0, 0, 0, 0], tot = [0, 0, 0, 0]; docs.forEach(function (d) { tot[d.kind]++; });
    docs.forEach(function (d) { var i = count[d.kind]++, u = (i + 0.6) / tot[d.kind], arm = d.kind * Math.PI / 2, a = arm + u * 2.1; d.r = 0.2 + u * 0.72; d.a = a; d.tw = i * 1.7; });
    var dust = Array.from({ length: 260 }, function () { var u = Math.pow(Math.random(), 0.7), arm = Math.floor(Math.random() * 4) * Math.PI / 2; return [u, arm + u * 2.1 + (Math.random() - 0.5) * 0.8, Math.random() * 1.3 + 0.3]; });
    function name(d) { return d.key ? I.t('faq.q' + d.key) : I.pick(d.title); }
    function spot(r, a) { var b = a + tm * 0.025; return [W / 2 + Math.cos(b) * r * W * 0.46, H / 2 + Math.sin(b) * r * H * 0.45]; }
    function draw() {
      var w = cv.clientWidth, h = cv.clientHeight, k = Math.min(2, devicePixelRatio || 1); if (!w) return; if (w !== W || h !== H) { W = w; H = h; cv.width = w * k; cv.height = h * k; x.setTransform(k, 0, 0, k, 0, 0); }
      x.clearRect(0, 0, W, H); var g = x.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, H * 0.4); g.addColorStop(0, 'rgba(255,214,170,.34)'); g.addColorStop(0.25, 'rgba(120,150,210,.14)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.fillStyle = '#b9cbe8'; dust.forEach(function (p) { var s = spot(p[0], p[1]); x.globalAlpha = 0.42; x.fillRect(s[0], s[1], p[2], p[2]); }); x.globalAlpha = 1;
      docs.forEach(function (d) { d.p = spot(d.r, d.a); });
      var top = hits.slice(0, 3), Q = null;
      if (q) { var sx = 0, sy = 0, sw = 0; top.forEach(function (t) { sx += t.d.p[0] * t.s; sy += t.d.p[1] * t.s; sw += t.s; }); if (sw) { q.age += q.dt || 0; var u = Math.min(1, q.age / 1.1), e = 1 - Math.pow(1 - u, 3); Q = [W * 0.04 + (sx / sw - W * 0.04) * e, H * 0.92 + (sy / sw - H * 0.92) * e, u]; } }
      if (Q) top.forEach(function (t, i) { var f = Math.max(0, Math.min(1, (q.age - 0.9 - i * 0.18) / 0.5)); if (o.reduce) f = 1; x.strokeStyle = COL[2]; x.lineWidth = 1 + t.s * 5; x.globalAlpha = 0.75; x.beginPath(); x.moveTo(Q[0], Q[1]); x.lineTo(Q[0] + (t.d.p[0] - Q[0]) * f, Q[1] + (t.d.p[1] - Q[1]) * f); x.stroke(); }); x.globalAlpha = 1;
      docs.forEach(function (d) { var best = top.some(function (t) { return t.d === d; }), r = (d.kind === 0 ? 5 : d.kind === 1 ? 3.2 : 4.4) * (W < 500 ? 0.85 : 1) * (best ? 1.7 : 1) * (1 + 0.12 * Math.sin(tm * 1.6 + d.tw)); x.globalAlpha = hits.length && !best ? 0.45 : 1; x.fillStyle = COL[d.kind]; x.shadowColor = COL[d.kind]; x.shadowBlur = best || d === hover ? 20 : 8; x.beginPath(); x.arc(d.p[0], d.p[1], d === hover ? r + 2 : r, 0, 7); x.fill(); }); x.shadowBlur = 0; x.globalAlpha = 1;
      if (Q) { x.fillStyle = '#fff'; x.shadowColor = '#fff'; x.shadowBlur = 24; x.beginPath(); x.arc(Q[0], Q[1], 6, 0, 7); x.fill(); x.shadowBlur = 0; if (Q[2] < 1) { x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 2; x.beginPath(); x.moveTo(Q[0], Q[1]); x.lineTo(Q[0] - 40 * (1 - Q[2]), Q[1] + 24 * (1 - Q[2])); x.stroke(); } }
      var tags = hover ? [hover] : top.map(function (t) { return t.d; }), used = []; x.font = '600 14px Overpass,"Zen Kaku Gothic New",sans-serif'; x.textBaseline = 'middle'; x.textAlign = 'left';
      tags.forEach(function (d) { var s = name(d).split(/ — |（/)[0]; if (s.length > 30) s = s.slice(0, 29) + '…'; var tw = x.measureText(s).width + 18, lx = Math.max(4, Math.min(W - tw - 4, d.p[0] - tw / 2)), ly = d.p[1] + 14; if (ly > H - 30) ly = d.p[1] - 40; used.forEach(function (b) { if (Math.abs(b[1] - ly) < 28 && lx < b[0] + b[2] && lx + tw > b[0]) ly = b[1] + 29; }); used.push([lx, ly, tw]); x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.roundRect(lx, ly, tw, 26, 6); x.fill(); x.fillStyle = '#10252c'; x.fillText(s, lx + 9, ly + 14); });
    }
    function loop(now) { if (!on) return; requestAnimationFrame(loop); var dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; tm += dt; if (q) q.dt = dt; draw(); }
    new IntersectionObserver(function (e) { var v = e[0].isIntersecting; if (v && o.reduce) { draw(); return; } if (v && !on) { on = true; last = performance.now(); requestAnimationFrame(loop); } else if (!v) on = false; }).observe(cv);
    if (o.reduce) addEventListener('resize', draw);
    function results(text) {
      hits = find(text); q = hits.length ? { text: text, age: o.reduce ? 9 : 0 } : null;
      o.out.innerHTML = hits.length ? hits.slice(0, 3).map(function (r) {
        var d = r.d, body = d.key ? I.t('faq.a' + d.key) : I.pick(d.text), kind = I.t('ask.k' + d.kind), nm = o.esc(name(d)); if (body.length > 190) body = body.slice(0, I.lang === 'ja' ? 95 : 180).replace(/\s+\S*$/, '') + '…'; else if (I.lang === 'ja' && body.length > 110) body = body.slice(0, 105) + '…';
        var inner = '<span class="ak" style="--k:' + COL[d.kind] + '">' + o.esc(kind) + '</span><strong>' + nm + '</strong><span class="ab">' + o.esc(body) + '</span><span class="am"><i style="width:' + Math.round(Math.min(1, r.s * 1.6) * 100) + '%"></i></span><span class="as">' + o.esc(I.t('ask.match')) + ' ' + r.s.toFixed(2) + '</span>';
        return '<li>' + (d.id ? '<button type="button" data-story="' + d.id + '">' + inner + '</button>' : d.url ? '<a href="' + d.url + '"' + (d.url[0] === '#' ? '' : ' target="_blank" rel="noopener"') + '>' + inner + '</a>' : '<div>' + inner + '</div>') + '</li>';
      }).join('') : '<li class="none">' + o.esc(I.t('ask.none')) + '</li>';
      if (o.reduce) draw();
    }
    o.form.addEventListener('submit', function (e) { e.preventDefault(); var v = o.input.value.trim(); if (v) results(v); });
    o.chips.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; o.input.value = b.textContent; results(b.textContent); });
    cv.addEventListener('pointermove', function (e) { var r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top, m = 18; hover = null; docs.forEach(function (d) { if (!d.p) return; var l = Math.hypot(d.p[0] - mx, d.p[1] - my); if (l < m) { m = l; hover = d; } }); if (o.reduce) draw(); }); cv.addEventListener('pointerleave', function () { hover = null; });
    cv.addEventListener('click', function () { if (hover) { o.input.value = name(hover).split(/ — |（/)[0]; results(o.input.value); } });
    return { first: function () { o.input.value = I.t('ask.q1'); results(o.input.value); }, find: function (s) { return find(s).slice(0, 3).map(function (r) { return [I.pick(r.d.title || { en: 'faq' + r.d.key, ja: 'faq' + r.d.key }), +r.s.toFixed(2)]; }); }, size: docs.length };
  }
  window.Ask = { init: init };
})();
