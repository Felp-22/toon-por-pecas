/* Take 18 do caso mina-diamante: "que vai pro conserto." (1,616 s). Papel Atuação.
   Pátio: o ladrão, de costas para a câmera (frente para -z), acena tchau com a mão +x (esquerda dele, lado esquerdo
   do quadro) erguida na altura da cabeça, balançando; a cabeça acompanha o caminhão. O caminhão gigante dá a partida
   (0,3 s) e anda para longe, virando para a direita do quadro, até passar atrás do ladrão; fumaça preta sai do
   escapamento a partir de 0,9 s.
   Sistemas [I-12]:
   - caminhão: anda para a frente com aceleração constante (A_CAM) e curva de raio constante (1 / KAPPA) em torno do
     eixo traseiro (modelo de bicicleta); as rodas giram distância / raio. Nada além disso o move.
   - fumaça do escapamento: a peça fumacaEscape (uma bola a cada 0,22 s, sobe e cresce); cada bola fica no ponto do
     mundo onde saiu (o escapamento anda com o caminhão, a bola já solta não).
   ATENÇÃO (decisão da Atuação, para a Câmera e o orquestrador): no ambiente o caminhão está de frente para +z (como
   nos takes 16 e 17) e o ladrão olha para -z. Assim, para "andar para longe" e "passar atrás do ladrão, da esquerda
   para a direita" ele teria de ir de ré. Por isso, neste take, o caminhão está estacionado de frente para -z, com a
   roda traseira perto da câmera, à esquerda do ladrão (POS_CAM, giro PI). Ladrão e tambor nas marcas ladraoT18 e
   tamborT18. Câmera: t18_camera.js; provisória enquanto não existe. */
import { THREE, lerp, clamp, aplicarEstilo } from '../../../nucleo/core.js';
import { criarPalco } from '../../../nucleo/palco.js';
import { caminhoDeCamera } from '../../../nucleo/camera.js';
import { blocosDeLegenda, desenharLegenda, carregarFonte } from '../../../nucleo/legenda.js';
import { TOON, LEGENDA, FONTE } from '../estilo.js';
import { V, sm, seg, L3, carregarCamera, vistaFixa, pulsoW2, olharPara, relatorio } from './t14_t20_atuacao.js';
aplicarEstilo(TOON);
await carregarFonte(FONTE.nome, FONTE.url, FONTE.peso);
const N = await import('../pecas_t06_t20.js'); const P = await import('../pecas_personagens.js');

const scene = new THREE.Scene();
const amb = N.ambientePatioCaminhao(scene, { caixote: false }); const mk = amb.marcas, pc = amb.pecas; const cam = pc.caminhao, uc = cam.userData;
pc.tambor.position.copy(mk.tamborT18.pos);

/* ---------- caminhão: posição de partida e regra de movimento ---------- */
const POS_CAM = V(-0.85, 0, -3.1), PSI0 = Math.PI, EIXO_TRAS = -3.6; /* eixo traseiro em z local = -3,6 */
const T_PARTIDA = 0.3, A_CAM = 7.5, KAPPA = 0.12, R_RODA = uc.raioRoda;
const sPerc = (t) => t <= T_PARTIDA ? 0 : 0.5 * A_CAM * (t - T_PARTIDA) ** 2;
function caminhaoEm(t) { /* integra o modelo de bicicleta até a distância s(t) (passos fixos: o quadro depende só de t) */
  const S = sPerc(t), n = Math.max(1, Math.ceil(S / 0.02)), ds = S / n; let psi = PSI0;
  let rx = POS_CAM.x + Math.sin(psi) * EIXO_TRAS, rz = POS_CAM.z + Math.cos(psi) * EIXO_TRAS;
  for (let i = 0; i < n && S > 0; i++) { psi -= KAPPA * ds; rx += Math.sin(psi) * ds; rz += Math.cos(psi) * ds; }
  return { pos: V(rx - Math.sin(psi) * EIXO_TRAS, 0, rz - Math.cos(psi) * EIXO_TRAS), psi, s: S };
}
function moverCaminhao(t) { const c = caminhaoEm(t); cam.position.copy(c.pos); cam.rotation.y = c.psi; uc.rodar(c.s / R_RODA); cam.position.y = 0.012 * Math.max(0, Math.sin(t * 40)) * seg(t, 0.25, 0.3) * (1 - seg(t, 0.4, 0.5)); /* tranco da partida (só sobe: pneu nunca entra no chão) */ cam.updateMatrixWorld(true); }

