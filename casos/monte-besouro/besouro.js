/* Besouro montado por peças. Frente = +x, cima = +y. A origem fica na junção do tórax com a casca, na altura da borda da casca. */
import * as THREE from 'three';
import { Malha, clamp, lerp, suave, fbm, ruido, calombo, cor } from './util.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const DENTE = cor('#91825a'), MARROM = cor('#412708'), ESCURO = cor('#1d0f04'), OLIVA = cor('#443a0e'),  VENTRE = cor("#6f5838"), CREME = cor('#d2c293'), LAMINA = cor('#7a6c38'), PERNA = cor('#87501a');

const CZ1 = cor('#66645d'), CZ2 = cor('#989488'), CZ3 = cor('#454540'), CZP = cor('#a39d90'), CZA = cor('#7d776c'), CZT = cor('#5a5147');
const cinza = (x, f, h, claro = 1) => { const n = fbm(x * 5 + 3, f * 4 + 9), m = fbm(x * 17 + 40, f * 13), k = clamp(.85 * suave(.50, .60, fbm(x * 9 + 11, f * 12 + 2)) * (.6 + .8 * m) + h * .18), e = suave(.50, .30, n) * .8; return [0, 1, 2].map(i => claro * lerp(lerp(CZ1.getComponent(i), CZ2.getComponent(i), k), CZ3.getComponent(i), e)); };
if (!THREE.Color.prototype.getComponent) THREE.Color.prototype.getComponent = function (i) { return i === 0 ? this.r : i === 1 ? this.g : this.b; };
/* a aspereza anda de trás para a frente: a = quanto já andou, p = lugar no corpo (0 atrás, 1 na cara) */
const avanca = (a, p) => suave(0, .55, a * 1.15 - p * .60);

/* mapa de rachaduras (branco com riscos em zigue-zague) e grão de couro para a casca áspera */
const telaDe = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const TRINCAS = [.35, .7, 1].map(k => { const c = telaDe(1024, 512, (x, W, H) => { x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); let q = 7; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; x.lineJoin = 'miter'; for (let i = 0; i < 6; i++) { const u0 = (.13 + i * .142) * W, L = (.30 + .38 * r()) * H * k, n = 9, p = [[u0, 0]]; for (let j = 1; j <= n; j++) p.push([u0 + (r() - .5) * 62 + j * (r() - .5) * 9, L * j / n]); const risco = (p, l) => { for (const [cor, e] of [['#d8b98a', 9], ['#070301', 0]]) for (let j = 0; j < p.length - 1; j++) { x.strokeStyle = cor; x.lineWidth = (l + e * .9) * (1 - .85 * j / p.length) + 1.2; x.beginPath(); x.moveTo(...p[j]); x.lineTo(...p[j + 1]); x.stroke(); } }; for (const j of [3, 5, 6]) { const s = r() < .5 ? -1 : 1; risco([p[j], [p[j][0] + s * (22 + 20 * r()), p[j][1] + 12 + 16 * r()], [p[j][0] + s * (40 + 34 * r()), p[j][1] + 20 + 40 * r()]], 6); } risco(p, 15); } }); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 8; return t; });
const GRAO = (() => { const N = 512, c = telaDe(N, N, (x) => { const im = x.createImageData(N, N); for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const v = 90 + 150 * (calombo(i / 9, j / 9) * .7 + .5 * (ruido(i / 4, j / 4) - .3)), k = (j * N + i) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = v; im.data[k + 3] = 255; } x.putImageData(im, 0, 0); }); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 3); t.anisotropy = 8; return t; })();
const BRANCO = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); BRANCO.colorSpace = THREE.SRGBColorSpace; BRANCO.needsUpdate = true;
const comUV = (m) => { const uv = new Float32Array(m.pos.length / 3 * 2); m.g.forEach((g, n) => { for (let i = 0; i < g.nu; i++) for (let j = 0; j < g.nv; j++) { const k = (g.ini + i * g.nv + j) * 2; uv[k] = i / (g.nu - 1); uv[k + 1] = n === 0 ? Math.pow(j / (g.nv - 1), 1.7) : .99; } }); m.geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); };

const VERNIZES = []; export const clarear = (k) => { for (const m of VERNIZES) m.color.setScalar(k); };
export const verniz = (o = {}) => { const m = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .48, clearcoat: 1, clearcoatRoughness: .14, envMapIntensity: .42, side: THREE.DoubleSide, map: BRANCO, bumpMap: GRAO, bumpScale: 0, ...o }); VERNIZES.push(m); return m; };

/* perfil da casca ao longo do comprimento: frente truncada, traseira arredondada */
const N_PERFIL = 2.2;
const perfil = (s, n = N_PERFIL) => Math.pow(Math.max(0, 1 - Math.pow(Math.abs(2 * clamp(s) - 1), n)), 1 / n);
const S0 = .14;

