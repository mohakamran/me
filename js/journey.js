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
