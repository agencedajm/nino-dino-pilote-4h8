// Tracé des lettres : la lettre est un circuit, le doigt (ou la souris) y conduit la voiture.
const D = Math.PI / 180;
export class Trace {
  constructor(boite, donnees, o) {
    Object.assign(this, { boite, o, larg: donnees.w }); this.traits = donnees.s.map(s => { const p = []; for (let i = 0; i < s.length; i += 2) p.push([s[i], s[i + 1]]); return p; });
    this.c = document.createElement('canvas'); this.c.className = 'trace'; boite.replaceChildren(this.c); this.x = this.c.getContext('2d');
    this.i = 0; this.k = 0; this.libres = []; this.fini = false; this.appui = false; this.stylet = false; this.erreurs = 0; this.t0 = performance.now(); this.pos = [...this.traits[0][0]]; this.ang = 0;
    this.obs = new ResizeObserver(() => this.taille()); this.obs.observe(boite); this.taille();
    const c = this.c, xy = e => { const r = c.getBoundingClientRect(); return this.inv(e.clientX - r.left, e.clientY - r.top); };
    c.onpointerdown = e => { if (this.fini || o.demo) return; if (e.pointerType === 'pen') this.stylet = true; else if (this.stylet) return; e.preventDefault(); c.setPointerCapture(e.pointerId); this.pid = e.pointerId; this.tol = e.pointerType === 'mouse' ? 1.2 : 1; this.appui = true; this.bas(xy(e)); };
    c.onpointermove = e => { if (!this.appui || e.pointerId !== this.pid) return; const l = e.getCoalescedEvents?.() || []; for (const q of l.length ? l : [e]) this.bouge(xy(q)); };
    c.onpointerup = c.onpointercancel = e => { if (e.pointerId !== this.pid || !this.appui) return; this.appui = false; this.haut(); };
    const f = () => { if (this.mort) return; this.dessine(); requestAnimationFrame(f); }; f(); if (o.demo) this.demo();
  }
  arrete() { this.mort = true; this.obs.disconnect(); clearTimeout(this.minut); }
  taille() {
    const w = this.boite.clientWidth, h = this.boite.clientHeight, d = Math.min(devicePixelRatio || 1, 2); if (!w || !h) return; Object.assign(this, { w, h, d }); this.c.width = w * d; this.c.height = h * d; this.c.style.width = w + 'px'; this.c.style.height = h + 'px';
    let a = 1e9, b = -1e9, u = -60, v = 560; for (const t of this.traits) for (const [x, y] of t) { a = Math.min(a, x); b = Math.max(b, x); u = Math.min(u, y); v = Math.max(v, y); }
    const mg = 130; this.e = Math.min(w / (b - a + 2 * mg), h / (v - u + 2 * mg), .62); this.ox = w / 2 - (a + b) / 2 * this.e; this.oy = h / 2 + (u + v) / 2 * this.e; this.lr = Math.max(20 / this.e, 74); this.lr = Math.min(this.lr, 120);
  }
  pt([x, y]) { return [this.ox + x * this.e, this.oy - y * this.e]; }
  inv(x, y) { return [(x - this.ox) / this.e, (this.oy - y) / this.e]; }
  // ---- suivi de la piste
  bas(p) { if (this.o.memoire) { this.libres.push([p]); clearTimeout(this.minut); return; } const t = this.traits[this.i], c = t[this.k]; if (Math.hypot(p[0] - c[0], p[1] - c[1]) < this.lr * 2.1 * this.tol) { this.prise = true; if (t.length === 1) this.finTrait(); else this.bouge(p); } else { this.prise = false; this.appel = performance.now(); } }
  bouge(p) {
    if (this.o.memoire) { this.libres.at(-1).push(p); return; } if (!this.prise || this.fini) return;
    const t = this.traits[this.i]; let m = null, arc = 0; for (let j = this.k; j < t.length; j++) { if (j > this.k) arc += Math.hypot(t[j][0] - t[j - 1][0], t[j][1] - t[j - 1][1]); if (arc > 210) break; const d = Math.hypot(p[0] - t[j][0], p[1] - t[j][1]), c = d + arc * .16; if (!m || c < m.c) m = { c, d, j }; }
    if (m.d < this.lr * 1.15 * this.tol) { if (m.j > this.k) { const n = Math.floor(m.j / 6); if (n !== this.cran) { this.cran = n; this.o.cran?.(m.j / t.length); } } this.k = m.j; this.hors = 0; if (this.k >= t.length - 2) this.finTrait(); }
    else if (m.d > this.lr * 1.7 * this.tol) { this.hors ||= performance.now(); if (performance.now() - this.hors > 420) { this.prise = false; this.hors = 0; this.erreurs++; this.appel = performance.now(); this.o.sorti?.(this.erreurs); } }
  }
  haut() { this.prise = false; if (this.o.memoire) { const n = this.traits.length; clearTimeout(this.minut); this.minut = setTimeout(() => this.juge(), this.libres.length >= n ? 1100 : 5000); } }
  finTrait() { this.prise = false; this.i++; this.k = 0; if (this.i >= this.traits.length) { this.fini = true; this.o.fini?.(this.erreurs); } else { this.o.trait?.(); this.ang = 0; } }
  // ---- écriture de mémoire : compare la forme et le sens du geste au modèle
  juge() {
    if (this.fini || !this.libres.length) return; const ech = (t, n) => { if (t.length < 2) return Array(n).fill(t[0]); const L = [0]; for (let i = 1; i < t.length; i++) L.push(L[i - 1] + Math.hypot(t[i][0] - t[i - 1][0], t[i][1] - t[i - 1][1])); const o = []; let j = 0; for (let i = 0; i < n; i++) { const s = L.at(-1) * i / (n - 1); while (j < t.length - 2 && L[j + 1] < s) j++; const f = (s - L[j]) / (L[j + 1] - L[j] || 1); o.push([t[j][0] + (t[j + 1][0] - t[j][0]) * f, t[j][1] + (t[j + 1][1] - t[j][1]) * f]); } return o; };
    const lg = t => t.reduce((a, p, i) => i ? a + Math.hypot(p[0] - t[i - 1][0], p[1] - t[i - 1][1]) : 0, 0), M = [], E = [];
    const gm = this.traits.filter(t => lg(t) > 200), petits = this.traits.length - gm.length, tri = [...this.libres].sort((p, q) => lg(p) - lg(q)), grand = lg(tri.at(-1)), signes = tri.slice(0, -1).filter(t => lg(t) < grand * .4).slice(0, petits), ge = this.libres.filter(t => !signes.includes(t) && lg(t) > 60); if (!ge.length) { this.libres = []; return; } for (const t of gm) M.push(...t); for (const t of ge) E.push(...t);
    const N = 80, a = ech(M, N), b = ech(E, N), bb = p => { const X = p.map(q => q[0]), Y = p.map(q => q[1]); return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; }, A = bb(a), B = bb(b), ta = Math.max(A[2] - A[0], A[3] - A[1]), tb = Math.max(B[2] - B[0], B[3] - B[1]) || 1, s = Math.max(.6, Math.min(1.7, ta / tb));
    const nb = b.map(p => [(p[0] - (B[0] + B[2]) / 2) * s + (A[0] + A[2]) / 2, (p[1] - (B[1] + B[3]) / 2) * s + (A[1] + A[3]) / 2]), pr = (P, Q) => P.reduce((u, p) => u + Math.min(...Q.map(q => Math.hypot(p[0] - q[0], p[1] - q[1]))), 0) / P.length;
    // alignement dans l'ordre du geste
    const suit = nb => { const W = Array.from({ length: N }, () => Array(N).fill(1e9)); for (let i = 0; i < N; i++) for (let j = Math.max(0, i - 22); j < Math.min(N, i + 22); j++) { const d = Math.hypot(a[i][0] - nb[j][0], a[i][1] - nb[j][1]); W[i][j] = d + (i || j ? Math.min(i ? W[i - 1][j] : 1e9, j ? W[i][j - 1] : 1e9, i && j ? W[i - 1][j - 1] : 1e9) : 0); }
    return W[N - 1][N - 1] / N / ta; }; const forme = (pr(a, nb) + pr(nb, a)) / 2 / ta, geste = suit(nb), envers = suit([...nb].reverse()); this.note = { forme, geste };
    const ok = forme < .075 && geste < .19 && geste < envers && signes.length === petits; if (ok) this.fini = true; this.o.jugee?.(ok, forme < .075); if (!ok) this.montre = performance.now();
  }
  recommence() { this.libres = []; this.montre = 0; this.fini = false; }
  demo() { const v = 620; let d = performance.now() + 500; const f = () => { if (this.mort) return; const n = performance.now(); if (n > d) { const t = this.traits[this.i]; let av = v * (n - (this.av || n)) / 1000; while (av > 0 && this.k < t.length - 1) { av -= Math.hypot(t[this.k + 1][0] - t[this.k][0], t[this.k + 1][1] - t[this.k][1]); this.k++; } if (this.k >= t.length - 1) { d = n + 380; if (this.i < this.traits.length - 1) { this.i++; this.k = 0; } else { this.i++; this.k = 0; this.fini = true; setTimeout(() => !this.mort && this.o.fini?.(0), 700); return; } } } this.av = n; requestAnimationFrame(f); }; f(); }
  // ---- dessin
  ligne(t, a, b) { const x = this.x; x.beginPath(); for (let i = a; i <= b; i++) { const [u, v] = this.pt(t[i]); i > a ? x.lineTo(u, v) : x.moveTo(u, v); } if (a === b) { const [u, v] = this.pt(t[a]); x.lineTo(u + .1, v); } x.stroke(); }
  dessine() {
    const { x, w, h, d, e, o } = this, n = performance.now(); if (!w) return; x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h);
    // lignage de cahier
    for (let k = -3; k <= 4; k++) { const y = Math.round(this.oy - k * 500 * e) + .5; if (y < -4 || y > h + 4) continue; x.strokeStyle = k === 0 ? '#e8263a' : '#9cc7ee'; x.lineWidth = k === 0 ? 2.5 : 1.3; x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); }
    x.lineCap = x.lineJoin = 'round'; const L = this.lr * e, T = this.traits;
    const route = (al, plein) => { x.globalAlpha = al; for (const [c, l] of plein ? [['#1d2233', 1.24], ['#48506b', 1]] : [['#d5dbea', 1]]) { x.strokeStyle = c; x.lineWidth = L * l; for (const t of T) this.ligne(t, 0, t.length - 1); } x.setLineDash([L * .28, L * .4]); x.strokeStyle = plein ? '#ffffff' : '#8c97b5'; x.lineWidth = Math.max(2, L * .07); for (const t of T) if (t.length > 1) this.ligne(t, 0, t.length - 1); x.setLineDash([]); x.globalAlpha = 1; };
    if (!o.memoire) route(1, o.niveau !== 2); else if (this.montre) route(.55, false);
    if (!o.memoire) { x.strokeStyle = '#ffb300'; x.lineWidth = L * .72; T.forEach((t, i) => { if (i < this.i) this.ligne(t, 0, t.length - 1); else if (i === this.i && this.k > 0) this.ligne(t, 0, this.k); }); }
    else { x.strokeStyle = this.fini ? '#1ea84a' : '#1f4fd8'; x.lineWidth = Math.max(6, L * .34); for (const t of this.libres) this.ligne(t, 0, t.length - 1); }
    // départ : point vert et flèche
    const i = Math.min(this.i, T.length - 1), t = T[i];
    if (!this.fini && !this.appui && (o.memoire ? !this.libres.length : this.k < 2)) { const [u, v] = this.pt(t[0]), b = 1 + Math.sin(n / 180) * .13; x.fillStyle = '#19b34a'; x.beginPath(); x.arc(u, v, L * .34 * b, 0, 7); x.fill(); x.lineWidth = 3; x.strokeStyle = '#fff'; x.stroke(); if (t.length > 6 && !o.demo) { const [p, q] = this.pt(t[Math.min(9, t.length - 1)]), a = Math.atan2(q - v, p - u); x.save(); x.translate(u + Math.cos(a) * L * 1.15, v + Math.sin(a) * L * 1.15); x.rotate(a); x.fillStyle = '#19b34a'; x.beginPath(); x.moveTo(L * .34, 0); x.lineTo(-L * .16, -L * .3); x.lineTo(-L * .16, L * .3); x.fill(); x.stroke(); x.restore(); } }
    if (o.memoire) return;
    const c = t[Math.min(this.k, t.length - 1)], f = t[Math.min(this.k + 3, t.length - 1)], a0 = t[Math.max(this.k - 3, 0)]; this.pos[0] += (c[0] - this.pos[0]) * .4; this.pos[1] += (c[1] - this.pos[1]) * .4;
    if (t.length > 1) { let b = Math.atan2(-(f[1] - a0[1]), f[0] - a0[0]) - this.ang; b = Math.atan2(Math.sin(b), Math.cos(b)); this.ang += b * .3; }
    const [u, v] = this.pt(this.pos), z = this.appel && n - this.appel < 900 ? 1 + .25 * Math.abs(Math.sin((n - this.appel) / 90)) : 1; this.auto(u, v, this.ang, L * .021 * z);
  }
  auto(u, v, a, s) { const x = this.x; x.save(); x.translate(u, v); x.rotate(a); x.scale(s, s); const r = (X, Y, W, H, R, c) => { x.fillStyle = c; x.beginPath(); x.roundRect(X, Y, W, H, R); x.fill(); }; x.shadowColor = '#0006'; x.shadowBlur = 8; r(-34, -19, 68, 38, 15, this.o.couleur || '#e8263a'); x.shadowBlur = 0; for (const X of [-24, 12]) for (const Y of [-25, 17]) r(X, Y, 15, 8, 3, '#15171d'); r(-34, -19, 68, 38, 15, this.o.couleur || '#e8263a'); r(-32, -4, 64, 8, 2, '#ffffffcc'); r(8, -12, 11, 24, 5, '#bfe8ff'); r(-22, -11, 26, 22, 10, '#35b24a'); r(28, -14, 5, 8, 2, '#fff6c8'); r(28, 6, 5, 8, 2, '#fff6c8'); x.restore(); }
}
