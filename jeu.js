// Logique du jeu : écrans, activités, progression, sauvegarde.
import { SONS, ALIAS, MOTS, OUTILS, LIRE, ECRIRE, TEXTES } from './contenu.js';
import * as A from './sons.js';
import { Trace } from './trace.js';
import * as M from './micro.js';

const $ = s => document.querySelector(s), att = ms => new Promise(r => setTimeout(r, ms)), hz = a => a[Math.floor(Math.random() * a.length)];
const melange = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const el = (t, c = '', h = '', on) => { const e = document.createElement(t); if (c) e.className = c; if (h) e.innerHTML = h; if (on) e.onclick = on; return e; };
const P = { maison:'M12 3 2 11.5h3V21h5.5v-6h3v6H19v-9.500h3z', son:'M3 9v6h4.500L13 20V4L7.500 9zm12.500-1.500v9a5 5 0 0 0 0-9zM15.500 3v2.300a7 7 0 0 1 0 13.400V21a9.200 9.200 0 0 0 0-18z', etoile:'M12 1.800l3.100 6.600 7.100.9-5.200 5 1.300 7.200L12 18l-6.300 3.500L7 14.300l-5.200-5 7.100-.9z', cle:'M17 9V7A5 5 0 0 0 7 7v2H5v13h14V9zm-8 0V7a3 3 0 0 1 6 0v2z', droite:'M7 3l12 9-12 9z', gauche:'M17 3 5 12l12 9z', livre:'M12 5.500C9.500 3.700 5.500 3.200 2 4v15c3.500-.8 7.500-.3 10 1.500 2.500-1.800 6.500-2.300 10-1.500V4c-3.500-.8-7.500-.3-10 1.500zm-1 12.200c-2-1-4.500-1.300-7-1V5.700c2.700-.4 5.300 0 7 1.200z', crayon:'M3 17.200V21h3.800L18.300 9.500l-3.800-3.800zM21 6.800a1.200 1.200 0 0 0 0-1.700L18.900 3a1.200 1.200 0 0 0-1.700 0l-1.700 1.700 3.800 3.800z', auto:'M3 16v-4l2.500-1L8 6h7.500l3.500 5 3 1v4h-2.200a3 3 0 0 1-5.600 0H9.800a3 3 0 0 1-5.600 0zM9 8l-1.500 3h4V8zm4.300 0v3h3.700l-2.300-3z', roue:'M19.400 13a7.800 7.800 0 0 0 0-2l2.100-1.600-2-3.500-2.500 1a7.600 7.600 0 0 0-1.700-1L15 3.200h-4l-.4 2.700a7.600 7.600 0 0 0-1.700 1l-2.500-1-2 3.500L6.600 11a7.800 7.800 0 0 0 0 2l-2.200 1.600 2 3.500 2.500-1a7.600 7.600 0 0 0 1.700 1l.4 2.700h4l.4-2.700a7.600 7.600 0 0 0 1.700-1l2.500 1 2-3.500zM13 15.500a3.500 3.500 0 1 1 0-7 3.500 3.500 0 0 1 0 7z', encore:'M12 5V1L6 6.500 12 12V8a5 5 0 1 1-5 5H4a8 8 0 1 0 8-8z', ok:'M9 16.500 4.500 12 2 14.500 9 21.500 22 8l-2.500-2.500z', micro:'M12 15a3.500 3.500 0 0 0 3.500-3.500v-6a3.500 3.500 0 0 0-7 0v6A3.500 3.500 0 0 0 12 15zm6.500-3.500a6.500 6.500 0 0 1-13 0h-2a8.500 8.500 0 0 0 7.500 8.400V23h2v-3.100a8.500 8.500 0 0 0 7.500-8.400z', croix:'M19 6.400 17.600 5 12 10.600 6.400 5 5 6.400 10.600 12 5 17.600 6.400 19 12 13.400 17.600 19 19 17.600 13.400 12z', drapeau:'M5 2h2v20H5zm3 1h13l-3 5 3 5H8z' };
const ic = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const bt = (i, c, on, nom) => { const b = el('button', 'b ' + c, ic(i), () => { A.reveille(); A.fx('clic'); on(b); }); b.setAttribute('aria-label', nom); return b; };

// ---------- sauvegarde ----------
const TYPES = ['rappel', 'duel', 'miroir', 'range', 'trou', 'vrai', 'mot', 'voix', 'phrase', 'texte', 'demo', 'trace', 'memoire', 'tracemot', 'papier'];
const COUL = [['#e8263a', 0], ['#1f6fe0', 0], ['#1ea84a', 150], ['#ff8a00', 300], ['#8a4dff', 600], ['#22252e', 1000]];
const CLE = 'nino-v2', NEUF = { v: 2, lire: {}, ecrire: {}, sons: {}, cours: {}, dernier: '', pts: 0, auto: 'buggy', coul: '#e8263a', intro: 0, jours: {}, regl: { duree: 10, long: 'normale', libre: false, couleurs: true, musique: true, micro: true } };
// Une sauvegarde collée peut venir de n'importe où : on ne garde que ce qui a la forme attendue.
const borne = (x, a, b, d) => typeof x === 'number' && isFinite(x) ? Math.min(b, Math.max(a, x)) : d;
function propre(s) {
  const o = structuredClone(NEUF), r = s.regl || {}, obj = x => x && typeof x === 'object' ? Object.entries(x) : [];
  for (const m of ['lire', 'ecrire']) for (const [k, e] of obj(s[m])) if (/^\d-\d$/.test(k) && [1, 2, 3].includes(e)) o[m][k] = e;
  for (const [g, x] of obj(s.sons)) if (Object.hasOwn(SONS, g) && x) o.sons[g] = { n: borne(x.n, 0, 1e6, 0), e: borne(x.e, 0, 1, .5), d: borne(x.d, 0, 1e14, 0) };
  for (const [d, n] of obj(s.jours).slice(-400)) if (/^\d{4}-\d\d-\d\d$/.test(d)) o.jours[d] = borne(n, 0, 86400, 0);
  o.pts = Math.round(borne(s.pts, 0, 1e7, 0)); o.intro = s.intro ? 1 : 0; if (/^[a-z]{3,14}$/.test(s.auto)) o.auto = s.auto; if (COUL.some(c => c[0] === s.coul)) o.coul = s.coul;
  for (const [k, c] of obj(s.cours).slice(-8)) if (/^(lire|ecrire) \d-\d$/.test(k) && c && Array.isArray(c.f) && c.f.length < 80 && c.f.every(x => x && typeof x === 'object' && TYPES.includes(x.t)) && /^[\p{L}\d\s{}[\]":,.!?'’_-]*$/u.test(JSON.stringify(c.f)))
    o.cours[k] = { f: c.f, n: borne(c.n, 1, 80, 10), a: borne(c.a, 0, 200, 0), b: borne(c.b, 0, 200, 0), q: borne(c.q, 0, 200, 0), g: borne(c.g, 0, 1e4, 0), pn: borne(c.pn, 0, 200, 0), pz: borne(c.pz, 0, 200, 1.3), s: borne(c.s, 0, 200, 0), r: borne(c.r, 0, 80, 0) };
  if (/^(lire|ecrire) \d-\d$/.test(s.dernier)) o.dernier = s.dernier; if ([5, 10, 15].includes(r.duree)) o.regl.duree = r.duree; if (['courte', 'normale', 'longue'].includes(r.long)) o.regl.long = r.long; for (const k of ['libre', 'couleurs', 'musique', 'micro']) if (typeof r[k] === 'boolean') o.regl[k] = r[k]; return o;
}
let E = structuredClone(NEUF); try { const s = JSON.parse(localStorage.getItem(CLE)); if (s?.v === 2) E = propre(s); } catch { }
const sauveOK = () => { garde(); try { return !!localStorage.getItem(CLE); } catch { return false; } };
const jauge = c => Math.round(Math.max(.06, Math.min(.96, 1 - c.f.length / Math.max(c.n, c.f.length + 1))) * 100); // part de la course déjà faite
const garde = () => { try { localStorage.setItem(CLE, JSON.stringify(E)); } catch { } };
const total = () => [...Object.values(E.lire), ...Object.values(E.ecrire)].reduce((a, b) => a + b, 0);
A.reglage.musique = E.regl.musique;

// ---------- écriture phonétique ----------
const norme = t => { t = t.replace(/_$/, ''); if (SONS[t]) return t; if (ALIAS[t]) return ALIAS[t]; if (t.includes(':')) return norme(t.split(':')[1]); return t; };
const vu = t => t.replace(/_$/, '').split(':')[0];
const gr = c => c.split(/[.\-]/), sonne = c => gr(c).filter(t => !t.endsWith('_'));
const api = c => sonne(c).map(t => SONS[norme(t)]?.[0] || '').join('');
const kG = g => 'G:' + (SONS[norme(g)]?.[0] || ({ q: 'k', y: 'i' })[g] || '?'), kS = c => 'S:' + api(c), kW = w => 'W:' + w, kV = k => 'V:' + k;
let IM; const image = (n, s) => { if (n === '@nino') return `<img src="nino.webp" alt="" style="width:${s};height:${s};object-fit:contain">`; const i = IM.n.indexOf(n), c = i % IM.c, l = Math.floor(i / IM.c); return `<span class="im" style="--s:${s};background-position:calc(var(--s)*-${c}) calc(var(--s)*-${l})"></span>`; };
const lettres = (c, sil = true) => c.split('-').map(s => `<span class="syl">${s.split('.').map(t => `<span class="gr${t.endsWith('_') ? ' mu' : ''}${vu(t).length > 1 && !t.endsWith('_') ? ' eq' : ''}">${vu(t)}</span>`).join('')}</span>`).join('');

// ---------- fête 2D ----------
const fc = $('#fete'), fx = fc.getContext('2d'); let conf = [];
function fete(n = 120, x = .5, y = .4, f = 1) { if (matchMedia('(prefers-reduced-motion:reduce)').matches) n /= 5; const W = innerWidth, H = innerHeight; for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = (4 + Math.random() * 13) * f; conf.push({ x: x * W, y: y * H, a: Math.cos(a) * v, b: Math.sin(a) * v - 7 * f, r: Math.random() * 6, w: 7 + Math.random() * 9, c: hz(['#e8263a', '#ffc928', '#1ea84a', '#1f8fe0', '#ff7ac0', '#ffffff', '#8a4dff']), e: Math.random() < .3, v: 1 }); } if (conf.length === n || !fete.on) { fete.on = 1; peint(); } }
let pT = 0; function peint(n) { const k = Math.min(4, ((n || 0) - pT) / 16.7 || 1); pT = n || 0; const d = Math.min(devicePixelRatio || 1, 1.5), W = innerWidth, H = innerHeight; if (fc.width !== Math.round(W * d) || fc.height !== Math.round(H * d)) { fc.width = Math.round(W * d); fc.height = Math.round(H * d); } fx.setTransform(d, 0, 0, d, 0, 0); fx.clearRect(0, 0, W, H); conf = conf.filter(p => p.y < H + 30 && p.v > 0); for (const p of conf) { p.b += .34 * k; p.a *= 1 - .015 * k; p.b *= 1 - .015 * k; p.x += p.a * k; p.y += p.b * k; p.r += .12 * k; p.v -= .0085 * k; fx.save(); fx.globalAlpha = Math.min(1, p.v * 3); fx.translate(p.x, p.y); fx.rotate(p.r); fx.fillStyle = p.c; if (p.e) { fx.scale(p.w / 12, p.w / 12); fx.fillStyle = '#ffc928'; fx.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? 5 : 12; fx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } fx.fill(); } else fx.fillRect(-p.w / 2, -p.w / 3 * Math.abs(Math.cos(p.r * 2)), p.w, p.w * .66 * Math.abs(Math.cos(p.r * 2))); fx.restore(); } if (conf.length) requestAnimationFrame(peint); else { fete.on = 0; fx.clearRect(0, 0, W, H); } }

