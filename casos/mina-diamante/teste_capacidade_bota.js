/* Teste de capacidade [I-16] (para o Revisor, fora da folha de personagem): o diamante (0,22 x 0,14, de lado) passa
   pela boca elástica da bota do ladrão e fica dentro do cano, na frente da canela, sem encostar na perna, na parede,
   no aro nem no pé, no caminho inteiro (caminhoNaBota, com a abertura aberturaNaBota em cada ponto); e a pose do pé
   no caixote não tem nada atravessando (luvas × pernas, joelho × tronco, sola × tampo, perna × parede do cano).
   As duas últimas linhas mostram a bota FECHADA e opaca: ângulos gerais e vistas de cima (a do take 2 em 1,6 s, a
   45 graus e quase vertical). A vedação da boca esconde o vão, a calça afinada e o pé lá dentro.
   Rodar: PORTA=8767 node nucleo/quadro.mjs pagina=casos/mina-diamante/teste_capacidade_bota.html w=1 h=1 t=0 saida=/tmp/cap
   Mapa de folgas (para refazer o caminho): ...teste_capacidade_bota.html?mapa (no console). */
import { THREE, aplicarEstilo } from '../../nucleo/core.js';
import * as A from './pecas.js';
import { TOON } from './estilo.js';
aplicarEstilo(TOON);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const PASSOS = [0.3, 0.6, 1.0] /* pontos do caminho: 0,3 = passando pela boca aberta; 1 = repouso no fundo */, VISTAS = ['frente', 'lado', 'cima'];
const TW = 420, TH = 420, LH = 40, TOPO = 330;
const B = A.BOTA;
/* monta o ladrão na pose do pé no caixote (igual à folha); k = ponto do caminho (null = sem diamante, bota opaca) */
function montar(k) {
  const s = new THREE.Scene(); s.background = new THREE.Color('#e9eef2'); s.add(new THREE.HemisphereLight('#ffffff', '#b9a48e', 1.5));
  const sun = new THREE.DirectionalLight('#fff4e2', 1.8); sun.position.set(4, 9, 7); s.add(sun);
  const m = A.worker2({ botaAlta: true, pernaExtra: 0.4 }); s.add(m); const u = m.userData;
  const c = A.crate(0.5); c.position.set(0.14, 0, 0.56); s.add(c); /* bico comprido: o caixote fica um pouco à frente para o pé inteiro caber no tampo */
  u.legs([0.14, 0.5 / u.escala + 0.121, 0.5], [-0.14, 0.122, -0.05]); u.tronco(0.14, -0.1, 0.02); u.cabeca(0.2, -0.1, 0);
  u.arms([0.4, 1.02, 0.22], [-0.36, 0.95, 0.12], [0.3, 0, Math.PI], [0.2, 0, Math.PI]);
  const alta = u.botasAltas[1]; const d = u.dia;
  if (k === null) { d.visible = false; s.updateMatrixWorld(true); return { s, m, u, d, alta, c }; }
  /* diamante no caminho, de lado (GIRO_NA_BOTA), com a boca aberta o quanto o caminho pede */
  const bc = alta.boca; bc.add(d); d.position.copy(A.caminhoNaBota(k)); d.rotation.copy(A.GIRO_NA_BOTA); d.visible = true; alta.abrir(A.aberturaNaBota(k));
  /* parede do cano transparente para ver dentro */
  alta.parede.material = alta.parede.material.clone(); alta.parede.material.transparent = true; alta.parede.material.opacity = 0.35; alta.parede.material.depthWrite = false; alta.parede.children.forEach(o => o.visible = false);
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
/* folga até o pé (sólido) da bota: elipsoides do calcanhar e do bico (userData.solido = raio), no espaço da malha */
function folgaPe(pt, alta) { let f = 9; for (const pe of alta.pe.children) { const r = pe.userData.solido; if (!r) continue; const l = pe.worldToLocal(pt.clone()); const s = pe.getWorldScale(V()); f = Math.min(f, (l.length() - r) * Math.min(s.x, s.y, s.z)); } return f; }
/* perna como sequência de anéis reais: centro e raio medidos nos vértices da malha e a direção do tubo naquele anel
   (tangente do caminho), tudo no mundo */
function aneis(mesh) { const g = mesh.geometry, P = g.parameters, p = g.attributes.position, R1 = P.radialSegments + 1, out = []; const nm = new THREE.Matrix3().getNormalMatrix(mesh.matrixWorld);
  for (let i = 0; i <= P.tubularSegments; i++) { const c = V(); const vs = []; for (let j = 0; j < R1 - 1; j++) { const v = V(p.getX(i * R1 + j), p.getY(i * R1 + j), p.getZ(i * R1 + j)).applyMatrix4(mesh.matrixWorld); vs.push(v); c.add(v); }
    c.divideScalar(vs.length); const tg = P.path.getTangentAt(i / P.tubularSegments).applyMatrix3(nm).normalize(); out.push({ c, r: vs.reduce((s, v) => s + v.distanceTo(c), 0) / vs.length, tg }); } return out; }
/* distância assinada até a superfície da perna (negativa = dentro). Entre dois anéis seguidos, os cortes da perna são
   perpendiculares à direção do tubo; o corte na altura do ponto tem centro e raio interpolados entre os dois anéis.
   Vale também onde a calça vai para trás e afina dentro da bota (anéis deslocados de lado, raio mudando rápido). */
function distPerna(pt, an) { let best = 9; for (let i = 0; i < an.length - 1; i++) { const A0 = an[i], A1 = an[i + 1]; const T = A0.tg.clone().add(A1.tg).normalize();
    const L = A1.c.clone().sub(A0.c).dot(T); if (L < 1e-6) continue; const sp = pt.clone().sub(A0.c).dot(T); if (sp < 0 || sp > L) continue; const t = sp / L;
    const c = A0.c.clone().lerp(A1.c, t), r = A0.r + (A1.r - A0.r) * t; const d = pt.clone().sub(c); d.addScaledVector(T, -d.dot(T));
    best = Math.min(best, d.length() - r); }
  for (const a of [an[0], an[an.length - 1]]) best = Math.min(best, Math.max(pt.distanceTo(a.c) - a.r, 0.0001)); return best; }
/* distância assinada (no plano) de [x, z] ao polígono: positiva = dentro */
function distPoligono(x, z, poly) { let inside = false, dmin = 9;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, zi] = poly[i], [xj, zj] = poly[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) inside = !inside;
    const ex = xi - xj, ez = zi - zj; const t = THREE.MathUtils.clamp(((x - xj) * ex + (z - zj) * ez) / (ex * ex + ez * ez), 0, 1); dmin = Math.min(dmin, Math.hypot(x - xj - t * ex, z - zj - t * ez)); }
  return inside ? dmin : -dmin; }
