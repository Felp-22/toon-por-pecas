/* Gato de rua v3: vira-lata creme, mancha preta no olho e na orelha rasgada, mancha caramelo, rabo torto, dentinho para fora.
   Frente = +z. Medidas em metros (sentado: ~0,66 com as orelhas). */
import { THREE, v, mat, eli, cap, boca, pele, Escultura } from './escultor.js';
import { Olho } from './olho.js';
const lerp = THREE.MathUtils.lerp, l3 = (a, b, u) => a.map((x, i) => lerp(x, b[i], u));
export const SENTADO = { pel: [0, .088, -.10], pei: [0, .235, .03], cab: [0, .432, .075], pes: { fe: [.042, 0, .1], fd: [-.042, 0, .1], te: [.098, 0, .055], td: [-.098, 0, .055] }, s: 1, lomba: .02, rabo: { yaw: 2.2, dy: -.42, pit: -.25, dp: .06 } };
export const EM_PE = { pel: [0, .262, -.165], pei: [0, .262, .085], cab: [0, .425, .2], pes: { fe: [.045, 0, .1], fd: [-.045, 0, .1], te: [.05, 0, -.2], td: [-.05, 0, -.2] }, s: 0, lomba: .012, rabo: { yaw: 3.14, dy: 0, pit: .9, dp: .1 } };
export function misturar(a, b, u) { const o = { ...a, pel: l3(a.pel, b.pel, u), pei: l3(a.pei, b.pei, u), cab: l3(a.cab, b.cab, u), s: lerp(a.s, b.s, u), lomba: lerp(a.lomba, b.lomba, u), pes: {}, rabo: {} }; for (const k in a.pes) o.pes[k] = l3(a.pes[k], b.pes[k], u); for (const k in a.rabo) o.rabo[k] = lerp(a.rabo[k], b.rabo[k], u); return o; }
/* perna de dois ossos: devolve o joelho */
export function junta(a, b, l1, l2, polo) { const d = b.clone().sub(a); let L = d.length(); const m = (l1 + l2) * .995; if (L > m) { b = a.clone().addScaledVector(d, m / L); d.copy(b).sub(a); L = m; } d.normalize(); const x = (L * L + l1 * l1 - l2 * l2) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); const p = polo.clone().addScaledVector(d, -polo.dot(d)).normalize(); return [a.clone().addScaledVector(d, x).addScaledVector(p, h), b]; }
const V = (a) => v(...a);
export function corpo(p) {
  const P = [], pel = V(p.pel), pei = V(p.pei), cab = V(p.cab), s = p.s, rs = p.resp || 0; const meio = pel.clone().lerp(pei, .5).add(v(0, p.lomba * (1 - s * .4), -p.lomba * s * 1.4)); const eixo = pei.clone().sub(pel).normalize();
  const dorso = eixo.clone().cross(v(1, 0, 0)), gi = -Math.atan2(eixo.y, eixo.z); P.push(eli([pel.x, pel.y, pel.z], [.06, .06, .066], { k: .04, rot: [gi, 0, 0] }), cap(pel, meio, .052, .046 + rs * .003, { k: .04, zref: dorso }), cap(meio, pei, .046 + rs * .003, .058, { k: .04, zref: dorso }), eli([pei.x, pei.y, pei.z], [.062 + rs * .003, .068, .066 + rs * .003], { k: .035, rot: [gi, 0, 0] }));
  /* barriga de quem jantou sete vezes: 0 = magro (some dentro do corpo) */
  { const g = p.gordo || 0, bz = lerp(0, .035, s) * g; P.push(eli([meio.x + (p.bx || 0) * g, Math.max(lerp(meio.y, s > .5 ? .15 : .165, g) + (p.by || 0) * g, 0), meio.z + bz], [.03 + .15 * g, .03 + .125 * g, .03 + lerp(.165, .13, s) * g], { k: .05, rot: [0, 0, 0] })); }
  const nuca = pei.clone().lerp(cab, .28).add(v(0, .01, -.008)); P.push(cap(pei, nuca, .05, .04, { k: .04 }), cap(nuca, cab, .04, .042, { k: .03 }));
  /* tufo do peito: pontas grandes, uma forma só */
  for (const [x, c, i] of [[0, .072, .026], [.024, .05, .016], [-.026, .056, .018]]) P.push(cap([pei.x + x * .8, pei.y + .035, pei.z + .034], [pei.x + x * 1.5, pei.y + .02 - c, pei.z + .05 + i], .03, .004, { k: .022 }));
  for (const [k, L] of [['fe', 1], ['fd', -1]]) { const pe = V(p.pes[k]), om = pei.clone().add(v(L * .042, -.012 + .0 * s, .006)), pu = pe.clone().add(v(0, .034, -.012)); const ro = (p.punho && p.punho[k]) || 0; if (ro) pu.copy(pe).add(v(0, -.03, -.03)); const [co, pf] = junta(om, pu, .105, .112, v(L * (ro ? .9 : .15), ro ? -.5 : 0, -1)); if (ro) pe.copy(pf).addScaledVector(pf.clone().sub(co).normalize(), .018).add(v(0, -.021, -.012)); else pe.add(pf).sub(pu); const tg = [0, 0, L > 0 ? 1 : 0, 0];
    P.push(cap(om, co, .034, .023, { k: .03, tag: tg }), cap(co, pf, .023, .0195, { k: .014, tag: tg }), eli([pe.x, pe.y + .021, pe.z + .012], [.028, .022, .036], { k: .02, tag: tg, rot: [ro, 0, 0] })); }
  for (const [k, L] of [['te', 1], ['td', -1]]) { const pe = V(p.pes[k]), qu = pel.clone().add(v(L * .034, lerp(-.005, .004, s), lerp(.0, .008, s))); const jar = pe.clone().add(v(L * -.008 * s, lerp(.078, .03, s), lerp(-.05, -.082, s))); const [jo, jf] = junta(qu, jar, lerp(.125, .135, s), lerp(.115, .13, s), v(L * lerp(.12, .55, s), lerp(.1, .75, s), 1));
    P.push(cap(qu, jo, lerp(.052, .062, s), lerp(.032, .05, s), { k: .032 }), cap(jo, jf, lerp(.031, .04, s), .02, { k: .022 }), cap(jf, pe.clone().add(v(0, .022, 0)), .02, .02, { k: .016 }), eli([pe.x, pe.y + .021, pe.z + .016], [.029, .022, .04], { k: .02 })); }
  /* rabo com a quebra de quem já apanhou da vida */
  let a = pel.clone().addScaledVector(eixo, -.03).add(v(0, lerp(.03, -.015, s), lerp(-.02, -.03, s))), yw = p.rabo.yaw, pt = p.rabo.pit; const n = 7, sg = .058; 
  for (let i = 0; i < n; i++) { const tr = i === 4 ? (p.torto ?? 1) : 0; yw += p.rabo.dy + (p.balanco || 0) * (.35 + i * .12) - tr * .75; pt += p.rabo.dp + tr * .95; if (i === 5) pt -= .5 * (p.torto ?? 1); const b = a.clone().add(v(Math.sin(yw) * Math.cos(pt), Math.sin(pt), Math.cos(yw) * Math.cos(pt)).multiplyScalar(sg)); b.y = Math.max(.021, b.y); P.push(cap(a, b, .021 - i * .0006, .0204 - i * .0006, { k: [.045, .036, .022][i] ?? .012, tag: [0, 1, 0, 0] })); a = b; }
  return P;
}
const PINTA_CORPO = `
vec3 pintar(vec3 r, vec4 t, float s, inout float rug){
  vec3 creme=hx(0xfff0dc), cara=hx(0xd9772a), preto=hx(0x2c2630); vec3 c=creme;
  float topo=length((r-vec3(-.012,.325,-.045))/vec3(.078,.07,.08))-1.; topo=max(topo,max(r.z-.03,.275-r.y)*12.); c=mix(c,cara,bd(topo*.06));
  float anca=length((r-vec3(.05,.285,-.2))/vec3(.075,.075,.085))-1.; c=mix(c,preto,bd(anca*.06));
  float cal=r.z+.262; c=mix(c,cara,bd(cal)*step(.45,t.y)); c=mix(c,preto,bd(abs(r.z+.40)-.02)*step(.45,t.y)); c=mix(c,preto,bd(r.z+.515)*step(.45,t.y));
  float meia=max(r.y-.135-.012*sin(r.z*70.), .5-t.z); c=mix(c,preto,bd(max(r.y-.135-.01*sin(r.x*160.),(.5-t.z)*.05)));
  c=mix(c,c*hx(0xc9b4a0),(1.-smoothstep(.0,.075,r.y))*.55);
  /* dedos: dois riscos curtos em cada pata */
  if(r.y<.036){ float px=abs(r.x)-.0475; float pz=(r.z>0.)?r.z-.112:r.z+.184; float d=min(abs(px-.009),abs(px+.009))-.0016; d=max(d,.012-pz); c=mix(c,(t.z>.5)?hx(0x120e14):hx(0x9c7f68),bd(d)*.9); }
  return c; }`;