// ---------- 3D (le jeu marche aussi sans) ----------
const RIEN = new Proxy({}, { get: (t, k) => k in t ? t[k] : k === 'roule' ? () => att(700) : () => { }, set: (t, k, v) => (t[k] = v, true) });
let S = RIEN;
const cadre = () => { const W = innerWidth, H = innerHeight, p = $('#pan'), la = p.classList.contains('la'), t = 66; if (!la) { const b = document.body.dataset.vue === 'accueil' ? .72 : document.body.dataset.vue === 'carte' ? .62 : .86; S.panneau({ x: 0, y: t, w: W, h: H * b - t }); return; } if (p.classList.contains('trc') && W > H) S.panneau({ x: 0, y: t, w: W - p.offsetWidth - 20, h: H - t }); else S.panneau({ x: 0, y: t, w: W, h: H - t - p.offsetHeight - 12 }); };
addEventListener('resize', cadre);
A.auRetour(() => { if (document.body.dataset.vue === 'jeu' && $('#pan').classList.contains('la')) redis(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) M.coupe(); });
const pan = (oui, trc = false) => { const p = $('#pan'); if (oui) { p.classList.toggle('trc', trc); for (const c of conf) c.v = Math.min(c.v, .22); } // la fête s'éteint avant la question
   p.classList.toggle('la', oui); if (oui) ajuste($('#zone')); cadre(); };

// ---------- ajustement ----------
// Mesure ce qui est affiché. Si un mot ou un bouton dépasse, tout le contenu rétrécit juste assez pour tenir.
const DEDANS = { zone: 'button:not(#oreille),.gr,.im,.cases i,.papier,.info', acc: 'button,.monde,h1,.prix,.essai,.grand,.nivs' };
function ajuste(c) {
  if (c.classList.contains('t')) { c.style.zoom = ''; return; } c.style.zoom = ''; c.classList.remove('bas');
  const cadre = c.getBoundingClientRect(), mesure = () => { const L = [...c.querySelectorAll(DEDANS[c.id])].map(e => e.getBoundingClientRect()).filter(r => r.width > 0 && r.height > 0); return L.length && { L, g: Math.min(...L.map(r => r.left)), d: Math.max(...L.map(r => r.right)), h: Math.min(...L.map(r => r.top)), b: Math.max(...L.map(r => r.bottom)) }; };
  let m = mesure(); if (!m || !cadre.width) return; const o = c.id === 'zone' && c.querySelector('#oreille:not([hidden])')?.getBoundingClientRect(); if (o && m.L.some(r => r.left < o.right + 4 && r.top < o.bottom + 2 && r.bottom > o.top)) { c.classList.add('bas'); m = mesure(); }
  for (let z = 1, k = 0; k < 6; k++) { const haut = cadre.top + (c.classList.contains('bas') ? 76 * z : 5), q = Math.min(1, (cadre.width - 14) / (m.d - m.g), (cadre.bottom - haut - 9) / (m.b - m.h)), sort = m.g < cadre.left + 5 || m.d > cadre.right - 5 || m.h < haut - 1 || m.b > cadre.bottom - 7; if (!sort) break; z *= Math.min(q, .97); c.style.zoom = z; m = mesure(); }
}
for (const id of ['zone', 'acc']) { const c = document.getElementById(id), f = () => ajuste(c); new MutationObserver(f).observe(c, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] }); addEventListener('resize', f); document.fonts?.ready.then(f); }

// ---------- écrans ----------
let tour = 0, mode = 'lire', mondesVus = new Set();
const nouveau = () => { M.coupe(); return ++tour; }; // tout ce qui était en cours s'arrête, micro compris
const vue = v => { document.body.dataset.vue = v; $('#acc').hidden = !['accueil', 'carte', 'garage', 'fin', 'pause', 'essai'].includes(v); $('#haut').hidden = v !== 'jeu'; pan(false); cadre(); };
const pages = m => m === 'lire' ? LIRE : ECRIRE;
const plat = m => pages(m).flatMap((w, i) => w.niveaux.map((n, j) => `${i}-${j}`));
const ouvert = (m, k) => { const L = plat(m), i = L.indexOf(k); return E.regl.libre || i <= 0 || k.endsWith('-0') || E[m][L[i - 1]] > 0; };
const courantNiv = m => plat(m).find(k => !E[m][k]) || plat(m).at(-1);

function accueil(parle = true) {
  nouveau(); A.tais(); vue('accueil'); const [i] = courantNiv('lire').split('-').map(Number); monde(LIRE[i].decor, 1, i, 1); S.triste = false; S.situe('accueil'); A.musique(true);
  const a = $('#acc'); a.replaceChildren(el('h1', 'titan', 'Nino<span>le dino pilote</span>'));
  const d = el('div'), u = el('div', 'duo'); for (const [m, n, c, p] of [['lire', 'Lire', 'r', 'livre'], ['ecrire', 'Écrire', 'bl', 'crayon']]) { const b = el('button', 'b titan ' + c, ic(p) + n, () => { A.reveille(); A.fx('clic'); mode = m; carte(); }); u.append(b); }
  const re = reprise(); if (re) { const b = el('button', 'b v titan cont', ic('droite') + 'Continuer' + (re.c ? `<i class="jau"><i style="width:${jauge(re.c)}%"></i></i>` : ''), () => { A.reveille(); A.fx('clic'); mode = re.m; lance(re.i, re.j); }); d.append(b); }
  const g = el('div', 'bas'); g.append(bt('auto', 'j', () => garage(), 'Garage')); const e = el('div', 'prix', ic('etoile') + total()); g.append(e);
  const r = bt('roue', 'anneau', () => { }, 'Espace adulte, appuyer trois secondes'); let h, p = 0; const stop = () => { clearInterval(h); p = 0; r.style.setProperty('--p', 0); };
  r.onpointerdown = () => { stop(); h = setInterval(() => { p += 3.4; r.style.setProperty('--p', p); if (p >= 100) { stop(); adulte(); } }, 80); }; r.onpointerup = r.onpointerleave = r.onpointercancel = stop; r.oncontextmenu = v => v.preventDefault(); r.onkeydown = v => { if (v.key === 'Enter') adulte(); };
  g.append(r); d.append(u, g); d.style.cssText = 'width:100%;display:grid;justify-items:center'; a.append(d); if (parle) { S.exprime('coucou', 2.4); A.dis(kV(hz(['salut1', 'salut2'])), 150, kV('choix')); }
}
// Où reprendre : la course laissée en plan, sinon le prochain niveau
function reprise() {
  const [m, k] = E.dernier.split(' '), c = E.cours[E.dernier]; if (!m || !plat(m).includes(k)) { const x = Object.keys(E.lire).length ? 'lire' : Object.keys(E.ecrire).length ? 'ecrire' : ''; if (!x) return null; const [i, j] = courantNiv(x).split('-').map(Number); return { m: x, i, j }; }
  const [i, j] = (c ? k : courantNiv(m)).split('-').map(Number); return { m, i, j, c: c || E.cours[`${m} ${i}-${j}`] };
}
let mondeK = ''; const monde = (nom, n, i, graine) => { const k = nom + n + graine; if (k === mondeK) return; mondeK = k; S.construit(nom, n, graine, i); };

