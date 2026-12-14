/* Take 36 do caso mina-diamante: "E só abre," (1,367 s). Papel Atuação. Câmera: t36_camera.js.
   Porta dos fundos do galpão (ambienteGalpao, com o carro-forte de traseira para a porta, portas abertas):
   - 0 s ao fim: o guarda da lata sai pela porta de enrolar aberta carregando a lata de aço soldada abraçada na frente
     do peito e anda até a traseira do carro-forte (a lata para logo antes do para-choque, "quase entrando");
   - 0 s ao fim: o guarda de escolta vem pela esquerda e anda ao lado, acompanhando a lata (entra no quadro ~0,3 s).
   Andar: passada() (fase pela distância andada; pé de apoio não escorrega). Lata [I-07]: filha do grupo do guarda,
   encostada no peito; as palmas encostam na superfície da lata, nos lados de trás (pontos reais do cilindro, com a
   normal), por palmaNoPonto (t02_t03_atuacao.js): por baixo ou no meio da lata o braço do guarda não alcança (a lata
   tem 0,88 m de diâmetro), então a pegada é um abraço pelos lados, como na referência, em que o guarda fica atrás
   dela. A lata está soldada (costura laranja inteira). */
import { THREE, lerp } from '../../../nucleo/core.js';
import { abrirTake, V, seg, palmaNoPonto, malhasDe, folga, sobreposicao } from './t21_t36_atuacao.js';
import { folgaPalma } from './t02_t03_atuacao.js';

const F = 6;
const PROV = { FOV: [44, 42], TECLAS: [[0, [4.0, 1.0, F + 9.5], [5.4, 1.4, F + 1.0]], [1.367, [4.3, 1.05, F + 8.8], [5.8, 1.35, F + 1.3]]] };
const K = await abrirTake('36', 1.367, PROV);
const { S, P, scene, camera, CAM, quadro, legenda } = K;
const amb = S.ambienteGalpao(scene); const pc = amb.pecas;
pc.janelas.forEach(j => j.userData.fechar(1)); pc.porta.userData.abrir(1);
const gl = P.guarda(); const ul = gl.userData; scene.add(gl); const ESG = ul.escala;
const ge = P.guarda(); const ue = ge.userData; scene.add(ge);
const lata = S.lataAco(); const lu = lata.userData; lu.fecharTampa(1); lu.soldar(1, 0, 1); gl.add(lata);
const R = lu.raio, CZ = 0.25 + R + 0.01, Y0 = 0.5; lata.position.set(0, Y0, CZ); /* encostada no peito (frente do tronco ~0,25) */
const BR = { maoK: 1.12, braco1: 0.355, braco2: 0.335 };
/* pontos da pegada (espaço do guarda): lados de trás da lata, a 0,55 m da base */
const ANG = 0.82; const PEGA = [1, -1].map(s => ({ p: V(s * R * Math.sin(ANG), Y0 + 0.55, CZ - R * Math.cos(ANG)), n: V(s * Math.sin(ANG), 0, -Math.cos(ANG)) }));
const S0 = V(4.4, 0, F + 0.45), S1 = V(5.42, 0, F + 1.42); const TH = Math.atan2(S1.x - S0.x, S1.z - S0.z);
const PASSO = 0.3, PG = { passo: PASSO, sobe: 0.06, quadrilX: 0.13, tornozelo: 0.1, ombroX: 0.255, ombro: 1.55, braco: 0.69, balanco: 0.9 };

function andaLata(t) {
  const k = t / 1.367; gl.position.copy(S0).lerp(S1, k); gl.rotation.y = TH; const d = S0.distanceTo(S1) * k;
  const pa = P.passada(d / ESG / (4 * PASSO), { ...PG, passo: PASSO * 0.85 });
  ul.root.position.y = pa.dy * ESG; ul.legs(pa.pe, pa.pd); ul.tronco(-0.06, 0, 0.02 * Math.sin(t * 7)); ul.cabeca(0.1, 0.25, 0);
  gl.updateMatrixWorld(true);
  const m = PEGA.map(({ p, n }) => palmaNoPonto(gl, n.x > 0 ? 'E' : 'D', gl.localToWorld(p.clone()), n.clone().applyQuaternion(gl.quaternion), BR));
  const E = m[0], D = m[1]; ul.arms(E.pulso, D.pulso, E.palma, D.palma);
}
function andaEscolta(t) {
  const d = 1.6 * t; ge.position.set(1.8 + d, 0, F + 1.9 + 0.12 * t); ge.rotation.y = Math.PI / 2 - 0.08;
  const pa = P.passada(d / ue.escala / (4 * 0.34) + 0.5, { ...PG, passo: 0.34 });
  ue.root.position.y = pa.dy * ue.escala; ue.legs(pa.pe, pa.pd); ue.tronco(0.04, 0, 0); ue.arms(pa.pulsoE, pa.pulsoD); ue.cabeca(0, 0.35, 0);
}

const malhasLata = malhasDe(lata), malhasCarro = malhasDe(pc.carroForte);
window.contatos = (t) => { window.frame(t, true); scene.updateMatrixWorld(true); gl.updateMatrixWorld(true);
  return { palmaE_lata: folgaPalma(gl, 'E', malhasLata), palmaD_lata: folgaPalma(gl, 'D', malhasLata), lata_x_carro: +Math.min(...malhasCarro.map(o => sobreposicao(lata, o))).toFixed(3) , lata_carro_max: +Math.max(...malhasCarro.map(o => sobreposicao(lata, o))).toFixed(3), guardas: sobreposicao(gl, ge) }; };

window.frame = (t, semDesenho) => {
  CAM(camera, t); andaLata(t); andaEscolta(t);
  if (semDesenho) return null;
  return quadro(scene, (c) => legenda(c, t));
};
window.READY = true;
