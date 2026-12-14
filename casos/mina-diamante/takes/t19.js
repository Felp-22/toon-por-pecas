/* Take 19 do caso mina-diamante: "Por isso, caminhão que entra" (2,667 s). Papel Atuação.
   Saída de veículos: o guarda entra andando pela direita do quadro (passos sem escorregar, 0 a 0,45 s), assenta o pé,
   gira no lugar até ficar de frente para a câmera (0,42 a 0,62 s) e, a partir de 0,7 s, ergue a mão esquerda (+x,
   lado direito do quadro) perto do rosto, dedos esticados para cima, e balança de leve (gesto de "não"), sério.
   A placa "NENHUM VEÍCULO JAMAIS SAI" sobe do chão de 1,10 a 1,17 s com um repique (efeito de mundo, sem personagem).
   Fumaça escura sobe do escapamento do caminhão parado atrás da cancela (fumacaEscape: regra única da peça), desde
   antes do início do take.
   Mundo: ambienteSaidaVeiculos (Elementos), marcas guardaAte e escapamento. Câmera: t19_camera.js; provisória
   enquanto não existe. */
import { THREE, lerp, clamp, aplicarEstilo } from '../../../nucleo/core.js';
import { criarPalco } from '../../../nucleo/palco.js';
import { caminhoDeCamera } from '../../../nucleo/camera.js';
import { blocosDeLegenda, desenharLegenda, carregarFonte } from '../../../nucleo/legenda.js';
import { TOON, LEGENDA, FONTE } from '../estilo.js';
import { V, sm, seg, L3, carregarCamera, vistaFixa, peNoRoot, relatorio } from './t14_t20_atuacao.js';
aplicarEstilo(TOON);
await carregarFonte(FONTE.nome, FONTE.url, FONTE.peso);
const N = await import('../pecas_t06_t20.js'); const P = await import('../pecas_personagens.js');

const scene = new THREE.Scene();
const amb = N.ambienteSaidaVeiculos(scene, { placa: 0 }); const mk = amb.marcas, pc = amb.pecas;
const fum = N.fumacaEscape(); fum.position.copy(mk.escapamento.pos); scene.add(fum);

/* ---------- guarda ---------- */
const gd = P.guarda({ distintivo: true }); const ug = gd.userData; const ESG = ug.escala; scene.add(gd);
const DIM = { passo: 0.5, balanco: 0.75, tornozelo: 0.1, quadrilX: 0.13, ombroX: 0.255, ombro: 1.55, braco: 0.66, sobe: 0.1 };
const FIM = mk.guardaAte.pos.clone(); FIM.y = 0;
const T_PARA = 0.45, FASES = 1.25, PASSO_MUNDO = 4 * DIM.passo * ESG;
const INICIO = FIM.clone().add(V(PASSO_MUNDO * FASES, 0, 0));        /* vem de +x (direita do quadro) andando para -x */
const fase = (t) => FASES * (1 - Math.pow(1 - clamp(t / T_PARA), 1.6));
const TY = DIM.tornozelo * ESG;
/* pés no fim do andar (mundo) e na pose final de frente para a câmera */
let PE_ANDAR = null; { gd.position.copy(FIM); gd.rotation.y = -Math.PI / 2; gd.updateMatrixWorld(true); const p = P.passada(FASES, DIM); const w = (a) => ug.root.localToWorld(V(...a)); PE_ANDAR = { e: w(p.pe), d: w(p.pd) }; PE_ANDAR.e.y = PE_ANDAR.d.y = TY; }
const PE_FINAL = { e: FIM.clone().add(V(0.15, TY, 0.03)), d: FIM.clone().add(V(-0.15, TY, -0.02)) };

