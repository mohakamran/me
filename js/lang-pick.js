/* ==========================================================================
   First-visit language picker
   - Shown once, on a visitor's first visit, when no language has been saved
     (the EN / 日本語 toggle and ?lang= links save one too)
   - The choice is saved in localStorage ('preferred-language'), so reloads and
     later visits never show it again
   - Closing it without choosing (Esc / click outside) keeps the current
     language and also counts as a choice
   - Not shown to search-engine crawlers, or when storage is blocked (it could
     not be remembered, so it would reappear on every visit)
   ========================================================================== */
(function () {
    'use strict';
    var KEY = 'preferred-language';
    var root = document.documentElement;

    function stored() { try { return localStorage.getItem(KEY); } catch (e) { return 'blocked'; } }
    function save(lang) { try { localStorage.setItem(KEY, lang); } catch (e) { /* storage blocked */ } }

    function shouldShow() {
        if (stored()) return false;                                   // already chosen (or storage blocked)
        if (/bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly/i.test(navigator.userAgent)) return false;
        return true;
    }

    function init() {
        var dlg = document.getElementById('lang-pick');
        if (!dlg || typeof dlg.showModal !== 'function' || !shouldShow()) return;

        var current = root.getAttribute('lang') === 'ja' ? 'ja' : 'en';   // from the browser language
        var opts = dlg.querySelectorAll('.lp-opt');
        opts.forEach(function (b) { b.classList.toggle('is-rec', b.getAttribute('data-lp') === current); });

        function finish(lang) {
            save(lang);
            if (lang !== current && window.I18N) window.I18N.setLang(lang, true);
            dlg.classList.add('closing');
            setTimeout(function () {
                if (dlg.open) dlg.close();
                dlg.classList.remove('closing');
                root.classList.remove('lang-pick-open');
                document.dispatchEvent(new CustomEvent('langpicked', { detail: { lang: lang } }));
            }, reduce ? 0 : 260);
        }
        var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        opts.forEach(function (b) { b.addEventListener('click', function () { finish(b.getAttribute('data-lp')); }); });
        // Esc: keep the current language
        dlg.addEventListener('cancel', function (e) { e.preventDefault(); finish(current); });
        // click on the backdrop: same as Esc
        dlg.addEventListener('click', function (e) { if (e.target === dlg) finish(current); });
        // arrow keys move between the two options
        dlg.addEventListener('keydown', function (e) {
            if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
            e.preventDefault();
            var i = Array.prototype.indexOf.call(opts, document.activeElement);
            opts[(i + 1) % opts.length].focus();
        });

        function show() {
            if (stored()) return;   // chosen meanwhile (e.g. via the header toggle)
            root.classList.add('lang-pick-open');
            dlg.showModal();
            var rec = dlg.querySelector('.lp-opt.is-rec') || opts[0];
            rec.focus({ preventScroll: true });
        }
        // open right after the page has loaded, so it doesn't compete with the first render
        var go = function () { setTimeout(show, 250); };
        if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
    }
    document.addEventListener('DOMContentLoaded', init);
})();
