/* O bicho: tartaruga que vira kappa. Uma pele só, presa a um esqueleto solto; cabeça, mãos e pés têm estágios de forma já prontos (tigela, bico, dedos).
   Medidas: em pé, 2 unidades de altura (43 cm). x = frente, y = cima, z = lado. */
import * as THREE from 'three';
import { clamp, lerp, suave, cap, elip, une, tira, forma, Boneco, dobra, cor } from './util.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI;
const VERDE = cor('#5a9421'), VERDE2 = cor('#437512'), CREME = cor('#ac9c50'), CREMEE = cor('#8d7d3c'), ARO = cor('#efe6b4'), UNHA = cor('#e6dcb0'), BOCA = cor('#8e1220');
const pinta = (o, a) => { o[0] = a.r; o[1] = a.g; o[2] = a.b; }, mist = (o, a, k) => { o[0] = lerp(o[0], a.r, k); o[1] = lerp(o[1], a.g, k); o[2] = lerp(o[2], a.b, k); };

/* ---- valores que mudam a cor da pele: seca, luz de contorno, dentro d'água ---- */
export const uPele = { seco: { value: 0 }, contorno: { value: 0 }, ganho: { value: 1 }, corCont: { value: cor('#fff2cf') }, nivel: { value: -99 } };
const RUIDO = `float hs(vec3 p){ return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453); }
 float rd(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z); }`;
function pele(m, secaAteBaixo = 1) {
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, uPele); s.uniforms.kSeco = { value: secaAteBaixo };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRep; varying float vMy;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRep=position;').replace('#include <project_vertex>', '#include <project_vertex>\nvMy=(modelMatrix*vec4(transformed,1.)).y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vRep; varying float vMy; uniform float seco,contorno,kSeco,nivel,ganho; uniform vec3 corCont;' + RUIDO)
      .replace('#include <color_fragment>', `#include <color_fragment>
        { float k=seco*kSeco; if(k>0.){ float l=dot(diffuseColor.rgb,vec3(.3,.6,.1)); vec3 q=vRep*vec3(20.,44.,26.); float r=rd(q+rd(q*.5)*1.2); float racha=smoothstep(.61,.72,r); racha*=smoothstep(.40,.56,rd(vRep*7.+3.))*(1.-smoothstep(.22,.42,l)); float man=mix(rd(vRep*9.),.6,smoothstep(.22,.42,l));
          vec3 s1=mix(vec3(.33,.38,.17),vec3(.47,.47,.25),man)*(.62+l*1.3); s1*=1.-.58*racha*smoothstep(.5,1.,k); diffuseColor.rgb=mix(diffuseColor.rgb,s1,k*.92*(1.-.35*smoothstep(.3,.6,l))); } }`)
      .replace('#include <opaque_fragment>', `{ float f=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),2.6); outgoingLight*=ganho; outgoingLight+=corCont*contorno*f*(.35+.65*clamp(normal.y*.5+.6,0.,1.)); }\n#include <opaque_fragment>`); };
  return m;
}
const matPele = pele(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .44, clearcoat: .16, clearcoatRoughness: .4 })), matCasco = pele(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .46, clearcoat: .22, clearcoatRoughness: .35, side: THREE.DoubleSide }), .25);
const matCasco2 = pele(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .42, clearcoat: .16, side: THREE.DoubleSide }));
const matBico = new THREE.MeshPhysicalMaterial({ color: '#f3b118', emissive: '#6a4300', emissiveIntensity: .35, roughness: .30, clearcoat: .5, clearcoatRoughness: .2 });
const matOlho = new THREE.MeshPhysicalMaterial({ roughness: .22, clearcoat: .5, clearcoatRoughness: .08 }), matBrilho = new THREE.MeshBasicMaterial({ color: '#ffffff' });

