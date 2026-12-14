/* Teste de capacidade [I-16] (para o Revisor, fora da folha de personagem): o diamante cabe dentro do cano da bota
   do ladrão, na frente da canela, sem encostar na perna nem na parede do cano, em 3 profundidades; e a pose do pé
   no caixote não tem nada atravessando (luvas × pernas, joelho × tronco, sola × tampo).
   Rodar: PORTA=8767 node nucleo/quadro.mjs pagina=casos/mina-diamante/teste_capacidade_bota.html w=1 h=1 t=0 saida=/tmp/cap */
import { THREE, aplicarEstilo } from '../../nucleo/core.js';
import * as A from './pecas.js';
import { TOON } from './estilo.js';
aplicarEstilo(TOON);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const FUNDOS = [0.1, 0.5, 1.0] /* profundidade dentro do cano: 0 = topo do diamante na boca, 1 = fundo do caminho */, VISTAS = ['frente', 'lado', 'cima'];
const TW = 420, TH = 420, LH = 40, TOPO = 300;
/* monta o ladrão na pose do pé no caixote (igual à folha) */
function montar(fundo) {
  const s = new THREE.Scene(); s.background = new THREE.Color('#e9eef2'); s.add(new THREE.HemisphereLight('#ffffff', '#b9a48e', 1.5));
  const sun = new THREE.DirectionalLight('#fff4e2', 1.8); sun.position.set(4, 9, 7); s.add(sun);
  const m = A.worker2({ botaAlta: true, pernaExtra: 0.4 }); s.add(m); const u = m.userData;
  const c = A.crate(0.5); c.position.set(0.14, 0, 0.5); s.add(c);
  u.legs([0.14, 0.5 / u.escala + 0.121, 0.5], [-0.14, 0.122, -0.05]); u.tronco(0.14, -0.1, 0.02); u.cabeca(0.2, -0.1, 0);
  u.arms([0.4, 1.02, 0.22], [-0.36, 0.95, 0.12], [0.3, 0, Math.PI], [0.2, 0, Math.PI]);
  /* diamante parado dentro do cano, no eixo da frente (BOTA.zObjeto), ponta para baixo */
  const d = u.dia; const bc = u.botas[1].userData.boca; bc.add(d); d.position.copy(A.caminhoNaBota((0.12 - (-0.035 - fundo * 0.05)) / 0.205)); /* profundidade 0 = topo do diamante na boca; 1 = fundo */ d.rotation.set(0, 0.3, 0); d.visible = true;
  /* parede do cano transparente para ver dentro */
  const alta = u.botasAltas[1]; alta.parede.material = alta.parede.material.clone(); alta.parede.material.transparent = true; alta.parede.material.opacity = 0.35; alta.parede.material.depthWrite = false; alta.parede.children.forEach(o => o.visible = false);
  alta.interior.material = alta.interior.material.clone(); alta.interior.material.transparent = true; alta.interior.material.opacity = 0.25; alta.interior.material.depthWrite = false;
  s.updateMatrixWorld(true);
  return { s, m, u, d, alta, c };
}
/* pontos da superfície de uma malha (vértices, meios de arestas e centros de faces), no mundo */
function amostras(mesh) { const g = mesh.geometry, p = g.attributes.position, idx = g.index ? g.index.array : null, out = [];
  const get = (i) => V(p.getX(i), p.getY(i), p.getZ(i)).applyMatrix4(mesh.matrixWorld); const n = idx ? idx.length : p.count;
  for (let t = 0; t < n; t += 3) { const a = get(idx ? idx[t] : t), b = get(idx ? idx[t + 1] : t + 1), c = get(idx ? idx[t + 2] : t + 2);
    out.push(a, b, c, a.clone().add(b).multiplyScalar(0.5), b.clone().add(c).multiplyScalar(0.5), a.clone().add(c).multiplyScalar(0.5), a.clone().add(b).add(c).divideScalar(3)); }
  return out; }
/* folga até o pé (sólido) da bota: elipsoide do pé no espaço da malha */
function folgaPe(pt, alta) { const pe = alta.pe.children[0]; const l = pe.worldToLocal(pt.clone()); const s = pe.getWorldScale(V()); return (l.length() - 0.088) * Math.min(s.x, s.y, s.z); }
/* perna como sequência de anéis reais (centro e raio medidos nos vértices da malha, no mundo) */
function aneis(mesh) { const g = mesh.geometry, P = g.parameters, p = g.attributes.position, R1 = P.radialSegments + 1, out = [];
  for (let i = 0; i <= P.tubularSegments; i++) { const c = V(); const vs = []; for (let j = 0; j < R1 - 1; j++) { const v = V(p.getX(i * R1 + j), p.getY(i * R1 + j), p.getZ(i * R1 + j)).applyMatrix4(mesh.matrixWorld); vs.push(v); c.add(v); }
    c.divideScalar(vs.length); out.push({ c, r: vs.reduce((s, v) => s + v.distanceTo(c), 0) / vs.length }); } return out; }
