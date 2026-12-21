/* Seu Zé v3: padeiro barrigudo de perna fina, bigodão, chinelo e avental vermelho. Mãos com dedos, rosto que atua.
   Frente = +z. Medidas próprias (1,62 de altura); o grupo é ampliado para ficar grande perto do gato. */
import { THREE, v, mat, eli, cap, cx, boca, pele, Escultura } from './escultor.js';
import { Olho } from './olho.js'; import { junta } from './gato3.js';
const M4 = THREE.Matrix4;
export const PARADO = { maoE: { pos: [.33, .72, .1], rot: [Math.PI, 0, .1], curl: .5 }, maoD: { pos: [-.33, .72, .1], rot: [Math.PI, 0, -.1], curl: .5 }, incl: 0, infla: 0, gx: 0 };
const OMB = (p, L) => tronco(p).pos(L * .215, 1.165 + p.infla * .02, -.005);
/* o tronco inclina a partir do quadril */
function tronco(p) { const m = new M4().makeTranslation(0, .72, 0).multiply(new M4().makeRotationFromEuler(new THREE.Euler(p.incl || 0, p.torce || 0, p.gx || 0))).multiply(new M4().makeTranslation(0, -.72, 0)); return { m, pos: (x, y, z) => v(x, y, z).applyMatrix4(m) }; }
const braco = (p, L) => { const M = L > 0 ? p.maoE : p.maoD, a = OMB(p, L); const w = new M4().copy(mat(M.pos, M.rot)); const pulso = v(0, -.0, 0).applyMatrix4(w); const [co, pu] = junta(a, pulso, .262, .262, v(...(M.polo || [L * .8, -.7, -.7]))); w.setPosition(pu); return { a, co, pu, w, M }; };
function camisa(p) { const T = tronco(p).m, i = p.infla || 0; const P = [eli([0, .85, .045], [.262 + i * .012, .235 + i * .01, .232 + i * .022], { m: T, k: .08 }), eli([0, 1.09, -.005 + i * .02], [.212 + i * .02, .19 + i * .012, .158 + i * .03], { m: T, k: .08 }), cap([-.13, 1.19, -.01], [.13, 1.19, -.01], .085, .085, { m: T, k: .06 })];
  for (const L of [1, -1]) { const b = braco(p, L); P.push(cap(b.a, b.a.clone().lerp(b.co, .56), .083, .078, { k: .045 }), cap(b.a.clone().lerp(b.co, .56), b.a.clone().lerp(b.co, .61), .081, .081, { k: .004 })); } return P; }
function avental(p) { const T = tronco(p).m, i = p.infla || 0, m = T; const g = p.vira || 0; return [eli([0, .85, .05], [.274 + i * .012, .25 + i * .01, .245 + i * .022], { m, k: .07 }), eli([0, 1.09, .005 + i * .02], [.222 + i * .02, .2, .168 + i * .03], { m, k: .07 }), eli([0, .66, .03 + g * .03], [.255, .27, .215 + g * .03], { m, k: .07 }),
  cx([0, .9, -.27], [.6, .9, .30], .02, { m, k: .02, sub: 1 }), cx([.34, 1.26, 0], [.2, .2, .5], .05, { m, k: .02, sub: 1 }), cx([-.34, 1.26, 0], [.2, .2, .5], .05, { m, k: .02, sub: 1 }), cx([0, 1.38, 0], [.4, .16, .5], .02, { m, k: .02, sub: 1 }), cx([0, .3, 0], [.5, .15, .5], .02, { m, k: .02, sub: 1 }),
  cap([.108, 1.2, .142], [.09, 1.285, .062], .0165, .0165, { m, k: .012 }), cap([-.108, 1.2, .142], [-.09, 1.285, .062], .0165, .0165, { m, k: .012 }), cx([0, .84, .283 + i * .02], [.085, .06, .012], .01, { m, k: .004, rot: [-.05, 0, 0] })]; }