/* madeira: listras finas ao longo do corpo, mais escuro embaixo */
function madeira(out, x, f, claro = 1) {
  f = Math.abs(f > Math.PI ? f - 2 * Math.PI : f); const n = fbm(f * 6 + 3, x * .8) - .5, m = ruido(f * 22, x * 1.5 + 5) - .5;
  const k = claro * (1 + n * .60 + m * .30);
  out.r = MARROM.r * k; out.g = MARROM.g * k; out.b = MARROM.b * k; return out;
}

/* ---- uma metade da casca (lado = +1 ou -1). dentes: 0 = emenda reta, 1 = recorte de quebra-cabeça ---- */
const NU = 300, NV = 44, NT = 7;
export class MeiaCasca {
  constructor(lado, mat) {
    this.lado = lado; this.k = '';
    const inv = lado < 0;
    this.m = new Malha([{ nu: NU, nv: NV, inv }, { nu: NU, nv: NV, inv: !inv }, { nu: NU, nv: 13, inv: !inv }, { nu: NU, nv: 9, inv }, { nu: 7, nv: NV, inv }]);
    comUV(this.m); this.mesh = new THREE.Mesh(this.m.geo, mat || verniz()); this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.frustumCulled = false;
  }
  /* W,H,L = meia largura, altura, comprimento; T = espessura; xf = frente; borda = ângulo da borda lateral */
  forma({ W, H, L, T, xf = .12, borda = 1.62, dentes = 0, creme = 0, laminas = 3, claro = 1, caixa = N_PERFIL, aspera = 0, trinca = 0, aba = 0, leque = 0, plano = N_PERFIL, anel = 0 }) {
    const mp = this.mesh.material, tx = trinca > .02 ? TRINCAS[Math.min(2, Math.floor(trinca * 2.99))] : BRANCO; if (mp.map !== tx) mp.map = tx;
    const chave = [W, H, L, T, xf, borda, dentes, creme, laminas, claro, caixa, aspera, aba, leque, plano, anel].map(v => v.toFixed(4)).join(); if (chave === this.k) return; this.k = chave;
    const { m, lado } = this; const c = { r: 0, g: 0, b: 0 };
    if (aspera > 0 && !this.cal) { this.cal = new Float32Array(NU * NV); this.cz = new Float32Array(NU * NV * 3); for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const q = i / (NU - 1), u = q < .82 ? q * 1.06 : .8692 + (1 - .8692) * Math.sin((q - .82) / .18 * Math.PI / 2), pf = perfil(S0 + (1 - S0) * u), an = Math.pow(j / (NV - 1), 1.7) * 1.62, X = u * 1.9, Y = an * .72 * (.12 + .88 * pf) + (1 - pf) * .5, h = calombo(X * 6.4 + 20 * lado, Y * 6.4 + 50), k = i * NV + j; this.cal[k] = h + .38 * calombo(X * 14 + 9, Y * 14 + 20 * lado) + .10 * (fbm(X * 17, Y * 17) - .5); this.cz.set(cinza(X + 3 * lado, Y * 1.4, h), k * 3); } }
    const A = .084 * dentes, B = .42 * dentes;
    for (let i = 0; i < NU; i++) {
      const q = i / (NU - 1), u = q < .82 ? q * 1.06 : .8692 + (1 - .8692) * Math.sin((q - .82) / .18 * Math.PI / 2); // mais pontos no fim curvo
      const th = Math.PI * 2 * (u - .055) / .80 * NT / 1.0, jan = suave(.035, .09, u) * (1 - suave(.84, .875, u));
      const sn = Math.sin(th), onda = Math.tanh(2.6 * sn) / Math.tanh(2.6);
      const ez = A * onda * jan, du = -B * Math.sin(2 * th) * jan * .80 / (Math.PI * 2 * NT);
      const vinco = Math.exp(-Math.pow(sn / .30, 2)) * jan * dentes;
      for (let j = 0; j < NV; j++) {
        const v = j / (NV - 1), vv = Math.pow(v, 1.7);
        const uu = clamp(u + du * (1 - suave(0, .30, vv))), s = S0 + (1 - S0) * uu, p = perfil(s, plano), pH = perfil(s, caixa); let x = xf - L * uu;
        const fe = Math.asin(clamp(ez / (W * Math.max(p, .25)), -.9, .9)), f = lerp(fe, lado * borda, vv), d = Math.abs(f - fe);
        const sulco = 1 - vinco * (.040 + .06 * aspera) * suave(.0, .10, d) * (1 - suave(.16, .52, d)) + dentes * jan * (.020 + .045 * aspera) * (1 - suave(0, .30, d)) * (1 - vinco);
        // borda lateral desce reta, para uma casca vestir a outra sem atravessar
        const cf = Math.cos(f), sf = Math.sin(f), canto = .17 * sf * sf * Math.pow(1 - uu, 3); x -= canto; const ka = aspera > 0 ? avanca(aspera, .62 * (1 - u)) : 0, ko = i * NV + j, inch = ka ? 1 + ka * .085 * this.cal[ko] * suave(.02, .16, d) * (1 - suave(.93, 1, u)) * (1 - .75 * suave(.75, 1, v)) : 1; const y = H * pH * cf * sulco * inch, z = W * p * sf * sulco * inch;
        madeira(c, x, Math.abs(f) + lado * .3 + 2, claro * (1 - .74 * suave(.45, 1.45, Math.abs(f))));
        if (ka) { const cl = 1 - .62 * suave(.75, 1.5, Math.abs(f)); c.r = lerp(c.r, this.cz[ko * 3] * cl, ka); c.g = lerp(c.g, this.cz[ko * 3 + 1] * cl, ka); c.b = lerp(c.b, this.cz[ko * 3 + 2] * cl, ka); }
        const kc = creme * (1 - suave(.07, .20, d * Math.max(p, .3) * W / .7)) * suave(0, .03, u) , kv = vinco * suave(.08, .14, d) * (1 - suave(.22, .48, d)) * .26;
        if (anel > 0 && uu > .955) { const an = Math.floor((uu - .955) / .045 * 6.99), L0 = an % 2 ? CREME : LAMINA, k = anel * suave(.955, .962, uu) * .8; c.r = lerp(c.r, L0.r * .62, k); c.g = lerp(c.g, L0.g * .60, k); c.b = lerp(c.b, L0.b * .52, k); }
        const em = lerp(.40 + .60 * suave(.004, .020, d), .30 + .70 * suave(.004, .015, d), dentes);
        const r = em * lerp(c.r * (1 - kv), DENTE.r, kc), g = em * lerp(c.g * (1 - kv), DENTE.g, kc), b = em * lerp(c.b * (1 - kv), DENTE.b, kc);
        m.p(0, i, j, x, y, z, r, g, b);
        const pi = perfil(S0 + (1 - S0) * uu * (1 - T * .4), plano), piH = perfil(S0 + (1 - S0) * uu * (1 - T * .4), caixa), ki = 1 - T / Math.max(H * .9, .01);
        const xi = xf - canto - L * uu * (1 - T * .55), yi = H * piH * cf * ki * (p < .3 ? p / .3 * .3 + .7 : 1), zi = Math.min(Math.abs(W * p * sf * sulco), Math.abs(W * pi * sf) * ki) * Math.sign(sf);
        m.p(1, i, j, xi, Math.min(yi, y * (1 - T * .5) + .0), zi, ESCURO.r, ESCURO.g, ESCURO.b);
        if (j === 0) for (let w = 0; w < 13; w++) { const kw = w / 12, par = Math.floor(kw * laminas * 2 + .001) % 2, l = par ? LAMINA : DENTE; const y1 = Math.min(yi, y * (1 - T * .5));
          m.p(2, i, w, lerp(x, xi, kw), lerp(y, y1, kw), lerp(z, z, kw), l.r * (creme * .75 + .25), l.g * (creme * .75 + .25), l.b * (creme * .75 + .25)); }
        if (j === NV - 1) for (let w = 0; w < 9; w++) { const kw = w / 8, l0 = w % 3 === 1 ? LAMINA : CREME, l = ka ? l0.clone().lerp(CZ1, .72 * ka) : l0; m.p(3, i, w, lerp(x, xi, kw * lerp(.30, 1, leque)), y - T * lerp(.26, .10, leque) * kw * Math.min(1, p * 1.4), lerp(z, zi, kw * lerp(.28, 1, leque)), ...(leque > 0 ? (w % 2 ? [LAMINA.r * .8, LAMINA.g * .85, LAMINA.b * .8] : [CREME.r * .8, CREME.g * .78, CREME.b * .7]) : [lerp(l.r * .62, MARROM.r * 1.5, aba), lerp(l.g * .58, MARROM.g * 1.5, aba), lerp(l.b * .50, MARROM.b * 1.5, aba)])); }
        if (i === 0) for (let w = 0; w < 7; w++) { const kw = w / 6, l0 = w % 3 === 2 ? LAMINA : CREME, l = ka ? l0.clone().lerp(CZ1, .96 * ka) : l0; m.p(4, w, j, lerp(x, xi, kw), lerp(y, Math.min(yi, y * (1 - T * .5)), kw), lerp(z, zi, kw), l.r, l.g, l.b); }
      }
    }
    m.pronto();
  }
}

