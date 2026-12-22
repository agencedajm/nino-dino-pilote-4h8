// Monde 3D : piste, décors, voitures, Nino, caméra.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

// Matière : motif calculé dans le shader selon le type de surface (roche, écorce, feuille, neige, peau, laque)
const TYPE = n => /^roche|^mesa|sable|coq/.test(n) ? 1 : /tronc|cuir/.test(n) ? 2 : /feuille|cactus|sec|petale|champ$/.test(n) ? 3 : /neige|nuage|oeuf$/.test(n) ? 4 : /peauD|collerette|aile/.test(n) ? 5 : /glace|cristal/.test(n) ? 6 : /pneu|sombre/.test(n) ? 7 : /peinture|second/.test(n) ? 8 : 0;
const BRUIT = `
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n3(p)*.5+n3(p*2.03)*.28+n3(p*4.1)*.15+n3(p*8.3)*.07;}
vec2 cel(vec3 x){vec3 b=floor(x),f=fract(x);float a=9.,c=9.;for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec3 g=vec3(i,j,k),o=vec3(h3(b+g),h3(b+g+7.3),h3(b+g+3.1));vec3 q=g+o*.8-f;float d=dot(q,q);if(d<a){c=a;a=d;}else if(d<c)c=d;}return vec2(sqrt(a),sqrt(c)-sqrt(a));}
float relief(vec3 p,float t){
 if(t<.5)return 0.; if(t<1.5)return fb(p*2.6)*1.5+n3(p*13.)*.16; if(t<2.5)return n3(vec3(p.x*16.,p.y*2.6,p.z*16.))*.7+n3(vec3(p.x*5.,p.y*9.,p.z*5.))*.4;
 if(t<3.5)return n3(p*17.)*.35; if(t<4.5)return fb(p*3.5)*.7; if(t<5.5)return smoothstep(0.,.24,cel(p*4.6).y)*.62; if(t<6.5)return fb(p*1.7)*.5; if(t<7.5)return n3(p*22.)*.05; return 0.;}
vec3 teinte(vec3 c,vec3 p,float t){
 if(t<.5)return c; if(t<1.5){float a=fb(p*2.6);return c*(.62+.72*a)*mix(vec3(1.),vec3(1.08,.97,.88),n3(p*.9));} if(t<2.5)return c*(.55+.8*n3(vec3(p.x*16.,p.y*2.6,p.z*16.)))*(.8+.35*n3(p*3.));
 if(t<3.5){float a=n3(p*3.3);return c*(.76+.42*a)*mix(vec3(.93,1.02,.84),vec3(1.12,1.04,.8),n3(p*1.3+4.));} if(t<4.5)return c*(.93+.09*fb(p*3.5)); if(t<5.5){vec2 q=cel(p*4.6);return c*mix(.66,1.06,smoothstep(0.,.17,q.y))*(.86+.24*n3(p*1.5));}
 if(t<6.5)return c*(.7+.6*fb(p*1.7)); if(t<7.5)return c*(.95+.12*n3(p*14.)); return c;}
`;
function matiere(m, { inst = false, type = 0, rim = 0, rimc = '#ffffff', fixe = false } = {}) {
  m.onBeforeCompile = h => {
    h.uniforms.rimc = { value: new T.Color(rimc) };
    h.vertexShader = (fixe ? '' : 'attribute float det;varying float vDet;') + 'varying vec3 vLp;\n' + h.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvLp=position;' + (fixe ? '' : 'vDet=det;'));
    h.fragmentShader = (fixe ? '' : 'varying float vDet;') + 'varying vec3 vLp;uniform vec3 rimc;\n' + BRUIT + h.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>\nfloat ty=${fixe ? type.toFixed(1) : 'vDet'};\n#ifndef SIMPLE\ndiffuseColor.rgb=teinte(diffuseColor.rgb,vLp,ty);\n#endif`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
#ifndef SIMPLE
 if(ty>.5&&ty<7.6){float dz=clamp(1.-length(vViewPosition)/46.,0.,1.);if(dz>0.){float hh=relief(vLp,ty)*.11*dz;vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float de=dot(sx,r1)*faceDirection;vec3 gr=sign(de)*(dFdx(hh)*r1+dFdy(hh)*r2);normal=normalize(abs(de)*normal-gr);}}
 if(ty>7.6){vec3 q=floor(vLp*150.);normal=normalize(normal+(vec3(h3(q),h3(q+3.),h3(q+7.))-.5)*.05);}
#endif`)
      .replace('#include <opaque_fragment>', `float fr=pow(1.-saturate(dot(normalize(vViewPosition),normal)),2.7);outgoingLight+=rimc*fr*${rim.toFixed(2)}*(.35+.65*saturate(normal.y*.6+.5));\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'm' + type + rim + fixe; return m;
}

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const lerp = (a, b, t) => a + (b - a) * t, cl = (x, a, b) => Math.max(a, Math.min(b, x));
const lisse = t => t * t * (3 - 2 * t);
const hasard = g => () => ((g = Math.imul(g ^ g >>> 15, 1 | g) + 0x6D2B79F5 | 0, g ^= g >>> 7, (g >>> 0) / 4294967296));

export const AUTOS = [
  { id: 'buggy', y: .42, etoiles: 0 }, { id: 'bolide', y: .33, etoiles: 4 }, { id: 'camion', y: .6, etoiles: 10 },
  { id: 'dinomobile', y: .45, etoiles: 18 }, { id: 'monstre', y: .98, etoiles: 28 }, { id: 'fuseemobile', y: .44, etoiles: 40 } ];

// Palette et décor de chaque monde
const MONDES = {
  plage:   { haut:'#2f9ff2', bas:'#c9f1ff', sol:'#ffdf9a', sol2:'#f5cd7c', piste:'#ff6a1f', bord:'#ffe04a', soleil:'#fff0cc', force:2.35, amb:.8, collines:['#8fd8c9','#5cbfae'], ras:{herbeS:5,coquilles:5}, props:{palmier:9,oeufs:4,rocher:3,tricera:2,longcou:1.4}, mer:'#26b5dc' },
  jungle:  { haut:'#2f9be4', bas:'#d9f6ff', sol:'#58b84d', sol2:'#48a642', piste:'#ff4f3d', bord:'#ffd23e', soleil:'#fffbe0', force:2.8, amb:1.0, collines:['#6cc66b','#3f9e58'], ras:{herbeV:9,fleurs:4}, props:{arbreJ:10,palmier:5,champi:5,longcou:2,tricera:1.6} },
  canyon:  { haut:'#2f8fe6', bas:'#c4ecff', sol:'#ee9a5b', sol2:'#df8748', piste:'#1f9bd8', bord:'#ffe04a', soleil:'#ffe6b8', force:3.2, amb:.9, collines:['#e59a68','#c96f45'], ras:{galetsC:6,herbeS:4}, props:{cactus:8,rocherC:6,mesa:3,tricera:1.6}, arche:true },
  banquise:{ haut:'#4f9fe6', bas:'#eefaff', sol:'#eef7ff', sol2:'#d8ebfb', piste:'#7a4ff0', bord:'#ffd23e', soleil:'#ffffff', force:2.5, amb:1.05, collines:['#c4def5','#9fc6ea'], ras:{galetsG:5}, props:{sapinN:9,rocheG:5,cristalG:4,igloo:2.4,longcou:1}, neige:'#ffffff' },
  foret:   { haut:'#101a4a', bas:'#4a4f9e', sol:'#29506e', sol2:'#234560', piste:'#ff8a1f', bord:'#8affd6', soleil:'#b9c8ff', force:2.6, amb:1.25, collines:['#2c3a78','#1d2a5e'], ras:{herbeN:9}, props:{sapinF:10,arbreF:5,champi:4,cristalV:3,longcou:1.2}, neige:'#fff29a', nuit:true },
  volcan:  { haut:'#4a1738', bas:'#ff9a5a', sol:'#5b4358', sol2:'#4c3749', piste:'#ffc21f', bord:'#ffffff', soleil:'#ffd0a0', force:2.5, amb:.8, collines:['#7a3a4e','#552a42'], ras:{galetsN:7}, props:{rocherN:9,cristalV:5,oeufs:2,tricera:1.6,palmier:2}, neige:'#ffb04a' },
};

export class Scene3D {
  constructor(canvas) {
    const r = this.r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.0; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
    this.dpr = Math.min(devicePixelRatio || 1, 2);
    const s = this.s = new T.Scene();
    this.pm = new T.PMREMGenerator(r); this.env0 = this.pm.fromScene(new RoomEnvironment()).texture; s.environment = this.env0; this.tl = new T.TextureLoader(); this.tex = {};
    this.cam = new T.PerspectiveCamera(42, 1, .1, 700);
    this.sol = new T.HemisphereLight('#fff', '#886', 1); s.add(this.sol);
    const L = this.soleil = new T.DirectionalLight('#fff', 3); L.castShadow = true; L.shadow.mapSize.set(2048, 2048);
    Object.assign(L.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 70 }); L.shadow.bias = -.0006; L.shadow.normalBias = .04; s.add(L, L.target);
    this.monde = new T.Group(); s.add(this.monde);
    this.pose = V(0, 3, 10); this.vise = V(0, 1, 0); this.mode = ''; this.t = 0; this.v = 0; this.sv = 0;
    this.libre = { x: 0, y: 0, w: 1, h: 1 }; this.humeur = 'calme'; this.humeurT = 0; this.niveauVoix = 0; this.lents = 0; this.secousse = 0;
    this.beau = Math.max(innerWidth, innerHeight) > 950 && (navigator.hardwareConcurrency || 4) > 4; const c = this.comp = new EffectComposer(r, new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 })); c.addPass(new RenderPass(s, this.cam)); this.halo = new UnrealBloomPass(new T.Vector2(4, 4), .26, .55, .86); c.addPass(this.halo); c.addPass(new OutputPass());
    this.calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
  }
  async charge(progres) {
    const G = new GLTFLoader(); let nb = 0; const lire = this.lire = async n => { const j = await (await fetch(`m_${n}.json`)).json(); progres?.(++nb); return (await G.parseAsync(Uint8Array.from(atob(j.glb), c => c.charCodeAt(0)).buffer, '')).scene; };
    const perso = async (nom, rimc) => {
      const o = await lire(nom), map = this.image2(nom + '.jpg', true), nm = this.image2(nom + '_n.jpg'), n = {}, R = {};
      const P = matiere(new T.MeshPhysicalMaterial({ map, normalMap: nm, normalScale: new T.Vector2(1, 1), roughness: .56, sheen: .35, sheenRoughness: .5, sheenColor: new T.Color('#ffffff'), clearcoat: .1, clearcoatRoughness: .45 }), { fixe: true, type: 0, rim: .8, rimc });
      o.traverse(m => { n[m.name] = m; if (!m.isMesh) return; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; const q = m.material.name; if (q.startsWith('peau_')) m.material = P; else if (/foulard/.test(q)) { m.material.roughness = .95; matiere(m.material, { fixe: true, type: 4, rim: .5 }); } else if (/cuir/.test(q)) matiere(m.material, { fixe: true, type: 2 }); else if (/crete/.test(q)) matiere(m.material, { fixe: true, type: 1, rim: .4 }); });
      for (const k of ['tete', 'machoire', 'brasG', 'brasD', 'jambeG', 'jambeD', 'queue1', 'queue2', 'queue3', 'torse', 'paupiereG', 'paupiereD']) if (n[k]) R[k] = { r: n[k].rotation.clone(), p: n[k].position.clone() };
      return { o, n, R, am: { joie: 0, oups: 0, triste: 0, coucou: 0, ruse: 0 }, humeur: 'calme', humeurT: 0, cl: 1 + Math.random() * 2, voix: 0 };
    };
    this.A = await perso('nino', '#dcffb8'); this.Z = await perso('zigzag', '#e9d0ff'); this.nino = this.A.o; this.n = this.A.n;
    this.zauto = await lire('bolide'); this.zauto.traverse(o => { if (o.isMesh) this.laque(o); if (o.isMesh && o.material.name === 'peinture') { o.material = o.material.clone(); o.material.color.set('#5a2bb8'); matiere(o.material, { fixe: true, type: 8, rim: .25 }); } if (/^(macaron)/.test(o.name)) o.visible = false; }); this.zroues = []; this.zauto.traverse(o => /^roue_/.test(o.name) && this.zroues.push(o));
    this.zauto.add(this.Z.o); this.Z.o.position.set(0, .33, -.1); this.Z.o.scale.setScalar(.8); this.Z.n.jambeG.visible = this.Z.n.jambeD.visible = false; this.s.add(this.zauto); this.zauto.visible = false; this.ecart = 9; this.ecartV = 9;
    const d = await lire('decors'); this.props = {};
    for (const c of [...d.children]) this.props[c.name] = this.fusionne(c);
    this.pteroModele = d.getObjectByName('ptero');
    this.particules();
  }
  image2(f, coul, rep) { const t = this.tex[f] ||= this.tl.load(f); if (coul) t.colorSpace = T.SRGBColorSpace; t.flipY = !!rep; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; return t; }
  laque(o) { const m = o.material, n = m.name; o.castShadow = true; o.receiveShadow = true; if (m.fait) return; m.fait = true; if (n === 'peinture' || n === 'second') { m.clearcoat = 1; m.clearcoatRoughness = .06; m.roughness = .34; m.envMapIntensity = 1.2; matiere(m, { fixe: true, type: 8, rim: .22 }); } else if (/pneu|sombre/.test(n)) matiere(m, { fixe: true, type: 7 }); else if (/chrome|or/.test(n)) m.envMapIntensity = 1.5; if (/blanc|noir|phare/.test(n)) m.vertexColors = false; }
  prepare() { for (const n of Object.keys(MONDES)) { this.image2(`sol_${n}.jpg`, true, true); this.image2(`sol_${n}_n.jpg`, false, true); } }
  // Chaque décor devient une seule géométrie colorée : peu d'appels de dessin, fluide sur téléphone
  fusionne(o) {
    o.position.set(0, 0, 0); o.updateMatrixWorld(true); const A = [], B = [];
    o.traverse(m => {
      if (!m.isMesh) return; const leg = /^herbe/.test(o.name), ty = TYPE(m.material.name), cl_ = leg ? 1.75 : ty === 3 ? 1.32 : 1, g = m.geometry.clone(); for (const k of ['position', 'normal']) { const q = g.attributes[k], f = new Float32Array(q.count * 3); for (let i = 0; i < q.count; i++) { f[i * 3] = q.getX(i); f[i * 3 + 1] = q.getY(i); f[i * 3 + 2] = q.getZ(i); } g.setAttribute(k, new T.BufferAttribute(f, 3)); } g.applyMatrix4(m.matrixWorld);
      const n = g.attributes.position.count, c = new Float32Array(n * 3), k = m.material.color, vc = g.attributes.color, e = m.material.emissiveIntensity > .5 && m.material.emissive.getHex() > 0;
      for (let i = 0; i < n; i++) { c[i * 3] = cl_ * k.r * (vc ? vc.getX(i) : 1); c[i * 3 + 1] = cl_ * k.g * (vc ? vc.getY(i) : 1); c[i * 3 + 2] = k.b * (vc ? vc.getZ(i) : 1); }
      for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal') g.deleteAttribute(a);
      g.setAttribute('color', new T.BufferAttribute(c, 3)); if (leg || (ty === 3 && m.material.name === 'sec')) { const N = g.attributes.normal; for (let i = 0; i < n; i++) N.setXYZ(i, N.getX(i) * .25, .95, N.getZ(i) * .25); }
      g.setAttribute('det', new T.BufferAttribute(new Float32Array(n).fill(TYPE(m.material.name)), 1)); (e ? B : A).push(g.index ? g.toNonIndexed() : g);
    });
    return { mat: A.length ? mergeGeometries(A) : null, lum: B.length ? mergeGeometries(B) : null };
  }
  instance(nom, n) {
    const p = this.props[nom], L = [];
    if (p.mat) { const m = new T.InstancedMesh(p.mat, this.matP ||= matiere(new T.MeshStandardMaterial({ vertexColors: true, roughness: .68, envMapIntensity: .6, side: T.DoubleSide }), { rim: .22 }), n); m.castShadow = !/herbe|galet|coqui|nuage/.test(nom); m.receiveShadow = nom !== 'nuage'; L.push(m); }
    if (p.lum) L.push(new T.InstancedMesh(p.lum, this.matL ||= new T.MeshBasicMaterial({ vertexColors: true }), n));
    for (const m of L) { m.count = 0; m.frustumCulled = false; this.monde.add(m); }
    return L;
  }
  async voiture(id, coul) {
    const a = AUTOS.find(x => x.id === id) || AUTOS[0]; const vieux = this.auto;
    this.cache ||= {}; const g = this.cache[a.id] ||= await this.lire(a.id);
    if (vieux && vieux !== g) this.s.remove(vieux);
    this.auto = g; this.autoInfo = a; this.s.add(g); this.roues = [];
    g.traverse(o => { if (o.isMesh) { this.laque(o); if (coul && o.material.name === 'peinture') o.material.color.set(coul); } if (/^roue_/.test(o.name)) this.roues.push(o); });
    this.assoit(this.assis !== false);
  }
  assoit(oui) {
    this.assis = oui; const n = this.nino; if (!this.auto) return;
    this.n.jambeG.visible = this.n.jambeD.visible = !oui;
    if (oui) { this.auto.add(n); n.position.set(0, this.autoInfo.y, -.1); n.scale.setScalar(.8); n.rotation.set(0, 0, 0); } else { this.s.add(n); n.scale.setScalar(1); }
  }
  // ---------- piste ----------
  piste(n, graine) {
    const R = hasard(graine * 7919 + 13), P = [], F = [], U = [], H = [], arrets = [], boucles = []; let x = 0, z = -40, cap = 0, l = 0;
    const pose = (p, u) => { P.push(p); U.push(u); H.push(cap); };
    const droit = d => { for (let i = 0; i < d; i++) { x += Math.sin(cap); z += Math.cos(cap); pose(V(x, .3, z), V(0, 1, 0)); } };
    droit(40); arrets.push(P.length - 1);
    for (let k = 0; k < n; k++) {
      const type = n < 2 ? 'x' : k % 4 === 3 ? (k % 8 === 3 ? 'looping' : 'bosse') : 'courte'; droit(type === 'courte' ? 2 : 5);
      if (type === 'looping') {
        const r = 5.6, N = 40, c = cap, lat = 6.6; boucles.push([P.length, P.length + N]);
        for (let i = 1; i <= N; i++) { const a = i / N * Math.PI * 2, f = Math.sin(a) * r, h = (1 - Math.cos(a)) * r, w = lat * lisse(i / N); pose(V(x + Math.sin(c) * f + Math.cos(c) * w, .3 + h, z + Math.cos(c) * f - Math.sin(c) * w), V(-Math.sin(c) * Math.sin(a), Math.cos(a), -Math.cos(c) * Math.sin(a))); }
        x += Math.cos(c) * lat; z -= Math.sin(c) * lat; droit(6);
      } else {
        const but = (cap > 0 ? -1 : cap < 0 ? 1 : R() < .5 ? -1 : 1) * (.18 + R() * .4), c0 = cap, N = type === 'bosse' ? 34 : type === 'courte' ? 16 : 38, h = type === 'bosse' ? 3.4 + R() * 1.6 : 0;
        for (let i = 1; i <= N; i++) { cap = lerp(c0, but, lisse(i / N)); x += Math.sin(cap); z += Math.cos(cap); pose(V(x, .3 + h * Math.sin(i / N * Math.PI) ** 2, z), null); }
      }
      droit(type === 'courte' ? 3 : 8); arrets.push(P.length - 1);
    }
    droit(60);
    const m = P.length;
    for (let i = 0; i < m; i++) { const f = P[Math.min(i + 1, m - 1)].clone().sub(P[Math.max(i - 1, 0)]).normalize(); F.push(f); if (!U[i]) { const d = V().crossVectors(f, V(0, 1, 0)).normalize(); U[i] = V().crossVectors(d, f).normalize(); } }
    this.P = P; this.F = F; this.U = U; this.arrets = arrets; this.boucles = boucles; this.sMax = m - 2;
  }
  ruban(profil, coul, rough = .35, tx = null) {
    const n = this.P.length, k = profil.length, pos = new Float32Array(n * k * 3), uv = new Float32Array(n * k * 2), ix = [], d = V(), p = V();
    for (let i = 0; i < n; i++) { d.crossVectors(this.F[i], this.U[i]).normalize(); for (let j = 0; j < k; j++) { p.copy(this.P[i]).addScaledVector(d, profil[j][0]).addScaledVector(this.U[i], profil[j][1]); p.toArray(pos, (i * k + j) * 3); uv[(i * k + j) * 2] = j / (k - 1); uv[(i * k + j) * 2 + 1] = i / 7; } }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < k - 1; j++) { const a = i * k + j, b = a + 1, c = a + k, e = c + 1; ix.push(a, b, c, b, e, c); }
    let g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(ix); if (k > 2) g = g.toNonIndexed(); g.computeVertexNormals();
    const m = new T.Mesh(g, new T.MeshPhysicalMaterial({ color: coul, roughness: tx ? .62 : rough, clearcoat: tx ? .25 : .7, clearcoatRoughness: tx ? .35 : .15, side: T.DoubleSide, envMapIntensity: .7, ...(tx ? { map: this.image2('sol_piste.jpg', true, true), normalMap: this.image2('sol_piste_n.jpg', false, true), normalScale: new T.Vector2(.5, .5) } : {}) })); m.receiveShadow = true; m.frustumCulled = false; this.monde.add(m); return m;
  }
  construit(nom, n, graine = 1, progres = 0) {
    const M = this.M = MONDES[nom]; this.nomMonde = nom;
    for (const c of [...this.monde.children]) { this.monde.remove(c); if (c.isInstancedMesh) c.dispose(); else if (c.isMesh || c.isPoints) { c.geometry.dispose(); if (c.material.map?.isCanvasTexture) c.material.map.dispose(); } }
    this.piste(n, graine);
    this.ruban([[-2.7, 0], [2.7, 0]], M.piste, .4, true); this.ruban([[-3.1, -.25], [-3.08, .4], [-2.98, .5], [-2.82, .5], [-2.72, .4], [-2.7, 0]], M.bord); this.ruban([[2.7, 0], [2.72, .4], [2.82, .5], [2.98, .5], [3.08, .4], [3.1, -.25]], M.bord);
    this.pointilles(); this.fleches();
    // piliers sous les bosses
    const pil = new T.InstancedMesh(new T.CylinderGeometry(.28, .36, 1, 10), new T.MeshStandardMaterial({ color: M.bord, roughness: .4 }), 90); let q = 0; const mm = new T.Matrix4();
    for (let i = 0; i < this.P.length && q < 90; i += 7) { const p = this.P[i]; if (p.y > 1 && this.U[i].y > .8) { mm.compose(V(p.x, p.y / 2 - .2, p.z), new T.Quaternion(), V(1, p.y, 1)); pil.setMatrixAt(q++, mm); } } pil.count = q; pil.frustumCulled = false; pil.castShadow = true; this.monde.add(pil);
    // sol
    const R = hasard(graine + 5), rep = { plage: 11, jungle: 6, canyon: 14, banquise: 16, foret: 6, volcan: 14 }[nom], tx = this.image2(`sol_${nom}.jpg`, true, true), tn = this.image2(`sol_${nom}_n.jpg`, false, true); tx.repeat.set(1400 / rep, 1400 / rep); tn.repeat.set(1400 / rep, 1400 / rep); this.pas = rep;
    const s = this.solM = new T.Mesh(new T.PlaneGeometry(1400, 1400), new T.MeshStandardMaterial({ map: tx, normalMap: tn, normalScale: new T.Vector2(1.1, 1.1), roughness: nom === 'banquise' ? .7 : .93, envMapIntensity: .45 }));
    s.material.onBeforeCompile = h => { h.vertexShader = 'varying vec2 vMo;\n' + h.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvMo=(modelMatrix*vec4(position,1.)).xz;'); h.fragmentShader = 'varying vec2 vMo;\n' + BRUIT + h.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n float gm=fb(vec3(vMo*.035,1.));diffuseColor.rgb*=.78+.46*gm;'); }; s.rotation.x = -Math.PI / 2; s.receiveShadow = true; this.monde.add(s);
    if (M.mer) { const e = new T.Mesh(new T.PlaneGeometry(500, 2600), new T.MeshPhysicalMaterial({ color: M.mer, roughness: .12, clearcoat: 1 })); e.rotation.x = -Math.PI / 2; e.position.set(-318, .06, 300); this.monde.add(e); const f = new T.Mesh(new T.PlaneGeometry(5, 2600), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .75 })); f.rotation.x = -Math.PI / 2; f.position.set(-68, .08, 300); this.monde.add(f); this.ecume = f; } else this.ecume = null;
    // ciel et collines
    const k = document.createElement('canvas'); k.width = 1024; k.height = 512; const y = k.getContext('2d'), g = y.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, M.haut); g.addColorStop(.62, M.bas); g.addColorStop(1, M.bas); y.fillStyle = g; y.fillRect(0, 0, 1024, 512);
    if (M.nuit) { y.fillStyle = '#fff'; for (let i = 0; i < 150; i++) { y.globalAlpha = .3 + R() * .7; y.fillRect(R() * 1024, R() * 260, 2, 2); } y.globalAlpha = 1; y.fillStyle = '#fff6cf'; y.beginPath(); y.arc(300, 130, 26, 0, 7); y.fill(); }
    else { const l = y.createRadialGradient(610, 120, 4, 610, 120, 190); l.addColorStop(0, '#fffdf0'); l.addColorStop(.12, '#fff6d8cc'); l.addColorStop(1, '#fff6d800'); y.fillStyle = l; y.fillRect(0, 0, 1024, 512); }
    M.collines.forEach((h, j) => { y.fillStyle = h; y.beginPath(); y.moveTo(0, 512); for (let i = 0; i <= 1024; i += 8) y.lineTo(i, 292 + j * 12 - (18 - j * 5) * (Math.sin(i / 1024 * Math.PI * 2 * (3 + j * 2) + j) + .6 * Math.sin(i / 1024 * Math.PI * 2 * (7 + j) + 2))); y.lineTo(1024, 512); y.fill(); });
    const ct = new T.CanvasTexture(k); ct.colorSpace = T.SRGBColorSpace; const dome = this.dome = new T.Mesh(new T.SphereGeometry(420, 40, 24), new T.MeshBasicMaterial({ map: ct, side: T.BackSide, fog: false, toneMapped: false, depthWrite: false })); dome.renderOrder = -5; this.monde.add(dome);
    { const es = new T.Scene(), d2 = new T.Mesh(dome.geometry, new T.MeshBasicMaterial({ map: ct, side: T.BackSide })), so = new T.Mesh(new T.CircleGeometry(400, 24), new T.MeshBasicMaterial({ color: new T.Color(M.sol).multiplyScalar(.75) })), li = new T.Mesh(new T.SphereGeometry(M.nuit ? 14 : 34, 16, 12), new T.MeshBasicMaterial({ color: new T.Color(M.soleil).multiplyScalar(M.nuit ? 3 : 9) })); so.rotation.x = -Math.PI / 2; so.position.y = -6; li.position.set(150, 240, 130); es.add(d2, so, li); this.envs ||= {}; this.s.environment = this.envs[nom] ||= this.pm.fromScene(es, .02, 1, 900).texture; }
    this.nu = []; if (!M.nuit) for (let i = 0; i < 15; i++) this.nu.push({ x: (R() - .5) * 420, y: 44 + R() * 44, z: (R() - .5) * 420, e: 3.6 + R() * 5, r: R() * .8 - .4 }); this.nuI = this.instance('nuage', 15); for (const m of this.nuI) m.material = new T.MeshStandardMaterial({ color: nom === 'volcan' ? '#a8606a' : '#ffffff', roughness: 1, envMapIntensity: .35, emissive: nom === 'volcan' ? '#5a2030' : '#c8dcf0', emissiveIntensity: .42 });
    this.s.fog = new T.Fog(M.collines[0], 70, 260); this.sol.color.set(M.bas); this.sol.groundColor.set(M.sol); this.sol.intensity = M.amb; this.soleil.color.set(M.soleil); this.soleil.intensity = M.force; this.s.environmentIntensity = M.nuit ? 1.5 : .6;
    // le volcan grandit à l'horizon de monde en monde
    const v = this.volc = new T.Group(); for (const [ge, b] of [[this.props.volcan.mat, 0], [this.props.volcan.lum, 1]]) v.add(new T.Mesh(ge, b ? new T.MeshBasicMaterial({ vertexColors: true, fog: false }) : matiere(new T.MeshStandardMaterial({ vertexColors: true, roughness: .9, fog: false }), {}))); v.rotation.y = Math.PI; v.scale.setScalar(3 + progres * 1.1); this.monde.add(v); this.volcFixe = null;
    // portiques
    if (n > 1) for (const i of [this.arrets.at(-1)]) for (const m of this.instance('portique', 1)) { m.count = 1; this.repere(i, mm); m.setMatrixAt(0, mm); }
    // décors le long de la piste
    const noms = Object.entries(M.props), tot = noms.reduce((a, b) => a + b[1], 0); this.pl = [];
    for (let i = 0; i < this.P.length; i += 2.6) for (const cote of [-1, 1]) {
      if (R() < .3) continue; let t = R() * tot, nm; for (const [a, b] of noms) { nm = a; if ((t -= b) < 0) break; }
      const gros = { mesa: 26, longcou: 13, tricera: 9.5, igloo: 11 }[nm] || 8, j = Math.floor(i), p = this.P[j], w = H => V(Math.cos(H), 0, -Math.sin(H)), cap = Math.atan2(this.F[j].x, this.F[j].z), d = gros + R() ** 1.6 * 34;
      const o = V(p.x, 0, p.z).addScaledVector(w(cap), cote * d); if (M.mer && o.x < -62) continue;
      let libre = true; for (let u = Math.max(0, j - 60); u < Math.min(this.P.length, j + 60); u += 3) if ((this.P[u].x - o.x) ** 2 + (this.P[u].z - o.z) ** 2 < (gros - 1.6) ** 2) { libre = false; break; }
      if (libre) this.pl.push({ nm, s: j, o, ry: /longcou|tricera|igloo/.test(nm) ? Math.atan2(p.x - o.x, p.z - o.z) : R() * 6.3, e: .85 + R() * .5, ph: R() * 6 });
    }
    if (M.arche) this.boucles.length, this.arrets.forEach((a, i) => { if (i % 3 === 1) this.pl.push({ nm: 'arche', s: a - 14, o: V(this.P[a - 14].x, 0, this.P[a - 14].z), ry: Math.atan2(this.F[a - 14].x, this.F[a - 14].z), e: 1.15, ph: 0 }); });
    // rien entre la caméra et la voiture à chaque arrêt, même quand l'écran large éloigne la caméra
    const vues = this.arrets.map(a => { const p = this.P[a], f = V().copy(this.F[a]).setY(0).normalize(), d = V().crossVectors(f, V(0, 1, 0)); return { a, p, d: f.multiplyScalar(Math.cos(.5)).addScaledVector(d, -Math.sin(.5)) }; }), rayon = { mesa: 17, longcou: 7, tricera: 5.5, igloo: 6.5 };
    this.pl = this.pl.filter(o => o.nm === 'arche' ? !vues.some(v => o.s > v.a && o.s < v.a + 24) : !vues.some(v => { const x = o.o.x - v.p.x, z = o.o.z - v.p.z, u = cl(x * v.d.x + z * v.d.z, 0, 22), r = (rayon[o.nm] || 4) * o.e + 2.2; return (x - v.d.x * u) ** 2 + (z - v.d.z * u) ** 2 < r * r; }));
    // herbes, fleurs et galets au ras de la piste
    for (const [nm, w] of Object.entries(M.ras || {})) for (let i = 0; i < this.P.length; i += 1.15) for (const cote of [-1, 1]) { if (R() > w / 14) continue; const j = Math.floor(i), p = this.P[j], cap = Math.atan2(this.F[j].x, this.F[j].z), d = 3.5 + R() ** 1.5 * 13, o = V(p.x, 0, p.z).add(V(Math.cos(cap) * cote * d, 0, -Math.sin(cap) * cote * d)); let libre = true; for (let u = Math.max(0, j - 46); u < Math.min(this.P.length, j + 46); u += 2) if ((this.P[u].x - o.x) ** 2 + (this.P[u].z - o.z) ** 2 < 11.5) { libre = false; break; } if (libre) this.pl.push({ nm, s: j, o, ry: R() * 6.3, e: .9 + R() * .9, ph: 0 }); }
    this.cap = nm => M.ras?.[nm] ? 150 : 46; this.inst = {}; for (const nm of new Set(this.pl.map(p => p.nm))) this.inst[nm] = this.instance(nm, this.cap(nm));
    // étoiles à ramasser
    this.et = []; for (let k = 1; k < this.arrets.length; k++) for (let j = 0; j < 4; j++) this.et.push({ s: this.arrets[k] - 13 + j * 3, vu: false }); this.etI = this.instance('etoile', 24);
    // ptérodactyle
    const pt = this.ptero = this.pteroModele?.clone(); if (pt) { pt.scale.setScalar(1.6); this.monde.add(pt); this.aG = pt.getObjectByName('aileG'); this.aD = pt.getObjectByName('aileD'); }
    // neige, lucioles, braises
    if (M.neige) { const N = 260, a = new Float32Array(N * 3); for (let i = 0; i < N * 3; i++) a[i] = (R() - .5) * (i % 3 === 1 ? 24 : 60); const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.BufferAttribute(a, 3)); this.flocons = new T.Points(ge, new T.PointsMaterial({ color: M.neige, size: nom === 'banquise' ? .22 : .16, transparent: true, opacity: .9 })); this.flocons.frustumCulled = false; this.monde.add(this.flocons); } else this.flocons = null;
    this.sv = this.arrets[0]; this.k = 0; this.route = null; this.fen = -999;
  }
  repere(s, m = new T.Matrix4()) {
    s = cl(s, 0, this.sMax); const i = Math.floor(s), f = s - i, p = this._p ||= V(), F = this._f ||= V(), U = this._u ||= V(), X = this._x ||= V();
    p.lerpVectors(this.P[i], this.P[i + 1], f); F.lerpVectors(this.F[i], this.F[i + 1], f).normalize(); U.lerpVectors(this.U[i], this.U[i + 1], f).normalize(); X.crossVectors(U, F).normalize(); U.crossVectors(F, X); return m.makeBasis(X, U, F).setPosition(p);
  }
  pointilles() { // lignes blanches discontinues au milieu
    const n = this.P.length, pos = [], ix = [], d = V(), p = V(); for (let i = 2; i < n - 3; i += 5) { const b = pos.length / 3; for (let k = 0; k < 4; k++) { const q = i + k * .85, a = Math.floor(q); d.crossVectors(this.F[a], this.U[a]).normalize(); p.lerpVectors(this.P[a], this.P[a + 1], q - a).addScaledVector(this.U[a], .02); for (const e of [-.09, .09]) pos.push(p.x + d.x * e, p.y + d.y * e, p.z + d.z * e); } for (let k = 0; k < 3; k++) { const a = b + k * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: '#fff', roughness: .6, side: T.DoubleSide })); m.receiveShadow = true; m.frustumCulled = false; this.monde.add(m); }
  fleches() { // plaques d'accélération avant les grandes figures
    const L = this.boucles.map(b => b[0] - 5); if (!L.length) return; const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#12b5ff'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#eafcff'; for (const y of [4, 48, 92]) { x.beginPath(); x.moveTo(14, y + 32); x.lineTo(64, y); x.lineTo(114, y + 32); x.lineTo(114, y + 16 + 24); x.lineTo(64, y + 14); x.lineTo(14, y + 40); x.fill(); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; for (const i of L) { const m = new T.Mesh(new T.PlaneGeometry(3.4, 4.4), new T.MeshBasicMaterial({ map: t })), k = this.repere(i); m.applyMatrix4(new T.Matrix4().makeRotationX(-Math.PI / 2)); m.applyMatrix4(new T.Matrix4().makeRotationY(Math.PI)); m.applyMatrix4(k); m.position.y += .03; this.monde.add(m); } }
  // ---------- particules ----------
  particules() {
    const N = this.nP = 240; this.pi = new T.InstancedMesh(new T.PlaneGeometry(.26, .16), new T.MeshBasicMaterial({ side: T.DoubleSide }), N); this.pi.frustumCulled = false; this.s.add(this.pi);
    this.pt = Array.from({ length: N }, () => ({ v: 0, p: V(), d: V(), r: V(), g: 0, e: 1 })); this.pj = 0; const c = new T.Color(); for (let i = 0; i < N; i++) this.pi.setColorAt(i, c.set('#fff')); this.pz = new T.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < N; i++) this.pi.setMatrixAt(i, this.pz);
  }
  jet(p, n, coul, { f = 6, g = 9, vie = 1.6, e = 1, dir = null } = {}) {
    const c = this._c ||= new T.Color(); if (this.calme) n = Math.ceil(n / 3);
    for (let i = 0; i < n; i++) { const q = this.pt[this.pj], a = Math.random() * 6.28, u = Math.random(); q.v = q.vie = vie * (.6 + Math.random() * .6); q.p.copy(p); q.d.set(Math.cos(a) * f * u, (.5 + Math.random()) * f, Math.sin(a) * f * u); if (dir) q.d.multiplyScalar(.35).addScaledVector(dir, f); q.r.set(Math.random() * 9, Math.random() * 9, 0); q.g = g; q.e = e; this.pi.setColorAt(this.pj, c.set(coul[i % coul.length])); this.pj = (this.pj + 1) % this.nP; }
    this.pi.instanceColor.needsUpdate = true;
  }
  // ---------- actions ----------
  panneau(r) { this.libre = r; }
  exprime(h, d = 1.4, qui = this.A) { if (qui) { qui.humeur = h; qui.humeurT = d; } }
  zig(h, d) { this.exprime(h, d, this.Z); }
  grande() { const k = this.k + 1; if (!this.arrets || k >= this.arrets.length) return false; return this.arrets[k] - this.arrets[this.k] > 34; }
  roule() { // avance jusqu'à l'arrêt suivant
    if (!this.arrets) return Promise.resolve(); this.k = Math.min(this.k + 1, this.arrets.length - 1); const a = this.sv, b = this.arrets[this.k], bcl = this.boucles.some(([u, w]) => u >= a && w <= b); this.route?.fin?.();
    return new Promise(fin => { this.route = { a, b, t: 0, d: this.calme ? .9 : bcl ? 2.7 : b - a > 34 ? 1.9 : 1.05, fin, court: b - a <= 34 }; this.exprime('joie', 1.2); this.sons?.('boost'); });
  }
  vaAu(k) { this.route = null; this.k = k; this.sv = this.arrets[k]; }
  tremble(x) { if (!this.calme) this.secousse = x; }
  eruption(lettres) { // les lettres jaillissent du cratère
    const p = this.volcFixe; if (!p) return; this.vol ||= []; const e = this.volc.scale.x, R = Math.random;
    lettres.forEach((l, i) => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.font = '700 104px Andika,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 14; x.lineJoin = 'round'; x.strokeStyle = '#1d2233'; x.strokeText(l, 64, 60); x.fillStyle = ['#ffe04a', '#ff5a3d', '#6fe3ff', '#8dff7a', '#ff9bd2'][i % 5]; x.fillText(l, 64, 60); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: t, fog: false, toneMapped: false })); s.scale.setScalar(4.4); s.position.copy(p).add(V(0, 8.4 * e, 0)); this.s.add(s); this.vol.push({ s, d: V((R() - .5) * 34, 10 + R() * 9, (R() - .5) * 14 - 12), v: 4.5, att: i * .07 }); });
    this.tremble(.5);
  }
  situe(mode) {
    if (mode === this.mode && mode !== 'course') return; const avant = this.mode; this.mode = mode; this.tm = 0;
    this.assoit(!['accueil', 'histoire2', 'pause', 'amis'].includes(mode));
    if (mode === 'histoire1') { const p = this.P[this.arrets[0]]; this.volcFixe = V(p.x + 6, -1, p.z + 85); this.volc.scale.setScalar(2.4); } else if (this.volcFixe && avant === 'histoire2') this.volcFixe = null;
    if (['histoire1', 'histoire2', 'histoire3', 'garage', 'accueil', 'amis', 'defi'].includes(mode)) this.saute = true; this.zauto.visible = ['course', 'defi', 'histoire3', 'arrivee', 'amis'].includes(mode); if (mode === 'defi') this.ecart = this.ecartV = 6.5;
  }
  // ---------- boucle ----------
  image(dt) {
    if (!this.auto || !this.P) return; dt = Math.min(dt, .05); this.t += dt; this.tm = (this.tm || 0) + dt; const t = this.t, w = this.r.domElement.clientWidth, h = this.r.domElement.clientHeight;
    if (this.tw !== w || this.th !== h || this.pr !== this.dpr) { this.tw = w; this.th = h; this.pr = this.dpr; this.r.setPixelRatio(this.dpr); this.r.setSize(w, h, false); this.comp.setPixelRatio(this.dpr); this.comp.setSize(w, h); }
    // voiture
    const av = this.sv; if (this.route) { const R = this.route; R.t += dt / R.d; const e = R.t >= 1 ? 1 : R.t < .5 ? 2.6 * R.t * R.t / 1.3 : 1 - (2 - 2 * R.t) ** 2 / 2; this.sv = lerp(R.a, R.b, e); if (R.t >= 1) { this.route = null; R.fin(); } }
    this.v = lerp(this.v, (this.sv - av) / Math.max(dt, .001), .3); this.moteur?.(this.v);
    this.repere(this.sv, this.auto.matrix); this.auto.matrix.decompose(this.auto.position, this.auto.quaternion, this.auto.scale);
    const voie = this.zauto.visible ? 1.3 : 0; this.vo = lerp(this.vo || 0, voie, .1); { const X = V().crossVectors(this._u, this._f).normalize(); this.auto.position.addScaledVector(X, this.vo); }
    if (this.zauto.visible) { const av2 = this.zs || 0; this.ecartV = lerp(this.ecartV, this.ecart + Math.sin(t * .8) * .5, 1 - Math.exp(-1.6 * dt)); const zs = this.sv + this.ecartV; this.zs = zs; const f0 = V().copy(this._f), u0 = V().copy(this._u), p0 = V().copy(this._p); this.repere(zs, this.zauto.matrix); this.zauto.matrix.decompose(this.zauto.position, this.zauto.quaternion, this.zauto.scale); this.zauto.position.addScaledVector(V().crossVectors(this._u, this._f).normalize(), -1.35); for (const r of this.zroues) r.rotation.x += (zs - av2) / .45; if (this.mode === 'defi' || this.mode === 'amis' || this.mode === 'histoire3') this.zauto.rotateY(Math.PI - .35); this._f.copy(f0); this._u.copy(u0); this._p.copy(p0); }
    const rl = this.v < 1; if (rl) this.auto.position.y += Math.sin(t * 38) * .006; for (const r of this.roues) r.rotation.x += (this.sv - av) / .45;
    const p = this.auto.position, F = V().copy(this._f), U = V().copy(this._u), D = V().crossVectors(F, U).normalize();
    if (this.v > 12 && Math.random() < .7) this.jet(p.clone().addScaledVector(F, -1.9).addScaledVector(U, .6), 1, ['#ffd23e', '#ff7a1f', '#ffffff'], { f: 5, g: 2, vie: .5, e: .9, dir: F.clone().negate() });
    // étoiles
    { const m = this._m ||= new T.Matrix4(), q = new T.Quaternion(); let n = 0; for (const e of this.et) { if (e.vu || e.s < this.sv - 6 || e.s > this.sv + 90) continue; if (this.sv > e.s - .8) { e.vu = true; if (this.v > 1) { this.jet(this.P[e.s].clone().addScaledVector(this.U[e.s], 1.4), 7, ['#ffe04a', '#fff6c0', '#ffb01f'], { f: 5, vie: .8 }); this.sons?.('etoile'); } continue; } if (n < 24) { const a = V().copy(this.P[e.s]).addScaledVector(this.U[e.s], 1.5 + Math.sin(t * 3 + e.s) * .15); q.setFromAxisAngle(V(0, 1, 0), t * 2.4 + e.s); m.compose(a, q, V(1, 1, 1)); for (const i of this.etI) i.setMatrixAt(n, m); n++; } } for (const i of this.etI) { i.count = n; i.instanceMatrix.needsUpdate = true; } }
    this.anime(dt, t); this.decor(dt, t, p);
    // caméra
    const cote = this.tw / this.th, L = this.libre, zoom = cl(this.th / Math.max(80, L.h) * .55, 1, 1.9) * cl(1.25 / Math.max(.45, L.w / L.h), 1, 1.55); let c = V(), v = V(), k = 4;
    if (this.mode === 'course') {
      const b = this.boucles.find(([a, z]) => this.sv > a - 9 && this.sv < z + 5 && this.route);
      if (b) { const m = this.P[Math.round((b[0] + b[1]) / 2)], a = this.P[b[0]]; v.set((m.x + a.x) / 2, 5.6, (m.z + a.z) / 2); v.lerp(p, .35); const d = V().crossVectors(this.F[b[0]], V(0, 1, 0)); c.copy(a).addScaledVector(d, 19).addScaledVector(this.F[b[0]], -9); c.y = 6.5; k = 3.5; }
      else if (this.route && this.route.t < .72 && !this.route.court) { c.copy(p).addScaledVector(F, -8.6 * zoom).addScaledVector(V(0, 1, 0), 4.0 * zoom).addScaledVector(D, 1.4); v.copy(p).addScaledVector(F, 7); v.y += 1; k = 5; }
      else { const a = -.5 + Math.sin(t * .22) * .05; c.copy(p).addScaledVector(F, Math.cos(a) * 6.4 * zoom).addScaledVector(D, Math.sin(a) * 6.4 * zoom); c.y += 2.5 * zoom; v.copy(p); v.y += 1.35; k = 2.6; }
    } else if (this.mode === 'accueil' || this.mode === 'pause') { const a = -.3 + Math.sin(t * .2) * .06, m = p.clone().addScaledVector(D, .75).addScaledVector(F, .5); c.copy(m).addScaledVector(F, Math.cos(a) * 8 * zoom).addScaledVector(D, Math.sin(a) * 8 * zoom); c.y += 2.5 * zoom; v.copy(m); v.y += 1.25; k = 3; }
    else if (this.mode === 'garage') { const a = t * .45; c.set(p.x + Math.sin(a) * 7 * zoom, p.y + 2.8 * zoom, p.z + Math.cos(a) * 7 * zoom); v.copy(p); v.y += 1.1; k = 4; }
    else if (this.mode === 'histoire1') { const q = this.volcFixe; c.set(q.x - 9 + this.tm * .9, 3 + this.tm * .5, q.z - 62 + this.tm * 1.6); v.set(q.x, 17, q.z); k = 9; }
    else if (this.mode === 'histoire2') { const a = -.55 + this.tm * .05, m = p.clone().addScaledVector(D, 1.2); c.copy(m).addScaledVector(F, Math.cos(a) * 7.4 * zoom).addScaledVector(D, Math.sin(a) * 7.4 * zoom); c.y += 2 * zoom; v.copy(m); v.y += 1.2; k = 6; }
    else if (this.mode === 'defi') { const z = this.zauto.position; c.copy(z).addScaledVector(F, -5.6 * zoom).addScaledVector(D, 1.6 + Math.sin(t * .5) * .3); c.y += 1.9 * zoom; v.copy(z); v.y += 1.35; k = 5; }
    else if (this.mode === 'histoire3') { const z = this.zauto.position; c.copy(z).addScaledVector(F, -5.2 * zoom).addScaledVector(D, 2.2 - this.tm * .16); c.y += 1.7 * zoom; v.copy(z); v.y += 1.4; k = 6; }
    else if (this.mode === 'amis') { const m = p.clone().lerp(this.zauto.position, .45); c.copy(m).addScaledVector(D, 9.5 * zoom).addScaledVector(F, .6 + Math.sin(t * .2)); c.y += 2.6 * zoom; v.copy(m); v.y += 1.2; k = 4; }
    else if (this.mode === 'arrivee') { const a = t * .5; c.copy(p).addScaledVector(F, Math.cos(a) * 7.4 * zoom).addScaledVector(D, Math.sin(a) * 7.4 * zoom); c.y += 1.7 * zoom; v.copy(p); v.y += 1.5; k = 2.4; }
    if (this.saute) { this.pose.copy(c); this.vise.copy(v); this.saute = false; } const f = 1 - Math.exp(-k * dt); this.pose.lerp(c, f); this.vise.lerp(v, Math.min(1, f * 1.5)); if (this.pose.y < .9) this.pose.y = .9;
    const C = this.cam; C.position.copy(this.pose); if (this.secousse > .01) { C.position.x += (Math.random() - .5) * this.secousse; C.position.y += (Math.random() - .5) * this.secousse; this.secousse *= .9; }
    C.aspect = cote; C.fov = lerp(C.fov, 42 + cl(this.v, 0, 45) * .42 * (this.calme ? 0 : 1), .08); C.lookAt(this.vise); C.setViewOffset(w, h, w / 2 - (L.x + L.w / 2), h / 2 - (L.y + L.h / 2), w, h); C.updateProjectionMatrix();
    this.soleil.position.copy(p).add(V(9, 20, 8)); this.soleil.target.position.copy(p); this.dome.position.set(C.position.x, -8, C.position.z); this.solM.position.set(Math.round(p.x / this.pas) * this.pas, 0, Math.round(p.z / this.pas) * this.pas);
    if (this.volcFixe) this.volc.position.copy(this.volcFixe); else this.volc.position.set(p.x + 40, -6, p.z + 235);
    if (this.beau) this.comp.render(); else this.r.render(this.s, C);
    // qualité adaptée à l'appareil
    if (dt > .036) this.lents++; else this.lents = Math.max(0, this.lents - .5); if (this.lents > 40) { this.lents = 0; if (this.beau) this.beau = false; else if (this.dpr > 1) this.dpr = Math.max(1, this.dpr - .4); else if (this.soleil.castShadow) this.soleil.castShadow = false; else if (!this.simple) { this.simple = true; this.s.traverse(o => { if (o.material?.onBeforeCompile && !o.material.defines?.SIMPLE) { (o.material.defines ||= {}).SIMPLE = 1; o.material.needsUpdate = true; } }); } }
  }
  decor(dt, t, p) {
    const m = this._m, q = new T.Quaternion(), Y = V(0, 1, 0), n = {};
    if (Math.abs(this.sv - this.fen) > 4 || !this.pr0) { this.fen = this.sv; this.pr0 = true; this.vus = this.pl.filter(o => o.s > this.sv - 55 && o.s < this.sv + 120).sort((a, b) => Math.abs(a.s - this.sv) - Math.abs(b.s - this.sv)); for (const o of this.vus) { const I = this.inst[o.nm], i = n[o.nm] ||= 0; if (i >= this.cap(o.nm)) continue; q.setFromAxisAngle(Y, o.ry); m.compose(o.o, q, V(o.e, o.e, o.e)); for (const a of I) a.setMatrixAt(i, m); o.i = i; n[o.nm]++; } for (const k in this.inst) for (const a of this.inst[k]) { a.count = n[k] || 0; a.instanceMatrix.needsUpdate = true; } }
    // les dinos spectateurs se dandinent seulement quand la voiture roule
    if (this.v > 3 || this.mode !== 'course') for (const o of this.vus) if ((o.nm === 'tricera' || o.nm === 'longcou') && o.i < 46) { const a = Math.abs(Math.sin(t * 5 + o.ph)); q.setFromEuler(new T.Euler(0, o.ry + Math.sin(t * 2.5 + o.ph) * .12, Math.sin(t * 5 + o.ph) * .05)); m.compose(V(o.o.x, a * .35, o.o.z), q, V(o.e, o.e, o.e)); for (const i of this.inst[o.nm]) { i.setMatrixAt(o.i, m); i.instanceMatrix.needsUpdate = true; } }
    if (this.ptero) { const a = t * .28; this.ptero.position.set(p.x + Math.cos(a) * 24, 13 + Math.sin(t) * 1.2, p.z + 14 + Math.sin(a) * 24); this.ptero.rotation.y = -a; const b = Math.sin(t * 6) * .5; if (this.aG) { this.aG.rotation.z = b; this.aD.rotation.z = -b; } }
    if (this.nu) { const m2 = this._m; let i = 0; for (const o of this.nu) { q.setFromAxisAngle(Y, o.r); const w = (a, b) => ((a % b) + b) % b; m2.compose(V(p.x + w(o.x + t * .9 - p.x, 420) - 210, o.y, p.z + w(o.z - p.z, 420) - 210), q, V(o.e, o.e * .8, o.e)); for (const a of this.nuI) a.setMatrixAt(i, m2); i++; } for (const a of this.nuI) { a.count = i; a.instanceMatrix.needsUpdate = true; } }
    if (this.ecume) this.ecume.position.x = -68 + Math.sin(t * .8) * 1.6;
    if (this.flocons) { const a = this.flocons.geometry.attributes.position, d = this.nomMonde === 'banquise' ? -1.4 : .5; for (let i = 0; i < a.count; i++) { let y = a.getY(i) + d * dt * (1 + i % 3 * .3); if (y < -12) y += 24; if (y > 12) y -= 24; a.setY(i, y); } a.needsUpdate = true; this.flocons.position.set(p.x, 11, p.z); }
    const e = new T.Euler(), z = V(); for (let i = 0; i < this.nP; i++) { const o = this.pt[i]; if (o.v <= 0) continue; o.v -= dt; if (o.v <= 0) { this.pi.setMatrixAt(i, this.pz); continue; } o.d.y -= o.g * dt; o.d.multiplyScalar(1 - dt * .9); o.p.addScaledVector(o.d, dt); q.setFromEuler(e.set(o.r.x + t * 7, o.r.y + t * 5, 0)); m.compose(o.p, q, z.setScalar(o.e * Math.min(1, o.v / o.vie * 2))); this.pi.setMatrixAt(i, m); } this.pi.instanceMatrix.needsUpdate = true;
    if (this.vol) { this.vol = this.vol.filter(o => { if ((o.att -= dt) > 0) { o.s.visible = false; return true; } o.s.visible = true; o.v -= dt; o.d.y -= 9 * dt; o.s.position.addScaledVector(o.d, dt); o.s.material.rotation += dt * o.d.x * .08; if (o.v < 0) { this.s.remove(o.s); o.s.material.map.dispose(); return false; } return true; }); if (this.mode === 'histoire1' && this.vol.length && Math.random() < .8) this.jet(V(this.volcFixe.x, 8.4 * this.volc.scale.x, this.volcFixe.z), 3, ['#ff5a14', '#ffb01f', '#ffe04a'], { f: 15, g: 11, vie: 2.2, e: 5 }); }
  }
  anime(dt, t) {
    if (!this.assis) { const D = V().crossVectors(this._f, this._u).normalize(), p = this.auto.position, j = this.mode === 'pause' ? Math.abs(Math.sin(t * 5)) * .8 : this.A.am.joie * Math.abs(Math.sin(t * 7)) * .5, am = this.mode === 'amis'; this.nino.position.copy(p).addScaledVector(D, am ? 1.0 : 1.95).addScaledVector(this._f, am ? 2.9 : 1.5); this.nino.position.y = .33 + j; this.nino.rotation.y = Math.atan2(this._f.x, this._f.z) + (am ? -1.1 : -.18); }
    this.A.voix = this.niveauVoix; this.Z.voix = this.niveauZ || 0; this.bouge(this.A, dt, t, this.assis, this.triste); if (this.zauto.visible) this.bouge(this.Z, dt, t + 3.3, true, this.ztriste, true);
  }
  bouge(A0, dt, t, assis, triste, z) {
    const n = A0.n, R = A0.R, A = A0.am, cour = this.mode === 'course'; for (const k in R) n[k].rotation.copy(R[k].r); A0.humeurT -= dt; if (A0.humeurT <= 0) A0.humeur = triste ? 'triste' : 'calme'; for (const k in A) A[k] = lerp(A[k], A0.humeur === k ? 1 : 0, 1 - Math.exp(-9 * dt));
    const parle = A0.voix, o = Math.sin(t * 2.2), re = !z && assis && cour && !this.route ? -.3 : 0;
    n.tete.rotation.y += Math.sin(t * .7) * .12 + re + (z && cour ? Math.PI * (this.ecartV > 2 ? .82 : 0) * A.ruse : 0); n.tete.rotation.x += o * .03 + Math.sin(t * 17) * parle * .05 - parle * .1 + A.triste * .42 - A.joie * .22 + A.ruse * .12; n.tete.rotation.z += Math.sin(t * .9) * .05 + Math.sin(t * 11) * parle * .04 + A.oups * .32 + A.ruse * Math.sin(t * 6) * .12 - (this.route ? cl(this.v, 0, 30) * .002 : 0);
    n.machoire.rotation.x += cl(parle * .8 + A.joie * .25 + A.ruse * .15, 0, .4); if (n.torse) { n.torse.rotation.x += o * .015 + parle * .05; n.torse.rotation.z += Math.sin(t * 1.3) * .02 + Math.sin(t * 9) * A.ruse * .05; } for (let i = 1; i < 4; i++) if (n['queue' + i]) n['queue' + i].rotation.z += Math.sin(t * (2 + A.joie * 8) - i * .7) * (.13 + A.joie * .16);
    const bras = assis ? -.35 : 0, ge = parle * Math.sin(t * 5.3) * .7; n.brasG.rotation.x += bras - A.joie * 2.1 + Math.sin(t * 14) * A.joie * .35 - Math.max(0, ge) * 1.1 - A.ruse * .9; n.brasD.rotation.x += bras - A.joie * 2.1 + Math.sin(t * 14 + 2) * A.joie * .35 - Math.max(0, -ge) * 1.1 - A.ruse * .9; n.brasG.rotation.z += A.oups * .5 + A.ruse * (-.3 + Math.sin(t * 12) * .12); n.brasD.rotation.z += -A.oups * .5 - A.coucou * 2.3 + Math.sin(t * 9) * A.coucou * .4 + A.ruse * (.3 - Math.sin(t * 12) * .12);
    if (!z && this.mode === 'pause') { n.brasG.rotation.x -= 1.8; n.brasD.rotation.x -= 1.8; n.jambeG.rotation.x += Math.sin(t * 5) * .4; n.jambeD.rotation.x -= Math.sin(t * 5) * .4; }
    A0.cl -= dt; let b = 0; if (A0.cl < .16) b = Math.sin(cl(A0.cl / .16, 0, 1) * Math.PI); if (A0.cl < 0) A0.cl = 1.6 + Math.random() * 3.2; b = Math.max(b, A.triste * .45, A.joie * .2, z ? .17 + A.ruse * .13 - A.oups * .17 - A.joie * .1 : 0); for (const k of ['paupiereG', 'paupiereD']) n[k].position.z = R[k].p.z + b * .17;
  }
}