function atuar(t) {
  ug.root.position.y = 0;
  if (t < T_PARA) {
    const f = fase(t); gd.position.copy(INICIO).add(V(-PASSO_MUNDO * f, 0, 0)); gd.rotation.y = -Math.PI / 2;
    const p = P.passada(f, DIM); ug.root.position.y = p.dy * ESG; ug.legs([p.pe[0], p.pe[1] - p.dy, p.pe[2]], [p.pd[0], p.pd[1] - p.dy, p.pd[2]]); /* o corpo desce no passo, o pé de apoio não */ ug.arms(p.pulsoE, p.pulsoD); ug.tronco(0.04, 0, 0);
    ug.cabeca(0, 0.5, 0); ug.boca(0, -0.4, 0); return;
  }
  /* gira no lugar até ficar de frente (+z), passos curtos: o pé de trás vai para a pose final, depois o outro */
  gd.position.copy(FIM); const gira = seg(t, 0.42, 0.62); gd.rotation.y = lerp(-Math.PI / 2, 0, gira); gd.updateMatrixWorld(true);
  const kE = seg(t, 0.45, 0.56), kD = seg(t, 0.52, 0.64);
  const pE = PE_ANDAR.e.clone().lerp(PE_FINAL.e, kE); pE.y += 0.06 * Math.sin(Math.PI * kE);
  const pD = PE_ANDAR.d.clone().lerp(PE_FINAL.d, kD); pD.y += 0.06 * Math.sin(Math.PI * kD);
  const gE = lerp(-Math.PI / 2, 0, kE), gD = lerp(-Math.PI / 2, 0, kD);
  const a = peNoRoot(gd, pE, gE), b = peNoRoot(gd, pD, gD); ug.legs(a.a, b.a, a.r, b.r);
  ug.tronco(0.02 + 0.004 * Math.sin(t * 4), 0, 0.01 * Math.sin(t * 2));
  /* mão esquerda erguida perto do rosto, dedos esticados, balança (não) */
  const ergue = seg(t, 0.68, 0.88), bal = Math.sin((t - 0.9) * 2 * Math.PI * 2.4) * seg(t, 0.88, 1.0);
  const wE = L3([0.33, 0.95, 0.06], [0.36 + 0.035 * bal, 1.98, 0.3], ergue);
  ug.arms(wE, [-0.33, 0.95, 0.06], [-0.15 * bal * ergue, 0.2 * ergue, 1], undefined); ug.mao('E', lerp(0.15, 0.02, ergue));
  ug.cabeca(-0.04 * ergue, lerp(0.3, 0, gira) + 0.05 * bal * ergue, 0.04 * bal * ergue);
  ug.boca(0, -0.6, 0); ug.olhar(0, 0.1);
}

/* placa: sobe de 1,10 a 1,17 s com repique (passa um pouco e volta) */
function placa(t) { const k = clamp((t - 1.1) / 0.07); let s = k; if (t > 1.17) s = 1 + 0.04 * Math.sin((t - 1.17) * 28) * Math.exp(-(t - 1.17) * 9); pc.placaNenhum.userData.subir(t < 1.1 ? 0 : s); }

const PROVISORIA = { DURACAO: 2.667, FOV: [52, 52], TECLAS: [[0.0, [0.6, 1.0, 9.6], [0.1, 2.5, -6]], [0.5, [0.55, 1.0, 9.4], [0.1, 2.5, -6]], [1.6, [0.45, 0.95, 9.0], [0.0, 2.6, -6]], [2.667, [0.4, 0.95, 8.6], [0.0, 2.7, -6]]] };
const CAMD = await carregarCamera(new URL('./t19_camera.js', import.meta.url).href, PROVISORIA);
const DUR = CAMD.DURACAO;
const { W, H, camera, quadro } = criarPalco({ fov: CAMD.FOV[0] });
const CAM = vistaFixa() || caminhoDeCamera(CAMD.TECLAS, { duracao: DUR, fov: CAMD.FOV });

/* ---------- contatos ---------- */
const R = relatorio(); const WP = (o) => { gd.updateMatrixWorld(true); return o.getWorldPosition(V()); };
R.medir('pé E: tornozelo − altura de pé (m)', () => WP(ug.pes[1].bg).y - TY);
R.medir('pé D: tornozelo − altura de pé (m)', () => WP(ug.pes[0].bg).y - TY);
R.medir('mão E × rosto: distância ao centro da cabeça (m)', (t) => t > 0.9 ? WP(ug.maos[1].g).distanceTo(WP(ug.head)) : null);
R.medir('placa × guarda: distância em z (m, placa entre câmera e caminhão)', () => pc.placaNenhum.position.z - gd.position.z);

let CHUNKS = [];
const frame = (t) => { CAM(camera, t); fum.userData.t(t + 2.0); placa(t); atuar(t); return quadro(scene, (c) => desenharLegenda(c, W, H, CHUNKS, t, LEGENDA)); };
window.frame = frame; window.contatos = R.rodar(frame);
CHUNKS = blocosDeLegenda(await (await fetch('../narracao/t19_palavras.txt')).text(), DUR, LEGENDA);
window.READY = true;