/* ---------- fumaça: cada bola fica onde saiu ---------- */
const T_FUMACA = 0.9, IV = 0.22, VIDA = 1.3, NB = Math.ceil(VIDA / IV) + 1;
const fum = N.fumacaEscape({ intervalo: IV, vida: VIDA }); scene.add(fum);
const escapeEm = (t) => { const c = caminhaoEm(t); const m = new THREE.Matrix4().compose(c.pos, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, c.psi, 0)), V(1, 1, 1)); return uc.pontoEscape.clone().applyMatrix4(m); };
function fumaca(t) {
  const tf = t - T_FUMACA; fum.position.set(0, 0, 0); fum.userData.t(tf); if (tf < 0) return;
  const ult = Math.floor(tf / IV);
  fum.children.forEach((m, i) => { if (!m.visible) return; const k = i + NB * Math.floor((ult - i) / NB); m.position.add(escapeEm(T_FUMACA + k * IV)); });
}

/* ---------- ladrão: acena ---------- */
const lad = P.ladraoFigurino(); const u = lad.userData; scene.add(lad);
lad.position.copy(mk.ladraoT18.pos); lad.rotation.y = Math.PI;
function pose(t) {
  u.calcado('bota'); u.legs([0.17, 0.121, 0.02], [-0.17, 0.121, -0.02]);
  const acena = Math.sin(t * 2 * Math.PI * 2.2); /* 2,2 balanços por segundo */
  u.tronco(0.005 * Math.sin(t * 4.5), 0.06 * seg(t, 0.4, 1.4), -0.03 + 0.015 * acena);
  const wH = pulsoW2([0.44 + 0.07 * acena, 1.86, 0.14], 'H');
  u.arms(wH, [-0.38, 0.84 + 0.005 * Math.sin(t * 5), 0.06], [0, 0, 0.35 * acena], [0, 0, Math.PI]);
  /* cabeça acompanha o caminhão (dentro do limite do pescoço) */
  lad.updateMatrixWorld(true); const [px, py] = olharPara(lad, cam.position.clone().add(V(0, 3, 0)), 0.8); u.cabeca(px * 0.5, py, 0); u.boca(0, 0.8, 1);
}

const PROVISORIA = { DURACAO: 1.616, FOV: [52, 52], TECLAS: [[0.0, [4.9, 1.1, 3.0], [2.0, 1.6, -12]], [0.9, [5.2, 1.15, 3.4], [1.0, 1.9, -12]], [1.616, [5.4, 1.15, 3.8], [3.2, 2.0, -12]]] };
const CAMD = await carregarCamera(new URL('./t18_camera.js', import.meta.url).href, PROVISORIA);
const DUR = CAMD.DURACAO;
const { W, H, camera, quadro } = criarPalco({ fov: CAMD.FOV[0] });
const CAM = vistaFixa() || caminhoDeCamera(CAMD.TECLAS, { duracao: DUR, fov: CAMD.FOV });

/* ---------- contatos ---------- */
const R = relatorio();
R.medir('caminhão × ladrão: folga até a caixa do caminhão (m)', () => { cam.updateMatrixWorld(true); const l = cam.worldToLocal(lad.position.clone()); return Math.hypot(Math.max(Math.abs(l.x) - 3.6, 0), Math.max(l.z - 4.6, -6.5 - l.z, 0)) - 0.35; });
R.medir('caminhão × tambor: folga (m)', () => { cam.updateMatrixWorld(true); const l = cam.worldToLocal(pc.tambor.position.clone()); return Math.hypot(Math.max(Math.abs(l.x) - 3.6, 0), Math.max(l.z - 4.6, -6.5 - l.z, 0)) - 0.32; });
R.medir('rodas: fundo do pneu − chão (m)', () => { cam.updateMatrixWorld(true); return uc.rodas[0].getWorldPosition(V()).y - R_RODA; });
R.medir('fumaça: bola mais nova × boca do escapamento (m)', (t) => { if (t < T_FUMACA) return null; const ult = Math.floor((t - T_FUMACA) / IV); const m = fum.children[ult % NB]; return m.position.distanceTo(escapeEm(T_FUMACA + ult * IV)) - 1.9 * (t - T_FUMACA - ult * IV); });

let CHUNKS = [];
const frame = (t) => { CAM(camera, t); moverCaminhao(t); fumaca(t); pose(t); return quadro(scene, (c) => desenharLegenda(c, W, H, CHUNKS, t, LEGENDA)); };
window.frame = frame; window.contatos = R.rodar(frame);
CHUNKS = blocosDeLegenda(await (await fetch('../narracao/t18_palavras.txt')).text(), DUR, LEGENDA);
window.READY = true;
