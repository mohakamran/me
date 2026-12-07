/* ==========================================================================
   Career journey (About): six stops on a gradient line.
   Click / tap / arrow keys pick a stop; the plane flies to it and the detail
   text below changes. Plays through on its own while visible until the
   visitor picks a stop. Static for reduced motion.
   ========================================================================== */
(function () {
    'use strict';
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function init() {
        var root = document.getElementById('journey');
        if (!root) return;
        var track = root.querySelector('.jr-track');
        var stops = Array.prototype.slice.call(root.querySelectorAll('.jr-stop'));
        var details = root.querySelectorAll('[data-jr-d]');
        var plane = root.querySelector('.jr-plane');
        var sel = 0, picked = false, timer = null;

        function place() {
            // fly the plane to the selected stop's icon
            var icon = stops[sel].querySelector('.jr-ico');
            var box = root.querySelector('.jr-scroll').getBoundingClientRect(), r = icon.getBoundingClientRect();
            var scroller = root.querySelector('.jr-scroll');
            plane.style.transform = 'translate(' + (r.left - box.left + scroller.scrollLeft + r.width / 2) + 'px, ' + (r.top - box.top + r.height / 2) + 'px)';
        }
        function select(i, byUser) {
            sel = (i + stops.length) % stops.length;
            stops.forEach(function (b, k) { b.setAttribute('aria-pressed', String(k === sel)); b.parentNode.classList.toggle('jr-done', k <= sel); });
            details.forEach(function (d) { d.hidden = +d.getAttribute('data-jr-d') !== sel; });
            track.style.setProperty('--p', sel / (stops.length - 1));
            place();
            if (byUser) {
                picked = true; stop();
                // keep the picked stop in view on phones (horizontal scroller)
                var sc = root.querySelector('.jr-scroll');
                if (sc.scrollWidth > sc.clientWidth) stops[sel].scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest', inline: 'center' });
            }
        }
        function stop() { if (timer) { clearInterval(timer); timer = null; } }
        function start() { if (!reduce && !picked && !timer) timer = setInterval(function () { select(sel + 1, false); }, 3200); }

        stops.forEach(function (b, i) {
            b.addEventListener('click', function () { select(i, true); });
            b.addEventListener('keydown', function (e) {
                if (e.key === 'ArrowRight') { e.preventDefault(); select(sel + 1, true); stops[sel].focus(); }
                if (e.key === 'ArrowLeft') { e.preventDefault(); select(sel - 1, true); stops[sel].focus(); }
            });
        });
        root.querySelector('.jr-scroll').addEventListener('scroll', place, { passive: true });
        window.addEventListener('resize', place, { passive: true });
        root.addEventListener('pointerenter', stop);
        root.addEventListener('pointerleave', start);
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (en) { if (en[0].isIntersecting) { place(); start(); } else stop(); }, { threshold: 0.3 }).observe(root);
        }
        window.addEventListener('load', place);
        select(0, false);
    }
    document.addEventListener('DOMContentLoaded', init);
})();

/* ==========================================================================
   Experience: role tabs (list on the left, details on the right)
   Click / arrow keys / Home / End switch roles. Panels share one grid cell,
   so switching never makes the page jump.
   ========================================================================== */
(function () {
    'use strict';
    function init() {
        var list = document.querySelector('.xp-tabs');
        if (!list) return;
        var tabs = Array.prototype.slice.call(list.querySelectorAll('.xp-tab'));
        function select(i, focus) {
            tabs.forEach(function (t, k) {
                var on = k === i;
                t.setAttribute('aria-selected', String(on));
                t.tabIndex = on ? 0 : -1;
                var panel = document.getElementById(t.getAttribute('aria-controls'));
                if (panel) {
                    panel.classList.toggle('xp-off', !on);
                    panel.inert = !on;
                    if (on) panel.removeAttribute('aria-hidden'); else panel.setAttribute('aria-hidden', 'true');
                    if (on) { panel.classList.remove('xp-in'); void panel.offsetWidth; panel.classList.add('xp-in'); }
                }
            });
            if (focus) tabs[i].focus();
        }
        tabs.forEach(function (t, i) {
            t.addEventListener('click', function () { select(i, false); });
            t.addEventListener('keydown', function (e) {
                var k = e.key, n = tabs.length;
                if (k === 'ArrowDown' || k === 'ArrowRight') { e.preventDefault(); select((i + 1) % n, true); }
                else if (k === 'ArrowUp' || k === 'ArrowLeft') { e.preventDefault(); select((i - 1 + n) % n, true); }
                else if (k === 'Home') { e.preventDefault(); select(0, true); }
                else if (k === 'End') { e.preventDefault(); select(n - 1, true); }
            });
        });
    }
    document.addEventListener('DOMContentLoaded', init);
})();