const PINTA_CABECA = `
uniform vec4 uL; uniform float uAb;
vec3 pintar(vec3 r, vec4 t, float s, inout float rug){
  vec3 creme=hx(0xfff0dc), cara=hx(0xd9772a), preto=hx(0x2c2630), rosa=hx(0xe88f8b); vec3 c=creme;
  vec2 q=r.xy; float a=.35; 
  float dc=elp(mat2(.9,.43,-.43,.9)*(q-vec2(-.105,.135)),vec2(.085,.066)); { float e3=(length((r-vec3(-.05,.05,-.12))/vec3(.12,.085,.075))-1.)*.07; dc=min(dc,e3); if(t.y>.5&&r.y>.1&&q.x<0.) dc=-.01; } c=mix(c,cara,bd(dc));
  float dp=elp(mat2(.95,.31,-.31,.95)*(q-vec2(.083,.045)),vec2(.062,.095)); { float e3=(length((r-vec3(.125,.075,-.05))/vec3(.075,.085,.08))-1.)*.07; dp=(r.z<-.02)?e3:min(dp,e3); if(t.y>.5&&r.y>.1&&q.x>0.) dp=-.01; } c=mix(c,preto,bd(dp));
  float fo=elp(q-vec2(0.,-.062),vec2(.066,.042)); if(r.z>.05) c=mix(c,hx(0xffffff),bd(fo)*.85);
  /* cicatriz na sobrancelha e na pálpebra */
  if(r.z>.03){ vec2 A=vec2(-.108,.092),B=vec2(-.066,-.022); vec2 pa=q-A,ba=B-A; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); float d=length(pa-ba*h)-.0034*sin(3.14*clamp(h,.06,.94)); vec2 n=normalize(ba),m=vec2(-n.y,n.x); for(int i=0;i<2;i++){ vec2 o=A+ba*(.12+.16*float(i)); vec2 z=q-o; float e=max(abs(dot(z,n))-.0017,abs(dot(z,m))-.0105); d=min(d,e);} c=mix(c,hx(0xc96a66),bd(d)); }
  /* bigodeira: três pintas de cada lado */
  if(r.z>.08){ vec2 w=vec2(abs(q.x)-.040,q.y+.058); float d=length(w)-.0024; d=min(d,length(w-vec2(.012,.008))-.0024); d=min(d,length(w-vec2(.013,-.008))-.0024); c=mix(c,hx(0x8a6b58),bd(d)); }
  /* linha da boca: some quando abre */
  if(r.z>.05){ float X=q.x; float y0=uL.x+uL.z*X*X+uL.w*X; float w=uL.y; float ond=-.006*abs(sin(clamp(X/w,-1.,1.)*3.1416)); float d=max(abs(q.y-y0-ond)-.0019*(1.-.6*abs(X)/w),abs(X)-w); float fi=max(abs(X)-.0016,max(q.y+.052,y0-q.y)); d=min(d,fi); c=mix(c,hx(0x3a1a20),bd(d)*(1.-smoothstep(.0,.22,uAb))); }
  if(t.y>.5){ if(s>.0015) c=rosa*mix(1.,.72,smoothstep(.0,.02,s)); else if(r.z>.1) { c=hx(0xd8606e); } }
  else if(r.z>.04) { float b=smoothstep(.0026,.0034,s); c=mix(c,mix(hx(0x7a1c2c),hx(0x2c070f),smoothstep(.002,.028,s)),b); }
  c=mix(c,preto*.8,smoothstep(.45,.55,t.x)); c=mix(c,hx(0xe79a45),smoothstep(.45,.55,t.w));
  return c; }`;
