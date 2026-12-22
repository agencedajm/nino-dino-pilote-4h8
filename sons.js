// Voix enregistrées + bruitages fabriqués en direct.
let ctx, sortie, bruit, voixG, ana, tampon, index, brut, moteurO, moteurG, musG, jeton = 0, courant = null, dern = {};
export const reglage = { musique: true };
export async function charge(progres) {
  index = await (await fetch('voix.json')).json();
  brut = await lit('voix.mp3', progres);
}
export async function lit(url, progres) {
  const r = await fetch(url); if (!r.ok) throw Error(url + ' ' + r.status); if (!r.body) return r.arrayBuffer();
  const l = r.body.getReader(), m = []; let n = 0; for (;;) { const { done, value } = await l.read(); if (done) break; m.push(value); n += value.length; progres?.(n); }
  const o = new Uint8Array(n); let i = 0; for (const x of m) { o.set(x, i); i += x.length; } return o.buffer;
}
export function reveille() {
  if (!ctx) {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { } // iPhone : on entend le jeu même en mode silencieux
    ctx = new (window.AudioContext || window.webkitAudioContext)(); sortie = ctx.createDynamicsCompressor(); sortie.connect(ctx.destination);
    voixG = ctx.createGain(); voixG.gain.value = 1.5; ana = ctx.createAnalyser(); ana.fftSize = 512; voixG.connect(ana); ana.connect(sortie); tampon = new Uint8Array(512);
    bruit = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = bruit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    moteurO = ctx.createOscillator(); moteurO.type = 'sawtooth'; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420; moteurG = ctx.createGain(); moteurG.gain.value = 0; moteurO.connect(f); f.connect(moteurG); moteurG.connect(sortie); moteurO.frequency.value = 50; moteurO.start();
    musG = ctx.createGain(); musG.gain.value = 0; musG.connect(sortie); boucle();
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => { });
}
// Un appel, le micro ou une mise en veille coupent le son : chaque toucher le rétablit.
addEventListener('pointerdown', () => { if (ctx && ctx.state !== 'running') reveille(); }, true);
// Attend que le son soit vraiment ouvert avant de parler, sans jamais bloquer le jeu.
async function ouvert() { for (let i = 0; ctx.state !== 'running' && i < 25; i++) { reveille(); await new Promise(r => setTimeout(r, 100)); } return ctx.state === 'running'; }
export const pret = () => !!ctx;
export const existe = k => !!index?.[k];
const cache = new Map();
async function tamponDe(k) {
  if (cache.has(k)) return cache.get(k); const [o, n] = index[k]; const b = await new Promise((ok, non) => { const p = ctx.decodeAudioData(brut.slice(o, o + n), ok, non); p?.catch?.(() => { }); }); if (cache.size > 90) cache.delete(cache.keys().next().value); cache.set(k, b); return b;
}
export function tais() { jeton++; try { courant?.stop(); } catch { } courant = null; }
// Joue une suite de clips. Un nombre est une pause en millisecondes, une fonction est exécutée à son tour.
export async function dis(...suite) {
  tais(); const j = jeton;
  for (const k of suite.flat()) {
    if (j !== jeton) return false; if (!k && k !== 0) continue;
    if (typeof k === 'function') { k(); continue; }
    if (typeof k === 'number') { await new Promise(r => setTimeout(r, k)); continue; }
    if (!ctx || !index?.[k]) { if (ctx) console.warn('voix absente', k); await new Promise(r => setTimeout(r, 300)); continue; }
    if (ctx.state !== 'running') { await ouvert(); if (j !== jeton) return false; }
    let b; try { b = await tamponDe(k); } catch { try { b = await tamponDe(k); } catch (e) { console.warn('voix illisible', k, e); continue; } } if (j !== jeton) return false;
    await new Promise(r => { const s = ctx.createBufferSource(); s.buffer = b; s.connect(voixG); s.onended = r; setTimeout(r, b.duration * 1000 + 400); courant = s; s.qui = k[0] !== 'V' ? (k[0] === 'G' ? '' : 'N') : /^V:(z|nargue|rate)/.test(k) ? 'Z' : 'N'; s.start(); });
  }
  return j === jeton;
}
export function niveau(q) { if (!ana || courant?.qui !== q) return 0; ana.getByteTimeDomainData(tampon); let s = 0; for (const x of tampon) s += Math.abs(x - 128); return Math.min(1, s / tampon.length / 14); }
export function moteur(v) { if (!moteurG) return; const t = ctx.currentTime; moteurG.gain.setTargetAtTime(v > .5 ? Math.min(.09, .02 + v * .0022) : 0, t, .08); moteurO.frequency.setTargetAtTime(48 + v * 3.4, t, .1); }
function note(f, t = 0, d = .3, g = .16, type = 'triangle', dest = sortie, f2) { const a = ctx.currentTime + t, o = ctx.createOscillator(), e = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, a); if (f2) o.frequency.exponentialRampToValueAtTime(f2, a + d); e.gain.setValueAtTime(0, a); e.gain.linearRampToValueAtTime(g, a + .012); e.gain.exponentialRampToValueAtTime(.0008, a + d); o.connect(e); e.connect(dest); o.start(a); o.stop(a + d + .05); }
function souffle(t, d, g, f1, f2, q = 1, type = 'bandpass') { const a = ctx.currentTime + t, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), e = ctx.createGain(); s.buffer = bruit; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f1, a); f.frequency.exponentialRampToValueAtTime(f2, a + d); e.gain.setValueAtTime(0, a); e.gain.linearRampToValueAtTime(g, a + d * .15); e.gain.exponentialRampToValueAtTime(.0008, a + d); s.connect(f); f.connect(e); e.connect(sortie); s.start(a, Math.random()); s.stop(a + d + .05); }
const G5 = [523, 587, 659, 784, 880, 1047, 1175, 1319];
export function fx(n, x = 0) {
  if (!ctx) return; const t = performance.now(); if (dern[n] && t - dern[n] < 45) return; dern[n] = t;
  ({
    touche: () => note(420, 0, .08, .08, 'sine'), pop: () => note(300, 0, .13, .16, 'sine', sortie, 720),
    oui: () => { const b = G5[Math.min(x, 5)]; note(b, 0, .2, .14); note(b * 1.25, .08, .22, .14); note(b * 1.5, .16, .42, .16); },
    non: () => { note(250, 0, .2, .09, 'sine', sortie, 200); }, etoile: () => note(G5[2 + Math.floor(Math.random() * 6)] * 2, 0, .22, .06, 'sine'),
    boost: () => { souffle(0, 1.1, .26, 300, 2600, .8); note(90, 0, .9, .13, 'sawtooth', sortie, 260); },
    boum: () => { souffle(0, 1.3, .6, 900, 60, .5, 'lowpass'); note(95, 0, .7, .4, 'sine', sortie, 34); }, rugit: () => { souffle(0, 1.2, .34, 420, 160, 1.6); note(130, 0, 1.1, .2, 'sawtooth', sortie, 62); },
    feu: () => { souffle(0, .5, .14, 500, 2400, 3); souffle(.4, .8, .22, 3000, 500, .7); }, fanfare: () => [523, 523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => note(f, [0, .13, .26, .39, .55, .75, .88, 1.02][i], i === 7 ? 1 : .24, .15, 'square')),
    gagne: () => G5.forEach((f, i) => note(f, i * .06, .3, .1)), clic: () => note(900, 0, .04, .05, 'square'), glisse: () => note(200 + x * 60, 0, .12, .1, 'sine'),
  })[n]?.();
}
let pas = 0; const MEL = [523, 0, 659, 784, 0, 659, 587, 0, 523, 0, 587, 659, 0, 440, 494, 0, 523, 0, 659, 880, 0, 784, 659, 0, 587, 0, 494, 587, 0, 523, 0, 0], BAS = [131, 131, 175, 196, 131, 131, 196, 131];
function boucle() { setInterval(() => { if (ctx.state !== 'running' || musG.gain.value < .01 || document.hidden) return; const m = MEL[pas % 32]; if (m) note(m, .02, .26, .12, 'triangle', musG); if (pas % 4 === 0) note(BAS[(pas >> 2) % 8], .02, .4, .2, 'sine', musG); if (pas % 2) note(2400, .02, .03, .025, 'square', musG); pas++; }, 165); }
export function musique(oui) { if (musG) musG.gain.setTargetAtTime(oui && reglage.musique ? .3 : 0, ctx.currentTime, .4); }
document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) { tais(); ctx.suspend(); } else { reveille(); retour?.(); } });
let retour; export const auRetour = f => retour = f; // on relit la consigne quand l'enfant revient