/* folga até a bota (parede, aro enrolado da boca), com o contorno real na altura do ponto e a abertura atual.
   dentro = o objeto está dentro do cano (centro abaixo da boca e dentro da parede): aí qualquer ponto fora da face
   interna conta como atravessando. Fora do cano, a folga é a distância até a face de fora ou até o aro. */
const MEMO = new Map(); const contorno = (y, ab, r) => { const key = `${Math.round(y * 2000)}|${ab.toFixed(4)}|${r}`; let c = MEMO.get(key); if (!c) { c = A.botaContorno(Math.round(y * 2000) / 2000, ab, r); MEMO.set(key, c); } return c; };
function folgaParede(pt, alta, dentro = false) { const l = alta.sc.worldToLocal(pt.clone()); const esc = alta.sc.getWorldScale(V()).x; if (l.y < B.y0 || l.y > B.boca + B.aro + 0.05) return 9;
  const ab = alta.abertura(), y = Math.min(l.y, B.boca);
  const dIn = distPoligono(l.x, l.z, contorno(y, ab, B.parede)), dMid = Math.abs(distPoligono(l.x, l.z, contorno(y, ab, B.parede / 2)));
  const fAro = Math.hypot(dMid, l.y - B.boca) - B.aro; /* aro: tubo de raio BOTA.aro sobre a linha do meio da parede, na boca */
  let f = l.y <= B.boca ? (dIn >= 0 ? dIn : dentro ? dIn : dMid - B.parede / 2) : 9;
  return Math.min(f, fAro) * esc; }
