/* ==========================================================================
   AI pipeline diagram (#approach)
   An animated SVG that shows how a request flows through my LLM apps:
   your data -> retrieve (RAG) -> LLM -> validate -> guard -> cited answer,
   with an unsafe request stopped at the guard and a test bar underneath.
   - Horizontal on wide screens, vertical on phones (re-rendered on resize)
   - Labels come from i18n (re-rendered on language change)
   - SMIL animations pause while the diagram is off-screen; static for
     reduced motion
   Icons: Font Awesome Free 6.5.1 (CC BY 4.0) path data.
   ========================================================================== */
(function () {
    'use strict';

    var ICONS = {"file-lines":[384,512,"M64 0C28.7 0 0 28.7 0 64V448c0 35.3 28.7 64 64 64H320c35.3 0 64-28.7 64-64V160H256c-17.7 0-32-14.3-32-32V0H64zM256 0V128H384L256 0zM112 256H272c8.8 0 16 7.2 16 16s-7.2 16-16 16H112c-8.8 0-16-7.2-16-16s7.2-16 16-16zm0 64H272c8.8 0 16 7.2 16 16s-7.2 16-16 16H112c-8.8 0-16-7.2-16-16s7.2-16 16-16zm0 64H272c8.8 0 16 7.2 16 16s-7.2 16-16 16H112c-8.8 0-16-7.2-16-16s7.2-16 16-16z"],"magnifying-glass":[512,512,"M416 208c0 45.9-14.9 88.3-40 122.7L502.6 457.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L330.7 376c-34.4 25.2-76.8 40-122.7 40C93.1 416 0 322.9 0 208S93.1 0 208 0S416 93.1 416 208zM208 352a144 144 0 1 0 0-288 144 144 0 1 0 0 288z"],"brain":[512,512,"M184 0c30.9 0 56 25.1 56 56V456c0 30.9-25.1 56-56 56c-28.9 0-52.7-21.9-55.7-50.1c-5.2 1.4-10.7 2.1-16.3 2.1c-35.3 0-64-28.7-64-64c0-7.4 1.3-14.6 3.6-21.2C21.4 367.4 0 338.2 0 304c0-31.9 18.7-59.5 45.8-72.3C37.1 220.8 32 207 32 192c0-30.7 21.6-56.3 50.4-62.6C80.8 123.9 80 118 80 112c0-29.9 20.6-55.1 48.3-62.1C131.3 21.9 155.1 0 184 0zM328 0c28.9 0 52.6 21.9 55.7 49.9c27.8 7 48.3 32.1 48.3 62.1c0 6-.8 11.9-2.4 17.4c28.8 6.2 50.4 31.9 50.4 62.6c0 15-5.1 28.8-13.8 39.7C493.3 244.5 512 272.1 512 304c0 34.2-21.4 63.4-51.6 74.8c2.3 6.6 3.6 13.8 3.6 21.2c0 35.3-28.7 64-64 64c-5.6 0-11.1-.7-16.3-2.1c-3 28.2-26.8 50.1-55.7 50.1c-30.9 0-56-25.1-56-56V56c0-30.9 25.1-56 56-56z"],"circle-check":[512,512,"M256 512A256 256 0 1 0 256 0a256 256 0 1 0 0 512zM369 209L241 337c-9.4 9.4-24.6 9.4-33.9 0l-64-64c-9.4-9.4-9.4-24.6 0-33.9s24.6-9.4 33.9 0l47 47L335 175c9.4-9.4 24.6-9.4 33.9 0s9.4 24.6 0 33.9z"],"shield-halved":[512,512,"M256 0c4.6 0 9.2 1 13.4 2.9L457.7 82.8c22 9.3 38.4 31 38.3 57.2c-.5 99.2-41.3 280.7-213.6 363.2c-16.7 8-36.1 8-52.8 0C57.3 420.7 16.5 239.2 16 140c-.1-26.2 16.3-47.9 38.3-57.2L242.7 2.9C246.8 1 251.4 0 256 0zm0 66.8V444.8C394 378 431.1 230.1 432 141.4L256 66.8l0 0z"],"comments":[640,512,"M208 352c114.9 0 208-78.8 208-176S322.9 0 208 0S0 78.8 0 176c0 38.6 14.7 74.3 39.6 103.4c-3.5 9.4-8.7 17.7-14.2 24.7c-4.8 6.2-9.7 11-13.3 14.3c-1.8 1.6-3.3 2.9-4.3 3.7c-.5 .4-.9 .7-1.1 .8l-.2 .2 0 0 0 0C1 327.2-1.4 334.4 .8 340.9S9.1 352 16 352c21.8 0 43.8-5.6 62.1-12.5c9.2-3.5 17.8-7.4 25.3-11.4C134.1 343.3 169.8 352 208 352zM448 176c0 112.3-99.1 196.9-216.5 207C255.8 457.4 336.4 512 432 512c38.2 0 73.9-8.7 104.7-23.9c7.5 4 16 7.9 25.2 11.4c18.3 6.9 40.3 12.5 62.1 12.5c6.9 0 13.1-4.5 15.2-11.1c2.1-6.6-.2-13.8-5.8-17.9l0 0 0 0-.2-.2c-.2-.2-.6-.4-1.1-.8c-1-.8-2.5-2-4.3-3.7c-3.6-3.3-8.5-8.1-13.3-14.3c-5.5-7-10.7-15.4-14.2-24.7c24.9-29 39.6-64.7 39.6-103.4c0-92.8-84.9-168.9-192.6-175.5c.4 5.1 .6 10.3 .6 15.5z"],"user":[448,512,"M224 256A128 128 0 1 0 224 0a128 128 0 1 0 0 256zm-45.7 48C79.8 304 0 383.8 0 482.3C0 498.7 13.3 512 29.7 512H418.3c16.4 0 29.7-13.3 29.7-29.7C448 383.8 368.2 304 269.7 304H178.3z"],"vial":[512,512,"M342.6 9.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l9.4 9.4L28.1 342.6C10.1 360.6 0 385 0 410.5V416c0 53 43 96 96 96h5.5c25.5 0 49.9-10.1 67.9-28.1L448 205.3l9.4 9.4c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3l-32-32-96-96-32-32zM205.3 256L352 109.3 402.7 160l-96 96H205.3z"],"xmark":[384,512,"M342.6 150.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L192 210.7 86.6 105.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L146.7 256 41.4 361.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L192 301.3 297.4 406.6c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L237.3 256 342.6 150.6z"],"check":[448,512,"M438.6 105.4c12.5 12.5 12.5 32.8 0 45.3l-256 256c-12.5 12.5-32.8 12.5-45.3 0l-128-128c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0L160 338.7 393.4 105.4c12.5-12.5 32.8-12.5 45.3 0z"]};
    var NODES = ['file-lines', 'magnifying-glass', 'brain', 'circle-check', 'shield-halved', 'comments'];
    var GUARD = 4;          // index of the guard node
    var CYCLE = 6;          // seconds for one packet to cross the whole pipeline
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var t = function (k) { return window.I18N ? window.I18N.t(k) : k; };
    var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };

    function icon(name, cx, cy, size, cls) {
        var i = ICONS[name], s = size / Math.max(i[0], i[1]);
        var x = cx - (i[0] * s) / 2, y = cy - (i[1] * s) / 2;
        return '<path class="' + (cls || 'pb-ico') + '" transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + s.toFixed(4) + ')" d="' + i[2] + '"/>';
    }

    function layout(vertical) {
        if (!vertical) {
            var W = 1200, H = 356, y = 124, x0 = 110, step = 196, wy = y - 60;   // flow runs along the top edge of the boxes
            return {
                W: W, H: H, vertical: false, wire: wy,
                nodes: NODES.map(function (n, i) { return { x: x0 + i * step, y: y }; }),
                box: { w: 168, h: 120 },
                flow: 'M20 ' + wy + ' H' + (W - 20),
                blocked: 'M20 ' + wy + ' H' + (x0 + GUARD * step - 20),
                tests: { x: 20, y: 276, w: W - 40, h: 58 }
            };
        }
        var VW = 360, gap = 140, top = 70, wx = 46;                         // flow runs along the left edge of the boxes
        return {
            W: VW, H: top + gap * 5 + 190, vertical: true, wire: wx,
            nodes: NODES.map(function (n, i) { return { x: 182, y: top + i * gap }; }),
            box: { w: 272, h: 104 },
            flow: 'M' + wx + ' 6 V' + (top + gap * 5 + 60),
            blocked: 'M' + wx + ' 6 V' + (top + GUARD * gap),
            tests: { x: 16, y: top + gap * 5 + 80, w: VW - 32, h: 76 }
        };
    }

    function render(el) {
        var vertical = window.innerWidth < 760;
        var L = layout(vertical), b = L.box, out = [];
        el.dataset.orient = vertical ? 'v' : 'h';
        out.push('<svg class="pb-svg" viewBox="0 0 ' + L.W + ' ' + L.H + '" role="img" aria-labelledby="pb-title" focusable="false">');
        out.push('<title id="pb-title">' + esc(t('pb.label')) + '</title>');
        out.push('<defs><linearGradient id="pb-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--accent-1, #059669)"/><stop offset="1" stop-color="var(--accent-3, #84cc16)"/></linearGradient>' +
                 '<filter id="pb-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter></defs>');

        // nodes
        L.nodes.forEach(function (p, i) {
            var name = NODES[i], k = 'pb.n' + (i + 1);
            // when a packet reaches this node (for the glow), as a fraction of the cycle
            var frac = vertical ? (p.y - 6) / (L.nodes[5].y + 60 - 6) : (p.x - 20) / (L.W - 40);
            var delay = ((frac * CYCLE) % (CYCLE / 3)).toFixed(2);
            out.push('<g class="pb-node' + (i === GUARD ? ' pb-node-guard' : '') + (i === sel ? ' pb-sel' : '') + '" style="--d:' + delay + 's" data-i="' + i + '" role="button" tabindex="0" aria-pressed="' + (i === sel) + '" aria-label="' + esc(t(k + '.t') + ': ' + t(k + '.d')) + '">');
            out.push('<rect class="pb-box" x="' + (p.x - b.w / 2) + '" y="' + (p.y - b.h / 2) + '" width="' + b.w + '" height="' + b.h + '" rx="20"/>');
            if (!vertical) {
                out.push('<circle class="pb-ico-bg" cx="' + p.x + '" cy="' + (p.y - 26) + '" r="24"/>' + icon(name, p.x, p.y - 26, 22));
                out.push('<text class="pb-t" x="' + p.x + '" y="' + (p.y + 22) + '" text-anchor="middle">' + esc(t(k + '.t')) + '</text>');
                out.push('<text class="pb-s" x="' + p.x + '" y="' + (p.y + 44) + '" text-anchor="middle">' + esc(t(k + '.s')) + '</text>');
            } else {
                var lx = p.x - b.w / 2;
                out.push('<circle class="pb-ico-bg" cx="' + (lx + 44) + '" cy="' + p.y + '" r="26"/>' + icon(name, lx + 44, p.y, 24));
                out.push('<text class="pb-t" x="' + (lx + 86) + '" y="' + (p.y - 4) + '">' + esc(t(k + '.t')) + '</text>');
                out.push('<text class="pb-s" x="' + (lx + 86) + '" y="' + (p.y + 20) + '">' + esc(t(k + '.s')) + '</text>');
            }
            out.push('<text class="pb-n" x="' + (p.x + b.w / 2 - 14) + '" y="' + (p.y - b.h / 2 + 22) + '" text-anchor="end">0' + (i + 1) + '</text>');
            out.push('</g>');
        });

        // connector + packets, drawn over the box edges so the data is always visible
        out.push('<path class="pb-wire" d="' + L.flow + '"/>');
        out.push('<path id="pb-flow" class="pb-wire-dash" d="' + L.flow + '"/>');
        if (!reduce) {
            [0, CYCLE / 3, (2 * CYCLE) / 3].forEach(function (begin) {
                out.push('<g class="pb-packet"><circle r="9" class="pb-halo"/><circle r="5" class="pb-dot"/>' +
                         '<animateMotion dur="' + CYCLE + 's" begin="' + begin.toFixed(2) + 's" repeatCount="indefinite" path="' + L.flow + '"/></g>');
            });
            out.push('<g class="pb-packet pb-bad"><circle r="9" class="pb-halo"/><circle r="5" class="pb-dot"/>' +
                     '<animateMotion dur="' + CYCLE + 's" begin="1s" repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;0.62;1" calcMode="linear" path="' + L.blocked + '"/>' +
                     '<animate attributeName="opacity" dur="' + CYCLE + 's" begin="1s" repeatCount="indefinite" values="0;1;1;0;0" keyTimes="0;0.04;0.62;0.72;1"/></g>');
        }

        // "blocked" callout at the guard
        var g = L.nodes[GUARD];
        var bx = vertical ? g.x + b.w / 2 - 8 : g.x - b.w / 2 + 8, by = vertical ? g.y - b.h / 2 - 2 : L.wire - 26;
        out.push('<g class="pb-block">' + '<circle class="pb-block-bg" cx="' + bx + '" cy="' + by + '" r="15"/>' + icon('xmark', bx, by, 14, 'pb-block-x') +
                 '<text class="pb-block-t" x="' + (vertical ? bx - 22 : bx + 22) + '" y="' + (by + 5) + '" text-anchor="' + (vertical ? 'end' : 'start') + '">' + esc(t('pb.blocked')) + '</text></g>');

        // test bar with a check under every node
        var T = L.tests;
        out.push('<g class="pb-tests"><rect class="pb-tests-bg" x="' + T.x + '" y="' + T.y + '" width="' + T.w + '" height="' + T.h + '" rx="16"/>');
        out.push('<rect class="pb-tests-scan" x="' + T.x + '" y="' + T.y + '" width="' + T.w + '" height="' + T.h + '" rx="16"/>');
        if (!vertical) {
            out.push(icon('vial', T.x + 34, T.y + T.h / 2, 22, 'pb-ico pb-ico-test'));
            L.nodes.forEach(function (p, i) {
                out.push('<line class="pb-tick-line" x1="' + p.x + '" y1="' + (p.y + b.h / 2) + '" x2="' + p.x + '" y2="' + T.y + '"/>');
                out.push('<g class="pb-tick" style="--i:' + i + '"><circle cx="' + p.x + '" cy="' + T.y + '" r="11"/>' + icon('check', p.x, T.y, 11, 'pb-tick-c') + '</g>');
            });
            out.push('<text class="pb-tests-t" x="' + (L.W / 2) + '" y="' + (T.y + T.h / 2 + 14) + '" text-anchor="middle">' + esc(t('pb.tests')) + '</text>');
        } else {
            out.push(icon('vial', T.x + 32, T.y + T.h / 2, 24, 'pb-ico pb-ico-test'));
            var words = t('pb.tests').split(' · ');
            out.push('<text class="pb-tests-t" x="' + (T.x + 62) + '" y="' + (T.y + 32) + '">' + esc(words[0]) + '</text>');
            out.push('<text class="pb-tests-s" x="' + (T.x + 62) + '" y="' + (T.y + 54) + '">' + esc(words.slice(1).join(' · ')) + '</text>');
            L.nodes.forEach(function (p, i) {
                out.push('<g class="pb-tick" style="--i:' + i + '"><circle cx="' + (p.x + b.w / 2 - 2) + '" cy="' + (p.y + b.h / 2 - 4) + '" r="10"/>' + icon('check', p.x + b.w / 2 - 2, p.y + b.h / 2 - 4, 10, 'pb-tick-c') + '</g>');
            });
        }
        out.push('</g></svg>');
        out.push('<div class="pb-detail" aria-live="polite"></div>');
        el.innerHTML = out.join('');
        paintDetail(el);
    }

    var CASES = ['scholaria', 'scholaria', 'personal-doctor-ai', 'japanese-ai-tutor', 'personal-doctor-ai', 'scholaria'];
    var NAMES = ['Scholaria', 'Scholaria', 'Personal Doctor AI', 'Japanese AI Tutor', 'Personal Doctor AI', 'Scholaria'];
    var sel = 0, userPicked = false, timer = null;

    function paintDetail(el) {
        var d = el.querySelector('.pb-detail');
        if (!d) return;
        var k = 'pb.n' + (sel + 1);
        d.style.setProperty('--h', 'var(--hue-' + (sel + 1) + ')');
        d.innerHTML = '<span class="pb-d-num">0' + (sel + 1) + '</span>' +
            '<div class="pb-d-body"><strong>' + esc(t(k + '.t')) + ' <small>' + esc(t(k + '.s')) + '</small></strong><p>' + esc(t(k + '.d')) + '</p></div>' +
            '<button type="button" class="pb-d-case" data-case="' + CASES[sel] + '"><span>' + esc(t('approach.see')) + '</span> ' + esc(NAMES[sel]) + ' <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></button>' +
            '<span class="pb-d-hint">' + esc(t('pb.hint')) + '</span>';
        d.classList.remove('pb-d-in'); void d.offsetWidth; d.classList.add('pb-d-in');
        el.querySelectorAll('.pb-node').forEach(function (n) {
            var on = +n.getAttribute('data-i') === sel;
            n.classList.toggle('pb-sel', on);
            n.setAttribute('aria-pressed', String(on));
        });
    }

    function select(el, i, byUser) {
        sel = (i + NODES.length) % NODES.length;
        if (byUser) { userPicked = true; stopAuto(); }
        paintDetail(el);
    }
    function stopAuto() { if (timer) { clearInterval(timer); timer = null; } }
    function startAuto(el) {
        if (reduce || userPicked || timer) return;
        timer = setInterval(function () { select(el, sel + 1, false); }, 3800);
    }

    function init() {
        var el = document.getElementById('pb-diagram');
        if (!el) return;
        render(el);
        var orient = el.dataset.orient;
        window.addEventListener('resize', function () {
            var now = window.innerWidth < 760 ? 'v' : 'h';
            if (now !== orient) { orient = now; render(el); }
        }, { passive: true });
        document.addEventListener('langchange', function () { render(el); });
        // pick a step by click / tap / keyboard
        el.addEventListener('click', function (e) {
            var n = e.target.closest('.pb-node');
            if (n) select(el, +n.getAttribute('data-i'), true);
        });
        el.addEventListener('keydown', function (e) {
            var n = e.target.closest('.pb-node');
            if (!n) return;
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(el, +n.getAttribute('data-i'), true); }
            if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); select(el, sel + 1, true); focusSel(el); }
            if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); select(el, sel - 1, true); focusSel(el); }
        });
        el.addEventListener('pointerenter', function () { stopAuto(); });
        el.addEventListener('pointerleave', function () { startAuto(el); });
        // pause the SMIL clock while off-screen (saves battery and CPU)
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (entries) {
                var svg = el.querySelector('svg');
                if (!svg || !svg.pauseAnimations) return;
                if (entries[0].isIntersecting) { svg.unpauseAnimations(); startAuto(el); } else { svg.pauseAnimations(); stopAuto(); }
            }, { rootMargin: '100px' }).observe(el);
        }
    }
    function focusSel(el) { var n = el.querySelector('.pb-node[data-i="' + sel + '"]'); if (n) n.focus(); }
    document.addEventListener('DOMContentLoaded', init);
})();
