/* Two small demos next to the papers: a braking test (rain, snow, fog) and a vowel map with sound.
   Teaching models only, not data from the papers. */
(function (root) {
  'use strict';
  function fit(cv) { var d = Math.min(2, root.devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); } var x = cv.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); return { x: x, w: w, h: h }; }
  function seen(cv, on) { new IntersectionObserver(function (e) { on(e[e.length - 1].isIntersecting); }, { rootMargin: '80px' }).observe(cv); new ResizeObserver(function () { on(null); }).observe(cv); }
  function rr(x, a, b, w, h, r) { x.beginPath(); x.roundRect ? x.roundRect(a, b, w, h, r) : x.rect(a, b, w, h); }

  /* ---------- stopping distance: v * reaction + v² / (2 * grip * g) ---------- */
  var WX = { sun: { mu: 0.8, sky: ['#3f9fd6', '#bfe6f2'], far: '#5fa58a', land: '#3f8a63', road: '#4a5256' }, rain: { mu: 0.5, sky: ['#4b6478', '#93a9b4'], far: '#53736f', land: '#3d6457', road: '#2d373d' }, snow: { mu: 0.2, sky: ['#8fa9c4', '#e6eef5'], far: '#c3d3df', land: '#f1f6fa', road: '#b9c5ce' }, fog: { mu: 0.7, sky: ['#a9b4b8', '#d5dadb'], far: '#b3bfbe', land: '#8fa39a', road: '#71797c', see: 45 } };
  function drive(cv, o) {
    var s = { wx: 'sun', v: 60, gap: 60 }, run = null, vis = false, busy = false, last = 0, drops = [], shake = 0;
    for (var i = 0; i < 110; i++) drops.push([Math.random(), Math.random(), 0.5 + Math.random() * 0.5]);
    function sum() { var v = s.v / 3.6, W = WX[s.wx], late = W.see ? Math.max(0, s.gap - W.see) : 0, th = v * 1, br = v * v / (2 * W.mu * 9.81), all = late + th + br, left = s.gap - all, hit = left < 0 ? Math.sqrt(Math.max(0, v * v - 2 * W.mu * 9.81 * Math.max(0, s.gap - late - th))) * 3.6 : 0; return { v: v, late: late, th: th, br: br, all: all, left: left, hit: hit, a: W.mu * 9.81 }; }
    function at(t) {   // metres travelled and speed after t seconds
      var q = sum(), t0 = (q.late + q.th) / q.v, d, v; if (t < t0) { d = q.v * t; v = q.v; } else { var u = Math.min(t - t0, q.v / q.a); d = q.late + q.th + q.v * u - q.a * u * u / 2; v = q.v - q.a * u; }
      return d >= s.gap ? { d: s.gap, v: 0, end: true, hit: true } : { d: d, v: v, end: v <= 0.01, brake: t >= t0 };
    }
    function car(x, px, y, w, col, brake, hit) {
      var k = w / 60; x.save(); x.translate(px, y); if (hit) x.rotate(-0.03); x.scale(k, k); x.fillStyle = 'rgba(0,0,0,.28)'; x.beginPath(); x.ellipse(30, 19.5, 31, 2.6, 0, 0, 7); x.fill();
      x.fillStyle = col; x.fill(new Path2D('M2 14Q2 9 9 8L17 2.5Q19 1.5 22 1.5H36Q39 1.5 41 3L47 8L56 9.5Q59 10.500 59 14V15.500H2Z')); x.fillStyle = '#16242c'; x.fill(new Path2D('M14 8L19 4Q20 3.300 22 3.300H28V8ZM30 3.300H35.500Q37.500 3.300 39 4.500L43 8H30Z'));
      [14, 47].forEach(function (c) { x.fillStyle = '#12181b'; x.beginPath(); x.arc(c, 15.5, 4.3, 0, 7); x.fill(); x.fillStyle = '#c9d0d3'; x.beginPath(); x.arc(c, 15.5, 2, 0, 7); x.fill(); });
      x.fillStyle = '#ffe9a8'; x.fillRect(56, 10.5, 3, 2); x.fillStyle = brake ? '#ff2a1a' : '#a5271c'; if (brake) { x.shadowColor = '#ff2a1a'; x.shadowBlur = 14; } x.fillRect(1.5, 9.6, 3, 3); x.restore();
    }
    function draw(time) {
      var f = fit(cv), x = f.x, w = f.w, h = f.h, W = WX[s.wx], q = sum(), cw = Math.max(46, Math.min(76, w * 0.11)), y = h * 0.6, x0 = cw + 14, x1 = w - cw - 12, m = (x1 - x0) / s.gap, p = run ? at(run.t) : { d: 0, v: q.v }, g = x.createLinearGradient(0, 0, 0, y);
      if (!w) return; x.save(); if (shake > 0) x.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
      g.addColorStop(0, W.sky[0]); g.addColorStop(1, W.sky[1]); x.fillStyle = g; x.fillRect(-9, -9, w + 18, h + 18);
      if (s.wx === 'sun') { x.fillStyle = '#ffe27a'; x.beginPath(); x.arc(w * 0.82, h * 0.17, 19, 0, 7); x.fill(); }
      x.fillStyle = W.far; x.beginPath(); x.moveTo(0, y); for (var a = 0; a <= w; a += 12) x.lineTo(a, y - h * 0.13 - Math.sin(a / 74) * h * 0.06 - Math.sin(a / 31) * h * 0.02); x.lineTo(w, y); x.fill();
      x.fillStyle = W.land; x.fillRect(-9, y - h * 0.09, w + 18, h); x.fillStyle = W.road; x.fillRect(-9, y - 4, w + 18, h * 0.17);
      x.strokeStyle = s.wx === 'snow' ? '#8fa0ac' : '#fff'; x.lineWidth = 2.5; x.setLineDash([20, 16]); x.beginPath(); x.moveTo(0, y + h * 0.085); x.lineTo(w, y + h * 0.085); x.stroke(); x.setLineDash([]);
      var hit = run && p.hit; car(x, x1 + (hit ? 5 : 0), y, cw, '#f6bd1b', true); car(x, x0 - cw + p.d * m, y, cw, o.tint(), p.brake || p.end, hit);
      if (hit) { x.fillStyle = '#ffd34d'; for (i = 0; i < 9; i++) { a = i * 0.7; x.beginPath(); x.arc(x1 + Math.cos(a) * 17, y + 7 + Math.sin(a) * 13, 2.4, 0, 7); x.fill(); } }
      if (s.wx === 'rain' || s.wx === 'snow') { x.strokeStyle = 'rgba(225,240,250,.6)'; x.fillStyle = '#fff'; x.lineWidth = 1.2; drops.forEach(function (d) { var sp = s.wx === 'rain' ? 1.5 : 0.16, yy = ((d[1] + time * sp * d[2]) % 1) * h * 0.79, xx = ((d[0] + (s.wx === 'rain' ? -yy / w * 0.2 : Math.sin(time + d[1] * 9) * 0.02) + 1) % 1) * w; x.beginPath(); if (s.wx === 'rain') { x.moveTo(xx, yy); x.lineTo(xx - 3, yy + 13); x.stroke(); } else { x.arc(xx, yy, 1.2 + d[2] * 1.8, 0, 7); x.fill(); } }); }
      if (s.wx === 'fog') { var sx = x0 + p.d * m, e = Math.max(60, W.see * m); g = x.createLinearGradient(sx, 0, sx + e * 1.25, 0); g.addColorStop(0, 'rgba(214,219,220,0)'); g.addColorStop(1, 'rgba(214,219,220,.97)'); x.fillStyle = g; x.fillRect(sx, 0, w, h * 0.78); }
      x.restore();
      // distance bar: what you can't see yet, thinking, braking, what is left
      var by = h * 0.86, bh = 13, tot = Math.max(s.gap, q.all), k = (w - 28) / tot, bx = 14; x.fillStyle = '#0a1720'; x.fillRect(0, h * 0.77, w, h);
      [[q.late, '#93a3aa'], [q.th, '#f6bd1b'], [q.br, '#ff6a4d'], [Math.max(0, q.left), '#2fbf85']].forEach(function (b) { if (b[0] <= 0) return; x.fillStyle = b[1]; x.fillRect(bx, by, Math.max(1, b[0] * k - 2), bh); bx += b[0] * k; });
      x.fillStyle = '#fff'; x.fillRect(14 + s.gap * k - 2, by - 8, 3, bh + 16); x.fillRect(14 + p.d * k - 1, by - 5, 2, bh + 10);
      x.font = '700 ' + (w < 420 ? 20 : 25) + 'px Overpass,Arial,sans-serif'; x.textBaseline = 'middle'; x.fillStyle = s.wx === 'snow' || s.wx === 'fog' ? '#10252c' : '#fff'; x.fillText(Math.round(p.v * 3.6) + ' km/h', 14, 24);
    }
    function say() { var q = sum(), done = run && at(run.t).end; o.say(!done ? 'ready' : q.left < 0 ? 'hit' : 'safe', { left: Math.abs(q.left) < 1 ? q.left.toFixed(1) : Math.round(q.left), hit: Math.max(1, Math.round(q.hit)), all: Math.round(q.all), late: Math.round(q.late), th: Math.round(q.th), br: Math.round(q.br) }); }
    function loop(n) {
      var dt = Math.min(0.05, (n - last) / 1000 || 0.016); last = n; var was = run && at(run.t).end; if (run && !was) { run.t += dt; var p = at(run.t); if (p.end) { if (p.hit && !o.reduce) shake = 9; say(); } } shake = Math.max(0, shake - dt * 22);
      draw(n / 1000); if (vis && !o.reduce && ((run && !at(run.t).end) || shake > 0 || s.wx === 'rain' || s.wx === 'snow')) requestAnimationFrame(loop); else busy = false;
    }
    function kick() { if (!busy) { busy = true; last = performance.now(); requestAnimationFrame(loop); } }
    seen(cv, function (v) { if (v !== null) vis = v; kick(); });
    return { set: function (k, v) { s[k] = v; run = null; shake = 0; say(); kick(); }, go: function () { run = { t: o.reduce ? 99 : 0 }; say(); kick(); }, refresh: function () { say(); kick(); }, sum: sum, state: s };
  }

  /* ---------- vowel map: F1 (mouth opening) against F2 (tongue position) ---------- */
  var VW = { i: [290, 2250, 'い', '#4aa8ff'], e: [460, 1950, 'え', '#36c98f'], a: [760, 1230, 'あ', '#ff6a4d'], o: [460, 820, 'お', '#f6bd1b'], u: [330, 1300, 'う', '#b27bff'] };
  function vowel(cv, o) {
    var p = [760, 1230], trail = [], ac = null, au = null, anim = 0, down = false;
    function X(f, w) { return w * (0.09 + 0.82 * (2450 - f) / 1850); } function Y(f, h) { return h * (0.13 + 0.74 * (f - 230) / 600); }
    function draw() {
      var f = fit(cv), x = f.x, w = f.w, h = f.h; if (!w) return; x.fillStyle = '#0b1826'; x.fillRect(0, 0, w, h);
      Object.keys(VW).forEach(function (k) { var v = VW[k], a = X(v[1], w), b = Y(v[0], h), r = Math.min(w, h * 1.5) * 0.24, g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, v[3] + 'cc'); g.addColorStop(1, v[3] + '00'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
      x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 1.5; x.beginPath(); ['i', 'e', 'a', 'o', 'u', 'i'].forEach(function (k, i) { x[i ? 'lineTo' : 'moveTo'](X(VW[k][1], w), Y(VW[k][0], h)); }); x.stroke();
      x.textAlign = 'center'; x.textBaseline = 'middle'; Object.keys(VW).forEach(function (k) { var v = VW[k]; x.font = '700 25px Overpass,"Zen Kaku Gothic New","Hiragino Sans",sans-serif'; x.fillStyle = '#fff'; x.fillText('/' + k + '/ ' + v[2], X(v[1], w), Y(v[0], h) + (k === 'a' ? 32 : -28)); });
      trail.forEach(function (t) { x.lineWidth = 5; x.lineCap = 'round'; x.strokeStyle = t.c; x.beginPath(); t.p.forEach(function (q, i) { x[i ? 'lineTo' : 'moveTo'](X(q[1], w), Y(q[0], h)); }); x.stroke(); });
      var a = X(p[1], w), b = Y(p[0], h); x.fillStyle = '#fff'; x.shadowColor = '#fff'; x.shadowBlur = 16; x.beginPath(); x.arc(a, b, 10, 0, 7); x.fill(); x.shadowBlur = 0;
      // the mouth: open with F1, wide with F2
      var mx = w - 62, my = h - 50, op = 5 + (p[0] - 250) / 550 * 25, wd = 18 + (p[1] - 700) / 1600 * 19; x.fillStyle = 'rgba(255,255,255,.1)'; rr(x, w - 114, h - 95, 104, 85, 14); x.fill(); x.fillStyle = '#e2566a'; x.beginPath(); x.ellipse(mx, my, wd + 7, op + 7, 0, 0, 7); x.fill(); x.save(); x.beginPath(); x.ellipse(mx, my, wd, op, 0, 0, 7); x.fillStyle = '#4a0f1c'; x.fill(); x.clip(); x.fillStyle = '#fff'; x.fillRect(mx - wd, my - op, wd * 2, 5); x.fillStyle = '#f08a96'; x.beginPath(); x.ellipse(mx, my + op, wd * 0.7, op * 0.55, 0, 0, 7); x.fill(); x.restore(); x.textAlign = 'left';
    }
    function voice() {
      if (!ac) { var A = root.AudioContext || root.webkitAudioContext; if (!A) return; ac = new A(); } if (ac.state === 'suspended') ac.resume(); if (au) return;
      var os = ac.createOscillator(), g = ac.createGain(); os.type = 'sawtooth'; os.frequency.value = 128; g.gain.value = 0; g.connect(ac.destination); au = { os: os, g: g, f: [[0, 7, 1], [0, 11, 0.55], [2700, 13, 0.2]].map(function (c) { var b = ac.createBiquadFilter(), v = ac.createGain(); b.type = 'bandpass'; b.Q.value = c[1]; b.frequency.value = c[0] || 500; v.gain.value = c[2]; os.connect(b); b.connect(v); v.connect(g); return b; }) }; os.start(); g.gain.setTargetAtTime(0.5, ac.currentTime, 0.02); tune(true);
    }
    function tune(now) { if (!au) return; [p[0], p[1]].forEach(function (f, i) { if (now) au.f[i].frequency.value = f; else au.f[i].frequency.setTargetAtTime(f, ac.currentTime, 0.012); }); }
    function hush() { if (!au) return; var u = au; au = null; u.g.gain.setTargetAtTime(0, ac.currentTime, 0.04); u.os.stop(ac.currentTime + 0.3); }
    function to(q) { p = q; tune(); draw(); }
    function glide(pts, ms, col, end) { cancelAnimationFrame(anim); var t0 = performance.now(), tr = { c: col, p: [] }; trail.push(tr); if (trail.length > 2) trail.shift(); p = pts[0].slice(); voice(); (function f(n) { var u = Math.max(0, Math.min(1, (n - t0) / ms)), e = u * u * (3 - 2 * u); to([pts[0][0] + (pts[1][0] - pts[0][0]) * e, pts[0][1] + (pts[1][1] - pts[0][1]) * e + Math.sin(u * 3.14) * 60]); tr.p.push(p.slice()); if (u < 1) anim = requestAnimationFrame(f); else { setTimeout(hush, 60); if (end) end(); } })(t0); }
    function near() { var best = 'a', d = 9; Object.keys(VW).forEach(function (k) { var e = Math.hypot((VW[k][0] - p[0]) / 550, (VW[k][1] - p[1]) / 1600); if (e < d) { d = e; best = k; } }); return best; }
    function pt(e) { var r = cv.getBoundingClientRect(); to([Math.max(240, Math.min(820, 230 + ((e.clientY - r.top) / r.height - 0.13) / 0.74 * 600)), Math.max(700, Math.min(2400, 2450 - ((e.clientX - r.left) / r.width - 0.09) / 0.82 * 1850))]); o.say('at', { v: '/' + near() + '/ ' + VW[near()][2], f1: Math.round(p[0]), f2: Math.round(p[1]) }); }
    cv.addEventListener('pointerdown', function (e) { cancelAnimationFrame(anim); down = true; trail = []; try { cv.setPointerCapture(e.pointerId); } catch (x) {} pt(e); voice(); }); cv.addEventListener('pointermove', function (e) { if (down) pt(e); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { cv.addEventListener(n, function () { if (down) { down = false; hush(); } }); }); document.addEventListener('visibilitychange', function () { if (document.hidden) hush(); });
    seen(cv, function (v) { if (v === false) hush(); draw(); });
    return { play: function (fast) { var a = VW.a, i = VW.i, r = fast ? 0.6 : 1; o.say(fast ? 'fast' : 'slow', {}); glide([[a[0], a[1]], [a[0] + (i[0] - a[0]) * r, a[1] + (i[1] - a[1]) * r]], fast ? 260 : 950, fast ? '#f6bd1b' : '#fff'); }, one: function (k) { trail = []; o.say('at', { v: '/' + k + '/ ' + VW[k][2], f1: VW[k][0], f2: VW[k][1] }); glide([p.slice(), VW[k].slice(0, 2)], 420, 'rgba(255,255,255,.5)'); }, draw: draw, pos: function () { return p; } };
  }
  root.Research = { drive: drive, vowel: vowel };
})(window);