/* ==========================================================================
   Small UX helpers
   - About: "Read more" on phones (the extra paragraphs are always visible on desktop)
   - Back to top: also clears #section from the address bar, so a copied link
     opens at the top of the page
   ========================================================================== */
(function () {
    'use strict';
    var t = function (k) { return window.I18N ? window.I18N.t(k) : k; };
    document.addEventListener('DOMContentLoaded', function () {
        var more = document.querySelector('.about-more');
        if (more) {
            var label = more.querySelector('span');
            more.addEventListener('click', function () {
                var open = more.getAttribute('aria-expanded') !== 'true';
                more.setAttribute('aria-expanded', String(open));
                more.closest('.about-text').classList.toggle('expanded', open);
                label.textContent = t(open ? 'about.less' : 'about.more');
                label.setAttribute('data-i18n', open ? 'about.less' : 'about.more');
            });
        }
        document.addEventListener('click', function (e) {
            if (!e.target.closest('.to-top, .back-top, a[href="#home"]')) return;
            setTimeout(function () {
                if (location.hash && history.replaceState) history.replaceState(null, '', location.pathname + location.search);
            }, 50);
        });
    });
})();

/* ==========================================================================
   Swipe hints (phones): rows that scroll sideways get a faded right edge and a
   small "Swipe for more →" label; both disappear once the visitor swipes.
   ========================================================================== */
(function () {
    'use strict';
    var ROWS = '.cs-tabs, .xp-tabs, .pub-list, .jr-scroll, .filters';
    var t = function (k) { return window.I18N ? window.I18N.t(k) : k; };
    var mq = window.matchMedia('(max-width: 899px)');

    function setup() {
        document.querySelectorAll(ROWS).forEach(function (row) {
            var hint = row.nextElementSibling && row.nextElementSibling.classList.contains('swipe-hint') ? row.nextElementSibling : null;
            var scrollable = mq.matches && row.scrollWidth > row.clientWidth + 8 && !row.classList.contains('swiped');
            row.classList.toggle('has-more', scrollable);
            if (!scrollable) { if (hint) hint.hidden = true; return; }
            if (!hint) {
                hint = document.createElement('p');
                hint.className = 'swipe-hint';
                hint.setAttribute('aria-hidden', 'true');
                row.parentNode.insertBefore(hint, row.nextSibling);
                row.addEventListener('scroll', function () {
                    if (row.scrollLeft > 24) { row.classList.add('swiped'); row.classList.remove('has-more'); hint.hidden = true; }
                }, { passive: true });
            }
            hint.innerHTML = '<span>' + t('ui.swipe') + '</span><i class="fa-solid fa-arrow-right"></i>';
            hint.hidden = false;
        });
    }
    var timer;
    function later() { clearTimeout(timer); timer = setTimeout(setup, 200); }
    window.addEventListener('load', setup);
    window.addEventListener('resize', later, { passive: true });
    document.addEventListener('langchange', later);
    document.addEventListener('contentrendered', later);
})();

/* ==========================================================================
   Spotlight (MICHI): the demo clip loads and plays only while on screen,
   with a pause/play button; "Copy link" shares #spotlight.
   ========================================================================== */
(function () {
    'use strict';
    var t = function (k) { return window.I18N ? window.I18N.t(k) : k; };
    document.addEventListener('DOMContentLoaded', function () {
        var v = document.getElementById('spot-video'), btn = document.getElementById('spot-play'), copy = document.getElementById('spot-copy');
        if (!v || !btn) return;
        var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        var userPaused = reduce, inView = false;
        function sync() {
            var playing = !v.paused;
            btn.innerHTML = '<i class="fa-solid fa-' + (playing ? 'pause' : 'play') + '" aria-hidden="true"></i>';
            btn.setAttribute('aria-label', t(playing ? 'spot.pause' : 'spot.playv'));
        }
        function play() { var p = v.play(); if (p && p.catch) p.catch(function () { sync(); }); }
        v.addEventListener('play', sync);
        v.addEventListener('pause', sync);
        btn.addEventListener('click', function () {
            if (v.paused) { userPaused = false; play(); } else { userPaused = true; v.pause(); }
        });
        v.addEventListener('click', function () { btn.click(); });
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (en) {
                inView = en[0].isIntersecting;
                if (inView && !userPaused) play(); else if (!inView && !v.paused) v.pause();
            }, { threshold: 0.35 }).observe(v);
        }
        sync();
        document.addEventListener('langchange', function () { setTimeout(sync, 0); });
        if (copy) copy.addEventListener('click', function () {
            var url = location.origin + location.pathname + '#spotlight';
            var toast = function (k) { if (window.Toast) window.Toast(t(k)); };
            if (window.CopyText) window.CopyText(url).then(function () { toast('spot.copied'); }, function () { toast('toast.copyFail'); });
        });
    });
})();