const dentroDoCano = (obj, alta) => { const l = alta.sc.worldToLocal(obj.getWorldPosition(V())); return l.y < B.boca - 0.02 && distPoligono(l.x, l.z, A.botaContorno(l.y, alta.abertura(), B.parede)) > 0; };
const centroDentro = (c, alta) => { const l = alta.sc.worldToLocal(c.clone()); return l.y > B.y0 && l.y < B.boca && distPoligono(l.x, l.z, A.botaContorno(l.y, 0, B.parede)) > 0; };
/* folga até a vedação da boca (anel escuro rente à calça): positiva = fora do anel. Só conta perto do plano do anel. */
function folgaVedacao(pt, alta) { const v = alta.vedacao; if (!v) return 9; const l = alta.sc.worldToLocal(pt.clone()); const p = v.geometry.attributes.position; const yR = p.getY(0);
  const dy = Math.abs(l.y - yR); if (dy > 0.004) return 9; const fora = [], n = p.count / 2; let rIn = 0; for (let i = 0; i < n; i++) { fora.push([p.getX(2 * i + 1), p.getZ(2 * i + 1)]); rIn = Math.max(rIn, Math.hypot(p.getX(2 * i), p.getZ(2 * i))); }
  const dOut = distPoligono(l.x, l.z, fora), dInn = Math.hypot(l.x, l.z) - rIn; const dentroAnel = dOut > 0 && dInn > 0;
  return (dentroAnel ? -Math.min(dOut, dInn) : Math.max(-dOut, -dInn, 0.0001)) * alta.sc.getWorldScale(V()).x; }
const cm = (v) => (v * 100).toFixed(1);
const resultados = []; const cenas = [];
for (const k of PASSOS) { const M = montar(k); const amD = amostras(M.d); const an = aneis(M.u.pernas[1]);
  const dd = dentroDoCano(M.d, M.alta); let dp = 9, dw = 9; for (const pt of amD) { dp = Math.min(dp, distPerna(pt, an)); dw = Math.min(dw, folgaParede(pt, M.alta, dd), folgaPe(pt, M.alta), folgaVedacao(pt, M.alta)); }
  resultados.push({ k, dp, dw, ab: A.aberturaNaBota(k) }); cenas.push(M); }
/* mapa: para cada altura do centro do diamante (espaço da boca) e cada abertura, o z de maior folga com o diamante
   DENTRO do cano (centro abaixo da boca) ou acima dela, e as folgas até a perna e até a bota nesse z */
if (location.search.includes('mapa')) { const M = montar(0); const an = aneis(M.u.pernas[1]); const linhas = [];
  for (const ab of [0, 0.5, 1]) { M.alta.abrir(ab); for (let gy = 0.14; gy >= -0.22; gy -= 0.02) { let best = [-9, 0, 0, 0]; for (let z = -0.02; z <= 0.36; z += 0.01) { M.d.position.set(0, gy, z); M.s.updateMatrixWorld(true); const dd = dentroDoCano(M.d, M.alta); if (gy < -0.02 && !dd) continue; let a = 9, b = 9; for (const pt of amostras(M.d)) { a = Math.min(a, distPerna(pt, an)); b = Math.min(b, folgaParede(pt, M.alta, dd), folgaPe(pt, M.alta)); } if (Math.min(a, b) > best[0]) best = [Math.min(a, b), z, a, b]; }
    linhas.push(`ab${ab} y${gy.toFixed(2)}: z ${best[1].toFixed(2)} min ${cm(best[0])} perna ${cm(best[2])} bota ${cm(best[3])}`); } }
  console.error('MAPA\n' + linhas.join('\n')); }
/* varredura do caminho inteiro (da entrada, acima da boca, até o repouso), 61 posições, com a abertura de cada ponto */
let varP = 9, varW = 9, piorP = 0, piorW = 0; { const M = montar(0); for (let i = 0; i <= 60; i++) { const k = i / 60; M.d.position.copy(A.caminhoNaBota(k)); M.alta.abrir(A.aberturaNaBota(k)); M.s.updateMatrixWorld(true); const an = aneis(M.u.pernas[1]); const dd = dentroDoCano(M.d, M.alta);
  for (const pt of amostras(M.d)) { const p = distPerna(pt, an); if (p < varP) { varP = p; piorP = k; } const w = Math.min(folgaParede(pt, M.alta, dd), folgaPe(pt, M.alta), folgaVedacao(pt, M.alta)); if (w < varW) { varW = w; piorW = k; } } } }