function carte(i) {
  nouveau(); A.tais(); vue('carte'); const L = pages(mode), cur = courantNiv(mode); i ??= Number(cur.split('-')[0]); monde(L[i].decor, 1, i, i + 2); S.situe('accueil'); A.musique(true);
  const a = $('#acc'), n = el('div', 'nav'), g = bt('gauche', '', () => carte(i - 1), 'Monde précédent'), d = bt('droite', '', () => carte(i + 1), 'Monde suivant'); g.style.visibility = i ? '' : 'hidden'; d.style.visibility = i < L.length - 1 ? '' : 'hidden'; n.append(g, el('div', 'monde titan', L[i].nom), d);
  const N = el('div', 'nivs'); L[i].niveaux.forEach((v, j) => {
    const k = `${i}-${j}`, o = ouvert(mode, k), e = E[mode][k] || 0, w = v.boss ? [] : v.titre ? v.titre.split(' ') : v.lettres || [], b = el('button', `niv ${e ? 'fait' : ''} ${k === cur && o ? 'ici' : ''} ${o ? '' : 'clos'} ${mode === 'ecrire' ? 'cu' : ''} ${w.join('').length > 5 ? 'pt' : ''}`, `<span class="o">${!o ? ic('cle') : w.length ? w.join(w.join(' ').length > 6 ? '<br>' : ' ') : v.boss ? '<img src="zigzag.webp" alt="">' : ic('crayon')}</span>${E.cours[mode + ' ' + k] ? `<i class="jau"><i style="width:${jauge(E.cours[mode + ' ' + k])}%"></i></i>` : ''}<span class="et3">${[1, 2, 3].map(x => ic('etoile').replace('<svg', `<svg class="${e >= x ? 'p' : ''}"`)).join('')}</span>`, () => { A.reveille(); A.fx('clic'); lance(i, j); });
    b.setAttribute('aria-label', `Niveau ${j + 1}`); b.disabled = !o; N.append(b);
  });
  const b = el('div', 'bas'); b.append(bt('maison', '', () => accueil(), 'Accueil'), bt('auto', 'j', () => garage(), 'Garage')); const z = el('div'); z.style.cssText = 'display:grid;justify-items:center;width:100%'; z.append(N, b); a.replaceChildren(n, z);
}

async function garage(i) {
  const { AUTOS } = await mod3d; nouveau(); A.tais(); vue('garage'); i ??= Math.max(0, AUTOS.findIndex(a => a.id === E.auto)); const a = AUTOS[i], t = total(), ok = t >= a.etoiles; await S.voiture(a.id, E.coul); S.situe('garage'); A.musique(true);
  const n = el('div', 'nav'), g = bt('gauche', '', () => garage((i + AUTOS.length - 1) % AUTOS.length), 'Voiture précédente'), d = bt('droite', '', () => garage((i + 1) % AUTOS.length), 'Voiture suivante'); n.append(g, el('div', 'monde titan', 'Garage'), d);
  const z = el('div'); z.style.cssText = 'display:grid;justify-items:center;gap:16px'; const p = el('div', 'pastilles');
  for (const [c, x] of COUL) { const o = E.pts >= x, b = el('button', c === E.coul ? 'on' : '', o ? '' : ic('cle').replace('<svg', '<svg width="22" fill="#fff"'), () => { if (!o) { A.fx('non'); return; } E.coul = c; garde(); A.fx('pop'); garage(i); }); b.style.background = c; b.setAttribute('aria-label', o ? 'Couleur' : `Couleur à ${x} points`); p.append(b); }
  const b = el('div', 'bas'); b.style.margin = 0; b.append(bt('maison', '', async () => { await S.voiture(E.auto, E.coul); accueil(false); }, 'Accueil')); if (ok) b.append(bt('ok', 'v', () => { E.auto = a.id; garde(); A.fx('fanfare'); S.exprime('joie', 2); fete(90); setTimeout(() => carte(), 1300); }, 'Choisir')); else b.append(el('div', 'prix', ic('cle') + `${t} / ${a.etoiles}` + ic('etoile')));
  z.append(p, b); $('#acc').replaceChildren(n, z); if (!garage.dit) { garage.dit = 1; A.dis(kV('garage')); }
}

// ---------- essai du micro ----------
// Fait une fois, avec un adulte, avant la première course. L'enfant ne tombe jamais sur un micro qui n'a pas été essayé.
function essai(suite) {
  const t = nouveau(); A.tais(); vue('essai'); S.situe('accueil'); A.musique(false);
  const c = el('div', 'essai'), p = el('p'), leg = el('p', 'leg'), sans = el('button', 'b long', 'Jouer sans micro', () => { A.reveille(); A.fx('clic'); if (M.connu() !== 'ok') M.note('non'); suite(); }); let refus = 0, vide = 0, actif = false;
  const mic = bt('micro', 'r mic', async () => {
    if (actif) { M.termine(); return; } actif = true; A.tais(); mic.style.opacity = .6; const r = await M.entend('', false, { libre: true, montre: x => { p.textContent = x; }, signe: x => { mic.style.opacity = ''; mic.classList.add('on'); mic.classList.toggle('entend', x === 'entend'); p.textContent = 'Je t\'écoute...'; } });
    actif = false; mic.style.opacity = ''; mic.classList.remove('on', 'entend'); if (t !== tour) return;
    if (r.ok) { M.note('ok'); mic.disabled = sans.disabled = true; fete(90); A.fx('gagne'); S.exprime('joie', 2); await A.dis(150, kV('mic2'), 300); if (t === tour) suite(); return; }
    if (r.refus) { if (++refus >= 2 || M.absent) return ferme(); p.textContent = 'Le micro est encore fermé.'; leg.textContent = 'Acceptez la demande du navigateur, puis appuyez encore sur le bouton rouge.'; return; }
    p.textContent = 'Je n\'ai rien entendu.'; leg.textContent = ++vide > 1 ? 'Vérifiez que le bon micro est choisi dans le navigateur et que rien ne le coupe.' : 'Rapproche-toi et parle bien fort.'; A.dis(kV('sourd'));
  }, 'Essayer le micro');
  const ferme = () => { M.note('non'); mic.hidden = true; p.textContent = 'Ici, le micro est bloqué.'; leg.textContent = 'Autorisez le micro dans les réglages du navigateur, ou ouvrez le jeu dans Chrome ou Safari. Le jeu marche aussi sans. L\'enfant lit tout haut, puis il écoute trois réponses et retrouve la sienne.'; sans.lastChild.textContent = 'Continuer'; };
  p.textContent = 'Dis « Bonjour Nino ! »'; leg.textContent = 'Pour l\'adulte. Appuyez sur le bouton rouge et acceptez le micro.'; c.append(p, mic, leg, sans); $('#acc').replaceChildren(el('div', 'monde titan', 'Nino veut t\'entendre'), c); if (M.absent) ferme(); else A.dis(kV('mic1'));
}

// ---------- histoire ----------
// Joue une suite de répliques sous-titrées. L'enfant peut passer d'un toucher.
async function scene(suite, t) {
  const h = $('#hist'), p = el('p'), f = el('img'); f.alt = ''; let saute = false, ok; const passe = new Promise(r => ok = r); h.hidden = false; h.replaceChildren(f, p, bt('droite', 'v', () => { saute = true; A.tais(); ok(); }, 'Passer'));
  for (const [k, avant, reste = 180] of suite) { if (saute || t !== tour) break; avant?.(); if (k) { const z = /^(z|nargue|rate)/.test(k); f.src = z ? 'zigzag.webp' : 'nino.webp'; f.hidden = false; p.textContent = TEXTES[k]; p.hidden = false; await Promise.race([A.dis(kV(k)), passe]); } else { p.hidden = f.hidden = true; } if (saute || t !== tour) break; await Promise.race([att(reste), passe]); }
  h.hidden = true; return t === tour;
}
async function histoire() {
  const t = nouveau(); vue('histoire'); monde('plage', 1, 0, 1); A.musique(false);
  await scene([
    ['h1', () => { S.situe('histoire2'); S.exprime('coucou', 3); }],
    ['h2', () => { S.situe('histoire1'); setTimeout(() => A.fx('rugit'), 500); setTimeout(() => { if (t !== tour) return; A.fx('boum'); S.eruption([...'abcdefghijklmnopqrstuvwxyzéèouchan']); }, 2600); }, 900],
    ['z0', () => { S.situe('histoire3'); S.zig('ruse', 9); }],
    ['h3', () => { S.situe('histoire2'); S.exprime('joie', 7); }, 300],
  ], t); S.triste = false; if (t !== tour) return; E.intro = 1; garde(); accueil();
}

