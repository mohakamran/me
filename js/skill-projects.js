/* ==========================================================================
   Skills -> projects
   Click (or press Enter on) a skill tile to see which projects use it.
   Matches come from each project's own stack, tags and description in
   js/data.js, so the list only ever shows real evidence. Tiles with no
   matching project stay plain (not clickable).
   ========================================================================== */
(function () {
    'use strict';

    // How each skill tile is recognised in project text (case-insensitive)
    var ALIASES = {
        'OpenAI API': /openai|gpt-4o/i,
        'Claude & Gemini APIs': /gemini|claude/i,
        'Ollama (local LLMs)': /ollama/i,
        'Prompt Engineering': ['personal-doctor-ai', 'japanese-ai-tutor', 'jobai-japan', 'learnflow'],
        'Structured Outputs': /pydantic|structured output/i,
        'LangChain': /langchain/i,
        'RAG': /\brag\b|retriev|page-cited|fts5/i,
        'SQLite FTS5': /fts5/i,
        'Chat assistants': ['scholaria', 'personal-doctor-ai', 'japanese-ai-tutor'],
        'Streaming (SSE)': ['personal-doctor-ai'],
        'Guardrails & safety': ['personal-doctor-ai', 'japanese-ai-tutor'],
        'PDF & document parsing': ['scholaria', 'personal-doctor-ai'],
        'AI workflow automation': ['jobai-japan', 'learnflow', 'japanese-ai-tutor'],
        'FastAPI': /fastapi/i,
        'pytest': ['scholaria', 'personal-doctor-ai', 'japanese-ai-tutor'],
        'Test Automation': /tests? passing|automated tests/i,
        'Docker': /docker/i,
        'Streamlit': /streamlit/i,
        'Laravel / PHP': /laravel|\bphp\b/i,
        'React': /\breact\b/i,
        'Next.js': /next\.js/i,
        'TypeScript': /typescript/i,
        'Node.js': /node\.js|express|\bmern\b/i,
        'Tailwind CSS': /tailwind/i,
        'REST APIs': /rest api|rest framework|django rest/i,
        'PostgreSQL': /postgres/i,
        'MySQL': /mysql/i,
        'MongoDB': /mongodb|\bmern\b/i,
        'Redis': /redis/i
    };

    var t = function (k) { return window.I18N ? window.I18N.t(k) : k; };
    var pick = function (o) { return window.I18N ? window.I18N.pick(o) : (o && o.en) || ''; };
    var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

    var index = null;   // [{ title, image, caseId?, href?, text }]
    function buildIndex() {
        var d = window.SITE_DATA || {};
        index = [];
        (d.featured || []).forEach(function (p) {
            index.push({
                title: p.title, image: p.image, caseId: p.id, ai: p.category === 'ai',
                text: [p.title.en, p.summary.en, p.solution && p.solution.en, p.result && p.result.en, (p.stack || []).join(' '),
                       (p.highlights || []).map(function (h) { return h.en; }).join(' '), p.metric ? p.metric.label.en : ''].join(' ')
            });
        });
        (d.archive || []).forEach(function (p) {
            index.push({ title: p.title, image: p.image, href: p.live || p.github, ai: p.category === 'ai',
                         text: [p.title.en, p.desc.en, (p.tags || []).join(' '), p.search || ''].join(' ') });
        });
    }
    function matchesFor(name) {
        var re = ALIASES[name];
        if (!re) return [];
        var hits = index.filter(function (p) { return Array.isArray(re) ? re.indexOf(p.caseId) !== -1 : re.test(p.text); });
        // case studies first, AI projects first within each group
        hits.sort(function (a, b) { return (b.caseId ? 2 : 0) + (b.ai ? 1 : 0) - ((a.caseId ? 2 : 0) + (a.ai ? 1 : 0)); });
        return hits.slice(0, 5);
    }

    var pop = null, current = null;
    function close() {
        if (!pop) return;
        pop.hidden = true;
        if (current) { current.querySelector('.sk-btn').setAttribute('aria-expanded', 'false'); current.classList.remove('sk-open'); }
        current = null;
    }
    function open(li) {
        var name = li.getAttribute('data-skill');
        var hits = matchesFor(name);
        if (!hits.length) return;
        if (current === li) { close(); return; }
        close();
        current = li;
        li.querySelector('.sk-btn').setAttribute('aria-expanded', 'true');
        li.classList.add('sk-open');
        pop.innerHTML = '<p class="skp-head"><span>' + esc(t('skp.used')) + '</span> <strong>' + esc(name) + '</strong></p>' +
            '<ul>' + hits.map(function (p) {
                var thumb = p.image ? '<img src="' + esc(p.image.replace(/\.webp$/, '-sm.webp')) + '" alt="" width="64" height="40" loading="lazy" decoding="async">' : '';
                var label = '<span class="skp-t">' + esc(pick(p.title)) + '</span>';
                return '<li>' + (p.caseId
                    ? '<button type="button" data-case="' + p.caseId + '">' + thumb + label + '<i class="fa-solid fa-arrow-right" aria-hidden="true"></i></button>'
                    : '<a href="' + esc(p.href) + '" target="_blank" rel="noopener">' + thumb + label + '<i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a>') + '</li>';
            }).join('') + '</ul>';
        pop.style.setProperty('--h', getComputedStyle(li).getPropertyValue('--c') || 'var(--accent)');
        pop.hidden = false;
        place(li);
    }
    function place(li) {
        var r = li.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight;
        var x = Math.min(Math.max(12, r.left + r.width / 2 - pw / 2), window.innerWidth - pw - 12);
        var y = r.bottom + 10;
        if (y + ph > window.innerHeight - 12 && r.top - ph - 10 > 12) y = r.top - ph - 10;
        pop.style.left = (x + window.scrollX) + 'px';
        pop.style.top = (y + window.scrollY) + 'px';
    }

    function init() {
        buildIndex();
        pop = document.createElement('div');
        pop.className = 'skill-pop';
        pop.id = 'skill-pop';
        pop.setAttribute('role', 'dialog');
        pop.hidden = true;
        document.body.appendChild(pop);
        document.querySelectorAll('.skill-tiles li').forEach(function (li) {
            var name = li.lastChild.textContent.trim();
            li.setAttribute('data-skill', name);
            if (!matchesFor(name).length) return;
            li.classList.add('sk-link');
            // wrap the tile's content in a real button (keyboard + screen-reader friendly)
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'sk-btn';
            btn.setAttribute('aria-haspopup', 'dialog');
            btn.setAttribute('aria-expanded', 'false');
            btn.setAttribute('aria-controls', 'skill-pop');
            btn.title = t('skp.hint');
            while (li.firstChild) btn.appendChild(li.firstChild);
            li.appendChild(btn);
        });
        document.addEventListener('click', function (e) {
            var li = e.target.closest('.skill-tiles li.sk-link');
            if (li) {
                open(li);
                // opened from the keyboard: move focus into the list
                if (e.detail === 0 && !pop.hidden) { var f = pop.querySelector('button, a'); if (f) f.focus(); }
                return;
            }
            if (pop.contains(e.target)) { if (e.target.closest('[data-case], a')) setTimeout(close, 0); return; }
            close();
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && current) { var c = current; close(); c.querySelector('.sk-btn').focus(); }
        });
        window.addEventListener('resize', close, { passive: true });
        document.addEventListener('langchange', function () {
            close();
            document.querySelectorAll('.skill-tiles .sk-btn').forEach(function (b) { b.title = t('skp.hint'); });
        });
    }
    document.addEventListener('DOMContentLoaded', init);
})();