/* a pose em si: luvas × pernas, joelho × tronco, sola × tampo, pernas × parede do cano (boca fechada) */
const M0 = montar(null); cenas.push(M0, M0); /* duas linhas da bota fechada: ângulos gerais e vistas de cima */ const u0 = M0.u; const anE = aneis(u0.pernas[1]), anD = aneis(u0.pernas[0]);
let luva = 9; for (const L of u0.luvas) L.traverse(o => { if (o.isMesh && o.name !== 'outline') for (const pt of amostras(o)) luva = Math.min(luva, distPerna(pt, anE), distPerna(pt, anD)); });
/* joelho × tronco: anéis da perna levantada contra o elipsoide do tronco/colete (raio 0,29 x 0,238, y 0,9 a 1,42) */
const ui = u0.upper.children[0]; let joelho = 9; for (const a of anE) { const l = ui.worldToLocal(a.c.clone()); if (l.y < 0.9 || l.y > 1.45) continue; const rr = Math.hypot(l.x / 0.29, l.z / 0.238); const sc = u0.escala; joelho = Math.min(joelho, ((rr - 1) * 0.238 - a.r / sc) * sc); }
const bb = new THREE.Box3().setFromObject(u0.botasAltas[1].pe); const sola = bb.min.y - 0.5;
let pernaParede = 9; for (const [an, alta] of [[anE, u0.botasAltas[1]], [anD, u0.botasAltas[0]]]) for (const a of an) for (let j = 0; j < 16; j++) { if (!centroDentro(a.c, alta)) break; const t = j / 16 * Math.PI * 2; const ax = an[Math.min(an.indexOf(a) + 1, an.length - 1)].c.clone().sub(an[Math.max(an.indexOf(a) - 1, 0)].c).normalize();
  const n1 = V(1, 0, 0).sub(ax.clone().multiplyScalar(ax.x)).normalize(), n2 = V().crossVectors(ax, n1); const pt = a.c.clone().addScaledVector(n1, a.r * Math.cos(t)).addScaledVector(n2, a.r * Math.sin(t)); pernaParede = Math.min(pernaParede, folgaParede(pt, alta, true)); }
/* na boca (fechada), quanto sobra entre a calça e a parede interna: é o vão que a câmera vê olhando para dentro */
let vaoMax = 0; { const alta = u0.botasAltas[1]; for (const a of anE) { const l = alta.sc.worldToLocal(a.c.clone()); if (Math.abs(l.y - B.boca) > 0.012) continue; const poly = A.botaContorno(B.boca, 0, B.parede); for (const [x, z] of poly) vaoMax = Math.max(vaoMax, Math.hypot(x - l.x, z - l.z) - a.r / alta.sc.getWorldScale(V()).x); } vaoMax *= alta.sc.getWorldScale(V()).x; }
/* vedação (boca fechada): a borda de dentro do anel tem que ficar escondida dentro da calça (cobre > 0) em todas as
   direções, e a borda de fora fica na parede de dentro, sob o aro: o vão que sobra visto de cima é zero */
let cobre = 9; for (const [an, alta] of [[anE, u0.botasAltas[1]], [anD, u0.botasAltas[0]]]) { const v = alta.vedacao, p = v.geometry.attributes.position, esc = alta.sc.getWorldScale(V()).x; const yR = p.getY(0);
  let best = null; for (const a of an) { const l = alta.sc.worldToLocal(a.c.clone()); const d = Math.abs(l.y - yR); if (!best || d < best.d) best = { d, l, r: a.r / esc }; }
  for (let i = 0; i < p.count / 2; i++) { const xi = p.getX(2 * i), zi = p.getZ(2 * i); cobre = Math.min(cobre, (best.r - Math.hypot(xi - best.l.x, zi - best.l.z)) * esc); } }
const txt = [`caminho inteiro (61 posições, da entrada acima da boca ao repouso): diamante × perna ${cm(varP)} cm (pior em k ${piorP.toFixed(2)}), diamante × parede/aro/vedação/pé ${cm(varW)} cm (pior em k ${piorW.toFixed(2)})`,
  ...resultados.map(r => `ponto ${r.k} do caminho (boca aberta ${(r.ab * 100).toFixed(0)}%): diamante × perna ${cm(r.dp)} cm, diamante × parede/aro/vedação/pé ${cm(r.dw)} cm`),
  `luvas × pernas ${cm(luva)} cm · joelho × colete ${cm(joelho)} cm · sola − tampo ${(sola * 100).toFixed(2)} cm · perna × parede do cano ${cm(pernaParede)} cm · calça × parede na boca fechada até ${cm(vaoMax)} cm, coberto pela vedação (borda de dentro ${cm(cobre)} cm por baixo da calça)`];