/* mão: palma + 4 dedos + polegar. dedos para +y, palma para +z; curl 0 = aberta, 1 = fechada; pin = pinça */
function mao(P, w, L, curl, pin = 0) {
  P.push(eli([0, .048, 0], [.043, .05, .022], { m: w, k: .02 }));
  for (let i = 0; i < 4; i++) { const x = (i - 1.5) * .0215, len = [.030, .035, .034, .026][L > 0 ? 3 - i : i]; const idx = L > 0 ? 3 - i : i; let c = curl * 1.35; if (pin) c = THREE.MathUtils.lerp(c, idx === (L > 0 ? 3 : 0) || i === (L > 0 ? 0 : 3) ? .62 : .25, pin); const ab = (i - 1.5) * .11 * (1 - curl); let a = v(x, .088 - Math.abs(i - 1.5) * .004, .002); let an = c * .75; for (let j = 0; j < 3; j++) { const d = v(Math.sin(ab) * Math.cos(an), Math.cos(ab) * Math.cos(an), Math.sin(an)); const b = a.clone().addScaledVector(d, len * (1 - j * .16)); P.push(cap(a, b, .0132 - j * .0006, .0126 - j * .0006, { m: w, k: j ? .004 : .012 })); a = b; an += c * .95; } }
  const s = L > 0 ? 1 : -1; const c = Math.max(curl * .9, pin * .7); const a = v(s * .028, .022, .006), b = v(s * (.066 - c * .02), .052, .016 + c * .022), d = v(s * (.076 - c * .055), .088, .02 + c * .038); P.push(cap(a, b, .0175, .0145, { m: w, k: .016 }), cap(b, d, .0145, .013, { m: w, k: .004 }));
}
function bracos(p) { const P = []; for (const L of [1, -1]) { const b = braco(p, L); P.push(cap(b.a.clone().lerp(b.co, .3), b.co, .05, .042, { k: .03 }), cap(b.co, b.pu, .047, .031, { k: .02 })); mao(P, b.w, L, b.M.curl ?? .5, b.M.pin || 0); } return P; }
function pernas(p) { const P = []; const lv = (L) => L < 0 ? (p.bate || 0) * .035 : 0; for (const L of [1, -1]) { P.push(cap([L * .1, .44, .0], [L * .105, .26, .012], .036, .041, { k: .02 }), cap([L * .105, .26, .012], [L * .11, .06, -.01], .041, .026, { k: .02 }), eli([L * .115, .042 + lv(L) * .45, .035], [.04, .026, .075], { k: .025, rot: [.12 - lv(L) * 6, L * .15, 0] })); for (let i = 0; i < 4; i++) P.push(eli([L * (.085 + i * .021), .032 + lv(L), .115 - i * .008], [.0125, .012, .017], { k: .004 })); } return P; }
function bermuda() { const P = [eli([0, .66, 0], [.215, .13, .17], { k: .05 })]; for (const L of [1, -1]) P.push(cap([L * .1, .64, 0], [L * .112, .41, .006], .095, .088, { k: .03 })); return P; }
const chinelo = (p) => { const P = []; const lv = (L) => L < 0 ? (p.bate || 0) * .035 : 0; for (const L of [1, -1]) P.push(cap([L * .11, .0095, -.03], [L * .122, .0095 + lv(L), .085], .044, .05, { achZ: .0095 / .047, zref: [0, 1, 0], k: .01 }), cap([L * .096, .055 + lv(L) * .4, .03], [L * .118, .043 + lv(L), .098], .0065, .0055, { k: .004, tag: [1, 0, 0, 0] }), cap([L * .146, .045 + lv(L) * .4, .025], [L * .118, .043 + lv(L), .098], .0065, .0055, { k: .004, tag: [1, 0, 0, 0] })); return P; };
const R0 = { ab: 0, larg: .05, curva: 0, incl: 0, sobE: [0, 0], sobD: [0, 0], boch: 0, big: 0, bico: 0 };
const YB = -.072;
/* cabeça em medidas próprias, centro no meio do crânio */
function cabeca(p) { p = { ...R0, ...p }; const ab = p.ab, P = []; const bo = p.boch;
  P.push(eli([0, .035, -.01], [.118, .125, .122], { k: .04 }), eli([.055, -.055, .018], [.082 + bo * .014, .07 - ab * .004, .092], { k: .06 }), eli([-.055, -.055, .018], [.082 + bo * .014, .07 - ab * .004, .092], { k: .06 }), eli([0, -.112 - ab * .088, .052], [.068, .038, .062], { k: .04 }), eli([0, -.10 - ab * .04, .015], [.07, .04 + ab * .04, .055], { k: .04 }), cap([0, -.1, -.02], [0, -.22, -.03], .072, .08, { k: .04 }));
  for (const L of [1, -1]) P.push(eli([L * .122, .0, -.012], [.018, .036, .026], { k: .012, rot: [0, L * .4, 0] }));
  P.push(eli([0, -.012, .134], [.034, .03, .036], { k: .022, tag: [0, 1, 0, 0] }));
  /* bigode: duas asas gordas */
  const bg = p.big; for (const L of [1, -1]) { P.push(cap([L * .014, -.05 + ab * .006, .125], [L * .062, -.062 + ab * .008 + bg * .012, .104], .0225, .021, { k: .012, tag: [1, 0, 0, 0] }), cap([L * .062, -.062 + ab * .008 + bg * .012, .104], [L * .108, -.052 + ab * .004 + bg * .034, .07], .0205, .004, { k: .012, tag: [1, 0, 0, 0] })); }
  for (const [L, k] of [[1, 'sobE'], [-1, 'sobD']]) { const [y, r] = p[k]; const cX = L * .05, cY = .088 + y, dx = .032 * Math.cos(r), dy = .032 * Math.sin(r); const pt = (X, Y) => [X, Y, -.01 + .122 * Math.sqrt(Math.max(.05, 1 - (X / .118) ** 2 - ((Y - .035) / .125) ** 2)) + .008]; P.push(cap(pt(cX - L * dx, cY - dy), pt(cX + L * dx, cY + dy), .0155, .0095, { k: .005, tag: [1, 0, 0, 0] })); }
  if (ab > .015) { const h = .004 + .036 * ab; P.push(boca([0, YB - h * .8, .1], [p.larg * (1 - .1 * ab), h, .07], p.curva, p.incl, { k: .006, sub: 1 })); } return P; }