/* corpo macio debaixo da casca */
function miolo() {
  const nu = 60, nv = 48, m = new Malha([{ nu, nv, inv: false }]); const c = {};
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const u = (1 - Math.cos(i / (nu - 1) * Math.PI)) / 2, f = j / (nv - 1) * Math.PI * 2 - Math.PI, p = perfil(.06 + .94 * u) * (i === 0 ? 0 : 1), cima = Math.cos(f) > 0;
    const x = .10 - 1.17 * u, y = p * Math.cos(f) * (cima ? .37 : .19), z = p * Math.sin(f) * .385;
    madeira(c, x, f, 1.12); const an = .5 + .5 * Math.cos(u * Math.PI * 14), k = suave(.02, -.10, y), e = 1 - .50 * Math.pow(an, 5) * suave(.06, .2, u) * suave(.98, .85, u);
    m.p(0, i, j, x, y, z, lerp(c.r * e, VENTRE.r * e, k), lerp(c.g * e, VENTRE.g * e, k), lerp(c.b * e, VENTRE.b * e, k));
  }
  comUV(m); m.pronto(); return m.geo;
}

/* bola achatada com madeira e barriga oliva */
function bola(rx, ry, rz, e = 2.25, fr = 0, aondeX = 0) {
  const nu = 54, nv = 72, m = new Malha([{ nu, nv, inv: false }]), c = {};
  const sg = (v, k) => Math.sign(v) * Math.pow(Math.abs(v), k);
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const a = i / (nu - 1) * Math.PI, f = j / (nv - 1) * Math.PI * 2 - Math.PI, k = 2 / e;
    const x = rx * sg(Math.cos(a), k), s = Math.pow(Math.sin(a), k), y = ry * s * sg(Math.cos(f), 1), z = rz * s * sg(Math.sin(f), 1) * (1 + fr * x / rx);
    madeira(c, x + 3, f, 1); const q = suave(-ry * .25, -ry * .7, y), es = 1 - .62 * suave(.5, 1.6, Math.abs(f));
    m.p(0, i, j, x, y, z, lerp(c.r * es, VENTRE.r * .42, q), lerp(c.g * es, VENTRE.g * .40, q), lerp(c.b * es, VENTRE.b * .38, q));
  }
  comUV(m); m.pronto(); const p0 = m.pos.slice(), c0 = m.cor.slice(), p1 = p0.slice(), c1 = c0.slice(), lug = new Float32Array(nu * nv);
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const k = i * nv + j, x = p0[k * 3], y = p0[k * 3 + 1], z = p0[k * 3 + 2], f = Math.atan2(z / rz, y / ry); const h = calombo(x * 7 + 30, f * 3.2 + 40) + .3 * calombo(x * 16 + 3, f * 7 + 9); const w = 1 + .085 * h * suave(0, .3, 1 - Math.abs(x / rx)) * suave(-.6, .1, y / ry); p1[k * 3 + 1] = y * w; p1[k * 3 + 2] = z * w; const q = cinza(x * 1.3 + 7 + y * .6, z / rz * 1.25 + y * 1.1, h, (aondeX > .5 ? 1.0 : .80) * (1 - .55 * suave(.7, 1.7, Math.abs(f)))); c1.set([q[0] * 1.02, q[1] * .94, q[2] * .86], k * 3); lug[k] = clamp((x + aondeX + 1.6) / 2.6); }
  let feito = 0; m.geo.userData.aspera = (a) => { if (a === feito) return; feito = a; for (let k = 0; k < lug.length; k++) { const q = avanca(a, lug[k] * .95); for (let i = 0; i < 3; i++) { m.pos[k * 3 + i] = lerp(p0[k * 3 + i], p1[k * 3 + i], q); m.cor[k * 3 + i] = lerp(c0[k * 3 + i], c1[k * 3 + i], q); } } m.pronto(); };
  return m.geo;
}

