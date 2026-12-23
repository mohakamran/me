/* Weather over the whole page: rain (with drops on the glass), thunderstorm, snow and sakura. The cursor makes wind, a click makes a burst.
   Drops and flakes change colour over light sections so they stay visible, and thin out there so text stays easy to read. */
(function (root) {
  'use strict';
  var R = Math.random;
  function init(cv, o) {
    var x = cv.getContext('2d'), kind = '', W = 0, H = 0, P = [], G = [], S = [], wind = 0, gust = 0, T = 0, mx = -999, my = -999, small = innerWidth < 760, petals = [], flake, flake2, storm = false, bands = [], bolt = null, flash = 0, next = 0, lastHit = -9;
    function sprite(n, f) { var c = document.createElement('canvas'); c.width = c.height = n; f(c.getContext('2d'), n); return c; }
    ['#ffd3e0', '#ffb3cb', '#ff94b8'].forEach(function (c) { petals.push(sprite(48, function (g) { g.translate(24, 24); var l = g.createLinearGradient(0, -20, 0, 20); l.addColorStop(0, '#fff0f5'); l.addColorStop(1, c); g.fillStyle = l; g.beginPath(); g.moveTo(0, 21); g.bezierCurveTo(-20, 9, -17, -15, -5, -20); g.lineTo(0, -14); g.lineTo(5, -20); g.bezierCurveTo(17, -15, 20, 9, 0, 21); g.fill(); g.strokeStyle = 'rgba(230,90,140,.35)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, 17); g.lineTo(0, -8); g.stroke(); })); });
    flake = sprite(32, function (g) { var l = g.createRadialGradient(16, 16, 0, 16, 16, 16); l.addColorStop(0, '#fff'); l.addColorStop(0.45, 'rgba(255,255,255,.85)'); l.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = l; g.fillRect(0, 0, 32, 32); });
    flake2 = sprite(32, function (g) { var l = g.createRadialGradient(16, 16, 0, 16, 16, 16); l.addColorStop(0, '#a9c3d6'); l.addColorStop(0.5, 'rgba(150,180,203,.8)'); l.addColorStop(1, 'rgba(140,172,198,0)'); g.fillStyle = l; g.fillRect(0, 0, 32, 32); });
    function at(y) { for (var i = bands.length - 1; i >= 0; i--) if (y >= bands[i].t && y < bands[i].b) return bands[i].k; return 0; }   // 0 = open sky, 1 = light section, 2 = dark section
    function strike(px, py) {   // one soft flash per bolt and never closer than 1.4 s, well under the three-a-second safety limit
      if (T - lastHit < 1.4) return; lastHit = T; next = T + 6 + R() * 8; flash = 1; var L = [];
      (function grow(ax, ay, bx, by, w, deep) { var pts = [[ax, ay]], n = Math.max(5, Math.abs(by - ay) / 26 | 0), i; for (i = 1; i <= n; i++) { var u = i / n, j = i === n ? 0 : (R() - 0.5) * 46; pts.push([ax + (bx - ax) * u + j, ay + (by - ay) * u]); if (deep && i > 1 && i < n - 1 && R() < 0.22) grow(pts[i][0], pts[i][1], pts[i][0] + (R() - 0.5) * 260, pts[i][1] + 60 + R() * 130, w * 0.45, 0); } L.push({ p: pts, w: w }); })(px + (R() - 0.5) * 260, -10, px, py, 3.4, 1);
      bolt = { L: L, t: 0 }; if (S.length < 60) S.push({ x: px, y: py, t: 0, k: 3 });
    }
    function thunder(dt) {
      if (T > next) strike(W * (0.12 + R() * 0.76), H * (0.45 + R() * 0.3)); if (!bolt) return; bolt.t += dt; flash = Math.max(0, 1 - bolt.t / 0.75); if (!flash) { bolt = null; return; }
      x.fillStyle = 'rgba(214,226,255,' + 0.26 * flash * flash + ')'; x.fillRect(0, 0, W, H); x.lineCap = x.lineJoin = 'round';
      [[9, 0.22], [1, 1]].forEach(function (g) { bolt.L.forEach(function (l) { var i, dk = null; for (i = 1; i < l.p.length; i++) { var k = at(l.p[i][1]) === 1; if (k !== dk) { if (dk !== null) x.stroke(); dk = k; x.strokeStyle = (k ? 'rgba(92,84,214,' : g[0] > 1 ? 'rgba(170,180,255,' : 'rgba(255,255,255,') + g[1] * flash + ')'; x.lineWidth = l.w * g[0]; x.beginPath(); x.moveTo(l.p[i - 1][0], l.p[i - 1][1]); } x.lineTo(l.p[i][0], l.p[i][1]); } x.stroke(); }); });
    }
    function one(top, px, py) {
      var z = 0.35 + R() * 0.65, p = { x: px === undefined ? R() * W : px, y: py === undefined ? (top ? -30 : R() * H) : py, z: z, vx: 0, vy: 0, a: R() * 7, s: R() * 7, w: 0.6 + R() * 1.4, c: petals[R() * 3 | 0] };
      if (px !== undefined) { var a = R() * 6.28, v = 60 + R() * 190; p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v - 90; p.once = true; } return p;
    }
    function fill() { P = []; G = []; S = []; var n = { rain: 230, snow: 170, sakura: 64 }[kind] || 0; if (storm) n = 330; if (small) n *= 0.5; for (var i = 0; i < n; i++) P.push(one()); if (kind === 'rain') for (i = 0; i < (small ? 12 : 30); i++) G.push({ x: R() * W, y: R() * H, r: 2 + R() * 5.5, v: 0, t: R() * 9 }); }
    function size() { var d = Math.min(1.5, root.devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (w === W && Math.abs(h - H) < 90) return; W = w; H = h; cv.width = w * d; cv.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); fill(); }
    function burst(px, py) { if (!kind || o.reduce) return; if (storm) strike(px, py); if (kind === 'rain') { for (var i = 0; i < 3; i++) S.push({ x: px, y: py, t: -i * 0.13, k: 3.4 }); return; } if (P.length < 330) for (i = 0; i < 16; i++) P.push(one(false, px, py)); }
    function tick(dt) {
      if (!kind || !W) return; dt = Math.min(dt, 0.05); T += dt; gust *= Math.pow(0.22, dt); wind += ((Math.sin(T * 0.31) * 26 + 16 + gust) - wind) * Math.min(1, dt * 2.4); x.clearRect(0, 0, W, H); if (o.bands) bands = o.bands(); var i, p, dx, dy, d;
      if (kind === 'rain') {
        if (storm) thunder(dt); [0, 1, 2].forEach(function (b) { var Q = [new Path2D(), new Path2D(), new Path2D()]; P.forEach(function (p, n) { if (n % 3 !== b) return; var v = (620 + b * 330) * (0.8 + p.z * 0.3) * (storm ? 1.2 : 1), sx = wind * (1.1 + b * 0.4) + (storm ? 190 : 0); p.y += v * dt; p.x += sx * dt; var L = 0.021; var k = at(p.y); if (!k || n % 2) { Q[k].moveTo(p.x, p.y); Q[k].lineTo(p.x - sx * L, p.y - v * L); } if (p.y > H * (0.66 + p.z * 0.34)) { if (S.length < 60) S.push({ x: p.x, y: p.y, t: 0, k: 0.5 + p.z }); p.y = -20 - R() * 80; p.x = R() * (W + 200) - (storm ? 200 : 100); } }); x.lineWidth = 0.7 + b * 0.45; ['224,238,246,', '70,112,140,', '200,220,232,'].forEach(function (c, k) { x.strokeStyle = 'rgba(' + c + (k ? 0.16 + b * 0.11 : 0.2 + b * 0.16) + ')'; x.stroke(Q[k]); }); });
        for (i = S.length - 1; i >= 0; i--) { p = S[i]; p.t += dt * (p.k > 2 ? 1 : 2.4); if (p.t > 1) { S.splice(i, 1); continue; } if (p.t < 0) continue; x.strokeStyle = (at(p.y) === 1 ? 'rgba(70,112,140,' : 'rgba(235,245,250,') + (1 - p.t) * 0.6 + ')'; x.lineWidth = 1.1; x.beginPath(); x.ellipse(p.x, p.y, 4 + p.t * 17 * p.k, 1.4 + p.t * 4.6 * p.k, 0, 0, 7); x.stroke(); }
        G.forEach(function (g) {   // drops on the glass: sit, grow heavy, slide
          g.t += dt; g.r += dt * 0.12; if (g.r > 5.4 || g.v) { g.v = Math.min(170, g.v + dt * (g.v ? 210 : 30)); g.y += g.v * dt * (0.6 + 0.4 * Math.sin(g.t * 9)); g.x += Math.sin(g.t * 6) * 14 * dt; } if (g.y > H + 20) { g.x = R() * W; g.y = R() * H * 0.8; g.r = 1.5 + R() * 2; g.v = 0; } if (at(g.y)) return;
          if (g.v > 20) { x.fillStyle = 'rgba(255,255,255,.1)'; x.fillRect(g.x - g.r * 0.4, g.y - g.v * 0.3, g.r * 0.8, g.v * 0.3); }
          x.fillStyle = 'rgba(20,40,52,.3)'; x.beginPath(); x.ellipse(g.x, g.y, g.r, g.r * 1.2, 0, 0, 7); x.fill(); x.strokeStyle = 'rgba(255,255,255,.4)'; x.lineWidth = 0.8; x.stroke(); x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.arc(g.x - g.r * 0.3, g.y - g.r * 0.45, g.r * 0.24, 0, 7); x.fill();
        });
        return;
      }
      var sk = kind === 'sakura';
      for (i = P.length - 1; i >= 0; i--) {
        p = P[i]; dx = p.x - mx; dy = p.y - my; d = dx * dx + dy * dy; if (d < 19600) { d = Math.sqrt(d) || 1; var f = (1 - d / 140) * 620 * dt; p.vx += dx / d * f; p.vy += dy / d * f; }
        p.vx *= Math.pow(0.16, dt); p.vy *= Math.pow(0.16, dt); p.a += dt * p.w; p.x += (wind * (sk ? 1.7 : 0.9) * p.z + Math.sin(p.a * 1.3 + p.s) * (sk ? 30 : 15) + p.vx) * dt; p.y += ((sk ? 48 : 44) * p.z + (sk ? Math.cos(p.a) * 12 : 0) + p.vy) * dt;
        if (p.y > H + 30 || p.x > W + 60 || p.x < -60) { if (p.once) { P.splice(i, 1); continue; } if (p.y > H + 30) { p.y = -30; p.x = R() * W; } else { p.x = p.x > W ? -50 : W + 50; p.y = R() * H; } p.vx = p.vy = 0; }
        var zone = at(p.y); if (zone && i % 2 && !p.once) continue;
        if (sk) { var s = 9 + p.z * 17; x.save(); x.globalAlpha = (0.5 + p.z * 0.5) * (zone ? 0.75 : 1); x.translate(p.x, p.y); x.rotate(p.a * 0.8 + p.s); x.scale(0.25 + 0.75 * Math.abs(Math.cos(p.a * 1.1)), 1); x.drawImage(p.c, -s / 2, -s / 2, s, s); x.restore(); }
        else { s = 3 + p.z * p.z * 12; x.globalAlpha = 0.35 + p.z * 0.65; x.drawImage(zone === 1 ? flake2 : flake, p.x - s / 2, p.y - s / 2, s, s); }
      }
      x.globalAlpha = 1;
    }
    addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; gust = Math.max(-240, Math.min(240, gust + e.movementX * 1.5)); mx = e.clientX; my = e.clientY; }, { passive: true }); root.document.documentElement.addEventListener('pointerleave', function () { mx = my = -999; });
    addEventListener('resize', size); size();
    return { set: function (k) { storm = k === 'storm'; kind = k === 'clear' ? '' : storm ? 'rain' : k; bolt = null; next = T + 0.8; x.clearRect(0, 0, W || 9999, H || 9999); size(); fill(); if (kind && o.reduce) tick(0.016); }, tick: function (dt) { if (!o.reduce) tick(dt); }, burst: burst, info: function () { return [storm ? 'storm' : kind, P.length, S.length, !!bolt]; } };
  }
  root.Weather = { init: init };
})(window);