/* distância assinada até a superfície da perna: cada trecho entre dois anéis é um tronco de cone; no plano (eixo, raio)
   mede-se a distância ao perfil do cone (negativa = dentro da perna) */
function distPerna(pt, an) { let best = 9; for (let i = 0; i < an.length - 1; i++) { const a = an[i].c, b = an[i + 1].c; const ab = b.clone().sub(a); const L = ab.length(); if (L < 1e-6) continue; ab.divideScalar(L);
    const ap = pt.clone().sub(a); const tp = ap.dot(ab); const rho = ap.clone().addScaledVector(ab, -tp).length(); const r0 = an[i].r, r1 = an[i + 1].r;
    const ex = L, ey = r1 - r0; const tt = THREE.MathUtils.clamp((tp * ex + (rho - r0) * ey) / (ex * ex + ey * ey), 0, 1); const dd = Math.hypot(tp - tt * ex, rho - (r0 + tt * ey));
    const dentro = tp >= 0 && tp <= L && rho < r0 + (r1 - r0) * tp / L; best = Math.min(best, dentro ? -dd : dd); } return best; }
/* folga até a parede interna do cano: no espaço do cano, distância assinada ao contorno interno naquela altura */
function folgaParede(pt, alta) { const l = alta.sc.worldToLocal(pt.clone()); const y0 = A.BOTA.y0, H = A.BOTA.H; const aro = Math.abs(l.y - (y0 + H)) < 0.016 ? 0.013 : 0; /* aro da boca */ if (l.y > y0 + H + 0.016) return 9; const k = THREE.MathUtils.lerp(A.BOTA.baixo, 1, (l.y - y0) / H);
  const poly = alta.dentro.map(([x, z]) => [x * k, z * k]); let inside = false, dmin = 9;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, zi] = poly[i], [xj, zj] = poly[j]; if ((zi > l.z) !== (zj > l.z) && l.x < (xj - xi) * (l.z - zi) / (zj - zi) + xi) inside = !inside;
    const ex = xi - xj, ez = zi - zj; const t = THREE.MathUtils.clamp(((l.x - xj) * ex + (l.z - zj) * ez) / (ex * ex + ez * ez), 0, 1); dmin = Math.min(dmin, Math.hypot(l.x - xj - t * ex, l.z - zj - t * ez)); }
  return ((inside ? dmin : -dmin) - aro) * alta.sc.getWorldScale(V()).x; }
const resultados = []; const cenas = [];
for (const f of FUNDOS) {
  const M = montar(f); const amD = amostras(M.d); const an = aneis(M.u.pernas[1]);
  let dp = 9, dw = 9; for (const pt of amD) { dp = Math.min(dp, distPerna(pt, an)); dw = Math.min(dw, folgaParede(pt, M.alta), folgaPe(pt, M.alta)); }
  resultados.push({ f, dp, dw }); cenas.push(M);
}
if (location.search.includes('mapa')) { const M = montar(0); const an = aneis(M.u.pernas[1]); const linhas = [];
  for (let g = 0.14; g >= -0.18; g -= 0.02) { const ok = []; for (let z = 0.14; z <= 0.32; z += 0.005) { M.d.position.set(0, g - 0.011, z); M.s.updateMatrixWorld(true); let a = 9, b = 9; for (const pt of amostras(M.d)) { a = Math.min(a, distPerna(pt, an)); b = Math.min(b, folgaParede(pt, M.alta)); } if (a > 0.004 && b > 0.004) ok.push(z.toFixed(3)); }
    linhas.push(g.toFixed(2) + ':' + (ok.length ? ok[0] + '-' + ok[ok.length - 1] : 'nada')); } console.error('MAPA ' + linhas.join(' ')); }