const pele = () => new THREE.MeshPhysicalMaterial({ color: PERNA, roughness: .42, clearcoat: .8, clearcoatRoughness: .25, envMapIntensity: .6 });
const unit = V(0, 1, 0), tmp = V(), q0 = new THREE.Quaternion();
function esticar(mesh, a, b) { tmp.copy(b).sub(a); const l = tmp.length(); mesh.position.copy(a); mesh.quaternion.setFromUnitVectors(unit, tmp.multiplyScalar(1 / l)); mesh.scale.set(1, l, 1); }
function osso(r0, rm, r1) { const pts = []; for (let i = 0; i <= 14; i++) { const k = i / 14; pts.push(new THREE.Vector2(Math.max(.001, (k < .35 ? lerp(r0, rm, suave(0, .35, k)) : lerp(rm, r1, suave(.35, 1, k))) * (i === 0 || i === 14 ? .4 : 1)), k)); } return new THREE.LatheGeometry(pts, 14); }

class Perna {
  constructor(mat, lado, i) {
    this.lado = lado; this.i = i; this.g = new THREE.Group();
    const M = (geo) => { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; this.g.add(m); return m; };
    this.quadril = M(new THREE.SphereGeometry(.052, 18, 14)); this.femur = M(osso(.028, .043, .026)); this.joelho = M(new THREE.SphereGeometry(.036, 16, 12)); this.tibia = M(osso(.026, .030, .015));
    this.contas = []; for (let k = 0; k < 5; k++) this.contas.push(M(new THREE.SphereGeometry(1, 12, 10)));
    this.garras = [0, 1].map(() => M(new THREE.ConeGeometry(.008, .055, 8).translate(0, .0275, 0)));
  }
  /* quadril e ponta do pé em coordenadas do mundo; sobe = direção do joelho */
  pose(h, pe, sobe) {
    const tar = V(pe.x - h.x, 0, pe.z - h.z).normalize(), l1 = .40, l2 = .40;
    const torn = pe.clone().addScaledVector(tar, -.17).add(V(0, .055, 0));
    const d = torn.clone().sub(h); let D = d.length(); const max = (l1 + l2) * .995; if (D > max) { torn.copy(h).addScaledVector(d, max / D); D = max; }
    const dn = torn.clone().sub(h).normalize(), a = (l1 * l1 - l2 * l2 + D * D) / (2 * D), alt = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    const n = sobe.clone().addScaledVector(dn, -sobe.dot(dn)).normalize();
    const jo = h.clone().addScaledVector(dn, a).addScaledVector(n, alt);
    this.quadril.position.copy(h); esticar(this.femur, h, jo); this.joelho.position.copy(jo); esticar(this.tibia, jo, torn);
    const ponta = torn.clone().add(pe.clone().sub(torn).clampLength(0, .205)); // a ponta nunca se solta da canela
    for (let k = 0; k < 5; k++) { const q = (k + .3) / 5, c = this.contas[k]; c.position.lerpVectors(torn, ponta, q); c.position.y += .012 * Math.sin(q * Math.PI); const r = lerp(.0165, .011, q); c.scale.set(r * 1.7, r, r); tmp.copy(ponta).sub(torn).normalize(); c.quaternion.setFromUnitVectors(V(1, 0, 0), tmp); }
    const dir = ponta.clone().sub(torn).normalize(), l = V(-dir.z, 0, dir.x);
    this.garras.forEach((g, k) => { const s = k ? 1 : -1; g.position.copy(ponta).addScaledVector(dir, -.012); g.quaternion.setFromUnitVectors(unit, dir.clone().addScaledVector(l, s * .75).add(V(0, -.10, 0)).normalize()); });
  }
}

