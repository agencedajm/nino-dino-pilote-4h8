// Lecture à voix haute : reconnaissance vocale du navigateur, comparée au mot attendu par ses sons.
const R = window.SpeechRecognition || window.webkitSpeechRecognition;
// Transcription phonétique approchée : deux mots qui se prononcent pareil donnent la même suite
export function phon(t) {
  return t.toLowerCase().normalize('NFC').replace(/œ/g, 'e').replace(/[’'\-]/g, ' ').replace(/[^a-zàâäçéèêëîïôöûùü0-9 ]/g, '').split(/\s+/).filter(Boolean).map(m => ({ 1: 'un', 2: 'deux', 7: 'sept', 9: 'neuf' })[m] || m).map(m => {
    if (/^(et|est|es|ai)$/.test(m)) return 'e'; if (/^[ldmtsc]es$/.test(m)) return m[0].replace('c', 's') + 'e'; if (m === 'clef') m = 'clé'; m = m.replace(/^h/, '').replace(/ille(s?)$/, 'ij').replace(/ill/g, 'ij').replace(/eaux?|aux?$|au/g, 'o').replace(/oin/g, 'w5').replace(/oi/g, 'wa').replace(/o[uùû]/g, 'U').replace(/ph/g, 'f').replace(/ch/g, 'S').replace(/gn/g, 'N').replace(/qu|q/g, 'k').replace(/ge(?=[aoô])/g, 'j').replace(/gu(?=[eiyéèê])/g, 'G').replace(/g(?=[eiyéèê])/g, 'j').replace(/c(?=[eiyéèê])/g, 's').replace(/ç/g, 's').replace(/c/g, 'k').replace(/G/g, 'g');
    m = m.replace(/([aeiouyéèêUô])s(?=[aeiouyéèêUô])/g, '$1z').replace(/(ai|ei|e|y|i|u)[nm](?![aeiouyéèêâônmUh])/g, (x, a) => a === 'e' ? '1' : '5').replace(/a[nm](?![aeiouyéèêâônmUh])/g, '1').replace(/o[nm](?![aeiouyéèêâônmUh])/g, '3').replace(/ier$/, 'ie').replace(/(er|ez|et)$/, 'e').replace(/ai|ei|[éèêë]/g, 'E').replace(/eu/g, '2').replace(/x$/, '').replace(/x/g, 'ks').replace(/(.)\1/g, '$1');
    m = m.replace(/es?$|ent$/, '').replace(/[tdspzx]+$/, x => m.length - x.length < 1 ? x : '').replace(/e/g, '2').replace(/E/g, 'e').replace(/y/g, 'i').replace(/[âàä]/g, 'a').replace(/[ôö]/g, 'o').replace(/[ûùü]/g, 'u').replace(/[îï]/g, 'i'); return m;
  }).filter(Boolean);
}
const lev = (a, b) => { let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = q; } return p[b.length]; };
export const pareil = (a, b) => 1 - lev(a, b) / Math.max(a.length, b.length, 1);
export function juste(cible, dit, phrase) {
  const C = phon(cible), D = phon(dit); if (!D.length) return false;
  if (phrase) { const mots = C.filter(m => m.length > 2), ok = mots.filter(m => D.some(d => pareil(m, d) >= .6)).length; return pareil(C.join(''), D.join('')) >= .68 || ok / Math.max(1, mots.length) >= .75; }
  const c = C.join(''); for (let i = 0; i < D.length; i++) for (let n = 1; n <= 3 && i + n <= D.length; n++) { const d = D.slice(i, i + n).join(''), s = pareil(c, d); if (s === 1 || (c.length >= 4 && s >= .74 && (s >= .8 || d.length !== c.length)) || (c.length === 3 && s >= .66 && d.length >= 3 && d[0] === c[0])) return true; } return false;
}

// ---------- état du micro ----------
// Le micro ne sert dans une course que s'il a déjà fonctionné sur cet appareil.
const CLE = 'nino-micro'; let etat = ''; try { etat = localStorage.getItem(CLE) || ''; } catch { }
let panne = 0, ferme = false;
export const connu = () => etat;                       // '' jamais essayé, 'ok', 'non'
export const pret = () => !!R && etat === 'ok' && !ferme;
export const note = v => { etat = v; panne = 0; ferme = false; try { localStorage.setItem(CLE, v); } catch { } };
// Certaines vues (Firefox) n'ont pas de micro.
export let absent = !R;
// Trois lectures de suite sans rien entendre : le micro est mis de côté jusqu'à la fin de la séance.
const bilan = r => { if (r.refus) { ferme = true; } else if (r.texte) panne = 0; else if (++panne >= 3) ferme = true; return r; };

let cours = null;
export const coupe = () => cours?.stop({ annule: true });   // on quitte l'exercice
export const termine = () => cours?.fini();                 // l'enfant touche le bouton : « j'ai fini »
const session = t => { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch { } };

// Écoute l'enfant. Rend { ok, texte } ou { refus } si le micro n'est pas utilisable.
export function entend(cible, phrase, { montre, signe, libre } = {}) {
  coupe();
  return new Promise(fin => {
    let r, clos = false, texte = '', ouvert = false, relances = 0, garde, doute; const debut = Date.now(), duree = phrase ? 15000 : 9000;
    const stop = x => { if (clos) return; clos = true; cours = null; clearTimeout(garde); clearTimeout(doute); clearTimeout(limite); try { r?.abort(); } catch { } session('playback'); fin(x.annule || libre ? x : bilan(x)); };
    const limite = setTimeout(() => stop({ ok: false, texte }), duree);
    const verifie = e => { let t = ''; for (const x of e.results) t += x[0].transcript + ' '; texte = t.trim(); montre?.(texte); if (!texte) return; if (libre) return stop({ ok: true, texte });
      if (juste(cible, texte, phrase) || [...e.results].some(x => [...x].some(a => juste(cible, a.transcript, phrase)))) return stop({ ok: true, texte });
      clearTimeout(doute); doute = setTimeout(() => stop({ ok: false, texte }), phrase ? 3200 : 1900); }; // on lui laisse le temps de se reprendre
    const lance = () => {
      ouvert = false; r = new R(); const moi = r; r.lang = 'fr-FR'; r.interimResults = true; r.maxAlternatives = 5; r.continuous = true;
      r.onaudiostart = r.onstart = () => { if (!ouvert) { ouvert = true; clearTimeout(garde); signe?.('ecoute'); } }; r.onspeechstart = r.onsoundstart = () => signe?.('entend'); r.onresult = verifie;
      r.onerror = e => { if (clos || moi !== r) return; if (/not-allowed|service|audio-capture|language|network/.test(e.error)) stop({ refus: e.error, texte }); };
      r.onend = () => { if (clos || moi !== r) return; if (texte) return; if (relances++ < 3 && Date.now() - debut < duree - 2500) setTimeout(() => { if (clos) return; try { lance(); } catch { stop({ ok: false, texte }); } }, 120); else stop({ ok: false, texte }); };
      garde = setTimeout(() => { if (!ouvert) stop({ refus: 'muet' }); }, libre ? 30000 : 6000); r.start();
    };
    cours = { stop, fini: () => { clearTimeout(doute); try { r.stop(); } catch { } doute = setTimeout(() => stop({ ok: false, texte }), 1300); } };
    session('play-and-record'); try { lance(); } catch (e) { stop({ refus: String(e.name || e) }); }
  });
}