const PINTA_ZE = `uniform float uRub;
vec3 pintar(vec3 r, vec4 t, float s, inout float rug){ vec3 pel=hx(0xd18a56), c=pel; vec2 q=r.xy; if(r.z>.0){ float bl=1.-smoothstep(.02,.055,length((q-vec2(sign(q.x)*.075,-.035))/vec2(1.,.85))); c=mix(c,hx(0xc9553a),bl*(.45+.5*uRub)); }
  c=mix(c,hx(0xd0603f),smoothstep(.3,.8,t.y)*(.6+.4*uRub)); c=mix(c,hx(0xb03020),uRub*.35); float bar=smoothstep(-.03,-.075,r.y)*smoothstep(-.03,.03,r.z)*step(-.17,r.y); c=mix(c,hx(0x7d5a48),bar*.55);
  float cab=max(max(r.z-.045+.35*(abs(r.x)-.09),.0-r.y),-1.); c=mix(c,hx(0x3a3032),bd(cab)*step(abs(r.x),.1235)); if(r.z>.03&&t.x<.4){ float b=smoothstep(.0008,.002,s); c=mix(c,mix(hx(0x7a1c22),hx(0x24060b),smoothstep(.002,.03,s)),b); }
  c=mix(c,hx(0x3a3032),smoothstep(.45,.55,t.x)); if(t.x>.5) rug=1.1; return c; }`;