const OK = varP > 0 && varW > 0 && resultados.every(r => r.dp > 0 && r.dw > 0) && luva > 0 && joelho > 0 && pernaParede > 0 && cobre > 0 && Math.abs(sola) < 0.01;
console.error('CAPACIDADE ' + (OK ? 'OK' : 'FALHOU') + ' | ' + txt.join(' | '));
const ROTULOS = [...PASSOS.map(k => `caminho ${k}`), 'bota fechada, opaca', 'bota fechada, de cima'];
const VISTAS_CIMA = ['t02 1,6 s', '45 graus', 'quase vertical'];

const W = TW * 3, H = TOPO + cenas.length * (TH + LH);
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.setScissorTest(true);
const out = document.createElement('canvas'); out.width = W; out.height = H; document.body.appendChild(out); const ctx = out.getContext('2d');
(async () => {
  const fo = new FontFace('Poppins', 'url(/node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff2)', { weight: '800' }); await fo.load(); document.fonts.add(fo);
  window.frame = () => {
    ctx.fillStyle = '#16161a'; ctx.fillRect(0, 0, W, H);
    cenas.forEach((M, r) => { const bc = M.u.botas[1].userData.boca.getWorldPosition(V()); const ax = V(0, 1, 0).applyQuaternion(M.u.botas[1].userData.boca.getWorldQuaternion(new THREE.Quaternion()));
      const alvo = bc.clone().addScaledVector(ax, -0.08).add(V(0, 0, 0.1));
      VISTAS.forEach((v, c) => { const cam = new THREE.PerspectiveCamera(30, TW / TH, 0.01, 50);
        const fechada = r === cenas.length - 2, cima = r === cenas.length - 1; let olha = alvo;
        let pos = fechada ? (v === 'frente' ? alvo.clone().add(V(0.15, 0.3, 1.2)) : v === 'lado' ? alvo.clone().add(V(1.1, 0.45, 0.5)) : alvo.clone().add(V(0.1, 0.9, 0.6)))
          : v === 'frente' ? alvo.clone().add(V(0, 0.05, 1.3)) : v === 'lado' ? alvo.clone().add(V(1.3, 0.05, 0)) : alvo.clone().add(V(0, 1.2, 0.02));
        if (cima) { /* take 2 em 1,6 s (ficha): bem perto, na altura do joelho, olhando levemente para baixo para a boca; depois mais de cima */
          olha = bc.clone().addScaledVector(ax, -0.05);
          pos = c === 0 ? bc.clone().add(V(0.12, 0.17, 0.62)) : c === 1 ? bc.clone().add(V(0.08, 0.5, 0.5)) : bc.clone().add(V(0.05, 0.75, 0.16)); }
        cam.position.copy(pos); if (v === 'cima' && r < cenas.length - 2) cam.up.set(0, 0, -1); cam.lookAt(olha);
        const x = c * TW, y = TOPO + r * (TH + LH); renderer.setViewport(x, H - y - TH, TW, TH); renderer.setScissor(x, H - y - TH, TW, TH); renderer.render(M.s, cam); }); });
    ctx.drawImage(renderer.domElement, 0, 0);
    ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.font = '800 26px Poppins'; ctx.fillText('Teste de capacidade: diamante (0,22 x 0,14) pela boca elástica até o fundo do cano', 16, 14);
    ctx.font = '800 17px Poppins'; txt.forEach((t, i) => { ctx.fillStyle = '#ffd34d'; ctx.fillText(t, 16, 60 + i * 30); });
    ctx.font = '800 22px Poppins'; ctx.fillStyle = OK ? '#5be37a' : '#ff5a5a'; ctx.fillText(OK ? 'RESULTADO: nada encosta nem atravessa (todas as folgas > 0)' : 'RESULTADO: FALHOU', 16, 60 + txt.length * 30 + 10);
    cenas.forEach((M, r) => VISTAS.forEach((v, c) => { const x = c * TW, y = TOPO + r * (TH + LH) + TH; ctx.fillStyle = '#16161a'; ctx.fillRect(x, y, TW, LH); ctx.fillStyle = '#fff'; ctx.font = '800 18px Poppins'; ctx.textAlign = 'center'; ctx.fillText(`${ROTULOS[r]} · ${r === cenas.length - 1 ? VISTAS_CIMA[c] : v}`, x + TW / 2, y + 10); ctx.textAlign = 'left'; }));
    return out.toDataURL('image/jpeg', 0.92);
  };
  window.READY = true;
})();