function asa() { // asa de trás: membrana com nervuras
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d');
  x.fillStyle = 'rgba(232,222,168,.55)'; x.beginPath(); x.moveTo(505, 120); x.bezierCurveTo(400, 10, 120, 0, 18, 110); x.bezierCurveTo(0, 190, 220, 262, 505, 140); x.fill();
  x.strokeStyle = 'rgba(110,86,30,.95)'; x.lineWidth = 4; for (const [a, b] of [[60, 40], [40, 110], [90, 170], [200, 215]]) { x.beginPath(); x.moveTo(500, 128); x.quadraticCurveTo(300, b * .8 + 20, a, b); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const geo = new THREE.PlaneGeometry(1.75, .95, 16, 4).translate(-.875, 0, 0).rotateX(-Math.PI / 2);
  const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, .10 * Math.sin(-p.getX(i) / 1.75 * Math.PI)); geo.computeVertexNormals();
  return new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, transparent: true, side: THREE.DoubleSide, roughness: .35, depthWrite: false }));
}

export const FINA = { W: .455, H: .475, L: 1.27, T: .035 };
export const GROSSA = { W: .93, H: .70, L: 1.62, T: .15 };
export const FERRO = { W: .70, H: .53, L: 1.98, T: .15 };
export const ALTURA = .40; // altura do corpo em pé