// ---------- plan d'un niveau ----------
const force = g => { const s = E.sons[g]; return s ? s.e : .4; };
const maj = (g, ok, p = .3) => { g = norme(g); if (!SONS[g]) return; const s = E.sons[g] ||= { n: 0, e: .5 }; s.n++; s.e += ((ok ? 1 : 0) - s.e) * p; s.d = Date.now(); };
// Distracteurs sûrs : jamais une autre écriture possible du même son
const PIEGES = { ou: ['on', 'oi'], oi: ['ou', 'on'], on: ['ou', 'an'], an: ['on', 'in'], en: ['on', 'in'], in: ['on', 'an'], ain: ['on', 'ou'], ch: ['j', 's'], r: ['l', 'n'], l: ['r', 'b'], b: ['d', 'p'], d: ['b', 't'], p: ['b', 't'], t: ['d', 'f'], c: ['g', 't'], g: ['c', 'd'], k: ['g', 'd'], f: ['v', 't'], v: ['f', 'n'], j: ['ch', 'd'], s: ['ch', 'f'], z: ['j', 'v'], m: ['n', 'l'], n: ['m', 'r'], au: ['ou', 'an'], eau: ['ou', 'on'], ai: ['oi', 'ou'], 'è': ['o', 'u'], 'ê': ['o', 'a'], eu: ['ou', 'u'], gn: ['n', 'g'], ill: ['l', 'r'], ph: ['p', 'v'], qu: ['g', 'p'], gu: ['c', 'd'], 's:z': ['ch', 'r'], 'c:s': ['t', 'g'], 'g:j': ['c', 'b'] };
const VOY = /^(a|e|i|o|u|y|é|è|ê|â|ô|û|ou|oi|on|an|en|in|ain|au|eau|ai|ei|eu|œu|om|am|em)$/;
// Le coup de Zigzag : deux lettres inversées, sinon un son confondu
function piege(code, foc) {
  const Y = code.split('-').map(x => x.split('.')), C = []; Y.forEach((y, k) => { for (let i = 0; i < y.length; i++) { const [a, b, c] = [y[i], y[i + 1], y[i + 2]]; if (!VOY.test(a) && /^[rl]$/.test(b) && c && VOY.test(c)) C.push([k, i + 1]); else if (VOY.test(a) && /^[rl]$/.test(b)) C.push([k, i]); } });
  const cp = () => Y.map(y => [...y]), out = Z => Z.map(y => y.join('.')).join('-'); if (C.length && (Math.random() < .75 || !foc)) { const [k, i] = hz(C), Z = cp(); [Z[k][i], Z[k][i + 1]] = [Z[k][i + 1], Z[k][i]]; return out(Z); }
  const F = []; Y.forEach((y, k) => y.forEach((g, i) => { if (!g.endsWith('_') && PIEGES[norme(g)]) F.push([k, i, foc?.includes(norme(g)) ? 0 : 1]); })); F.sort((a, b) => a[2] - b[2] || Math.random() - .5); if (F.length) { const [k, i] = F[0], Z = cp(); Z[k][i] = PIEGES[norme(Z[k][i])][0]; return out(Z); } const Z = cp(); [Z[0][0], Z[0][1]] = [Z[0][1], Z[0][0]]; return out(Z);
}
const a1 = (c, F) => gr(c).some(g => !g.endsWith('_') && F.includes(norme(g)));
function planLire(i, j) {
  const n = LIRE[i].niveaux[j], F = n.foc, L = E.regl.long, or = melange(n.or.map(x => x.split(' '))), M = melange(n.mots), MF = [...M.filter(w => a1(MOTS[w].code, F)), ...M.filter(w => !a1(MOTS[w].code, F))]; let im = 0; const mot = () => M[im++ % M.length];
  const ser = q => { const s = or[q % or.length]; return { t: 'miroir', L: s, s: hz(s) }; }, court = M.filter(w => sonne(MOTS[w].code).length <= 6), rg = q => { const w = court[(q + 2) % court.length]; return w ? { t: 'range', w, c: MOTS[w].code } : { t: 'range', c: hz(or[q % or.length].filter(x => gr(x).length > 2)) || or[0][0] }; };
  const tr = q => ({ t: 'trou', w: MF[q % MF.length], F }), vr = () => ({ t: 'vrai', w: mot(), F }), vx = () => ({ t: 'voix', w: mot() }), ph = melange(n.ph || []), carte = n.duel ? { t: 'duel', a: n.duel } : { t: 'rappel', L: i === 0 ? or[0] : F.slice(0, 3), syl: i === 0 };
  let P = [carte, ser(0), ser(1), vr(), rg(0), vx(), tr(0), ser(2), vr(), vx(), rg(1), tr(1), { t: 'mot', w: mot(), i, j }, vx(), vr()]; if (L === 'courte') P = P.filter((x, k) => ![2, 8, 10, 11, 14].includes(k)); if (L === 'longue') P.push(vx(), rg(2), tr(2), vr());
  const T = (n.textes || []).map(x => ({ t: 'texte', tx: x.t, q: x.q, r: x.r })); if (ph[0]) P.push({ t: 'phrase', p: ph[0][0], r: ph[0][1], i }); if (ph[1] && !T.length) P.push({ t: 'voix', p: ph[1][0] }); if (ph[2] && L === 'longue') P.push({ t: 'phrase', p: ph[2][0], r: ph[2][1], i }); if (T.length) P = [...P.filter((x, k) => ![7, 11, 12, 14].includes(k)), ...T]; return P;
}
function planEcrire(i, j) {
  const n = ECRIRE[i].niveaux[j], c = E.regl.long === 'courte', P = []; for (const l of n.lettres) P.push({ t: 'demo', l }, { t: 'trace', l, n: 1 }, { t: 'memoire', l });
  for (const s of melange(n.syl).slice(0, 2)) P.push({ t: 'range', c: s, cu: true }); const m = melange(n.mots); for (const w of m.slice(0, c ? 2 : 4)) P.push({ t: 'range', w, c: MOTS[w].code, cu: true }); for (const w of m.slice(0, n.lettres.length ? 1 : 2)) P.push({ t: 'tracemot', w }); P.push({ t: 'papier', l: m[0] || n.lettres.join(' ') }); return P;
}

// ---------- déroulé ----------
let serie = 0, seance = { t: 0, pauses: 0 }, redis = () => { };
async function lance(i, j) {
  const ck = `${mode} ${i}-${j}`, C = E.cours[ck], t = nouveau(), L = pages(mode), w = L[i], plan = C ? C.f : mode === 'lire' ? planLire(i, j) : planEcrire(i, j), N = C ? C.n : plan.length, lit = mode === 'lire'; A.musique(false); await S.voiture(E.auto, E.coul); if (t !== tour) return; mondeK = ''; monde(w.decor, N, i, i * 10 + j + 3); serie = 0;
  E.dernier = ck; garde(); if (lit && j === 0 && !C && !mondesVus.has(i)) { mondesVus.add(i); vue('histoire'); S.vaAu(0); S.situe('defi'); const ok = await scene([['zm' + (i + 1), () => S.zig('ruse', 6)], ['m' + (i + 1), () => { S.situe('course'); S.exprime('joie', 1.5); }]], t); if (!ok) return; }
  vue('jeu'); S.situe('course'); S.vaAu(C && S.arrets ? Math.min(C.r, S.arrets.length - 2) : 0); S.ecart = 7;
  const h = $('#haut'), car = (c, k) => `<i class="${k}">${ic('auto').replace('<svg', `<svg fill="${c}" stroke="#fff" stroke-width=".9"`)}</i>`, ro = el('div', '', `<b>${ic('drapeau').replace('<svg', '<svg fill="#fff" stroke="#1d2233" stroke-width="1.2"')}</b>${car('#8a4be0', 'zz')}${car(E.coul, 'nn')}`), pt = el('div', '', ic('etoile') + `<span>${E.pts}</span>`); ro.id = 'route'; pt.id = 'pts'; h.replaceChildren(bt('maison', '', () => { finTrace(); carte(i); }, 'Quitter la course'), ro, pt); const ch = ro.querySelector('.nn'), zh = ro.querySelector('.zz');
  let bons = C?.b || 0, notes = C?.q || 0, gain = C?.g || 0, pn = C?.pn || 0, pz = C ? C.pz : 1.3, devant = pn >= pz, fait = C?.a || 0; serie = C?.s || 0; const file = [...plan], tot = N, place = () => { ch.style.left = 4 + 92 * Math.min(1, pn / tot) + '%'; zh.style.left = 4 + 92 * Math.min(1, pz / tot) + '%'; S.ecart = Math.max(-8, Math.min(9, (pz - pn) * 5)); }; place(); await att(350);
  // Enregistre la course après chaque réponse : fermer la page ne fait perdre que l'exercice en cours.
  const note = r => { delete E.cours[ck]; E.cours[ck] = { f: [...file], n: tot, a: fait, b: bons, q: notes, g: gain, pn, pz, s: serie, r }; for (const k of Object.keys(E.cours).slice(0, -6)) delete E.cours[k]; garde(); };
  if (C) { await A.dis(kV('repart')); if (t !== tour) return; }
  while (file.length) {
    const it = file.shift(); let r; try { r = await JEU[it.t](it, t); } catch (e) { console.error(e); r = { ok: true }; } finTrace(); if (t !== tour) return; fait++;
    if (r.note !== false) { notes++; if (r.ok) { bons++; serie++; } else { serie = 0; if (!it.bis && file.length > 1) file.splice(Math.min(3, file.length), 0, { ...it, bis: true }); } }
    const p = r.note === false ? 5 : r.ok ? (r.aide ? 8 : 10) + Math.min(serie, 5) + (r.fort ? 5 : 0) : 3; E.pts += p; gain += p; pt.lastChild.textContent = E.pts; if (!it.bis) { pz += .97; pn += r.note === false || r.ok ? 1.13 : .55; } else pn += r.ok ? .4 : .1; const dbl = !devant && pn >= pz; if (dbl) devant = true; place(); note((S.k || 0) + 1);
    if (S.k >= S.arrets?.length - 2 && file.length > 1) { S.k = Math.max(0, S.k - 1); S.sv = S.arrets[S.k]; }
    if (S.grande?.() || !file.length) { // figure de pilotage : la seule vraie pause spectacle
      pan(false); fete(serie > 2 ? 90 : 40, .5, .5, .8); if (serie > 3) { A.fx('boum'); S.tremble(.3); } const v = S.roule(); if (file.length) A.dis(200, dbl ? kV('double') : serie >= 6 ? kV('serie2') : serie >= 3 ? kV('serie1') : kV(hz(r.ok ? ['rate1', 'rate2', 'rate3', 'nargue1'] : ['nargue2', 'nargue4'])), () => 0); r.ok ? S.zig('oups', 1.6) : S.zig('ruse', 2); await v; await att(150);
    } else { S.roule(); await att(r.ok ? 120 : 260); } if (t !== tour) return;
  }
  const ra = bons / Math.max(1, notes), e = ra >= .85 ? 3 : ra >= .6 ? 2 : 1, k = `${i}-${j}`, av = total(), neuf = !E[mode][k]; E[mode][k] = Math.max(E[mode][k] || 0, e); delete E.cours[ck]; garde(); fin(i, j, e, gain, av, t, pn >= pz, neuf);
}
async function fin(i, j, e, gain, av, t, gagne = true, neuf = false) {
  const L = pages(mode), dn = j === L[i].niveaux.length - 1, der = dn && i === L.length - 1;
  if (mode === 'lire' && dn && neuf) { vue('histoire'); A.musique(false); S.ecart = 7; let ok; if (der) { S.ecart = 2.5; ok = await scene([['zf1', () => { S.situe('histoire3'); S.ztriste = true; }, 500], ['f1', () => { S.situe('amis'); }], ['f2', () => S.exprime('coucou', 4)], ['zf2', () => { S.ztriste = false; S.zig('joie', 5); }], ['f3', () => { S.exprime('joie', 6); S.zig('joie', 6); fete(220); A.fx('fanfare'); }, 1200]], t); S.ztriste = false; } else ok = await scene([['zo' + (i + 1), () => { S.situe('defi'); S.zig('oups', 5); }], ['o' + (i + 1), () => { S.situe('arrivee'); S.exprime('joie', 5); fete(120); }]], t); if (!ok) return; }
  vue('fin'); S.situe('arrivee'); S.exprime(gagne ? 'joie' : 'oups', 5); A.fx(gagne ? 'fanfare' : 'non'); A.musique(true); if (gagne) for (let k = 0; k < 4; k++) setTimeout(() => { if (t !== tour) return; A.fx('feu'); fete(80, .15 + Math.random() * .7, .15 + Math.random() * .25); }, 300 + k * 650);
  const { AUTOS } = await mod3d, nv = AUTOS.find(a => a.etoiles > av && a.etoiles <= total()), a = $('#acc'), g = el('div', 'grand', [1, 2, 3].map(() => ic('etoile')).join('')), h = el('div', 'monde titan', gagne ? 'Gagné !' : 'À un cheveu !'), z = el('div'); z.style.cssText = 'display:grid;justify-items:center;gap:14px'; z.append(g, el('div', 'prix', ic('etoile') + '+ ' + gain)); const b = el('div', 'bas'); b.style.margin = 0; z.append(b); a.replaceChildren(h, z);
  const P = plat(mode), sv = P[P.indexOf(`${i}-${j}`) + 1]; b.append(bt('encore', gagne ? '' : 'r', () => lance(i, j), 'Rejouer'), bt('auto', 'j', () => garage(nv ? AUTOS.indexOf(nv) : undefined), 'Garage')); if (nv) b.lastChild.style.animation = 'puls2 .5s infinite alternate'; const s = bt('droite', 'v', () => suite(sv), 'Suite'); s.style.cssText = 'width:120px;height:78px'; b.append(s);
  A.dis(300, kV(gagne ? 'gagne' : 'presquegagne'), 100, kV('et' + e), nv ? [200, kV('auto')] : []); await att(700); for (let k = 0; k < e; k++) { if (t !== tour) return; g.children[k].classList.add('p'); A.fx('gagne'); await att(420); }
}
function suite(sv) { // pause après le temps de jeu choisi par l'adulte
  if (seance.t > E.regl.duree * 60) { seance.t = 0; seance.pauses++; pause(sv); } else if (sv) { const [a, b] = sv.split('-').map(Number); b === 0 ? carte(a) : lance(a, b); } else accueil();
}
async function pause(sv) {
  const t = nouveau(), stop = seance.pauses >= 2; vue('pause'); S.situe('pause'); A.musique(true); const h = el('div', 'monde titan', stop ? 'À demain !' : 'Pause dino !'), b = el('div', 'bas'); $('#acc').replaceChildren(h, b); await A.dis(kV(stop ? 'stop' : hz(['pause1', 'pause2', 'pause3']))); if (stop) { seance.pauses = 0; await att(1500); if (t === tour) accueil(false); return; } await att(11000); if (t !== tour) return; A.dis(kV('repart')); b.append(bt('maison', '', () => accueil(false), 'Arrêter'), bt('droite', 'v', () => suite(sv), 'Repartir'));
}
let dernier = 0; setInterval(() => { if (document.hidden || document.body.dataset.vue !== 'jeu') return; if (Date.now() - dernier > 60000) return; seance.t++; const d = new Date().toLocaleDateString('fr-CA'); E.jours[d] = (E.jours[d] || 0) + 1; }, 1000); addEventListener('pointerdown', () => dernier = Date.now(), true); addEventListener('pointermove', () => dernier = Date.now(), { passive: true });

