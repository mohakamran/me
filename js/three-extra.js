/* ==========================================================================
   Space journey (Three.js)
   A rocket flies down the page as you scroll, from one section to the
   next along a single flight path through the solar system. Each section
   has its own world: About – Earth, Experience – Moon, Spotlight – Mars,
   Work – Jupiter, Skills – Saturn, Approach – Uranus, Services – Neptune,
   FAQ – Pluto, Gallery – Mercury, Publications – Venus, Contact – the Sun.
   The path already flown glows; the route ahead is dotted, pointing to
   the next section. When the rocket arrives, the section lights up from
   the side it entered and an "Arrived at …" tag pops up, while a
   shockwave ring pulses round the planet. Stars stream past the
   (always nose-up) rocket.
   - World units are CSS pixels, so planets sit beside the section they
     belong to and scroll with the page.
   - One fixed canvas behind section content (above section backgrounds).
   - Three.js is loaded only after the visitor scrolls past the hero, so
     first load and Lighthouse are unaffected. Pauses when the tab is
     hidden. Skipped for prefers-reduced-motion, Save-Data, no WebGL or
     very low-end devices.
   ========================================================================== */
(function () {
    'use strict';

    var THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.min.js';
    var root = document.documentElement;

    function canRun() {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
        var conn = navigator.connection;
        if (conn && (conn.saveData || /2g/.test(conn.effectiveType || ''))) return false;
        if (navigator.hardwareConcurrency && navigator.hardwareConcurrency < 4) return false;
        try {
            var c = document.createElement('canvas');
            return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
        } catch (e) { return false; }
    }
    var cssVar = function (n, f) { return getComputedStyle(root).getPropertyValue(n).trim() || f; };
    var isDark = function () { return root.getAttribute('data-theme') === 'dark'; };
    var coarse = window.matchMedia('(pointer: coarse)').matches;

    // Stops: sections in page order (some share a stop) and the object shown there
    var STOPS = [
        { ids: ['about'], kind: 'earth', en: 'Earth', ja: '地球' },
        { ids: ['experience'], kind: 'moon', en: 'Moon', ja: '月' },
        { ids: ['spotlight'], kind: 'mars', en: 'Mars', ja: '火星' },
        { ids: ['work', 'projects'], kind: 'jupiter', en: 'Jupiter', ja: '木星' },
        { ids: ['skills'], kind: 'saturn', en: 'Saturn', ja: '土星' },
        { ids: ['approach'], kind: 'uranus', en: 'Uranus', ja: '天王星' },
        { ids: ['services'], kind: 'neptune', en: 'Neptune', ja: '海王星' },
        { ids: ['faq'], kind: 'pluto', en: 'Pluto', ja: '冥王星' },
        { ids: ['certifications', 'gallery'], kind: 'mercury', en: 'Mercury', ja: '水星' },
        { ids: ['publications'], kind: 'venus', en: 'Venus', ja: '金星' },
        { ids: ['contact'], kind: 'sun', en: 'the Sun', ja: '太陽' }
    ];

    function build(THREE, canvas) {
        var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2));
        var scene = new THREE.Scene();
        var camera = new THREE.PerspectiveCamera(35, 1, 10, 6000);
        scene.add(new THREE.HemisphereLight(0xffffff, 0x334466, 1.5));
        var sunLight = new THREE.DirectionalLight(0xfff1dd, 2.6);
        sunLight.position.set(-0.6, 0.8, 1);
        scene.add(sunLight);

        var vw = 1, vh = 1, narrow = false, S = 1, RS = 1;   // S: planet scale, RS: rocket scale (px per unit)
        var accent = [new THREE.Color(), new THREE.Color(), new THREE.Color()];
        var tint = [];   // materials that follow the accent colours: [material, slot]
        function readAccent() {
            accent[0].set(cssVar('--accent-1', '#6366f1'));
            accent[1].set(cssVar('--accent-2', '#a855f7'));
            accent[2].set(cssVar('--accent-3', '#ec4899'));
            tint.forEach(function (t) { (t[0].uniforms ? t[0].uniforms.uC.value : t[0].color).copy(accent[t[1]]); });
        }
        readAccent();

        /* ---------- helpers ---------- */
        var std = function (color, extra) { return new THREE.MeshStandardMaterial(Object.assign({ color: color, roughness: 0.6, metalness: 0.05, flatShading: true }, extra || {})); };
        var glowTex = (function () {
            var c = document.createElement('canvas'); c.width = c.height = 128;
            var g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
            gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
            g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
            var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
        })();
        function glow(color, size, opacity) {
            var s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: color, transparent: true, opacity: opacity == null ? 0.6 : opacity, depthWrite: false }));
            s.scale.set(size, size, 1);
            return s;
        }
        function colorize(geo, fn) {
            // per-vertex colours on a non-indexed geometry (one colour per face for a low-poly look)
            geo = geo.toNonIndexed();
            var p = geo.attributes.position, col = new Float32Array(p.count * 3), v = new THREE.Vector3(), c = new THREE.Color();
            for (var i = 0; i < p.count; i += 3) {
                v.set((p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3);
                fn(v, c);
                for (var k = 0; k < 3; k++) c.toArray(col, (i + k) * 3);
            }
            geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
            return geo;
        }
        var noise = function (v) { return Math.sin(v.x * 3.1 + 1.3) * Math.sin(v.y * 2.7 + 0.4) * Math.sin(v.z * 3.4 + 2.2) + 0.35 * Math.sin(v.x * 7.3 + v.z * 5.1); };

        /* ---------- solar-system stops (radius ≈ 1, scaled later) ---------- */
        // one low-poly planet: colour by latitude bands and/or noise, optional rings / moon
        function planet(g, o) {
            var geo = colorize(new THREE.IcosahedronGeometry(o.r || 1, o.detail || 4), function (v, c) {
                var n = v.clone().normalize();
                o.paint(n, c, noise(n), noise(n.clone().multiplyScalar(2.3)));
            });
            var body = new THREE.Mesh(geo, std(0xffffff, { vertexColors: true, roughness: o.rough || 0.7 }));
            var tilt = new THREE.Group();
            tilt.rotation.z = o.tilt || 0.3;
            tilt.add(body);
            if (o.glow) g.add(glow(o.glow, (o.r || 1) * 3, o.glowA || 0.45));
            if (o.rings) o.rings.forEach(function (r) {
                var ring = new THREE.Mesh(new THREE.RingGeometry(r[0], r[1], 96, 1), new THREE.MeshStandardMaterial({ color: r[2], side: THREE.DoubleSide, transparent: true, opacity: r[3], roughness: 0.8, depthWrite: false }));
                ring.rotation.x = -Math.PI / 2 + (o.ringTilt || 0.38);
                tilt.add(ring);
            });
            g.add(tilt);
            var moon = null;
            if (o.moon) { moon = new THREE.Mesh(new THREE.IcosahedronGeometry(o.moon, 1), std(0xcbd5e1)); g.add(moon); }
            return function (t) {
                body.rotation.y = t * (o.spin || 0.25);
                if (moon) moon.position.set(Math.cos(t * 0.6) * 1.8, Math.sin(t * 0.6) * 0.4, Math.sin(t * 0.6) * 1.8);
            };
        }
        var col = function (c, hex) { return c.set(hex); };
        var mix = function (c, a, b, t) { return c.set(a).lerp(new THREE.Color(b), Math.max(0, Math.min(1, t))); };
        var MAKERS = {
            earth: function (g) {
                return planet(g, { glow: 0x7dd3fc, glowA: 0.55, moon: 0.24, paint: function (n, c, k) {
                    if (Math.abs(n.y) > 0.86) return col(c, 0xf1f5f9);
                    col(c, k > 0.18 ? (k > 0.5 ? 0x4d7c0f : 0x65a30d) : (k > 0.05 ? 0x38bdf8 : 0x2563eb));
                } });
            },
            moon: function (g) {
                return planet(g, { r: 0.8, detail: 2, glow: 0xe2e8f0, glowA: 0.3, spin: 0.12, rough: 0.95, paint: function (n, c, k, k2) { c.setScalar(0.6 + k * 0.1 + (k2 > 0.55 ? -0.18 : 0)); } });
            },
            mars: function (g) {
                return planet(g, { r: 0.85, glow: 0xfb923c, glowA: 0.35, paint: function (n, c, k, k2) {
                    if (n.y > 0.9) return col(c, 0xfff7ed);
                    mix(c, 0xc2410c, 0x7c2d12, k * 0.8 + 0.3); if (k2 > 0.6) c.lerp(new THREE.Color(0xfdba74), 0.5);
                } });
            },
            jupiter: function (g) {
                return planet(g, { r: 1.25, glow: 0xfcd9a8, glowA: 0.35, spin: 0.35, tilt: 0.05, paint: function (n, c, k) {
                    var b = Math.sin(n.y * 13 + k * 0.8) * 0.5 + 0.5;
                    mix(c, 0xf5deb3, 0xb7794a, b);
                    var dx = n.x - 0.55, dy = n.y + 0.3; if (n.z > 0 && dx * dx + dy * dy < 0.035) col(c, 0xc2410c);   // great red spot
                } });
            },
            saturn: function (g) {
                return planet(g, { r: 0.95, glow: 0xfde68a, glowA: 0.3, spin: 0.3, tilt: 0.35,
                    rings: [[1.3, 1.95, 0xe7d3ac, 0.85], [2.02, 2.35, 0xcdb48a, 0.55]],
                    paint: function (n, c) { mix(c, 0xf3dfb1, 0xd4a964, Math.sin(n.y * 9) * 0.5 + 0.5); } });
            },
            uranus: function (g) {
                return planet(g, { r: 0.95, glow: 0x99f6e4, glowA: 0.35, spin: 0.2, tilt: 1.45, ringTilt: 1.2,
                    rings: [[1.35, 1.42, 0xcffafe, 0.7], [1.5, 1.54, 0xcffafe, 0.5]],
                    paint: function (n, c) { mix(c, 0xa5f3fc, 0x5eead4, n.y * 0.5 + 0.5); } });
            },
            neptune: function (g) {
                return planet(g, { r: 0.95, glow: 0x60a5fa, glowA: 0.4, spin: 0.28, paint: function (n, c, k) {
                    mix(c, 0x1d4ed8, 0x3b82f6, Math.sin(n.y * 7 + k) * 0.5 + 0.5);
                    if (k > 0.62) col(c, 0xbfdbfe);
                } });
            },
            pluto: function (g) {
                return planet(g, { r: 0.6, detail: 2, glow: 0xfde7c8, glowA: 0.25, spin: 0.15, paint: function (n, c, k) {
                    var dx = n.x - 0.2, dy = n.y + 0.1; if (n.z > 0.3 && dx * dx + dy * dy < 0.12) return col(c, 0xfaf3e6);   // the "heart"
                    mix(c, 0xb08968, 0x7f5539, k + 0.4);
                } });
            },
            mercury: function (g) {
                return planet(g, { r: 0.65, detail: 2, glow: 0xd6d3d1, glowA: 0.25, spin: 0.1, rough: 0.95, paint: function (n, c, k, k2) { mix(c, 0xa8a29e, 0x57534e, k * 0.6 + 0.3 + (k2 > 0.55 ? 0.3 : 0)); } });
            },
            venus: function (g) {
                return planet(g, { r: 0.9, glow: 0xfde68a, glowA: 0.45, spin: 0.08, paint: function (n, c, k) { mix(c, 0xfef3c7, 0xe5b96a, Math.sin(n.y * 5 + k * 2) * 0.5 + 0.5); } });
            },
            sun: function (g) {
                var core = new THREE.Mesh(colorize(new THREE.IcosahedronGeometry(1.5, 4), function (v, c) { var k = noise(v.clone().normalize().multiplyScalar(2)); mix(c, 0xffd54a, 0xff8a1f, k * 0.7 + 0.4); }),
                    new THREE.MeshBasicMaterial({ vertexColors: true }));
                var halo = glow(0xffb347, 6.5, 0.75), halo2 = glow(0xfff3c4, 3.6, 0.9);
                var flare = new THREE.Mesh(new THREE.IcosahedronGeometry(1.62, 1), new THREE.MeshBasicMaterial({ color: 0xffb020, wireframe: true, transparent: true, opacity: 0.25 }));
                g.add(halo, halo2, core, flare);
                return function (t) {
                    core.rotation.y = t * 0.1; flare.rotation.set(t * 0.15, -t * 0.2, 0);
                    halo.material.opacity = 0.6 + Math.sin(t * 1.6) * 0.15;
                    halo2.scale.setScalar(3.6 + Math.sin(t * 2.3) * 0.15);
                };
            }
        };

        /* ---------- stops, path, rocket ---------- */
        var stops = STOPS.map(function (s) {
            var els = s.ids.map(function (id) { return document.getElementById(id); }).filter(Boolean);
            if (!els.length) return null;
            var g = new THREE.Group(), inner = new THREE.Group();
            g.add(inner);
            var update = MAKERS[s.kind](inner);
            // arrival shockwave
            var waveM = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }); tint.push([waveM, 1]); waveM.color.copy(accent[1]);
            var wave = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.025, 6, 96), waveM);
            g.add(wave);
            scene.add(g);
            // arrival light-up inside the (first) section: a glow from the side the rocket enters + a label
            var flash = document.createElement('div');
            flash.className = 'rk-flash';
            flash.setAttribute('aria-hidden', 'true');
            flash.innerHTML = '<span class="rk-beam"></span><span class="rk-tag"></span>';
            els[0].appendChild(flash);
            return { els: els, g: g, inner: inner, update: update, wave: wave, pulse: 1, here: false, x: 0, y: 0, flash: flash, def: s };
        }).filter(Boolean);
        readAccent();

        var trailM = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.9, depthWrite: false }); tint.push([trailM, 0]);
        var aheadM = new THREE.PointsMaterial({ size: 5, sizeAttenuation: false, transparent: true, opacity: 0.55, depthWrite: false, map: glowTex }); tint.push([aheadM, 1]);
        readAccent();
        var trail = null, ahead = null, samples = [], curve = null, SEG = 0, RADIAL = 5;

        // Rocket (points along +Y)
        var rocket = new THREE.Group(), ship = new THREE.Group();
        (function () {
            var body = std(0xf8fafc, { flatShading: false, metalness: 0.25, roughness: 0.3 });
            var red = std(0xef4444, { flatShading: false, roughness: 0.4 });
            var hull = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 1.3, 20), body);
            var nose = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.7, 20), red); nose.position.y = 1;
            var win = new THREE.Mesh(new THREE.CircleGeometry(0.13, 20), new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0c4a6e, roughness: 0.1 })); win.position.set(0, 0.25, 0.33);
            var ringW = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.03, 8, 20), std(0x94a3b8)); ringW.position.copy(win.position);
            var nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 0.2, 16), std(0x475569)); nozzle.position.y = -0.75;
            ship.add(hull, nose, win, ringW, nozzle);
            for (var i = 0; i < 3; i++) {
                var fin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.5, 0.42), red);
                var a = i / 3 * Math.PI * 2; fin.position.set(Math.sin(a) * 0.38, -0.5, Math.cos(a) * 0.38); fin.rotation.y = a; ship.add(fin);
            }
        })();
        var flame = new THREE.Group();
        var f1 = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.8, 14), new THREE.MeshBasicMaterial({ color: 0xffb020, transparent: true, opacity: 0.9, depthWrite: false }));
        var f2 = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.5, 12), new THREE.MeshBasicMaterial({ color: 0xfff6d5, transparent: true, opacity: 0.95, depthWrite: false }));
        f1.rotation.x = f2.rotation.x = Math.PI; f1.position.y = -1.2; f2.position.y = -1.05;
        var fGlow = glow(0xff9a3c, 1.6, 0.8); fGlow.position.y = -1.15;
        flame.add(fGlow, f1, f2);
        ship.add(flame);
        rocket.add(ship);
        scene.add(rocket);

        // exhaust particles
        var EX = 140, exPos = new Float32Array(EX * 3), exLife = new Float32Array(EX), exVel = [], exHead = 0;
        for (var e = 0; e < EX; e++) { exVel.push(new THREE.Vector3()); exPos[e * 3 + 2] = -9999; }
        var exGeo = new THREE.BufferGeometry();
        exGeo.setAttribute('position', new THREE.BufferAttribute(exPos, 3));
        exGeo.setAttribute('aLife', new THREE.BufferAttribute(exLife, 1));
        var exM = new THREE.ShaderMaterial({
            transparent: true, depthWrite: false,
            uniforms: { uPR: { value: renderer.getPixelRatio() }, uMap: { value: glowTex } },
            vertexShader: 'attribute float aLife; uniform float uPR; varying float vL;\nvoid main(){ vL = aLife; vec4 mv = modelViewMatrix*vec4(position,1.0); gl_PointSize = uPR*(4.0+ (1.0-aLife)*12.0)*aLife*1.6; gl_Position = projectionMatrix*mv; }',
            fragmentShader: 'uniform sampler2D uMap; varying float vL;\nvoid main(){ vec4 t = texture2D(uMap, gl_PointCoord); vec3 c = mix(vec3(0.6,0.62,0.7), vec3(1.0,0.75,0.3), vL); gl_FragColor = vec4(c, t.a*vL*0.8); }'
        });
        var exhaust = new THREE.Points(exGeo, exM); exhaust.frustumCulled = false;
        scene.add(exhaust);

        // stars with parallax depth and twinkle
        var stars = null, starM = new THREE.ShaderMaterial({
            transparent: true, depthWrite: false,
            uniforms: { uT: { value: 0 }, uA: { value: 1 }, uPR: { value: renderer.getPixelRatio() }, uC: { value: new THREE.Color() }, uH: { value: 1 }, uCamY: { value: 0 }, uFly: { value: 0 } },
            // position.y is 0..1 within one screen-height band at that depth; the band scrolls downward
            vertexShader: 'attribute float aS; attribute float aF; uniform float uT; uniform float uPR; uniform float uH; uniform float uCamY; uniform float uFly; varying float vTw;\nvoid main(){ vTw = 0.55 + 0.45*sin(uT*1.7 + aS*40.0); float h = uH*aF; float y = mod(position.y*h - uFly/aF, h) - h*0.5; vec4 mv = modelViewMatrix*vec4(position.x, uCamY + y, position.z, 1.0); gl_PointSize = uPR*(1.2 + aS*2.6); gl_Position = projectionMatrix*mv; }',
            fragmentShader: 'uniform float uA; uniform vec3 uC; varying float vTw;\nvoid main(){ float d = length(gl_PointCoord-0.5); float a = smoothstep(0.5,0.0,d); gl_FragColor = vec4(uC, a*vTw*uA); }'
        });
        tint.push([starM, 1]);

        /* ---------- layout (re-run when the page height or width changes) ---------- */
        var pageH = 0;
        function layout() {
            vw = window.innerWidth; vh = window.innerHeight; narrow = vw < 900;
            renderer.setSize(vw, vh, false);
            camera.aspect = vw / vh;
            camera.position.z = (vh / 2) / Math.tan(camera.fov * Math.PI / 360);   // 1 world unit = 1 CSS px at z = 0
            camera.far = camera.position.z + 2000;
            camera.updateProjectionMatrix();
            S = narrow ? 22 : Math.min(58, 40 + (vw - 900) / 30);
            RS = narrow ? 24 : Math.min(50, 38 + (vw - 900) / 45);

            var content = Math.min(vw, 1180), gutter = (vw - content) / 2;
            var gx = narrow ? vw / 2 - 30 : vw / 2 - Math.max(100, gutter / 2);
            var pts = [], sy = window.scrollY, side = 1;
            stops.forEach(function (st, i) {
                var top = Infinity, bottom = -Infinity;
                st.els.forEach(function (el) { var r = el.getBoundingClientRect(); top = Math.min(top, r.top + sy); bottom = Math.max(bottom, r.bottom + sy); });
                st.x = side * gx; st.y = -(top + (narrow ? 46 : 150));   // phones: in the gap above the section
                st.g.position.set(st.x, st.y, 0);
                st.g.scale.setScalar(S);
                // a straight run down beside the section, from its stop to near its end
                var rx = st.x - side * S * 0.75;   // fly just inside the planet, not through it
                pts.push([new THREE.Vector3(rx, st.y, 0), new THREE.Vector3(rx, Math.min(st.y - 1, -(bottom - 160)), 0)]);
                side = -side;
            });
            if (pts.length < 2) return;
            // runs joined by smooth S-curves across the section boundaries (no overshoot)
            curve = new THREE.CurvePath();
            pts.forEach(function (run, k) {
                if (run[0].y - run[1].y > 2) curve.add(new THREE.LineCurve3(run[0], run[1]));
                var next = pts[k + 1];
                if (!next) return;
                var a = run[1], b = next[0], h = (a.y - b.y) * 0.55;
                curve.add(new THREE.CubicBezierCurve3(a, new THREE.Vector3(a.x, a.y - h, 0), new THREE.Vector3(b.x, b.y + h, 0), b));
            });
            SEG = Math.max(200, Math.min(2400, Math.round(curve.getLength() / 22)));
            samples = curve.getSpacedPoints(SEG);
            if (trail) { scene.remove(trail); trail.geometry.dispose(); scene.remove(ahead); ahead.geometry.dispose(); }
            trail = new THREE.Mesh(new THREE.TubeGeometry(curve, SEG, narrow ? 1.6 : 2.2, RADIAL, false), trailM);
            trail.frustumCulled = false;
            var dotted = samples.filter(function (_, k) { return k % 3 === 0; });
            ahead = new THREE.Points(new THREE.BufferGeometry().setFromPoints(dotted), aheadM);
            ahead.frustumCulled = false;
            scene.add(trail, ahead);

            pageH = document.documentElement.scrollHeight;
            if (stars) { scene.remove(stars); stars.geometry.dispose(); }
            var NS = coarse ? 260 : 420, sp = new Float32Array(NS * 3), ss = new Float32Array(NS), sf = new Float32Array(NS);
            starM.uniforms.uH.value = vh * 1.1;
            for (var k = 0; k < NS; k++) {
                var z = -Math.random() * 1400 - 100, f = (camera.position.z - z) / camera.position.z;
                sf[k] = f;
                sp.set([(Math.random() - 0.5) * vw * f * 1.1, Math.random(), z], k * 3);
                ss[k] = Math.random();
            }
            var sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('aS', new THREE.BufferAttribute(ss, 1)); sg.setAttribute('aF', new THREE.BufferAttribute(sf, 1));
            stars = new THREE.Points(sg, starM); stars.frustumCulled = false;
            scene.add(stars);
        }
        layout();

        /* ---------- input ---------- */
        var mouse = { x: 0, y: 0, sx: 0, sy: 0 };
        window.addEventListener('pointermove', function (e) { mouse.x = e.clientX / vw - 0.5; mouse.y = e.clientY / vh - 0.5; }, { passive: true });

        function hit(st) {
            var ja = (root.getAttribute('lang') || '').indexOf('ja') === 0;
            var head = st.els[0].querySelector('.eyebrow');
            var name = ja ? st.def.ja : st.def.en;
            var tag = st.flash.querySelector('.rk-tag');
            var key = head && head.getAttribute('data-i18n');
            var label = key && window.I18N ? window.I18N.t(key) : (head ? head.textContent.trim() : '');   // not the on-screen text (it may be mid-scramble)
            tag.textContent = (ja ? name + 'に到着' : 'Arrived at ' + name) + (label ? ' · ' + label : '');
            st.flash.style.setProperty('--side', st.x < 0 ? '0%' : '100%');
            st.flash.dataset.side = st.x < 0 ? 'l' : 'r';
            st.flash.style.setProperty('--py', (narrow ? 46 : 150) + 'px');
            st.flash.classList.remove('rk-hit'); void st.flash.offsetWidth; st.flash.classList.add('rk-hit');
        }

        /* ---------- loop ---------- */
        var raf = 0, last = 0, clock = 0, pos = 0, prevPos = 0, dir = 1, flyY = 0;
        var q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), tan = new THREE.Vector3(), tmp = new THREE.Vector3();
        function targetIndex(y) {
            // samples run down the page (y decreasing): find where the path crosses y
            if (y >= samples[0].y) return 0;
            if (y <= samples[samples.length - 1].y) return samples.length - 1;
            var lo = 0, hi = samples.length - 1;
            while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (samples[mid].y > y) lo = mid; else hi = mid; }
            var a = samples[lo].y, b = samples[hi].y;
            return lo + (a - y) / Math.max(0.001, a - b);
        }
        function frame(now) {
            raf = 0;
            if (document.hidden) return;
            var dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; clock += dt;
            var sy = window.scrollY, dark = isDark();

            camera.position.y = -(sy + vh / 2);
            mouse.sx += (mouse.x - mouse.sx) * Math.min(1, dt * 2); mouse.sy += (mouse.y - mouse.sy) * Math.min(1, dt * 2);
            camera.position.x = mouse.sx * 30;
            camera.lookAt(0, camera.position.y - mouse.sy * 30, 0);

            // rocket follows the path to the point level with ~42% down the screen
            var target = targetIndex(-(sy + vh * 0.42));
            prevPos = pos;
            pos += (target - pos) * Math.min(1, dt * 3.2);
            var moving = pos - prevPos;
            if (Math.abs(moving) > 0.02) dir = moving > 0 ? 1 : -1;
            var i0 = Math.max(0, Math.min(samples.length - 2, Math.floor(pos))), fr = pos - i0;
            rocket.position.copy(samples[i0]).lerp(samples[i0 + 1], fr);
            rocket.position.z = 30;
            // nose always points up; lean into sideways motion between sections
            tan.copy(samples[Math.min(samples.length - 1, i0 + 2)]).sub(samples[Math.max(0, i0 - 1)]).normalize();
            var lean = Math.max(-0.75, Math.min(0.75, -tan.x * dir * 0.9));
            tmp.set(0, 0, 1);
            q.setFromAxisAngle(tmp, lean + Math.sin(clock * 1.3) * 0.04);
            rocket.quaternion.slerp(q, Math.min(1, dt * 4));
            ship.rotation.y += dt * 0.8;                       // slow roll
            rocket.scale.setScalar(RS);
            var thrust = Math.min(1, Math.abs(moving) * 0.8 + 0.25);
            flame.scale.set(1, 0.5 + thrust * 0.9 + Math.sin(clock * 40) * 0.08, 1);
            fGlow.material.opacity = 0.35 + thrust * 0.55;

            // trail: glowing up to the rocket, dotted ahead
            if (trail) {
                var drawn = Math.max(0, Math.min(SEG, Math.floor(pos))) * RADIAL * 6;
                trail.geometry.setDrawRange(0, drawn);
                var startDot = Math.ceil(pos / 3);
                ahead.geometry.setDrawRange(startDot, Math.max(0, ahead.geometry.attributes.position.count - startDot));
                trailM.opacity = dark ? 0.85 : 0.7;
                aheadM.opacity = (dark ? 0.6 : 0.5) * (0.75 + Math.sin(clock * 3) * 0.25);
            }

            // exhaust
            var emit = Math.round(1 + thrust * 3);
            tmp.set(0, -0.95, 0).applyQuaternion(rocket.quaternion).multiplyScalar(RS).add(rocket.position);
            for (var k = 0; k < emit; k++) {
                exHead = (exHead + 1) % EX;
                exPos[exHead * 3] = tmp.x; exPos[exHead * 3 + 1] = tmp.y; exPos[exHead * 3 + 2] = tmp.z;
                exLife[exHead] = 1;
                exVel[exHead].set(0, -1, 0).applyQuaternion(rocket.quaternion).multiplyScalar(40 + thrust * 60).add(tmp.set((Math.random() - 0.5) * 30, (Math.random() - 0.5) * 30, 0));
                tmp.set(0, -0.95, 0).applyQuaternion(rocket.quaternion).multiplyScalar(RS).add(rocket.position);
            }
            var camDY = camera.position.y - (frame.lastCamY == null ? camera.position.y : frame.lastCamY);
            frame.lastCamY = camera.position.y;
            for (var p = 0; p < EX; p++) {
                if (exLife[p] <= 0) continue;
                exPos[p * 3 + 1] += camDY;
                exLife[p] = Math.max(0, exLife[p] - dt * 1.4);
                exPos[p * 3] += exVel[p].x * dt; exPos[p * 3 + 1] += exVel[p].y * dt;
            }
            exGeo.attributes.position.needsUpdate = true; exGeo.attributes.aLife.needsUpdate = true;

            // stops: animate those near the screen, pulse on arrival
            var camY = camera.position.y;
            stops.forEach(function (st) {
                var near = Math.abs(st.y - camY) < vh * 0.5 + S * 4;
                st.g.visible = near;
                if (!near) return;
                st.update(clock);
                st.inner.rotation.x = mouse.sy * 0.3; st.inner.rotation.y = mouse.sx * 0.4;
                var d = rocket.position.distanceTo(tmp.set(st.x, st.y, 30));
                var here = d < S * 2.2;
                if (here && !st.here) { st.pulse = 0; hit(st); }
                st.here = here;
                if (st.pulse < 1) {
                    st.pulse = Math.min(1, st.pulse + dt * 0.9);
                    st.wave.scale.setScalar(0.7 + st.pulse * 1.6);
                    st.wave.material.opacity = (1 - st.pulse) * 0.9;
                    st.inner.scale.setScalar(1 + Math.sin(st.pulse * Math.PI) * 0.12);
                } else st.wave.material.opacity = 0;
            });

            starM.uniforms.uT.value = clock;
            starM.uniforms.uCamY.value = camera.position.y;
            flyY += dt * 18 + Math.abs(moving) * 6;          // always climbing; faster while you scroll
            starM.uniforms.uFly.value = flyY;
            starM.uniforms.uA.value = dark ? 0.95 : 0.45;
            renderer.render(scene, camera);
            raf = requestAnimationFrame(frame);
        }
        function wake() { if (!raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }

        new MutationObserver(readAccent).observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-accent'] });
        document.addEventListener('visibilitychange', wake);
        var rt;
        function relayout() { clearTimeout(rt); rt = setTimeout(function () { layout(); }, 200); }
        window.addEventListener('resize', relayout, { passive: true });
        if (window.ResizeObserver) new ResizeObserver(function () { if (Math.abs(document.documentElement.scrollHeight - pageH) > 40) relayout(); }).observe(document.body);
        pos = targetIndex(-(window.scrollY + window.innerHeight * 0.42));
        canvas.classList.add('on');
        wake();
    }

    function init() {
        var canvas = document.getElementById('scene3d');
        if (!canvas || !canRun()) return;
        var hero = document.getElementById('home');
        var started = false;
        function check() {
            if (started || window.scrollY < (hero ? hero.offsetHeight : window.innerHeight) * 0.35) return;
            started = true;
            window.removeEventListener('scroll', check);
            import(THREE_URL).then(function (THREE) { build(THREE, canvas); })
                .catch(function (err) { console.warn('3D journey unavailable.', err); });
        }
        window.addEventListener('scroll', check, { passive: true });
        check();
    }
    if (document.readyState === 'complete') init(); else window.addEventListener('load', init, { once: true });
})();