/* ---- corpo em repouso: em pé, braços caídos ---- */
const QY = .76, LA = [0, 1], sg = (i) => i ? -1 : 1;
const PC = { peito: [0, 1.06, 0], pesc: [-.01, 1.30, 0], cab: [.02, 1.56, 0], ombro: [0, 1.225, .215], cotov: [0, 1.03, .445], punho: [.03, .86, .655], quad: [0, .76, .165], joel: [.05, .43, .20], torn: [-.01, .11, .205] };
const lz = (p, i) => [p[0], p[1], p[2] * sg(i)];
const dTronco1 = (x, y, z) => cap(x * 1.12, y, z * .98, [0, .82, 0], [0, 1.02, 0], .292, .285), dTronco2 = (x, y, z) => cap(x * 1.12, y, z * .98, [0, 1.00, 0], [-.01, 1.22, 0], .285, .222), dPesc = (x, y, z) => cap(x, y, z, [-.015, 1.24, 0], PC.cab, .178, .142);
const pecas = [{ osso: 0, d: (x, y, z) => Math.min(dTronco1(x, y, z), cap(x, y, z, [-.18, .68, 0], [-.36, .56, 0], .075, .012)) }, { osso: 1, d: dTronco2 }, { osso: 2, d: dPesc }];
const ossos = [{ a: [0, QY, 0], b: PC.peito, r: [1, 0, 0] }, { a: PC.peito, b: PC.pesc, r: [1, 0, 0] }, { a: PC.pesc, b: PC.cab, r: [1, 0, 0] }];
for (const i of LA) { const o = lz(PC.ombro, i), c = lz(PC.cotov, i), p = lz(PC.punho, i), q = lz(PC.quad, i), j = lz(PC.joel, i), t = lz(PC.torn, i);
  ossos.push({ a: o, b: c, r: [1, 0, 0] }, { a: c, b: p, r: [1, 0, 0] }, { a: q, b: j, r: [1, 0, 0] }, { a: j, b: t, r: [1, 0, 0] });
  const n = 3 + i * 4; pecas.push({ osso: n, d: (x, y, z) => cap(x, y, z, o, c, .104, .078) }, { osso: n + 1, d: (x, y, z) => cap(x, y, z, c, p, .078, .062) }, { osso: n + 2, d: (x, y, z) => cap(x, y, z, q, j, .150, .102) }, { osso: n + 3, d: (x, y, z) => cap(x, y, z, j, t, .102, .070) }); }
const comp = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), L1 = comp(PC.ombro, PC.cotov), L2 = comp(PC.cotov, PC.punho), P1 = comp(PC.quad, PC.joel), P2 = comp(PC.joel, PC.torn);
const fCorpo = (x, y, z) => { let t = une(dTronco1(x, y, z), dTronco2(x, y, z), .04); t = une(t, dPesc(x, y, z), .13); t = une(t, cap(x, y, z, [-.18, .68, 0], [-.36, .56, 0], .075, .012), .07);
  const s = z >= 0 ? 0 : 1, B = 3 + s * 4; t = une(t, une(pecas[B].d(x, y, z), pecas[B + 1].d(x, y, z), .03), .07); const pe = une(pecas[B + 2].d(x, y, z), pecas[B + 3].d(x, y, z), .04); t = une(t, pe, .075);
  // placa da barriga: um pouco saltada, com frisos
  const k = placa(x, y, z); return t - .009 * k + .006 * k * friso(y, z); };
const placa = (x, y, z) => suave(.02, .085, x) * suave(.280, .245, Math.abs(z) + .10 * suave(1.12, 1.40, y) + .12 * suave(.76, .60, y)) * suave(.56, .62, y) * suave(1.52, 1.44, y);
const friso = (y, z) => { let m = 0; for (const f of [.90, 1.12, 1.31]) { const d = Math.abs(y - f - .28 * z * z) / .014; m = Math.max(m, Math.exp(-d * d)); } return m; };
const geoCorpo = forma(fCorpo, [-.46, .02, -.74], [.36, 1.74, .74], .0120, (x, y, z, o) => { pinta(o, VERDE); mist(o, VERDE2, .6 * suave(.95, .60, y) * suave(.1, -.2, x)); const k = placa(x, y, z); mist(o, CREME, suave(.12, .88, k)); mist(o, CREMEE, .50 * k * friso(y, z)); });

/* ---- cabeça: estágios de tigela (0..1) e de bico (0..1) ---- */
const TOPO = (k) => k < .5 ? lerp(.20, .322, suave(0, .3, k)) : lerp(.322, .388, suave(.5, 1, k)); // primeiro afunda, depois a borda sobe
const YB = (x, z) => -.040 - .035 * suave(.12, .36, x) + .30 * z * z; // linha da boca
function fCabeca(k, b) { const topo = TOPO(k), corte = lerp(.36, .285, suave(0, .42, k)), RI = lerp(.03, .168, suave(0, .75, k)), fundo = topo - .074 * suave(.05, .9, k), RE = lerp(.13, .206, suave(0, .45, k)), alt = topo;
  return (x, y, z) => { let d = elip(x, y, z, [-.005, .135, 0], [.235, .205, .232]); d = Math.max(d, une(y - corte, -1, .01)); d = une(d, elip(x, y, z, [lerp(.185, .165, b), .050, 0], [lerp(.205, .165, b), lerp(.158, .125, b), lerp(.222, .200, b)]), .075); d = une(d, elip(x, y, z, [lerp(.215, .17, b), .0, 0], [lerp(.165, .11, b), lerp(.105, .085, b), lerp(.165, .145, b)]), .05); d = une(d, elip(x, y, z, [.05, .015, 0], [.235, .130, .225]), .05);
    for (const s of [-1, 1]) d = une(d, elip(x, y, z, [.030, .180, s * .160], [.108, .106, .085]), .04);
    if (k > 0) { const r = Math.hypot(x, z), q = Math.max(r - RE, y - alt, .08 - y); const qa = Math.max(r - RE + .016, 0), qb = Math.max(y - alt + .016, 0), arred = Math.min(Math.max(r - RE + .016, y - alt + .016), 0) + Math.hypot(qa, qb) - .016; d = une(d, Math.max(arred, .08 - y), .03); { const qx = Math.max(r - RI + .03, 0), qy = Math.max(fundo - y + .03, 0), buraco = Math.min(Math.max(r - RI + .03, fundo - y + .03), 0) + Math.hypot(qx, qy) - .03; d = tira(d, buraco, .022); } void q; }
    // narinas
    for (const s of [-1, 1]) d = tira(d, elip(x, y, z, [lerp(.348, .30, b), .138, s * .032], [.018, .009, .017]), .008); return d; }; }