// ---------- activités ----------
const Z = () => { const z = $('#zone'); z.className = ''; z.replaceChildren(); return z; };
function pose(z, dire, ...e) { const o = bt('son', '', () => redis(), 'Réécouter'); o.id = 'oreille'; redis = async () => { o.classList.add('dit'); const r = await A.dis(...dire); o.classList.remove('dit'); return r; }; z.append(o, ...e); return o; }
const bravo = [1, 3, 5, 6, 7, 8, 9, 10].map(k => 'bien' + k); let nbravo = 0;
const un = (...v) => kV(hz(v)), dit = {}, consigne = (k, ...v) => { dit[k] = (dit[k] || 0) + 1; return dit[k] <= 2 || dit[k] % 4 === 0 ? un(...v) : 0; };
const felicite = (e, lu) => { nbravo++; A.fx('oui', serie); S.exprime('joie', 1.4); return nbravo % 3 === 0 ? kV(lu ? hz(['bien2', ...bravo]) : hz(bravo)) : 0; };

// Choix parmi plusieurs réponses. Les réponses s'ouvrent après la consigne : l'enfant écoute avant de toucher.
function choisir(z, t, { dire, tete = [], opts, bon, cls = '', apres, explique, lu, attend }) {
  return new Promise(fin => {
    const c = el('div', 'choix attend' + (cls === 'paire' ? ' co' : '')), B = opts.map(o => { const b = el('button', 'ch ' + cls, o.h); b._v = o.v; if (o.nom) b.setAttribute('aria-label', o.nom); c.append(b); return b; }); let err = 0, libre = false, clos = false; const q = dire.findIndex(x => /^[SGW]:/.test(x)); if (q >= 0) dire = dire.toSpliced(q + 1, 0, () => { if (!err) ouvre(); }); pose(z, dire, ...tete, c); pan(true); const ouvre = () => { libre = true; c.classList.remove('attend'); }; redis().then(ouvre); setTimeout(ouvre, lu && !attend ? 350 : 4500); choisir.bon = bon;
    for (const b of B) b.onclick = async () => {
      if (clos || t !== tour) return; if (!libre) { const o = $('#oreille'); o?.classList.remove('la'); void o?.offsetWidth; o?.classList.add('la'); return; } const ok = b._v === bon;
      if (ok) { clos = true; b.classList.remove('la2'); b.classList.add('oui'); choisir.vu?.(b); const f = felicite(b, lu); const r = b.getBoundingClientRect(); fete(26, (r.left + r.width / 2) / innerWidth, r.top / innerHeight, .6); await A.dis(120, apres || [], f ? [90, f] : []); fin({ ok: err === 0, err }); }
      else { err++; libre = false; c.classList.add('attend'); b.classList.add('non'); A.fx('non'); S.exprime('oups', 1.6); if (err === 1) { await A.dis(250, explique ? explique(b._v) : [], lu ? un('non2', 'non3') : un('non1', 'non3'), 100, lu ? [] : dire.slice(-1)); } else { B.forEach(x => { if (x._v === bon) x.classList.add('la2'); else x.classList.add('non'); }); await A.dis(200, kV('voici'), 100, lu ? [] : dire.slice(-1)); } ouvre(); }
    };
  });
}
// Le mot ou la phrase à lire, et la fête quand c'est réussi
const aLire = (w, p) => ({ T: w ? motAide(w) : phraseAide(p), son: w ? kW(w) : kP(p) });
const luBien = async (T, son, dire) => { T.classList.add('repare'); fete(50, .5, .55, .8); S.exprime('joie', 1.6); A.fx('oui', serie); nbravo++; await A.dis(80, son, 80, dire && nbravo % 2 ? un('bien2', 'bien7', 'bien1', 'bien8', 'bien10') : 0); };
function auMicro(w, p, t) {
  return new Promise(f => {
    const z = Z(), { T, son } = aLire(w, p), info = el('p', 'info'), bas = el('div', 'choix'), mic = bt('micro', 'r mic', () => ecoute(), 'Je lis'), autre = bt('son', 'autre', () => { M.coupe(); f({ oreille: true, aide: T.aide }); }, 'Répondre sans le micro'); let essais = 0, sourd = 0, actif = false, fait = false;
    pose(z, [(w ? consigne('voix', 'voix1', 'voix2', 'voix3') : consigne('voixp', 'phrase2')) || 40], T, info, bas); $('#oreille').hidden = true; bas.append(mic, autre); autre.hidden = true; setTimeout(() => autre.hidden = false, 9000); pan(true); redis();
    const ecoute = async () => {
      if (fait) return; if (actif) { M.termine(); return; } actif = true; A.tais(); info.textContent = ''; mic.style.opacity = .6; S.exprime('calme', .1);
      const r = await M.entend(w || p, !!p, { montre: x => { if (t === tour) info.textContent = x; }, signe: x => { mic.style.opacity = ''; mic.classList.add('on'); mic.classList.toggle('entend', x === 'entend'); if (x === 'ecoute') info.textContent = 'Je t\'écoute...'; } });
      actif = false; mic.style.opacity = ''; mic.classList.remove('on', 'entend'); if (t !== tour || r.annule || fait) return;
      if (r.ok) { fait = true; await luBien(T, son, essais < 2); return f({ ok: essais < 2, aide: T.aide, fort: true }); }
      if (r.refus) return f({ oreille: true, aide: T.aide }); autre.hidden = false;
      if (!r.texte) { info.textContent = ''; S.exprime('oups', 1.2); if (++sourd >= 2) return f({ oreille: true, aide: T.aide }); A.dis(kV('sourd')); return; }
      essais++; A.fx('non'); S.exprime('oups', 1.4); if (essais === 1) A.dis(120, kV('presque')); else if (essais === 2) { T.aide = true; if (await A.dis(120, kV('aide'), 80)) T.epelle ? T.epelle() : A.dis(son); } else f({ oreille: true, aide: true });
    };
  });
}
const TOUTES = LIRE.flatMap(m => m.niveaux.flatMap(n => (n.ph || []).map(q => q[0])));
// Les deux leurres sonnent presque comme la bonne réponse : il faut avoir lu jusqu'au bout.
function leurres(w, p) {
  const son = x => w ? api(MOTS[x].code) : M.phon(x).join(''), c = son(w || p), L = (w ? Object.keys(MOTS).filter(x => A.existe(kW(x))) : TOUTES.filter(x => A.existe(kP(x)))).filter(x => son(x) !== c);
  return melange([...new Set(L)].map(x => [x, M.pareil(son(x), c) + (son(x)[0] === c[0] ? .15 : 0)]).sort((a, b) => b[1] - a[1]).slice(0, 5)).slice(0, 2).map(x => x[0]);
}
function aOreille(w, p, t, avant) {
  return new Promise(f => {
    const z = Z(), { T, son } = aLire(w, p), cle = w ? kW : kP, bon = w || p, bas = el('div', 'choix dits'), ok = bt('ok', 'v val', () => valide(), 'C\'est celui-là'); let sel = null, err = 0, fait = false; T.aide = avant?.aide; ok.disabled = true;
    const B = melange([bon, ...leurres(w, p)]).map((x, k) => { const b = el('button', 'ch dit1', ic('son'), async () => { if (fait) return; A.reveille(); sel = b; ok.disabled = false; B.forEach(y => { y.classList.toggle('sel', y === b); y.classList.toggle('parle', y === b); }); await A.dis(cle(x)); b.classList.remove('parle'); }); b._v = x; b.setAttribute('aria-label', 'Écouter la réponse ' + (k + 1)); return b; }); bas.append(...B, ok);
    const n = consigne(w ? 'lu' : 'lup', 'lu1'); pose(z, [avant ? 60 : w ? un('voix1', 'voix3') : kV('phrase2'), 80, n || avant ? kV(w ? 'lu1' : 'lup') : 0], T, bas); pan(true); redis();
    const valide = async () => {
      if (!sel || fait) return; if (sel._v === bon) { fait = true; sel.classList.add('oui'); await luBien(T, son, !err); return f({ ok: !err && !avant?.aide, aide: T.aide }); }
      err++; const b = sel; sel = null; ok.disabled = true; b.classList.remove('sel'); b.classList.add('non'); A.fx('non'); S.exprime('oups', 1.4); if (err === 1) return void A.dis(150, kV('presque'));
      fait = true; B.find(x => x._v === bon).classList.add('la2'); await A.dis(150, kV('voici'), 80, son); f({ ok: false });
    };
  });
}
const imgS = 'clamp(58px,min(15vh,22vw),140px)';
const JEU = {
  // carte de rappel : on entend, on touche, on y va
  async rappel({ L, syl }, t) {
    const z = Z(), co = el('div', 'cote'); let vus = new Set(), f; const fini = new Promise(r => f = r), son = g => syl ? kS(g) : kG(g); for (const g of L) { const d = el('div', 'repere'), c = el('button', 'carte' + (L.length > 2 || syl ? ' pt' : '') + (syl ? ' sy' : ''), syl ? gr(g).map(vu).join('') : vu(g), async () => { vus.add(g); c.classList.add('on', 'lu'); setTimeout(() => c.classList.remove('on'), 260); A.fx('touche'); await A.dis(son(g), syl ? [] : [80, kW(SONS[g][2])]); if (vus.size === L.length) f(); }); d.append(c); if (L.length > 2) co.classList.add('n3'); if (!syl) d.insertAdjacentHTML('beforeend', image(SONS[g][1], 'clamp(46px,8vh,78px)')); co.append(d); } pose(z, L.map(g => [() => [...co.children].forEach((x, k) => x.firstChild.classList.toggle('on', L[k] === g)), son(g), 260]).concat([[() => [...co.children].forEach(x => x.firstChild.classList.remove('on'))]]), co); pan(true); redis(); await fini; return { ok: true, note: false };
  },
  async duel({ a }, t) {
    const z = Z(), co = el('div', 'cote'); let vus = new Set(), f; const fini = new Promise(r => f = r); for (const g of a) { const d = el('div', 'repere'), c = el('button', 'carte', g, async () => { vus.add(g); c.classList.add('on', 'lu'); setTimeout(() => c.classList.remove('on'), 300); await A.dis(kG(g), 100, kW(SONS[g][2])); if (vus.size === 2) f(); }); d.append(c); d.insertAdjacentHTML('beforeend', image(SONS[g][1], 'clamp(50px,9vh,84px)')); co.append(d); } pose(z, [kV('duel')], co); pan(true); redis(); await fini; return { ok: true, note: false };
  },
  // or / ro, par / pra : seul l'ordre change
  async miroir({ L, s }, t) {
    const h = c => gr(c).map(vu).join(''); const r = await choisir(Z(), t, { dire: [consigne('miroir', 'miroir1', 'miroir2'), 80, kS(s), 380, kS(s)], opts: melange(L).map(x => ({ h: h(x), v: x })), bon: s, apres: [kS(s)], explique: x => [kS(x), 260] }); sonne(s).forEach(g => maj(g, r.ok, .14)); return r;
  },
  async trou({ w, F }, t) {
    const z = Z(), G = gr(MOTS[w].code), c = G.map((g, k) => k).filter(k => !G[k].endsWith('_') && PIEGES[norme(G[k])]), f = c.filter(k => F.includes(norme(G[k]))), k = hz(f.length ? f : c), g = norme(G[k]), T = el('div', 'mot uni', G.map((x, q) => q === k ? '<span class="vide">?</span>' : `<span class="gr${x.endsWith('_') ? ' mu' : ''}">${vu(x)}</span>`).join('')); T.style.setProperty('--l', Math.max(5, w.length + 1)); const bon = vu(G[k]); choisir.vu = () => { const v = T.querySelector('.vide'); v.textContent = bon; v.classList.add('ok'); };
    const r = await choisir(z, t, { tete: [el('div', 'im1', image(MOTS[w].img, 'clamp(54px,11vh,100px)')), T], dire: [consigne('trou', 'trou1', 'trou2'), 80, kW(w), 260, kW(w)], opts: melange([bon, ...PIEGES[g]]).map(x => ({ h: x, v: x })), bon, cls: 'bas2', apres: [kW(w)] }); choisir.vu = null; maj(g, r.ok, .3); return r;
  },
  // le mot est-il bien écrit, ou Zigzag a-t-il inversé des lettres
  async vrai({ w, F }, t) {
    const z = Z(), M = MOTS[w], faux = Math.random() < .58, c = faux ? piege(M.code, F) : M.code, T = el('div', 'mot uni', gr(c).map(x => `<span class="gr${x.endsWith('_') ? ' mu' : ''}">${vu(x)}</span>`).join('')); T.style.setProperty('--l', Math.max(5, w.length)); choisir.vu = () => { if (faux) { T.innerHTML = lettres(M.code); T.classList.add('repare'); S.zig('oups', 1.5); A.fx('pop'); } };
    const r = await choisir(z, t, { tete: [el('div', 'im1', image(M.img, 'clamp(62px,12.5vh,116px)')), T], dire: [consigne('vrai', 'vrai1', 'vrai2') || 60], opts: [{ h: ic('ok'), v: 'oui', nom: 'Bien écrit' }, { h: '<img src="zigzag.webp" alt="">', v: 'zig', nom: 'Piège de Zigzag' }], bon: faux ? 'zig' : 'oui', cls: 'vz', lu: true, apres: [kW(w)] }); choisir.vu = null; if (T.isConnected && faux) { T.innerHTML = lettres(M.code); await att(350); } sonne(M.code).forEach(g => F.includes(norme(g)) && maj(g, r.ok, .2)); return r;
  },
  async mot({ w, i }, t) {
    const z = Z(), T = motAide(w), FAM = [['navire', 'bateau'], ['poule', 'coq', 'poussin', 'oiseau', 'pigeon'], ['arbre', 'sapin'], ['fleur', 'rose'], ['dino', 'dragon', 'crocodile', 'dinosaure'], ['loup', 'renard'], ['mouton', 'chèvre'], ['maison', 'château'], ['cheval', 'zèbre'], ['mouche', 'fourmi'], ['bonbon', 'savon'], ['gâteau', 'tarte'], ['balle', 'ballon'], ['pain', 'tarte']], fam = FAM.filter(f => f.includes(w)).flat(), pool = [...new Set(LIRE.slice(Math.max(0, i - 1), i + 1).flatMap(u => u.niveaux.flatMap(n => n.mots)))].filter(x => x !== w && !fam.includes(x)), pr = x => (x[0] === w[0]) * 1.5 + (x.at(-1) === w.at(-1)) * .5 + (Math.abs(x.length - w.length) < 2) * .4 + Math.random(), D = pool.sort((a, b) => pr(b) - pr(a)).slice(0, 2);
    const r = await choisir(z, t, { tete: [T], dire: [consigne('mot', 'mot1') || 60], opts: melange([w, ...D]).map(x => ({ h: image(MOTS[x].img, imgS), v: x, nom: 'Image' })), bon: w, cls: 'img', lu: true, apres: [kW(w)], explique: x => [kW(x), 220] }); sonne(MOTS[w].code).forEach(g => maj(g, r.ok, .1)); return { ...r, aide: T.aide };
  },
  // lire à voix haute : au micro s'il marche, sinon l'enfant retrouve à l'oreille ce qu'il vient de lire
  async voix({ w, p }, t) {
    let r = E.regl.micro && M.pret() ? await auMicro(w, p, t) : null; if (t !== tour) return { ok: true };
    if (!r || r.oreille) r = await aOreille(w, p, t, r); if (w) sonne(MOTS[w].code).forEach(g => maj(g, r.ok, .1)); return r;
  },
  async phrase({ p, r: rep, i }, t) {
    const z = Z(), T = phraseAide(p), N = rep.split(' '), L = LIRE[i].niveaux.flatMap(n => (n.ph || []).map(q => q[1].split(' '))), S0 = [...new Set(L.map(q => q[0]))].filter(x => !N.includes(x)), O = [...new Set(L.map(q => q[1]))].filter(x => !N.includes(x)), s = `clamp(42px,min(10.5vh,${innerWidth < innerHeight ? 18 : 9}vw),96px)`, C = [N, [hz(S0), N[1]], [N[0], hz(O)]];
    const r = await choisir(z, t, { tete: [T], dire: [consigne('phrase', 'phrase1') || 60], opts: melange(C).map(o => ({ h: o.map(x => image(MOTS[x].img, s)).join(''), v: o.join() })), bon: N.join(), cls: 'paire', lu: true, apres: [kP(p)] }); return { ...r, aide: T.aide };
  },
  async texte({ tx, q, r: R }, t) {
    let z = Z(); const T = phraseAide(tx, true), b = bt('ok', 'v', () => { }, 'J\'ai lu'); b.style.cssText = 'width:130px;height:70px'; pose(z, [consigne('texte', 'texte') || 60], T, b); $('#oreille').hidden = true; pan(true); redis(); b.disabled = true; setTimeout(() => b.disabled = false, 3500); await new Promise(f => b.onclick = () => { A.fx('clic'); f(); }); if (t !== tour) return { ok: true }; b.remove(); const r = await choisir(z, t, { dire: [kV(q)], opts: melange(R).map(x => ({ h: `<span>${x}</span>`, v: x })), bon: R[0], cls: 'txt', lu: true, attend: true, apres: [kP(tx)] }); return { ...r, aide: T.aide };
  },
  async demo({ l }, t) { const z = Z(), b = boite(z, l); A.dis(consigne('trace0', 'trace0'), 60, sonL(l)); pan(true, true); await att(420); await new Promise(f => { tr = new Trace(b, LT[l], { demo: true, couleur: E.coul, fini: f }); }); return { ok: true, note: false }; },
  async trace({ l, n }, t) { return tracer(l, n, t, consigne('trace1', 'trace1'), sonL(l)); },
  async tracemot({ w }, t) { const r = await tracer(w, 1, t, kV('tracemot'), kW(w)); return r; },
  async memoire({ l }, t) {
    const z = Z(), b = boite(z, l, true); redis = () => A.dis(kV('trace3'), 60, sonL(l)); redis(); pan(true, true); await att(420); let essais = 0; const ok = await new Promise(f => { tr = new Trace(b, LT[l], { memoire: true, couleur: E.coul, jugee: async (ok, forme) => { essais++; if (ok) { A.fx('oui', serie); S.exprime('joie'); fete(40, .6, .5); await A.dis(150, kV(hz(['belle1', 'belle3'])), 80, sonL(l)); f(essais === 1); } else if (essais < 2) { A.fx('non'); S.exprime('oups'); await A.dis(150, kV('modele')); tr.libres = []; await att(900); if (t === tour) tr.recommence(); } else f(false); } }); }); if (ok || essais < 2 || t !== tour) return { ok }; finTrace(); await tracer(l, 1, t, kV('trace1'), sonL(l)); return { ok: false };
  },
  async range({ c, w, cu }, t) {
    const z = Z(), G = gr(c), ec = w ? kW(w) : kS(c), ca = el('div', 'cases', G.map(g => g.endsWith('_') ? `<i class="mu">${vu(g)}</i>` : '<i></i>').join('')), C = [...ca.children], ord = G.map((g, k) => k).filter(k => !G[k].endsWith('_')), T = el('div', 'choix'); if (!cu) { ca.classList.add('sc'); T.classList.add('sc'); } let k = 0, err = 0, f; const fini = new Promise(r => f = r), veut = ord.map(q => vu(G[q]));
    const D = cu && veut.length < 5 ? melange([...new Set(veut.map(v => ({ b: 'd', d: 'b', m: 'n', n: 'm', p: 'q', u: 'n', o: 'a', a: 'o', l: 'b', t: 'f', ou: 'on', on: 'ou' })[v]).filter(v => v && !veut.includes(v)))]).slice(0, 1) : [];
    const ici = () => C.forEach((x, q) => x.classList.toggle('ici', q === ord[k])), met = async v => { if (k >= ord.length || t !== tour) return; const b = [...T.children].find(x => x._v === v && !x.classList.contains('pris')); if (v === veut[k]) { const q = C[ord[k]]; q.textContent = v; q.classList.add('p'); b?.classList.add('pris'); k++; ici(); A.fx('pop'); if (k >= ord.length) { A.fx('oui', serie); S.exprime('joie'); await A.dis(100, kG(v), 160, ec, 80, nbravo++ % 3 === 0 ? kV('bien4') : 0); f(); } else A.dis(kG(v)); } else { err++; A.fx('non'); S.exprime('oups'); b?.classList.add('non'); setTimeout(() => b?.classList.remove('non'), 600); A.dis(200, kG(v), 250, ec); if (err > 2) [...T.children].forEach(x => x.classList.toggle('la2', x._v === veut[k] && !x.classList.contains('pris'))); } };
    let ordre = melange([...veut, ...D]); for (let q = 0; q < 6 && ordre.slice(0, veut.length).join() === veut.join(); q++) ordre = melange(ordre); for (const v of ordre) { const b = el('button', 'ch tuile', v, () => met(v)); b._v = v; T.append(b); } const im = w ? el('div', '', image(MOTS[w].img, 'clamp(60px,11vh,104px)')) : ''; pose(z, [cu ? consigne('ecris', 'ecris') : consigne('range', 'range1', 'range2'), 80, ec, 420, ec], ...(im ? [im] : []), ca, T); ici(); pan(true); redis();
    let buf = ''; const cl = e => { if (t !== tour) return; if (e.key.length !== 1) return; buf += e.key.toLowerCase(); const v = veut[k]; if (v && v.startsWith(buf)) { if (v === buf) { buf = ''; met(v); } } else { const x = buf; buf = ''; if ([...T.children].some(b => b._v === x)) met(x); } }; addEventListener('keydown', cl); await fini; removeEventListener('keydown', cl); return { ok: err === 0 };
  },
  async papier({ l }, t) { const z = Z(), b = bt('ok', 'v', () => { }, 'C\'est fait'); b.style.cssText = 'width:130px;height:78px'; pose(z, [kV('papier')], el('div', 'papier', l), b); pan(true); redis(); await new Promise(f => b.onclick = () => { A.fx('fanfare'); fete(80); f(); }); return { ok: true, note: false }; },
};
// mot découpé en syllabes : toucher pour l'entendre morceau par morceau
function motAide(w) {
  const c = MOTS[w].code, T = el('button', 'mot' + (E.regl.couleurs ? '' : ' uni'), lettres(c)); T.style.setProperty('--l', Math.max(4, w.length)); T.setAttribute('aria-label', 'Aide syllabe par syllabe');
  T.epelle = () => { const Y = [...T.children], C = c.split('-'), d = []; Y.forEach((y, k) => { const a = api(C[k]); if (!a) return; d.push(() => { Y.forEach(u => u.classList.remove('on')); y.classList.add('on'); }, A.existe('S:' + a) ? 'S:' + a : sonne(C[k]).map(kG), 240); }); d.push(() => Y.forEach(u => u.classList.remove('on'))); return A.dis(d); }; T.onclick = () => { T.aide = true; T.epelle(); }; return T;
}
function phraseAide(p, long) {
  const T = el('div', 'mot ph' + (long ? ' lg' : '') + (E.regl.couleurs ? '' : ' uni')); for (const m of p.replace(/L'/g, "L' ").split(' ')) { const pur = m.toLowerCase().replace(/[.,!?']/g, ''), c = MOTS[pur]?.code || OUTILS[pur] || pur, fin = m.match(/[.,!?']$/)?.[0] || ''; let h = lettres(c); if (m[0] !== m[0].toLowerCase()) h = h.replace(/>(\p{L})/u, (x, a) => '>' + a.toUpperCase()); const b = el('button', '', h + fin, () => { T.aide = true; const k = kW(pur); if (A.existe(k)) A.dis(k); else { const d = c.split('-').flatMap(q => A.existe(kS(q)) ? [kS(q), 120] : sonne(q).map(kG)); A.dis(d); } }); b.style.cssText = 'display:inline-flex' + (fin === "'" ? ';margin-right:-.45em' : ''); T.append(b); } return T;
}
let tr = null, LT; const kP = p => 'P:' + p, sonL = l => { if (l === 'x') return ['G:k', 'G:s']; const k = kG(l); return A.existe(k) ? k : 0; };
const finTrace = () => { M.coupe(); tr?.arrete(); tr = null; };
const boite = (z, l, cache) => { z.className = 't'; const b = el('div', 'boite'), o = bt('son', '', () => redis(), 'Réécouter'); o.id = 'oreille'; z.append(o); if (!cache) z.append(el('div', 'modele', l)); z.append(b); return b; };
async function tracer(l, n, t, consigne, son) {
  const z = Z(), b = boite(z, l); redis = () => A.dis(consigne, 100, son); redis(); pan(true, true); await att(420); const e = await new Promise(f => { tr = new Trace(b, LT[l], { niveau: n, couleur: E.coul, cran: () => A.fx('touche'), trait: () => A.fx('pop'), sorti: x => { A.fx('non'); S.exprime('oups', .9); if (x % 2 === 1) A.dis(kV('piste')); }, fini: f }); }); A.fx('oui', serie); S.exprime('joie'); fete(36, .6, .5, .7); await A.dis(150, son, 120, nbravo++ % 2 ? kV(hz(['belle1', 'belle2', 'belle3'])) : 0); return { ok: e <= 2 };
}

// ---------- espace adulte ----------
function adulte() {
  A.tais(); const d = $('#adu'), R = E.regl; d.hidden = false; const etat = g => { const s = E.sons[g]; return !s ? '' : s.n >= 4 && s.e >= .78 ? 'a' : s.n >= 3 && s.e < .45 ? 'c' : 'b2'; }, opt = (t, k, L) => `<h3>${t}</h3><div class="lig">${L.map(([v, n]) => `<button data-k="${k}" data-v='${JSON.stringify(v)}' class="${R[k] === v ? 'on' : ''}">${n}</button>`).join('')}</div>`, jr = Object.entries(E.jours).sort().slice(-7);
  d.innerHTML = `<div><h2 class="titan">Espace adulte</h2><p>Dix minutes par jour valent mieux qu'une heure le dimanche. Restez à côté au début, et faites relire à voix haute les mots réussis.</p>
  ${opt('Pause après', 'duree', [[5, '5 minutes'], [10, '10 minutes'], [15, '15 minutes']])}${opt('Longueur d\'une course', 'long', [['courte', 'Courte'], ['normale', 'Normale'], ['longue', 'Longue']])}${opt('Niveaux', 'libre', [[false, 'Débloqués au fur et à mesure'], [true, 'Tous ouverts']])}<p class="leg">Le premier niveau de chaque monde est toujours ouvert. Commencez par le monde qui correspond à ses difficultés.</p>${opt('Syllabes en deux couleurs', 'couleurs', [[true, 'Oui'], [false, 'Non']])}${opt('Lecture au micro', 'micro', [[true, 'Oui'], [false, 'Non']])}<div class="lig"><button id="tst">Tester le micro</button></div><p class="leg">${M.absent ? 'Cet appareil ou cette app bloque le micro. Ouvrez le lien dans Chrome ou Safari pour l\'utiliser.' : M.pret() ? 'Le micro marche sur cet appareil.' : M.connu() === 'ok' ? 'Le micro a été mis de côté car il n\'entendait plus. Testez-le pour le remettre.' : 'Le micro n\'est pas activé sur cet appareil.'} Il utilise la reconnaissance vocale du navigateur, qui peut envoyer la voix à son éditeur (Google ou Apple). Le jeu n'enregistre rien. Sans micro, l'enfant lit tout haut, écoute trois réponses et retrouve la sienne.</p>${opt('Musique dans les menus', 'musique', [[true, 'Oui'], [false, 'Non']])}
  <h3>Les sons</h3><div class="sons">${Object.keys(SONS).map(g => `<span class="${etat(g)}">${g.includes(':') ? g.replace(':', ' (') + ')' : g}</span>`).join('')}</div><p class="leg">Vert, acquis. Jaune, en cours. Rouge, à revoir, le jeu le repropose de lui-même. Gris, pas encore vu.</p>
  <h3>Temps de jeu</h3><p>${jr.length ? jr.map(([a, s]) => `${new Date(a + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}, ${Math.max(1, Math.round(s / 60))} min`).join('<br>') : 'Aucune course pour le moment.'}</p><p>${total()} étoiles, ${E.pts} points.</p>
  <h3>Bien l'accompagner</h3><p>Le jeu bloque les réponses pendant la consigne. C'est voulu, l'enfant écoute avant de toucher.</p><p>Une erreur ne retire aucun point. Le même exercice revient un peu plus loin dans la course.</p><p>À la fin d'une course d'écriture, l'enfant recopie sur une feuille. Cette étape compte plus que l'écran, surtout si vous jouez à la souris.</p><p>Quand il touche un mot, il l'entend syllabe par syllabe.</p><p>Pour la lecture à voix haute, il appuie sur le bouton rouge et attend qu'il devienne vert, puis il lit. La reconnaissance vocale se trompe parfois avec les voix d'enfant. Après deux silences ou trois erreurs, le jeu passe tout seul à l'écoute des trois réponses. L'enfant n'est jamais bloqué.</p><p>Le jeu entraîne, il ne diagnostique pas. Si la lecture reste très difficile malgré l'entraînement, parlez-en à l'enseignant et au médecin, qui peut prescrire un bilan orthophonique.</p>
  <h3>Recommencer</h3><p>Les points ouvrent les couleurs de voiture. Les étoiles ouvrent les voitures et montrent les niveaux réussis.</p><div class="lig"><button id="pts0">Remettre les points à zéro</button><button id="raz">Tout effacer</button></div><p class="leg" id="msg0" role="status"></p>
  <h3>Sauvegarde</h3><p>${sauveOK() ? 'Chaque réponse est enregistrée toute seule. L\'enfant reprend avec le bouton Continuer. La progression reste dans ce navigateur.' : 'Attention, ce navigateur refuse d\'enregistrer la progression. Quittez la navigation privée.'} Sur iPhone, Safari peut tout effacer après une semaine sans jouer. Ajoutez le jeu à l'écran d'accueil pour l'éviter. Pour changer d'appareil, copiez ce code puis collez-le sur l'autre.</p><textarea id="code" aria-label="Code de sauvegarde" spellcheck="false">${btoa(unescape(encodeURIComponent(JSON.stringify(E))))}</textarea><div class="lig"><button id="cop">Copier le code</button><button id="col">Charger le code collé</button></div><p class="leg" id="msg" role="status"></p>
  <p class="leg">Images Fluent Emoji de Microsoft (licence MIT). Polices Andika et Playwrite France (OFL). Voix de synthèse ElevenLabs.</p></div>`;
  d.append(Object.assign(bt('croix', 'x r', () => { d.hidden = true; accueil(false); }, 'Fermer'))); d.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { R[b.dataset.k] = JSON.parse(b.dataset.v); garde(); A.reglage.musique = R.musique; A.musique(R.musique); const y = d.scrollTop; adulte(); d.scrollTop = y; }); const m = x => $('#msg').textContent = x;
  $('#tst').onclick = () => { d.hidden = true; essai(() => accueil(false)); };
  $('#cop').onclick = async () => { const c = $('#code'); c.select(); try { await navigator.clipboard.writeText(c.value); m('Code copié.'); } catch { m('Sélectionnez le code, puis copiez-le.'); } }; $('#col').onclick = () => { try { const s = JSON.parse(decodeURIComponent(escape(atob($('#code').value.trim())))); if (s.v !== 2 || !s.regl) throw 0; E = propre(s); A.reglage.musique = E.regl.musique; garde(); adulte(); $('#msg').textContent = 'Progression chargée.'; } catch { m('Ce code ne fonctionne pas.'); } }; const deuxFois = (id, fait, dit) => { let sur = 0; $(id).onclick = e => { if (!sur) { sur = 1; e.target.textContent = 'Appuyez encore pour confirmer'; return; } fait(); garde(); S.voiture(E.auto, E.coul); const y = d.scrollTop; adulte(); d.scrollTop = y; $('#msg0').textContent = dit; }; };
  deuxFois('#pts0', () => { E.pts = 0; for (const c of Object.values(E.cours)) c.g = 0; if (COUL.find(c => c[0] === E.coul)?.[1]) E.coul = NEUF.coul; }, 'Les points sont à zéro. Les étoiles et les niveaux sont gardés.');
  deuxFois('#raz', () => { E = structuredClone(NEUF); mondesVus.clear(); }, 'Tout est effacé. Le jeu repart du début.');
}

// ---------- démarrage ----------
const mod3d = import('./scene.js').catch(e => (console.error(e), { AUTOS: [{ id: 'buggy', etoiles: 0 }] }));
(async () => {
  const b = $('#charge i'), av = { v: 0, m: 0 }, TV = 7.05e6, TM = 7e6, maj2 = () => b.style.width = Math.min(98, (av.v / TV * .62 + av.m / 5 * .38) * 100) + '%';
  try {
    const [im, lt, , m3] = await Promise.all([fetch('images.json').then(r => r.json()), fetch('lettres.json').then(r => r.json()), A.charge(n => { av.v = n; maj2(); }), mod3d]); IM = im; LT = lt;
    if (m3.Scene3D) try { const s = new m3.Scene3D($('#ciel')); await s.charge(n => { av.m = n; maj2(); }); await s.voiture(E.auto, E.coul); s.sons = (n) => A.fx(n); s.moteur = A.moteur; S = s; monde('plage', 1, 0, 1); setTimeout(() => s.prepare(), 1500); S.situe('accueil'); cadre(); let d = performance.now(); const f = n => { if (!window.__stop) { S.niveauVoix = A.niveau('N'); S.niveauZ = A.niveau('Z'); S.image((n - d) / 1000); } d = n; requestAnimationFrame(f); }; requestAnimationFrame(f); } catch (e) { console.error('3D indisponible', e); S = RIEN; }
    b.style.width = '100%'; await att(250); const j = el('button', 'b v jouer titan', ic('droite') + 'Jouer', () => { A.reveille(); A.fx('gagne'); navigator.storage?.persist?.().catch(() => { }); fete(70, .5, .8); const go = () => E.intro ? accueil() : histoire(); E.regl.micro && !M.connu() ? essai(go) : go(); }); $('#pied').replaceChildren(j); if (window.__test) window.__jeu = { get S() { return S; }, get E() { return E; }, lance: (m, i, j) => { mode = m; return lance(i, j); }, piege, carte: (m, i) => { mode = m; carte(i); }, garage, adulte, histoire, accueil, fin: (i, j, e, g, av, ...z) => fin(i, j, e, g, av, nouveau(), ...z), get tr() { return tr; }, get bon() { return choisir.bon; }, JEU, M, essai, leurres, propre, planLire, planEcrire, reprise, get tour() { return tour; } };
  } catch (e) { console.error(e); $('#pied').innerHTML = '<p class="prix">Le jeu n\'a pas pu se charger. Rechargez la page.</p>'; }
})();