const R0 = { ab: 0, larg: .034, curva: 0, incl: 0, orE: [0, 0, 0], orD: [0, 0, 0], sobE: [0, 0], sobD: [0, 0], boch: 0, bico: 0 };
export const YB = -.083; /* altura da linha da boca */
function cabeca(p) {
  p = { ...R0, ...p }; const ab = p.ab, q = p.boch, bi = p.bico || 0, ap = p.aperta || 0; const P = [];
  P.push(eli([0, .02, -.005], [.142, .118, .118], { k: .03 }), eli([.07, -.035, .02], [.086 + q * .02, .066 + q * .008, .086], { k: .06 }), eli([-.07, -.035, .02], [.086 + (p.bochD ?? q) * .02, .066 + (p.bochD ?? q) * .008, .086], { k: .06 }));
  for (const L of [1, -1]) { P.push(cap([L * .125, -.05, .005], [L * .19, -.078 + (p.vento || 0) * .012, -.012 - (p.vento || 0) * .05], .034, .003, { k: .03 }), cap([L * .115, -.075, .008], [L * .160, -.118, -.004 - (p.vento || 0) * .04], .028, .003, { k: .026 })); }
  /* topete: três pontas tortas */
  const vt = p.vento || 0, tpt = p.topete ?? 1; for (const [x, h, i] of [[-.012, .05, -.4], [.014, .066, .22], [.036, .036, .62]]) P.push(cap([x, .118, .012], [x + i * h * tpt, .128 + h * .86 * tpt * (1 - vt * .5), .012 - vt * .07], .025, .004, { k: .024 }));
  /* focinho: uma forma só */
  P.push(eli([0, -.058, .098 + bi * .003], [.056 + p.larg * .1 - bi * .006, .032 - ap * .0015, .046], { k: .035 }), eli([0, -.096 - ab * .066 + ap * .006, .080 - ab * .006 + bi * .012], [.041 + ab * .006 - bi * .006, .024 + ab * .004, .038], { k: .03 }), eli([0, -.085 - ab * .034, .05], [.045 + ab * .004, .03 + ab * .03, .036], { k: .03 }));
  P.push(eli([0, -.036, .143], [.0165, .0105, .0095], { k: .007, tag: [0, 1, 0, 0] }), eli([0, -.043, .1415], [.0085, .009, .008], { k: .008, tag: [0, 1, 0, 0] }));
  /* sobrancelhas: massa em relevo, na cor contrária da mancha */
  for (const [L, k, tg] of [[1, 'sobE', [0, 0, 0, 1]], [-1, 'sobD', [1, 0, 0, 0]]]) { const [y, r] = p[k]; const cX = L * .064, cY = .09 + y, dx = .027 * Math.cos(r), dy = .027 * Math.sin(r); const pt = (X, Y) => [X, Y, -.005 + .118 * Math.sqrt(Math.max(.05, 1 - (X / .142) ** 2 - ((Y - .02) / .118) ** 2)) + .008]; P.push(cap(pt(cX - L * dx, cY - dy), pt(cX + L * dx, cY + dy), .0125, .008, { k: .005, tag: tg })); }
  /* orelhas (giram na base); a esquerda dele é rasgada */
  for (const [L, k] of [[1, 'orE'], [-1, 'orD']]) { const [rx, ry, rz] = p[k]; const m = mat([L * .092, .082, -.008], [-.12 + rx, L * (.18 + ry), -L * (.34 + rz)]); const tg = [0, 1, 0, 0];
    P.push(cap([0, -.01, 0], [0, .126, -.004], .062, .013, { m, achZ: .5, k: .022, tag: tg })); }
  for (const [L, k] of [[1, 'orE'], [-1, 'orD']]) { const [rx, ry, rz] = p[k]; const m = mat([L * .092, .082, -.008], [-.12 + rx, L * (.18 + ry), -L * (.34 + rz)]);
    P.push(cap([0, .016, .036], [0, .098, .017], .037, .006, { m, achZ: .5, k: .008, sub: 1 })); if (L > 0) P.push(eli([.05, .083, 0], [.034, .0135, .05], { m, k: .005, sub: 1, rot: [0, 0, .55] })); }
  if (ab > .015) { const h = .004 + .034 * ab; P.push(boca([0, YB - h * .86, .12 + bi * .008], [p.larg * (1 - .12 * ab), h, .062], p.curva, p.incl, { k: .009, sub: 1 })); }
  return P;
}
const simples = (cor, o = {}) => new THREE.MeshPhysicalMaterial({ color: cor, roughness: .5, ...o });
export class Gato extends THREE.Group {
  constructor(h = 1) {
    super(); this.uB = { uL: { value: new THREE.Vector4(YB, .034, 0, 0) }, uAb: { value: 0 } }; const mc = pele(PINTA_CORPO), mh = pele(PINTA_CABECA, this.uB); this.mh = mh;
    this.corpo = new Escultura(corpo, .0062 * h, mc, { ...EM_PE, torto: 0, rabo: { yaw: 3.1416, dy: 0, pit: .0, dp: 0 } }); this.cab = new THREE.Group(); this.cara = new Escultura(cabeca, .0048 * h, mh, {}); this.cab.add(this.cara); this.add(this.corpo, this.cab);
    this.oE = new Olho([.064, .022, .082], [.047, .05, .042], .3, mh, { lado: -1 }); this.oD = new Olho([-.064, .022, .082], [.047, .05, .042], -.3, mh, { lado: 1 }); this.cab.add(this.oE, this.oD);
    const bg = simples('#4a3b40', { roughness: .7 }); this.bigodes = []; for (const L of [1, -1]) for (let i = 0; i < 3; i++) { const g = new THREE.Group(); g.position.set(L * .046, -.052 - i * .007, .122); const c = new THREE.QuadraticBezierCurve3(v(0, 0, 0), v(L * .05, .012 - i * .008, .004), v(L * .1, .008 - i * .02, -.03)); const m = new THREE.Mesh(new THREE.TubeGeometry(c, 14, .0013, 6), bg); m.castShadow = false; g.add(m); g.userData = { L, i }; this.cab.add(g); this.bigodes.push(g); }
    const dente = (x, y, s, z) => { const m = new THREE.Mesh(new THREE.ConeGeometry(.0058 * s, .02 * s, 14), simples('#fffdf4', { roughness: .25 })); m.rotation.x = Math.PI; m.position.set(x, y, z); m.castShadow = false; this.cab.add(m); return m; };
    this.dentao = dente(-.021, YB - .006, 1.0, .1285); this.dentes = [dente(.019, YB - .008, .8, .118)];
    this.fila = new THREE.Mesh(new THREE.CapsuleGeometry(.0042, .05, 6, 14), simples('#fffdf4', { roughness: .3 })); this.fila.rotation.z = Math.PI / 2; { const g = new THREE.Group(); g.add(this.fila); this.fila = g; this.cab.add(g); g.visible = false; }
    this.lingua = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), simples('#ef7d86', { roughness: .4 })); this.lingua.scale.set(.022, .008, .034); this.cab.add(this.lingua);
  }
  /* p.corpo: pose do corpo; p.rosto: medidas do rosto; p.olhos: {E:{},D:{}}; p.giro: [yaw, pitch, roll] da cabeça */
  pose(p) {
    this.corpo.atualizar(p.corpo); const c = p.corpo.cab; this.cab.position.set(...c); const [y, x, z] = p.giro || [0, 0, 0]; this.cab.rotation.set(x, y, z, 'YXZ'); const r = { ...R0, ...p.rosto }; this.cara.atualizar(r); if (p.estica) this.cab.scale.set(1 / Math.sqrt(p.estica), p.estica, 1 / Math.sqrt(p.estica)); else this.cab.scale.set(1, 1, 1);
    this.uB.uL.value.set(YB, r.larg, r.curva, r.incl); this.uB.uAb.value = r.ab; this.oE.pose(p.olhos.E); this.oD.pose(p.olhos.D);
    this.lingua.visible = r.ab > .1; { const hb = .004 + .034 * r.ab; const lf = r.lingF || 0; this.lingua.position.set(0, YB - hb * (1.38 - lf * .95), .094 + lf * .016); this.lingua.scale.set(r.larg * .66 * (1 - lf * .2), .005 + r.ab * .006, .034); this.fila.visible = (r.dent || 0) > .3 && r.ab > .05; this.fila.position.set(0, YB - .0035, .121 + (r.bico || 0) * .006); this.fila.scale.set(r.larg / .04 * .8, 1, 1); } this.dentes[0].visible = r.ab > .16; const xs = -.021; this.dentao.position.y = YB - .0065 + r.curva * xs * xs + r.incl * xs; this.dentao.position.z = .1285 - r.ab * .006;
    for (const g of this.bigodes) { const { L, i } = g.userData, vt = r.vento || 0; g.rotation.set(0, L * (vt * .5 + (r.big || 0) * .2), L * ((r.big || 0) * .22 + Math.sin((p.t || 0) * 2.1 + i) * .025 + (vt ? Math.sin((p.t || 0) * 55 + i * 2) * .07 * vt : 0))); }
  }
}
/* expressões prontas (graus nas pálpebras) */
const O = (sup, inf, inc, cur, olhar = [0, 0], pup = [.27, .46], curI = 0) => ({ sup, inf, inc, cur, olhar, pup, curI });
export const CARAS = {
  serio: { rosto: { curva: -9, sobE: [-.012, -.18], sobD: [-.012, -.18] }, olhos: { E: O(12, -52, 4, 0), D: O(12, -52, 4, 0) } },
  desconfiado: { rosto: { curva: -4, incl: .22, sobE: [.02, .12], sobD: [-.02, -.38], orE: [0, .2, .1], orD: [0, -.3, .25] }, olhos: { E: O(40, -55, 0, 0), D: O(4, -26, 10, 0, [0, 0], [.27, .4]) } },
  arregalado: { rosto: { ab: .42, larg: .022, sobE: [.034, .12], sobD: [.034, .12], orE: [.1, 0, -.12], orD: [.1, 0, -.12] }, olhos: { E: O(78, -78, 0, 0, [0, 0], [.13, .2]), D: O(78, -78, 0, 0, [0, 0], [.13, .2]) } },
  pidao: { rosto: { curva: -16, larg: .024, sobE: [.022, -.55], sobD: [.022, -.55], orE: [0, 0, .5], orD: [0, 0, .5] }, olhos: { E: O(52, -62, -14, 0, [0, .14], [.62, .68]), D: O(52, -62, -14, 0, [0, .14], [.62, .68]) } },
  satisfeito: { rosto: { curva: 14, larg: .042, sobE: [.012, .1], sobD: [.012, .1], boch: .6, orE: [0, .2, .18], orD: [0, .2, .18] }, olhos: { E: O(-22, -23, 0, 34), D: O(-22, -23, 0, 34) } },
  piscada: { rosto: { curva: 6, incl: -.42, larg: .042, sobE: [.026, .15], sobD: [-.012, -.1], boch: .1, bochD: .8, orD: [0, 0, .2] }, olhos: { E: O(26, -52, 0, 0), D: O(-20, -21, 0, 26) } },
  bravo: { rosto: { ab: .5, larg: .042, curva: -12, sobE: [-.024, .55], sobD: [-.024, .55], orE: [-.25, .7, .55], orD: [-.25, .7, .55] }, olhos: { E: O(26, -42, 24, 0, [0, 0], [.14, .4]), D: O(26, -42, 24, 0, [0, 0], [.14, .4]) } },
  cheio: { rosto: { curva: -6, larg: .02, boch: 1.5, bochD: 1.5, sobE: [.006, 0], sobD: [.006, 0] }, olhos: { E: O(14, -44, 0, 0), D: O(14, -44, 0, 0) } },
};

/* altura da frente do rosto em (x, y): onde a fatia gruda */
export function frente(x, y) { const e = (cx, cy, cz, a, b, c) => { const q = 1 - ((x - cx) / a) ** 2 - ((y - cy) / b) ** 2; return q > 0 ? cz + c * Math.sqrt(q) : -.2; }; const zs = [e(0, .02, -.005, .15, .126, .124), e(.07, -.035, .02, .095, .072, .092), e(-.07, -.035, .02, .095, .072, .092), e(0, -.058, .098, .066, .04, .052), e(0, -.036, .143, .02, .015, .012), e(.064, .022, .082, .052, .055, .049), e(-.064, .022, .082, .052, .055, .049), e(0, -.1, .078, .05, .03, .042), e(.064, .08, .092, .04, .026, .036), e(-.064, .08, .092, .04, .026, .036)]; let s = 0; for (const z of zs) s += Math.exp(z * 45); return Math.log(s) / 45; }
