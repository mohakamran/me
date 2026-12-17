/* ==========================================================================
   AI pipeline diagram (#approach)
   Six step cards on one rail: your data -> retrieve (RAG) -> LLM ->
   validate -> guard -> cited answer. A glowing comet travels the rail to
   the active step (auto-advances while on screen; click, tap or arrow
   keys to pick one), passed steps light up, and a strip underneath shows
   every step is covered by automated tests.
   - Row on wide screens, vertical list on phones (pure CSS)
   - Labels come from i18n (re-rendered on language change)
   Icons: Font Awesome Free 6.5.1 (CC BY 4.0) path data.
   ========================================================================== */
(function () {
    'use strict';

    var ICONS = {"file-lines":[384,512,"M64 0C28.7 0 0 28.7 0 64V448c0 35.3 28.7 64 64 64H320c35.3 0 64-28.7 64-64V160H256c-17.7 0-32-14.3-32-32V0H64zM256 0V128H384L256 0zM112 256H272c8.8 0 16 7.2 16 16s-7.2 16-16 16H112c-8.8 0-16-7.2-16-16s7.2-16 16-16zm0 64H272c8.8 0 16 7.2 16 16s-7.2 16-16 16H112c-8.8 0-16-7.2-16-16s7.2-16 16-16zm0 64H272c8.8 0 16 7.2 16 16s-7.2 16-16 16H112c-8.8 0-16-7.2-16-16s7.2-16 16-16z"],"magnifying-glass":[512,512,"M416 208c0 45.9-14.9 88.3-40 122.7L502.6 457.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L330.7 376c-34.4 25.2-76.8 40-122.7 40C93.1 416 0 322.9 0 208S93.1 0 208 0S416 93.1 416 208zM208 352a144 144 0 1 0 0-288 144 144 0 1 0 0 288z"],"brain":[512,512,"M184 0c30.9 0 56 25.1 56 56V456c0 30.9-25.1 56-56 56c-28.9 0-52.7-21.9-55.7-50.1c-5.2 1.4-10.7 2.1-16.3 2.1c-35.3 0-64-28.7-64-64c0-7.4 1.3-14.6 3.6-21.2C21.4 367.4 0 338.2 0 304c0-31.9 18.7-59.5 45.8-72.3C37.1 220.8 32 207 32 192c0-30.7 21.6-56.3 50.4-62.6C80.8 123.9 80 118 80 112c0-29.9 20.6-55.1 48.3-62.1C131.3 21.9 155.1 0 184 0zM328 0c28.9 0 52.6 21.9 55.7 49.9c27.8 7 48.3 32.1 48.3 62.1c0 6-.8 11.9-2.4 17.4c28.8 6.2 50.4 31.9 50.4 62.6c0 15-5.1 28.8-13.8 39.7C493.3 244.5 512 272.1 512 304c0 34.2-21.4 63.4-51.6 74.8c2.3 6.6 3.6 13.8 3.6 21.2c0 35.3-28.7 64-64 64c-5.6 0-11.1-.7-16.3-2.1c-3 28.2-26.8 50.1-55.7 50.1c-30.9 0-56-25.1-56-56V56c0-30.9 25.1-56 56-56z"],"circle-check":[512,512,"M256 512A256 256 0 1 0 256 0a256 256 0 1 0 0 512zM369 209L241 337c-9.4 9.4-24.6 9.4-33.9 0l-64-64c-9.4-9.4-9.4-24.6 0-33.9s24.6-9.4 33.9 0l47 47L335 175c9.4-9.4 24.6-9.4 33.9 0s9.4 24.6 0 33.9z"],"shield-halved":[512,512,"M256 0c4.6 0 9.2 1 13.4 2.9L457.7 82.8c22 9.3 38.4 31 38.3 57.2c-.5 99.2-41.3 280.7-213.6 363.2c-16.7 8-36.1 8-52.8 0C57.3 420.7 16.5 239.2 16 140c-.1-26.2 16.3-47.9 38.3-57.2L242.7 2.9C246.8 1 251.4 0 256 0zm0 66.8V444.8C394 378 431.1 230.1 432 141.4L256 66.8l0 0z"],"comments":[640,512,"M208 352c114.9 0 208-78.8 208-176S322.9 0 208 0S0 78.8 0 176c0 38.6 14.7 74.3 39.6 103.4c-3.5 9.4-8.7 17.7-14.2 24.7c-4.8 6.2-9.7 11-13.3 14.3c-1.8 1.6-3.3 2.9-4.3 3.7c-.5 .4-.9 .7-1.1 .8l-.2 .2 0 0 0 0C1 327.2-1.4 334.4 .8 340.9S9.1 352 16 352c21.8 0 43.8-5.6 62.1-12.5c9.2-3.5 17.8-7.4 25.3-11.4C134.1 343.3 169.8 352 208 352zM448 176c0 112.3-99.1 196.9-216.5 207C255.8 457.4 336.4 512 432 512c38.2 0 73.9-8.7 104.7-23.9c7.5 4 16 7.9 25.2 11.4c18.3 6.9 40.3 12.5 62.1 12.5c6.9 0 13.1-4.5 15.2-11.1c2.1-6.6-.2-13.8-5.8-17.9l0 0 0 0-.2-.2c-.2-.2-.6-.4-1.1-.8c-1-.8-2.5-2-4.3-3.7c-3.6-3.3-8.5-8.1-13.3-14.3c-5.5-7-10.7-15.4-14.2-24.7c24.9-29 39.6-64.7 39.6-103.4c0-92.8-84.9-168.9-192.6-175.5c.4 5.1 .6 10.3 .6 15.5z"],"user":[448,512,"M224 256A128 128 0 1 0 224 0a128 128 0 1 0 0 256zm-45.7 48C79.8 304 0 383.8 0 482.3C0 498.7 13.3 512 29.7 512H418.3c16.4 0 29.7-13.3 29.7-29.7C448 383.8 368.2 304 269.7 304H178.3z"],"vial":[512,512,"M342.6 9.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l9.4 9.4L28.1 342.6C10.1 360.6 0 385 0 410.5V416c0 53 43 96 96 96h5.5c25.5 0 49.9-10.1 67.9-28.1L448 205.3l9.4 9.4c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3l-32-32-96-96-32-32zM205.3 256L352 109.3 402.7 160l-96 96H205.3z"],"xmark":[384,512,"M342.6 150.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L192 210.7 86.6 105.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L146.7 256 41.4 361.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L192 301.3 297.4 406.6c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L237.3 256 342.6 150.6z"],"check":[448,512,"M438.6 105.4c12.5 12.5 12.5 32.8 0 45.3l-256 256c-12.5 12.5-32.8 12.5-45.3 0l-128-128c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0L160 338.7 393.4 105.4c12.5-12.5 32.8-12.5 45.3 0z"]};
    var NODES = ['file-lines', 'magnifying-glass', 'brain', 'circle-check', 'shield-halved', 'comments'];
    var GUARD = 4;          // index of the guard node
        var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var t = function (k) { return window.I18N ? window.I18N.t(k) : k; };
    var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };

    function render(el) {
        var out = [];
        out.push('<div class="pb-flow" style="--p:' + (sel / (NODES.length - 1)) + '" role="group" aria-label="' + esc(t('pb.label')) + '">');
        out.push('<div class="pb-track"><div class="pb-rail" aria-hidden="true"><span class="pb-rail-fill"></span><span class="pb-comet"></span></div>');
        out.push('<ol class="pb-steps">');
        NODES.forEach(function (name, i) {
            var k = 'pb.n' + (i + 1), ic = ICONS[name];
            out.push('<li><button type="button" class="pb-node' + (i <= sel ? ' pb-done' : '') + (i === sel ? ' pb-sel' : '') + '" data-i="' + i + '" aria-pressed="' + (i === sel) + '">' +
                '<span class="pb-num" aria-hidden="true">0' + (i + 1) + '</span>' +
                '<span class="pb-ico" aria-hidden="true"><svg viewBox="0 0 ' + ic[0] + ' ' + ic[1] + '" focusable="false"><path d="' + ic[2] + '"/></svg></span>' +
                '<span class="pb-t">' + esc(t(k + '.t')) + '</span>' +
                '<span class="pb-s">' + esc(t(k + '.s')) + '</span>' +
                (i === GUARD ? '<span class="pb-guard-chip">' + esc(t('pb.blocked')) + '</span>' : '') +
                '</button></li>');
        });
        out.push('</ol></div>');
        var v = ICONS.vial, c = ICONS.check;
        out.push('<p class="pb-tests"><span class="pb-tests-ico" aria-hidden="true"><svg viewBox="0 0 ' + v[0] + ' ' + v[1] + '"><path d="' + v[2] + '"/></svg></span>' +
            '<span class="pb-tests-t">' + esc(t('pb.tests')) + '</span><span class="pb-checks" aria-hidden="true">' +
            NODES.map(function (_, i) { return '<i style="--i:' + i + '"><svg viewBox="0 0 ' + c[0] + ' ' + c[1] + '"><path d="' + c[2] + '"/></svg></i>'; }).join('') + '</span></p>');
        out.push('</div>');
        out.push('<div class="pb-detail" aria-live="polite"></div>');
        el.innerHTML = out.join('');
        paintDetail(el);
    }

    var CASES = ['scholaria', 'scholaria', 'personal-doctor-ai', 'japanese-ai-tutor', 'personal-doctor-ai', 'scholaria'];
    var NAMES = ['Scholaria', 'Scholaria', 'Personal Doctor AI', 'Japanese AI Tutor', 'Personal Doctor AI', 'Scholaria'];
    var sel = 0, timer = null, resumeT = null, onScreen = false;

    function paintDetail(el) {
        var d = el.querySelector('.pb-detail');
        if (!d) return;
        var k = 'pb.n' + (sel + 1);
        d.style.setProperty('--h', 'var(--hue-' + (sel + 1) + ')');
        d.innerHTML = '<span class="pb-d-num">0' + (sel + 1) + '</span>' +
            '<div class="pb-d-body"><strong>' + esc(t(k + '.t')) + '</strong><p>' + esc(t(k + '.d')) + '</p></div>' +
            '<button type="button" class="pb-d-case" data-case="' + CASES[sel] + '"><span>' + esc(t('approach.see')) + '</span> ' + esc(NAMES[sel]) + ' <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></button>' +
            '<span class="pb-d-hint">' + esc(t('pb.hint')) + '</span>';
        d.classList.remove('pb-d-in'); void d.offsetWidth; d.classList.add('pb-d-in');
        el.querySelectorAll('.pb-node').forEach(function (n) {
            var i = +n.getAttribute('data-i'), on = i === sel;
            n.classList.toggle('pb-sel', on);
            n.classList.toggle('pb-done', i <= sel);
            n.setAttribute('aria-pressed', String(on));
        });
        placeRail(el);
    }

    // stretch the rail from the first to the last icon and move the comet to the active one
    function placeRail(el) {
        var track = el.querySelector('.pb-track');
        if (!track) return;
        var icons = track.querySelectorAll('.pb-ico'), tr = track.getBoundingClientRect();
        if (!icons.length || !tr.width) return;
        var c = function (n) { var r = n.getBoundingClientRect(); return { x: r.left - tr.left + r.width / 2, y: r.top - tr.top + r.height / 2 }; };
        var a = c(icons[0]), z = c(icons[icons.length - 1]), s = c(icons[sel]);
        var vertical = Math.abs(z.y - a.y) > Math.abs(z.x - a.x);
        track.classList.toggle('pb-vertical', vertical);
        track.style.setProperty('--ax', a.x + 'px');
        track.style.setProperty('--ay', a.y + 'px');
        track.style.setProperty('--len', (vertical ? z.y - a.y : z.x - a.x) + 'px');
        track.style.setProperty('--p', vertical ? (s.y - a.y) / Math.max(1, z.y - a.y) : (s.x - a.x) / Math.max(1, z.x - a.x));
    }

    function select(el, i, byUser) {
        sel = (i + NODES.length) % NODES.length;
        if (byUser) { stopAuto(); clearTimeout(resumeT); resumeT = setTimeout(function () { startAuto(el); }, 9000); }
        paintDetail(el);
    }
    function stopAuto() { if (timer) { clearInterval(timer); timer = null; } }
    function startAuto(el) {
        if (reduce || timer || !onScreen) return;
        timer = setInterval(function () { select(el, sel + 1, false); }, 3000);
    }

    function init() {
        var el = document.getElementById('pb-diagram');
        if (!el) return;
        render(el);
        var rt;
        window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { placeRail(el); }, 120); }, { passive: true });
        window.addEventListener('load', function () { placeRail(el); });
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { placeRail(el); });
        if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { if (en[0].isIntersecting) placeRail(el); }).observe(el);
        document.addEventListener('langchange', function () { render(el); });
        // pick a step by click / tap / keyboard
        el.addEventListener('click', function (e) {
            var n = e.target.closest('.pb-node');
            if (n) select(el, +n.getAttribute('data-i'), true);
        });
        el.addEventListener('keydown', function (e) {
            var n = e.target.closest('.pb-node');
            if (!n) return;
            if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); select(el, sel + 1, true); focusSel(el); }
            if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); select(el, sel - 1, true); focusSel(el); }
        });
        // auto-advance only while the diagram is on screen
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (entries) {
                // loops data -> answer -> back to data; restarts from step 1 each time it comes into view
                onScreen = entries[0].isIntersecting;
                if (onScreen) { clearTimeout(resumeT); select(el, 0, false); startAuto(el); } else stopAuto();
            }, { threshold: 0.35 }).observe(el);
        }
    }
    function focusSel(el) { var n = el.querySelector('.pb-node[data-i="' + sel + '"]'); if (n) n.focus(); }
    document.addEventListener('DOMContentLoaded', init);
})();