export function criarBesouro() {
  const raiz = new THREE.Group(), corpo = new THREE.Group(); raiz.add(corpo);
  const mat = verniz(), add = (geo, x, y, z, pai = corpo) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; pai.add(m); return m; };
  const barriga = add(miolo(), 0, 0, 0); barriga.material = verniz({ clearcoat: .45, clearcoatRoughness: .35, roughness: .6 });
  const torax = add(bola(.38, .30, .45, 2.3, -.10, .235), .235, .02, 0);
  const cabeca = new THREE.Group(); cabeca.position.set(.62, -.03, 0); corpo.add(cabeca); const cranio = add(bola(.27, .140, .315, 2.4, -.30, .66), .04, 0, 0, cabeca), focinho = add(bola(.15, .088, .185, 2.3, -.22, .90), .265, -.050, 0, cabeca);
  { const l = new THREE.Mesh(new THREE.TorusGeometry(.158, .0115, 8, 40, 2.5).rotateZ(-1.25).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#2a1c12', roughness: .8 })); l.position.set(.262, -.078, 0); l.scale.set(1, 1, 1.12); cabeca.add(l); for (const [px, py, rr] of [[.20, .098, .105], [.135, .128, .125]]) { const g2 = new THREE.Mesh(new THREE.TorusGeometry(rr, .0085, 8, 30, 1.9).rotateZ(-.95).rotateX(Math.PI / 2), l.material); g2.position.set(px - .05, py, 0); g2.rotation.z = -.25; cabeca.add(g2); } }
  // boca
  for (const s of [1, -1]) { const b = new THREE.Mesh(new THREE.ConeGeometry(.024, .10, 10), new THREE.MeshPhysicalMaterial({ color: '#1c0d05', roughness: .35, clearcoat: 1 })); b.position.set(.30, -.085, s * .045); b.rotation.z = -Math.PI / 2 - .25; b.rotation.y = s * .45; b.castShadow = true; cabeca.add(b); }
  // olhos
  const branco = new THREE.MeshPhysicalMaterial({ color: '#f4f4f0', roughness: .25, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: .5 });
  const olhos = [1, -1].map(s => {
    const g = new THREE.Group(); g.position.set(.120, .080, s * .236); cabeca.add(g); const R = .160;
    const o = new THREE.Mesh(new THREE.SphereGeometry(R, 40, 30), branco); o.castShadow = true; g.add(o);
    const olhar = new THREE.Group(); g.add(olhar);
    const calota = (a, k, c, ru) => { const m = new THREE.Mesh(new THREE.SphereGeometry(R * k, 36, 14, 0, Math.PI * 2, 0, a).rotateZ(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: c, roughness: ru, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: .4 })); olhar.add(m); return m; };
    calota(.34, 1.006, '#2a1a05', .4); calota(.295, 1.012, '#a8790f', .4); calota(.155, 1.020, '#050403', .2);
    const br = new THREE.Mesh(new THREE.SphereGeometry(.013, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffffff' })); br.position.set(R * .98, .034, .026); olhar.add(br);
    const palp = new THREE.Group(); g.add(palp);
    const tampa = new THREE.Mesh(new THREE.SphereGeometry(R * 1.115, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#2c1706', roughness: .4, clearcoat: 1, clearcoatRoughness: .18, side: THREE.DoubleSide, envMapIntensity: .75 })); tampa.castShadow = true; palp.add(tampa);
    const baixo = new THREE.Group(); g.add(baixo); const t2 = new THREE.Mesh(new THREE.SphereGeometry(R * 1.095, 40, 20, 0, Math.PI * 2, Math.PI / 2 - .22, Math.PI / 2 + .22), tampa.material); t2.castShadow = true; baixo.add(t2);
    return { g, olhar, palp, baixo, s, br };
  });
  // antenas: contas em fila
  const nA = 15, matA = new THREE.MeshPhysicalMaterial({ color: '#241207', roughness: .4, clearcoat: .8, envMapIntensity: .5 });
  const antenas = [1, -1].map(s => { const inst = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 10), matA, nA); inst.castShadow = true; inst.frustumCulled = false; cabeca.add(inst); return { inst, s }; });
  for (const s of [1, -1]) { const so = new THREE.Mesh(new THREE.SphereGeometry(.030, 16, 12), matA); so.position.set(.300, -.015, s * .115); so.castShadow = true; cabeca.add(so); }
  // cascas: a de verdade (duas metades) e as duas camadas que descem
  const metades = [1, -1].map(s => { const g = new THREE.Group(), c = new MeiaCasca(s); g.add(c.mesh); corpo.add(g); return { g, c, s }; });
  const camadas = [0, 1, 2].map(() => { const g = new THREE.Group(), h = [1, -1].map(s => { const c = new MeiaCasca(s); g.add(c.mesh); return c; }); corpo.add(g); return { g, h }; });
  const asas = [1, -1].map(s => { const a = asa(), g = new THREE.Group(); a.scale.z = s; g.add(a); g.position.set(-.05, .36, s * .18); corpo.add(g); return { g, s }; });
  const mp = pele(), pernas = []; for (const s of [1, -1]) for (let i = 0; i < 3; i++) { const p = new Perna(mp, s, i); raiz.add(p.g); pernas.push(p); }
  const MV = [mat, ...metades.map(m => m.c.mesh.material)], palps = olhos.map(o => o.palp.children[0].material), c0 = { perna: cor(PERNA), ant: cor('#241207'), palp: cor('#2c1706') }; let vest = -1;
  function vestir(a) { if (a === vest) return; vest = a; for (const m of MV) { m.clearcoat = 1 - .90 * a; m.clearcoatRoughness = .17 + .4 * a; m.roughness = .48 + .30 * a; m.bumpScale = 2.2 * a; } torax.geometry.userData.aspera(a); cranio.geometry.userData.aspera(a); focinho.geometry.userData.aspera(a); const k = avanca(a, .45); mp.color.copy(c0.perna).lerp(CZP, k); mp.clearcoat = .8 - .65 * k; matA.color.copy(c0.ant).lerp(CZA, avanca(a, .95)); for (const p of palps) { p.color.copy(c0.palp).lerp(CZT, avanca(a, .9)); p.clearcoat = 1 - .8 * a; } }
  const M4 = new THREE.Matrix4(), S = V(), P = V(), Q = new THREE.Quaternion();

  /* e: estado completo do besouro num instante */
  function pose(e) {
    const asp = e.aspera || 0, cha = e.chato || 0, ced = e.cede || 0; vestir(asp);
    corpo.position.set(e.x, e.y + ALTURA + e.sobe, e.z || 0); corpo.rotation.set(e.rola || 0, e.giro || 0, e.inclina || 0, 'YZX');
    cabeca.rotation.set(0, e.cabY || 0, e.cabZ || 0); const g = e.grossa;
    torax.scale.set(1 + .05 * g + .10 * cha, (1 + .28 * g) * (1 - .20 * cha) * (1 - .20 * ced), (1 + .66 * g) * (1 - .22 * cha) * (1 + .05 * ced)); torax.position.y = .02 + .075 * g; barriga.scale.set((1 + .345 * g) * (1 + .16 * cha) * (1 + .075 * (e.virado || 0)), (1 + .52 * g) * (1 - .30 * cha) * (1 - .42 * Math.max(0, ced)), (1 + 1.21 * g) * (1 - .27 * cha)); barriga.position.y = .06 * g - .15 * (e.virado || 0); cabeca.scale.set(1 + .08 * g, 1 + .08 * g, (1 + .12 * g) * (1 - .06 * cha)); cabeca.position.x = .62 + .03 * g + .035 * cha;
    // cascas
    const w = lerp(lerp(FINA.W, GROSSA.W, g), FERRO.W, cha) * (1 + .07 * ced), h = lerp(lerp(FINA.H, GROSSA.H, g), FERRO.H, cha) * (1 - .30 * ced) * (1 - .14 * (e.virado || 0)), L = lerp(lerp(FINA.L, GROSSA.L, g), FERRO.L, cha) * (1 + .03 * ced), T = lerp(FINA.T, GROSSA.T, g);
    for (const m of metades) {
      m.c.forma({ W: w, H: h, L, T, dentes: e.dentes, creme: e.creme, laminas: 3, caixa: lerp(2.2, 2.9, g) + .5 * cha, plano: lerp(2.2, 2.5, g) + .5 * cha, anel: Math.round(.8 * g * (1 - asp) * 20) / 20, aspera: asp, trinca: e.trinca || 0, aba: Math.round((e.virado || 0) * 8) / 8 });
      const ab = e.abre; m.g.position.set(.12 + (e.vao ? -.02 * Math.min(1, e.vao * 6) : 0), h * .55 * (ab > 0 ? 1 : 0), m.s * (e.vao + .05 * ab));
      const rc = (e.racha || 0) + .10 * ced * (e.solta ?? 0); if (rc > 0) { m.g.position.y += w * Math.sin(rc); m.g.position.z += m.s * w * (1 - Math.cos(rc)); }
      m.g.rotation.set(-m.s * ab * .42 + m.s * rc, m.s * ab * .50, -ab * .30, 'YZX'); m.c.mesh.position.set(-.12, ab > 0 ? -h * .55 : 0, 0);
    }
    camadas.forEach((c, i) => { // uma tampa só: dobradiça na frente, traseira levanta e mostra as lâminas
      const q = i ? null : e.tampa; c.g.visible = !!q; if (!q) return; const k = q.k, wi = lerp(FINA.W * 1.04, GROSSA.W, k), hi = lerp(FINA.H * 1.05, GROSSA.H * 1.02, k), Li = lerp(FINA.L * 1.03, GROSSA.L, k);
      for (const m of c.h) m.forma({ W: wi, H: hi, L: Li, T: lerp(.06, .24, q.t), borda: 1.55, laminas: 3, creme: 0, caixa: lerp(2.2, 2.9, k), plano: lerp(2.2, 2.5, k), leque: 1, anel: q.t });
      c.g.position.set(.10, .02 + .10 * q.a, 0); c.g.rotation.z = -q.a; c.h.forEach(m => m.mesh.position.set(-.12, 0, 0));
    });
    // olhos
    for (const o of olhos) { o.g.scale.y = e.olhoAlt || 1;
      o.olhar.rotation.set(0, -o.s * (.92 - (e.olhaF || 0) * .5) + (e.olhaY || 0), e.olhaZ || 0, 'YZX');
      const aberto = 1 - clamp(e.pisca || 0), base = -(.62 + .0) ; // pálpebra: calota que gira de trás para a frente
      o.palp.rotation.set(o.s * .22 * aberto, -o.s * .75, lerp(0, .92 + (e.susto || 0) * .28, aberto), 'YZX'); o.br.visible = aberto > .55; o.baixo.rotation.set(0, -o.s * .75, lerp(0, -1.45, aberto), 'YZX');
    }
    for (const a of antenas) for (let k = 0; k < nA; k++) {
      const q = (k + .5) / nA, o = e.ant || 0, b = q * (1 - .20 * clamp(o)), y = -.010 + .16 * Math.sin(q * 2.0) * (.6 + 1.2 * o) - .03 * q, z = a.s * (.125 + (.40 + .34 * asp) * q * (1 + .15 * o) + .035 * Math.sin(e.tempo * 5 + q * 3 + a.s) * q), xx = .300 + b * .84;
      P.set(xx, y + .03 * Math.sin(e.tempo * 6.3 + q * 2.6 + a.s * 2) * q, z); const r = lerp(.0175, .0125, q); S.set(.036, r, r);
      Q.setFromUnitVectors(V(1, 0, 0), V(.86, .32 * Math.cos(q * 2.0) * (.6 + 1.2 * o) - .03, a.s * .40).normalize()); M4.compose(P, Q, S); a.inst.setMatrixAt(k, M4);
    }
    antenas.forEach(a => { a.inst.instanceMatrix.needsUpdate = true; });
    for (const a of asas) { const v = e.asa || 0; a.g.visible = v > .02; a.g.scale.setScalar(Math.max(.02, v)); a.g.rotation.set(-a.s * ((e.bate || 0) + .22 * v), a.s * lerp(.1, 1.12, v), -.22, 'XYZ'); }
    // pernas
    corpo.updateMatrixWorld(true); const inv = 1 / (raiz.scale.y || 1);
    for (const p of pernas) {
      const hx = [.40, .10, -.34][p.i], hz = [.22, .30, .30][p.i] * (1 + .12 * g), h0 = V(hx, -.09 - (p.i ? .15 : 0) * (e.virado || 0), p.lado * hz); h0.applyEuler(corpo.rotation).add(corpo.position);
      const casa = V([.66, .12, -.72][p.i], 0, p.lado * [.50, .74, .66][p.i] * (1 + .58 * g)), passo = e.passo || .34, off = ((p.i + (p.lado > 0 ? 0 : 1)) % 2) * .5;
      const s = e.dist / passo + off, n = Math.floor(s), f = s - n, k = suave(.55, 1, f);
      const cg = Math.cos(e.giro || 0), sg = Math.sin(e.giro || 0);
      const chao = V(e.x + casa.x + (n + k - s) * passo + .25 * passo, .012 + (e.alto || .10) * Math.sin(k * Math.PI), (e.z || 0) + casa.z);
      if (e.giro) { const dx = chao.x - e.x, dz = casa.z; chao.x = e.x + dx * cg + dz * sg; chao.z = (e.z || 0) - dx * sg + dz * cg; }
      const w2 = e.tempo * 13 + p.i * 2.1 + p.lado, pd = e.pende || 0, ar = V(lerp([.62, .06, -.62][p.i], [.50, .06, -.50][p.i], pd) + .10 * Math.sin(w2) * (1 - .55 * pd), lerp(-.50, -.76, pd) + .07 * Math.cos(w2) * (1 - .6 * pd), p.lado * lerp([.42, .56, .52][p.i], [.40, .50, .46][p.i], pd)).applyEuler(corpo.rotation).add(corpo.position);
      const enc = e.encolhe || 0; if (enc > 0) { const jt = V([.60, .10, -.34][p.i] , -.175 - .02 * p.i - (p.i ? .16 : 0) * (e.virado || 0), p.lado * [.10, .13, .10][p.i]).applyEuler(corpo.rotation).add(corpo.position); ar.lerp(jt, enc); }
      const pe = chao.lerp(ar, e.ar || 0); if (e.mao && p.i === 0 && p.lado === e.mao.lado) pe.lerp(V(e.mao.x, e.mao.y, e.mao.z).applyEuler(corpo.rotation).add(corpo.position), e.mao.k);
      const cima = V([.25, 0, -.25][p.i], 1, p.lado * .9); if (e.mao && p.i === 0 && p.lado === e.mao.lado) cima.lerp(V(.25, -.35, p.lado), e.mao.k); cima.applyEuler(corpo.rotation);
      p.pose(h0, pe, cima);
    }
  }
  return { raiz, corpo, vernizes: MV, cabeca, metades, camadas, pose, mat };
}