const corCabeca = (k, b) => { const topo = TOPO(k); return (x, y, z, o, nx, ny) => { pinta(o, VERDE); mist(o, VERDE2, .35 * suave(.05, -.09, y)); const r = Math.hypot(x, z); if (k > 0) { const a = suave(.02, .60, k) * suave(topo - .042, topo - .020, y) * suave(.225, .21, r); mist(o, ARO, Math.max(a, suave(.183, .168, r) * suave(topo - .17, topo - .14, y) * suave(.05, .2, k))); } if (y > .10 && y < .165 && nx > -.4 && x > .27) for (const s of [-1, 1]) if (Math.hypot((y - .138) / .011, (z - s * .032) / .019) < 1) mist(o, cor('#143606'), .85); }; };
const MN = [-.27, -.16, -.30], MX = [.44, .43, .30];
const NT = 12, NB = 7, estagios = [];
for (let i = 0; i <= NT + NB; i++) { const k = Math.min(1, i / NT), b = Math.max(0, (i - NT) / NB), f = fCabeca(k, b), c = corCabeca(k, b), h = .0089;
  // acima da linha da boca e atrás da dobradiça fica o crânio; o resto é queixo
  const cima = forma((x, y, z) => Math.max(f(x, y, z), -Math.max(y - YB(x, z), .0 - x) - .0), MN, MX, h, (x, y, z, o, nx, ny, nz) => { c(x, y, z, o, nx, ny); if (ny < -.6 && x > .05 && Math.abs(y - YB(x, z)) < .012 && f(x, y, z) < -.022) pinta(o, b > 0 ? cor('#4a3a10') : BOCA); });
  estagios.push({ cima }); }
const geoQueixos = Array.from({ length: NB + 1 }, (_, i) => { const fB = fCabeca(1, i / NB); return forma((x, y, z) => Math.max(fB(x, y, z) + .006, y - YB(x, z) + .006, .0 - x), [-.03, -.16, -.29], [.43, .06, .29], .0092, (x, y, z, o, nx, ny) => { pinta(o, VERDE); mist(o, VERDE2, .35); if (ny > .6 && x > .02 && Math.abs(y - YB(x, z)) < .014 && fB(x, y, z) < -.022) pinta(o, i ? cor('#5a4a14') : BOCA); }); }), geoQueixo = geoQueixos[0];

