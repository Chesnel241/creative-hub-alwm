/* eslint-disable */
// @ts-nocheck
import * as THREE from 'three';

/** Séquence d'ouverture 3D : une Bible se dessine, ses calques se superposent, elle prend du volume puis s'ouvre.
 *  Une seule horloge (window.seek), caméra sur courbe lisse avec accélérations aux transitions, son écrit en code. */
export class SceneIntro {
  constructor(els, onNoGL) { this.els = els; this.onNoGL = onNoGL; this.T = 11; }
  start() { this.init(); }
  replay() { this.render = false; this._coverDone = false; this.t0 = performance.now(); if (this.ac) { this.stopSon(); this.startSon(); } }
  dispose() { cancelAnimationFrame(this._raf); this.stopSon(); if (this.R) this.R.dispose(); }
  init() {
    const cv = this.els.cv;
    let R; try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true }); } catch (e) { this.onNoGL(); return; }
    this.R = R; R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
    R.toneMapping = THREE.ACESFilmicToneMapping; R.outputColorSpace = THREE.SRGBColorSpace; R.setClearColor(0x0F1214, 1);
    const S = new THREE.Scene(); S.fog = new THREE.Fog(0x0F1214, 9, 22); this.S = S;
    const cam = new THREE.PerspectiveCamera(36, 1, 0.1, 60); this.cam = cam;
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    S.add(new THREE.HemisphereLight(0x9ED3C8, 0x0F1214, 0.45));
    const key = new THREE.DirectionalLight(0xFFF3E2, 2.4); key.position.set(4, 7, 6); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 6;
    Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 }); S.add(key);
    const rim = new THREE.PointLight(0x2FA396, 40, 18); rim.position.set(-4, 2.5, -3); S.add(rim);
    this.pageLight = new THREE.PointLight(0xFFF6E6, 0, 6); S.add(this.pageLight);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: 0x14191C, roughness: 0.85 }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -2.25; floor.receiveShadow = true; S.add(floor);

    const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const tex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
    this.cc = mkCanvas(600, 840); this.ctex = tex(this.cc);
    const W = 3, H = 4.2;
    const teal = new THREE.MeshStandardMaterial({ color: 0x165149, roughness: 0.55 });
    this.coverMat = new THREE.MeshStandardMaterial({ map: this.ctex, roughness: 0.5, emissive: 0x1F6F66, emissiveIntensity: 0 });
    const book = new THREE.Group(); S.add(book); this.book = book;
    this.pivot = new THREE.Group(); this.pivot.position.x = -W / 2; book.add(this.pivot);
    const cover = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.04), [teal, teal, teal, teal, this.coverMat, new THREE.MeshStandardMaterial({ color: 0x13453F, roughness: 0.6 })]);
    cover.position.x = W / 2; cover.castShadow = true; this.pivot.add(cover);
    const pageC = mkCanvas(580, 820), g = pageC.getContext('2d');
    g.fillStyle = '#F4EFE6'; g.fillRect(0, 0, 580, 820); g.fillStyle = '#1F6F66'; g.font = "800 22px 'Plus Jakarta Sans'"; g.fillText('JEAN 1 · 1', 70, 110);
    g.fillStyle = '#1E2328'; g.font = "800 50px 'Bricolage Grotesque'"; g.fillText('Au commencement', 70, 180); g.fillText('était la Parole', 70, 236);
    g.fillStyle = '#DCD3C3'; [1, .92, .97, .7, 0, .95, .88, .93, .6, 0, .9, .96, .8].forEach((w, i) => { if (w) g.fillRect(70, 290 + i * 34, 440 * w, 10); });
    const pageMat = new THREE.MeshStandardMaterial({ map: tex(pageC), roughness: 0.9 });
    this.pages = new THREE.Mesh(new THREE.BoxGeometry(W - 0.1, H - 0.12, 1), [new THREE.MeshStandardMaterial({ color: 0xE9E1D3 }), new THREE.MeshStandardMaterial({ color: 0xE9E1D3 }), new THREE.MeshStandardMaterial({ color: 0xE9E1D3 }), new THREE.MeshStandardMaterial({ color: 0xE9E1D3 }), pageMat, pageMat]);
    this.pages.position.x = 0.03; this.pages.castShadow = true; book.add(this.pages);
    this.back = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.04), teal); this.back.castShadow = true; book.add(this.back);
    this.spine = new THREE.Mesh(new THREE.BoxGeometry(0.08, H, 1), new THREE.MeshStandardMaterial({ color: 0x13453F, roughness: 0.6 })); this.spine.position.x = -W / 2; book.add(this.spine);
    this.sheets = [0, 1].map((i) => { const p = new THREE.Group(); p.position.x = -W / 2; const m = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.1, H - 0.12), new THREE.MeshStandardMaterial({ color: i ? 0xF4EFE6 : 0xEFE8DC, side: THREE.DoubleSide, roughness: 0.9 })); m.position.x = (W - 0.1) / 2 + 0.03; p.add(m); book.add(p); return p; });

    const names = ['Calque 1 · Fond', 'Calque 2 · Cadre', 'Calque 3 · Croix', 'Calque 4 · Titre'];
    this.layers = names.map((n, i) => {
      const c = mkCanvas(600, 900), x = c.getContext('2d'); x.translate(0, 60); x.scale(2, 2);
      x.fillStyle = 'rgba(31,111,102,.18)'; x.fillRect(0, 0, 300, 420); x.setLineDash([8, 6]); x.strokeStyle = '#9ED3C8'; x.lineWidth = 1.5; x.strokeRect(1, 1, 298, 418); x.setLineDash([]);
      x.fillStyle = '#1F6F66'; x.beginPath(); x.roundRect(8, -26, 120, 22, 11); x.fill(); x.fillStyle = '#F4EFE6'; x.font = "800 11px 'Plus Jakarta Sans'"; x.fillText(n, 18, -11);
      x.strokeStyle = '#9ED3C8'; x.lineCap = 'round';
      if (i === 0) { x.lineWidth = 2; x.strokeRect(20, 20, 260, 380); } if (i === 1) { x.lineWidth = 2; x.strokeRect(30, 30, 240, 360); }
      if (i === 2) { x.lineWidth = 7; x.beginPath(); x.moveTo(150, 86); x.lineTo(150, 236); x.moveTo(108, 132); x.lineTo(192, 132); x.stroke(); }
      if (i === 3) { x.lineWidth = 6; x.beginPath(); x.moveTo(80, 270); x.lineTo(220, 270); x.moveTo(100, 290); x.lineTo(200, 290); x.stroke(); }
      const m = new THREE.Mesh(new THREE.PlaneGeometry(W, W * 1.5), new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, depthWrite: false, side: THREE.DoubleSide }));
      m.position.y = 0.21; book.add(m); return m;
    });

    const rad = mkCanvas(128, 128), rg = rad.getContext('2d'), gr = rg.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,248,235,1)'); gr.addColorStop(1, 'rgba(255,248,235,0)'); rg.fillStyle = gr; rg.fillRect(0, 0, 128, 128);
    this.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(rad), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 })); book.add(this.glow);
    const bc = mkCanvas(32, 256), bx = bc.getContext('2d'), bg2 = bx.createLinearGradient(0, 256, 0, 0); bg2.addColorStop(0, 'rgba(244,239,230,.9)'); bg2.addColorStop(1, 'rgba(244,239,230,0)'); bx.fillStyle = bg2; bx.fillRect(0, 0, 32, 256);
    this.beams = [[-0.4, 0.5], [0.08, 0.32], [0.45, 0.42]].map((b) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(b[1], 5), new THREE.MeshBasicMaterial({ map: tex(bc), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 })); m.rotation.z = b[0]; m.userData.a = b[0]; book.add(m); return m; });

    const rnd = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
    this.rnd = rnd;
    const pts = (n, f) => { const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const p = f(i); a[i * 3] = p[0]; a[i * 3 + 1] = p[1]; a[i * 3 + 2] = p[2]; } const gm = new THREE.BufferGeometry(); gm.setAttribute('position', new THREE.BufferAttribute(a, 3)); return gm; };
    this.dustBase = pts(320, (i) => [-9 + rnd(i, 1) * 18, -2 + rnd(i, 2) * 7, -7 + rnd(i, 3) * 13]);
    this.dust = new THREE.Points(this.dustBase.clone(), new THREE.PointsMaterial({ color: 0xF4EFE6, size: 0.035, transparent: true, opacity: 0.55, depthWrite: false })); S.add(this.dust);
    this.sparks = new THREE.Points(pts(70, () => [0, 0, 0]), new THREE.PointsMaterial({ color: 0x9ED3C8, size: 0.06, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); book.add(this.sparks);

    const P = [[0.35, 0.2, 7.4], [-0.15, 0.1, 6.6], [5.6, 1.5, 7.4], [4.6, 1.2, 6.9], [9.6, 2.6, 5.4], [8.4, 2.2, 6.4], [5.0, 1.9, 9.6], [1.6, 2.0, 9.4], [-0.6, 2.6, 11.2]];
    const L = [[0, 0, 0], [0, 0, 0], [0, 0.2, 0.4], [0, 0.3, 0.4], [0, 0.4, 1.2], [0, 0.3, 0.9], [0, -0.2, 0], [-0.4, -0.6, 0], [-0.8, -1.3, 0]];
    this.cPos = new THREE.CatmullRomCurve3(P.map((p) => V(...p)), false, 'centripetal');
    this.cLook = new THREE.CatmullRomCurve3(L.map((p) => V(...p)), false, 'centripetal');
    this.keyT = [0, 2.1, 2.7, 4.4, 5.05, 6.5, 8.0, 8.8, 11];
    this.mono = this.monotone(this.keyT, this.keyT.map((_, i) => i / 8));
    this.tmpL = V(0, 0, 0);

    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.render = location.search.indexOf('render') >= 0;
    this.t0 = performance.now() - (reduce ? this.T * 1000 : 0);
    (window as any).seek = (s: number) => { this.render = true; this.draw(s); };
    const loop = () => { if (!this.render) this.draw((performance.now() - this.t0) / 1000); this._raf = requestAnimationFrame(loop); };
    loop();
  }

  monotone(xs, ys) {
    const n = xs.length, d = [], m = [];
    for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
    m[0] = d[0]; m[n - 1] = d[n - 2];
    for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 3 * (d[i - 1] + d[i]) / ((2 * d[i] + d[i - 1]) / d[i - 1] + (d[i] + 2 * d[i - 1]) / d[i]);
    m[0] = 0; m[n - 1] = 0;
    return (x) => {
      if (x <= xs[0]) return ys[0]; if (x >= xs[n - 1]) return ys[n - 1];
      let i = 0; while (x > xs[i + 1]) i++;
      const h = xs[i + 1] - xs[i], t = (x - xs[i]) / h, t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
    };
  }

  drawCover(t) {
    const x = this.cc.getContext('2d'), cl = (v) => Math.max(0, Math.min(1, v)), sm = (v) => { v = cl(v); return v * v * v * (v * (v * 6 - 15) + 10); }, sg = (a, b) => sm((t - a) / (b - a));
    x.setTransform(2, 0, 0, 2, 0, 0); x.fillStyle = '#1A2125'; x.fillRect(0, 0, 300, 420);
    const bez = (a, b, c, d, n) => { const o = []; for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u; o.push([v * v * v * a[0] + 3 * v * v * u * b[0] + 3 * v * u * u * c[0] + u * u * u * d[0], v * v * v * a[1] + 3 * v * v * u * b[1] + 3 * v * u * u * c[1] + u * u * u * d[1]]); } return o; };
    const part = (p, k) => { if (k <= 0) return null; let tot = 0; const ls = []; for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); ls.push(l); tot += l; } let goal = tot * k; x.beginPath(); x.moveTo(p[0][0], p[0][1]); let tip = p[0]; for (let i = 1; i < p.length; i++) { if (goal >= ls[i - 1]) { x.lineTo(p[i][0], p[i][1]); goal -= ls[i - 1]; tip = p[i]; } else { const f = goal / ls[i - 1]; tip = [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * f, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * f]; x.lineTo(tip[0], tip[1]); break; } } x.stroke(); return tip; };
    const tool = (tip, k, brush) => { if (!tip || k <= 0 || k >= 1) return; x.save(); x.translate(tip[0], tip[1]); x.rotate(-0.7); if (brush) { x.fillStyle = '#9ED3C8'; x.beginPath(); x.ellipse(0, -6, 7, 12, 0, 0, 7); x.fill(); x.fillStyle = '#F4EFE6'; x.fillRect(-4, -40, 8, 26); } else { x.fillStyle = '#F4EFE6'; x.beginPath(); x.moveTo(0, 0); x.lineTo(-5, -14); x.lineTo(5, -14); x.fill(); x.fillRect(-5, -38, 10, 22); } x.restore(); };
    x.lineCap = 'round'; x.lineJoin = 'round';
    x.strokeStyle = '#1F6F66'; x.lineWidth = 94;
    const br = [bez([-20, 110], [80, 50], [220, 170], [320, 90], 40), bez([320, 250], [210, 310], [90, 190], [-20, 250], 40), bez([-20, 390], [90, 330], [210, 450], [320, 370], 40)];
    const bk = [sg(2.55, 3.3), sg(2.8, 3.55), sg(3.05, 3.8)], btips = br.map((p, i) => part(p, bk[i]));
    const fill = sg(3.45, 3.75); if (fill > 0) { x.globalAlpha = fill; x.fillStyle = '#1F6F66'; x.fillRect(0, 0, 300, 420); x.globalAlpha = 1; }
    const ga = 0.35 * (1 - sg(4.4, 5.1)); if (ga > 0) { x.strokeStyle = 'rgba(244,239,230,' + ga + ')'; x.lineWidth = 1; const gk = sg(0.15, 1.15); [30, 150, 270].forEach((v) => part([[v, 0], [v, 420]], gk)); [40, 210, 380].forEach((v) => part([[0, v], [300, v]], sg(0.4, 1.4))); }
    if (fill < 1) { x.setLineDash([6, 5]); x.strokeStyle = 'rgba(244,239,230,' + (0.45 * (1 - fill)) + ')'; x.lineWidth = 1.5; x.strokeRect(1, 1, 298, 418); x.setLineDash([]); }
    x.strokeStyle = '#F4EFE6'; x.lineWidth = 1.6;
    const fk = sg(0.6, 1.8), ftip = part([[18, 18], [282, 18], [282, 402], [18, 402], [18, 18]], fk);
    x.lineWidth = 7; const ck = sg(1.2, 2.0); part([[150, 86], [150, 236]], cl(ck * 2)); part([[108, 132], [192, 132]], cl(ck * 2 - 1));
    x.lineWidth = 2; const c1 = sg(1.6, 2.5), c1tip = part(bez([70, 318], [115, 286], [185, 286], [230, 318], 30), c1);
    x.lineWidth = 1.4; part(bez([90, 336], [125, 314], [175, 314], [210, 336], 30), sg(1.8, 2.7));
    const ha = sg(1.55, 1.75) * (1 - sg(3.3, 3.7)); if (ha > 0) { x.globalAlpha = ha; x.strokeStyle = '#9ED3C8'; x.lineWidth = 1; x.beginPath(); x.moveTo(70, 318); x.lineTo(115, 286); x.moveTo(230, 318); x.lineTo(185, 286); x.stroke(); x.fillStyle = '#9ED3C8'; x.fillRect(111, 282, 8, 8); x.fillRect(181, 282, 8, 8); x.fillStyle = '#1A2125'; x.beginPath(); x.arc(70, 318, 4.5, 0, 7); x.arc(230, 318, 4.5, 0, 7); x.fill(); x.stroke(); x.globalAlpha = 1; }
    const tk = sg(3.3, 4.2); if (tk > 0) { x.save(); x.beginPath(); x.rect(0, 200, 52 + 196 * tk, 100); x.clip(); x.font = "800 44px 'Bricolage Grotesque'"; x.textAlign = 'center'; if (x.letterSpacing !== undefined) x.letterSpacing = '6px'; x.strokeStyle = '#F4EFE6'; x.lineWidth = 1; x.strokeText('BIBLE', 150, 282); x.globalAlpha = sg(4.2, 4.6); x.fillStyle = '#F4EFE6'; x.fillText('BIBLE', 150, 282); x.restore(); }
    const st = sg(4.35, 4.8); if (st > 0) { x.globalAlpha = st; x.fillStyle = '#F4EFE6'; x.font = "700 11px 'Plus Jakarta Sans'"; x.textAlign = 'center'; if (x.letterSpacing !== undefined) x.letterSpacing = '4px'; x.fillText('LA SAINTE PAROLE', 150, 372); x.globalAlpha = 1; x.textAlign = 'left'; if (x.letterSpacing !== undefined) x.letterSpacing = '0px'; }
    tool(ftip, fk); tool(c1tip, c1); btips.forEach((p, i) => tool(p, bk[i], true));
    this.ctex.needsUpdate = true;
  }

  draw(t) {
    const R = this.R, cv = this.els.cv; if (!R || !cv) return;
    const w = cv.clientWidth, h = cv.clientHeight; if (w && h && (this._w2 !== w || this._h2 !== h)) { this._w2 = w; this._h2 = h; R.setSize(w, h, false); this.cam.aspect = w / h; this.cam.fov = w / h < 0.9 ? 52 : 36; this.cam.updateProjectionMatrix(); }
    const cl = (v) => Math.max(0, Math.min(1, v)), sm = (v) => { v = cl(v); return v * v * v * (v * (v * 6 - 15) + 10); }, sg = (a, b) => sm((t - a) / (b - a)), gs = (c, s) => Math.exp(-Math.pow((t - c) / s, 2));
    if (t < 5.2 || !this._coverDone) { this.drawCover(Math.min(t, 5.2)); this._coverDone = t >= 5.2; }

    const u = this.mono(Math.min(t, this.T)), drift = sg(10, 13);
    const p = this.cPos.getPoint(u), l = this.cLook.getPoint(u, this.tmpL);
    p.x += Math.sin(t * 0.23) * 0.35 * drift + Math.sin(t * 0.7) * 0.03; p.y += Math.sin(t * 0.17) * 0.18 * drift; p.z += Math.sin(t * 0.31) * 0.12;
    this.cam.position.copy(p); this.cam.lookAt(l);

    const th = 0.04 + 0.4 * sg(6.6, 7.6), vol = sg(6.6, 7.2);
    this.pivot.position.z = th / 2; this.pivot.rotation.y = -sg(8.05, 10.15) * 2.8;
    this.coverMat.emissiveIntensity = 0.9 * gs(6.4, 0.18);
    this.back.position.z = -th / 2; this.back.visible = vol > 0.01; this.back.scale.set(1, 1, 1);
    this.pages.scale.z = Math.max(0.001, th - 0.07); this.pages.visible = vol > 0.01;
    this.spine.scale.z = th; this.spine.visible = vol > 0.01;
    this.sheets.forEach((s, i) => { s.visible = t > 7.9; s.position.z = th / 2 - 0.01; s.rotation.y = -sg(8.75 + i * 0.3, 10.25 + i * 0.3) * (i ? 2.46 : 2.62); });
    this.layers.forEach((m, i) => {
      const d = 4.55 + i * 0.09, k = (t - d) / 1.9; let z = 0, xo = 0, rz = 0, op = 0;
      const zi = 0.7 + i * 0.7, xi = 0.4 + i * 0.45, ri = [-0.035, 0.026, -0.017, 0.035][i];
      if (k > 0 && k < 1) { const a = sm(k / 0.22), b = sm((k - 0.68) / 0.32); z = zi * a + 0.14 * cl((k - 0.22) / 0.46) - (zi + 0.14) * b; xo = xi * (a - b); rz = ri * (a - b); op = Math.min(a, 1 - b); }
      m.position.set(xo, 0.21, th / 2 + 0.03 + z); m.rotation.z = rz; m.material.opacity = op; m.visible = op > 0.01;
    });
    const lg = sg(8.5, 9.8); this.pageLight.intensity = 2.6 * lg; this.pageLight.position.set(0.2, 0.3, th / 2 + 0.9);
    this.glow.material.opacity = 0.45 * lg; this.glow.position.set(0.1, 0.2, th / 2 + 0.15); const gsz = 2.2 + 1.6 * lg + Math.sin(t * 1.3) * 0.1; this.glow.scale.set(gsz, gsz, 1);
    this.beams.forEach((b, i) => { const k = sg(8.6 + i * 0.2, 10 + i * 0.2); b.material.opacity = 0.35 * k * (0.8 + 0.2 * Math.sin(t * 0.9 + i)); b.position.set(0.1 + Math.sin(b.userData.a) * -1.2, 0.2 + 2.4 * k, th / 2 + 0.3); b.rotation.z = b.userData.a + 0.15 * Math.sin(t * 0.25 + i); b.scale.y = 0.3 + 0.7 * k; });
    const sp = this.sparks.geometry.attributes.position, rnd = this.rnd;
    for (let i = 0; i < sp.count; i++) { const y = -1.4 + (((t - 9) * (0.35 + rnd(i, 4) * 0.4) + rnd(i, 5) * 3.6) % 3.6 + 3.6) % 3.6; sp.setXYZ(i, -1.2 + rnd(i, 6) * 2.6 + Math.sin(t + i) * 0.05, y, th / 2 + 0.1 + rnd(i, 7) * 0.8); }
    sp.needsUpdate = true; this.sparks.material.opacity = 0.9 * sg(9, 9.8);
    const dp = this.dust.geometry.attributes.position, db = this.dustBase.attributes.position;
    for (let i = 0; i < dp.count; i++) dp.setXYZ(i, db.getX(i) + Math.sin(t * 0.21 + i) * 0.25, db.getY(i) + Math.sin(t * 0.33 + i * 1.7) * 0.3, db.getZ(i));
    dp.needsUpdate = true;
    R.render(this.S, this.cam);

    const e = this.els, speed = gs(2.4, 0.2) + gs(4.75, 0.22) + gs(8.4, 0.25);
    cv.style.filter = speed > 0.08 ? 'blur(' + (2.4 * speed).toFixed(2) + 'px)' : 'none';
    if (e.flash) e.flash.style.opacity = (0.16 * gs(2.4, 0.12) + 0.16 * gs(4.75, 0.12) + 0.5 * gs(8.4, 0.16)).toFixed(3);
    if (e.bar) e.bar.style.width = (100 * cl(t / 10.5)) + '%';
    [[0, 2.3], [2.3, 4.5], [4.6, 6.5], [6.5, 8.0], [8.0, 10.3]].forEach((c, i) => { const el = e['c' + i]; if (!el) return; const k = Math.min(sg(c[0], c[0] + 0.3), 1 - sg(c[1] - 0.3, c[1])); el.style.opacity = k.toFixed(3); el.style.transform = 'translateY(' + ((1 - k) * 8).toFixed(1) + 'px)'; });
    if (e.title) { const k = sg(9.7, 10.7), br = 1 + 0.012 * Math.sin((t - 10.7) * 1.1) * sg(10.7, 11.5); e.title.style.opacity = k.toFixed(3); e.title.style.transform = 'translateY(' + ((1 - k) * 22).toFixed(1) + 'px) scale(' + br.toFixed(4) + ')'; e.title.style.pointerEvents = k > 0.5 ? 'auto' : 'none'; }
  }

  startSon() {
    const A = window.AudioContext || (window as any).webkitAudioContext; if (!A) return;
    const ac = new A(), now = ac.currentTime, tc = (performance.now() - this.t0) / 1000, at = (s) => now + Math.max(0, s - tc);
    this.ac = ac; const out = ac.createGain(); out.gain.value = 0.9; out.connect(ac.destination);
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380; const dg = ac.createGain(); dg.gain.setValueAtTime(0, now); dg.gain.linearRampToValueAtTime(0.09, now + 1.2); lp.connect(dg); dg.connect(out);
    [55, 82.4, 110.2].forEach((f, i) => { const o = ac.createOscillator(); o.type = i === 1 ? 'triangle' : 'sine'; o.frequency.value = f; o.detune.value = i * 4; o.connect(lp); o.start(now); });
    const nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), nd = nb.getChannelData(0); let s = 1; for (let i = 0; i < nd.length; i++) { s = (s * 16807) % 2147483647; nd[i] = (s / 2147483647) * 2 - 1; }
    const whoosh = (c, len, peak) => { if (c + 0.1 < tc) return; const src = ac.createBufferSource(); src.buffer = nb; const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.2; bp.frequency.setValueAtTime(300, at(c - len)); bp.frequency.exponentialRampToValueAtTime(2400, at(c)); bp.frequency.exponentialRampToValueAtTime(500, at(c + 0.4)); const gg = ac.createGain(); gg.gain.setValueAtTime(0.0001, at(c - len)); gg.gain.exponentialRampToValueAtTime(peak, at(c)); gg.gain.exponentialRampToValueAtTime(0.0001, at(c + 0.5)); src.connect(bp); bp.connect(gg); gg.connect(out); src.start(at(c - len)); src.stop(at(c + 0.6)); };
    const hit = (c, v) => { if (c < tc) return; const o = ac.createOscillator(), gg = ac.createGain(); o.frequency.setValueAtTime(90, at(c)); o.frequency.exponentialRampToValueAtTime(38, at(c + 0.5)); gg.gain.setValueAtTime(v, at(c)); gg.gain.exponentialRampToValueAtTime(0.0001, at(c + 0.9)); o.connect(gg); gg.connect(out); o.start(at(c)); o.stop(at(c + 1)); };
    [[2.4, 0.35, 0.22], [4.75, 0.4, 0.22], [8.4, 0.6, 0.3]].forEach((w) => { whoosh(w[0], w[1], w[2]); hit(w[0] + 0.05, w[2] * 1.6); });
    hit(6.4, 0.25);
    if (9.6 > tc - 4) [220, 277.18, 329.63, 440].forEach((f, i) => { const o = ac.createOscillator(), gg = ac.createGain(); o.type = 'sine'; o.frequency.value = f; gg.gain.setValueAtTime(0.0001, at(9.4)); gg.gain.exponentialRampToValueAtTime(0.045 - i * 0.006, at(10.4)); gg.gain.exponentialRampToValueAtTime(0.012, at(16)); o.connect(gg); gg.connect(out); o.start(at(9.4)); });
  }
  stopSon() { if (this.ac) { try { this.ac.close(); } catch (e) {} this.ac = null; } }

}
