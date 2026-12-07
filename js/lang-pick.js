/* ==========================================================================
   Language picker — once per browser session
   - Shown at the start of every new session (a new tab or window, or coming
     back after closing the site). Reloads and in-page navigation in the same
     session never show it again (sessionStorage 'lang-session').
   - The language itself is remembered in localStorage ('preferred-language'):
     a returning visitor's page is already in their last language, and that
     option is pre-selected, so one Enter or click confirms it.
   - Skipped for the session when the visitor already chose: the EN / 日本語
     toggle, or a shared ?lang= link
   - A choice is required: Esc and clicks outside only nudge the card
     (the suggested language is pre-focused, so Enter picks it)
   - Not shown to search-engine crawlers, or when storage is blocked (it could
     not be remembered, so it would reappear on every visit)
   ========================================================================== */
(function () {
    'use strict';
    var KEY = 'preferred-language';
    var root = document.documentElement;

    var SKEY = 'lang-session';
    function save(lang) { try { localStorage.setItem(KEY, lang); } catch (e) { /* storage blocked */ } }
    // true once a language was chosen in this session (or when storage is blocked, so it can't nag)
    function chosenThisSession() { try { return sessionStorage.getItem(SKEY) === '1'; } catch (e) { return true; } }
    function markSession() { try { sessionStorage.setItem(SKEY, '1'); } catch (e) { /* storage blocked */ } }

    function shouldShow() {
        if (chosenThisSession()) return false;
        if (/bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly/i.test(navigator.userAgent)) return false;
        return true;
    }

    function init() {
        var dlg = document.getElementById('lang-pick');
        if (!dlg || typeof dlg.showModal !== 'function' || !shouldShow()) return;

        var current = root.getAttribute('lang') === 'ja' ? 'ja' : 'en';   // last choice, else the browser language
        // the header toggle counts as a choice for this session
        document.querySelectorAll('[data-lang-btn]').forEach(function (b) { b.addEventListener('click', markSession); });
        var opts = dlg.querySelectorAll('.lp-opt');
        opts.forEach(function (b) { b.classList.toggle('is-rec', b.getAttribute('data-lp') === current); });

        function finish(lang) {
            save(lang);
            markSession();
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
        // A choice is required: Esc and clicks outside don't close it (the suggested option is
        // already focused, so Enter or one click finishes). A gentle shake shows it needs an answer.
        function nudge() {
            // keep focus on an option so Enter still works after a click outside
            if (!dlg.contains(document.activeElement) || !document.activeElement.classList.contains('lp-opt')) {
                (dlg.querySelector('.lp-opt.is-rec') || opts[0]).focus({ preventScroll: true });
            }
            if (reduce) return;
            dlg.classList.remove('lp-shake'); void dlg.offsetWidth; dlg.classList.add('lp-shake');
        }
        dlg.addEventListener('cancel', function (e) { e.preventDefault(); nudge(); });
        dlg.addEventListener('click', function (e) { if (e.target === dlg) nudge(); });
        // arrow keys move between the two options
        dlg.addEventListener('keydown', function (e) {
            if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
            e.preventDefault();
            var i = Array.prototype.indexOf.call(opts, document.activeElement);
            opts[(i + 1) % opts.length].focus();
        });

        function show() {
            if (chosenThisSession()) return;   // chosen meanwhile (e.g. via the header toggle)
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
