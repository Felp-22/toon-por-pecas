/* A sala do censor no DIP, montada UMA vez: lambri de madeira e papel de parede, ladrilho, janela clara com persiana,
   cartaz de propaganda e retrato do Vargas, a mesa com a luminária verde (luz forte com halo), a máquina de escrever,
   a pilha de jornais. O censor fica sempre sentado no mesmo lugar, atrás da mesa.
   Planos: S15, S16, S17. */
import * as THREE from 'three';
import * as T from './texturas.js';
import { plano, suave, clamp } from './luz.js';
import { ator, POSE } from './atores.js';
import { bracoAte } from './recortes.js';
import { CENSOR } from './elenco.js';
import { retratoVargas, cartazPropaganda, papelParede, carimbo, placa, jornal, tela, textura } from './desenhos.js';

const PAREDE = -2.2, X0 = -2.6, X1 = 2.6, ALTO = 3.0, MESA_Y = 0.76, CENS = [0, -1.48];
function caixa(scene, w, h, d, mat, x, y, z) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; scene.add(m); return m; }
function papel(cv, w, h, passo = 0.75) { const t = textura(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / passo, h / passo); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 }); }

let B = null;
function montar() {
  if (B) return B;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#1a1410'); scene.fog = new THREE.FogExp2('#1a1410', 0.02);
  const mats = {
    lambri: T.material(T.repetir(T.madeira(51, [110, 60, 28]), 4, 1), { roughness: 0.5 }),
    escura: T.material(T.repetir(T.madeira(53, [70, 38, 18]), 2, 1), { roughness: 0.55 }),
    lado: T.material(T.repetir(T.rebocoClaro(15, '#cdb88a'), 2, 1)),
    piso: T.material(T.repetir(T.ladrilhoOctogonal(11), 3, 3), { roughness: 0.5 }),
    couro: new THREE.MeshStandardMaterial({ color: '#5a1e16', roughness: 0.55 }),
    latao: new THREE.MeshStandardMaterial({ color: '#c9a23a', metalness: 0.85, roughness: 0.3 }),
    preto: new THREE.MeshStandardMaterial({ color: '#16161a', roughness: 0.35, metalness: 0.3 }),
  };
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, 6), mats.piso); chao.rotation.x = -Math.PI / 2; chao.position.z = 0.8; chao.receiveShadow = true; scene.add(chao);
  caixa(scene, X1 - X0, 0.1, 6, mats.escura, 0, ALTO + 0.05, 0.8);
  caixa(scene, X1 - X0, ALTO - 1.1, 0.1, papel(papelParede('#efe2b4', '#c9a24a', '#2a6a3a'), X1 - X0, ALTO - 1.1), 0, 1.1 + (ALTO - 1.1) / 2, PAREDE - 0.05);
  caixa(scene, X1 - X0, 1.1, 0.12, mats.lambri, 0, 0.55, PAREDE - 0.04);
  caixa(scene, X1 - X0, 0.06, 0.16, mats.escura, 0, 1.12, PAREDE - 0.02);
  for (const s of [-1, 1]) caixa(scene, 0.1, ALTO, 6, mats.lado, s * (X1 + 0.05), ALTO / 2, 0.8);
  /* janela clara com persiana (parede de trás, à direita) */
  const cvJ = tela(256, 320), cj = cvJ.getContext('2d'); const gj = cj.createLinearGradient(0, 0, 0, 320); gj.addColorStop(0, '#bfe4ff'); gj.addColorStop(1, '#fff4d0'); cj.fillStyle = gj; cj.fillRect(0, 0, 256, 320);
  cj.fillStyle = 'rgba(200,170,110,0.85)'; for (let y = 0; y < 320; y += 22) cj.fillRect(0, y, 256, 11); cj.fillStyle = '#3a2410'; cj.fillRect(0, 0, 256, 12); cj.fillRect(0, 308, 256, 12); cj.fillRect(0, 0, 12, 320); cj.fillRect(244, 0, 12, 320); cj.fillRect(122, 0, 12, 320);
  const jan = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.25), new THREE.MeshBasicMaterial({ map: textura(cvJ), color: new THREE.Color(1.5, 1.5, 1.5) })); jan.position.set(1.65, 1.85, PAREDE + 0.01); scene.add(jan);
  const sol = new THREE.SpotLight('#fff0d0', 14, 9, 0.6, 0.7, 1.2); sol.position.set(1.65, 2.2, PAREDE + 0.3); sol.target.position.set(0, 0.6, -0.6); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); sol.shadow.bias = -0.002; scene.add(sol, sol.target);
  /* cartaz de propaganda e retrato do Vargas */
  const cart = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 1.22), new THREE.MeshStandardMaterial({ map: textura(cartazPropaganda()), roughness: 0.6 })); cart.position.set(-1.45, 1.85, PAREDE + 0.01); scene.add(cart);
  const ret = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.8), new THREE.MeshStandardMaterial({ map: textura(retratoVargas()), roughness: 0.45, emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0.06 })); ret.material.emissiveMap = ret.material.map; ret.position.set(0, 1.95, PAREDE + 0.01); scene.add(ret);
  /* arquivo de aço com gavetas e caixas de processos */
  const arq = new THREE.MeshStandardMaterial({ color: '#4a6a52', metalness: 0.5, roughness: 0.45 });
  caixa(scene, 0.55, 1.3, 0.6, arq, -2.15, 0.65, -1.85); for (let i = 0; i < 4; i++) caixa(scene, 0.12, 0.03, 0.03, mats.latao, -2.15, 0.25 + i * 0.3, -1.54);
  const cvPasta = (s, c) => placa(s, { w: 256, h: 128, fundo: c, cor: '#1a1a1a', borda: '#2a1b14', tam: 56 });
  [['MÚSICA', '#e0a82a'], ['CINEMA', '#c84a3a'], ['TEATRO', '#3a7ab8']].forEach(([s, c], i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.16, 0.3), new THREE.MeshStandardMaterial({ map: textura(cvPasta(s, c)), roughness: 0.7 })); m.position.set(-2.15, 1.38 + i * 0.17, -1.85); m.castShadow = true; scene.add(m); });
  /* mesa, cadeira */
  caixa(scene, 1.7, 0.05, 0.82, mats.escura, 0, MESA_Y - 0.025, -0.9);
  caixa(scene, 1.62, MESA_Y - 0.12, 0.04, mats.lambri, 0, (MESA_Y - 0.05) / 2 + 0.04, -0.52);
  for (const s of [-1, 1]) caixa(scene, 0.42, MESA_Y - 0.05, 0.78, mats.lambri, s * 0.62, (MESA_Y - 0.05) / 2, -0.9);
  caixa(scene, 0.62, 0.7, 0.1, mats.couro, CENS[0], 0.95, CENS[1] - 0.28);
  /* luminária de banqueiro: cúpula verde acesa (halo) */
  const lamp = new THREE.Group(); lamp.position.set(-0.55, MESA_Y, -0.82); scene.add(lamp);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.03, 20), mats.latao); base.position.y = 0.015; lamp.add(base);
  const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.34, 8), mats.latao); haste.position.y = 0.19; lamp.add(haste);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.32, 24, 1, true, 0, Math.PI), new THREE.MeshStandardMaterial({ color: '#1a8a4a', emissive: new THREE.Color('#2aff7a'), emissiveIntensity: 0.9, roughness: 0.2, side: THREE.DoubleSide }));
  cup.rotation.z = Math.PI / 2; cup.rotation.y = 0; cup.position.y = 0.36; lamp.add(cup);
  const bulbo = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.26, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 4.2, 2.8) })); bulbo.rotation.z = Math.PI / 2; bulbo.position.y = 0.32; lamp.add(bulbo);
  const luz = new THREE.PointLight('#ffd89a', 5, 5, 1.4); luz.position.y = 0.26; luz.castShadow = true; luz.shadow.mapSize.set(1024, 1024); luz.shadow.bias = -0.002; lamp.add(luz);
  const teto = new THREE.PointLight('#ffe0b0', 4, 9, 1.3); teto.position.set(0, 2.7, 0.4); scene.add(teto);
  const hemi = new THREE.HemisphereLight('#d8c8a8', '#4a3424', 0.95); scene.add(hemi);
  /* máquina de escrever e pilha de jornais */
  const maq = new THREE.Group(); maq.position.set(0.55, MESA_Y, -0.85); maq.rotation.y = -0.3; scene.add(maq);
  const mc = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.1, 0.28), mats.preto); mc.position.y = 0.05; mc.castShadow = true; maq.add(mc);
  const rolo = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.4, 12), mats.preto); rolo.rotation.z = Math.PI / 2; rolo.position.set(0, 0.13, -0.08); maq.add(rolo);
  const folhaM = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.2), new THREE.MeshStandardMaterial({ color: '#f6f2e8', roughness: 0.8, side: THREE.DoubleSide })); folhaM.position.set(0, 0.23, -0.1); folhaM.rotation.x = -0.25; maq.add(folhaM);
  for (let i = 0; i < 30; i++) { const k = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.01, 8), new THREE.MeshStandardMaterial({ color: '#e8e4da' })); k.position.set(-0.13 + (i % 10) * 0.028, 0.105 + Math.floor(i / 10) * 0.006, 0.04 + Math.floor(i / 10) * 0.03); maq.add(k); }
  const pilha = new THREE.Group(); pilha.position.set(0.62, MESA_Y, -1.15); scene.add(pilha);
  const jornalTex = textura(jornal({ manchete: 'NOTÍCIAS DO DIA' }));
  for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.012, 0.5), new THREE.MeshStandardMaterial({ map: jornalTex, roughness: 0.85 })); m.position.y = 0.006 + i * 0.013; m.rotation.y = (i % 2 ? 1 : -1) * 0.06; m.castShadow = true; pilha.add(m); }
  /* o que passa pela mesa: disco, rolo de filme, roteiro de teatro (com o carimbo que aparece depois) */
  const texC = textura(carimbo());
  const discoG = new THREE.Group(); const d = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.006, 40), mats.preto); discoG.add(d);
  const rot = new THREE.Mesh(new THREE.CircleGeometry(0.05, 24), new THREE.MeshStandardMaterial({ color: '#d0141a', roughness: 0.6 })); rot.rotation.x = -Math.PI / 2; rot.position.y = 0.004; discoG.add(rot);
  const filmeG = new THREE.Group(); const f1 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.035, 40), new THREE.MeshStandardMaterial({ color: '#a8acb4', metalness: 0.85, roughness: 0.3 })); filmeG.add(f1);
  const f2 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.037, 40), new THREE.MeshStandardMaterial({ color: '#3a2a1a', roughness: 0.5 })); filmeG.add(f2);
  for (let i = 0; i < 5; i++) { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.04, 12), mats.preto); h.position.set(Math.cos(i * 1.256) * 0.07, 0, Math.sin(i * 1.256) * 0.07); filmeG.add(h); }
  const roteiroG = new THREE.Group(); const r1 = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.02, 0.297), new THREE.MeshStandardMaterial({ map: textura(placa(['PEÇA', 'roteiro'], { w: 256, h: 362, fundo: '#f3efe4', cor: '#1a1a1a', borda: '#3a7ab8', tam: 70 })), roughness: 0.8 })); roteiroG.add(r1);
  const itens = [discoG, filmeG, roteiroG].map((g, i) => { scene.add(g); g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    const st = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.1), new THREE.MeshBasicMaterial({ map: texC, transparent: true, depthWrite: false, color: new THREE.Color(1.3, 1.3, 1.3) })); st.rotation.x = -Math.PI / 2; st.rotation.z = 0.25 - i * 0.2; st.position.y = [0.006, 0.02, 0.012][i]; g.add(st); return { g, st }; });
  const censor = ator(scene, { ...CENSOR, sentado: true }, CENS, { altura: 1.72, res: 1.3, y: 0.6 - 1.72 * 0.36 });
  B = { scene, mats, luz, cup, teto, hemi, ret, itens, censor, sol,
    visual: { bloom: { forca: 0.7, raio: 0.55, limiar: 0.9 }, vinheta: 0.45 },
    atualizar(cam) { censor.atualizar(cam); } };
  return B;
}
/* cortar o jornal com as mãos acima da mesa (dy sobe o jornal na figura) */
const cortar = (f, corte) => { const ab = 0.15 + 0.35 * Math.abs(Math.sin(f * Math.PI * 3)), dy = -150;
  return { braco: [...bracoAte(-1, 120, 520 + dy), ...bracoAte(1, 330, 470 + dy)], frente: true, olhar: 0, props: [{ tipo: 'jornal', x: 220, y: 560 + dy, corte }, { tipo: 'tesoura', x: 330, y: 470 + dy, abre: ab }] }; };