/* bico: fatias da base até a ponta */
function geoBico(baixo) { const N = 26, M = 28, p = [], idx = []; for (let i = 0; i <= N; i++) { const u = i / N, w = (baixo ? .188 : .236) * Math.pow(1 - Math.pow(u, 1.35), .88) + .002; let x, t, q; if (!baixo) { x = .19 + .335 * u - .03 * u * u; t = .124 - .036 * u - .165 * u * u * u; q = -.012 - .035 * u - .062 * u * u; } else { x = .200 + .200 * u; t = .012 - .040 * u; q = -.132 + .055 * u * u; } if (t - q < .004) q = t - .004;
    for (let j = 0; j <= M; j++) { const a = j / M * 2 * PI, c = Math.cos(a), s = Math.sin(a), m = (t + q) / 2, h = (t - q) / 2; const sup = baixo ? (s > 0 ? .35 : 1) : (s > 0 ? 1.5 : .5), y = m + (s > 0 ? h * sup : h * s / Math.abs(s || 1) * Math.abs(s)) * (s > 0 ? s : 1) * (s > 0 ? 1 : (baixo ? 1 : .8)); p.push(x - .055 * c * c, y + (baixo ? .02 : .012) * c * c, w * c); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }

/* ---- casco: domo com placas e borda ---- */
function geoCasco() { // comprimento em x (1), altura em y (1), largura em z (1)
  const S = []; for (let i = -2; i <= 2; i++) S.push([i * .205, 0]); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) S.push([(i - 1.5) * .225, s * .30]);
  const NR = 78, NF = 200, p = [], c = [], idx = [], OL = cor('#87761d'), OE = cor('#4d4012'), OC = cor('#9c8b34'), t = [0, 0, 0];
  const borda = (f) => { const n = 2.25, a = Math.cos(f), b = Math.sin(f), r = Math.pow(Math.pow(Math.abs(a), n) + Math.pow(Math.abs(b), n), -1 / n); return [a * r * .5, b * r * .5]; };
  const alt = (r, x, z) => { let h = Math.pow(1 - Math.pow(Math.min(1, r / .90), 2.7), .72), g = 0; if (r < .885) { let a = 9, b = 9; for (const s of S) { const d = Math.hypot((x - s[0]) * 1.05, (z - s[1]) * .92); if (d < a) { b = a; a = d; } else if (d < b) b = d; } const e = b - a; g = Math.exp(-Math.pow(e / .020, 2)); h += .055 * suave(0, .09, e) - .03; } return [h, g]; };
  for (let i = 0; i <= NR; i++) for (let j = 0; j <= NF; j++) { const r = Math.min(1, i / (NR - 14)), f = j / NF * 2 * PI, B = borda(f), dentro = i > NR - 14 ? (i - NR + 14) / 14 : 0; let x = B[0] * r, z = B[1] * r, [h, g] = alt(r, x, z), y;
      const nm = 24, fm = (f / (2 * PI) * nm) % 1, gm = Math.exp(-Math.pow(Math.min(fm, 1 - fm) / .055, 2)); 
      if (r > .885) { const e = (r - .885) / .115; y = .10 * (1 - e) + .035 * Math.sin(e * PI) - .10 * e - .035 * gm; g = Math.max(gm * .9, Math.exp(-Math.pow((r - .893) / .012, 2))); x *= 1 + .035 * e; z *= 1 + .035 * e; } else y = .10 + .90 * h - .02 * g;
      if (dentro) { const q = 1 - .32 * dentro; x = B[0] * 1.035 * q; z = B[1] * 1.035 * q; y = -.10 - .07 * Math.sin(dentro * PI * .5); g = .8; }
      p.push(x, y, z); pinta(t, OL); mist(t, OC, .55 * (1 - g) * suave(.2, .9, h) * (r < .885 ? 1 : .3)); mist(t, OE, .88 * g); if (dentro > .2) mist(t, OE, .6); c.push(...t); }
  for (let i = 0; i < NR; i++) for (let j = 0; j < NF; j++) { const a = i * (NF + 1) + j, b = a + NF + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(idx); g.computeVertexNormals();
  const n = g.attributes.normal; for (let i = 0; i <= NR; i++) { const a = i * (NF + 1), b = a + NF; for (const q of ['X', 'Y', 'Z']) { const m = (n['get' + q](a) + n['get' + q](b)) / 2; n['set' + q](a, m); n['set' + q](b, m); } } return g; }

/* ---- mão e pé: dedos que esticam e ganham pele ---- */
const LEQ = [-.72, -.25, .25, .72];
function fPata(g, pe, fe = 0) { const L = lerp(pe ? .045 : .040, pe ? .175 : .165, g), R0 = lerp(.030, .0235, g), R1 = lerp(.026, .0165, g), base = pe ? .105 : .075, lar = pe ? .82 : 1;
  const pts = LEQ.map((a, i) => { const q = a * lar * lerp(.8, 1, g), l = L * (Math.abs(a) > .5 ? .84 : 1); return { q, a: [base * Math.cos(q) - .02, 0, base * Math.sin(q)], b: [(base + l * (1 - .52 * fe)) * Math.cos(q * (1 - .35 * fe)) - .02, pe ? -.004 : -.012 * g - .125 * fe, (base + l * (1 - .52 * fe)) * Math.sin(q * (1 - .35 * fe))], m: [(base + l * .52) * Math.cos(q * (1 - .15 * fe)) - .02, -.022 * fe, (base + l * .52) * Math.sin(q * (1 - .15 * fe))] }; });
  const f = (x, y, z) => { let d = pe ? une(elip(x, y, z, [-.012, .030, 0], [.082, .066, .072]), elip(x, y, z, [.075, .004, 0], [.085, .036, .076]), .04) : une(elip(x, y, z, [.0, 0, 0], [.045, .058, .062]), elip(x, y, z, [.062, 0, 0], [.066, .034, .066]), .02);
    let m = 9; for (const p of pts) m = Math.min(m, fe ? une(cap(x, y, z, p.a, p.m, R0, (R0 + R1) / 2), cap(x, y, z, p.m, p.b, (R0 + R1) / 2, R1), .012) : cap(x, y, z, p.a, p.b, R0, R1)); d = une(d, m, .022);
    if (g > .15 && fe < .1) { const X = x + .02, ro = Math.hypot(X, z), an = Math.atan2(z, X), am = .72 * lar * lerp(.8, 1, g); let u = 9; for (const p of pts) u = Math.min(u, Math.abs(an - p.q)); const R = base + L * lerp(.1, lerp(.93, .70, Math.min(1, u / (.235 * lar))), suave(.15, .75, g)); d = une(d, Math.max(Math.abs(y + .004 + (pe ? 0 : .01 * g)) - .0065, ro - R, Math.abs(an) - am, .02 - X), .010); }
    if (pe) d = Math.max(d, -.034 - y); return d; };
  const cr = (x, y, z, o) => { pinta(o, VERDE); mist(o, cor('#6bb11c'), .3 * g * suave(base + .02, base + .08, Math.hypot(x, z))); if (g > .2 && fe < .1) { const an = Math.atan2(z, x + .02), ro = Math.hypot(x + .02, z); let u = 9; for (const p of pts) u = Math.min(u, Math.abs(an - p.q) * ro); mist(o, cor('#b9d95c'), .85 * suave(.2, .7, g) * suave(.016, .030, u) * suave(base + .005, base + .035, ro) * suave(.80, .72, Math.abs(an))); } for (const p of pts) mist(o, UNHA, suave(.030, .018, Math.hypot(x - p.b[0] - .006, y - p.b[1] - .004, z - p.b[2]))); };
  return forma(f, [-.11, fe ? -.19 : -.075, -.23], [.30, .11, .23], .0098, cr); }
const NG = 9, maos = [], pes = []; for (let i = 0; i <= NG; i++) { maos.push(fPata(i / NG, false)); pes.push(fPata(i / NG, true)); }
const punhos = [.25, .5, .75, 1].map(k => fPata(1, false, k));

/* olho: íris por cor radial */
function texOlho() { const c = document.createElement('canvas'); c.width = 4; c.height = 512; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 512), k = (a) => a / 180; for (const [a, q] of [[0, '#050303'], [23, '#050303'], [24.5, '#3a1a08'], [32, '#4a230c'], [34, '#1c0b04'], [35.5, '#1c0b04'], [37, '#f4f2ee'], [180, '#e9e6e0']]) g.addColorStop(k(a), q); x.fillStyle = g; x.fillRect(0, 0, 4, 512); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const tampa = (r, ang) => { const g = new THREE.SphereGeometry(r, 40, 20, 0, 2 * PI, 0, ang), t = new THREE.TorusGeometry(r * Math.sin(ang), .0085, 8, 48); t.rotateX(PI / 2); t.translate(0, r * Math.cos(ang), 0); return [g, t]; };

export const TAM = { tigela: .388, RE: .206 };
export function criarKappa() {
  const raiz = new THREE.Group(), corpo = new Boneco(geoCorpo, ossos, pecas, matPele, .024); raiz.add(corpo.mesh);
  const casco = new THREE.Mesh(geoCasco(), matCasco); casco.castShadow = casco.receiveShadow = true; const gCasco = new THREE.Group(); gCasco.add(casco); raiz.add(gCasco);
  const cab = new THREE.Group(); raiz.add(cab); const mesh = (g, m) => { const q = new THREE.Mesh(g, m); q.castShadow = q.receiveShadow = true; return q; };
  const cranio = mesh(estagios[0].cima, matPele); cab.add(cranio); const queixo = new THREE.Group(); queixo.position.set(.03, -.035, 0); cab.add(queixo); const q0 = mesh(geoQueixo, matPele); q0.position.set(-.03, .035, 0); queixo.add(q0);
  const lingua = mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshPhysicalMaterial({ color: '#e0607a', roughness: .35 })); lingua.scale.set(.115, .020, .085); lingua.position.set(.19, -.072, 0); q0.add(lingua);
  const fundoBoca = mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshStandardMaterial({ color: '#5e0a14', roughness: .7 })); fundoBoca.scale.set(.10, .045, .15); fundoBoca.position.set(.10, -.045, 0); cab.add(fundoBoca);
  const bicoC = mesh(geoBico(false), matBico), bicoB = mesh(geoBico(true), matBico); bicoC.material.side = THREE.DoubleSide; const gBC = new THREE.Group(), gBB = new THREE.Group(); gBC.add(bicoC); gBB.add(bicoB); cab.add(gBC); q0.add(gBB);
  const matAgua = new THREE.MeshPhysicalMaterial({ color: '#28b2e8', roughness: .08, clearcoat: 1, emissive: '#0d86c0', emissiveIntensity: .45 }), agua = mesh(new THREE.CylinderGeometry(1, 1, .01, 48), matAgua); agua.castShadow = false; cab.add(agua); const reflexo = mesh(new THREE.SphereGeometry(1, 20, 10), new THREE.MeshBasicMaterial({ color: '#d8f4ff', transparent: true, opacity: .85 })); reflexo.castShadow = false; cab.add(reflexo);
  const tx = texOlho(); matOlho.map = tx; const olhos = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(.074, .186, s * .204); cab.add(g); const bola = mesh(new THREE.SphereGeometry(.128, 48, 40), matOlho); g.add(bola); const b1 = new THREE.Mesh(new THREE.SphereGeometry(.0185, 16, 12), matBrilho), b2 = new THREE.Mesh(new THREE.SphereGeometry(.0078, 12, 10), matBrilho); g.add(b1, b2);
    const sup = new THREE.Group(), inf = new THREE.Group(); for (const [grp, an] of [[sup, PI * .52], [inf, PI * .47]]) for (const [iq, q] of tampa(.1340, an).entries()) { if (iq && grp === inf) continue; const n = q.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) { c[i * 3] = VERDE.r * .92; c[i * 3 + 1] = VERDE.g * .92; c[i * 3 + 2] = VERDE.b * .92; } q.setAttribute('color', new THREE.BufferAttribute(c, 3)); const m = mesh(q, matCasco2); grp.add(m); } g.add(sup, inf); return { s, g, bola, b1, b2, sup, inf, fora: V(.60, .02, s * .80).normalize() }; });
  const pata = (l) => { const m = mesh(l[0], matPele), g = new THREE.Group(); g.add(m); raiz.add(g); return { g, m, l }; }, mao = LA.map(() => pata(maos)), pe = LA.map(() => pata(pes));
  const M = { TR: new THREE.Matrix4(), t: new THREE.Matrix4() }, eixY = V(0, 1, 0), mq = new THREE.Quaternion(), mb = new THREE.Matrix4();
  const orienta = (g, p, frente, cima, i) => { const X = frente.clone().normalize(), Z = V().crossVectors(X, cima).normalize(), Y = V().crossVectors(Z, X); mb.makeBasis(X, Y, Z); g.quaternion.setFromRotationMatrix(mb); g.position.copy(p); void i; };
  const P = {}; // pontos no corpo, para a câmera, os rótulos e os objetos na mão
  /* e: {pos, giro, S, ereto (0 quatro patas..1 em pé), inclina, desce, passo, anda, torce, cab:{x,y,z,yaw,pitch,roll}, olhar:[yaw,pitch], tampa, bravo, boca, tigela, bico, dedos, agua, inclAgua, mao:[{p,frente,palma,k}|null,...], pe:[...]} */
  function posar(e) {
    raiz.position.copy(e.pos); raiz.rotation.set(0, e.giro, 0); raiz.scale.set(e.S * (1 + .5 * (e.achata || 0)), e.S * (1 - (e.achata || 0)), e.S * (1 + .5 * (e.achata || 0))); raiz.updateMatrixWorld(true); const W = raiz.matrixWorld, r = e.ereto, r2 = suave(0, 1, r);
    const pitch = lerp(1.50, .06, r2) + (e.inclina || 0), bal = Math.sin(e.passo * 2 * PI), quiq = Math.abs(Math.cos(e.passo * 2 * PI)) * e.anda;
    const pel = V(lerp(-.43, 0, r2) + (e.px || 0), lerp(.262, .735, r2) - (e.desce || 0) - .055 * e.anda * r2 - .035 * (1 - quiq) * r2 + .010 * (1 - r2) * bal * e.anda, .018 * bal * e.anda * r2 + (e.pz || 0));
    const roll = (e.rola || 0) + .05 * bal * e.anda, yaw = (e.torce || 0) + .09 * Math.cos(e.passo * 2 * PI) * e.anda * r2;
    const RT = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0)).multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), roll)).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), -pitch));
    const tr = (p) => V(p[0], p[1] - QY, p[2]).applyQuaternion(RT).add(pel), F = V(1, 0, 0).applyQuaternion(RT), U = V(0, 1, 0).applyQuaternion(RT), pq = tr(PC.peito), pp = tr(PC.pesc);
    corpo.por(0, pel, pq, F, W); corpo.por(1, pq, pp, F, W);
    // pescoço e cabeça
    const c = e.cab, hj = V(lerp(.34, .055, r2) + pp.x + (c.x || 0), pp.y + lerp(.10, .235, r2) + (c.y || 0), pp.z * .6 + (c.z || 0)); corpo.por(2, pp, hj, F.clone().lerp(V(0, -1, 0), .4 * (1 - r2)), W, clamp(1.12 - .42 * (hj.distanceTo(pp) / .27 - 1), .70, 1));
    cab.position.copy(hj); cab.quaternion.setFromEuler(new THREE.Euler(0, c.yaw || 0, 0)).multiply(mq.setFromAxisAngle(V(1, 0, 0), c.roll || 0)).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), c.pitch || 0));
    const est = Math.round(clamp(e.tigela) * NT + (e.tigela >= 1 ? clamp(e.bico) * NB : 0)); cranio.geometry = estagios[est].cima; q0.geometry = geoQueixos[Math.max(0, est - NT)]; queixo.rotation.z = -(e.boca || 0);
    const kb = clamp(e.bico), kk = suave(0, 1, kb); gBC.visible = gBB.visible = kb > .01; if (kb > .01) { const o = V(.30, .045, 0), sc = lerp(.16, 1, kk); for (const g of [gBC, gBB]) { const kf = suave(0, .86, kb), sx = lerp(.30, 1, kf), sy = lerp(.22, 1, kf), sz = lerp(.50, 1, suave(.25, 1, kb)); g.scale.set(sx, sy, sz); g.position.set(o.x * (1 - sx) + .085 * (1 - kf) + .062 * suave(.45, .80, kb) * (1 - suave(.86, 1, kb)) - .004, o.y * (1 - sy) - .070 * (1 - kf), 0); /* os cantos só abrem no fim: antes, ficam dentro da bochecha */ } }
    fundoBoca.visible = (e.boca || 0) > .04; lingua.visible = (e.boca || 0) > .13 && kb < .3;
    const ag = clamp(e.agua || 0); agua.visible = reflexo.visible = ag > .02; const fr = lerp(.100, .167, ag), fy = .388 - .075 + .066 * ag; agua.scale.set(fr, 1, fr); agua.position.set(0, fy, 0); agua.rotation.set(e.aguaRoll || 0, 0, e.aguaPitch || 0); reflexo.scale.set(fr * .16, .0012, fr * .46); reflexo.position.set(-fr * .34, fy + .0062, fr * .25); reflexo.rotation.set(0, .5, 0);
    const abre = suave(.10, .3, clamp(e.tigela)) * (1 - suave(.8, 1, clamp(e.tigela))); for (const o of olhos) { o.g.position.set(.074 + .012 * abre, .186 - .010 * abre, o.s * (.204 + .034 * abre)); const [oy, op] = e.olhar || [0, 0], conv = .30; const d = V(Math.cos(op) * Math.cos(conv), Math.sin(op), 0); const ang = o.s * conv * 1.75; d.set(Math.cos(op) * Math.cos(ang + oy), Math.sin(op), Math.cos(op) * Math.sin(ang + oy)); // cada olho aponta um pouco para o seu lado
      d.lerp(o.fora, .22).normalize(); o.bola.quaternion.setFromUnitVectors(eixY, d); const lado = V().crossVectors(d, eixY).normalize(), cima = V().crossVectors(lado, d), al = .1235; o.b1.position.copy(d).addScaledVector(cima, .36).addScaledVector(lado, .24).normalize().multiplyScalar(al); o.b2.position.copy(d).addScaledVector(cima, -.40).addScaledVector(lado, -.34).normalize().multiplyScalar(al + .003);
      o.b1.visible = o.b2.visible = (e.pisca || 0) < .45; const f = o.fora, eix = V().crossVectors(eixY, f).normalize(), th = lerp(-1.32, .17, clamp(1.35 * (e.tampa || 0) + (e.pisca || 0) * (1 - 1.35 * (e.tampa || 0)))), qs = V(0, Math.cos(th), 0).addScaledVector(f, Math.sin(th)); o.sup.quaternion.setFromUnitVectors(eixY, qs.normalize()).premultiply(mq.setFromAxisAngle(f, -o.s * (e.bravo || 0))); const ti = -.92 + .92 * clamp(e.pisca || 0) + .30 * (e.tampaB || 0); o.inf.quaternion.setFromUnitVectors(eixY, V(0, -Math.cos(ti), 0).addScaledVector(f, Math.sin(ti)).normalize()); void eix; }
    // casco: grande em quatro patas, justo em pé
    const cc = V(lerp(-.16, -.155, r2), lerp(QY + .10, 1.02, r2), 0).applyQuaternion(new THREE.Quaternion()); const Cc = tr([lerp(-.02, -.150, r2), lerp(.80, .985, r2), 0]); mb.makeBasis(U, F.clone().negate(), V().crossVectors(U, F.clone().negate())); gCasco.quaternion.setFromRotationMatrix(mb); gCasco.position.copy(Cc); gCasco.scale.set(lerp(1.42, .90, r2), lerp(.47, .26, r2), lerp(1.24, .66, r2)); void cc;
    // pernas e braços
    const PA = V(0, 0, 0); for (const i of LA) { const s = sg(i);
      const ph = e.passo + (i ? .5 : 0), fase = ph - Math.floor(ph), passada = lerp(.30, .48, r2) * e.anda, est2 = .6, noAr = fase > est2, a = noAr ? (fase - est2) / (1 - est2) : 0, off = noAr ? lerp(-.5, .5, suave(0, 1, a)) : lerp(.5, -.5, fase / est2), sobe = noAr ? Math.sin(a * PI) * lerp(.07, .10, r2) * e.anda : 0;
      const quadP = V(-.70 + off * passada, 0, s * .50), emP = V(.015 + off * passada, 0, s * .175); let alvo = quadP.lerp(emP, r2); alvo.y = sobe; let frentePe = V(1, 0, s * lerp(.55, .22, r2)), inc = noAr ? .35 * Math.sin(a * PI) - .25 * a : 0;
      const pp2 = e.pe && e.pe[i]; if (pp2) { alvo.lerp(V(...pp2.p), pp2.k ?? 1); if (pp2.frente) frentePe.lerp(V(...pp2.frente), pp2.k ?? 1); inc = lerp(inc, pp2.inc || 0, pp2.k ?? 1); }
      const tor = alvo.clone().add(V(0, .098, 0)), hip = tr(lz(PC.quad, i)); if (e.nado) { hip.lerp(V(-.40, .27, s * .2), 0); }
      const jo = dobra(hip, tor, P1 * lerp(.66, 1, r2), P2 * lerp(.60, 1, r2), V(lerp(-.1, 1, r2), lerp(.25, .25, r2), s * lerp(1, .32, r2))); corpo.por(5 + i * 4, hip, jo, F, W); corpo.por(6 + i * 4, jo, tor, V(1, 0, 0), W);
      const cimaPe = V(0, 1, 0); if (pp2 && pp2.cima) cimaPe.lerp(V(...pp2.cima), pp2.k ?? 1).normalize(); const ff = frentePe.normalize().addScaledVector(V(0, 1, 0), Math.tan(inc)).normalize(); orienta(pe[i].g, tor.clone().add(V(0, -.064, 0)), ff, cimaPe); pe[i].g.scale.setScalar(1.02);
      // braço: anda (contra a perna) ou vai para onde a cena pede
      const omb = tr(lz(PC.ombro, i)), fb = (e.passo + (i ? 0 : .5)), fa = fb - Math.floor(fb), nb = fa > est2, ab = nb ? (fa - est2) / (1 - est2) : 0, ob = nb ? lerp(-.5, .5, suave(0, 1, ab)) : lerp(.5, -.5, fa / est2);
      const mq0 = V(.17 + ob * passada, .058 + (nb ? Math.sin(ab * PI) * .08 * e.anda : 0), s * .52), mp0 = tr([.09 + .17 * Math.sin((e.passo + (i ? .5 : 0)) * 2 * PI + PI) * e.anda, .735, s * .45]); const alvoM = mq0.lerp(mp0, suave(.15, .75, r)); let fm = V(1, -.12, s * .45).lerp(V(.35, -1, s * .12), suave(.15, .75, r)), pm = V(0, 1, 0).lerp(V(.25, 0, s), suave(.15, .75, r)), polo = V(lerp(-.1, -1, r2), lerp(.35, -.1, r2), s * lerp(1, .55, r2)); { const ab = (e.abaixa || 0) * (1 - r2); alvoM.x += .10 * ab; alvoM.z += s * .03 * ab; polo.lerp(V(1, -.25, s * .45), ab); } /* corpo baixo: o cotovelo vai para a frente, por baixo da borda do casco */
      const mm = e.mao && e.mao[i]; if (mm) { const k = mm.k ?? 1; alvoM.lerp(V(...mm.p), k); if (mm.frente) fm.lerp(V(...mm.frente), k); if (mm.costas) pm.lerp(V(...mm.costas), k); if (mm.polo) polo.lerp(V(...mm.polo), k); }
      const co = dobra(omb, alvoM, L1 * lerp(.80, 1, r2), L2 * lerp(.72, 1, r2), polo); corpo.por(3 + i * 4, omb, co, F, W); corpo.por(4 + i * 4, co, alvoM, F, W); orienta(mao[i].g, alvoM, fm, pm.normalize()); mao[i].g.scale.setScalar(.98);
      const gd = Math.round(clamp(e.dedos) * NG), gm = Math.round(clamp(e.dedosMao ?? e.dedos) * NG); const fe = Math.round(clamp((e.fecha && e.fecha[i]) || 0) * 4); mao[i].m.geometry = fe ? punhos[fe - 1] : maos[gm]; pe[i].m.geometry = pes[gd]; P['mao' + i] = alvoM.clone().addScaledVector(fm.normalize(), .09).applyMatrix4(W); P['punho' + i] = alvoM.clone().applyMatrix4(W); P['chaoPe' + i] = tor.clone().add(V(.03, -.098, 0)).applyMatrix4(W); P['chaoMao' + i] = alvoM.clone().add(V(.05, -.058, 0)).applyMatrix4(W); P['pe' + i] = tor.clone().add(V(.08, -.08, 0)).applyMatrix4(W); }
    raiz.updateMatrixWorld(true); P.cab = V(.05, .15, 0).applyMatrix4(cab.matrixWorld); P.tigela = V(0, .383, 0).applyMatrix4(cab.matrixWorld); P.bico = V(.44, .0, 0).applyMatrix4(cab.matrixWorld); P.boca = V(.40, -.02, 0).applyMatrix4(cab.matrixWorld); P.labio = V(.30, -.05, 0).applyMatrix4(cab.matrixWorld); P.mordida = (d, baixo = 0) => V(d, -.165 - .30 * (d - .41) - baixo, 0).applyMatrix4(cab.matrixWorld); P.entre = (d) => V(d, -.02 - .5 * (d - .03) * Math.tan(e.boca || 0), 0).applyMatrix4(cab.matrixWorld); P.borda = V(.150, .378, 0).applyMatrix4(cab.matrixWorld); P.meio = pq.clone().applyMatrix4(W); void PA; return P;
  }
  return { raiz, posar, P, cab, mao, casco: gCasco };
}
