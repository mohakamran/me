/* ==========================================================================
   Publications — renders the paper list from SITE_DATA.publications.
   In Japanese mode the Japanese title is the heading and the official
   English title is shown below it as 原題 (original title). Dates and
   author lists are formatted for the current language.
   Re-renders on language change.
   ========================================================================== */
(function () {
    'use strict';

    var pubs = (window.SITE_DATA && window.SITE_DATA.publications) || [];
    var STATUS_ICON = { accepted: 'fa-circle-check', presented: 'fa-circle-check', published: 'fa-book-bookmark' };

    function esc(str) {
        return String(str).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }
    function t(k) { return window.I18N.t(k); }
    function pick(o) { return window.I18N.pick(o); }

    function formatDate(iso, isoEnd) {
        var ja = window.I18N.lang === 'ja';
        var fmt = new Intl.DateTimeFormat(ja ? 'ja-JP' : 'en-GB', { day: 'numeric', month: ja ? 'long' : 'short', year: 'numeric' });
        var a = new Date(iso + 'T00:00:00');
        if (!isoEnd) return fmt.format(a);
        var b = new Date(isoEnd + 'T00:00:00');
        // Same month: "25–26 Nov 2026" / "2026年11月25〜26日"
        if (a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()) {
            return ja
                ? a.getFullYear() + '年' + (a.getMonth() + 1) + '月' + a.getDate() + '〜' + b.getDate() + '日'
                : a.getDate() + '–' + fmt.format(b);
        }
        return fmt.format(a) + (ja ? '〜' : ' – ') + fmt.format(b);
    }

    function authors(list, year) {
        // First author (Muhammad Kamran) is highlighted
        var names = list.map(function (a, i) { return i === 0 ? '<strong>' + esc(a) + '</strong>' : esc(a); });
        if (window.I18N.lang === 'ja') {
            return names.join('、') + '（' + year + '年）';
        }
        var joined = names.length > 1 ? names.slice(0, -1).join(', ') + ', &amp; ' + names[names.length - 1] : names[0];
        return joined + ' (' + year + ')';
    }


    /* Small animated illustration per paper topic (decorative) */
    var ART = {
        drive: '<svg viewBox="0 0 220 150" class="pa-svg">' +
            '<rect x="0" y="0" width="220" height="150" rx="14" class="pa-sky"/>' +
            '<g class="pa-sun"><circle cx="176" cy="34" r="13"/></g>' +
            '<g class="pa-cloud"><ellipse cx="160" cy="36" rx="26" ry="11"/><ellipse cx="146" cy="30" rx="14" ry="11"/><ellipse cx="174" cy="28" rx="13" ry="10"/></g>' +
            '<g class="pa-rain">' + [24, 48, 72, 96, 120, 144, 168, 192].map(function (x, i) { return '<line x1="' + x + '" y1="10" x2="' + (x - 5) + '" y2="22" style="--i:' + i + '"/>'; }).join('') + '</g>' +
            '<path d="M84 64 L136 64 L210 150 L10 150 Z" class="pa-road"/>' +
            '<path d="M110 66 V150" class="pa-lane"/>' +
            '<g class="pa-car pa-lead"><rect x="98" y="78" width="24" height="14" rx="4"/></g>' +
            '<g class="pa-car pa-follow"><rect x="92" y="112" width="36" height="20" rx="5"/></g>' +
            '<path d="M140 92 V112" class="pa-gap"/><text x="146" y="106" class="pa-txt">gap</text>' +
            '</svg>',
        speech: '<svg viewBox="0 0 220 150" class="pa-svg">' +
            '<rect x="0" y="0" width="220" height="150" rx="14" class="pa-panel"/>' +
            '<text x="16" y="28" class="pa-big">/ai/</text>' +
            '<g class="pa-wave">' + Array.apply(null, Array(26)).map(function (_, i) { var h = 8 + Math.round(Math.abs(Math.sin(i * 0.7)) * 26); return '<rect x="' + (16 + i * 7.4) + '" y="' + (62 - h / 2) + '" width="4" height="' + h + '" rx="2" style="--i:' + i + '"/>'; }).join('') + '</g>' +
            '<path d="M16 132 C 60 128, 90 100, 120 104 S 180 118, 204 112" class="pa-f pa-f1"/>' +
            '<path d="M16 118 C 60 110, 90 92, 130 90 S 180 96, 204 92" class="pa-f pa-f2"/>' +
            '<text x="16" y="146" class="pa-txt">F1 · F2</text>' +
            '</svg>',
        viz: '<svg viewBox="0 0 220 150" class="pa-svg">' +
            '<rect x="0" y="0" width="220" height="150" rx="14" class="pa-panel"/>' +
            '<g class="pa-grid">' + [40, 70, 100, 130].map(function (y) { return '<line x1="26" y1="' + y + '" x2="204" y2="' + y + '"/>'; }).join('') + [60, 100, 140, 180].map(function (x) { return '<line x1="' + x + '" y1="16" x2="' + x + '" y2="134"/>'; }).join('') + '</g>' +
            '<path d="M26 16 V134 H204" class="pa-axis"/>' +
            '<g class="pa-pts pa-c1">' + [[60, 44], [70, 52], [56, 58], [76, 40]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4"/>'; }).join('') + '</g>' +
            '<g class="pa-pts pa-c2">' + [[150, 100], [162, 92], [144, 110], [168, 106]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4"/>'; }).join('') + '</g>' +
            '<path id="pa-traj" d="M64 48 C 90 60, 110 90, 156 102" class="pa-traj"/>' +
            '<circle r="6" class="pa-dot"><animateMotion dur="3.2s" repeatCount="indefinite" path="M64 48 C 90 60, 110 90, 156 102"/></circle>' +
            '<text x="30" y="146" class="pa-txt">tongue position over time</text>' +
            '</svg>'
    };

    /* APA-style citation (always English — the papers are in English) */
    function citation(p) {
        var a = p.authors;
        var names = a.length > 1 ? a.slice(0, -1).join(', ') + ', & ' + a[a.length - 1] : a[0];
        var base = names + ' (' + p.year + '). ' + p.title + '. ';
        if (p.status === 'accepted') return base + 'Accepted for presentation at ' + p.venue.en + ', ' + p.place.en + '.';
        if (p.status === 'presented') return base + 'Presented at ' + p.venue.en + ', ' + p.place.en + '. Proceedings forthcoming (Springer, Smart Innovation, Systems and Technologies).';
        return base + 'In ' + p.venue.en + (p.paperId ? ' (Paper ' + p.paperId + ')' : '') + '.' + (p.doi ? ' https://doi.org/' + p.doi : '');
    }

    function render() {
        var list = document.getElementById('pub-list');
        if (!list) return;
        list.innerHTML = pubs.map(function (p, i) {
            var ja = window.I18N.lang === 'ja' && p.titleJa;
            var dateLabel = t(p.status === 'accepted' ? 'pubs.toPresent' : 'pubs.presentedOn');
            var links = p.links || [];
            var action = links.length
                ? links.map(function (l, li) {
                      return '<a class="btn ' + (li === 0 ? 'btn-primary' : 'btn-ghost') + ' btn-sm" href="' + l.href + '" target="_blank" rel="noopener">' +
                          '<i class="fa-solid ' + (l.icon || 'fa-arrow-up-right-from-square') + '" aria-hidden="true"></i><span>' + esc(t(l.label)) + '</span></a>';
                  }).join('') +
                  (p.doi ? '<a class="pub-doi" href="https://doi.org/' + p.doi + '" target="_blank" rel="noopener">DOI: ' + esc(p.doi) + '</a>' : '')
                : '<span class="pub-soon"><i class="fa-regular fa-clock" aria-hidden="true"></i>' + esc(t(p.status === 'accepted' ? 'pubs.soonUpcoming' : 'pubs.soon')) + '</span>';
            action += '<button type="button" class="pub-cite" data-copy="' + esc(citation(p)) + '" data-copied="toast.citeCopied">' +
                          '<i class="fa-regular fa-copy" aria-hidden="true"></i><span>' + esc(t('pubs.cite')) + '</span></button>';
            return '' +
                '<li class="pub-card glass tilt" data-tilt-max="4" data-status="' + p.status + '">' +
                    '<span class="pub-num" aria-hidden="true">' + (i + 1) + '</span>' +
                    '<article class="pub-body">' +
                        '<div class="pub-meta">' +
                            '<span class="pub-status"><i class="fa-solid ' + STATUS_ICON[p.status] + '" aria-hidden="true"></i>' + esc(t('pubs.status.' + p.status)) + '</span>' +
                            '<span class="chip chip-accent">' + esc(t('pubs.firstAuthor')) + '</span>' +
                            '<span class="chip">' + esc(pick(p.topic)) + '</span>' +
                        '</div>' +
                        (ja
                            ? '<h3 lang="ja">' + esc(p.titleJa) + '</h3>' +
                              '<p class="pub-title-orig" lang="en"><span>' + esc(t('pubs.originalTitle')) + '</span>' + esc(p.title) + '</p>'
                            : '<h3 lang="en">' + esc(p.title) + '</h3>') +
                        '<p class="pub-authors">' + authors(p.authors, p.year) + '</p>' +
                        (p.desc ? '<p class="pub-desc">' + esc(pick(p.desc)) + '</p>' : '') +
                        '<p class="pub-venue"><i class="fa-solid fa-building-columns" aria-hidden="true"></i><span>' + esc(pick(p.venue)) + '</span></p>' +
                        '<p class="pub-where">' +
                            '<span><i class="fa-solid fa-location-dot" aria-hidden="true"></i>' + esc(pick(p.place)) + '</span>' +
                            '<span><i class="fa-regular fa-calendar" aria-hidden="true"></i>' + esc(dateLabel) + ' <time datetime="' + p.date + '">' + esc(formatDate(p.date, p.dateEnd)) + '</time></span>' +
                        '</p>' +
                        (p.paperId || p.session ? '<p class="pub-ids">' +
                            (p.paperId ? '<span><b>' + esc(t('pubs.paperId')) + '</b> ' + esc(p.paperId) + '</span>' : '') +
                            (p.session ? '<span><b>' + esc(t('pubs.session')) + '</b> ' + esc(p.session) + '</span>' : '') +
                        '</p>' : '') +
                        (p.note ? '<p class="pub-note">' + esc(pick(p.note)) + '</p>' : '') +
                        '<div class="pub-actions">' + action + '</div>' +
                    '</article>' +
                    (p.art && ART[p.art] ? '<div class="pub-art" aria-hidden="true">' + ART[p.art] + '</div>' : '') +
                '</li>';
        }).join('');
        document.dispatchEvent(new CustomEvent('contentrendered', { detail: { scope: list } }));
    }

    document.addEventListener('DOMContentLoaded', render);
    document.addEventListener('langchange', render);
})();