/* varredura do caminho inteiro (da entrada, acima da boca, até o fundo), 30 posições */
let varP = 9, varW = 9, piorK = 0; { const M = montar(0); for (let i = 0; i <= 60; i++) { M.d.position.copy(A.caminhoNaBota(i / 60)); M.s.updateMatrixWorld(true); const an = aneis(M.u.pernas[1]); for (const pt of amostras(M.d)) { varP = Math.min(varP, distPerna(pt, an)); const w = Math.min(folgaParede(pt, M.alta), folgaPe(pt, M.alta)); if (w < varW) { varW = w; piorK = i / 60; } } } }
/* a pose em si: luvas × pernas, joelho × tronco, sola × tampo, pernas × parede do cano */
const M0 = cenas[0]; const u0 = M0.u; const anE = aneis(u0.pernas[1]), anD = aneis(u0.pernas[0]);
let luva = 9; for (const L of u0.luvas) L.traverse(o => { if (o.isMesh && o.name !== 'outline') for (const pt of amostras(o)) luva = Math.min(luva, distPerna(pt, anE), distPerna(pt, anD)); });
/* joelho × tronco: anéis da perna levantada contra o elipsoide do tronco/colete (raio 0,29 x 0,238, y 0,9 a 1,42) */
const ui = u0.upper.children[0]; let joelho = 9; for (const a of anE) { const l = ui.worldToLocal(a.c.clone()); if (l.y < 0.9 || l.y > 1.45) continue; const rr = Math.hypot(l.x / 0.29, l.z / 0.238); const sc = u0.escala; joelho = Math.min(joelho, ((rr - 1) * 0.238 - a.r / sc) * sc); }
const bb = new THREE.Box3().setFromObject(u0.botasAltas[1].pe); const sola = bb.min.y - 0.5;
let pernaParede = 9; for (const a of anE) for (let j = 0; j < 16; j++) { const t = j / 16 * Math.PI * 2; const n = V(Math.cos(t), 0, Math.sin(t)); const pt = a.c.clone().addScaledVector(n, a.r); pernaParede = Math.min(pernaParede, folgaParede(pt, u0.botasAltas[1])); }
const txt = [`caminho inteiro (61 posições, entrada acima da boca até o fundo): diamante × perna ${(varP * 100).toFixed(1)} cm, diamante × parede/pé ${(varW * 100).toFixed(1)} cm`, ...resultados.map(r => `profundidade ${r.f}: diamante × perna ${(r.dp * 100).toFixed(1)} cm, diamante × parede/pé ${(r.dw * 100).toFixed(1)} cm`),
  `luvas × pernas ${(luva * 100).toFixed(1)} cm · joelho × colete ${(joelho * 100).toFixed(1)} cm · sola − tampo ${(sola * 100).toFixed(2)} cm · perna × parede do cano ${(pernaParede * 100).toFixed(1)} cm`];
const OK = varP > 0 && varW > 0 && resultados.every(r => r.dp > 0 && r.dw > 0) && luva > 0 && joelho > 0 && pernaParede > 0 && Math.abs(sola) < 0.01;
console.error('CAPACIDADE ' + (OK ? 'OK' : 'FALHOU') + ' | ' + txt.join(' | '));

const W = TW * 3, H = TOPO + 3 * (TH + LH);
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.setScissorTest(true);
const out = document.createElement('canvas'); out.width = W; out.height = H; document.body.appendChild(out); const ctx = out.getContext('2d');
(async () => {
  const fo = new FontFace('Poppins', 'url(/node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff2)', { weight: '800' }); await fo.load(); document.fonts.add(fo);
  window.frame = () => {
    ctx.fillStyle = '#16161a'; ctx.fillRect(0, 0, W, H);
    cenas.forEach((M, r) => { const bc = M.u.botas[1].userData.boca.getWorldPosition(V()); const ax = V(0, 1, 0).applyQuaternion(M.u.botas[1].userData.boca.getWorldQuaternion(new THREE.Quaternion()));
      const alvo = bc.clone().addScaledVector(ax, -0.08).add(V(0, 0, 0.1));
      VISTAS.forEach((v, c) => { const cam = new THREE.PerspectiveCamera(30, TW / TH, 0.01, 50);
        const pos = v === 'frente' ? alvo.clone().add(V(0, 0.05, 1.3)) : v === 'lado' ? alvo.clone().add(V(1.3, 0.05, 0)) : alvo.clone().add(V(0, 1.2, 0.02));
        cam.position.copy(pos); if (v === 'cima') cam.up.set(0, 0, -1); cam.lookAt(alvo);
        const x = c * TW, y = TOPO + r * (TH + LH); renderer.setViewport(x, H - y - TH, TW, TH); renderer.setScissor(x, H - y - TH, TW, TH); renderer.render(M.s, cam); }); });
    ctx.drawImage(renderer.domElement, 0, 0);
    ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.font = '800 26px Poppins'; ctx.fillText('Teste de capacidade: diamante (0,22) dentro do cano da bota', 16, 14);
    ctx.font = '800 17px Poppins'; txt.forEach((t, i) => { ctx.fillStyle = '#ffd34d'; ctx.fillText(t, 16, 60 + i * 30); });
    ctx.font = '800 22px Poppins'; ctx.fillStyle = OK ? '#5be37a' : '#ff5a5a'; ctx.fillText(OK ? 'RESULTADO: nada encosta nem atravessa (todas as folgas > 0)' : 'RESULTADO: FALHOU', 16, 60 + txt.length * 30 + 10);
    cenas.forEach((M, r) => VISTAS.forEach((v, c) => { const x = c * TW, y = TOPO + r * (TH + LH) + TH; ctx.fillStyle = '#16161a'; ctx.fillRect(x, y, TW, LH); ctx.fillStyle = '#fff'; ctx.font = '800 18px Poppins'; ctx.textAlign = 'center'; ctx.fillText(`profundidade ${FUNDOS[r]} · ${v}`, x + TW / 2, y + 10); ctx.textAlign = 'left'; }));
    return out.toDataURL('image/jpeg', 0.92);
  };
  window.READY = true;
})();
