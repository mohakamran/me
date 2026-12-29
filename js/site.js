/* Page logic: scroll scenes, skills lab, portfolio, dialogs. Text lives in js/i18n.js and js/data.js; markup in js/render.js. */
document.addEventListener('DOMContentLoaded', function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.from((r || document).querySelectorAll(s)); };
  var t = I18N.t, pick = I18N.pick, D = SITE_DATA, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]still/.test(location.search));
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }, tx = function (o) { return esc(pick(o)); }, k = function (key) { return esc(t(key)); };
  var clamp = function (v) { return Math.max(0, Math.min(1, v)); }, out = 'target="_blank" rel="noopener"';
  document.documentElement.classList.add(reduce ? 'no-motion' : 'motion');

  /* ---------- content: already in the HTML; re-rendered only when the language changes ---------- */
  var R = Render.make({ t: t, pick: pick, data: D, icons: TECH_ICONS, lang: function () { return I18N.lang; } }), IDX = R.index();
  var STOPS = [1, 2, 3, 4, 5, 6], filter = 'all', all = false, root = document.documentElement;
  function build() {
    $$('[data-r]').forEach(function (e) { e.innerHTML = R[e.dataset.r](); });
    I18N.apply(); root.dataset.built = I18N.lang;
  }
  var clips = new IntersectionObserver(function (es) { es.forEach(function (e) { var v = e.target; if (e.isIntersecting && !reduce) v.play().catch(function () {}); else v.pause(); }); }, { threshold: 0.3 });
  function refresh() { clips.disconnect(); $$('[data-loop]').forEach(function (v) { v.muted = true; clips.observe(v); }); $$('.rise').forEach(split); stopNow = -1; step(stepNow); setSigns(); filterCards(); if (skill) showSkill(skill); layout(); watch(); }

  /* ---------- portfolio ---------- */
  function filterCards() {
    var q = $('#find').value.trim().toLowerCase(), live = $('#live').checked, plain = !q && !live && filter === 'all', n = 0, hit = 0, max = all || !plain ? 99 : innerWidth < 560 ? 10 : 12;
    $$('#grid .card').forEach(function (c, i) {
      var e = IDX[i], ok = (filter === 'all' || (e.id && filter === 'web-app' ? !/^(ai|wordpress|javascript)$/.test(e.cat) : e.cat === filter)) && (!live || e.live) && (!q || q.split(/\s+/).every(function (w) { return e.text.toLowerCase().indexOf(w) > -1; }));
      if (ok) hit++; c.hidden = !(ok && n < max); if (!c.hidden) n++;
    });
    $('#shown').textContent = hit ? t('archive.showing').replace('{n}', n).replace('{total}', IDX.length) : t('archive.empty');
    $$('#filters button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.f === filter); });
    $('#more').hidden = !plain; $('#more').textContent = all ? t('archive.less') : t('archive.more').replace('{n}', IDX.length);
  }
  $('#find').addEventListener('input', filterCards); $('#live').addEventListener('change', filterCards);

  /* ---------- skills lab ---------- */
  var skill = '', lab = Physics.skills($('#lab'), { items: R.discs(), reduce: reduce, onPick: showSkill });
  window.__lab = lab;
  function showSkill(n) { skill = n; $('#used').innerHTML = R.usedIn(n); lab.pick(n); $$('.toolset button').forEach(function (b) { b.classList.toggle('sel', b.dataset.skill === n); }); }
  Physics.cradle($('#cradle'), reduce);
  var ask = window.__ask = Ask.init({ data: window.SITE_DATA, canvas: $('#ask-v'), form: $('#ask-f'), input: $('#ask-i'), chips: $('#ask-c'), out: $('#ask-o'), reduce: reduce, esc: esc, both: function (k) { return t(k, 'en') + ' ' + t(k, 'ja'); } }); ask.first();
  document.addEventListener('langchange', function () { ask.first(); });
  // Gmail button: Gmail's web composer on computers, the phone's own mail app on touch devices
  if (matchMedia('(hover:none) and (pointer:coarse)').matches) { var gm = $('.gm'); gm.href = 'mailto:mohammadkamran1515@gmail.com'; gm.removeAttribute('target'); }
  var sayKey = 'hint', orbit = Physics.orbit($('#orbit'), { reduce: reduce, speed: function (n) { return t('orb.speed').replace('{n}', n); }, say: function (k) { sayKey = k; var e = $('#orb-say'); e.textContent = t('orb.' + ({ crash: 'crashS', moon: 'moonS' }[k] || k)); } });
  $$('[data-orb]').forEach(function (b) { b.addEventListener('click', function () { orbit[b.dataset.orb](); }); });
  document.addEventListener('langchange', function () { $('#orb-say').textContent = t('orb.' + ({ crash: 'crashS', moon: 'moonS' }[sayKey] || sayKey)); });

  /* ---------- colour theme: one colour drives buttons, logo, tab icon and the 3D bridge ---------- */
  var BASE = '#d2341a', tint = BASE, panel = $('#tints'), tab = $('.tint');
  function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  function lum(c) { return c.map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }).reduce(function (a, v, i) { return a + v * [0.2126, 0.7152, 0.0722][i]; }, 0); }
  function ratio(a, b) { a = lum(a); b = lum(b); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); }
  function until(c, to, bg, need) { for (var i = 0; i < 40 && ratio(c, bg) < need; i++) c = c.map(function (v, k) { return v + (to[k] - v) * 0.07; }); return '#' + c.map(function (v) { return ('0' + Math.round(v).toString(16)).slice(-2); }).join(''); }
  function setTintColor(h, save) {
    tint = h; var c = rgb(h), ink = [16, 37, 44], w = [255, 255, 255], on = ratio(c, w) >= 4.4 || ratio(c, w) > ratio(c, ink) ? '#fff' : '#10252c';
    var v = h === BASE ? { '--red': BASE, '--red-d': '#b52a13', '--red-l': '#ff7a5c', '--red-i': BASE, '--on': '#fff', '--mix': '#000' } : { '--red': h, '--red-d': until(c, [0, 0, 0], [226, 222, 216], 4.6), '--red-l': until(c, w, [18, 64, 90], 4.6), '--red-i': until(c, [0, 0, 0], w, 4.5), '--on': on, '--mix': on === '#fff' ? '#000' : '#fff' };
    Object.keys(v).forEach(function (k) { root.style.setProperty(k, v[k]); }); $('#approach').dataset.tone = on === '#fff' ? 'light' : 'dark';
    $$('[data-tint]').forEach(function (b) { b.setAttribute('aria-checked', b.dataset.tint === h); }); var any = $('.rib.any'), own = !$('[data-tint="' + h + '"]'); any.classList.toggle('sel', own); if (own) any.style.setProperty('--c', h); else any.style.removeProperty('--c'); $('input', any).value = h;
    $('meta[name=theme-color]').content = h; if (bridge) bridge.setTint(h === BASE ? '#d8361b' : h);
    var icon = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="' + h + '"/><g fill="none" stroke="' + on + '" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15v34M32 15v34M53 15v34"/><path d="M13 34C22 31 28 25 32 15c3 13 7 18 10.500 18S50 28 53 15"/><path d="M19 32.500 31 49"/></g></svg>';
    $$('link[rel=icon]').forEach(function (l) { l.remove(); }); var ln = document.createElement('link'); ln.rel = 'icon'; ln.type = 'image/svg+xml'; ln.href = 'data:image/svg+xml,' + encodeURIComponent(icon); document.head.appendChild(ln);
    if (save) try { if (h === BASE) sessionStorage.removeItem('km-tint'); else sessionStorage.setItem('km-tint', JSON.stringify({ h: h, v: v })); } catch (e) {}
    dirty = true;
  }
  function tints(on) { panel.classList.toggle('on', on); tab.setAttribute('aria-expanded', on); if (on) ($('[aria-checked=true]', panel) || $('.x', panel)).focus({ preventScroll: true }); else if (panel.contains(document.activeElement)) tab.focus({ preventScroll: true }); }
  $$('[data-tint-open]').forEach(function (b) { b.addEventListener('click', function () { menu(false); tints(true); }); });
  tab.addEventListener('click', function () { tints(!panel.classList.contains('on')); }); $('[data-tint-x]').addEventListener('click', function () { tints(false); });
  $$('[data-tint]').forEach(function (b) { b.addEventListener('click', function () { setTintColor(b.dataset.tint, true); }); });
  $('.rib.any input').addEventListener('input', function () { setTintColor(this.value, true); });
  addEventListener('keydown', function (e) {
    if (!panel.classList.contains('on')) return; if (e.key === 'Escape') return tints(false);
    var L = $$('[data-tint]'), i = L.indexOf(document.activeElement), d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d && i > -1) { e.preventDefault(); i = (i + d + L.length) % L.length; L[i].focus(); setTintColor(L[i].dataset.tint, true); }
  });
  document.addEventListener('pointerdown', function (e) { if (panel.classList.contains('on') && !e.target.closest('#tints,.tint,[data-tint-open]')) tints(false); });
  try { localStorage.removeItem('km-tint'); var kept = JSON.parse(sessionStorage.getItem('km-tint') || 'null'); if (kept && /^#[0-9a-f]{6}$/i.test(kept.h)) setTintColor(kept.h); } catch (e) {}

  /* ---------- research demos ---------- */
  var fill = function (s, v) { return s.replace(/\{(\w+)\}/g, function (m, k) { return v[k]; }); }, vSay = ['idle', {}];
  var brake = Research.drive($('#brake-c'), { reduce: reduce, tint: function () { return tint; }, say: function (k, v) { $('#brake-say').textContent = fill(t('try.' + k), v) + (v.late > 0 && k !== 'ready' ? ' ' + t('try.fogNote') : ''); } });
  var vow = Research.vowel($('#vowel-c'), { say: function (k, v) { vSay = [k, v]; $('#vowel-say').textContent = fill(t('try.v' + k), v); } });
  $('#v-in').addEventListener('input', function () { $('#v-out').textContent = this.value + ' km/h'; brake.set('v', +this.value); }); $('#g-in').addEventListener('input', function () { $('#g-out').textContent = this.value + ' m'; brake.set('gap', +this.value); });
  $('#brake-go').addEventListener('click', brake.go); $$('[data-wx]').forEach(function (b) { b.addEventListener('click', function () { $$('[data-wx]').forEach(function (c) { c.setAttribute('aria-pressed', c === b); }); brake.set('wx', b.dataset.wx); }); });
  $$('[data-ai]').forEach(function (b) { b.addEventListener('click', function () { vow.play(b.dataset.ai === 'fast'); }); }); $$('[data-vw]').forEach(function (b) { b.addEventListener('click', function () { vow.one(b.dataset.vw); }); });
  function labText() { brake.refresh(); $('#vowel-say').textContent = fill(t('try.v' + vSay[0]), vSay[1]); } labText();

  /* ---------- weather over the bridge ---------- */
  var air = Weather.init($('#weather'), { reduce: reduce, bands: function () { return (zones = zones || $$('main>[data-tone],footer')).map(function (e) { var r = e.getBoundingClientRect(); return { t: r.top, b: r.bottom, k: e.matches('.window') ? 0 : !dark && e.dataset.tone === 'dark' ? 1 : 2 }; }).filter(function (z) { return z.b > 0 && z.t < innerHeight; }); } }), zones, sky = 'clear';
  function ends() { ['#contact', 'footer'].forEach(function (s) { $(s).dataset.tone = root.classList.contains('dark') || sky === 'storm' ? 'light' : 'dark'; }); }   // the last two scenes are day or night like the hero
  function setSky(k, save) { sky = k; air.set(k); root.dataset.sky = k; $('#top').dataset.tone = k === 'storm' ? 'light' : 'dark'; ends(); overEl = null; dirty = true; $$('[data-sky]:not(html,[data-sky=night])').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.sky === k); }); if (save) { try { localStorage.setItem('km-sky', k); } catch (e) {} } }
  $$('.wx [data-sky]').forEach(function (b) { b.addEventListener('click', function () { if (b.dataset.sky === 'night') flip(); else { setSky(b.dataset.sky, true); var r = b.getBoundingClientRect(); air.burst(r.left + r.width / 2, r.top); } }); });
  addEventListener('pointerdown', function (e) { if (e.target.closest && e.target.closest('main') && !e.target.closest('a,button,input,textarea,select,form,label,summary,canvas,dialog')) air.burst(e.clientX, e.clientY); });
  try { var wasSky = localStorage.getItem('km-sky'); if (/^(rain|storm|snow|sakura)$/.test(wasSky)) setSky(wasSky); } catch (e) {}

  /* ---------- light and dark: the lamp ---------- */
  ends(); if (root.classList.contains('dark')) $('#bar').dataset.tone = 'light';
  var lamp = $('.lamp'), bulb = $('svg', lamp), beam = $('.beam'), sw = 0, sv = 0, dark = root.classList.contains('dark');
  // a real pendulum: pushes from clicks and hovers die away, and a slow, small swing (about 2 degrees, 6 seconds) always stays
  function sway(now) { sv += (-38 * sw - 1.5 * sv) / 60; sw += sv / 60; bulb.style.transform = 'rotate(' + (sw + 2.1 * Math.sin(now / 955)).toFixed(3) + 'deg)'; requestAnimationFrame(sway); }
  function push(v) { if (!reduce) sv += v; }
  if (!reduce) requestAnimationFrame(sway);
  function aimBeam() { var w = lamp.offsetWidth, r = lamp.offsetLeft + w / 2; beam.style.setProperty('--bx', r + 'px'); beam.style.setProperty('--by', lamp.offsetHeight - 16 + 'px'); }
  var ropeWas = 0;
  function rope(y) {   // the cord pays out as you scroll down, so the lamp always hangs on a visible cable
    var w = innerWidth, l = Math.round(w > 1179 ? 118 + 84 * clamp(y / vh) : (w > 700 ? 122 : 112) - (w > 700 ? 26 : 22) * clamp(y / vh * 2)); if (l === ropeWas) return; ropeWas = l; lamp.style.setProperty('--lh', l + 'px'); beam.style.setProperty('--by', l - 16 + 'px');
  }
  function setMode(on, save) {
    dark = on; root.classList.toggle('dark', on); ends(); lamp.setAttribute('aria-pressed', on); if (save) { try { localStorage.setItem('km-mode', on ? 'dark' : 'light'); } catch (e) {} push(on ? 95 : -95); beam.classList.remove('flick'); if (on) { void beam.offsetWidth; beam.classList.add('flick'); } }
    $$('.wx [data-sky=night]').forEach(function (b) { b.setAttribute('aria-pressed', on); }); aimBeam(); if (bridge) bridge.setDark(on); overEl = null; dirty = true;
  }
  var tip = $('.lamp-tip'), tipT = 0, known = false; try { known = !!localStorage.getItem('km-mode'); } catch (e) {}
  function hideTip() { clearTimeout(tipT); tip.classList.remove('on'); }
  function showTip() { if (known) return; if ($('dialog[open]') || root.classList.contains('menu') || scrollY > innerHeight * 0.5) { tipT = setTimeout(showTip, 1500); return; } tip.classList.add('on'); push(45); tipT = setTimeout(hideTip, 9000); }
  $$('.wx [data-sky=night]').forEach(function (b) { b.setAttribute('aria-pressed', dark); }); tipT = setTimeout(showTip, 3500);
  function flip() { known = true; hideTip(); setMode(!dark, true); }
  tip.addEventListener('click', flip); lamp.addEventListener('click', flip); lamp.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') push(28); }); addEventListener('resize', aimBeam);

  /* ---------- buttons and links answer the touch: a wave spreads from the exact point (mouse and phone) ---------- */
  if (!reduce) addEventListener('pointerdown', function (e) {
    var el = !e.button && e.target.closest && e.target.closest('a,button,summary,[role=button]'); if (!el || el.disabled || el.matches('.lamp,.lamp-tip')) return;
    var r = el.getBoundingClientRect(), box = document.createElement('span'), w = document.createElement('i'), x = e.clientX - r.left, y = e.clientY - r.top, R = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y)), cs = getComputedStyle(el);
    box.className = 'tapw'; box.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px;border-radius:' + (parseFloat(cs.borderTopLeftRadius) ? cs.borderRadius : '6px') + ';color:' + cs.color;
    w.style.cssText = 'left:' + (x - R) + 'px;top:' + (y - R) + 'px;width:' + R * 2 + 'px;height:' + R * 2 + 'px'; box.appendChild(w); (el.closest('dialog') || document.body).appendChild(box);
    setTimeout(function () { box.remove(); }, 750);
  }, { passive: true });

  /* ---------- hand cursor: the fingertip is the click point; it presses down and leaves a ring on click ---------- */
  if (!reduce && matchMedia('(hover:hover) and (pointer:fine)').matches) (function () {
    var c = $('#cursor'), tops = '', down = 0, up = 0;
    function lift() {   // stay above dialogs, which live in the browser's top layer
      if (!c.showPopover) return; var k = $$('dialog[open]').map(function (d) { return d.id; }).join(); if (k === tops && c.matches(':popover-open')) return; tops = k; if (c.matches(':popover-open')) c.hidePopover(); c.showPopover();
    }
    if (c.showPopover) c.popover = 'manual';
    addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') { c.classList.remove('on'); root.classList.remove('hand'); return; }
      root.classList.add('hand'); lift(); var el = e.target.closest ? e.target : document.body; c.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)';
      c.classList.toggle('on', !el.closest('input,textarea,select,iframe')); c.classList.toggle('hot', !!el.closest('a,button,summary,label,[role=button]')); c.classList.toggle('drag', !!el.closest('.slider,.pend,#lab,#orbit') && !el.closest('a,button'));
    }, { passive: true });
    root.addEventListener('pointerleave', function () { c.classList.remove('on'); });
    addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button || !c.classList.contains('on')) return; clearTimeout(up); down = performance.now(); c.classList.remove('tap'); void c.offsetWidth; c.classList.add('tap');
      var r = document.createElement('i'); r.className = 'ring'; c.appendChild(r); r.addEventListener('animationend', function () { r.remove(); });
    });
    ['pointerup', 'pointercancel', 'dragend', 'blur'].forEach(function (n) { addEventListener(n, function () { clearTimeout(up); up = setTimeout(function () { c.classList.remove('tap'); }, Math.max(0, 230 - (performance.now() - down))); }); });
    // main buttons lean a little towards the hand, and service cards light up under it
    $$('.acts .btn,.f-cta .btn').forEach(function (b) {
      b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); b.style.translate = ((e.clientX - r.left - r.width / 2) * 0.12).toFixed(1) + 'px ' + ((e.clientY - r.top - r.height / 2) * 0.18).toFixed(1) + 'px'; });
      b.addEventListener('pointerleave', function () { b.style.translate = ''; });
    });
    document.addEventListener('pointermove', function (e) { var a = e.target.closest && e.target.closest('.offers article'); if (a) { var r = a.getBoundingClientRect(); a.style.setProperty('--px', e.clientX - r.left + 'px'); a.style.setProperty('--py', e.clientY - r.top + 'px'); } }, { passive: true });
  })();

  /* ---------- small scenes play only while they are on screen ---------- */
  (function () {
    var n = $('#watch-n'), w = $('#watch'), timer = 0, from = 0, at = -1, seg = $$('.seg path', w);
    function mark(i) { if (i === at) return; at = i; seg.forEach(function (p, k) { p.classList.toggle('lit', k <= i); }); $$('#qs details').forEach(function (d, k) { d.classList.toggle('now', k === i); }); }
    function tick() { var s = (performance.now() - from) / 1000 % 31.5; n.textContent = Math.max(0, 30 - Math.floor(s)); w.style.setProperty('--h', Math.min(360, s * 12) + 'deg'); mark(Math.min(6, Math.floor(s / 30 * 7))); }
    var see = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        e.target.classList.toggle('play', e.isIntersecting);
        if (e.target.id === 'faq' && !reduce) { clearInterval(timer); if (e.isIntersecting) { from = performance.now(); tick(); timer = setInterval(tick, 250); } else mark(-1); }
      });
    }, { threshold: 0.15 });
    function find() { see.disconnect(); $$('.offers article,.proc,.ride,#faq').forEach(function (e) { see.observe(e); }); }
    find(); document.addEventListener('langchange', function () { setTimeout(find); });
  })();

  // wrap words so headlines rise line by line (Japanese is split by phrase)
  function split(h) {
    var txt = h.textContent.trim(), i = 0, parts = I18N.lang === 'ja' ? (window.Intl && Intl.Segmenter ? Array.from(new Intl.Segmenter('ja', { granularity: 'word' }).segment(txt), function (s) { return s.segment; }) : [txt]) : txt.split(/(\s+)/);
    h.setAttribute('aria-label', txt); h.setAttribute('role', 'heading'); h.setAttribute('aria-level', '2');
    h.innerHTML = parts.map(function (w) { return /^\s*$/.test(w) ? ' ' : '<span class="w" aria-hidden="true"><i style="--i:' + (i++) + '">' + esc(w) + '</i></span>'; }).join('');
  }

  /* ---------- reveal on view; numbers count every time they come back into view ---------- */
  var RV = '.prod,.facts div,.toolset section,.caselist li,.card,.role,.edu article,.certs2 li,.offers article,.proc li,.pub,#qs details,.f-top>*,.about>div>p';
  var MV = '.band .sub,.case-t>*,.case .shot,.stats li,.ride ol li,.bar2>*,.askw>*,.process>*,.end-in>*,#contact-form>*,.two-lab .lab,.band h3.mid,#lane,.pl3>*,.about .acts';   // quieter parts: a soft rise
  // everything plays again each time it comes back, from below on the way down and from above on the way up;
  // it is only put back once it is completely off the screen, so nothing disappears while someone is looking
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var el = e.target, c = el.classList;
      if (e.isIntersecting && (e.intersectionRatio >= 0.12 || e.intersectionRect.height > innerHeight * 0.25)) { if (!c.contains('in')) { c.add('in'); if (el.dataset.n) count(el); } }
      else if (!e.isIntersecting) { c.remove('in'); c.toggle('up', e.boundingClientRect.height > 0 && e.boundingClientRect.top < 0); if (el.dataset.n) { el._run = (el._run || 0) + 1; el.textContent = (+el.dataset.n).toLocaleString('en'); } }
    });
  }, { threshold: [0, 0.12, 0.3] });
  function watch() {
    $$('.pl3 b').forEach(function (b) { if (!b.firstElementChild) b.innerHTML = esc(b.textContent).replace(/\d+/, '<span data-n="$&">$&</span>'); });
    $$(RV).forEach(function (e) { e.classList.add('rv'); e.style.setProperty('--d', Array.prototype.indexOf.call(e.parentNode.children, e) % 4); });
    $$(MV).forEach(function (e) { if (e.matches('.rv,.rise')) return; e.classList.add('mv'); e.style.setProperty('--d', Array.prototype.indexOf.call(e.parentNode.children, e) % 6); });
    io.disconnect(); $$('.rise,.portrait,[data-n],.rv,.mv').forEach(function (e) { io.observe(e); });
  }
  function count(el) {   // each run owns the number, so a quick scroll can never leave two runs fighting or a half-way value
    var n = +el.dataset.n, id = el._run = (el._run || 0) + 1, s = 0, ms = 900 + Math.min(900, n * 14); if (reduce) return; el.style.minWidth = String(n).length + 'ch'; el.textContent = '0';
    requestAnimationFrame(function f(now) { if (el._run !== id) return; if (!s) s = now; var u = clamp((now - s) / ms); el.textContent = Math.round(n * (1 - Math.pow(1 - u, 3))).toLocaleString('en'); if (u < 1) requestAnimationFrame(f); });
    setTimeout(function () { if (el._run === id) { el._run++; el.textContent = n.toLocaleString('en'); } }, ms + 250);
  }

  /* ---------- the drive ---------- */
  var drive = $('#journey'), stopNow = -1, Z = [284, 164, 44, -76, -236, -356];
  var dot = function (v) { return v.replace(/ · /g, ', '); };
  function goStop(i) {
    if (i === stopNow) return; stopNow = i; var e = 'jr.s' + (i + 1) + '.', y = t(e + 'y');
    $('.stop').innerHTML = '<b' + (/^\d+$/.test(y) ? '' : ' class="txt"') + '>' + esc(y) + '</b><div><h3>' + k(e + 't') + '</h3><p class="pl">' + esc(dot(t(e + 'p'))) + '</p><p>' + k(e + 'd') + '</p></div>';
    $$('.route button').forEach(function (b, j) { j === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); });
  }
  function setSigns() {
    if (!bridge) return; var items = STOPS.map(function (n, i) { var e = 'jr.s' + n + '.'; return { y: t(e + 'y'), t: t(e + 't'), p: dot(t(e + 'p')), z: Z[i] }; });
    var draw = function () { bridge.setSigns(items); }; draw();
    var fam = I18N.lang === 'ja' ? '"Zen Kaku Gothic New"' : 'Overpass';
    Promise.all([document.fonts.load('700 80px ' + fam, items.map(function (i) { return i.t; }).join('')), document.fonts.load('700 80px Overpass')]).then(draw, draw);
  }

  /* ---------- how a request travels ---------- */
  var stepNow = 0, laneOn = false, hold = 0;
  function step(i) {
    stepNow = (i + 6) % 6; $('#lane').style.setProperty('--k', stepNow);
    $$('#steps button').forEach(function (b, j) { b.setAttribute('aria-pressed', j === stepNow); });
    $('#say').innerHTML = '<span>' + k('pb.n' + (stepNow + 1) + '.d') + '</span>';
  }
  new IntersectionObserver(function (e) { laneOn = e[0].isIntersecting; if (laneOn && !reduce) { step(0); hold = Date.now() + 1500; } }, { threshold: 0.4 }).observe($('#lane'));
  if (!reduce) setInterval(function () { if (laneOn && Date.now() > hold && !document.hidden) step(stepNow + 1); }, 3000);

  /* ---------- scroll engine ---------- */
  var lenis = !reduce && window.Lenis ? new Lenis({ lerp: 0.1 }) : null; window.__lenis = lenis;
  function scrollTo(y) { lenis ? lenis.scrollTo(y, { duration: 1.6 }) : window.scrollTo(0, y); }
  var wins = $$('.window'), life = $('#life'), strip = $('#strip'), bridge = null, vh = innerHeight;
  function layout() { vh = innerHeight; loopStrip(); }

  /* ---------- photo slider: drifts left to right, can be dragged, stepped or paused ---------- */
  var slider = $('#slider'), sx = 0, loopW = 0, aim = null, stopped = false, over = false, grab = null, flick = 0;
  var near = false; new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { near = true; o.disconnect(); loopStrip(); } }, { rootMargin: '900px 0px' }).observe(slider);
  function loopStrip() {
    if (!near) return;
    $$('.clone', strip).forEach(function (c) { c.remove(); }); if (reduce) return; loopW = strip.scrollWidth + 18;
    $$('figure', strip).forEach(function (f) { var c = f.cloneNode(true); c.classList.add('clone'); c.setAttribute('aria-hidden', 'true'); $('button', c).tabIndex = -1; strip.appendChild(c); });
  }
  function slide(dt) {
    var r = slider.getBoundingClientRect(); if (reduce || !loopW || r.top > vh || r.bottom < 0) return;
    if (aim !== null) { var d = (aim - sx) * Math.min(1, dt * 7); sx += d; if (Math.abs(aim - sx) < 0.5) aim = null; }
    else if (!grab) { sx += flick * dt; flick *= Math.pow(0.03, dt); if (!stopped && !over) sx += 46 * dt; }
    var m = ((sx % loopW) + loopW) % loopW; strip.style.transform = 'translate3d(' + (m - loopW).toFixed(2) + 'px,0,0)';
  }
  slider.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') over = true; }); slider.addEventListener('pointerleave', function () { over = false; });
  slider.addEventListener('focusin', function (e) { if (e.target.matches(':focus-visible') && !reduce) { slider.scrollLeft = 0; var f = e.target.parentNode; aim = null; sx = loopW - f.offsetLeft + 40; over = true; } }); slider.addEventListener('focusout', function () { over = false; });
  slider.addEventListener('pointerdown', function (e) { if (reduce) return; grab = { x: e.clientX, s: sx, far: 0, t: performance.now(), l: e.clientX }; aim = null; flick = 0; });
  addEventListener('pointermove', function (e) { if (!grab) return; var n = performance.now(); sx = grab.s + e.clientX - grab.x; grab.far = Math.max(grab.far, Math.abs(e.clientX - grab.x)); flick = flick * 0.5 + (e.clientX - grab.l) / Math.max(8, n - grab.t) * 500; grab.l = e.clientX; grab.t = n; }, { passive: true });
  var dragged = false; ['pointerup', 'pointercancel'].forEach(function (n) { addEventListener(n, function () { if (!grab) return; dragged = grab.far > 6; if (!dragged) flick = 0; grab = null; }); });
  addEventListener('resize', layout); addEventListener('load', layout);
  var bar = $('#bar'), lastY = 0, last = 0, dirty = true, overEl;
  // the page can change under the header without a scroll: a turned phone, late images, more projects, an opened answer
  new ResizeObserver(function () { dirty = true; }).observe(document.body); addEventListener('resize', function () { dirty = true; });
  var tones = function () { return $$('[data-tone]:not(#bar):not(.pair *)'); };
  var top = $('.totop'), sheets = $$('.band,.life'), glide = $('.glide'), hot = null;
  // the red highlight in the header slides to the current section, or softly to whatever is hovered
  var dock = $('.dock'), here = '';
  var tabs = $('.tabs'), tabNow = -1, wasHere, spots = $$('main>section[id],#cases,body>footer,main~footer');   // phone menu: the little car drives to the part of the page you are in
  function tabGo() {
    var i = root.classList.contains('menu') ? 4 : !here ? 0 : { top: 0, work: 1, cases: 1, portfolio: 1, products: 2, spotlight: 2, contact: 3 }[here];
    if (i === undefined) { var u = document.getElementById(here); i = u && u.closest('#cases') ? 1 : 4; }
    if (i === tabNow) return; tabs.classList.toggle('back', i < tabNow); tabNow = i; tabs.style.setProperty('--t', i);
    $$('.tabs>:is(a,button)').forEach(function (e, j) { e.classList.toggle('at', j === i); if (e.tagName === 'A') j === i ? e.setAttribute('aria-current', 'true') : e.removeAttribute('aria-current'); });
  }
  function glideTo() {
    var cur = $$('.dock .dk>a').filter(function (a) { return here && a.dataset.for.split(' ').indexOf(here) > -1; })[0];
    $$('.dock .dk>a').forEach(function (a) { a.classList.toggle('at', a === cur && !(hot && hot !== cur)); });
    var a = hot || cur; if (!a || !glide.offsetParent) { glide.classList.remove('on'); return; }
    glide.style.setProperty('--x', a.parentNode.offsetLeft + 'px'); glide.style.setProperty('--w', a.offsetWidth + 'px'); glide.classList.add('on'); glide.classList.toggle('soft', a !== cur);
  }
  $$('#nav>a').forEach(function (a, i) { a.style.setProperty('--i', i); });
  $$('.dock .dk').forEach(function (d) { d.addEventListener('pointerenter', function () { dock.classList.remove('shut'); hot = d.firstElementChild; glideTo(); }); });
  new ResizeObserver(function () { var b = $('.f-b'), f = $('footer'); f.style.setProperty('--hz', Math.round(b.offsetTop + b.offsetHeight * 0.86) + 'px'); }).observe($('footer'));   // the painted horizon meets the bridge deck at any width
  new ResizeObserver(function () { glideTo(); }).observe(dock);   // keep the highlight on its item when the font or language changes its width
  dock.addEventListener('pointerleave', function () { hot = null; glideTo(); }); dock.addEventListener('focusin', function () { dock.classList.remove('shut'); });
  dock.addEventListener('click', function (e) { if (e.target.closest('a')) { dock.classList.add('shut'); document.activeElement.blur(); } });

  /* ---------- typewriter ---------- */
  var tw = $('#typed'), words = [], wi = 0, ci = 0, back = false, tick = 0;
  function typing() {
    clearTimeout(tick); words = t('type.list').split('|'); wi = 0; back = true; ci = words[0].length; tw.textContent = words[0]; if (reduce) return;
    tick = setTimeout(key, 2200);
  }
  function key() {
    if (document.hidden || scrollY > vh) { tick = setTimeout(key, 600); return; }
    var w = words[wi]; ci += back ? -1 : 1; tw.textContent = w.slice(0, ci); var wait = back ? 34 : 60 + Math.random() * 60;
    if (!back && ci >= w.length) { back = true; wait = 2000; } else if (back && ci <= 0) { back = false; wi = (wi + 1) % words.length; wait = 320; }
    tick = setTimeout(key, wait);
  }

  /* ---------- education flight, experience cable, research wave ---------- */
  var flight = $('#flight'), route = $('#route'), ship = $('#ship'), roles = $('#roles'), LEN = route.getTotalLength();
  var km = $('.kmn'), fu = 0, goal = 1, idle = 0, drawn = '';
  // the rocket flies to Japan on the way down and back to Pakistan on the way up; when the page rests it always sets off for Japan again
  function flightTick(dt, dy) {
    var r = flight.getBoundingClientRect(); if (r.top > vh) { fu = 0; goal = 1; } else if (r.bottom < 0) { fu = 1; goal = 0; }
    if (r.top > vh || r.bottom < 0) return;
    if (dy > 1) goal = 1; else if (dy < -1) goal = 0; idle = Math.abs(dy) > 1 ? 0 : idle + dt; if (idle > 0.7 && !goal && !fu) goal = 1;
    if (r.top < vh * 0.8 && r.bottom > vh * 0.14) fu = clamp(fu + (goal ? dt : -dt) / 2.4);
    var k = fu + '|' + goal; if (k !== drawn) { drawn = k; fly(fu * fu * (3 - 2 * fu)); }
  }
  function fly(f) {
    km.textContent = Math.round(5200 * f).toLocaleString('en');
    route.style.setProperty('--f', f.toFixed(4)); var a = route.getPointAtLength(LEN * f), b = route.getPointAtLength(Math.min(LEN, LEN * f + 2)), c = route.getPointAtLength(Math.max(0, LEN * f - 2));
    ship.setAttribute('transform', 'translate(' + a.x.toFixed(1) + ' ' + a.y.toFixed(1) + ') rotate(' + (Math.atan2(b.y - c.y, b.x - c.x) * 57.3 + (goal ? 0 : 180)).toFixed(1) + ') scale(' + (innerWidth < 700 ? 1.7 : 1.15) + ')');
  }
  var hangs = $('.hangs');
  function scenes() {
    var h = hangs.getBoundingClientRect(); if (!reduce) hangs.style.setProperty('--b', clamp((vh * 0.96 - h.top) / (vh * 0.5)).toFixed(4));   // the stats bridge builds on the way down and un-builds on the way up
    if (reduce && drawn !== 'end') { drawn = 'end'; fly(1); }
    var r = roles.getBoundingClientRect(); if (!reduce && r.top < vh * 1.2 && r.bottom > -100) { roles.style.setProperty('--t', clamp((vh * 0.62 - r.top) / r.height).toFixed(4)); $$('.role').forEach(function (e) { e.classList.toggle('lit', e.getBoundingClientRect().top < vh * 0.6); }); }
  }
  function canvasLoop(cv, draw) {   // runs only while on screen
    var x = cv.getContext('2d'), on = false, W = 0, H = 0;
    function go(now) {
      var w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (w !== W || h !== H) { W = w; H = h; cv.width = w * d; cv.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); }
      x.clearRect(0, 0, W, H); draw(x, W, H, now / 1000); if (on && !reduce) requestAnimationFrame(go);
    }
    new IntersectionObserver(function (e) { var v = e[0].isIntersecting; if (v && !on) { on = true; requestAnimationFrame(go); } else if (!v) on = false; }).observe(cv);
  }
  var ST = Array.from({ length: 130 }, function () { return [Math.random(), Math.random(), Math.random() * 1.5 + 0.5, Math.random() * 6]; });
  canvasLoop($('#stars'), function (x, W, H, s) {
    x.fillStyle = '#fff'; ST.forEach(function (p) { x.globalAlpha = 0.2 + 0.45 * Math.abs(Math.sin(s * 0.6 + p[3])); x.fillRect(p[0] * W, p[1] * H, p[2], p[2]); });
    var u = (s % 7) / 1.1; if (u < 1) { var sx = W * (0.15 + 0.6 * ((Math.floor(s / 7) * 0.37) % 1)) + u * 380, sy = H * 0.05 + u * 150, g = x.createLinearGradient(sx, sy, sx - 110, sy - 43); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.globalAlpha = 1 - u; x.strokeStyle = g; x.lineWidth = 2; x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx - 110, sy - 43); x.stroke(); }
    x.globalAlpha = 1;
  });
  // speech wave gliding from an "a"-like to an "i"-like shape, after the diphthong paper
  canvasLoop($('#wave'), function (x, W, H, s) {
    for (var l = 0; l < 3; l++) {
      x.beginPath(); for (var i = 0; i <= W; i += 3) { var u = i / W, m = 0.5 + 0.5 * Math.sin(u * 3.1 - s * 0.45), e = Math.sin(Math.PI * u) * (0.55 + 0.45 * Math.sin(u * 9 - s * 1.3)), v = Math.sin(u * 60 - s * 3 + l * 0.5) * (1 - m) + (Math.sin(u * 150 - s * 5) * 0.5 + Math.sin(u * 34 - s * 2 + l) * 0.6) * m; i ? x.lineTo(i, H / 2 + v * e * H * (0.42 - l * 0.09)) : x.moveTo(0, H / 2); }
      x.strokeStyle = [getComputedStyle(root).getPropertyValue('--red-l') || '#ff7a5c', 'rgba(255,255,255,.45)', 'rgba(255,255,255,.2)'][l]; x.lineWidth = l ? 1.5 : 2.5; x.stroke();
    }
  });
  // cards lean toward the pointer
  if (!reduce && matchMedia('(hover:hover)').matches) document.addEventListener('pointermove', function (e) {
    var c = e.target.closest && e.target.closest('.edu article,.facts div,.offers article,.portrait'); if (c !== document.tiltNow && document.tiltNow) { document.tiltNow.style.transform = ''; document.tiltNow.style.transition = ''; } document.tiltNow = c; if (!c || !c.matches('.in,.portrait')) return;
    var r = c.getBoundingClientRect(), a = (e.clientX - r.left) / r.width - 0.5, b = (e.clientY - r.top) / r.height - 0.5; c.style.transition = 'transform .25s ease-out'; c.style.transform = 'perspective(900px) rotateY(' + (a * 9).toFixed(2) + 'deg) rotateX(' + (-b * 9).toFixed(2) + 'deg)';
  }, { passive: true });
  function frame(now) {
    requestAnimationFrame(frame); if (lenis) lenis.raf(now);
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    var y = scrollY, moved = y !== lastY; if (!reduce) flightTick(dt, y - lastY);
    if (moved || dirty) {
      if (Math.abs(y - lastY) > 4) bar.classList.toggle('up', y > lastY && y > vh * 0.6);
      var tone = 'dark', under = null; tones().forEach(function (e) { var r = e.getBoundingClientRect(); if (r.top < 44 && r.bottom > 44) { tone = dark ? 'light' : e.dataset.tone; under = e; } }); bar.dataset.tone = tone;
      spots.forEach(function (e) { var r = e.getBoundingClientRect(); if (r.top <= vh * 0.4 && r.bottom > vh * 0.4) here = e.id || 'contact'; }); if (here !== wasHere) { wasHere = here; $$('#nav>a').forEach(function (l) { l.classList.toggle('at', l.getAttribute('href') === '#' + here); }); } glideTo(); tabGo(); scenes();
      var done = clamp(y / Math.max(1, root.scrollHeight - vh)); bar.style.setProperty('--p', done.toFixed(4)); top.style.setProperty('--p', done.toFixed(4)); top.classList.toggle('on', y > vh * 0.8);
      if (!reduce) sheets.forEach(function (e) { var r = e.getBoundingClientRect(); if (r.top > -80 && r.top < vh + 80) e.style.setProperty('--e', clamp(r.top / (vh * 0.7)).toFixed(3)); });
      if (under !== overEl) { overEl = under; bar.style.setProperty('--bb', under && !under.matches('.window') ? getComputedStyle(under).backgroundColor : dark || tone === 'light' ? '#0c2230' : '#dcebef'); }
      bar.classList.toggle('glass', y > 12); root.classList.toggle('at-top', y < vh * 0.7); rope(y);
      if (!reduce) $$('.case').forEach(function (c) {
        var r = c.getBoundingClientRect(); if (r.bottom < -vh || r.top > vh * 1.4) return;
        var u = clamp((vh - r.top) / vh), pl = $('.plane', c); pl.style.setProperty('--ry', (-34 + u * 26).toFixed(2)); pl.style.setProperty('--rx', (16 - u * 12).toFixed(2));
      });
      var v = $('#film'), fr = v.parentNode.getBoundingClientRect(); if (!reduce) v.style.setProperty('--s', (0.72 + 0.28 * clamp((vh - fr.top) / (vh * 0.75))).toFixed(3));
      lastY = y;
    }
    slide(dt);
    // draw the 3D only while one of its windows is on screen
    var view = null, p = 0, best = 0;
    wins.forEach(function (w) { var r = w.getBoundingClientRect(), vis = Math.min(vh, r.bottom) - Math.max(0, r.top); if (vis > best) { best = vis; view = w.dataset.view; p = view === 'journey' ? clamp(-r.top / (r.height - vh)) : view === 'hero' ? clamp(-r.top / r.height) : clamp((vh - r.top) / r.height); } });
    if (view === 'journey') { goStop(Math.min(5, Math.round(p * 5))); $$('.route button').forEach(function (b, i) { b.style.setProperty('--f', clamp(p * 5 - i + 0.5)); }); }
    if (!document.hidden) air.tick(dt);
    if (view && bridge && !document.hidden && (!reduce || moved || dirty)) bridge.render(view, p, reduce ? 0 : dt);
    dirty = false;
  }

  /* ---------- events ---------- */
  var burger = $('.tab-more'), sheet = $('#nav'), story = $('#story');
  function openStory(id) { $('#story-in').innerHTML = R.story(id); story.showModal(); story.scrollTop = 0; if (lenis) lenis.stop(); }
  function menu(on) { if (on === root.classList.contains('menu')) return; root.classList.toggle('menu', on); burger.setAttribute('aria-expanded', on); sheet.style.transform = ''; if (on) sheet.scrollTop = 0; tabGo(); if (lenis) on ? lenis.stop() : lenis.start(); }
  $('.sheet-bg').onclick = function () { menu(false); }; matchMedia('(min-width:1180px)').addEventListener('change', function () { menu(false); });
  (function () {   // pull the drawer down to close it
    var y0 = null, dy = 0;
    sheet.addEventListener('touchstart', function (e) { y0 = sheet.scrollTop <= 0 ? e.touches[0].clientY : null; dy = 0; }, { passive: true });
    sheet.addEventListener('touchmove', function (e) { if (y0 === null) return; dy = e.touches[0].clientY - y0; if (dy > 0) { if (e.cancelable) e.preventDefault(); sheet.style.transition = 'none'; sheet.style.transform = 'translateY(' + dy + 'px)'; } }, { passive: false });
    ['touchend', 'touchcancel'].forEach(function (n) { sheet.addEventListener(n, function () { if (y0 === null) return; sheet.style.transition = ''; sheet.style.transform = ''; if (n === 'touchend' && dy > 80) menu(false); y0 = null; }); });
  })();
  burger.onclick = function () { menu(burger.getAttribute('aria-expanded') !== 'true'); };
  var cv = $('#cv'); cv.addEventListener('close', function () { if (lenis) lenis.start(); }); cv.addEventListener('click', function (e) { if (e.target === cv || e.target.closest('.cvo')) cv.close(); });
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-cv]')) { e.preventDefault(); menu(false); cv.showModal(); if (lenis) lenis.stop(); return; }
    var a = e.target.closest('a[href^="#"]'), b = e.target.closest('button'); if (a) { var el = $(a.getAttribute('href')); if (el) { e.preventDefault(); if (a.dataset.subject) { var s = $('#subject'); s.value = t(a.dataset.subject); } menu(false); scrollTo(el.getBoundingClientRect().top + scrollY); el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); el.style.outline = 'none'; } }
    var st = e.target.closest('a[data-story]'); if (st && !(e.metaKey || e.ctrlKey || e.shiftKey || e.button)) { e.preventDefault(); openStory(st.dataset.story); return; }
    if (!b) return;
    if (b.dataset.go) scrollTo(drive.offsetTop + (drive.offsetHeight - vh) * b.dataset.go / 5);
    if (b.dataset.step) { hold = Date.now() + 9000; step(+b.dataset.step); }
    if (b.dataset.f) { filter = b.dataset.f; filterCards(); }
    if (b.id === 'more') { all = !all; filterCards(); if (!all) scrollTo($('#portfolio').offsetTop); }
    if (b.dataset.g) { lab.mode(b.dataset.g); $$('[data-g]').forEach(function (g) { g.setAttribute('aria-pressed', g === b); }); }
    if (b.id === 'shake') lab.shake();
    if (b.dataset.skill) showSkill(b.dataset.skill);
    if (b.dataset.slide) {
      var dir = +b.dataset.slide; if (!dir) { stopped = !stopped; b.setAttribute('aria-pressed', stopped); b.firstElementChild.className = 'fa-solid fa-' + (stopped ? 'play' : 'pause'); }
      else if (reduce) slider.scrollBy(-dir * 400, 0); else { aim = (aim === null ? sx : aim) + dir * Math.min(560, innerWidth * 0.8); flick = 0; }
    }
    if (b.dataset.photo) { if (dragged) { dragged = false; return; } var ph = b.parentNode, im = $('img', b); $('#story-in').innerHTML = '<div class="photo"><img src="/img/gallery/' + b.dataset.photo + '.webp" alt="' + esc(im.alt) + '"><p>' + esc(im.alt) + '</p></div>'; story.showModal(); if (lenis) lenis.stop(); }
    if (b.dataset.copy) navigator.clipboard.writeText(b.dataset.copy).then(function () { toast(t(b.dataset.done)); }, function () { toast(t('toast.copyFail')); });
    if (b.dataset.story) openStory(b.dataset.story);
    if (b.classList.contains('x')) { var dg = b.closest('dialog'); if (dg) dg.close(); }
  });
  story.addEventListener('close', function () { if (lenis) lenis.start(); }); story.setAttribute('data-lenis-prevent', '');
  story.addEventListener('click', function (e) { if (e.target === story) story.close(); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') { menu(false); dock.classList.add('shut'); } });
  var tt; function toast(s) { $('#toast').textContent = s; $('#toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { $('#toast').classList.remove('on'); }, 2400); }
  addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return; if (bridge) { bridge.mouse.x = e.clientX / innerWidth * 2 - 1; bridge.mouse.y = e.clientY / vh * 2 - 1; }
  }, { passive: true });
  new IntersectionObserver(function (e) { var v = $('#film'); if (e[0].isIntersecting && !reduce) v.play().catch(function () {}); else v.pause(); }, { threshold: 0.35 }).observe($('#film'));
  var clock = function () { $('#jst').textContent = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Tokyo', hour: '2-digit', minute: '2-digit' }).format(new Date()) + ' ' + t('footer.timezone'); }; setInterval(clock, 20000);
  document.addEventListener('langchange', function () {
    build(); refresh(); clock(); typing(); labText(); dirty = true;
    $$('[data-page]').forEach(function (l) { l.setAttribute('href', (I18N.lang === 'ja' ? '/ja/' : '/') + l.dataset.page + '/'); });
    if (/^https?:/.test(location.protocol)) history.replaceState(null, '', (I18N.lang === 'ja' ? '/ja/' : '/') + location.hash);   // each language has its own address
  });

  if (root.dataset.built !== I18N.lang) build();
  refresh(); typing(); fly(reduce ? 1 : 0); showSkill('RAG'); clock(); requestAnimationFrame(frame);
  Bridge.init($('#bridge'), { small: innerWidth < 760, reduce: reduce, stops: Z }).then(function (b) { bridge = window.__bridge = b; if (tint !== BASE) b.setTint(tint); b.setDark(dark, true); setSigns(); dirty = true; requestAnimationFrame(function () { $('.sky').classList.add('on'); }); }, function (e) { console.warn('3D unavailable, using the painted sky', e); });
});
