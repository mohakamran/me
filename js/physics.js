/* Small physics engine for the site.
   Physics.skills  - logo discs that fall, collide and can be thrown (Earth / Moon), or orbit under inverse-square gravity.
   Physics.cradle  - a Newton's cradle: equal-mass pendulums with elastic collisions. */
(function () {
  'use strict';
  function skills(cv, o) {
    var x = cv.getContext('2d'), W = 0, H = 0, R = 34, mode = 'earth', GM = 5.4e6, PLANET = 46, squash = 0.4, t = 0, enter = 0, hover = null, picked = null, drag = null, on = false, raf = 0, last = 0;
    var B = o.items.map(function (s, i) { return { s: s, i: i, x: 0, y: 0, vx: 0, vy: 0, a: 0, w: 0, px: 0, py: 0, pvx: 0, pvy: 0, path: s.path ? new Path2D(s.path) : null }; });
    var stars = Array.from({ length: 150 }, function () { return [Math.random(), Math.random(), Math.random() * 1.3 + 0.4]; });
    var logo = [new Path2D('M12 15v34M32 15v34M53 15v34'), new Path2D('M13 34C22 31 28 25 32 15c3 13 7 18 10.500 18S50 28 53 15'), new Path2D('M19 32.500 31 49')];
    function size() {
      var w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!w || (w === W && h === H)) return;
      var first = !W; W = w; H = h; cv.width = w * d; cv.height = h * d; x.setTransform(d, 0, 0, d, 0, 0);
      R = w < 700 ? 23 : Math.min(48, w / 29); PLANET = w < 700 ? 34 : 48; squash = Math.min(0.95, (H * 0.44) / (W * 0.45));
      if (first) drop(); else if (mode === 'orbit') slots(); else B.forEach(function (b) { b.x = Math.max(R, Math.min(W - R, b.x)); b.y = Math.min(H - R, b.y); });
    }
    function drop() { B.forEach(function (b, i) { var n = Math.floor(W / (R * 2.6)); b.x = R * 1.4 + (i % n) * R * 2.6 + Math.random() * 8; b.y = -R - Math.floor(i / n) * R * 2.8 - Math.random() * 60; b.vx = (Math.random() - 0.5) * 160; b.vy = 0; b.w = (Math.random() - 0.5) * 3; }); }
    function slots() {
      var a = PLANET + R * 1.7, z = W * 0.45; enter = 1.3;
      B.forEach(function (b, i) { var r = a + (z - a) * Math.sqrt((i + 0.5) / B.length), th = i * 2.39996; b.r = r; b.th = th; b.fx = b.x; b.fy = b.y; });
    }
    var big = function () { return GM * (W / 1400); };
    function orbit(dt) {
      var g = big();
      if (enter > 0) {
        enter -= dt; var u = Math.min(1, 1 - Math.max(0, enter) / 1.3), e = u * u * (3 - 2 * u);
        B.forEach(function (b) { var v = Math.sqrt(g / b.r); b.th += v / b.r * dt; b.px = Math.cos(b.th) * b.r; b.py = Math.sin(b.th) * b.r; b.pvx = -Math.sin(b.th) * v; b.pvy = Math.cos(b.th) * v; b.x = b.fx + (W / 2 + b.px - b.fx) * e; b.y = b.fy + (H / 2 + b.py * squash - b.fy) * e; b.a *= 0.9; });
        return;
      }
      for (var k = 0; k < 4; k++) B.forEach(function (b) {
        if (drag && drag.b === b) return; var h = dt / 4, r = Math.hypot(b.px, b.py) || 1, f = -g / (r * r * r);
        b.pvx += b.px * f * h; b.pvy += b.py * f * h; b.px += b.pvx * h; b.py += b.pvy * h; r = Math.hypot(b.px, b.py);
        var m = PLANET + R * 0.6; if (r < m) { var nx = b.px / r, ny = b.py / r, vn = b.pvx * nx + b.pvy * ny; b.px = nx * m; b.py = ny * m; if (vn < 0) { b.pvx -= 2 * vn * nx; b.pvy -= 2 * vn * ny; } }
      });
      B.forEach(function (b) { b.x = W / 2 + b.px; b.y = H / 2 + b.py * squash; b.a *= 0.95; });
    }
    function fall(dt) {
      var g = mode === 'moon' ? 162 : 981, n = 6, h = dt / n, D = R * 2;               // 100 px = 1 m
      for (var k = 0; k < n; k++) {
        B.forEach(function (b) {
          if (drag && drag.b === b) { b.vx = (drag.x - b.x) * 14; b.vy = (drag.y - b.y) * 14; } else b.vy += g * h;
          b.x += b.vx * h; b.y += b.vy * h; b.a += b.w * h;
          var e = 0.5;
          if (b.y > H - R) { b.y = H - R; if (b.vy > 0) b.vy = b.vy > 60 ? -b.vy * e : 0; var s = (b.vx - b.w * R) / 3; b.vx -= s * 0.25; b.w += s * 0.5 / R; b.vx *= 0.999; }
          if (b.x < R) { b.x = R; if (b.vx < 0) b.vx *= -e; } if (b.x > W - R) { b.x = W - R; if (b.vx > 0) b.vx *= -e; }
        });
        for (var i = 0; i < B.length; i++) for (var j = i + 1; j < B.length; j++) {
          var p = B[i], q = B[j], dx = q.x - p.x, dy = q.y - p.y, d2 = dx * dx + dy * dy; if (d2 >= D * D || !d2) continue;
          var d = Math.sqrt(d2), nx = dx / d, ny = dy / d, c = (D - d) * 0.42; p.x -= nx * c; p.y -= ny * c; q.x += nx * c; q.y += ny * c;
          var rv = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny; if (rv < 0) { var im = -(1 + (rv < -70 ? 0.5 : 0)) * rv / 2; p.vx -= im * nx; p.vy -= im * ny; q.vx += im * nx; q.vy += im * ny; }
          var tv = (q.vx - p.vx) * -ny + (q.vy - p.vy) * nx - (p.w + q.w) * R, ft = tv * 0.04; p.vx -= ft * ny; p.vy += ft * nx; q.vx += ft * ny; q.vy -= ft * nx; p.w += ft / R; q.w += ft / R;
        }
      }
      B.forEach(function (b) { b.w *= 0.992; });
    }
    function disc(b) {
      var s = mode === 'orbit' && enter <= 0.6 ? (0.8 + 0.28 * (b.py / (W * 0.45) + 0.5)) * (W < 700 ? 0.78 : 1) : 1, r = R * s; b.s = s; x.save(); x.translate(b.x, b.y); x.rotate(b.a);
      x.beginPath(); x.arc(0, 0, r - 1, 0, 7); x.fillStyle = b.path ? '#fff' : b.s2 || (b.s2 = ['#d2341a', '#08694b', '#0b4f9e', '#f6bd1b'][b.i % 4]); x.fill();
      if (b.path) { var k = r * 1.08 / 24; x.scale(k, k); x.translate(-12, -12); x.fillStyle = '#' + b.s_hex(); x.fill(b.path); }
      else { x.fillStyle = b.s2 === '#f6bd1b' ? '#10252c' : '#fff'; x.font = '700 ' + Math.round(r * (o.items[b.i].short.length > 4 ? 0.46 : 0.56)) + 'px Overpass,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(o.items[b.i].short, 0, r * 0.05); }
      x.restore();
      if (b === hover || b.s0 === picked) { x.beginPath(); x.arc(b.x, b.y, r + 3, 0, 7); x.lineWidth = 3; x.strokeStyle = b.s0 === picked ? '#f6bd1b' : '#fff'; x.stroke(); }
    }
    B.forEach(function (b) { b.s0 = b.s.name; var hex = b.s.hex; b.s_hex = function () { return hex; }; });
    function draw() {
      x.clearRect(0, 0, W, H); x.fillStyle = '#fff';
      stars.forEach(function (s, i) { x.globalAlpha = 0.25 + 0.3 * Math.abs(Math.sin(t * 0.5 + i)); x.fillRect(s[0] * W, s[1] * H, s[2], s[2]); }); x.globalAlpha = 1;
      if (mode === 'orbit') {
        x.strokeStyle = 'rgba(255,255,255,.13)'; x.lineWidth = 1; [0.3, 0.55, 0.78, 1].forEach(function (k) { x.beginPath(); x.ellipse(W / 2, H / 2, W * 0.45 * k, W * 0.45 * k * squash, 0, 0, 7); x.stroke(); });
        var S = B.slice().sort(function (a, b) { return a.py - b.py; }), back = S.filter(function (b) { return b.py < 0; }), front = S.filter(function (b) { return b.py >= 0; });
        back.forEach(disc);
        var g = x.createRadialGradient(W / 2 - PLANET * 0.4, H / 2 - PLANET * 0.4, 4, W / 2, H / 2, PLANET); g.addColorStop(0, '#f0633f'); g.addColorStop(1, '#a5220d');
        x.beginPath(); x.arc(W / 2, H / 2, PLANET, 0, 7); x.fillStyle = g; x.fill(); x.save(); x.translate(W / 2, H / 2); var k = PLANET * 1.15 / 64; x.scale(k, k); x.translate(-32.5, -32); x.strokeStyle = '#fff'; x.lineWidth = 6; x.lineCap = 'round'; logo.forEach(function (p) { x.stroke(p); }); x.restore();
        front.forEach(disc);
      } else B.forEach(disc);
      var b = hover; if (b) { x.font = '600 15px Overpass,"Zen Kaku Gothic New",sans-serif'; var w = x.measureText(b.s0).width + 22, lx = Math.max(4, Math.min(W - w - 4, b.x - w / 2)), ly = Math.max(4, b.y - R - 40); x.fillStyle = '#fff'; x.beginPath(); x.roundRect(lx, ly, w, 29, 6); x.fill(); x.fillStyle = '#10252c'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(b.s0, lx + 11, ly + 16); }
    }
    function step(dt) { t += dt; mode === 'orbit' ? orbit(dt) : fall(dt); }
    function loop(now) { if (!on) return; raf = requestAnimationFrame(loop); size(); var el = Math.min(0.2, (now - last) / 1000 || 0.016); last = now; for (var n = Math.ceil(el / 0.02), i = 0; i < n; i++) step(el / n); draw(); }   // slow frames take several steps, so time stays real
    function still() { size(); if (!W) return; for (var i = 0; i < 420; i++) step(0.016); draw(); }
    new IntersectionObserver(function (e) { var v = e[0].isIntersecting; if (o.reduce) { if (v && !on) { on = true; still(); } return; } if (v && !on) { on = true; last = performance.now(); raf = requestAnimationFrame(loop); } else if (!v) { on = false; cancelAnimationFrame(raf); } }, { rootMargin: '-60px' }).observe(cv);

    /* pointer: grab, throw, or tap to select. Touches that miss a disc still scroll the page. */
    function at(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; }
    function hit(p) { for (var i = B.length - 1, h = null, m = 1e9; i >= 0; i--) { var d = Math.hypot(B[i].x - p.x, B[i].y - p.y); if (d < R + 5 && d < m) { m = d; h = B[i]; } } return h; }
    cv.addEventListener('touchstart', function (e) { if (!o.reduce && hit(at(e.touches[0]))) e.preventDefault(); }, { passive: false });
    cv.addEventListener('pointerdown', function (e) { var p = at(e), b = hit(p); if (!b) return; drag = { b: b, x: p.x, y: p.y, sx: p.x, sy: p.y, far: 0, vx: 0, vy: 0, t: performance.now() }; try { cv.setPointerCapture(e.pointerId); } catch (z) {} });
    cv.addEventListener('pointermove', function (e) {
      var p = at(e); if (!drag) { hover = e.pointerType === 'mouse' ? hit(p) : null; cv.style.cursor = hover ? 'grab' : ''; if (o.reduce) draw(); return; }
      var n = performance.now(), d = Math.max(8, n - drag.t) / 1000; drag.vx = drag.vx * 0.5 + (p.x - drag.x) / d * 0.5; drag.vy = drag.vy * 0.5 + (p.y - drag.y) / d * 0.5; drag.x = p.x; drag.y = p.y; drag.t = n; drag.far = Math.max(drag.far, Math.hypot(p.x - drag.sx, p.y - drag.sy));
      if (drag.far > 5) hover = null; if (mode === 'orbit' && enter <= 0 && !o.reduce) { drag.b.px = p.x - W / 2; drag.b.py = (p.y - H / 2) / squash; }
    });
    function up(e) {
      if (!drag) return; var b = drag.b, m = 1700, c = function (v) { return Math.max(-m, Math.min(m, v)); };
      if (drag.far < 6) { if (e.type === 'pointerup') { picked = b.s0; o.onPick(b.s0); } }
      else if (mode === 'orbit') { b.pvx = drag.vx; b.pvy = drag.vy / squash; var r = Math.hypot(b.px, b.py) || 1, lim = 0.92 * Math.sqrt(2 * big() / r), v = Math.hypot(b.pvx, b.pvy); if (v > lim) { b.pvx *= lim / v; b.pvy *= lim / v; } }
      else { b.vx = c(drag.vx); b.vy = c(drag.vy); }
      drag = null; hover = null; if (o.reduce) draw();
    }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('pointerleave', function () { if (!drag) hover = null; });
    return {
      mode: function (m) { if (m === mode) return; if (mode === 'orbit') B.forEach(function (b) { b.vx = b.pvx * 0.6; b.vy = b.pvy * squash * 0.6; }); mode = m; if (m === 'orbit') slots(); if (o.reduce) still(); },
      shake: function () { if (o.reduce) return; B.forEach(function (b) { if (mode === 'orbit') { b.pvx *= 0.75 + Math.random() * 0.5; b.pvy *= 0.75 + Math.random() * 0.5; } else { b.vx += (Math.random() - 0.5) * 1300; b.vy -= 350 + Math.random() * (mode === 'moon' ? 250 : 750); } }); },
      pick: function (n) { picked = n; if (o.reduce) draw(); }, state: function () { return { mode: mode, W: W, H: H, on: on, b: B.map(function (b) { return [b.s0, Math.round(b.x), Math.round(b.y), Math.round(Math.hypot(b.vx, b.vy))]; }) }; }
    };
  }

  function cradle(el, reduce) {
    var P = Array.from(el.querySelectorAll('.pend')), n = P.length, th = P.map(function () { return 0; }), w = th.slice(), on = false, last = 0, d = -1; th[0] = -0.72;
    function put() { P.forEach(function (p, i) { p.style.transform = 'rotate(' + (-th[i]).toFixed(4) + 'rad)'; }); }
    function step(h) {
      for (var i = 0; i < n; i++) { if (i === d) { w[i] = 0; continue; } w[i] += -17 * Math.sin(th[i]) * h; th[i] += w[i] * h; }
      for (var k = 0; k < n; k++) for (i = 0; i < n - 1; i++) if (th[i] >= th[i + 1] - 1e-4) {
        if (w[i] > w[i + 1] && i !== d && i + 1 !== d) { var q = w[i]; w[i] = w[i + 1]; w[i + 1] = q; }   // equal masses, elastic: velocities swap
        if (th[i] > th[i + 1]) { if (i === d) th[i + 1] = th[i]; else if (i + 1 === d) th[i] = th[i + 1]; else { var m = (th[i] + th[i + 1]) / 2; th[i] = th[i + 1] = m; } }
      }
    }
    function energy() { return th.reduce(function (s, a, i) { return s + w[i] * w[i] / 2 + 17 * (1 - Math.cos(a)); }, 0); }
    function loop(now) { if (!on) return; requestAnimationFrame(loop); var dt = Math.min(0.2, (now - last) / 1000), i; last = now; for (i = Math.max(8, Math.ceil(dt / 0.003)), dt /= i; i > 0; i--) step(dt); if (d < 0) { var e = energy(); if (e < 3.2 && e > 0.001) for (i = 0; i < n; i++) w[i] *= 1.002; } put(); }
    put(); if (reduce) return;
    new IntersectionObserver(function (e) { var v = e[0].isIntersecting; if (v && !on) { on = true; last = performance.now(); requestAnimationFrame(loop); } else if (!v) on = false; }).observe(el);
    el.addEventListener('pointerdown', function (e) { var p = e.target.closest('.pend'); if (!p) return; d = P.indexOf(p); el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', function (e) { if (d < 0) return; var r = el.getBoundingClientRect(), b = P[d], ox = r.left + b.offsetLeft + b.offsetWidth / 2; th[d] = Math.max(-1.1, Math.min(1.1, Math.atan2(e.clientX - ox, Math.max(60, e.clientY - r.top)))); });
    ['pointerup', 'pointercancel'].forEach(function (x) { el.addEventListener(x, function () { d = -1; }); });
  }
  /* Orbit lab: Newtonian gravity from an Earth and a moving Moon (sizes and times are not to scale). */
  function orbit(cv, o) {
    var x = cv.getContext('2d'), W = 0, H = 0, RE, RM, R0, D, GM, GMm, VC, om, t = 0, ships = [], drag = null, on = false, last = 0, boom = [];
    var stars = Array.from({ length: 170 }, function () { return [Math.random(), Math.random(), Math.random() * 1.4 + 0.4]; });
    function size() {
      var w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!w || (w === W && h === H)) return false;
      W = w; H = h; cv.width = w * d; cv.height = h * d; x.setTransform(d, 0, 0, d, 0, 0);
      var m = Math.min(w, h); RE = m * 0.095; R0 = RE * 1.85; D = m * 0.43; RM = RE * 0.3; VC = 2 * Math.PI * R0 / 4.2; GM = VC * VC * R0; GMm = GM * 0.03; om = Math.sqrt(GM / (D * D * D)); ships = []; boom = []; return true;
    }
    function moon(at) { return [Math.cos(om * at - 0.5) * D, Math.sin(om * at - 0.5) * D]; }
    function advance(s, h, at) {   // one leapfrog step; returns 1 = hit Earth, 2 = reached the Moon, 3 = escaped
      function acc() { var r2 = s.x * s.x + s.y * s.y, r = Math.sqrt(r2), m = moon(at), dx = s.x - m[0], dy = s.y - m[1], q2 = dx * dx + dy * dy, q = Math.sqrt(q2), a = -GM / (r2 * r), b = -GMm / Math.max(q2 * q, 1); s.r = r; s.q = q; return [s.x * a + dx * b, s.y * a + dy * b]; }
      var a = acc(); s.vx += a[0] * h / 2; s.vy += a[1] * h / 2; s.x += s.vx * h; s.y += s.vy * h; a = acc(); s.vx += a[0] * h / 2; s.vy += a[1] * h / 2;
      return s.r < RE + 2 ? 1 : s.q < RM + 3 ? 2 : s.r > Math.max(W, H) * 0.9 ? 3 : 0;
    }
    function path(vx, vy, T) { var s = { x: 0, y: -R0, vx: vx, vy: vy }, out = [], h = 1 / 120, hit = 0; for (var i = 0; i < T * 120 && !hit; i++) { hit = advance(s, h, t + i * h); if (i % 6 === 0) out.push([s.x, s.y]); } out.hit = hit; return out; }
    function launch(vx, vy) { ships.push({ x: 0, y: -R0, vx: vx, vy: vy, tr: [], turn: 0, laps: 0, a: -Math.PI / 2 }); if (ships.length > 5) ships.shift(); o.say('fly'); if (o.reduce) { ships = ships.slice(-1); ships[0].tr = path(vx, vy, 9); draw(); } }
    function toMoon() {   // try a fan of launches and take the first one that meets the Moon
      for (var k = 0; k < 14; k++) for (var j = -14; j <= 14; j++) { var v = VC * (1.27 + k * 0.012), a = j * 0.045, p = path(Math.cos(a) * v, Math.sin(a) * v, 9); if (p.hit === 2) { launch(Math.cos(a) * v, Math.sin(a) * v); return true; } }
      return false;
    }
    var wait = false;
    function step(h) {
      t += h; if (wait && toMoon()) wait = false;
      ships = ships.filter(function (s) {
        var hit = advance(s, h, t), a = Math.atan2(s.y, s.x), d = a - s.a; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; s.a = a; s.turn += d;
        var n = Math.floor(Math.abs(s.turn) / (2 * Math.PI)); if (n > s.laps) { s.laps = n; if (n === 1) o.say('orbit'); }
        if (hit) { if (hit < 3) boom.push([s.x, s.y, 0, hit]); o.say(hit === 1 ? 'crash' : hit === 2 ? 'moon' : 'escape'); return false; } return true;
      });
      boom = boom.filter(function (b) { b[2] += h; return b[2] < 0.9; });
    }
    function rocket(px, py, a, k, fire) {
      x.save(); x.translate(px, py); x.rotate(a); x.scale(k, k);
      if (fire) { x.fillStyle = '#f6bd1b'; x.beginPath(); x.moveTo(-9, -3.4); x.lineTo(-17 - Math.random() * 6, 0); x.lineTo(-9, 3.4); x.fill(); }
      x.fillStyle = '#ff5a36'; x.beginPath(); x.moveTo(-3, -3); x.lineTo(-12, -9); x.lineTo(-9, 0); x.lineTo(-12, 9); x.lineTo(-3, 3); x.fill();
      x.fillStyle = '#fff'; x.beginPath(); x.moveTo(-9, -4); x.quadraticCurveTo(6, -6, 14, 0); x.quadraticCurveTo(6, 6, -9, 4); x.fill(); x.fillStyle = '#0b4f9e'; x.beginPath(); x.arc(3, 0, 2, 0, 7); x.fill(); x.restore();
    }
    function draw() {
      x.clearRect(0, 0, W, H); x.fillStyle = '#fff'; stars.forEach(function (s, i) { x.globalAlpha = 0.2 + 0.35 * Math.abs(Math.sin(t * 0.5 + i)); x.fillRect(s[0] * W, s[1] * H, s[2], s[2]); }); x.globalAlpha = 1;
      x.save(); x.translate(W / 2, H / 2);
      x.strokeStyle = 'rgba(255,255,255,.14)'; x.lineWidth = 1; x.beginPath(); x.arc(0, 0, D, 0, 7); x.stroke(); x.setLineDash([2, 7]); x.beginPath(); x.arc(0, 0, R0, 0, 7); x.stroke(); x.setLineDash([]);
      ships.forEach(function (s) { var n = s.tr.length; x.lineWidth = 2; for (var i = 1; i < n; i++) { x.strokeStyle = 'rgba(255,143,117,' + (o.reduce ? 0.8 : i / n * 0.85) + ')'; x.beginPath(); x.moveTo(s.tr[i - 1][0], s.tr[i - 1][1]); x.lineTo(s.tr[i][0], s.tr[i][1]); x.stroke(); } });
      var g = x.createRadialGradient(-RE * 0.4, -RE * 0.4, RE * 0.1, 0, 0, RE); g.addColorStop(0, '#7fd0ee'); g.addColorStop(0.55, '#1f7fb5'); g.addColorStop(1, '#0a3355'); x.shadowColor = '#4fb4dc'; x.shadowBlur = 26; x.fillStyle = g; x.beginPath(); x.arc(0, 0, RE, 0, 7); x.fill(); x.shadowBlur = 0;
      x.save(); x.beginPath(); x.arc(0, 0, RE, 0, 7); x.clip(); x.fillStyle = 'rgba(96,170,104,.85)'; for (var c = 0; c < 6; c++) { var u = ((c / 6 + t * 0.03) % 1) * 2.8 - 1.4; x.beginPath(); x.ellipse(u * RE, (((c * 37) % 10) / 10 - 0.45) * RE * 1.3, RE * (0.2 + (c % 3) * 0.08), RE * 0.17, c, 0, 7); x.fill(); } g = x.createLinearGradient(-RE, -RE, RE, RE); g.addColorStop(0.45, 'rgba(4,18,30,0)'); g.addColorStop(1, 'rgba(4,18,30,.75)'); x.fillStyle = g; x.fillRect(-RE, -RE, RE * 2, RE * 2); x.restore();
      var m = moon(t); g = x.createRadialGradient(m[0] - RM * 0.4, m[1] - RM * 0.4, 1, m[0], m[1], RM); g.addColorStop(0, '#f7f5ee'); g.addColorStop(1, '#8b9095'); x.fillStyle = g; x.beginPath(); x.arc(m[0], m[1], RM, 0, 7); x.fill();
      boom.forEach(function (b) { x.globalAlpha = 1 - b[2] / 0.9; x.strokeStyle = b[3] === 2 ? '#f6bd1b' : '#ff7a5c'; x.lineWidth = 3; x.beginPath(); x.arc(b[0], b[1], 6 + b[2] * 42, 0, 7); x.stroke(); x.globalAlpha = 1; });
      if (!o.reduce) ships.forEach(function (s) { rocket(s.x, s.y, Math.atan2(s.vy, s.vx), 1, true); });
      if (drag) {
        var v = pull(), p = path(v[0], v[1], 7); x.fillStyle = '#fff'; p.forEach(function (q, i) { if (i % 2) return; x.globalAlpha = 0.9 * (1 - i / 145); x.beginPath(); x.arc(q[0], q[1], 1.7, 0, 7); x.fill(); }); x.globalAlpha = 1;
        x.strokeStyle = '#f6bd1b'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(0, -R0); x.lineTo(drag.x, drag.y); x.stroke(); rocket(0, -R0, Math.atan2(v[1], v[0]), 1.25, false);
        x.restore(); x.font = '600 16px Overpass,"Zen Kaku Gothic New",sans-serif'; x.textAlign = 'center'; x.fillStyle = '#fff'; x.fillText(o.speed((Math.hypot(v[0], v[1]) / VC).toFixed(2)), W / 2, H - 20); return;
      }
      rocket(0, -R0, 0, 1.25, false); x.globalAlpha = 0.35 + 0.35 * Math.sin(t * 3); x.strokeStyle = '#fff'; x.lineWidth = 2; x.beginPath(); x.arc(0, -R0, 22, 0, 7); x.stroke(); x.globalAlpha = 1; x.restore();
    }
    function pull() { var dx = -drag.x, dy = -R0 - drag.y, L = Math.hypot(dx, dy) || 1, v = Math.min(L / 95, 1.7) * VC; return [dx / L * v, dy / L * v]; }
    function loop(now) {
      if (!on) return; requestAnimationFrame(loop); size(); var el = Math.min(0.1, (now - last) / 1000 || 0.016); last = now; for (var n = Math.ceil(el * 240), i = 0; i < n; i++) step(el / n);
      ships.forEach(function (s) { s.tr.push([s.x, s.y]); if (s.tr.length > 260) s.tr.shift(); }); draw();
    }
    var shown = false;
    new IntersectionObserver(function (e) { var v = e[0].isIntersecting; if (v && !on) { size(); on = true; if (!shown) { shown = true; launch(VC, 0); } if (o.reduce) { on = false; draw(); return; } last = performance.now(); requestAnimationFrame(loop); } else if (!v) on = false; }, { rootMargin: '-60px' }).observe(cv);
    if (o.reduce) addEventListener('resize', function () { if (size() && shown) launch(VC, 0); });
    function at(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left - W / 2, y: e.clientY - r.top - H / 2 }; }
    function near(p) { return Math.hypot(p.x, p.y + R0) < 34; }
    cv.addEventListener('touchstart', function (e) { if (near(at(e.touches[0]))) e.preventDefault(); }, { passive: false });
    cv.addEventListener('pointerdown', function (e) { var p = at(e); if (!near(p)) return; drag = p; try { cv.setPointerCapture(e.pointerId); } catch (z) {} if (o.reduce) draw(); });
    cv.addEventListener('pointermove', function (e) { if (drag) { drag = at(e); if (o.reduce) draw(); } else cv.style.cursor = near(at(e)) ? 'grab' : ''; });
    cv.addEventListener('pointerup', function () { if (!drag) return; var v = pull(), far = Math.hypot(drag.x, drag.y + R0); drag = null; if (far > 12) launch(v[0], v[1]); else if (o.reduce) draw(); }); cv.addEventListener('pointercancel', function () { drag = null; });
    return { circle: function () { launch(VC, 0); }, moon: function () { if (!toMoon()) { wait = !o.reduce; if (wait) o.say('wait'); } }, clear: function () { ships = []; wait = false; o.say('hint'); if (o.reduce) draw(); }, state: function () { return { n: ships.length, t: t, wait: wait, r: ships.map(function (s) { return [+(s.r / R0).toFixed(3), s.laps]; }) }; } };
  }
  window.Physics = { skills: skills, cradle: cradle, orbit: orbit };
})();