const POS_ITEM = [0.18, MESA_Y, -1.02];
function estado(b, t) {
  b.scene.userData.exposicao = 1.15; b.luz.intensity = 2.2; b.cup.material.emissiveIntensity = 0.9; b.teto.intensity = 4; b.hemi.intensity = 0.95;
  b.itens.forEach(({ g, st }, i) => { g.visible = false; st.visible = false; g.position.set(POS_ITEM[0], POS_ITEM[1] + 0.02, POS_ITEM[2]); g.rotation.set(0, 0, 0); });
  b.censor.pose({ braco: [...bracoAte(-1, 140, 470), ...bracoAte(1, 360, 470)], frente: true, olhar: 0 });
}
const pd = (nome, ini, fim, cam, animar, op) => plano(nome, ini, fim, montar, cam, animar, op);
export const dipPlanos = [
  /* S15 "...que manda na imprensa e na propaganda": a sala do censor, luminária acesa, cartaz e retrato */
  pd('S15', 34.0, 36.3, { pos: [0.3, 1.55, 2.9], alvo: [0, 1.32, -1.8], mm: 24, molde: 15, zoom: 7 }, (b, t, tl) => { estado(b, t);
    b.censor.pose({ ...cortar(0, 0), props: [{ tipo: 'jornal', x: 220, y: 410, corte: 0 }], braco: [...bracoAte(-1, 120, 370), ...bracoAte(1, 360, 420)] }); }),
  /* S16 "Antes de você ler o jornal, o censor lê primeiro": ele lê e recorta a manchete com a tesoura */
  pd('S16', 36.3, 39.25, { pos: [0.08, 1.32, 0.85], alvo: [0, 1.15, -1.48], mm: 30, molde: 16, pivo: [505, 1050] }, (b, t, tl) => { estado(b, t);
    const c = clamp((tl - 0.6) / 1.8); b.censor.pose(tl < 0.6 ? { ...cortar(0, 0), props: [{ tipo: 'jornal', x: 220, y: 410, corte: 0 }] } : cortar(tl, c)); }),
  /* S17 "Música, filme, teatro: tudo passa pela mesa dele": disco, rolo de filme e roteiro chegam na mesa e levam o carimbo CENSURADO */
  pd('S17', 39.25, 42.9, { pos: [0.2, 1.78, 0.35], alvo: [0.08, 0.86, -1.0], mm: 28, molde: 17, pivo: [505, 1050] }, (b, t, tl) => { estado(b, t);
    let ub = 0;
    b.itens.forEach(({ g, st }, i) => { const t0 = 0.15 + i * 1.12, u = (tl - t0); if (u < 0) return; g.visible = true;
      const chega = suave(clamp(u / 0.35)), sai = suave(clamp((u - 0.85) / 0.3));
      g.position.set(POS_ITEM[0] + 1.1 * (1 - chega) - 0.85 * sai, POS_ITEM[1] + 0.02 + i * 0.04 * sai, POS_ITEM[2] + 0.25 * sai); g.rotation.y = -0.6 * (1 - chega) + 0.4 * sai;
      st.visible = u > 0.62; if (u > 0.35 && u < 0.85) ub = Math.sin(clamp((u - 0.35) / 0.5) * Math.PI); });
    b.censor.pose(POSE.carimbar(0.55 * ub)); }),
];