const PINTA_PELE = `vec3 pintar(vec3 r, vec4 t, float s, inout float rug){ vec3 c=hx(0xd18a56); return c; }`;
const PINTA_CAMISA = `vec3 pintar(vec3 r, vec4 t, float s, inout float rug){ rug=1.2; vec3 c=hx(0xfaf6ee); return c; }`;
const PINTA_AVENTAL = `vec3 pintar(vec3 r, vec4 t, float s, inout float rug){ rug=1.2; vec3 c=hx(0xd8392c); vec2 q=r.xy-vec2(.0,.84); float b=abs(max(abs(q.x)-.074,abs(q.y)-.049))-.0014; if(r.z>.27) c=mix(c,hx(0xf6d9a0),bd(b)*.9);
  /* farinha de quem trabalha */ float f=min(length((r.xy-vec2(-.13,.95))/vec2(1.,.7))-.028,length((r.xy-vec2(-.095,.975))/vec2(.8,1.))-.016); f=min(f,length((r.xy-vec2(.12,.70))/vec2(1.2,.8))-.022); c=mix(c,hx(0xffe9dc),bd(f)*.55*step(.05,r.z)); return c; }`;
const PINTA_BERM = `vec3 pintar(vec3 r, vec4 t, float s, inout float rug){ rug=1.2; vec3 c=hx(0x2d4f8f); float b=abs(r.y-.375)-.0; return c; }`;
const PINTA_CHI = `vec3 pintar(vec3 r, vec4 t, float s, inout float rug){ return t.x>.5?hx(0x1f63c9):(r.y>.012?hx(0xf2f0ea):hx(0x1f63c9)); }`;
const O = (sup, inf, inc, cur, olhar = [0, 0], pup = [.36, .4], curI = 0) => ({ sup, inf, inc, cur, olhar, pup, curI });
export const CARAS_ZE = {
  neutro: { rosto: {}, olhos: { E: O(40, -50, 0, 0), D: O(40, -50, 0, 0) } },
  bravo: { rosto: { sobE: [-.022, .42], sobD: [-.022, .42], big: -.5, larg: .04, curva: -6 }, olhos: { E: O(24, -36, 20, 0), D: O(24, -36, 20, 0) } },
  grito: { rosto: { ab: 1.25, larg: .062, sobE: [-.018, .6], sobD: [-.018, .6], big: .9, boch: .2 }, olhos: { E: O(48, -52, 22, 0, [0, 0], [.2, .23]), D: O(48, -52, 22, 0, [0, 0], [.2, .23]) } },
  espia: { rosto: { sobE: [.012, -.1], sobD: [-.006, .1], larg: .03 }, olhos: { E: O(34, -44, 0, 0, [.42, 0]), D: O(34, -44, 0, 0, [.42, 0]) } },
  sonso: { rosto: { ab: .22, larg: .018, sobE: [.03, .0], sobD: [.03, .0], big: .5 }, olhos: { E: O(66, -30, 0, 0, [.1, .42]), D: O(66, -30, 0, 0, [.1, .42]) } },
  sono: { rosto: { ab: .9, larg: .04, sobE: [.02, -.25], sobD: [.02, -.25] }, olhos: { E: O(-12, -14, 0, -14), D: O(-12, -14, 0, -14) } },
};
export class Ze extends THREE.Group {
  constructor(h = 1) { super(); this.uR = { uRub: { value: 0 } }; const mh = pele(PINTA_ZE, this.uR); const E = (f, c, g, o) => { const e = new Escultura(f, c * h, pele(g, {}, o), PARADO); this.add(e); return e; };
    this.camisa = E(camisa, .0125, PINTA_CAMISA); this.avental = E(avental, .0095, PINTA_AVENTAL); this.bracos = E(bracos, .0072, PINTA_PELE); this.pernas = E(pernas, .0085, PINTA_PELE); this.berm = E(bermuda, .012, PINTA_BERM); this.chin = E(chinelo, .0055, PINTA_CHI); for (const e of [this.pernas, this.berm, this.chin]) e.atualizar(PARADO);
    this.cab = new THREE.Group(); this.cara = new Escultura(cabeca, .0058 * h, mh, {}); this.cab.add(this.cara); this.add(this.cab); const ol = { cor: '#ffffff', cor2: '#e9e2da', esp: 1.09 };
    this.oE = new Olho([.047, .035, .092], [.034, .038, .03], .2, mh, { ...ol, lado: -1 }); this.oD = new Olho([-.047, .035, .092], [.034, .038, .03], -.2, mh, { ...ol, lado: 1 }); this.cab.add(this.oE, this.oD);
    /* gorro de padeiro */
    const br = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .85 }); const gor = new Escultura(() => [cap([0, .118, -.012], [0, .165, -.016], .122, .118, { achX: 1, achZ: 1.02, k: .01 }), eli([0, .205, -.02], [.15, .062, .142], { k: .03 }), eli([.05, .235, .0], [.07, .045, .07], { k: .04 }), cx([0, .02, 0], [.3, .09, .3], .01, { k: .012, sub: 1 })], .009 * h, br, {}); gor.atualizar({}); this.gorro = gor; this.cab.add(gor);
    const dt = new THREE.Mesh(new THREE.CapsuleGeometry(.008, .055, 6, 16), new THREE.MeshPhysicalMaterial({ color: '#fffdf2', roughness: .3 })); dt.rotation.z = Math.PI / 2; dt.scale.z = .7; this.dentes = dt; this.cab.add(dt); const li = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), new THREE.MeshPhysicalMaterial({ color: '#e06a6a', roughness: .5 })); this.lingua = li; this.cab.add(li);
    /* vassoura */
    this.vass = new THREE.Group(); const cabo = new THREE.Mesh(new THREE.CylinderGeometry(.0125, .0125, 1.15, 16), new THREE.MeshStandardMaterial({ color: '#e8b04a', roughness: .7 })); cabo.position.y = .0; const base = new Escultura(() => [cx([0, -.6, 0], [.13, .03, .035], .02, { k: .01 })], .01, new THREE.MeshStandardMaterial({ color: '#2f9e5b', roughness: .7 }), {}); base.atualizar({}); this.vass.add(cabo, base); const cer = new THREE.MeshStandardMaterial({ color: '#f2c84b', roughness: .9 }); for (let i = 0; i < 26; i++) { const f = new THREE.Mesh(new THREE.CylinderGeometry(.007, .010, .15, 6), cer); const x = ((i % 13) - 6) * .0185; f.position.set(x * 1.08, -.69, (i < 13 ? -1 : 1) * .015); f.rotation.z = x * 1.1; this.vass.add(f); } this.vass.traverse(o => { o.castShadow = o.receiveShadow = true; }); this.add(this.vass); this.vass.visible = false; }
  pose(p) { const c = { ...PARADO, bate: p.bate || 0, ...p.corpo }; this.pernas.atualizar(c); this.chin.atualizar(c); this.camisa.atualizar(c); this.avental.atualizar(c); this.bracos.atualizar(c); const T = tronco(c); this.cab.position.copy(T.pos(0, 1.44 + (c.infla || 0) * .02, .03)); const [y, x, z] = p.giro || [0, 0, 0]; this.cab.rotation.set(x + (c.incl || 0) * .5, y, z, 'YXZ'); const e = p.estica || 1; this.cab.scale.set(1 / Math.sqrt(e), e, 1 / Math.sqrt(e));
    const r = { ...R0, ...p.rosto }; this.cara.atualizar(r); this.uR.uRub.value = p.rubor || 0; this.oE.pose(p.olhos.E); this.oD.pose(p.olhos.D); this.dentes.visible = this.lingua.visible = r.ab > .14; this.dentes.position.set(0, YB - .006, .092); this.dentes.scale.set(.7, r.larg / .06, .7); this.lingua.scale.set(r.larg * .62, .011 + r.ab * .004, .04); this.lingua.position.set(0, YB - (.004 + .036 * r.ab) * 1.3, .062);
    this.mE = braco(c, 1).w; this.mD = braco(c, -1).w; if (p.vassoura) { this.vass.visible = true; const m = this.mD.clone().multiply(mat([0, .075, .03], p.vassoura)); m.decompose(this.vass.position, this.vass.quaternion, this.vass.scale); } else this.vass.visible = false; }
}
