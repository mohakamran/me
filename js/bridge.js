/* "The Bridge": a procedural vermilion suspension bridge over a strait (Three.js, no model files).
   Everything is driven by two numbers per frame: the camera pose and the time of day (0 dawn … 1 night).
   window.Bridge.init(canvas) → { render(view, progress, dt), ready } */
(function () {
  'use strict';
  var URL3 = 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.min.js';
  var DECK = 40, TOW = 200, TOP = 118;

  function cableY(z) {
    var a = Math.abs(z);
    if (a <= TOW) return 47 + (TOP - 49) * Math.pow(a / TOW, 2);
    var u = Math.min(1, (a - TOW) / 210);
    return (TOP - 2) + (DECK + 1 - TOP + 2) * u - 13 * Math.sin(Math.PI * u);
  }

  async function init(canvas, opts) {
    var T = await import(URL3);
    var small = opts.small, reduce = opts.reduce;
    var R = new T.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: 'high-performance' });
    R.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75));
    R.shadowMap.enabled = !small; R.shadowMap.type = T.PCFSoftShadowMap;
    var scene = new T.Scene(), cam = new T.PerspectiveCamera(42, 1, 0.5, 6000);
    scene.fog = new T.FogExp2(0xffffff, 0.00085);

    /* ---------- time of day ---------- */
    var C = function (h) { return new T.Color(h); };
    var KEYS = [
      { t: 0,    top: C('#9cc4cf'), hor: C('#fbdcc8'), sun: C('#ffd2a0'), li: 2.5, hemi: 1.7, gnd: C('#b98e7c'), sea: C('#3f7f8b'), el: 10, az: 306, n: 0 },
      { t: 0.35, top: C('#4d9cc6'), hor: C('#dcedee'), sun: C('#fff4e2'), li: 3.1, hemi: 1.9, gnd: C('#8d9a94'), sea: C('#14667a'), el: 42, az: 230, n: 0 },
      { t: 0.72, top: C('#4a5f8e'), hor: C('#fba46f'), sun: C('#ff9150'), li: 2.5, hemi: 1.25, gnd: C('#80533f'), sea: C('#274f66'), el: 7, az: 338, n: 0.45 },
      { t: 1,    top: C('#081a28'), hor: C('#27485a'), sun: C('#87aeca'), li: 0.55, hemi: 0.55, gnd: C('#2a2f33'), sea: C('#071a26'), el: 32, az: 160, n: 1 }
    ];
    var now = { top: C(0), hor: C(0), sun: C(0), gnd: C(0), sea: C(0), dir: new T.Vector3(), n: 0 };
    var sunL = new T.DirectionalLight(0xffffff, 2), hemi = new T.HemisphereLight(0xffffff, 0x888888, 1.5);
    scene.add(sunL, sunL.target, hemi);
    if (!small) {
      sunL.castShadow = true; sunL.shadow.mapSize.set(2048, 2048); sunL.shadow.bias = -0.0008; sunL.shadow.normalBias = 0.12;
      var sc = sunL.shadow.camera; sc.left = -130; sc.right = 130; sc.top = 130; sc.bottom = -130; sc.near = 10; sc.far = 700;
    }

    /* ---------- sky ---------- */
    var U = { top: { value: now.top }, hor: { value: now.hor }, sun: { value: now.sun }, dir: { value: now.dir }, n: { value: 0 }, time: { value: 0 }, sea: { value: now.sea }, dens: { value: 0.00085 }, tint: { value: C('#d8361b') } };
    var NOISE = 'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}';
    var SKYF = 'vec3 skyC(vec3 d){float y=max(d.y,0.);vec3 c=mix(hor,top,1.-exp(-y*3.4));float s=max(dot(d,dir),0.);c+=sun*(pow(s,18.)*.22+pow(s,5.)*.10)*(1.-n*.75);return c;}';
    var sky = new T.Mesh(new T.SphereGeometry(4500, 32, 20), new T.ShaderMaterial({
      uniforms: U, side: T.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform vec3 top,hor,sun,dir;uniform float n,time;varying vec3 v;' + NOISE + SKYF +
        'void main(){vec3 d=normalize(v);vec3 c=skyC(d);float s=dot(d,dir);c=mix(c,sun*1.15+.1,smoothstep(.99925,.99955,s)*(1.-n*.4));' +
        'if(d.y>.015){vec2 q=d.xz/(d.y+.12)*vec2(.55,1.5)+time*.004;float f=ns(q)*.55+ns(q*2.1)*.28+ns(q*4.3)*.17;float k=smoothstep(.54,.86,f)*smoothstep(.015,.2,d.y);c=mix(c,mix(hor,vec3(1.),.45*(1.-n)),k*.5*(1.-n*.8));}' +
        'if(n>.3&&d.y>.02){vec2 g=vec2(atan(d.x,d.z)*70.,asin(d.y)*70.);vec2 id=floor(g),f=fract(g)-.5;float r=h(id);if(r>.86){vec2 o=vec2(h(id+3.),h(id+7.))-.5;float k=smoothstep(.11,.0,length(f-o*.6));c+=vec3(.85,.92,1.)*k*(r-.8)*6.*smoothstep(.3,1.,n)*smoothstep(.02,.2,d.y)*(.7+.3*sin(time*2.+r*90.));}}'+
        'gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'
    }));
    scene.add(sky);

    /* ---------- sea: ripples + an analytic mirror of the bridge plane (x = 0) ---------- */
    var sea = new T.Mesh(new T.CircleGeometry(4200, 64).rotateX(-Math.PI / 2), new T.ShaderMaterial({
      uniforms: U,
      vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader: 'uniform vec3 top,hor,sun,dir,sea,tint;uniform float n,time,dens;varying vec3 w;' + NOISE + SKYF +
        'void main(){vec3 V=w-cameraPosition;float dist=length(V);V/=dist;vec2 p=w.xz;float fl=1./(1.+dist*.0035);' +
        'vec2 a=p*.085+vec2(time*.22,time*.13),b=p*.24-vec2(time*.3,-time*.2);float e=.35;' +
        'float gx=(ns(a+vec2(e,0))-ns(a))+.5*(ns(b+vec2(e,0))-ns(b)),gz=(ns(a+vec2(0,e))-ns(a))+.5*(ns(b+vec2(0,e))-ns(b));' +
        'vec3 N=normalize(vec3(gx*.42*fl,1.,gz*.42*fl));vec3 r=reflect(V,N);r.y=abs(r.y)+.004;' +
        'float fr=.06+.94*pow(1.-max(dot(-V,N),0.),4.);vec3 c=mix(sea,skyC(normalize(r)),clamp(fr,0.,.92));' +
        'float t=-w.x/r.x;if(t>0.){float y=r.y*t,z=w.z+r.z*t;vec3 br=mix(tint*.92,tint*.42,n);float m=0.;' +
        'm=max(m,(1.-smoothstep(5.,8.,abs(abs(z)-200.)))*(1.-smoothstep(112.,122.,y)));m=max(m,smoothstep(31.,33.,y)*(1.-smoothstep(41.,43.,y))*(1.-smoothstep(700.,900.,abs(z))));' +
        'c=mix(c,br,m*.62*clamp(fr*1.7,0.,1.));float l=(1.-smoothstep(0.,7.,abs(y-48.)))*smoothstep(.72,1.,cos(z*.15708));c+=vec3(1.,.72,.4)*l*n*.75;}' +
        'float sp=pow(max(dot(normalize(r),dir),0.),260.);c+=sun*sp*1.6*(1.-n*.5);' +
        'c=mix(hor,c,exp(-dens*dens*dist*dist));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'
    }));
    scene.add(sea);

    /* ---------- helpers ---------- */
    var red = new T.MeshStandardMaterial({ color: '#d8361b', roughness: 0.62, metalness: 0.05 });
    var asphalt = new T.MeshStandardMaterial({ color: '#4c5254', roughness: 0.95 });
    var stone = new T.MeshStandardMaterial({ color: '#b9b5aa', roughness: 0.95 });
    var steel = new T.MeshStandardMaterial({ color: '#dfe3e2', roughness: 0.6 });
    var white = new T.MeshBasicMaterial({ color: '#f4f4ee' });
    var box = new T.BoxGeometry(1, 1, 1), M = new T.Matrix4(), Q = new T.Quaternion(), UP = new T.Vector3(0, 1, 0);
    function batch(mat, shadow) {
      var list = [];
      return {
        beam: function (a, b, w, d) {   // a box stretched between two points
          var A = new T.Vector3(a[0], a[1], a[2]), B = new T.Vector3(b[0], b[1], b[2]), v = B.clone().sub(A), L = v.length();
          Q.setFromUnitVectors(UP, v.normalize());
          list.push(new T.Matrix4().compose(A.add(B).multiplyScalar(0.5), Q.clone(), new T.Vector3(w, L, d || w)));
        },
        box: function (x, y, z, w, h, d) { list.push(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion(), new T.Vector3(w, h, d))); },
        done: function () {
          var m = new T.InstancedMesh(box, mat, list.length); list.forEach(function (k, i) { m.setMatrixAt(i, k); });
          m.castShadow = !!shadow; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m;
        }
      };
    }

    /* ---------- the bridge ---------- */
    var B = batch(red, true), G = batch(stone), S = batch(steel, true), Wm = batch(white), Rd = batch(asphalt), LEN = 900;
    [-TOW, TOW].forEach(function (z) {
      [-1, 1].forEach(function (s) {
        B.beam([s * 15.5, 8, z], [s * 13, TOP, z], 4.6, 6.4);
        B.beam([s * 15.5, 8, z - 3.4], [s * 13, TOP - 4, z - 3.4], 2.6, 1);       // raised edges catch the light
        B.beam([s * 15.5, 8, z + 3.4], [s * 13, TOP - 4, z + 3.4], 2.6, 1);
        B.box(s * 13, TOP + 1.4, z, 6, 2.8, 8); G.box(s * 16, 3, z, 13, 13, 17);
      });
      G.box(0, 1, z, 40, 7, 22);
      [31, 66, 90, 113].forEach(function (y) { B.box(0, y, z, 27, 4.4, 4.6); });
      [[66, 90], [90, 113]].forEach(function (p) { B.beam([-12.6, p[0] + 2, z], [12.6, p[1] - 2, z], 1.7); B.beam([12.6, p[0] + 2, z], [-12.6, p[1] - 2, z], 1.7); });
      B.beam([-14, 11, z], [14, 29, z], 1.7); B.beam([14, 11, z], [-14, 29, z], 1.7);
    });
    [-1, 1].forEach(function (s) {
      var pts = []; for (var z = -410; z <= 410; z += 10) pts.push(new T.Vector3(s * 13, cableY(z), z));
      var tube = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 260, 0.85, 8), red); tube.castShadow = true; scene.add(tube);
      for (z = -390; z <= 390; z += 10) if (Math.abs(Math.abs(z) - TOW) > 6 && cableY(z) > DECK + 3) B.beam([s * 13, DECK, z], [s * 13, cableY(z), z], 0.3);
      B.box(s * 13, 39.6, 0, 1.1, 1.3, LEN * 2); B.box(s * 13, 32.6, 0, 1.1, 1.3, LEN * 2);
      for (z = -LEN; z < LEN; z += 10) { B.beam([s * 13, 32.6, z], [s * 13, 39.6, z], 0.65); B.beam([s * 13, z / 10 % 2 ? 32.6 : 39.6, z], [s * 13, z / 10 % 2 ? 39.6 : 32.6, z + 10], 0.65); }
      B.box(s * 11.6, DECK + 1.9, 0, 0.28, 0.28, LEN * 2); B.box(s * 11.6, DECK + 1.2, 0, 0.18, 0.18, LEN * 2);
      for (z = -LEN; z < LEN; z += 5) B.box(s * 11.6, DECK + 1, z, 0.22, 2, 0.22);
      for (z = -LEN + 20; z < LEN; z += 40) { S.beam([s * 11.9, DECK, z], [s * 11.5, DECK + 10.5, z], 0.32); S.beam([s * 11.5, DECK + 10.4, z], [s * 8.2, DECK + 11.2, z], 0.22); S.box(s * 8, DECK + 11.1, z, 1.7, 0.24, 0.6); }
      Wm.box(s * 9.9, DECK + 0.24, 0, 0.22, 0.04, LEN * 2); Wm.box(s * 0.35, DECK + 0.24, 0, 0.16, 0.04, LEN * 2);
      for (z = -LEN; z < LEN; z += 12) Wm.box(s * 5.1, DECK + 0.24, z, 0.2, 0.04, 5.5);
    });
    for (var z0 = -LEN; z0 < LEN; z0 += 20) B.box(0, 33, z0, 26, 0.8, 0.8);
    for (z0 = 460; z0 < LEN; z0 += 80) [-1, 1].forEach(function (s) { G.box(-9, 16, s * z0, 5, 33, 6); G.box(9, 16, s * z0, 5, 33, 6); G.box(0, 31, s * z0, 27, 3, 7); });
    Rd.box(0, DECK - 0.3, 0, 23.4, 1, LEN * 2);
    var bridgeMesh = B.done(); G.done(); S.done(); Wm.done(); Rd.done();

    /* ---------- hills, harbour town, ships ---------- */
    function rnd(i) { var x = Math.sin(i * 91.7) * 43758.5; return x - Math.floor(x); }
    [[1050, 95, '#4d6f63', 3], [1500, 190, '#4a6a68', 11], [2200, 330, '#557480', 23]].forEach(function (L, k) {
      var n = 220, pos = [], idx = [];
      for (var i = 0; i <= n; i++) {
        var a = i / n * Math.PI * 2, s = L[3];
        var hgt = L[1] * (0.42 + 0.3 * Math.sin(a * 3 + s) + 0.18 * Math.sin(a * 7 + s * 2) + 0.1 * Math.sin(a * 17 + s) + 0.05 * Math.sin(a * 41 + s));
        var open = Math.min(1, Math.max(0, (Math.abs(Math.cos(a)) - 0.12 - k * 0) * 2.2)); // the strait stays open to the sides
        hgt = Math.max(1, hgt * (k === 2 ? 0.35 + 0.65 * open : open));
        pos.push(Math.sin(a) * L[0], -4, Math.cos(a) * L[0], Math.sin(a) * (L[0] + hgt * 1.3), hgt, Math.cos(a) * (L[0] + hgt * 1.3));
        if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
      }
      var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      scene.add(new T.Mesh(g, new T.MeshLambertMaterial({ color: L[2], side: T.DoubleSide })));
    });
    var town = batch(new T.MeshLambertMaterial({ color: '#d9d6cc' })), winPos = [];
    for (var i = 0; i < (small ? 240 : 460); i++) {
      var side = i % 2 ? 1 : -1, a = (rnd(i) - 0.5) * 1.7, rad = 850 + rnd(i + 9) * 170, x = Math.sin(a) * rad, z = side * Math.cos(a) * rad;
      if (Math.abs(x) < 34) continue;
      var bh = 7 + Math.pow(rnd(i + 3), 4) * 62, bw = 12 + rnd(i + 5) * 24;
      town.box(x, bh / 2, z, bw, bh, 14 + rnd(i + 7) * 14);
      for (var q = 0; q < 3; q++) winPos.push(x + (rnd(i * 3 + q) - 0.5) * bw, bh * (0.2 + rnd(i * 5 + q) * 0.75), z - side * 17);
    }
    town.done();
    function ship(x, z, dir, k) {
      var g = new T.Group(), s = new T.Shape(); s.moveTo(-34, -5); s.lineTo(24, -5); s.quadraticCurveTo(33, -4, 40, 0); s.lineTo(24, 5); s.lineTo(-34, 5); s.closePath();
      var hull = new T.Mesh(new T.ExtrudeGeometry(s, { depth: 6, bevelEnabled: false }).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ color: k ? '#1c4b63' : '#23313a' })); g.add(hull);
      var add = function (px, py, w, h, d, c) { var m = new T.Mesh(box, new T.MeshLambertMaterial({ color: c })); m.position.set(px, py, 0); m.scale.set(w, h, d); g.add(m); };
      add(-26, 11.5, 9, 11, 9, '#f1efe8'); add(-26, 18, 6, 3, 10, '#f1efe8'); add(-29, 20, 3, 5, 3, '#d8361b');
      ['#c9502f', '#e9e4d6', '#2d6e8c', '#d99a2b', '#e9e4d6', '#2d6e8c'].forEach(function (c, j) { add(-15 + (j % 3) * 13, 8 + (j / 3 | 0) * 4, 12, 3.8, 8.6, c); });
      g.position.set(x, 0, z); g.rotation.y = dir > 0 ? 0 : Math.PI; g.userData = { v: dir * 3.2 }; scene.add(g); return g;
    }
    var ships = [ship(-240, -70, 1, 0), ship(320, 95, -1, 1)];

    /* ---------- vehicles: lofted bodies, glass, wheels and lamps; front = +z, metres ---------- */
    // each section is [z, half width, bottom, top]; e = squareness, tp = how much the top narrows
    function loft(secs, e, tp) {
      var N = 28, pos = [], idx = [], pw = function (v) { return Math.sign(v) * Math.pow(Math.abs(v), 2 / e); };
      secs.forEach(function (c) { for (var i = 0; i < N; i++) { var a = i / N * Math.PI * 2, sy = pw(Math.sin(a)); pos.push(pw(Math.cos(a)) * c[1] * (1 - tp * (sy + 1) / 2), (c[2] + c[3]) / 2 + sy * (c[3] - c[2]) / 2, c[0]); } });
      for (var k = 0; k < secs.length - 1; k++) for (var i = 0; i < N; i++) { var a = k * N + i, b = k * N + (i + 1) % N; idx.push(a, b, a + N, b, b + N, a + N); }
      [0, secs.length - 1].forEach(function (k) { var c = secs[k], m = pos.length / 3; pos.push(0, (c[2] + c[3]) / 2, c[0]); for (var i = 0; i < N; i++) idx.push(m, k * N + i, k * N + (i + 1) % N); });
      var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
    }
    function kit() {   // collects shapes and merges them into one coloured geometry
      var P = [], Nn = [], K = [];
      return {
        add: function (g, color, m) { g = g.index ? g.toNonIndexed() : g.clone(); if (m) g.applyMatrix4(m); var c = C(color), a = g.attributes.position.array, b = g.attributes.normal.array; for (var i = 0; i < a.length; i += 3) { P.push(a[i], a[i + 1], a[i + 2]); Nn.push(b[i], b[i + 1], b[i + 2]); K.push(c.r, c.g, c.b); } return this; },
        box: function (px, py, pz, w, h, d, color, rx) { return this.add(box, color, new T.Matrix4().compose(new T.Vector3(px, py, pz), new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), rx || 0), new T.Vector3(w, h, d))); },
        done: function () { var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Nn, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); return g; }
      };
    }
    function wheel(k, px, pz, r, w) {
      var cyl = function (rad, wid, color, ox, oy, oz) { k.add(new T.CylinderGeometry(rad, rad, wid, rad > 0.1 ? 24 : 8).rotateZ(Math.PI / 2), color, new T.Matrix4().makeTranslation(px + (ox || 0), r + (oy || 0), pz + (oz || 0))); }, s = Math.sign(px);
      cyl(r * 1.18, w * 1.08, '#0b0e10'); cyl(r, w, '#16191b', s * 0.02); cyl(r * 0.68, w + 0.02, '#c9ced1', s * 0.02); cyl(r * 0.58, w + 0.03, '#33393d', s * 0.02);
      for (var i = 0; i < 5; i++) k.add(box, '#d9dde0', new T.Matrix4().makeTranslation(px + s * (0.035 + w / 2), r, pz).multiply(new T.Matrix4().makeRotationX(i * Math.PI * 0.4)).multiply(new T.Matrix4().compose(new T.Vector3(0, r * 0.31, 0), new T.Quaternion(), new T.Vector3(0.03, r * 0.6, r * 0.17))));
      cyl(r * 0.14, w + 0.08, '#d9dde0', s * 0.02);
    }
    var MODELS = {};
    (function sedan() {
      var b = kit(), g = kit(), t = kit(), l = kit();
      b.add(loft([[2.3, .56, .4, .62], [2.26, .72, .3, .7], [2.12, .83, .22, .76], [1.8, .89, .2, .82], [1.3, .91, .2, .88], [.85, .91, .2, .94], [0, .91, .2, .96], [-1, .91, .2, .98], [-1.7, .9, .21, 1.01], [-2.08, .87, .24, 1.02], [-2.24, .79, .3, .97], [-2.3, .62, .42, .84]], 4.6, .07), '#ffffff');
      b.add(loft([[.18, .52, 1.36, 1.4], [.1, .58, 1.34, 1.445], [-.3, .6, 1.36, 1.475], [-.8, .59, 1.36, 1.465], [-1.12, .55, 1.32, 1.41]], 4, .12), '#ffffff');
      [-1, 1].forEach(function (s) {
        var post = function (y0, z0, y1, z1, x0, x1, w) { var A = new T.Vector3(s * x0, y0, z0), B = new T.Vector3(s * x1, y1, z1), v = B.clone().sub(A), L = v.length(); b.add(box, '#ffffff', new T.Matrix4().compose(A.add(B).multiplyScalar(.5), new T.Quaternion().setFromUnitVectors(UP, v.normalize()), new T.Vector3(.06, L, w))); };
        post(.93, .98, 1.4, .16, .79, .6, .07); post(1.02, -1.8, 1.4, -1.06, .77, .58, .16);
        b.add(loft([[.84, .05, .97, 1.04], [.79, .09, .95, 1.07], [.7, .09, .95, 1.07]], 3, 0), '#ffffff', new T.Matrix4().makeTranslation(s * .95, 0, 0));
        t.box(s * .78, 1.19, -.42, .03, .46, .07, '#101416'); [.62, -.42, -1.32].forEach(function (z) { t.box(s * .902, .66, z, .012, .52, .014, '#22282b'); }); [-.22, -1.12].forEach(function (z) { t.box(s * .9, .82, z, .03, .03, .16, '#c3c8cb'); });
        t.box(s * .87, .24, 0, .08, .1, 2.1, '#14181a'); wheel(t, s * .765, 1.4, .33, .22); wheel(t, s * .765, -1.38, .33, .22);
        l.add(loft([[2.24, .16, .6, .68], [2.12, .2, .58, .71]], 3, 0), '#fffaf0', new T.Matrix4().makeTranslation(s * .6, 0, .03)); l.add(loft([[-2.14, .24, .7, .92], [-2.31, .23, .72, .9], [-2.35, .17, .76, .87]], 4, 0), '#d61114', new T.Matrix4().makeTranslation(s * .6, 0, 0));
      });
      g.add(loft([[1.12, .74, .86, .92], [.92, .78, .86, 1.0], [.2, .74, .86, 1.4], [-.3, .73, .86, 1.45], [-.9, .73, .86, 1.44], [-1.28, .73, .88, 1.32], [-1.84, .72, .92, 1.03]], 5, .2), '#ffffff');
      t.box(0, .5, 2.27, 1.0, .16, .08, '#14181a').box(0, .33, -2.24, 1.25, .16, .12, '#14181a').box(0, .56, -2.31, .52, .25, .03, '#22282b').box(0, .5, 2.33, .36, .15, .02, '#f7f7f2').box(0, 1.5, -.95, .03, .07, .16, '#14181a');
      l.box(0, .83, -2.33, 1.0, .035, .04, '#d61114'); l.box(0, 1.35, -1.27, .3, .025, .03, '#d61114'); t.box(0, .985, -2.2, 1.3, .02, .02, '#22282b');
      MODELS.sedan = { b: b.done(), g: g.done(), t: t.done(), l: l.done(), len: 4.6, w: .6, hy: .65, ty: .83 };
    })();
    (function kei() {
      var b = kit(), g = kit(), t = kit(), l = kit();
      b.add(loft([[1.7, .55, .36, .78], [1.66, .68, .26, .92], [1.45, .73, .2, 1.06], [1.18, .74, .2, 1.3], [.86, .74, .2, 1.72], [.55, .74, .2, 1.83], [-.4, .74, .2, 1.86], [-1.5, .74, .2, 1.84], [-1.64, .71, .24, 1.76], [-1.7, .62, .34, 1.6]], 7, .06), '#ffffff');
      [-1, 1].forEach(function (s) { [[.46, .62], [-.42, .84], [-1.18, .46]].forEach(function (w) { g.box(s * .7, 1.4, w[0], .05, .5, w[1], '#ffffff'); }); t.box(s * .742, .72, .82, .012, .95, .014, '#22282b').box(s * .742, .72, -.02, .012, .95, .014, '#22282b').box(s * .74, .98, -.7, .03, .03, 1.2, '#22282b'); b.box(s * .84, 1.14, .98, .16, .2, .1, '#ffffff'); wheel(t, s * .64, 1.08, .28, .18); wheel(t, s * .64, -1.12, .28, .18); l.box(s * .5, .74, 1.66, .26, .2, .08, '#fffaf0'); l.box(s * .64, 1.0, -1.67, .1, .42, .06, '#c80f12'); });
      g.box(0, 1.42, 1.09, 1.2, .56, .05, '#ffffff', -.66); g.box(0, 1.42, -1.67, 1.08, .46, .05, '#ffffff', .1); t.box(0, .36, 1.68, .9, .14, .08, '#14181a').box(0, .34, -1.68, 1.1, .14, .08, '#14181a').box(0, .72, -1.71, .34, .17, .02, '#f2c919').box(0, .5, 1.73, .34, .15, .02, '#f2c919');
      MODELS.kei = { b: b.done(), g: g.done(), t: t.done(), l: l.done(), len: 3.5, w: .55, hy: .74, ty: 1 };
    })();
    (function truck() {
      var b = kit(), g = kit(), t = kit(), l = kit();
      b.add(loft([[3.1, .9, .5, 1.3], [3.04, .98, .42, 1.6], [2.7, 1.0, .4, 2.2], [2.5, 1.0, .4, 2.28], [1.5, 1.0, .4, 2.3], [1.4, .97, .45, 2.24]], 8, .05), '#ffffff');
      g.box(0, 1.74, 2.86, 1.76, .74, .05, '#ffffff', -.36);
      t.box(0, 2.02, -1.0, 2.14, 2.3, 4.6, '#f4f4f0').box(0, .72, -.9, .9, .22, 4.7, '#22282b').box(0, .5, 3.09, 1.7, .2, .08, '#14181a').box(0, .5, -3.24, 2.0, .12, .1, '#22282b').box(0, .72, -3.32, .4, .2, .02, '#f7f7f2').box(0, 2.02, -3.31, .03, 2.2, .02, '#9aa2a5');
      [-1, 1].forEach(function (s) { g.box(s * .985, 1.74, 2.12, .05, .56, .82, '#ffffff'); [.9, 3.14].forEach(function (y) { t.box(s * 1.07, y, -1.0, .06, .08, 4.64, '#aab1b4'); }); [-3.3, 1.3].forEach(function (z) { t.box(s * 1.05, 2.02, z, .07, 2.3, .05, '#aab1b4'); }); [-3.31].forEach(function (z) { [-.45, .45].forEach(function (o) { t.box(s * .5 + o * .5, 1.9, z, .025, 2.0, .03, '#9aa2a5'); }); }); t.box(s * 1.2, 1.8, 2.72, .1, .42, .2, '#14181a'); wheel(t, s * .84, 2.2, .4, .25); wheel(t, s * .82, -2.0, .4, .34); l.box(s * .74, .78, 3.07, .3, .2, .08, '#fffaf0'); l.box(s * .8, .66, -3.31, .36, .14, .06, '#c80f12'); });
      MODELS.truck = { b: b.done(), g: g.done(), t: t.done(), l: l.done(), len: 6.4, w: .78, hy: .78, ty: .66 };
    })();
    (function bus() {
      var b = kit(), g = kit(), t = kit(), l = kit();
      b.add(loft([[5.6, 1.08, .5, 2.9], [5.5, 1.2, .38, 3.2], [5.2, 1.24, .34, 3.36], [0, 1.25, .34, 3.4], [-5.3, 1.24, .34, 3.36], [-5.55, 1.18, .42, 3.24]], 10, .03), '#ffffff');
      g.box(0, 2.1, 5.57, 2.2, 1.5, .08, '#ffffff', -.04); g.box(0, 2.45, -5.55, 1.9, .8, .06, '#ffffff', .03);
      [-1, 1].forEach(function (s) { g.box(s * 1.225, 2.3, -.15, .06, .92, 9.9, '#ffffff'); for (var z = -4.3; z < 4.6; z += 1.45) t.box(s * 1.26, 2.3, z, .012, .92, .05, '#1c2225'); t.box(s * 1.25, 1.5, 0, .03, .12, 10.4, '#1f6fb0').box(s * 1.25, 1.3, 0, .03, .07, 10.4, '#d2341a'); t.box(s * 1.42, 2.4, 5.5, .12, .5, .16, '#14181a'); wheel(t, s * 1.06, 3.4, .5, .3); wheel(t, s * 1.06, -3.0, .5, .34); l.box(s * .92, .86, 5.58, .36, .2, .08, '#fffaf0'); l.box(s * 1.02, 1.1, -5.56, .16, .56, .06, '#c80f12'); });
      t.box(0, 3.06, 5.6, 1.3, .24, .06, '#101416').box(0, .5, 5.58, 2, .2, .08, '#22282b').box(0, .5, -5.56, 2, .2, .08, '#22282b').box(0, .8, -5.58, .44, .22, .02, '#2f8a5b');
      MODELS.bus = { b: b.done(), g: g.done(), t: t.done(), l: l.done(), len: 11.2, w: .92, hy: .86, ty: 1.1 };
    })();

    // a small painted sky for reflections on paint and glass
    var es = new T.Scene(), em = new T.PMREMGenerator(R);
    es.add(new T.Mesh(new T.SphereGeometry(50, 32, 16), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 v;void main(){vec3 d=normalize(v);vec3 c=d.y>0.?mix(vec3(1.05,.98,.92),vec3(.34,.55,.78),pow(d.y,.55)):mix(vec3(.34,.32,.31),vec3(.09,.1,.11),pow(-d.y,.4));c+=vec3(2.6,2.3,1.9)*pow(max(dot(d,normalize(vec3(-.4,.65,-.5))),0.),60.);gl_FragColor=vec4(c,1.);}' })));
    var env = em.fromScene(es, 0.02).texture; em.dispose();
    var paintM = new T.MeshPhysicalMaterial({ side: T.DoubleSide, roughness: 0.34, metalness: 0.25, clearcoat: small ? 0 : 1, clearcoatRoughness: 0.08, envMap: env }), glassM = new T.MeshStandardMaterial({ color: '#10181d', roughness: 0.06, metalness: 0.55, envMap: env, side: T.DoubleSide }), trimM = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.2, envMap: env }), lampM = new T.MeshBasicMaterial({ vertexColors: true });

    /* ---------- traffic (keeps left, as in Japan) ---------- */
    var paint = ['#eef0ee', '#c3c9cd', '#1d2529', '#7d878c', '#1f4f7a', '#eef0ee', '#8f1f1c', '#38513f'], cars = [], lead = null, qf = new T.Quaternion().setFromAxisAngle(UP, Math.PI), q0 = new T.Quaternion();
    // the camera's own lane (x = -2.7) belongs to the lead car; big vehicles use the far side
    [[-7.4, -19, small ? 5 : 8, ['kei', 'sedan', 'sedan', 'kei']], [2.8, 21, small ? 5 : 8, ['sedan', 'sedan', 'kei', 'sedan']], [7.4, 16, small ? 5 : 8, ['bus', 'sedan', 'truck', 'kei', 'sedan', 'truck']]].forEach(function (L, n) {
      for (var i = 0; i < L[2]; i++) cars.push({ kind: L[3][i % L[3].length], x: L[0], v: L[1], u: (i + 0.15 + rnd(i * 7 + n * 31) * 0.5) / L[2], tint: L[3][i % L[3].length] === 'bus' ? '#f4f5f3' : paint[(i * 3 + n * 2) % paint.length], z: 0 });
    });
    lead = { kind: 'sedan', x: -2.7, v: -1, lead: true, tint: '#f2f3f1', z: 0 }; cars.push(lead);
    var NC = cars.length, fleet = {}, shade = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), null, NC);
    Object.keys(MODELS).forEach(function (k) {
      var m = MODELS[k], own = cars.filter(function (c) { return c.kind === k; }), set = [[m.b, paintM], [m.g, glassM], [m.t, trimM], [m.l, lampM]].map(function (p, i) { var o = new T.InstancedMesh(p[0], p[1], own.length); o.castShadow = i !== 3; o.receiveShadow = i === 2; o.frustumCulled = false; scene.add(o); return o; });
      own.forEach(function (c, i) { c.i = i; c.m = m; set[0].setColorAt(i, C(c.tint)); }); fleet[k] = set;
    });
    // number plate of the lead car
    var pc = document.createElement('canvas'); pc.width = 320; pc.height = 160; var px = pc.getContext('2d'); px.fillStyle = '#fbfbf6'; px.fillRect(0, 0, 320, 160); px.strokeStyle = px.fillStyle = '#0c5a3c'; px.lineWidth = 6; px.strokeRect(5, 5, 310, 150); px.textAlign = 'center'; px.font = '700 34px "Zen Kaku Gothic New",sans-serif'; px.fillText('北九州', 160, 48); px.font = '800 78px Overpass,sans-serif'; px.fillText('KM-DEV', 160, 128);
    var plate = new T.Mesh(new T.PlaneGeometry(0.5, 0.25), new T.MeshBasicMaterial({ map: new T.CanvasTexture(pc) })); plate.material.map.colorSpace = T.SRGBColorSpace; scene.add(plate);

    /* ---------- lights that come on at dusk ---------- */
    var cv = document.createElement('canvas'); cv.width = cv.height = 64; var cx = cv.getContext('2d'), gr = cx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.18, 'rgba(255,255,255,.75)'); gr.addColorStop(0.45, 'rgba(255,255,255,.16)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); cx.fillStyle = gr; cx.fillRect(0, 0, 64, 64);
    var glow = new T.CanvasTexture(cv);
    function points(pos, color, size) {
      var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      var m = new T.PointsMaterial({ map: glow, color: color, size: size, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0, fog: false });
      var p = new T.Points(g, m); p.frustumCulled = false; scene.add(p); return p;
    }
    var lp = [], np = [];
    for (var zz = -LEN + 20; zz < LEN; zz += 40) lp.push(-8, DECK + 10.9, zz, 8, DECK + 10.9, zz);
    for (zz = -400; zz <= 400; zz += 10) np.push(-13, cableY(zz) + 1.3, zz, 13, cableY(zz) + 1.3, zz);
    var lamps = points(lp, '#ffc98a', 11), neck = points(np, '#fff0d6', 5), wins = points(winPos, '#ffd49a', 13);
    var sc2 = document.createElement('canvas'); sc2.width = sc2.height = 64; var s2 = sc2.getContext('2d'), sg = s2.createRadialGradient(32, 32, 6, 32, 32, 32); sg.addColorStop(0, 'rgba(0,0,0,.75)'); sg.addColorStop(0.6, 'rgba(0,0,0,.45)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); s2.fillStyle = sg; s2.fillRect(0, 0, 64, 64);
    shade.material = new T.MeshBasicMaterial({ map: new T.CanvasTexture(sc2), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); shade.frustumCulled = false; scene.add(shade);
    var hl = new Float32Array(NC * 6), beams = points(hl, '#fff3dc', 4.5), tl = new Float32Array(NC * 6), tails = points(tl, '#ff3a22', 3);

    /* ---------- journey scenery: bullet train on its own viaduct, gulls, an airliner, sailing boats ---------- */
    var extra = new T.Group(); scene.add(extra);
    var V = batch(new T.MeshStandardMaterial({ color: '#c6c3b8', roughness: 0.95 })), RX = 58, RY = 33;
    V.box(RX, RY - 1, 0, 11, 2, LEN * 2); V.box(RX - 5.2, RY + 0.6, 0, 0.4, 1.3, LEN * 2); V.box(RX + 5.2, RY + 0.6, 0, 0.4, 1.3, LEN * 2);
    for (z0 = -LEN + 20; z0 < LEN; z0 += 45) { V.box(RX, 15, z0, 4.5, 32, 4); V.box(RX, 30.4, z0, 9, 2.4, 5); V.box(RX + 5, RY + 4.6, z0, 0.4, 8, 0.4); V.box(RX + 2.4, RY + 8.4, z0, 5.6, 0.25, 0.25); }
    extra.add(V.done());
    var train = new T.Group(), tb = kit(), tg = kit(), body = [[100, .25, .9, 1.5], [98.5, .8, .6, 1.9], [96, 1.25, .5, 2.3], [93, 1.5, .45, 2.8], [90, 1.62, .4, 3.4], [87, 1.68, .4, 3.75]];
    tb.add(loft(body.concat(body.slice().reverse().map(function (b) { return [-b[0], b[1], b[2], b[3]]; })), 5, .12), '#f7f8f7');
    for (z0 = -75; z0 < 100; z0 += 25) tb.box(0, 2.1, z0, 3.42, 3.2, .3, '#8b9296');
    [-1, 1].forEach(function (s) { tb.box(s * 1.67, 1.62, 0, .06, .34, 180, '#1557a8').box(s * 1.665, 1.3, 0, .06, .1, 180, '#1557a8'); for (var z = -86; z < 87; z += 2.1) if (Math.abs(((z + 200) % 25) - 0) > 1.5) tg.box(s * 1.63, 2.45, z, .08, .62, 1.35, '#ffffff'); });
    [-1, 1].forEach(function (s) { tg.box(0, 3.05, s * 91.4, 1.7, .75, 2.2, '#ffffff', s * .32); });
    train.add(new T.Mesh(tb.done(), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, envMap: env, side: T.DoubleSide })), new T.Mesh(tg.done(), glassM)); train.position.set(RX, RY, 0); extra.add(train);
    var wing = new T.BufferGeometry(); wing.setAttribute('position', new T.Float32BufferAttribute([0, 0, .22, 0, 0, -.22, .75, .16, -.06, .75, .16, -.06, .75, .16, .16, 0, 0, .22, .75, .16, .16, .75, .16, -.06, 1.7, .02, -.28], 3)); wing.computeVertexNormals();
    var gullM = new T.MeshLambertMaterial({ color: '#f6f7f6', side: T.DoubleSide, emissive: '#8c979c', emissiveIntensity: 0.35 }), gulls = [];
    for (i = 0; i < (small ? 6 : 11); i++) { var gu = new T.Group(), wl = new T.Mesh(wing, gullM), wr = new T.Mesh(wing, gullM), bd = new T.Mesh(loft([[.55, .03, -.04, .04], [.35, .11, -.1, .1], [0, .14, -.12, .11], [-.5, .06, -.04, .05], [-.7, .12, 0, .02]], 2, 0), gullM); wr.scale.x = -1; gu.add(wl, wr, bd); gu.userData = { a: rnd(i + 200) * 6.3, r: 7 + rnd(i + 210) * 13, h: rnd(i + 220) * 9, s: 0.25 + rnd(i + 230) * 0.2, wl: wl, wr: wr }; extra.add(gu); gulls.push(gu); }
    var jet = new T.Group(), jk = kit(); jk.add(loft([[19, .3, -.4, .2], [17, 1.4, -1.5, 1.2], [13, 2, -2, 2], [-10, 2, -2, 2], [-19, .4, .6, 1.8]], 2, 0), '#f3f5f5'); [-1, 1].forEach(function (s) { jk.add(box, '#cfd6d9', new T.Matrix4().makeTranslation(s * 9.5, -.8, -2).multiply(new T.Matrix4().makeRotationY(s * .5)).multiply(new T.Matrix4().makeScale(19, .4, 3.4))); jk.add(box, '#cfd6d9', new T.Matrix4().makeTranslation(s * 3.6, 1.3, -17).multiply(new T.Matrix4().makeRotationY(s * .5)).multiply(new T.Matrix4().makeScale(7, .3, 2))); }); jk.box(0, 4.4, -16.6, .4, 6, 3.4, '#1557a8', -.35);
    jet.add(new T.Mesh(jk.done(), new T.MeshLambertMaterial({ vertexColors: true, fog: false, side: T.DoubleSide })));
    var tc = document.createElement('canvas'); tc.width = 256; tc.height = 8; var tq = tc.getContext('2d'), tr = tq.createLinearGradient(0, 0, 256, 0); tr.addColorStop(0, 'rgba(255,255,255,0)'); tr.addColorStop(1, 'rgba(255,255,255,.75)'); tq.fillStyle = tr; tq.fillRect(0, 2, 256, 4); var trail = new T.Mesh(new T.PlaneGeometry(420, 5).rotateY(-Math.PI / 2), new T.MeshBasicMaterial({ map: new T.CanvasTexture(tc), transparent: true, depthWrite: false, fog: false, side: T.DoubleSide })); trail.position.z = -228; jet.add(trail); jet.rotation.y = Math.PI / 2; extra.add(jet);
    var boats = []; for (i = 0; i < 7; i++) { var bo = new T.Group(), bk = kit(), sg3 = new T.BufferGeometry(); bk.add(loft([[5, .15, .6, 1.2], [3, 1, .1, 1.2], [-3, 1.2, 0, 1.1], [-4.4, 1, .2, 1.1]], 3, 0), '#f5f4ef').box(0, 8, .4, .16, 14, .16, '#9aa2a5'); sg3.setAttribute('position', new T.Float32BufferAttribute([0, 2, .2, 0, 14.6, .3, .7, 2.2, -4.6, 0, 2, .8, 0, 12.4, .6, .5, 1.8, 4.9], 3)); sg3.computeVertexNormals(); bo.add(new T.Mesh(bk.done(), new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })), new T.Mesh(sg3, new T.MeshLambertMaterial({ color: i % 3 === 1 ? '#e8a13a' : '#ffffff', side: T.DoubleSide, emissive: '#777', emissiveIntensity: 0.3 }))); bo.position.set((i % 3 ? 1 : -1) * (110 + rnd(i + 300) * 170), 0, 260 - i * 105); bo.rotation.y = rnd(i + 310) * 6; bo.scale.setScalar(1.5); extra.add(bo); boats.push(bo); }

    /* ---------- road signs (one per milestone) ---------- */
    var signs = [];
    function setSigns(items) {
      signs.forEach(function (s) { scene.remove(s); }); signs = [];
      items.forEach(function (it) {
        var c = document.createElement('canvas'); c.width = 1024; c.height = 420; var x = c.getContext('2d'), F = 'Overpass, "Zen Kaku Gothic New", sans-serif';
        x.fillStyle = '#08694b'; x.fillRect(0, 0, 1024, 420); x.strokeStyle = '#fff'; x.lineWidth = 9; x.beginPath(); x.roundRect(16, 16, 992, 388, 30); x.stroke();
        x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.font = '700 124px ' + F; x.fillText(it.y, 62, 130);
        x.beginPath(); x.moveTo(908, 74); x.lineTo(954, 134); x.lineTo(924, 134); x.lineTo(924, 182); x.lineTo(892, 182); x.lineTo(892, 134); x.lineTo(862, 134); x.closePath(); x.fill();
        var fit = function (s, y, px, w) { do { x.font = w + ' ' + px + 'px ' + F; px -= 3; } while (x.measureText(s).width > 900); x.fillText(s, 62, y); };
        fit(it.t, 246, 88, 700); fit(it.p, 336, 54, 500);
        var tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8;
        var g = new T.Group(), face = new T.Mesh(new T.PlaneGeometry(15, 6.15), new T.MeshBasicMaterial({ map: tx })), back = new T.Mesh(new T.BoxGeometry(15.2, 6.35, 0.3), steel);
        face.position.set(3.4, DECK + 12.6, 0.2); back.position.set(3.4, DECK + 12.6, 0); g.add(face, back);
        var bar = function (px, py, w, h) { var m = new T.Mesh(box, steel); m.position.set(px, py, -0.6); m.scale.set(w, h, 0.5); m.castShadow = true; g.add(m); };
        bar(0, DECK + 11.4, 23.4, 0.5); bar(0, DECK + 13.8, 23.4, 0.5); bar(-11.6, DECK + 7.6, 0.6, 15.2); bar(11.6, DECK + 7.6, 0.6, 15.2);
        g.position.z = it.z; scene.add(g); signs.push(g);
      });
    }

    /* ---------- camera moves ---------- */
    var P = new T.Vector3(), L = new T.Vector3(), mouse = { x: 0, y: 0, sx: 0, sy: 0 };
    var mix = function (a, b, t) { return a + (b - a) * t; }, sm = function (t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
    var stops = opts.stops, night = { v: 0, to: 0 };
    function pose(view, p) {
      var tall = cam.aspect < 0.85;
      if (view === 'hero') {
        cam.fov = tall ? 58 : 40;
        P.set(mix(tall ? 250 : 214, 130, p), mix(tall ? 24 : 21, 74, p), mix(tall ? -420 : -404, -300, p));
        L.set(mix(tall ? 4 : -6, -4, p), mix(tall ? 66 : 72, 52, p), mix(tall ? -128 : -30, 0, p)); return 0.02 + p * 0.1;
      }
      if (view === 'journey') {
        var n = stops.length - 1, f = p * n, i = Math.min(n - 1, Math.floor(f)), u = f - i, z = mix(stops[i], stops[i + 1], mix(u, sm(u), 0.75)) + 37;
        cam.fov = tall ? 66 : 50;
        P.set((tall ? -3.4 : -3.9) + Math.sin(p * 9) * 0.4, DECK + 4.6, z); L.set((tall ? -2.6 : -2.6) + Math.sin(p * 7 + 1), DECK + (tall ? 8 : 9), z - 50); return 0.1 + p * 0.64;
      }
      cam.fov = tall ? 60 : 42;                                   // contact: from the other shore, morning or night like the hero
      P.set(mix(-250, -205, p), mix(13, 24, p), mix(300, 330, p)); L.set(mix(20, 10, p), tall ? 82 : mix(122, 88, p), mix(30, 60, p)); return 0.14;
    }
    function setTime(t) {
      for (var i = 0; i < KEYS.length - 2 && t > KEYS[i + 1].t; i++);
      var a = KEYS[i], b = KEYS[i + 1], u = sm((t - a.t) / (b.t - a.t));
      ['top', 'hor', 'sun', 'gnd', 'sea'].forEach(function (k) { now[k].lerpColors(a[k], b[k], u); });
      var el = mix(a.el, b.el, u) * Math.PI / 180, az = mix(a.az, b.az, u) * Math.PI / 180; now.n = mix(a.n, b.n, u);
      now.dir.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
      U.n.value = now.n; scene.fog.color.copy(now.hor); sunL.color.copy(now.sun); sunL.intensity = mix(a.li, b.li, u);
      hemi.color.copy(now.top).lerp(now.hor, 0.5); hemi.groundColor.copy(now.gnd); hemi.intensity = mix(a.hemi, b.hemi, u) * 1.25;
      red.emissive.copy(red.color); red.emissiveIntensity = 0.17 + now.n * 0.06 + night.v * 0.62;   // floodlit at night
      var on = sm((now.n - 0.12) / 0.5); lamps.material.opacity = on; neck.material.opacity = on * 0.95; wins.material.opacity = on * 0.8; beams.material.opacity = tails.material.opacity = on * 0.9;
      [lamps, neck, wins, beams, tails].forEach(function (o) { o.visible = on > 0; });
    }

    var time = 0, W = 0, H = 0;
    function size() { var w = canvas.clientWidth, h = canvas.clientHeight; if (w !== W || h !== H) { W = w; H = h; R.setSize(w, h, false); cam.aspect = w / h; } }
    var v1 = new T.Vector3(), v2 = new T.Vector3();
    function render(view, p, dt) {
      size(); if (!W) return; time += dt; U.time.value = time;
      night.v += (night.to - night.v) * Math.min(1, dt * 3.2); if (Math.abs(night.to - night.v) < 0.002 || opts.reduce) night.v = night.to; var day = pose(view, p); setTime(day + (1 - day) * night.v);
      mouse.sx += (mouse.x - mouse.sx) * 0.04; mouse.sy += (mouse.y - mouse.sy) * 0.04;
      var k = view === 'journey' ? 1.1 : 9; P.x += mouse.sx * k; P.y = Math.max(5, P.y - mouse.sy * k * 0.45);
      cam.position.copy(P); cam.lookAt(L); cam.updateProjectionMatrix(); sky.position.set(P.x, 0, P.z);
      sunL.target.position.set(0, DECK, view === 'journey' ? P.z - 60 : 120 * Math.sign(P.z)); sunL.position.copy(sunL.target.position).addScaledVector(now.dir, 320);
      var J = view === 'journey', mid = J ? P.z - 215 : 0, half = J ? 260 : LEN / 2;
      extra.visible = J; plate.visible = J; paintM.envMapIntensity = glassM.envMapIntensity = trimM.envMapIntensity = 1.05 - now.n * 0.85;
      cars.forEach(function (c, i) {
        var s = c.v < 0 ? -1 : 1, m = c.m, y = DECK + 0.2, K = 1.12;
        if (c.lead) { var to = J ? P.z - (cam.aspect < 0.85 ? 21 : 18) : LEN * 0.8; c.z = !J || Math.abs(to - c.z) > 60 ? to : c.z + (to - c.z) * Math.min(1, dt * 5); }
        else { c.d = (c.d || 0) + c.v * dt; c.z = mid - half + ((((c.u * half * 2 + c.d - (mid - half)) % (half * 2)) + half * 2) % (half * 2)); }
        M.compose(v1.set(c.x, y, c.z), s < 0 ? qf : q0, v2.set(K, K, K)); fleet[c.kind].forEach(function (o) { o.setMatrixAt(c.i, M); });
        shade.setMatrixAt(i, M.compose(v1.set(c.x, DECK + 0.23, c.z), q0, v2.set(m.w * 2 + 1.7, 1, m.len * 1.28)));
        for (var j = 0; j < 2; j++) { var o = i * 6 + j * 3; hl[o] = tl[o] = c.x + (j ? m.w : -m.w) * K; hl[o + 1] = y + m.hy * K; tl[o + 1] = y + m.ty * K; hl[o + 2] = c.z + s * (m.len / 2 * K + 0.12); tl[o + 2] = c.z - s * (m.len / 2 * K + 0.12); }
      });
      Object.keys(fleet).forEach(function (k) { fleet[k].forEach(function (o) { o.instanceMatrix.needsUpdate = true; }); }); shade.instanceMatrix.needsUpdate = beams.geometry.attributes.position.needsUpdate = tails.geometry.attributes.position.needsUpdate = true;
      if (J) {
        plate.position.set(lead.x, DECK + 0.2 + 0.56 * 1.12, lead.z + 2.34 * 1.12); plate.material.color.setScalar(1 - now.n * 0.4);
        train.position.z = P.z + 500 - ((time * 62 + 330) % 1500);
        gulls.forEach(function (g) { var d = g.userData, a = d.a + time * d.s, f = Math.sin(time * 7 * (0.8 + d.s) + d.a * 9) * (Math.sin(time * 0.7 + d.a) > -0.2 ? 0.5 : 0.08); g.position.set(26 + Math.cos(a) * d.r, DECK + 7 + d.h + Math.sin(a * 2) * 1.2, P.z - 58 + Math.sin(a) * d.r); g.rotation.set(0, -a, -0.25); d.wl.rotation.z = f; d.wr.rotation.z = -f; });
        jet.position.set(-900 + ((time * 26 + 900) % 2300), 420, P.z - 1300); trail.material.opacity = 0.8 - now.n * 0.5;
        boats.forEach(function (b, i) { b.rotation.z = Math.sin(time * 0.9 + i) * 0.06; b.position.y = Math.sin(time * 0.7 + i * 2) * 0.25; });
      }
      ships.forEach(function (s) { s.position.x += s.userData.v * dt; if (Math.abs(s.position.x) > 700) s.position.x *= -1; s.position.y = Math.sin(time * 0.6 + s.position.z) * 0.4; });
      R.render(scene, cam);
    }
    function setDark(on, now0) { night.to = on ? 1 : 0; if (now0) night.v = night.to; }
    function setTint(hex) { red.color.set(hex); U.tint.value.set(hex); }
    return { setDark: setDark, setTint: setTint, render: render, setSigns: setSigns, mouse: mouse, info: function () { return R.info.render; } };
  }
  window.Bridge = { init: init };
})();
